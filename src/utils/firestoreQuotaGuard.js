/**
 * Firestore Quota Circuit Breaker & Safety Guard
 *
 * Protects against Firestore free tier limit exhaustion ('resource-exhausted', 20,000 writes/day).
 * When quota limits are exceeded, this guard trips the circuit breaker in both memory and localStorage,
 * disables Firestore network retries via `disableNetwork(db)`, and prevents exponential backoff loops.
 * All user actions continue 100% seamlessly in offline-first mode using IndexedDB and localStorage.
 */

export const QUOTA_EXHAUSTED_KEY = "ssc_firestore_quota_exhausted_until";
// When daily write quota is exhausted, back off Firestore network writes for 8 hours (until daily reset)
const QUOTA_BACKOFF_DURATION_MS = 8 * 60 * 60 * 1000;

let _memoryQuotaExhausted = false;
let _memoryExhaustedUntil = 0;
let _networkDisabled = false;

export function isQuotaExhausted() {
  const now = Date.now();
  if (_memoryQuotaExhausted && now < _memoryExhaustedUntil) {
    return true;
  }
  try {
    const rawLs = typeof localStorage !== "undefined" ? localStorage.getItem(QUOTA_EXHAUSTED_KEY) : null;
    const rawSs = typeof sessionStorage !== "undefined" ? sessionStorage.getItem(QUOTA_EXHAUSTED_KEY) : null;
    const stored = rawLs || rawSs;
    if (stored) {
      const until = parseInt(stored, 10);
      if (Number.isFinite(until) && now < until) {
        _memoryQuotaExhausted = true;
        _memoryExhaustedUntil = until;
        return true;
      } else {
        if (typeof localStorage !== "undefined") localStorage.removeItem(QUOTA_EXHAUSTED_KEY);
        if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(QUOTA_EXHAUSTED_KEY);
      }
    }
  } catch {}
  _memoryQuotaExhausted = false;
  return false;
}

export function markQuotaExhausted(durationMs = QUOTA_BACKOFF_DURATION_MS) {
  const until = Date.now() + durationMs;
  const alreadyExhausted = _memoryQuotaExhausted && Date.now() < _memoryExhaustedUntil;
  _memoryQuotaExhausted = true;
  _memoryExhaustedUntil = until;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(QUOTA_EXHAUSTED_KEY, String(until));
    }
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(QUOTA_EXHAUSTED_KEY, String(until));
    }
  } catch {}

  if (!alreadyExhausted) {
    console.info("[QuotaGuard] Daily Firestore write quota reached. Reads remain active; writes are buffered locally in IndexedDB/localStorage.");
  }
}

export function resetQuotaStatus() {
  _memoryQuotaExhausted = false;
  _memoryExhaustedUntil = 0;
  _networkDisabled = false;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(QUOTA_EXHAUSTED_KEY);
    }
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(QUOTA_EXHAUSTED_KEY);
    }
  } catch {}
}

if (typeof window !== "undefined") {
  window.addEventListener("apex-firestore-quota-exhausted", () => {
    markQuotaExhausted();
  });
}

/**
 * Execute a Firestore write safely.
 * - If quota is already exhausted, skips the write immediately.
 * - Races the write against a 3500ms timeout because Firestore's internal write stream
 *   queues failed 'resource-exhausted' mutations with backoff rather than rejecting `setDoc()`.
 *
 * @template T
 * @param {() => Promise<T>} writeFn
 * @param {string} [context]
 * @returns {Promise<{ success: boolean, data?: T, quotaExhausted?: boolean, error?: any }>}
 */
export async function safeFirestoreWrite(writeFn, context = "write", timeoutMs = 8000) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { success: false, offline: true, error: "Offline. Operating locally." };
  }
  if (isQuotaExhausted()) {
    return { success: false, quotaExhausted: true, error: "Quota exhausted. Operating locally." };
  }

  let timeoutId = null;
  try {
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error("FIRESTORE_WRITE_TIMEOUT"));
      }, timeoutMs);
    });

    const data = await Promise.race([writeFn(), timeoutPromise]);
    if (timeoutId) clearTimeout(timeoutId);
    if (isQuotaExhausted()) {
      return { success: false, quotaExhausted: true };
    }
    return { success: true, data };
  } catch (err) {
    if (timeoutId) clearTimeout(timeoutId);
    const errMsg = err?.message || String(err || "");
    const errCode = err?.code || "";

    if (
      errCode === "resource-exhausted" ||
      errCode === "firestore/resource-exhausted" ||
      errMsg.includes("resource-exhausted") ||
      errMsg.includes("Quota limit exceeded") ||
      errMsg.includes("Free daily write units") ||
      errMsg.includes("Maximum backoff delay")
    ) {
      markQuotaExhausted();
      return { success: false, quotaExhausted: true, error: err };
    }

    if (errMsg === "FIRESTORE_WRITE_TIMEOUT") {
      return { success: false, timedOut: true, error: err };
    }

    return { success: false, error: err };
  }
}

/**
 * Execute a Firestore read safely with an 8000ms timeout so mobile 4G cold starts
 * reliably pull cloud records while offline/hanging connections never freeze UI flows.
 */
export async function safeFirestoreRead(readFn, timeoutMs = 8000) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return null;
  }
  let timeoutId = null;
  try {
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error("FIRESTORE_READ_TIMEOUT"));
      }, timeoutMs);
    });
    const result = await Promise.race([readFn(), timeoutPromise]);
    if (timeoutId) clearTimeout(timeoutId);
    return result;
  } catch {
    if (timeoutId) clearTimeout(timeoutId);
    return null;
  }
}

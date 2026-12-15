/**
 * src/services/questionOverrideService.js
 * 
 * High-Performance IndexedDB + LocalStorage Persistence Engine for Question Overrides.
 * 
 * Solves the edit-reversion bug:
 * 1. Synchronous in-memory lookup cache: O(1) reads without disk lag.
 * 2. Asynchronous IndexedDB durability + synchronous localStorage fallback mirror.
 * 3. Reactive Event System: Dispatches 'ssc-question-overrides-updated' and storage events
 *    so all active lists, quizzes, and search components update immediately (<16ms) without refresh.
 * 4. Deep-merging utility: Merges static JSON question banks with user-persisted overrides
 *    on initial data load, preserving user edits across all sessions and page navigations.
 */

const DB_NAME = "ApexSurgeQuestionOverridesDB";
const STORE_NAME = "question_overrides";
const DB_VERSION = 1;
export const LOCAL_STORAGE_KEY = "custom_question_overrides";
export const LEGACY_STORAGE_KEY = "ssc_question_overrides";

// In-memory cache for instant synchronous lookups
let inMemoryCache = null;
let dbPromise = null;

/**
 * Initializes IndexedDB storage instance
 */
function getDB() {
  if (dbPromise) return dbPromise;
  if (typeof window === "undefined" || !window.indexedDB) {
    return Promise.resolve(null);
  }

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "key" });
        }
      };
      request.onsuccess = (e) => resolve(e.target.result);
      request.onerror = (err) => {
        console.warn("[QuestionOverrideService] IndexedDB open error:", err);
        resolve(null);
      };
    } catch (e) {
      console.warn("[QuestionOverrideService] IndexedDB unavailable:", e);
      resolve(null);
    }
  });

  return dbPromise;
}

function is2026ScopedQuestion(q) {
  if (!q || typeof q !== "object") return false;
  return q.year === 2026 || Number(q.year) === 2026 || String(q.id || "").startsWith("cgl_2026_");
}

/**
 * Derives a stable, collision-free key for a question.
 * 2026 questions always use their globally unique storage key (`cgl_2026_{sub}_{questionId}`).
 */
export function deriveQuestionKey(q) {
  if (!q) return "";
  if (typeof q === "string") return q.trim();
  if (is2026ScopedQuestion(q) && q.id) return String(q.id).trim();
  if (q.quesId) return String(q.quesId).trim();
  if (q.id) return String(q.id).trim();
  if (q.shift_id) return String(q.shift_id).trim();
  if (q.qNum && q.shift) return `${q.shift}_${q.qNum}`.trim();
  const topicSlug = String(q.topic || q.topic_id || q.subject || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const textSlug = String(q.question || "").slice(0, 45).trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  return `ovr_${topicSlug}_${textSlug}`;
}

/**
 * Loads all overrides synchronously from memory or localStorage.
 */
export function getOverridesSync() {
  if (inMemoryCache) {
    return inMemoryCache;
  }

  const overrides = {};
  if (typeof localStorage !== "undefined") {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          Object.assign(overrides, parsed);
        }
      }
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacyParsed = JSON.parse(legacyRaw);
        if (legacyParsed && typeof legacyParsed === "object") {
          for (const [k, v] of Object.entries(legacyParsed)) {
            if (!overrides[k]) {
              overrides[k] = v;
            }
          }
        }
      }
    } catch (err) {
      console.warn("[QuestionOverrideService] Error parsing localStorage overrides:", err);
    }
  }

  inMemoryCache = overrides;

  // Background hydration from IndexedDB in case localStorage was cleared or out of sync
  if (typeof window !== "undefined" && window.indexedDB) {
    getDB().then((db) => {
      if (!db) return;
      try {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const getAllReq = store.getAll();
        getAllReq.onsuccess = () => {
          const records = getAllReq.result || [];
          let changed = false;
          records.forEach((rec) => {
            if (rec && rec.key && rec.data) {
              if (!inMemoryCache[rec.key] || inMemoryCache[rec.key]._userEditedAt < rec.data._userEditedAt) {
                inMemoryCache[rec.key] = rec.data;
                changed = true;
              }
            }
          });
          if (changed && typeof localStorage !== "undefined") {
            try {
              localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(inMemoryCache));
            } catch {}
          }
        };
      } catch {}
    });
  }

  return overrides;
}

/**
 * Persists an edited question object to memory, localStorage, and IndexedDB.
 * Dispatches a reactive update event.
 * 
 * @param {Object|string} originalOrId - The original question object or its ID
 * @param {Object} updatedFields - The fields modified by the user
 * @returns {Object} The finalized question override
 */
export function saveQuestionOverride(originalOrId, updatedFields = {}) {
  if (!originalOrId && !updatedFields) return null;

  const base = typeof originalOrId === "object" && originalOrId !== null ? { ...originalOrId } : {};
  const key = deriveQuestionKey(updatedFields) || deriveQuestionKey(originalOrId);

  if (!key) {
    console.warn("[QuestionOverrideService] Missing question key for override:", originalOrId);
    return null;
  }

  const safeOptions = Array.isArray(updatedFields.options)
    ? [...updatedFields.options]
    : Array.isArray(base.options)
    ? [...base.options]
    : ["", "", "", ""];

  const updated = {
    ...base,
    ...updatedFields,
    options: safeOptions,
    _userEdited: true,
    _userEditedAt: Date.now(),
    _overrideKey: key,
  };

  // 1. Update in-memory dictionary
  const currentOverrides = getOverridesSync();
  currentOverrides[key] = updated;

  // Map alternative cross-index keys for legacy 2025 questions only.
  // For 2026 questions, NEVER cross-index bare `quesId` (e.g., `1OS1.Q1`) across subjects.
  const is2026 = is2026ScopedQuestion(updated) || is2026ScopedQuestion(base);
  const altKeys = is2026
    ? [base.id, updatedFields.id].filter((k) => k && String(k).trim().startsWith("cgl_2026_"))
    : [base.id, base.quesId, base.shift_id, updatedFields.id, updatedFields.quesId, updatedFields.shift_id];
  altKeys.forEach((k) => {
    if (k && String(k).trim()) {
      currentOverrides[String(k).trim()] = updated;
    }
  });

  inMemoryCache = currentOverrides;

  // 2. Synchronous write to localStorage (<2ms)
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(currentOverrides));
      localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(currentOverrides));
    } catch (e) {
      console.warn("[QuestionOverrideService] localStorage write error:", e);
    }
  }

  // 3. Asynchronous write to IndexedDB for high storage durability
  getDB().then((db) => {
    if (!db) return;
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put({ key, data: updated, timestamp: Date.now() });
      altKeys.forEach((k) => {
        if (k && String(k).trim() && String(k).trim() !== key) {
          store.put({ key: String(k).trim(), data: updated, timestamp: Date.now() });
        }
      });
    } catch (err) {
      console.warn("[QuestionOverrideService] IndexedDB put error:", err);
    }
  });

  // 4. Reactive notification dispatch
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("ssc-question-overrides-updated", {
        detail: { key, updated, overrides: currentOverrides },
      })
    );
    window.dispatchEvent(new Event("ssc-storage"));
    window.dispatchEvent(new Event("storage"));

    // 5. Trigger instant non-blocking cloud sync so edits persist to Firestore immediately
    try {
      import("../utils/cloudSync.js")
        .then((m) => {
          if (m && typeof m.scheduleCloudSync === "function") {
            m.scheduleCloudSync(300);
          }
        })
        .catch(() => {});
    } catch {}
  }

  return updated;
}

function sanitizeQuestionTypography(text) {
  if (!text || typeof text !== "string") return "";
  let s = text;
  s = s.replace(/\x0crac/g, "\\frac");
  s = s.replace(/\x0c/g, "\\f");
  s = s.replace(/\\qquad\b/g, " ");
  s = s.replace(/\\quad\b/g, " ");

  // Known corrupted shift repairs
  s = s.replace(/\\frac\{1\}\{\s*7\s*\+\s*\$?\\sqrt\{2\}\$?\}/g, "\\frac{1}{\\sqrt{7} + \\sqrt{2}}");
  s = s.replace(/\\frac\{1\}\{\s*7\s*-\s*\$?\\sqrt\{2\}\$?\}/g, "\\frac{1}{\\sqrt{7} - \\sqrt{2}}");
  s = s.replace(/\\frac\{1\}\{\s*7\s*\+\s*2\s*\}/g, "\\frac{1}{\\sqrt{7} + \\sqrt{2}}");
  s = s.replace(/\\frac\{1\}\{\s*7\s*-\s*2\s*\}/g, "\\frac{1}{\\sqrt{7} - \\sqrt{2}}");
  s = s.replace(/\\sqrt\{7\s*\+\s*4\s*\$?\\sqrt\{3\}\$?\}\$?/g, "\\sqrt{7 + 4\\sqrt{3}}");

  // Strip inner dollars
  s = s.replace(/\$\$([\s\S]*?)\$\$/g, (m, inner) => "$$" + inner.replace(/\$/g, "") + "$$");
  s = s.replace(/\(\$/g, "(");
  s = s.replace(/\\left\(\s*\$/g, "\\left(");
  s = s.replace(/\$\s*\\right\)/g, "\\right)");
  s = s.replace(/\{\$/g, "{");
  s = s.replace(/\$\}/g, "}");
  s = s.replace(/([+\-*\/=])\s*\$/g, "$1 ");
  s = s.replace(/\$\s*([+\-*\/=])/g, " $1");
  s = s.replace(/\$\s*\\dots/g, "\\dots");
  s = s.replace(/\\dots\s*\$/g, "\\dots");

  // Fix trailing dollars
  s = s.replace(/(?<=\s|\(|\b)(\d+(?:\.\d+)?)\$/g, "$1");
  return s;
}

/**
 * Deep-merges static question array with persisted overrides.
 * Guarantees that any user edits override static data immediately.
 * 
 * @param {Array<Object>} questionsList - Static question array
 * @returns {Array<Object>} Question array with overrides applied
 */
export function deepMergeOverrides(questionsList) {
  if (!Array.isArray(questionsList) || questionsList.length === 0) {
    return questionsList || [];
  }

  const overrides = getOverridesSync();
  if (!overrides || Object.keys(overrides).length === 0) {
    return questionsList;
  }

  let modified = false;
  const result = questionsList.map((q) => {
    if (!q) return q;
    const is2026 = is2026ScopedQuestion(q);
    const key = deriveQuestionKey(q);
    const idKey = q.id ? String(q.id).trim() : null;
    const quesIdKey = !is2026 && q.quesId ? String(q.quesId).trim() : null;
    const shiftIdKey = !is2026 && q.shift_id ? String(q.shift_id).trim() : null;

    const rawOvr = (key && overrides[key]) ||
      (idKey && overrides[idKey]) ||
      (quesIdKey && overrides[quesIdKey]) ||
      (shiftIdKey && overrides[shiftIdKey]);

    if (rawOvr) {
      modified = true;
      const cleanOvr = {
        ...rawOvr,
        question: sanitizeQuestionTypography(rawOvr.question || q.question),
        options: Array.isArray(rawOvr.options)
          ? rawOvr.options.map(opt => sanitizeQuestionTypography(opt))
          : q.options,
        explanation: sanitizeQuestionTypography(rawOvr.explanation || q.explanation),
      };
      return {
        ...q,
        ...cleanOvr,
      };
    }
    return q;
  });

  return modified ? result : questionsList;
}

/**
 * Removes an override for a question.
 */
export function removeQuestionOverride(qOrKey) {
  const key = deriveQuestionKey(qOrKey);
  if (!key) return;

  const currentOverrides = getOverridesSync();
  let changed = false;

  if (currentOverrides[key]) {
    delete currentOverrides[key];
    changed = true;
  }

  if (typeof qOrKey === "object" && qOrKey !== null) {
    const keysToRemove = is2026ScopedQuestion(qOrKey)
      ? [qOrKey.id]
      : [qOrKey.id, qOrKey.quesId, qOrKey.shift_id];
    keysToRemove.forEach((k) => {
      if (k && currentOverrides[String(k).trim()]) {
        delete currentOverrides[String(k).trim()];
        changed = true;
      }
    });
  }

  if (changed) {
    inMemoryCache = currentOverrides;
    if (typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(currentOverrides));
        localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(currentOverrides));
      } catch {}
    }
    getDB().then((db) => {
      if (!db) return;
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        store.delete(key);
      } catch {}
    });

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("ssc-question-overrides-updated", {
          detail: { key, deleted: true, overrides: currentOverrides },
        })
      );
      window.dispatchEvent(new Event("ssc-storage"));
      window.dispatchEvent(new Event("storage"));
    }
  }
}

export default {
  deriveQuestionKey,
  getOverridesSync,
  saveQuestionOverride,
  deepMergeOverrides,
  removeQuestionOverride,
};

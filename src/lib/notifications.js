import { getUserName } from "./storage.js";
import { to12h } from "./studyUtils.js";
import { playReusableAlertChime } from "@/utils/audioSingleton";
import { StorageManager } from "./StorageManager.js";
import { fetchWithTimeout } from "@/utils/fetchWithTimeout";
import { isNativeCapacitorRuntime } from "./nativePlatform.js";

function isNativeCapacitor() {
  return isNativeCapacitorRuntime();
}

const SW_IDB_NAME = "apex_surge_sw_db";
const SW_IDB_VERSION = 3;
const SW_REMINDERS_STORE = "reminders";
const SW_SHOWN_TAGS_STORE = "shown_tags";
const SHOWN_TAGS_LS_KEY = "apex_shown_tags_ledger_v1";
const DEFAULT_IST_TZ = "Asia/Kolkata";

let swRegistration = null;
let _autoSubInitialized = false;

/**
 * Shared IST (Asia/Kolkata) date/time helper so frontend, SW, and server compute identical dateKeyIST & minutes.
 */
export function getISTDateTimeParts() {
  const now = new Date();
  try {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: DEFAULT_IST_TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = fmt.formatToParts(now);
    const map = {};
    for (const p of parts) map[p.type] = p.value;
    let h = parseInt(map.hour, 10);
    if (h === 24) h = 0;
    const m = parseInt(map.minute, 10);
    if (map.year && map.month && map.day && !isNaN(h) && !isNaN(m)) {
      return {
        dateKeyIST: `${map.year}-${map.month}-${map.day}`,
        currentMinuteIST: h * 60 + m,
        hhmmIST: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
      };
    }
  } catch {}

  const d = new Date(now.getTime() + 330 * 60 * 1000);
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const h = d.getUTCHours();
  const m = d.getUTCMinutes();
  return {
    dateKeyIST: `${y}-${mo}-${day}`,
    currentMinuteIST: h * 60 + m,
    hhmmIST: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
  };
}

/**
 * Compute tomorrow's (or +offsetDays) IST date key "YYYY-MM-DD" for next-day offline pre-scheduling.
 */
export function getNextDateKeyIST(offsetDays = 1) {
  const shifted = new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000);
  try {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: DEFAULT_IST_TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const parts = fmt.formatToParts(shifted);
    const map = {};
    for (const p of parts) map[p.type] = p.value;
    if (map.year && map.month && map.day) {
      return `${map.year}-${map.month}-${map.day}`;
    }
  } catch {}
  const d = new Date(shifted.getTime() + 330 * 60 * 1000);
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${mo}-${day}`;
}

export function sanitizeSlotId(rawId) {
  return String(rawId || "slot")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 64);
}

/**
 * Strict deterministic notification tag shared across server Web Push, Service Worker, and localReminderEngine.
 * Including optional `time24` ensures editing a task/goal's scheduled time generates a fresh tag instead of being skipped.
 */
export function buildDeterministicSlotTag(dateKeyIST, slotId, time24 = "") {
  const datePart = dateKeyIST || getISTDateTimeParts().dateKeyIST;
  const timeSuffix = time24 ? `-${String(time24).replace(/[^0-9]/g, "").slice(0, 4)}` : "";
  return `apex-slot-${datePart}-${sanitizeSlotId(slotId)}${timeSuffix}`;
}

function readShownTagsLocal() {
  try {
    if (typeof localStorage === "undefined") return {};
    const raw = localStorage.getItem(SHOWN_TAGS_LS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeShownTagLocal(tag, dateKeyIST) {
  try {
    if (typeof localStorage === "undefined" || !tag) return;
    const map = readShownTagsLocal();
    const cutoff = Date.now() - 48 * 60 * 60 * 1000;
    for (const k of Object.keys(map)) {
      if (Number(map[k] || 0) < cutoff) delete map[k];
    }
    map[tag] = Date.now();
    localStorage.setItem(SHOWN_TAGS_LS_KEY, JSON.stringify(map));
    if (dateKeyIST) {
      // keep marker lightweight
    }
  } catch {}
}

export function markTagShownInLocalCache(tag, dateKeyIST = getISTDateTimeParts().dateKeyIST) {
  writeShownTagLocal(tag, dateKeyIST);
}

export function hasTagBeenShownInLocalCache(tag) {
  if (!tag) return false;
  const map = readShownTagsLocal();
  return Boolean(map[tag]);
}

/**
 * Open `apex_surge_sw_db` v3 IndexedDB store shared between main thread and Service Worker.
 */
function openRemindersDB() {
  return new Promise((resolve) => {
    if (typeof indexedDB === "undefined") return resolve(null);
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    const timer = setTimeout(() => finish(null), 600);
    try {
      const req = indexedDB.open(SW_IDB_NAME, SW_IDB_VERSION);
      req.onupgradeneeded = (e) => {
        const target = /** @type {any} */ (e.target);
        const db = target?.result;
        if (db && !db.objectStoreNames.contains(SW_REMINDERS_STORE)) {
          db.createObjectStore(SW_REMINDERS_STORE, { keyPath: "id" });
        }
        if (db && !db.objectStoreNames.contains(SW_SHOWN_TAGS_STORE)) {
          db.createObjectStore(SW_SHOWN_TAGS_STORE, { keyPath: "tag" });
        }
      };
      req.onsuccess = (e) => {
        clearTimeout(timer);
        const target = /** @type {any} */ (e.target);
        finish(target?.result || null);
      };
      req.onerror = () => {
        clearTimeout(timer);
        finish(null);
      };
      req.onblocked = () => {
        clearTimeout(timer);
        finish(null);
      };
    } catch {
      clearTimeout(timer);
      finish(null);
    }
  });
}

/**
 * Shared IndexedDB + localStorage deduplication gate.
 * Atomically claims `tag` in `apex_surge_sw_db -> shown_tags`.
 * Returns `true` if newly claimed (safe to display), `false` if already shown by SW or local engine.
 */
export async function claimNotificationTag(
  tag,
  dateKeyIST = getISTDateTimeParts().dateKeyIST,
  source = "local"
) {
  if (!tag) return true;
  if (hasTagBeenShownInLocalCache(tag)) {
    return false;
  }

  // Check if OS tray already has a notification with this tag (web SW only)
  if (!isNativeCapacitor()) {
    try {
      const reg = swRegistration || (typeof navigator !== "undefined" && "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration("/") : null);
      if (reg && typeof reg.getNotifications === "function") {
        const active = await reg.getNotifications({ tag });
        if (Array.isArray(active) && active.length > 0) {
          writeShownTagLocal(tag, dateKeyIST);
          return false;
        }
      }
    } catch {}
  }

  const db = await openRemindersDB();
  if (!db) {
    writeShownTagLocal(tag, dateKeyIST);
    return true;
  }

  const claimed = await new Promise((resolve) => {
    let didClaim = true;
    try {
      const tx = db.transaction(SW_SHOWN_TAGS_STORE, "readwrite");
      const store = tx.objectStore(SW_SHOWN_TAGS_STORE);
      const getReq = store.get(tag);
      getReq.onsuccess = () => {
        if (getReq.result) {
          didClaim = false;
          return;
        }
        didClaim = true;
        store.put({
          tag,
          dateKeyIST,
          source,
          shownAt: Date.now(),
        });
      };
      tx.oncomplete = () => {
        try { db.close(); } catch {}
        resolve(didClaim);
      };
      tx.onerror = () => {
        try { db.close(); } catch {}
        resolve(true);
      };
    } catch {
      try { db.close(); } catch {}
      resolve(true);
    }
  });

  writeShownTagLocal(tag, dateKeyIST);
  return Boolean(claimed);
}

/**
 * Retrieve Firebase Auth Bearer token + uid (non-blocking) for authenticated /api/push/* Firestore sync.
 */
export async function getFirebaseAuthContext() {
  try {
    const { auth } = await import("./firebase.js");
    const currentUser = auth?.currentUser;
    if (!currentUser || !currentUser.uid) {
      const cachedUid = typeof localStorage !== "undefined" ? localStorage.getItem("apex_last_uid") : null;
      return { uid: cachedUid && cachedUid !== "local-guest-user" ? cachedUid : null, idToken: null };
    }
    const idToken = await Promise.race([
      currentUser.getIdToken(),
      new Promise((resolve) => setTimeout(() => resolve(null), 1500)),
    ]);
    return {
      uid: currentUser.uid,
      idToken: typeof idToken === "string" ? idToken : null,
    };
  } catch {
    return { uid: null, idToken: null };
  }
}

const NOTIF_DEFAULTS_MIGRATED_KEY = "apex_notif_defaults_v2";
const APP_NOTIF_EXPLICIT_OPT_OUT_KEY = "apex_app_notif_user_opt_out_v1";
const GOAL_REMINDERS_EXPLICIT_OPT_OUT_KEY = "apex_goal_reminders_user_opt_out_v1";

function ensureDefaultNotificationPrefs() {
  if (typeof window === "undefined") return;
  try {
    if (localStorage.getItem(NOTIF_DEFAULTS_MIGRATED_KEY) !== "1") {
      if (localStorage.getItem(APP_NOTIF_EXPLICIT_OPT_OUT_KEY) !== "true") {
        localStorage.setItem("app_notifications_enabled", "true");
      }
      if (localStorage.getItem(GOAL_REMINDERS_EXPLICIT_OPT_OUT_KEY) !== "true") {
        localStorage.setItem("goal_reminders_enabled", "true");
      }
      localStorage.setItem(NOTIF_DEFAULTS_MIGRATED_KEY, "1");
    } else {
      if (localStorage.getItem("app_notifications_enabled") === null) {
        localStorage.setItem("app_notifications_enabled", "true");
      }
      if (localStorage.getItem("goal_reminders_enabled") === null) {
        localStorage.setItem("goal_reminders_enabled", "true");
      }
    }
  } catch {}
}

/**
 * Initialize default notification preferences to true and attach automatic
 * first-interaction permission + Web Push + FCM subscription listener.
 */
function ensureAlwaysOnNotificationsInitialized() {
  if (typeof window === "undefined") return;
  ensureDefaultNotificationPrefs();

  if (_autoSubInitialized || isNativeCapacitor()) return;
  _autoSubInitialized = true;

  const autoActivatePush = async () => {
    try {
      if (isNativeCapacitor()) return;
      if (typeof Notification === "undefined") return;
      if (Notification.permission === "default") {
        await requestNotificationPermission();
      }
      if (Notification.permission === "granted") {
        await subscribeToWebPushAndSyncWithServer().catch(() => {});
        getFCMToken().catch(() => {});
      }
    } catch {}
  };

  if (typeof Notification !== "undefined" && Notification.permission === "granted") {
    setTimeout(autoActivatePush, 1500);
    window.addEventListener(
      "apex-sw-activated",
      () => {
        subscribeToWebPushAndSyncWithServer().catch(() => {});
        getFCMToken().catch(() => {});
      },
      { once: true }
    );
  } else if (typeof Notification !== "undefined" && Notification.permission === "default") {
    const onFirstInteraction = () => {
      window.removeEventListener("pointerdown", onFirstInteraction);
      window.removeEventListener("keydown", onFirstInteraction);
      autoActivatePush();
    };
    window.addEventListener("pointerdown", onFirstInteraction, { once: true, passive: true });
    window.addEventListener("keydown", onFirstInteraction, { once: true, passive: true });
  }
}

if (typeof window !== "undefined") {
  ensureDefaultNotificationPrefs();
  setTimeout(() => {
    try {
      ensureAlwaysOnNotificationsInitialized();
    } catch {}
  }, 0);
}

export function isAppNotificationsEnabled() {
  try {
    ensureDefaultNotificationPrefs();
    const val = localStorage.getItem("app_notifications_enabled");
    return val !== null ? JSON.parse(val) !== false : true;
  } catch {
    return true;
  }
}

export function setAppNotificationsEnabled(enabled) {
  const boolVal = Boolean(enabled);
  try {
    localStorage.setItem(NOTIF_DEFAULTS_MIGRATED_KEY, "1");
    if (!boolVal) {
      localStorage.setItem(APP_NOTIF_EXPLICIT_OPT_OUT_KEY, "true");
    } else {
      localStorage.removeItem(APP_NOTIF_EXPLICIT_OPT_OUT_KEY);
    }
    localStorage.setItem("app_notifications_enabled", JSON.stringify(boolVal));
    StorageManager.setItem("app_notifications_enabled", boolVal, { showToast: false });
    if (!boolVal && !isNativeCapacitor() && typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.controller?.postMessage({ type: "CANCEL_ALL_NOTIFICATIONS" });
    }
    window.dispatchEvent(
      new CustomEvent("ssc-storage", {
        detail: { key: "app_notifications_enabled", value: boolVal },
      })
    );
  } catch {}
  return boolVal;
}

export function isGoalRemindersEnabled() {
  try {
    ensureDefaultNotificationPrefs();
    const val = localStorage.getItem("goal_reminders_enabled");
    return val !== null ? JSON.parse(val) !== false : true;
  } catch {
    return true;
  }
}

export function setGoalRemindersEnabled(enabled) {
  const boolVal = Boolean(enabled);
  try {
    localStorage.setItem(NOTIF_DEFAULTS_MIGRATED_KEY, "1");
    if (!boolVal) {
      localStorage.setItem(GOAL_REMINDERS_EXPLICIT_OPT_OUT_KEY, "true");
    } else {
      localStorage.removeItem(GOAL_REMINDERS_EXPLICIT_OPT_OUT_KEY);
    }
    localStorage.setItem("goal_reminders_enabled", JSON.stringify(boolVal));
    StorageManager.setItem("goal_reminders_enabled", boolVal, { showToast: false });
    window.dispatchEvent(
      new CustomEvent("ssc-storage", {
        detail: { key: "goal_reminders_enabled", value: boolVal },
      })
    );
  } catch {}
  return boolVal;
}

const SUB_SLOT_REMINDERS_KEY = "goal_subslot_reminders_enabled";

export function isSubSlotRemindersEnabled() {
  try {
    if (typeof localStorage !== "undefined") {
      const val = localStorage.getItem(SUB_SLOT_REMINDERS_KEY);
      if (val === "false") return false;
      if (val === "true") return true;
    }
  } catch {}
  return true;
}

export function setSubSlotRemindersEnabled(enabled) {
  const boolVal = Boolean(enabled);
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SUB_SLOT_REMINDERS_KEY, boolVal ? "true" : "false");
    }
    window.dispatchEvent(
      new CustomEvent("ssc-storage", {
        detail: { key: SUB_SLOT_REMINDERS_KEY, value: boolVal },
      })
    );
  } catch {}
  return boolVal;
}

/**
 * Accurately parse a goal time or time range into 24-hour "HH:MM" start time.
 */
export function parseGoalStartTime24h(timeStr, options = {}) {
  if (!timeStr || typeof timeStr !== "string") return null;
  const cleaned = timeStr.trim();
  if (!cleaned) return null;

  const parts = cleaned.split(/\s*(?:–|—|-|to)\s*/i);
  const startPart = (parts[0] || "").trim();
  const endPart = (parts[1] || "").trim();

  const match = startPart.match(/(\d{1,2})(?:[:.](\d{2}))?/);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = match[2] !== undefined ? parseInt(match[2], 10) : 0;
  if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }

  const startLower = startPart.toLowerCase();
  const endLower = endPart.toLowerCase();
  const hasStartAm = /\bam\b|a\.m\./i.test(startLower) || /\d\s*am/i.test(startLower);
  const hasStartPm = /\bpm\b|p\.m\./i.test(startLower) || /\d\s*pm/i.test(startLower);
  const hasEndAm = /\bam\b|a\.m\./i.test(endLower) || /\d\s*am/i.test(endLower);
  const hasEndPm = /\bpm\b|p\.m\./i.test(endLower) || /\d\s*pm/i.test(endLower);

  const endMatch = endPart.match(/(\d{1,2})(?:[:.](\d{2}))?/);
  const endHours = endMatch ? parseInt(endMatch[1], 10) : null;

  if (hasStartAm) {
    if (hours === 12) hours = 0;
  } else if (hasStartPm) {
    if (hours < 12) hours += 12;
  } else if (hours >= 13 && hours <= 23) {
    // Explicit 24-hour format
  } else if (hasEndAm) {
    if (hours === 12) {
      hours = 0;
    } else if (
      hours >= 9 &&
      hours <= 11 &&
      endHours !== null &&
      (endHours === 12 || (endHours >= 1 && endHours <= 3))
    ) {
      hours += 12;
    }
  } else if (hasEndPm) {
    const isMorningToNoon =
      hours >= 5 &&
      hours <= 11 &&
      endHours !== null &&
      (endHours === 12 || (endHours >= 1 && endHours <= 6 && hours > endHours));
    if (!isMorningToNoon && hours < 12) {
      hours += 12;
    }
  } else if (hours >= 1 && hours <= 11) {
    const hasPrevAfternoon =
      typeof options?.prevSlotMinutes === "number" &&
      !Number.isNaN(options.prevSlotMinutes) &&
      options.prevSlotMinutes >= 12 * 60;

    const spansAcrossNoon =
      !hasPrevAfternoon &&
      endHours !== null &&
      hours >= 5 &&
      hours <= 11 &&
      (endHours === 12 || (endHours >= 1 && endHours <= 5 && hours > endHours));

    if (spansAcrossNoon) {
      // keep morning
    } else if (typeof options?.prevSlotMinutes === "number" && !Number.isNaN(options.prevSlotMinutes)) {
      const prevMins = options.prevSlotMinutes;
      const amMins = hours * 60 + minutes;
      const pmMins = (hours + 12) * 60 + minutes;
      if (hours >= 1 && hours <= 4 && prevMins >= 720) {
        hours += 12;
      } else if (amMins < prevMins - 15 && pmMins >= prevMins - 15) {
        hours += 12;
      }
    } else if (hours >= 1 && hours <= 5) {
      hours += 12;
    }
  }

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function dispatchInAppNotification({ title, body, tag, playSound = true }) {
  if (playSound) {
    try {
      playReusableAlertChime();
    } catch {}
  }
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(
        new CustomEvent("apex-in-app-notification", {
          detail: {
            id: tag || "notif_" + Date.now(),
            title: title || "⏰ Study Reminder",
            body: body || "",
            timestamp: Date.now(),
          },
        })
      );
    } catch {}
  }
}

let _bgSyncRegistered = false;

function ensureBackgroundSyncRegistered(reg) {
  if (!reg || _bgSyncRegistered) return;
  _bgSyncRegistered = true;
  try {
    if ("periodicSync" in reg && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: /** @type {any} */ ("periodic-background-sync") })
        .then((status) => {
          if (status.state === "granted") {
            /** @type {any} */ (reg).periodicSync
              .register("apex-reminder-check", { minInterval: 5 * 60 * 1000 })
              .catch(() => {});
            /** @type {any} */ (reg).periodicSync
              .register("check-reminders", { minInterval: 10 * 60 * 1000 })
              .catch(() => {});
          }
        })
        .catch(() => {});
    }
    if ("sync" in reg) {
      /** @type {any} */ (reg).sync.register("apex-reminder-check").catch(() => {});
      /** @type {any} */ (reg).sync.register("check-reminders").catch(() => {});
    }
  } catch {}
}

/**
 * Unregister any competing Service Workers so strictly ONE unified PWA SW owns scope `/`.
 */
async function cleanupCompetingServiceWorkers() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    const rootScope = new URL("/", window.location.origin).href;
    for (const reg of regs) {
      const scriptUrl =
        reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL || "";
      const isUnifiedRootSw =
        reg.scope === rootScope &&
        (scriptUrl.endsWith("/sw.js") || scriptUrl.includes("/dev-sw.js"));
      if (!isUnifiedRootSw) {
        await reg.unregister().catch(() => {});
      }
    }
  } catch {}
}

/**
 * Register the SINGLE unified PWA Service Worker at scope `/` (/dev-sw.js?dev-sw in dev, /sw.js in prod)
 */
export async function registerServiceWorker() {
  if (isNativeCapacitor()) {
    return null;
  }
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }
  if (swRegistration && swRegistration.active) {
    ensureBackgroundSyncRegistered(swRegistration);
    return swRegistration;
  }
  try {
    if (typeof window !== "undefined" && window.__APEX_SW_REG_PROMISE__) {
      const existingReg = await window.__APEX_SW_REG_PROMISE__.catch(() => null);
      if (existingReg) {
        swRegistration = existingReg;
        ensureBackgroundSyncRegistered(existingReg);
        return existingReg;
      }
    }

    await cleanupCompetingServiceWorkers();

    const swUrl = import.meta.env.DEV ? "/dev-sw.js?dev-sw" : "/sw.js";
    const regPromise = navigator.serviceWorker.register(swUrl, {
      scope: "/",
      type: "classic",
      updateViaCache: "none",
    });
    if (typeof window !== "undefined" && !window.__APEX_SW_REG_PROMISE__) {
      window.__APEX_SW_REG_PROMISE__ = regPromise;
    }
    const reg = await regPromise;
    swRegistration = reg;
    ensureBackgroundSyncRegistered(reg);

    return reg;
  } catch (err) {
    console.warn("PWA Service Worker registration failed:", err);
    return null;
  }
}

export async function requestNotificationPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "denied";
  }

  if (Notification.permission === "granted") {
    return "granted";
  }

  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (err) {
    console.warn("Failed to request system notification permission:", err);
    return Notification.permission || "denied";
  }
}

export async function getReadyServiceWorker(timeoutMs = 4500) {
  if (isNativeCapacitor()) return null;
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return null;
  if (swRegistration && swRegistration.active) return swRegistration;
  try {
    if (typeof window !== "undefined" && window.__APEX_SW_REG_PROMISE__) {
      const pendingReg = await Promise.race([
        window.__APEX_SW_REG_PROMISE__.catch(() => null),
        new Promise((resolve) => setTimeout(() => resolve(null), Math.min(timeoutMs, 2000))),
      ]);
      if (pendingReg) swRegistration = pendingReg;
    }
    if (swRegistration && swRegistration.active) return swRegistration;
    const reg = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => setTimeout(() => resolve(swRegistration || null), timeoutMs)),
    ]);
    if (reg) swRegistration = reg;
    return reg || null;
  } catch {
    return swRegistration || null;
  }
}

/**
 * Request FCM device token using ONLY the single unified root PWA Service Worker registration
 * (never lets Firebase register a competing /firebase-messaging-sw.js scope).
 */
export async function getFCMToken(user = null) {
  try {
    if (isNativeCapacitor()) return null;
    if (typeof window === "undefined" || !("Notification" in window)) return null;
    if (typeof navigator !== "undefined" && !navigator.onLine) return null;
    if (Notification.permission !== "granted") return null;
    try {
      if (window.self !== window.top) return null;
    } catch {
      return null;
    }

    const reg = await getReadyServiceWorker(4500);
    // CRITICAL: Require an active unified root SW so Firebase Messaging never spawns a second SW
    if (!reg || !reg.active || !("pushManager" in reg)) return null;

    const [{ initMessaging }, { getToken }] = await Promise.all([
      import("./firebase.js"),
      import("firebase/messaging"),
    ]);
    const messaging = await initMessaging();
    if (!messaging) return null;

    const token = await getToken(messaging, {
      serviceWorkerRegistration: reg,
    });

    if (token) {
      localStorage.setItem("ssc_fcm_token", token);

      const targetUser = user || (await import("./firebase.js")).auth?.currentUser;
      if (targetUser && targetUser.uid && navigator.onLine) {
        const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
        const { db } = await import("./firebase.js");
        if (db) {
          await setDoc(
            doc(db, "users", targetUser.uid),
            {
              fcmToken: token,
              fcmTokenUpdatedAt: serverTimestamp(),
            },
            { merge: true }
          ).catch(() => {});
        }
      }
    }
    return token;
  } catch (err) {
    console.debug("FCM registration token unavailable in current environment:", err);
    return null;
  }
}

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function areVapidKeysEqual(existingAppServerKey, expectedUint8) {
  if (!existingAppServerKey || !expectedUint8) return false;
  try {
    const existingBytes =
      existingAppServerKey instanceof Uint8Array
        ? existingAppServerKey
        : new Uint8Array(existingAppServerKey);
    if (existingBytes.length !== expectedUint8.length) return false;
    for (let i = 0; i < existingBytes.length; i++) {
      if (existingBytes[i] !== expectedUint8[i]) return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function getOrCreateDeviceId() {
  if (typeof window === "undefined") return "server";
  try {
    let deviceId = localStorage.getItem("apex_device_id");
    if (!deviceId) {
      deviceId = "device_" + Math.random().toString(36).slice(2, 10) + "_" + Date.now().toString(36);
      localStorage.setItem("apex_device_id", deviceId);
    }
    return deviceId;
  } catch {
    return "device_default";
  }
}

export function isRunningInIframe() {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/**
 * Subscribe to W3C Web Push using the exact VAPID public key exposed by GET /api/vapid-public-key,
 * then register on POST /api/push/subscribe (persisting server-side + Firestore).
 */
export async function subscribeToWebPushAndSyncWithServer() {
  try {
    if (isNativeCapacitor()) return null;
    if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      return null;
    }
    if (typeof Notification === "undefined" || Notification.permission !== "granted") {
      return null;
    }

    await registerServiceWorker();
    const reg = await getReadyServiceWorker(4500);
    if (!reg || !reg.pushManager) return null;

    let subscription = await reg.pushManager.getSubscription();
    let activeVapidKey = null;

    const keyRes = await fetchWithTimeout("/api/vapid-public-key", { cache: "no-store" }, 4000).catch(() => null);
    if (keyRes && keyRes.ok) {
      const { publicKey } = await keyRes.json();
      if (publicKey) {
        activeVapidKey = publicKey;
        const convertedKey = urlBase64ToUint8Array(publicKey);
        const existingAppKey = subscription?.options?.applicationServerKey;
        const storedVapidKey = localStorage.getItem("apex_web_push_vapid_key");
        const keyMismatch =
          (existingAppKey && !areVapidKeysEqual(existingAppKey, convertedKey)) ||
          (storedVapidKey && storedVapidKey !== publicKey);
        if (subscription && keyMismatch) {
          await subscription.unsubscribe().catch(() => {});
          subscription = null;
        }
        if (!subscription) {
          subscription = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: convertedKey,
          });
        }
      }
    }

    if (subscription) {
      const subJson = typeof subscription.toJSON === "function" ? subscription.toJSON() : subscription;
      localStorage.setItem("apex_web_push_subscription", JSON.stringify(subJson));
      if (activeVapidKey) {
        localStorage.setItem("apex_web_push_vapid_key", activeVapidKey);
      }

      const deviceId = getOrCreateDeviceId();
      const { uid, idToken } = await getFirebaseAuthContext();
      const headers = { "Content-Type": "application/json" };
      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      }

      const res = await fetchWithTimeout(
        "/api/push/subscribe",
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            deviceId,
            uid,
            subscription: subJson,
            timezone: DEFAULT_IST_TZ,
            timeZone: DEFAULT_IST_TZ,
            timezoneOffset: -330,
            updatedAt: Date.now(),
          }),
        },
        4000
      ).catch(() => null);

      if (res && res.ok) {
        const resData = await res.json().catch(() => null);
        if (resData?.serverVapidPublicKey) {
          localStorage.setItem("apex_web_push_vapid_key", resData.serverVapidPublicKey);
        }
        if (resData?.updatedAt) {
          localStorage.setItem("apex_push_last_synced_at", String(resData.updatedAt));
        }
        window.dispatchEvent(
          new CustomEvent("apex-push-subscribed", {
            detail: { deviceId, subscription: subJson, updatedAt: resData?.updatedAt || Date.now() },
          })
        );
      }
    }

    return subscription;
  } catch (err) {
    console.debug("[WebPush] Subscription note:", err);
    return null;
  }
}

let _lastPushHealthCheckAt = 0;
export async function verifyAndHealWebPushSubscription({ force = false } = {}) {
  try {
    if (isNativeCapacitor()) return { checked: false, healed: false };
    if (typeof window === "undefined" || (typeof navigator !== "undefined" && !navigator.onLine)) {
      return { checked: false, healed: false };
    }
    if (isRunningInIframe()) return { checked: false, healed: false };
    if (typeof Notification === "undefined" || Notification.permission !== "granted") {
      return { checked: false, healed: false };
    }
    if (!isAppNotificationsEnabled()) return { checked: false, healed: false };

    const now = Date.now();
    if (!force && now - _lastPushHealthCheckAt < 90 * 1000) {
      return { checked: false, healed: false };
    }
    _lastPushHealthCheckAt = now;

    const deviceId = getOrCreateDeviceId();
    const res = await fetchWithTimeout(
      `/api/push-status?deviceId=${encodeURIComponent(deviceId)}`,
      { cache: "no-store" },
      4000
    ).catch(() => null);
    if (!res || !res.ok) return { checked: false, healed: false };

    const status = await res.json().catch(() => null);
    if (!status) return { checked: false, healed: false };

    const storedVapid = localStorage.getItem("apex_web_push_vapid_key");
    const vapidChanged = Boolean(status.vapidPublicKey && storedVapid !== status.vapidPublicKey);
    const missingOnServer = !status.deviceSubscribed;
    const serverFlaggedError = Boolean(status.needsResubscribe);
    const missingReminders = isGoalRemindersEnabled() && Number(status.reminderCount || 0) === 0;

    if (vapidChanged || missingOnServer || serverFlaggedError || missingReminders) {
      const healedSub = await subscribeToWebPushAndSyncWithServer().catch(() => null);
      return { checked: true, healed: Boolean(healedSub), status };
    }
    return { checked: true, healed: false, status };
  } catch {
    return { checked: false, healed: false };
  }
}

/**
 * Collect comprehensive diagnostics for UI status banners & Settings modal
 */
export async function getNotificationDiagnostics() {
  const inIframe = isRunningInIframe();
  const supported =
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator;
  const pushSupported = typeof window !== "undefined" && "PushManager" in window;
  const permission = typeof Notification !== "undefined" ? Notification.permission : "unsupported";

  let swActive = false;
  let pushSubscribed = false;

  if (!isNativeCapacitor() && typeof navigator !== "undefined" && "serviceWorker" in navigator) {
    try {
      const reg = (await navigator.serviceWorker.getRegistration("/")) || swRegistration;
      swActive = Boolean(reg && (reg.active || navigator.serviceWorker.controller));
      if (reg && reg.pushManager) {
        const sub = await reg.pushManager.getSubscription();
        pushSubscribed = Boolean(sub);
      }
    } catch {}
  }

  const deviceId = typeof window !== "undefined" ? localStorage.getItem("apex_device_id") : null;
  const lastSyncedLocal =
    typeof window !== "undefined" ? Number(localStorage.getItem("apex_push_last_synced_at") || 0) || null : null;

  return {
    isInIframe: inIframe,
    supported,
    pushSupported,
    permission,
    swActive,
    pushSubscribed,
    appNotificationsEnabled: isAppNotificationsEnabled(),
    goalRemindersEnabled: isGoalRemindersEnabled(),
    deviceId,
    lastSyncedLocal,
  };
}

/**
 * Schedule a real server-side high-urgency Web Push N seconds from now via POST /api/push/test-delayed
 * so the user can close the app immediately and verify closed-app / lock-screen delivery.
 */
export async function sendTestWebPushNotification(delaySeconds = 10) {
  const perm = await requestNotificationPermission();
  if (perm !== "granted") {
    return { success: false, error: "Notification permission not granted" };
  }

  const sub = await subscribeToWebPushAndSyncWithServer();
  if (!sub) {
    return {
      success: false,
      error: isRunningInIframe()
        ? "Push subscription blocked inside preview frame. Open the app in a full browser tab."
        : "Push subscription could not be established in this browser.",
    };
  }

  const myName = getUserName();
  const title = "🔔 Apex Surge: Closed-App Push Verified!";
  const body = `${myName ? myName + ", real" : "Real"} high-urgency Web Push delivered while the app was closed.`;

  try {
    const subJson = typeof sub.toJSON === "function" ? sub.toJSON() : sub;
    const deviceId = getOrCreateDeviceId();
    const res = await fetchWithTimeout(
      "/api/push/test-delayed",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId,
          subscription: subJson,
          delaySeconds,
          title,
          body,
        }),
      },
      4000
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok || (!data?.ok && !data?.success)) {
      return { success: false, error: data?.error || `Server returned ${res.status}` };
    }
    return {
      success: true,
      ok: true,
      delaySeconds: data.delaySeconds ?? delaySeconds,
      scheduledAtIST: data.scheduledAtIST || null,
      title,
      body,
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function requestNotificationPermissionAndSaveToken(user = null) {
  const perm = await requestNotificationPermission();
  if (perm === "granted") {
    await subscribeToWebPushAndSyncWithServer().catch(() => {});
    return await getFCMToken(user);
  }
  return null;
}

/**
 * Show a deduplicated system notification + in-app top banner + audio chime.
 * Always passes `renotify: false, requireInteraction: true, vibrate: [200, 100, 200]`.
 */
export async function showSystemNotification(title, options = {}) {
  const { silentInApp = false, playSound = true, skipDedup = false, ...notifOptions } = options;

  if (!skipDedup && notifOptions.tag && String(notifOptions.tag).startsWith("apex-slot-")) {
    const claimed = await claimNotificationTag(notifOptions.tag, getISTDateTimeParts().dateKeyIST, "system_notif");
    if (!claimed) {
      return false;
    }
  }

  if (!silentInApp) {
    dispatchInAppNotification({
      title,
      body: notifOptions.body || "",
      tag: notifOptions.tag,
      playSound,
    });
  }

  if (typeof window === "undefined" || !("Notification" in window)) {
    return false;
  }

  let permission = Notification.permission;
  if (permission === "default") {
    permission = await requestNotificationPermission();
  }
  if (permission !== "granted") {
    return false;
  }

  const defaultOptions = {
    icon: "/pwa-192x192.png",
    badge: "/badge-monochrome-96.png",
    vibrate: [200, 100, 200],
    renotify: false,
    requireInteraction: true,
    actions: [
      { action: "start_now", title: "🚀 Start Now" },
      { action: "snooze_10m", title: "💤 Snooze 10m" },
    ],
    ...notifOptions,
    renotify: false,
    data: { url: "/goals", ...(notifOptions.data || {}) },
  };

  const showViaReg = async (reg) => {
    if (!reg || typeof reg.showNotification !== "function") return false;
    try {
      await reg.showNotification(title, defaultOptions);
      return true;
    } catch {
      try {
        const { actions, vibrate, requireInteraction, ...basicOptions } = defaultOptions;
        await reg.showNotification(title, basicOptions);
        return true;
      } catch {
        return false;
      }
    }
  };

  try {
    if (swRegistration && (await showViaReg(swRegistration))) {
      return true;
    }
    if ("serviceWorker" in navigator) {
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((resolve) => setTimeout(() => resolve(null), 1200)),
      ]);
      if (reg) {
        swRegistration = reg;
        if (await showViaReg(reg)) {
          return true;
        }
      }
      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: "SHOW_NOTIFICATION",
          title,
          body: defaultOptions.body || "",
          tag: defaultOptions.tag,
        });
        return true;
      }
    }
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      const { actions, vibrate, ...windowNotifOpts } = defaultOptions;
      new Notification(title, windowNotifOpts);
      return true;
    }
    return false;
  } catch (err) {
    console.warn("Failed to show system notification via SW, falling back:", err);
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        const { actions, vibrate, ...windowNotifOpts } = defaultOptions;
        new Notification(title, windowNotifOpts);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }
}

export async function triggerTestNotification() {
  setAppNotificationsEnabled(true);

  const myName = getUserName();
  const title = "🔔 Apex Surge Alert Active!";
  const body = `${myName ? myName + ", your" : "Your"} study reminders, goal alarms, and sound alerts are working properly!`;
  const tag = "apex_test_alert_" + Date.now();

  dispatchInAppNotification({
    title,
    body,
    tag,
    playSound: true,
  });

  const perm = await requestNotificationPermission();
  registerServiceWorker().catch(() => {});
  showSystemNotification(title, {
    body,
    tag,
    silentInApp: true,
    playSound: false,
    skipDedup: true,
  }).catch(() => {});

  return { success: true, permission: perm };
}

export async function setupFCMForegroundListener(onNotification) {
  try {
    if (isNativeCapacitor()) return;
    const [{ initMessaging }, { onMessage }] = await Promise.all([
      import("./firebase.js"),
      import("firebase/messaging"),
    ]);
    const messaging = await initMessaging();
    if (!messaging) return;

    onMessage(messaging, (payload) => {
      const title = payload.notification?.title || payload.data?.title || "⏰ Task Reminder";
      const body = payload.notification?.body || payload.data?.body || "";
      const dateKeyIST = payload.data?.dateKeyIST || getISTDateTimeParts().dateKeyIST;
      const slotId = payload.data?.slotId || payload.data?.reminderId || payload.data?.taskId;
      const tag = payload.data?.tag || (slotId ? buildDeterministicSlotTag(dateKeyIST, slotId) : undefined);

      showSystemNotification(title, { body, tag });

      if (onNotification) {
        onNotification({ title, body, payload });
      }
    });
  } catch (err) {
    console.warn("Error setting up FCM foreground listener:", err);
  }
}

export async function saveReminderToIDB(reminder) {
  const db = await openRemindersDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SW_REMINDERS_STORE, "readwrite");
      const store = tx.objectStore(SW_REMINDERS_STORE);
      store.put(reminder);
      tx.oncomplete = () => {
        try { db.close(); } catch {}
        resolve(true);
      };
      tx.onerror = () => {
        try { db.close(); } catch {}
        resolve(false);
      };
    } catch {
      try { db.close(); } catch {}
      resolve(false);
    }
  });
}

export async function removeReminderFromIDB(id) {
  const db = await openRemindersDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SW_REMINDERS_STORE, "readwrite");
      const store = tx.objectStore(SW_REMINDERS_STORE);
      store.delete(id);
      tx.oncomplete = () => {
        try { db.close(); } catch {}
        resolve(true);
      };
      tx.onerror = () => {
        try { db.close(); } catch {}
        resolve(false);
      };
    } catch {
      try { db.close(); } catch {}
      resolve(false);
    }
  });
}

async function sendSWNotificationSchedule(id, title, body, delayMs, targetTime) {
  if (!isAppNotificationsEnabled()) return;
  if (targetTime <= Date.now() - 20 * 60 * 1000) {
    return;
  }

  const d = new Date(targetTime);
  const hhmm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const { dateKeyIST } = getISTDateTimeParts();
  const slotId = sanitizeSlotId(id);
  const tag = buildDeterministicSlotTag(dateKeyIST, slotId, hhmm);

  const reminderObj = {
    id: String(id),
    slotId,
    key: `${dateKeyIST}::task::${id}::${hhmm}`,
    todayKey: dateKeyIST,
    dueDate: dateKeyIST,
    title,
    body,
    reminder_time: hhmm,
    time24: hhmm,
    status: "pending",
    last_notified_date: null,
    startMinute: d.getHours() * 60 + d.getMinutes(),
    targetMinutes: d.getHours() * 60 + d.getMinutes(),
    targetTimestamp: targetTime,
    targetTime,
    tag,
    created: Date.now(),
  };

  await saveReminderToIDB(reminderObj);

  try {
    const Trigger =
      (typeof window !== "undefined" && window.TimestampTrigger) ||
      (typeof self !== "undefined" && self.TimestampTrigger);
    if (
      typeof window !== "undefined" &&
      typeof Notification !== "undefined" &&
      Notification.permission === "granted" &&
      Trigger &&
      "serviceWorker" in navigator
    ) {
      const reg = await getReadyServiceWorker(800);
      if (reg && typeof reg.showNotification === "function" && targetTime > Date.now() + 1000) {
        await reg
          .showNotification(title, {
            body,
            icon: "/pwa-192x192.png",
            badge: "/badge-monochrome-96.png",
            tag,
            renotify: false,
            requireInteraction: true,
            vibrate: [200, 100, 200],
            showTrigger: new Trigger(targetTime),
            data: { url: "/goals", reminderId: String(id), slotId, tag },
          })
          .catch(() => {});
      }
    }
  } catch {}

  const messagePayload = {
    type: "SCHEDULE_REMINDER",
    id: String(id),
    slotId,
    tag,
    title,
    body,
    delayMs,
    targetTime,
  };

  if (!isNativeCapacitor() && "serviceWorker" in navigator) {
    const targetWorker = navigator.serviceWorker.controller || (swRegistration && swRegistration.active);
    if (targetWorker) {
      targetWorker.postMessage(messagePayload);
    } else {
      navigator.serviceWorker.ready
        .then((reg) => {
          if (reg.active) {
            reg.active.postMessage(messagePayload);
          }
        })
        .catch(() => {});
    }
  }
}

/**
 * Trigger a real server-side delayed Web Push (default 10s) via POST /api/push/test-delayed
 * without firing a duplicate client-side fake notification.
 */
export async function sendTestBackgroundNotification(delaySeconds = 10) {
  const perm = await requestNotificationPermission();
  if (perm !== "granted") {
    return {
      success: false,
      delaySeconds,
      permission: perm,
      webPushResult: { success: false, error: "Notification permission not granted" },
    };
  }

  const webPushResult = await sendTestWebPushNotification(delaySeconds).catch((e) => ({
    success: false,
    error: e?.message || "Push request failed",
  }));

  return {
    success: Boolean(webPushResult?.success),
    delaySeconds,
    permission: perm,
    webPushResult,
  };
}

export async function scheduleTaskBackgroundNotification(task) {
  if (!isAppNotificationsEnabled()) return;
  if (!task || !task.reminder_time || task.status === "completed") return;

  const normalized24 = parseGoalStartTime24h(String(task.reminder_time)) || String(task.reminder_time).trim();
  const [targetH, targetM] = normalized24.split(":").map(Number);
  if (isNaN(targetH) || isNaN(targetM)) return;

  const { currentMinuteIST } = getISTDateTimeParts();
  const now = new Date();
  const secRemainderMs = now.getSeconds() * 1000 + now.getMilliseconds();
  const targetMinutes = targetH * 60 + targetM;
  const targetTs = now.getTime() - secRemainderMs + (targetMinutes - currentMinuteIST) * 60 * 1000;
  const delayMs = targetTs - now.getTime();
  if (delayMs < -20 * 60 * 1000) return;

  const myName = getUserName();
  const title = `⏰ ${task.title}`;
  const body = `${myName ? myName + ", time to start" : "Time to start"} (${to12h(normalized24)})`;

  await sendSWNotificationSchedule(`task_${task.id}`, title, body, Math.max(0, delayMs), targetTs);
}

export async function scheduleGoalBackgroundNotification(slot, todayKey, options = {}) {
  if (!isAppNotificationsEnabled() || !isGoalRemindersEnabled()) return;
  if (!slot || !slot.time || !slot.label) return;

  const startTime24 = parseGoalStartTime24h(slot.time, options);
  if (!startTime24) return;
  const [hours, minutes] = startTime24.split(":").map(Number);
  if (isNaN(hours) || isNaN(minutes)) return;

  const now = new Date();
  const targetDate = new Date();
  targetDate.setHours(hours, minutes, 0, 0);

  const delayMs = targetDate.getTime() - now.getTime();
  if (delayMs < 0) return;

  const myName = getUserName();
  const title = `🎯 Goal Reminder: ${slot.label}`;
  const body = `${myName ? myName + ", " : ""}it's ${slot.time}! Time to start: "${slot.label}".`;
  const rawId = slot.id != null ? String(slot.id) : String(slot.label);
  const goalId = rawId.startsWith("goal_") ? rawId : `goal_${rawId}`;

  await sendSWNotificationSchedule(goalId, title, body, delayMs, targetDate.getTime());
}

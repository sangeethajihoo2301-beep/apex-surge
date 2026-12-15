/* eslint-disable no-undef */
/**
 * Apex Surge — Unified Background Push & IndexedDB Reminder Notification Worker
 *
 * NOTE: This file is imported into Workbox's generated `sw.js` via `importScripts: ['/firebase-messaging-sw.js']`
 * so there is strictly ONE unified Service Worker at scope `/` handling `push`, `notificationclick`,
 * and offline precaching. Do NOT add a `fetch` event listener here.
 */

const SW_IDB_NAME = "apex_surge_sw_db";
const SW_IDB_VERSION = 3;
const SW_IDB_STORE = "reminders";
const SW_SHOWN_TAGS_STORE = "shown_tags";
const LEGACY_IDB_NAME = "ssc_reminders_db";
const DEFAULT_IST_TZ = "Asia/Kolkata";
const STRICT_WINDOW_MINUTES = 30;
const SW_META_CONFIG_KEY = "__meta_device_config__";

const scheduledTimers = new Map();
let _isCheckingDue = false;
let _recheckDueQueued = false;

function clearAllScheduledTimers() {
  for (const timerId of scheduledTimers.values()) {
    clearTimeout(timerId);
  }
  scheduledTimers.clear();
}

function sanitizeSlotIdSW(rawId) {
  return String(rawId || "slot")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 64);
}

function buildDeterministicSlotTagSW(dateKeyIST, slotId, time24 = "") {
  const timeSuffix = time24 ? `-${String(time24).replace(/[^0-9]/g, "").slice(0, 4)}` : "";
  return `apex-slot-${dateKeyIST}-${sanitizeSlotIdSW(slotId)}${timeSuffix}`;
}

function getNextDateKeySW(offsetDays = 1, offsetOverride = null, timeZoneOverride = DEFAULT_IST_TZ) {
  const shifted = new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000);
  const tz = typeof timeZoneOverride === "string" && timeZoneOverride ? timeZoneOverride : DEFAULT_IST_TZ;
  if (typeof Intl !== "undefined" && Intl.DateTimeFormat) {
    try {
      const fmt = new Intl.DateTimeFormat("en-CA", {
        timeZone: tz,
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
  }
  const effOffset =
    typeof offsetOverride === "number" && !isNaN(offsetOverride) && offsetOverride !== 0
      ? offsetOverride
      : -330;
  const d = new Date(shifted.getTime() - effOffset * 60 * 1000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Unified IST timezone helper for Service Worker (strictly defaults to Asia/Kolkata)
 */
function getTimePartsSW(offsetOverride = null, timeZoneOverride = DEFAULT_IST_TZ) {
  const now = new Date();
  const tz = typeof timeZoneOverride === "string" && timeZoneOverride ? timeZoneOverride : DEFAULT_IST_TZ;
  if (typeof Intl !== "undefined" && Intl.DateTimeFormat) {
    try {
      const fmt = new Intl.DateTimeFormat("en-CA", {
        timeZone: tz,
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
      const y = map.year;
      const m = map.month;
      const d = map.day;
      let hh = parseInt(map.hour, 10);
      if (hh === 24) hh = 0;
      const mm = parseInt(map.minute, 10);
      if (y && m && d && !isNaN(hh) && !isNaN(mm)) {
        return {
          todayKey: `${y}-${m}-${d}`,
          currentMinutes: hh * 60 + mm,
        };
      }
    } catch {}
  }

  const effOffset =
    typeof offsetOverride === "number" && !isNaN(offsetOverride) && offsetOverride !== 0
      ? offsetOverride
      : -330;

  const shifted = new Date(now.getTime() - effOffset * 60 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  const currentMinutes = shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
  return {
    todayKey: `${y}-${m}-${d}`,
    currentMinutes,
  };
}

function getTodayKeySW(offsetOverride = null, timeZoneOverride = DEFAULT_IST_TZ) {
  return getTimePartsSW(offsetOverride, timeZoneOverride).todayKey;
}

function computeTodayTimestampSW(targetMinutes, offsetOverride = null, timeZoneOverride = DEFAULT_IST_TZ) {
  if (typeof targetMinutes !== "number" || isNaN(targetMinutes)) return 0;
  const parts = getTimePartsSW(offsetOverride, timeZoneOverride);
  const diffMins = targetMinutes - parts.currentMinutes;
  const now = new Date();
  const secRemainderMs = now.getSeconds() * 1000 + now.getMilliseconds();
  return now.getTime() - secRemainderMs + diffMins * 60 * 1000;
}

function parseHHMMToMinutes(hhmm) {
  if (!hhmm || typeof hhmm !== "string") return null;
  const parts = hhmm.trim().split(":");
  if (parts.length < 2) return null;
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

/**
 * Open `apex_surge_sw_db` v3 IndexedDB store shared between main thread and Service Worker.
 * Contains `reminders` (schedule mirror) and `shown_tags` (atomic deduplication ledger).
 */
function openSwRemindersDB() {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === "undefined") return resolve(null);
      const req = indexedDB.open(SW_IDB_NAME, SW_IDB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target?.result;
        if (db && !db.objectStoreNames.contains(SW_IDB_STORE)) {
          db.createObjectStore(SW_IDB_STORE, { keyPath: "id" });
        }
        if (db && !db.objectStoreNames.contains(SW_SHOWN_TAGS_STORE)) {
          db.createObjectStore(SW_SHOWN_TAGS_STORE, { keyPath: "tag" });
        }
      };
      req.onsuccess = (e) => resolve(e.target?.result || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Atomically claim a notification tag in the shared IndexedDB `shown_tags` ledger.
 * Returns `true` if this caller claimed it first (safe to show), `false` if already shown (MUST skip).
 */
async function claimNotificationTagInIDB(tag, dateKeyIST = getTodayKeySW(), source = "sw") {
  if (!tag) return true;
  // Also check active OS notification tray for identical tag
  try {
    if (self.registration && typeof self.registration.getNotifications === "function") {
      const active = await self.registration.getNotifications({ tag });
      if (Array.isArray(active) && active.length > 0) {
        return false;
      }
    }
  } catch {}

  const db = await openSwRemindersDB();
  if (!db) return true;

  return new Promise((resolve) => {
    let claimed = true;
    try {
      const tx = db.transaction(SW_SHOWN_TAGS_STORE, "readwrite");
      const store = tx.objectStore(SW_SHOWN_TAGS_STORE);
      const getReq = store.get(tag);
      getReq.onsuccess = () => {
        if (getReq.result) {
          claimed = false;
          return;
        }
        claimed = true;
        store.put({
          tag,
          dateKeyIST,
          source,
          shownAt: Date.now(),
        });
        // Prune tags older than 48h asynchronously inside same transaction (preserve __meta_* keys)
        const allReq = store.getAll();
        allReq.onsuccess = () => {
          const cutoff = Date.now() - 48 * 60 * 60 * 1000;
          const rows = Array.isArray(allReq.result) ? allReq.result : [];
          for (const row of rows) {
            if (
              row &&
              row.tag &&
              !String(row.tag).startsWith("__meta_") &&
              row.tag !== tag &&
              Number(row.shownAt || 0) < cutoff
            ) {
              store.delete(row.tag);
            }
          }
        };
      };
      tx.oncomplete = () => {
        try { db.close(); } catch {}
        resolve(claimed);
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
}

async function saveSwDeviceMeta(meta = {}) {
  const db = await openSwRemindersDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SW_SHOWN_TAGS_STORE, "readwrite");
      const store = tx.objectStore(SW_SHOWN_TAGS_STORE);
      const getReq = store.get(SW_META_CONFIG_KEY);
      getReq.onsuccess = () => {
        const prev = getReq.result && typeof getReq.result === "object" ? getReq.result : {};
        store.put({
          ...prev,
          ...meta,
          tag: SW_META_CONFIG_KEY,
          updatedAt: Date.now(),
        });
      };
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

async function readSwDeviceMeta() {
  const db = await openSwRemindersDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SW_SHOWN_TAGS_STORE, "readonly");
      const store = tx.objectStore(SW_SHOWN_TAGS_STORE);
      const req = store.get(SW_META_CONFIG_KEY);
      req.onsuccess = () => {
        try { db.close(); } catch {}
        resolve(req.result || null);
      };
      req.onerror = () => {
        try { db.close(); } catch {}
        resolve(null);
      };
    } catch {
      try { db.close(); } catch {}
      resolve(null);
    }
  });
}

function urlBase64ToUint8ArraySW(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function getAllFromSwIDB() {
  return new Promise((resolve) => {
    openSwRemindersDB().then((db) => {
      if (!db) return resolve([]);
      try {
        const tx = db.transaction(SW_IDB_STORE, "readonly");
        const store = tx.objectStore(SW_IDB_STORE);
        const req = store.getAll();
        req.onsuccess = () => {
          try { db.close(); } catch {}
          resolve(Array.isArray(req.result) ? req.result : []);
        };
        req.onerror = () => {
          try { db.close(); } catch {}
          resolve([]);
        };
      } catch {
        try { db.close(); } catch {}
        resolve([]);
      }
    });
  });
}

function putToSwIDB(item) {
  return new Promise((resolve) => {
    if (!item || !item.id) return resolve(false);
    openSwRemindersDB().then((db) => {
      if (!db) return resolve(false);
      try {
        const tx = db.transaction(SW_IDB_STORE, "readwrite");
        const store = tx.objectStore(SW_IDB_STORE);
        store.put(item);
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
  });
}

function replaceAllInSwIDB(items = [], todayKey = getTodayKeySW()) {
  return new Promise((resolve) => {
    openSwRemindersDB().then((db) => {
      if (!db) return resolve(false);
      try {
        const tx = db.transaction(SW_IDB_STORE, "readwrite");
        const store = tx.objectStore(SW_IDB_STORE);
        const getAllReq = store.getAll();
        getAllReq.onsuccess = () => {
          const existing = Array.isArray(getAllReq.result) ? getAllReq.result : [];
          const prevMap = new Map();
          for (const ex of existing) {
            if (ex && ex.id) prevMap.set(String(ex.id), ex);
          }
          const nextIds = new Set();
          for (const rem of items) {
            if (!rem || !rem.id) continue;
            const idStr = String(rem.id);
            nextIds.add(idStr);
            const prev = prevMap.get(idStr);
            const sameTime =
              prev &&
              (prev.reminder_time || prev.time24 || "") === (rem.reminder_time || rem.time24 || "");
            const merged = {
              ...rem,
              last_notified_date:
                rem.last_notified_date ||
                (sameTime && prev.last_notified_date === todayKey ? todayKey : null),
            };
            store.put(merged);
          }
          for (const oldId of prevMap.keys()) {
            if (!nextIds.has(oldId)) {
              store.delete(oldId);
            }
          }
        };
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
  });
}

async function markReminderNotifiedInSwIDB(reminderId, todayKey = getTodayKeySW()) {
  if (!reminderId) return;
  const all = await getAllFromSwIDB();
  const match = all.find(
    (r) => r && (String(r.id) === String(reminderId) || String(r.slotId) === String(reminderId))
  );
  if (match) {
    await putToSwIDB({
      ...match,
      last_notified_date: todayKey,
      firedAt: Date.now(),
    });
  }
}

function openLegacyRemindersDB() {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === "undefined") return resolve(null);
      const req = indexedDB.open(LEGACY_IDB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target?.result;
        if (db && !db.objectStoreNames.contains("reminders")) {
          db.createObjectStore("reminders", { keyPath: "id" });
        }
      };
      req.onsuccess = (e) => resolve(e.target?.result || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Evict stale non-Workbox caches on SW activation and warm up offline pack
 */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        if (typeof caches !== "undefined") {
          const cacheNames = await caches.keys();
          await Promise.all(
            cacheNames
              .filter(
                (name) =>
                  !name.includes("workbox") &&
                  !name.includes("precache") &&
                  !name.includes("apex-surge-") &&
                  !name.includes("google-fonts") &&
                  !name.includes("gstatic-") &&
                  !name.includes("static-assets") &&
                  !name.includes("app-images")
              )
              .map((staleName) => caches.delete(staleName).catch(() => {}))
          );
        }
      } catch {}
      await checkDueRemindersFromIDB();
      warmUpOfflinePack().catch(() => {});
    })()
  );
});

/**
 * Show a deduplicated system notification from Service Worker with deterministic tag and renotify: false
 */
async function showDeduplicatedSwNotification({
  title,
  body,
  tag,
  dateKeyIST,
  url = "/goals",
  reminderId = null,
  key = null,
  slotId = null,
  source = "sw",
  isTestPush = false,
  broadcastToClients = true,
}) {
  const effectiveDateKey = dateKeyIST || getTodayKeySW();
  const effectiveTag =
    tag || buildDeterministicSlotTagSW(effectiveDateKey, slotId || reminderId || `alert_${Date.now()}`);

  if (!isTestPush) {
    const claimed = await claimNotificationTagInIDB(effectiveTag, effectiveDateKey, source);
    if (!claimed) {
      return false;
    }
  }

  try {
    await self.registration.showNotification(title, {
      body,
      icon: "/pwa-192x192.png",
      badge: "/badge-monochrome-96.png",
      tag: effectiveTag,
      renotify: false,
      requireInteraction: true,
      vibrate: [200, 100, 200],
      actions: [
        { action: "start_now", title: "🚀 Start Now" },
        { action: "snooze_10m", title: "💤 Snooze 10m" },
      ],
      data: {
        url,
        key,
        reminderId,
        slotId,
        dateKeyIST: effectiveDateKey,
        tag: effectiveTag,
        title,
        body,
      },
    });
  } catch {
    try {
      await self.registration.showNotification(title, {
        body,
        icon: "/pwa-192x192.png",
        badge: "/badge-monochrome-96.png",
        tag: effectiveTag,
        renotify: false,
        data: { url, key, reminderId, slotId, tag: effectiveTag },
      });
    } catch {}
  }

  if (broadcastToClients) {
    try {
      const clientList = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const client of clientList) {
        client.postMessage({
          type: "REMINDER_FIRED_FROM_SW",
          key,
          id: reminderId,
          slotId,
          dateKeyIST: effectiveDateKey,
          title,
          body,
          tag: effectiveTag,
          source,
        });
      }
    } catch {}
  }

  return true;
}

/**
 * Pre-schedule OS-level offline notification via TimestampTrigger inside Service Worker
 */
async function preScheduleSwTimestampTrigger(rem, todayKey) {
  try {
    if (typeof Notification === "undefined" || typeof self.TimestampTrigger === "undefined") {
      return false;
    }
    const now = Date.now();
    const tz = rem.timeZone || DEFAULT_IST_TZ;
    const remTodayKey = getTodayKeySW(rem.timezoneOffset, tz);
    let targetTimestampMs =
      rem.recurringDaily && rem.todayKey && rem.todayKey !== remTodayKey
        ? 0
        : Number(rem.targetTimestamp) || 0;
    if (!targetTimestampMs && (rem.reminder_time || rem.time24)) {
      const mins = parseHHMMToMinutes(rem.reminder_time || rem.time24);
      if (mins !== null) {
        targetTimestampMs = computeTodayTimestampSW(mins, rem.timezoneOffset, tz);
      }
    }

    const rTime = rem.reminder_time || rem.time24 || "";
    const slotId = sanitizeSlotIdSW(rem.slotId || rem.id);
    let scheduleDateKey = todayKey;
    let tag = rem.tag || buildDeterministicSlotTagSW(todayKey, slotId, rTime);

    const alreadyDoneToday =
      rem.last_notified_date === todayKey ||
      rem.completedDate === todayKey ||
      targetTimestampMs <= now + 1000;

    if (alreadyDoneToday) {
      if (!rem.recurringDaily || !targetTimestampMs) return false;
      targetTimestampMs = targetTimestampMs + 24 * 60 * 60 * 1000;
      scheduleDateKey = getNextDateKeySW(1, rem.timezoneOffset, tz);
      tag = buildDeterministicSlotTagSW(scheduleDateKey, slotId, rTime);
    }

    if (targetTimestampMs <= now + 1000 || targetTimestampMs - now > 24 * 60 * 60 * 1000) {
      return false;
    }

    await self.registration.showNotification(rem.title || "⏰ Study Reminder", {
      body: rem.body || "Time for your scheduled study session!",
      icon: "/pwa-192x192.png",
      badge: "/badge-monochrome-96.png",
      tag,
      renotify: false,
      requireInteraction: true,
      vibrate: [200, 100, 200],
      showTrigger: new self.TimestampTrigger(targetTimestampMs),
      actions: [
        { action: "start_now", title: "🚀 Start Now" },
        { action: "snooze_10m", title: "💤 Snooze 10m" },
      ],
      data: {
        url: "/goals",
        key: rem.key,
        reminderId: rem.id,
        slotId,
        dateKeyIST: scheduleDateKey,
        tag,
        title: rem.title,
        body: rem.body,
      },
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Background wakeup check with STRICT 0–3 minute window (NEVER fires stale 27-minute late alerts)
 * and shared IndexedDB `shown_tags` deduplication.
 */
async function checkDueRemindersFromIDB() {
  if (_isCheckingDue) {
    _recheckDueQueued = true;
    return;
  }
  _isCheckingDue = true;
  try {
    const nowMs = Date.now();
    const reminders = await getAllFromSwIDB();
    const defaultParts = getTimePartsSW(null, DEFAULT_IST_TZ);
    const goalSlots = reminders.filter((r) => r && r.type === "goal");
    const allDailyGoalsDone =
      goalSlots.length > 0 && goalSlots.every((g) => g.completedDate === (g.todayKey || defaultParts.todayKey));

    for (const rem of reminders) {
      if (!rem) continue;
      const parts = getTimePartsSW(rem.timezoneOffset, rem.timeZone || DEFAULT_IST_TZ);
      const todayKey = parts.todayKey;
      const currentMinutes = parts.currentMinutes;

      if (rem.completedDate === todayKey) continue;
      if (!rem.recurringDaily && rem.status === "completed") continue;
      if (rem.last_notified_date === todayKey) continue;
      if (
        (rem.id === "daily_goal_morning" || rem.id === "daily_goal_evening_streak") &&
        allDailyGoalsDone
      ) {
        continue;
      }

      let isDue = false;
      const rTime = rem.reminder_time || rem.time24;
      const rMins =
        rem.startMinute !== undefined && rem.startMinute !== null
          ? Number(rem.startMinute)
          : rem.targetMinutes !== undefined && rem.targetMinutes !== null
          ? Number(rem.targetMinutes)
          : parseHHMMToMinutes(rTime);

      if (rem.type === "snooze" || rem.type === "focus_timer") {
        if (rem.targetTimestamp) {
          const diffMs = nowMs - Number(rem.targetTimestamp);
          if (diffMs >= 0 && diffMs <= STRICT_WINDOW_MINUTES * 60 * 1000) {
            isDue = true;
          }
        }
      } else if (rem.recurringDaily) {
        if (rMins !== null && !isNaN(rMins)) {
          const diffMinutes = currentMinutes - rMins;
          if (diffMinutes >= 0 && diffMinutes <= STRICT_WINDOW_MINUTES) {
            isDue = true;
          }
        }
      } else if (rem.dueDate && String(rem.dueDate) > todayKey) {
        continue;
      } else if (rMins !== null && !isNaN(rMins)) {
        const diffMinutes = currentMinutes - rMins;
        if (diffMinutes >= 0 && diffMinutes <= STRICT_WINDOW_MINUTES) {
          isDue = true;
        }
      } else if (rem.targetTimestamp) {
        const diffMs = nowMs - Number(rem.targetTimestamp);
        if (diffMs >= 0 && diffMs <= STRICT_WINDOW_MINUTES * 60 * 1000) {
          isDue = true;
        }
      }

      if (isDue) {
        const slotId = sanitizeSlotIdSW(rem.slotId || rem.id);
        const tag = rem.tag || buildDeterministicSlotTagSW(todayKey, slotId, rTime || "");

        await putToSwIDB({
          ...rem,
          last_notified_date: todayKey,
          firedAt: nowMs,
        });

        await showDeduplicatedSwNotification({
          title: rem.title || "⏰ Apex Surge Study Reminder",
          body: rem.body || "Time to start your scheduled study session!",
          tag,
          dateKeyIST: todayKey,
          reminderId: rem.id,
          slotId,
          key: rem.key,
          source: "sw_idb",
        });
      }
    }

    // Drain any legacy one-off reminders within strict 3-minute window
    const todayKey = defaultParts.todayKey;
    const legacyDb = await openLegacyRemindersDB();
    if (legacyDb) {
      await new Promise((resolve) => {
        try {
          const tx = legacyDb.transaction("reminders", "readwrite");
          const store = tx.objectStore("reminders");
          const req = store.getAll();
          req.onsuccess = () => {
            const list = Array.isArray(req.result) ? req.result : [];
            for (const item of list) {
              if (!item || !item.id) continue;
              const diffMs = nowMs - Number(item.targetTime || 0);
              if (diffMs >= 0 && diffMs <= STRICT_WINDOW_MINUTES * 60 * 1000) {
                store.delete(item.id);
                const slotId = sanitizeSlotIdSW(item.id);
                showDeduplicatedSwNotification({
                  title: item.title || "⏰ Study Reminder",
                  body: item.body || "",
                  tag: buildDeterministicSlotTagSW(todayKey, slotId),
                  dateKeyIST: todayKey,
                  reminderId: item.id,
                  slotId,
                  source: "sw_legacy",
                });
              } else if (diffMs > STRICT_WINDOW_MINUTES * 60 * 1000) {
                store.delete(item.id);
              }
            }
          };
          tx.oncomplete = () => {
            try { legacyDb.close(); } catch {}
            resolve();
          };
          tx.onerror = () => {
            try { legacyDb.close(); } catch {}
            resolve();
          };
        } catch {
          try { legacyDb.close(); } catch {}
          resolve();
        }
      });
    }
  } catch (err) {
    console.warn("[SW] checkDueRemindersFromIDB error:", err);
  } finally {
    _isCheckingDue = false;
    if (_recheckDueQueued) {
      _recheckDueQueued = false;
      await checkDueRemindersFromIDB();
    }
  }
}

/**
 * Schedule in-memory setTimeout + OS TimestampTrigger ONLY for future reminders (never stale past slots)
 */
function scheduleReminderInSW(rem) {
  if (!rem || !rem.id) return;
  const todayKey = getTodayKeySW(rem.timezoneOffset, rem.timeZone || DEFAULT_IST_TZ);

  // Pre-schedule OS-level offline TimestampTrigger (also arms tomorrow for recurring slots already done today)
  preScheduleSwTimestampTrigger(rem, todayKey).catch(() => {});

  if (rem.last_notified_date === todayKey || rem.completedDate === todayKey) return;
  if (!rem.recurringDaily && rem.status === "completed") return;

  const now = Date.now();
  let targetMs =
    rem.recurringDaily && rem.todayKey && rem.todayKey !== todayKey
      ? 0
      : Number(rem.targetTimestamp) || Number(rem.targetTime) || 0;
  if (!targetMs && (rem.reminder_time || rem.time24)) {
    const mins = parseHHMMToMinutes(rem.reminder_time || rem.time24);
    if (mins !== null) {
      targetMs = computeTodayTimestampSW(mins, rem.timezoneOffset, rem.timeZone || DEFAULT_IST_TZ);
    }
  }
  if (!targetMs) return;

  const waitMs = targetMs - now;
  // Strictly ignore anything more than 3 minutes in the past
  if (waitMs < -STRICT_WINDOW_MINUTES * 60 * 1000 || waitMs > 24 * 60 * 60 * 1000) return;

  const timerKey = String(rem.key || rem.id);
  if (scheduledTimers.has(timerKey)) {
    clearTimeout(scheduledTimers.get(timerKey));
    scheduledTimers.delete(timerKey);
  }

  const effectiveDelay = Math.max(0, waitMs);
  const timerId = setTimeout(async () => {
    scheduledTimers.delete(timerKey);
    await checkDueRemindersFromIDB();
  }, effectiveDelay);

  scheduledTimers.set(timerKey, timerId);
}

/**
 * Background Periodic Sync & One-Shot Sync hooks
 */
async function handleSwBackgroundReminderWakeup() {
  await checkDueRemindersFromIDB();
  try {
    const all = await getAllFromSwIDB();
    for (const item of all) {
      if (item && item.id) {
        scheduleReminderInSW(item);
      }
    }
  } catch {}
  try {
    if (typeof navigator === "undefined" || navigator.onLine !== false) {
      await fetch("/api/trigger-reminders", { cache: "no-store" }).catch(() => {});
    }
  } catch {}
}

self.addEventListener("periodicsync", (event) => {
  if (
    event.tag === "apex-reminder-check" ||
    event.tag === "check-reminders" ||
    event.tag.includes("reminder")
  ) {
    event.waitUntil(handleSwBackgroundReminderWakeup());
  }
});

self.addEventListener("sync", (event) => {
  if (
    event.tag === "apex-reminder-check" ||
    event.tag === "check-reminders" ||
    event.tag.includes("reminder")
  ) {
    event.waitUntil(handleSwBackgroundReminderWakeup());
  }
});

/**
 * Push event listener — handles Web Push & FCM payloads with strict IndexedDB tag deduplication.
 * Uses exact deterministic `apex-slot-${dateKeyIST}-${slotId}` tag and `renotify: false`.
 */
self.addEventListener("push", (event) => {
  event.waitUntil(
    (async () => {
      if (!event.data) return;

      try {
        const payload = event.data.json();
        const notif = payload.notification || payload.data || {};
        const title = notif.title || payload.title || "⏰ Apex Surge Study Reminder";
        const body = notif.body || payload.body || "Time to start your scheduled study task!";
        const dateKeyIST = payload.dateKeyIST || payload.data?.dateKeyIST || getTodayKeySW();
        const slotId = payload.slotId || payload.data?.slotId || payload.data?.reminderId || payload.data?.taskId || null;
        const tag =
          payload.tag ||
          notif.tag ||
          payload.data?.tag ||
          (slotId ? buildDeterministicSlotTagSW(dateKeyIST, slotId) : `apex-slot-${dateKeyIST}-push_${Date.now()}`);
        const url = payload.data?.url || payload.url || payload.fcmOptions?.link || "/goals";
        const isTestPush = Boolean(payload.isTestPush || payload.data?.isTestPush);

        await showDeduplicatedSwNotification({
          title,
          body,
          tag,
          dateKeyIST,
          url,
          reminderId: payload.data?.reminderId || slotId,
          slotId,
          key: payload.data?.key || null,
          source: "web_push",
          isTestPush,
        });

        if (payload.data?.reminderId || slotId) {
          await markReminderNotifiedInSwIDB(payload.data?.reminderId || slotId, dateKeyIST);
        }
        return;
      } catch {}

      try {
        const text = event.data.text();
        if (text) {
          const dateKeyIST = getTodayKeySW();
          await showDeduplicatedSwNotification({
            title: "⏰ Apex Surge Reminder",
            body: text,
            tag: buildDeterministicSlotTagSW(dateKeyIST, `text_${Date.now()}`),
            dateKeyIST,
            source: "web_push_text",
            isTestPush: true,
          });
        }
      } catch {}
    })()
  );
});

/**
 * Message listener from client pages
 */
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }

  if (data.type === "CHECK_DUE_REMINDERS") {
    event.waitUntil(checkDueRemindersFromIDB());
    return;
  }

  if (data.type === "SYNC_REMINDERS") {
    const items = Array.isArray(data.tasks)
      ? data.tasks
      : Array.isArray(data.reminders)
      ? data.reminders
      : [];
    event.waitUntil(
      (async () => {
        if (data.deviceId || data.uid) {
          await saveSwDeviceMeta({
            ...(data.deviceId ? { deviceId: String(data.deviceId) } : {}),
            ...(data.uid ? { uid: String(data.uid) } : {}),
            timeZone: DEFAULT_IST_TZ,
          }).catch(() => {});
        }
        const firstWithTz = items.find((i) => i && (i.timeZone || typeof i.timezoneOffset === "number"));
        const todayKey = getTodayKeySW(
          firstWithTz?.timezoneOffset ?? null,
          firstWithTz?.timeZone ?? DEFAULT_IST_TZ
        );
        clearAllScheduledTimers();
        await replaceAllInSwIDB(items, todayKey);
        const fresh = await getAllFromSwIDB();
        for (const item of fresh) {
          if (item && item.id) {
            scheduleReminderInSW(item);
          }
        }
        await checkDueRemindersFromIDB();
      })()
    );
    return;
  }

  if (data.type === "SCHEDULE_LOCAL_NOTIFICATIONS" && Array.isArray(data.reminders)) {
    event.waitUntil(
      (async () => {
        clearAllScheduledTimers();
        for (const rem of data.reminders) {
          if (rem && rem.id) {
            await putToSwIDB(rem);
            scheduleReminderInSW(rem);
          }
        }
      })()
    );
    return;
  }

  if (data.type === "SCHEDULE_REMINDER") {
    const todayKey = getTodayKeySW();
    const slotId = sanitizeSlotIdSW(data.slotId || data.id || `rem_${Date.now()}`);
    const rem = {
      id: String(data.id || slotId),
      slotId,
      key: String(data.id || slotId),
      todayKey,
      title: data.title || "⏰ Study Reminder",
      body: data.body || "",
      tag: data.tag || buildDeterministicSlotTagSW(todayKey, slotId),
      targetTimestamp: data.targetTime || Date.now() + (data.delayMs || 0),
      status: "pending",
      last_notified_date: null,
    };
    event.waitUntil(
      (async () => {
        await putToSwIDB(rem);
        scheduleReminderInSW(rem);
      })()
    );
    return;
  }

  if (data.type === "SHOW_NOTIFICATION") {
    const todayKey = getTodayKeySW();
    const title = data.title || "⏰ Study Reminder";
    const body = data.body || "";
    const tag = data.tag || buildDeterministicSlotTagSW(todayKey, `direct_${Date.now()}`);
    event.waitUntil(
      showDeduplicatedSwNotification({
        title,
        body,
        tag,
        dateKeyIST: todayKey,
        source: "client_message",
        isTestPush: Boolean(data.isTestPush),
        broadcastToClients: false,
      }).catch(() => {})
    );
    return;
  }

  if (data.type === "CANCEL_ALL_NOTIFICATIONS") {
    clearAllScheduledTimers();
    event.waitUntil(replaceAllInSwIDB([], getTodayKeySW()));
    return;
  }

  if (data.type === "WARMUP_APP_SHELL") {
    event.waitUntil(
      (async () => {
        try {
          await warmUpOfflinePack();
          const stats = await collectSwOfflineStats();
          if (event.source && typeof event.source.postMessage === "function") {
            event.source.postMessage({ type: "APP_SHELL_WARMED", ...stats });
          }
        } catch {}
      })()
    );
    return;
  }

  if (data.type === "GET_OFFLINE_STATUS") {
    event.waitUntil(
      (async () => {
        try {
          const stats = await collectSwOfflineStats();
          if (event.source && typeof event.source.postMessage === "function") {
            event.source.postMessage({ type: "OFFLINE_STATUS_REPORT", ...stats });
          }
        } catch {}
      })()
    );
  }
});

let _warmupInProgress = false;
async function warmUpOfflinePack() {
  if (_warmupInProgress || typeof caches === "undefined") return;
  _warmupInProgress = true;
  try {
    const shellCache = await caches.open("apex-surge-app-cache-v5");
    const shellUrls = [
      "/",
      "/index.html",
      "/manifest.webmanifest",
      "/offline.html",
      "/pwa-192x192.png",
      "/pwa-512x512.png",
      "/pwa-maskable-512x512.png",
      "/badge-monochrome-96.png",
      "/apple-touch-icon.png",
      "/icon.svg",
    ];
    for (const u of shellUrls) {
      try {
        const existing = await shellCache.match(u);
        if (!existing) {
          const res = await fetch(u, { cache: "no-cache" });
          if (res && res.ok) {
            await shellCache.put(u, res);
          }
        }
      } catch {}
    }

    try {
      const manifestRes = await fetch("/offline-chunks.json", { cache: "no-store" });
      if (manifestRes && manifestRes.ok) {
        const manifest = await manifestRes.json();
        const chunks = Array.isArray(manifest?.chunks) ? manifest.chunks : [];
        if (chunks.length > 0) {
          const assetCache = await caches.open("apex-surge-static-assets-v2");
          for (const chunkUrl of chunks) {
            try {
              const already = await assetCache.match(chunkUrl);
              if (already) continue;
              const res = await fetch(chunkUrl, { cache: "default" });
              if (res && res.ok) {
                await assetCache.put(chunkUrl, res);
              }
            } catch {}
          }
        }
      }
    } catch {}
  } finally {
    _warmupInProgress = false;
  }
}

async function collectSwOfflineStats() {
  let cachedCount = 0;
  let precachedCount = 0;
  let quizBanksCached = 0;
  let hasIndexHtml = false;
  try {
    if (typeof caches !== "undefined") {
      const names = await caches.keys();
      for (const name of names) {
        const c = await caches.open(name);
        const keys = await c.keys();
        cachedCount += keys.length;
        if (name.includes("workbox-precache")) {
          precachedCount += keys.length;
        }
        for (const req of keys) {
          const u = req.url || "";
          if (u.endsWith("/index.html") || u.endsWith("/") || u.includes("/index.html?")) {
            hasIndexHtml = true;
          }
          if (u.includes("/assets/cgl-") || u.includes("/assets/data-defaultTopicQuizzes-")) {
            quizBanksCached++;
          }
        }
      }
    }
  } catch {}
  return {
    offlineReady: hasIndexHtml || precachedCount > 0 || cachedCount > 0,
    appShellReady: hasIndexHtml || precachedCount > 0,
    quizBanksCached,
    cachedCount,
    precachedCount,
  };
}

/**
 * Notification click handler ("Start Now", "Snooze 10m", or body tap)
 */
self.addEventListener("notificationclick", (event) => {
  const notification = event.notification;
  const action = event.action;
  const data = notification.data || {};
  notification.close();

  if (action === "dismiss") {
    return;
  }

  if (action === "snooze_10m") {
    const snoozeTargetMs = Date.now() + 10 * 60 * 1000;
    const istParts = getTimePartsSW(null, DEFAULT_IST_TZ);
    const todayKey = istParts.todayKey;
    const snoozeMins = (istParts.currentMinutes + 10) % (24 * 60);
    const hhmm = `${String(Math.floor(snoozeMins / 60)).padStart(2, "0")}:${String(snoozeMins % 60).padStart(2, "0")}`;
    const snoozeId = "snooze_" + Date.now();
    const snoozeRem = {
      id: snoozeId,
      slotId: snoozeId,
      key: snoozeId,
      todayKey,
      type: "snooze",
      title: data.title || notification.title || "⏰ Snoozed Reminder",
      body: data.body || notification.body || "Your 10-minute snooze is up! Time to start.",
      reminder_time: hhmm,
      startMinute: snoozeMins,
      tag: buildDeterministicSlotTagSW(todayKey, snoozeId),
      targetTimestamp: snoozeTargetMs,
      status: "pending",
      last_notified_date: null,
      timeZone: DEFAULT_IST_TZ,
      timezoneOffset: -330,
    };

    event.waitUntil(
      (async () => {
        await putToSwIDB(snoozeRem);
        scheduleReminderInSW(snoozeRem);
        // Also persist snooze to backend Web Push scheduler so it fires even if Android kills the SW
        try {
          const meta = await readSwDeviceMeta();
          const sub =
            self.registration?.pushManager
              ? await self.registration.pushManager.getSubscription().catch(() => null)
              : null;
          if (meta?.deviceId || sub) {
            await fetch("/api/push/snooze", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                deviceId: meta?.deviceId || null,
                uid: meta?.uid || null,
                subscription: sub ? (typeof sub.toJSON === "function" ? sub.toJSON() : sub) : null,
                reminder: snoozeRem,
              }),
            }).catch(() => {});
          }
        } catch {}

        const clientList = await self.clients.matchAll({
          type: "window",
          includeUncontrolled: true,
        });
        for (const client of clientList) {
          client.postMessage({
            type: "SNOOZE_REMINDER",
            title: snoozeRem.title,
            body: snoozeRem.body,
            delayMinutes: 10,
          });
        }
      })()
    );
    return;
  }

  const targetUrl = data.url || "/goals";
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            client.focus();
            client.postMessage({ type: "NAVIGATE_ROUTE", url: targetUrl });
            if ("navigate" in client && targetUrl !== "/") {
              try {
                client.navigate(targetUrl);
              } catch {}
            }
            return;
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
      })
  );
});

/**
 * Automatic Web Push Subscription Healing when Chrome/Android rotates push endpoints in the background.
 */
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const res = await fetch("/api/vapid-public-key", { cache: "no-store" });
        if (!res || !res.ok) return;
        const json = await res.json();
        const publicKey = json?.publicKey;
        if (!publicKey || !self.registration?.pushManager) return;

        const newSub = await self.registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8ArraySW(publicKey),
        });
        if (!newSub) return;

        const meta = await readSwDeviceMeta();
        const reminders = await getAllFromSwIDB();
        await fetch("/api/push/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            deviceId: meta?.deviceId || undefined,
            uid: meta?.uid || undefined,
            subscription: typeof newSub.toJSON === "function" ? newSub.toJSON() : newSub,
            reminders,
            timezone: meta?.timeZone || DEFAULT_IST_TZ,
          }),
        }).catch(() => {});
      } catch {}
    })()
  );
});

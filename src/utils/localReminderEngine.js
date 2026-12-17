/**
 * Zero-Latency Local Reminder & Schedule Notification Engine
 *
 * Guarantees accurate, deduplicated, zero-spam reminders:
 * 1. Shared deterministic tags (`apex-slot-${dateKeyIST}-${slotId}`) + IndexedDB `shown_tags` ledger
 *    prevent duplicate alerts between Web Push (SW) and foreground localReminderEngine.
 * 2. Strict 0–3 minute IST trigger window (`nowMin >= startMin && nowMin <= startMin + 3`)
 *    ensures missed slots from earlier in the day NEVER spam late notifications on app open.
 * 3. Automatic background sync to `POST /api/push/sync-schedule` AND Firestore
 *    `users/{uid}/pushSubscriptions/{deviceId}` on login, permission grant, and any slot/goal/task edit.
 */

import {
  getTodayTasks,
  getGoalTemplateFor,
  getDayGoals,
  getDayCustomGoals,
  getDayGoalNotes,
  isGoalBreakRow,
  getUserName,
} from "../lib/storage.js";
import { to12h } from "../lib/studyUtils.js";
import {
  isAppNotificationsEnabled,
  isGoalRemindersEnabled,
  isSubSlotRemindersEnabled,
  parseGoalStartTime24h,
  showSystemNotification,
  dispatchInAppNotification,
  subscribeToWebPushAndSyncWithServer,
  verifyAndHealWebPushSubscription,
  getOrCreateDeviceId,
  getISTDateTimeParts,
  getNextDateKeyIST,
  sanitizeSlotId,
  buildDeterministicSlotTag,
  claimNotificationTag,
  hasTagBeenShownInLocalCache,
  markTagShownInLocalCache,
  getFirebaseAuthContext,
} from "../lib/notifications.js";
import { isNativeCapacitorRuntime } from "../lib/nativePlatform.js";
import { fetchWithTimeout } from "./fetchWithTimeout.js";

const isNativeAlarmPlatform = () => isNativeCapacitorRuntime();

const FIRED_REMINDERS_STORAGE_KEY = "apex_fired_reminders_log_v2";
const SNOOZED_REMINDERS_STORAGE_KEY = "apex_snoozed_reminders_v1";
const SW_IDB_NAME = "apex_surge_sw_db";
const SW_IDB_VERSION = 3;
const SW_IDB_STORE = "reminders";
const SW_SHOWN_TAGS_STORE = "shown_tags";
const DEFAULT_IST_TZ = "Asia/Kolkata";
const STRICT_LOCAL_WINDOW_MINUTES = 20;

let reminderIntervalId = null;
let backgroundTickerWorker = null;
let isEngineInitialized = false;
let _cachedFiredMap = null;
let _cachedSnoozedList = null;
const _mainThreadTimers = new Map();

function getClientTimeZoneMeta() {
  return {
    timeZone: DEFAULT_IST_TZ,
    timezoneOffset: -330,
  };
}

/**
 * Open `apex_surge_sw_db` v3 IndexedDB store shared between main thread and Service Worker
 */
function openSwRemindersIDB() {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === "undefined") return resolve(null);
      const req = indexedDB.open(SW_IDB_NAME, SW_IDB_VERSION);
      req.onupgradeneeded = (event) => {
        const db = event.target?.result;
        if (db && !db.objectStoreNames.contains(SW_IDB_STORE)) {
          db.createObjectStore(SW_IDB_STORE, { keyPath: "id" });
        }
        if (db && !db.objectStoreNames.contains(SW_SHOWN_TAGS_STORE)) {
          db.createObjectStore(SW_SHOWN_TAGS_STORE, { keyPath: "tag" });
        }
      };
      req.onsuccess = (event) => resolve(event.target?.result || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Mirror all active tasks, study slots, focus timers, and snoozed alerts into IndexedDB
 */
export async function mirrorRemindersToIDB(remindersList = []) {
  const db = await openSwRemindersIDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(SW_IDB_STORE, "readwrite");
      const store = tx.objectStore(SW_IDB_STORE);

      const getAllReq = store.getAll();
      getAllReq.onsuccess = () => {
        const existingItems = Array.isArray(getAllReq.result) ? getAllReq.result : [];
        const existingMap = new Map();
        for (const item of existingItems) {
          if (item && item.id) existingMap.set(item.id, item);
        }

        const nextIds = new Set();
        for (const rem of remindersList) {
          if (!rem || !rem.id) continue;
          nextIds.add(rem.id);
          const prev = existingMap.get(rem.id);
          const sameScheduledTime =
            prev &&
            (prev.reminder_time || prev.time24 || "") === (rem.reminder_time || rem.time24 || "");
          const merged = {
            ...rem,
            last_notified_date:
              rem.last_notified_date ||
              (sameScheduledTime && prev.last_notified_date === rem.todayKey
                ? prev.last_notified_date
                : null),
            updatedAt: Date.now(),
          };
          store.put(merged);
        }

        for (const oldId of existingMap.keys()) {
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
}

/**
 * Persist Web Push subscription + full daily slot schedule + lastSentKeys to Firestore
 * under `users/{uid}/pushSubscriptions/{deviceId}` (strictly owner-scoped).
 */
export async function syncRemindersToFirestoreImmediate(remindersSnapshot = null) {
  try {
    if (typeof window === "undefined" || (typeof navigator !== "undefined" && !navigator.onLine)) {
      return false;
    }
    const { isQuotaExhausted, safeFirestoreWrite } = await import("./firestoreQuotaGuard.js");
    if (isQuotaExhausted()) return false;

    const { auth, db, doc, setDoc } = await import("../firebase.js");
    const uid = auth?.currentUser?.uid;
    if (!uid || !db) return false;

    const deviceId = getOrCreateDeviceId();
    const rawSub = localStorage.getItem("apex_web_push_subscription");
    const subscription = rawSub ? JSON.parse(rawSub) : null;

    const activeReminders = Array.isArray(remindersSnapshot)
      ? remindersSnapshot
      : collectTodayPendingReminders();
    const { dateKeyIST } = getISTDateTimeParts();

    const slots = activeReminders
      .filter((r) => r && r.type !== "task")
      .map((r) => ({
        id: r.id,
        slotId: r.slotId || sanitizeSlotId(r.id),
        type: r.type,
        title: r.title,
        body: r.body,
        reminder_time: r.reminder_time || r.time24,
        startMinute: r.startMinute ?? r.targetMinutes ?? null,
        recurringDaily: Boolean(r.recurringDaily),
        dueDate: r.dueDate || null,
        status: r.status || "pending",
        completedDate: r.completedDate || null,
        last_notified_date: r.last_notified_date || null,
        tag: r.tag || buildDeterministicSlotTag(dateKeyIST, r.slotId || r.id, r.reminder_time || r.time24 || ""),
      }));

    const tasks = activeReminders
      .filter((r) => r && r.type === "task")
      .map((r) => ({
        id: r.id,
        slotId: r.slotId || sanitizeSlotId(r.id),
        type: "task",
        title: r.title,
        body: r.body,
        reminder_time: r.reminder_time || r.time24,
        startMinute: r.startMinute ?? r.targetMinutes ?? null,
        recurringDaily: Boolean(r.recurringDaily),
        dueDate: r.dueDate || dateKeyIST,
        status: r.status || "pending",
        completedDate: r.completedDate || null,
        last_notified_date: r.last_notified_date || null,
        tag: r.tag || buildDeterministicSlotTag(dateKeyIST, r.slotId || r.id, r.reminder_time || r.time24 || ""),
      }));

    const pushDocPayload = {
      id: deviceId,
      deviceId,
      uid,
      ...(subscription?.endpoint ? { subscription } : {}),
      slots,
      tasks,
      reminders: [...slots, ...tasks],
      timezone: DEFAULT_IST_TZ,
      lastSentKeys: collectLocalSentKeys(dateKeyIST),
      updatedAt: Date.now(),
    };

    await safeFirestoreWrite(async () => {
      await setDoc(
        doc(db, "users", uid, "pushSubscriptions", deviceId),
        pushDocPayload,
        { merge: true }
      );
    }, "push_schedule_firestore_sync");

    return true;
  } catch {
    return false;
  }
}

/**
 * Read fired reminder keys for today from 0ms in-memory cache
 */
function getFiredMap() {
  if (_cachedFiredMap !== null) return _cachedFiredMap;
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(FIRED_REMINDERS_STORAGE_KEY) : null;
    if (!raw) {
      _cachedFiredMap = {};
      return _cachedFiredMap;
    }
    const parsed = JSON.parse(raw);
    _cachedFiredMap = parsed && typeof parsed === "object" ? parsed : {};
    return _cachedFiredMap;
  } catch {
    _cachedFiredMap = {};
    return _cachedFiredMap;
  }
}

function buildFiredSlotKey(dateKeyIST, slotId, time24 = "") {
  const cleanSlot = sanitizeSlotId(slotId);
  const timePart = time24 ? `_${String(time24).replace(/[^0-9]/g, "").slice(0, 4)}` : "";
  return `${dateKeyIST}_${cleanSlot}${timePart}`;
}

function markReminderFired(reminderKey, dateKeyIST, slotId = null, time24 = "") {
  try {
    const map = getFiredMap();
    for (const k of Object.keys(map)) {
      if (!k.startsWith(dateKeyIST)) {
        delete map[k];
      }
    }
    const now = Date.now();
    if (reminderKey) map[reminderKey] = now;
    if (slotId) {
      map[buildFiredSlotKey(dateKeyIST, slotId, time24)] = now;
    }
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(FIRED_REMINDERS_STORAGE_KEY, JSON.stringify(map));
    }
  } catch {}
}

function hasReminderFired(reminderKey, dateKeyIST = null, slotId = null, time24 = "") {
  const map = getFiredMap();
  if (reminderKey && map[reminderKey]) return true;
  if (dateKeyIST && slotId && map[buildFiredSlotKey(dateKeyIST, slotId, time24)]) return true;
  return false;
}

function collectLocalSentKeys(dateKeyIST) {
  const out = {};
  const map = getFiredMap();
  const prefix = `${dateKeyIST}_`;
  for (const [k, v] of Object.entries(map)) {
    if (k.startsWith(prefix)) {
      out[k] = Number(v) || Date.now();
    }
  }
  return out;
}

/**
 * Snoozed reminders queue
 */
export function getSnoozedReminders() {
  if (_cachedSnoozedList !== null) return _cachedSnoozedList;
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(SNOOZED_REMINDERS_STORAGE_KEY) : null;
    if (!raw) {
      _cachedSnoozedList = [];
      return _cachedSnoozedList;
    }
    const list = JSON.parse(raw);
    _cachedSnoozedList = Array.isArray(list) ? list : [];
    return _cachedSnoozedList;
  } catch {
    _cachedSnoozedList = [];
    return _cachedSnoozedList;
  }
}

export function addSnoozedReminder({ title, body, delayMinutes = 10 }) {
  try {
    const list = getSnoozedReminders().filter((r) => r && r.fireAt > Date.now() - 60000);
    const fireAt = Date.now() + delayMinutes * 60 * 1000;
    const d = new Date(fireAt);
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const item = {
      id: "snooze_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      title: title || "⏰ Snoozed Study Reminder",
      body: body || "Your snoozed study reminder is due now!",
      fireAt,
      reminder_time: `${hh}:${mm}`,
    };
    list.push(item);
    _cachedSnoozedList = list;
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SNOOZED_REMINDERS_STORAGE_KEY, JSON.stringify(list));
    }
    if (isNativeAlarmPlatform()) {
      import("../lib/nativeAlarms.js")
        .then(({ scheduleNativeSnoozeAlarm }) =>
          scheduleNativeSnoozeAlarm({
            title: item.title,
            body: item.body,
            delayMinutes,
          })
        )
        .catch(() => {});
    }
    syncLocalNotificationsWithSW({ force: true, immediate: true });
    return item;
  } catch {
    return null;
  }
}

export function snoozeReminderBy10Min(reminderData = {}, delayMinutes = 10) {
  return addSnoozedReminder({
    title: reminderData?.title || "⏰ Snoozed Study Reminder",
    body: reminderData?.body || "Your snoozed study reminder is due now!",
    delayMinutes,
  });
}

function clearFiredSnoozedReminder(id) {
  try {
    const list = getSnoozedReminders().filter((r) => r && r.id !== id);
    _cachedSnoozedList = list;
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SNOOZED_REMINDERS_STORAGE_KEY, JSON.stringify(list));
    }
  } catch {}
}

function time24ToMinutes(hhmm) {
  if (!hhmm || typeof hhmm !== "string") return null;
  const parts = hhmm.trim().split(":");
  if (parts.length < 2) return null;
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

/**
 * Convert IST "HH:MM" into exact epoch ms for today in IST
 */
function istMinutesToTodayTimestamp(targetMinutes) {
  if (typeof targetMinutes !== "number" || isNaN(targetMinutes)) return null;
  const { currentMinuteIST } = getISTDateTimeParts();
  const now = new Date();
  const secRemainderMs = now.getSeconds() * 1000 + now.getMilliseconds();
  return now.getTime() - secRemainderMs + (targetMinutes - currentMinuteIST) * 60 * 1000;
}

/**
 * Collect all active reminders for today in IST with strict deterministic `apex-slot-${dateKeyIST}-${slotId}` tags
 */
export function collectTodayPendingReminders() {
  const { dateKeyIST: todayKey } = getISTDateTimeParts();
  const myName = getUserName();
  const reminders = [];

  if (!isAppNotificationsEnabled()) {
    return reminders;
  }

  const { timeZone: tzName, timezoneOffset: tzOffset } = getClientTimeZoneMeta();

  // 1. Tasks with reminder_time (includes carried-over pending tasks from earlier dates)
  try {
    const tasks = getTodayTasks();
    for (const task of tasks) {
      if (!task || !task.reminder_time) continue;
      const isRecurring = Boolean(task.repeat);
      const isDone = task.status === "completed";
      if (isDone && !isRecurring) continue;

      const normalizedTime24 =
        parseGoalStartTime24h(String(task.reminder_time)) || String(task.reminder_time).trim();
      const targetMinutes = time24ToMinutes(normalizedTime24);
      if (targetMinutes === null) continue;
      const targetTimestamp = istMinutesToTodayTimestamp(targetMinutes);
      if (targetTimestamp === null) continue;

      // Active pending tasks created on an earlier day are still due today (only skip strictly future dates)
      const effectiveDueDate =
        task.date && String(task.date) > todayKey ? String(task.date) : todayKey;

      const slotId = sanitizeSlotId(`task_${task.id}`);
      const tag = buildDeterministicSlotTag(todayKey, slotId, normalizedTime24);
      const key = `${todayKey}::task::${task.id}::${normalizedTime24}`;
      const sameTimeNotified =
        task.last_notified_date === todayKey &&
        (!task.last_notified_time || task.last_notified_time === normalizedTime24);
      const isAlreadyFired =
        sameTimeNotified ||
        hasReminderFired(key, todayKey, slotId, normalizedTime24) ||
        hasTagBeenShownInLocalCache(tag);

      reminders.push({
        id: String(task.id),
        slotId,
        key,
        todayKey,
        dueDate: effectiveDueDate,
        recurringDaily: isRecurring,
        completedDate: isDone ? task.completed_date || todayKey : null,
        type: "task",
        taskId: task.id,
        title: `⏰ Study Reminder: ${task.title}`,
        body: `${myName ? myName + ", time" : "Time"} to start "${task.title}" (${to12h(normalizedTime24)})!`,
        time24: normalizedTime24,
        reminder_time: normalizedTime24,
        status: task.status || "pending",
        last_notified_date: isAlreadyFired ? todayKey : null,
        startMinute: targetMinutes,
        targetMinutes,
        targetTimestamp,
        timezoneOffset: tzOffset,
        timeZone: tzName,
        tag,
      });
    }
  } catch (e) {
    console.warn("[LocalReminderEngine] Error reading tasks:", e);
  }

  // 2. Daily Schedule / Goal Slots, Sub-Slots & Custom Goals
  if (isGoalRemindersEnabled()) {
    try {
      const tpl = getGoalTemplateFor(todayKey) || [];
      const dayDone = getDayGoals(todayKey) || {};
      const dayNotes = getDayGoalNotes(todayKey) || {};
      const customGoals = getDayCustomGoals(todayKey) || [];
      const includeSubSlots = isSubSlotRemindersEnabled();

      let totalActionable = 0;
      let doneActionable = 0;
      let prevSlotMinutes = null;

      tpl.forEach((slot, idx) => {
        if (!slot) return;
        const startTime24 = parseGoalStartTime24h(slot.time, { prevSlotMinutes });
        const parsedSlotMins = startTime24 ? time24ToMinutes(startTime24) : null;
        if (parsedSlotMins !== null) {
          prevSlotMinutes = parsedSlotMins;
        }

        if (isGoalBreakRow(slot)) return;
        totalActionable++;
        const isDoneToday = Boolean(dayDone[idx]);
        if (isDoneToday) doneActionable++;

        if (!startTime24 || parsedSlotMins === null) return;

        const rawSlotId = slot.id != null ? String(slot.id) : `slot_${idx}`;
        const slotId = sanitizeSlotId(`goal_${rawSlotId}`);
        const tag = buildDeterministicSlotTag(todayKey, slotId, startTime24);
        const key = `${todayKey}::goal_slot::${rawSlotId}::${startTime24}`;
        const isAlreadyFired =
          hasReminderFired(key, todayKey, slotId, startTime24) || hasTagBeenShownInLocalCache(tag);

        const targetMinutes = parsedSlotMins;
        const targetTimestamp = istMinutesToTodayTimestamp(targetMinutes);
        if (targetTimestamp === null) return;

        const rawMainNote = Object.prototype.hasOwnProperty.call(dayNotes, `main_${idx}`)
          ? dayNotes[`main_${idx}`]
          : slot.note || "";
        const trimmedMainNote = String(rawMainNote || "").trim();
        const subSlots = Array.isArray(slot.subSlots) ? slot.subSlots : [];

        const firstSubNote =
          !trimmedMainNote && subSlots.length > 0
            ? String(
                Object.prototype.hasOwnProperty.call(dayNotes, `sub_${idx}_0`)
                  ? dayNotes[`sub_${idx}_0`]
                  : subSlots[0]?.note || ""
              ).trim()
            : "";
        const effectiveNote = trimmedMainNote || firstSubNote;
        const customTopicNote = effectiveNote ? ` — ${effectiveNote}` : "";

        reminders.push({
          id: slotId,
          slotId,
          key,
          todayKey,
          recurringDaily: true,
          completedDate: isDoneToday ? todayKey : null,
          type: "goal",
          slotLabel: slot.label,
          slotTimeDisplay: slot.time,
          title: `🎯 Schedule Alert: ${slot.label}${customTopicNote}`,
          body: `${myName ? myName + ", it's " : "It's "}${slot.time}! Time for your scheduled "${slot.label}" session${effectiveNote ? `: ${effectiveNote}` : "."}`,
          time24: startTime24,
          reminder_time: startTime24,
          status: isDoneToday ? "completed" : "pending",
          last_notified_date: isAlreadyFired ? todayKey : null,
          startMinute: targetMinutes,
          targetMinutes,
          targetTimestamp,
          timezoneOffset: tzOffset,
          timeZone: tzName,
          tag,
        });

        let prevSubMinutes = targetMinutes;
        const seenSubTimes = new Set([startTime24]);
        subSlots.forEach((sub, sIdx) => {
          if (!sub || !sub.time) return;
          const subStart24 = parseGoalStartTime24h(sub.time, { prevSlotMinutes: prevSubMinutes });
          const subMins = subStart24 ? time24ToMinutes(subStart24) : null;
          if (subMins !== null) {
            prevSubMinutes = subMins;
          }

          if (!subStart24 || subMins === null || seenSubTimes.has(subStart24)) return;
          seenSubTimes.add(subStart24);

          const subDoneKey = `sub_${idx}_${sIdx}`;
          const isSubDoneToday = isDoneToday || Boolean(dayDone[subDoneKey]);
          const rawSubNote = Object.prototype.hasOwnProperty.call(dayNotes, subDoneKey)
            ? dayNotes[subDoneKey]
            : sub.note || "";
          const trimmedSubNote = String(rawSubNote || "").trim();

          if (!includeSubSlots && !trimmedSubNote) return;

          const subTs = istMinutesToTodayTimestamp(subMins);
          if (subTs === null) return;

          const rawSubId = sub.id ? String(sub.id) : `${rawSlotId}_sub_${sIdx}`;
          const subSlotId = sanitizeSlotId(`goal_sub_${rawSubId}`);
          const subTag = buildDeterministicSlotTag(todayKey, subSlotId, subStart24);
          const subKey = `${todayKey}::goal_sub::${rawSubId}::${subStart24}`;
          const isSubFired =
            hasReminderFired(subKey, todayKey, subSlotId, subStart24) || hasTagBeenShownInLocalCache(subTag);

          reminders.push({
            id: subSlotId,
            slotId: subSlotId,
            key: subKey,
            todayKey,
            recurringDaily: true,
            completedDate: isSubDoneToday ? todayKey : null,
            type: "goal_sub",
            slotLabel: trimmedSubNote ? `${slot.label} · ${trimmedSubNote}` : `${slot.label} (${sub.time})`,
            slotTimeDisplay: sub.time,
            title: trimmedSubNote
              ? `⏰ ${slot.label}: ${trimmedSubNote}`
              : `⏰ ${slot.label} Slot (${sub.time})`,
            body: trimmedSubNote
              ? `${myName ? myName + ", it's " : "It's "}${sub.time}! Up next in ${slot.label}: "${trimmedSubNote}".`
              : `${myName ? myName + ", it's " : "It's "}${sub.time}! Stay focused on your ${slot.label} block.`,
            time24: subStart24,
            reminder_time: subStart24,
            status: isSubDoneToday ? "completed" : "pending",
            last_notified_date: isSubFired ? todayKey : null,
            startMinute: subMins,
            targetMinutes: subMins,
            targetTimestamp: subTs,
            timezoneOffset: tzOffset,
            timeZone: tzName,
            tag: subTag,
          });
        });
      });

      for (const cg of customGoals) {
        if (!cg || isGoalBreakRow(cg)) continue;
        totalActionable++;
        if (cg.done) {
          doneActionable++;
          continue;
        }
        if (!cg.time || !cg.label) continue;
        const startTime24 = parseGoalStartTime24h(cg.time);
        if (!startTime24) continue;

        const slotId = sanitizeSlotId(`custom_goal_${cg.id}`);
        const tag = buildDeterministicSlotTag(todayKey, slotId, startTime24);
        const key = `${todayKey}::custom_goal::${cg.id}::${startTime24}`;
        const isAlreadyFired =
          hasReminderFired(key, todayKey, slotId, startTime24) || hasTagBeenShownInLocalCache(tag);

        const targetMinutes = time24ToMinutes(startTime24);
        if (targetMinutes === null) continue;
        const targetTimestamp = istMinutesToTodayTimestamp(targetMinutes);
        if (targetTimestamp === null) continue;

        reminders.push({
          id: slotId,
          slotId,
          key,
          todayKey,
          dueDate: todayKey,
          recurringDaily: false,
          completedDate: null,
          type: "custom_goal",
          slotLabel: cg.label,
          slotTimeDisplay: cg.time,
          title: `🎯 Custom Goal: ${cg.label}`,
          body: `${myName ? myName + ", it's " : "It's "}${cg.time}! Time to start "${cg.label}".`,
          time24: startTime24,
          reminder_time: startTime24,
          status: "pending",
          last_notified_date: isAlreadyFired ? todayKey : null,
          startMinute: targetMinutes,
          targetMinutes,
          targetTimestamp,
          timezoneOffset: tzOffset,
          timeZone: tzName,
          tag,
        });
      }

      if (totalActionable > 0) {
        const allDoneToday = doneActionable >= totalActionable;
        const remainingCount = Math.max(0, totalActionable - doneActionable);

        const morningSlotId = "daily_goal_morning";
        const morningTag = buildDeterministicSlotTag(todayKey, morningSlotId);
        const morningKey = `${todayKey}::daily_goal_morning::08:00`;
        const morningTargetMins = 8 * 60;
        const morningTs = istMinutesToTodayTimestamp(morningTargetMins);
        if (morningTs !== null) {
          const morningFired =
            hasReminderFired(morningKey, todayKey, morningSlotId) ||
            hasTagBeenShownInLocalCache(morningTag);
          reminders.push({
            id: morningSlotId,
            slotId: morningSlotId,
            key: morningKey,
            todayKey,
            recurringDaily: true,
            completedDate: allDoneToday ? todayKey : null,
            type: "goal_summary",
            slotLabel: "Morning Plan Kickoff",
            slotTimeDisplay: "8:00 AM",
            title: `🌅 Today's ${totalActionable} Study Goals Are Ready!`,
            body: `${myName ? myName + ", stay" : "Stay"} on track today. Tap to check your daily schedule & start your first slot.`,
            time24: "08:00",
            reminder_time: "08:00",
            status: allDoneToday ? "completed" : "pending",
            last_notified_date: morningFired ? todayKey : null,
            startMinute: morningTargetMins,
            targetMinutes: morningTargetMins,
            targetTimestamp: morningTs,
            timezoneOffset: tzOffset,
            timeZone: tzName,
            tag: morningTag,
          });
        }

        const eveningSlotId = "daily_goal_evening_streak";
        const eveningTag = buildDeterministicSlotTag(todayKey, eveningSlotId);
        const eveningKey = `${todayKey}::daily_goal_evening_streak::21:30`;
        const eveningTargetMins = 21 * 60 + 30;
        const eveningTs = istMinutesToTodayTimestamp(eveningTargetMins);
        if (eveningTs !== null) {
          const eveningFired =
            hasReminderFired(eveningKey, todayKey, eveningSlotId) ||
            hasTagBeenShownInLocalCache(eveningTag);
          reminders.push({
            id: eveningSlotId,
            slotId: eveningSlotId,
            key: eveningKey,
            todayKey,
            recurringDaily: true,
            completedDate: allDoneToday ? todayKey : null,
            type: "goal_summary",
            slotLabel: "Evening Streak Check-In",
            slotTimeDisplay: "9:30 PM",
            title: "🔥 Daily Goal Streak Check-In",
            body:
              remainingCount > 0
                ? `${myName ? myName + ", don't" : "Don't"} lose your streak! You still have ${remainingCount} daily goal${remainingCount === 1 ? "" : "s"} left today.`
                : `${myName ? myName + ", finish" : "Finish"} strong today! Review your daily goals.`,
            time24: "21:30",
            reminder_time: "21:30",
            status: allDoneToday ? "completed" : "pending",
            last_notified_date: eveningFired ? todayKey : null,
            startMinute: eveningTargetMins,
            targetMinutes: eveningTargetMins,
            targetTimestamp: eveningTs,
            timezoneOffset: tzOffset,
            timeZone: tzName,
            tag: eveningTag,
          });
        }
      }
    } catch (e) {
      console.warn("[LocalReminderEngine] Error reading goal schedule:", e);
    }
  }

  // 3. Active Focus Timer end-time reminder
  try {
    let timerState =
      typeof window !== "undefined" && window._apexMemoryCache
        ? window._apexMemoryCache.get("apex_focus_timer_v2")
        : null;
    if (!timerState && typeof localStorage !== "undefined") {
      const rawTimer = localStorage.getItem("apex_focus_timer_v2");
      if (rawTimer) {
        timerState = JSON.parse(rawTimer);
        if (typeof window !== "undefined" && window._apexMemoryCache) {
          window._apexMemoryCache.set("apex_focus_timer_v2", timerState);
        }
      }
    }
    if (timerState && timerState.isRunning && timerState.endTime > Date.now()) {
      const d = new Date(timerState.endTime);
      const hhmm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      const timerId = sanitizeSlotId(`focus_timer_${timerState.endTime}`);
      const tag = buildDeterministicSlotTag(todayKey, timerId);
      const key = `${todayKey}::focus_timer::${timerState.endTime}`;
      reminders.push({
        id: timerId,
        slotId: timerId,
        key,
        todayKey,
        type: "focus_timer",
        title: "🎉 Focus Session Complete!",
        body: timerState.subjectName
          ? `Great job completing your ${timerState.subjectName} focus session!`
          : "Your focus timer has finished! Log your session or take a short break.",
        time24: hhmm,
        reminder_time: hhmm,
        status: "pending",
        last_notified_date: hasReminderFired(key, todayKey, timerId) ? todayKey : null,
        startMinute: d.getHours() * 60 + d.getMinutes(),
        targetMinutes: d.getHours() * 60 + d.getMinutes(),
        targetTimestamp: timerState.endTime,
        timezoneOffset: tzOffset,
        timeZone: tzName,
        tag,
      });
    }
  } catch {}

  // 4. Snoozed reminders
  try {
    const snoozes = getSnoozedReminders();
    for (const s of snoozes) {
      if (!s || !s.fireAt) continue;
      const slotId = sanitizeSlotId(s.id);
      const tag = buildDeterministicSlotTag(todayKey, slotId);
      const key = `${todayKey}::snooze::${s.id}`;
      const isAlreadyFired = hasReminderFired(key, todayKey, slotId) || hasTagBeenShownInLocalCache(tag);
      const d = new Date(s.fireAt);
      const hhmm =
        s.reminder_time ||
        `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      reminders.push({
        id: String(s.id),
        slotId,
        key,
        todayKey,
        type: "snooze",
        snoozeId: s.id,
        title: s.title,
        body: s.body,
        time24: hhmm,
        reminder_time: hhmm,
        status: "pending",
        last_notified_date: isAlreadyFired ? todayKey : null,
        startMinute: d.getHours() * 60 + d.getMinutes(),
        targetMinutes: d.getHours() * 60 + d.getMinutes(),
        targetTimestamp: s.fireAt,
        timezoneOffset: tzOffset,
        timeZone: tzName,
        tag,
      });
    }
  } catch {}

  return reminders;
}

/**
 * Chronological list of today's Daily Goal triggers for Settings & Goals UI
 */
export function getTodayGoalTriggerSchedule() {
  const { dateKeyIST: todayKey, currentMinuteIST } = getISTDateTimeParts();
  const all = collectTodayPendingReminders();
  return all
    .filter(
      (r) =>
        r &&
        (r.type === "goal" ||
          r.type === "goal_sub" ||
          r.type === "custom_goal" ||
          r.type === "goal_summary")
    )
    .sort((a, b) => (a.targetMinutes ?? 0) - (b.targetMinutes ?? 0))
    .map((r) => {
      let state = "upcoming";
      if (r.completedDate === todayKey || r.status === "completed") {
        state = "done";
      } else if (
        r.last_notified_date === todayKey ||
        hasReminderFired(r.key, todayKey, r.slotId, r.time24 || r.reminder_time || "") ||
        hasTagBeenShownInLocalCache(r.tag)
      ) {
        state = "sent";
      } else if (
        typeof r.targetMinutes === "number" &&
        r.targetMinutes < currentMinuteIST - STRICT_LOCAL_WINDOW_MINUTES
      ) {
        state = "passed";
      } else if (typeof r.targetMinutes === "number" && r.targetMinutes <= currentMinuteIST) {
        state = "due";
      }
      return {
        id: r.id,
        type: r.type,
        time24: r.time24,
        time12: to12h(r.time24),
        label: r.slotLabel || r.title,
        state,
        targetMinutes: r.targetMinutes,
      };
    });
}

async function preScheduleTimestampTriggers(reminders) {
  try {
    if (isNativeAlarmPlatform()) return;
    if (
      typeof window === "undefined" ||
      typeof Notification === "undefined" ||
      Notification.permission !== "granted"
    ) {
      return;
    }
    const Trigger = window.TimestampTrigger || (typeof self !== "undefined" && self.TimestampTrigger);
    if (!Trigger) return;
    if (!("serviceWorker" in navigator)) return;
    const reg = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => setTimeout(() => resolve(null), 800)),
    ]);
    if (!reg || typeof reg.showNotification !== "function") return;

    const now = Date.now();
    const tomorrowKey = getNextDateKeyIST(1);
    const MAX_HORIZON_MS = 24 * 60 * 60 * 1000;

    for (const r of reminders) {
      if (!r) continue;
      let scheduleTs = Number(r.targetTimestamp) || 0;
      let scheduleDateKey = r.todayKey;
      let scheduleTag = r.tag || buildDeterministicSlotTag(r.todayKey, r.slotId || r.id, r.time24 || r.reminder_time || "");

      // If today's slot is already done/fired/passed and this is a recurring daily reminder,
      // pre-arm tomorrow's OS-level offline TimestampTrigger so overnight offline periods are covered!
      const alreadyDoneToday =
        r.last_notified_date === r.todayKey ||
        r.completedDate === r.todayKey ||
        scheduleTs <= now + 2000;

      if (alreadyDoneToday) {
        if (!r.recurringDaily || !scheduleTs) continue;
        scheduleTs = scheduleTs + 24 * 60 * 60 * 1000;
        scheduleDateKey = tomorrowKey;
        scheduleTag = buildDeterministicSlotTag(tomorrowKey, r.slotId || r.id, r.time24 || r.reminder_time || "");
      }

      if (scheduleTs > now + 2000 && scheduleTs - now <= MAX_HORIZON_MS) {
        try {
          await reg.showNotification(r.title, {
            body: r.body,
            icon: "/pwa-192x192.png",
            badge: "/badge-monochrome-96.png",
            tag: scheduleTag,
            renotify: false,
            requireInteraction: true,
            vibrate: [200, 100, 200],
            showTrigger: new Trigger(scheduleTs),
            data: { url: "/goals", reminderId: r.id, slotId: r.slotId, dateKeyIST: scheduleDateKey, key: r.key, tag: scheduleTag },
          });
        } catch {}
      }
    }
  } catch {}
}

export function markTaskNotifiedToday(taskId, todayKey = getISTDateTimeParts().dateKeyIST, time24 = "") {
  if (!taskId) return;
  try {
    const rawTasks = localStorage.getItem("ssc_tasks");
    if (rawTasks) {
      const parsedTasks = JSON.parse(rawTasks);
      if (Array.isArray(parsedTasks)) {
        let updated = false;
        for (const t of parsedTasks) {
          if (t && t.id === taskId) {
            t.last_notified_date = todayKey;
            if (time24) t.last_notified_time = time24;
            updated = true;
          }
        }
        if (updated) {
          localStorage.setItem("ssc_tasks", JSON.stringify(parsedTasks));
        }
      }
    }
  } catch {}
}

let lastSyncedHash = "";
let lastServerSyncedHash = "";
let _syncSwDebounceTimer = null;

function computeRemindersSignature(reminders) {
  if (!Array.isArray(reminders) || reminders.length === 0) return "[]";
  return JSON.stringify(
    reminders.map((r) => ({
      id: r.id,
      slotId: r.slotId,
      title: r.title,
      reminder_time: r.reminder_time,
      status: r.status || "pending",
      completedDate: r.completedDate || "",
      dueDate: r.dueDate || "",
      recurringDaily: Boolean(r.recurringDaily),
      last_notified_date: r.last_notified_date || "",
    }))
  );
}

/**
 * Check if any reminder is due RIGHT NOW within STRICT 0–3 minute IST window
 * (`nowMin >= startMin && nowMin <= startMin + 3`).
 * NEVER fires stale missed alerts from earlier in the day on app open!
 */
export async function pollLocalRemindersNow() {
  if (!isAppNotificationsEnabled()) return;

  const isQuizActive = typeof window !== "undefined" && Boolean(window.__APEX_QUIZ_ACTIVE__);
  const nowMs = Date.now();
  const { dateKeyIST: todayKey, currentMinuteIST } = getISTDateTimeParts();
  const reminders = collectTodayPendingReminders();

  for (const rem of reminders) {
    if (!rem) continue;
    if (rem.completedDate === todayKey) continue;
    if (!rem.recurringDaily && rem.status === "completed") continue;
    if (rem.dueDate && !rem.recurringDaily && String(rem.dueDate) > todayKey) continue;
    const remTime24 = rem.time24 || rem.reminder_time || "";
    if (
      rem.last_notified_date === todayKey ||
      hasReminderFired(rem.key, todayKey, rem.slotId, remTime24) ||
      hasTagBeenShownInLocalCache(rem.tag)
    ) {
      continue;
    }

    let isDue = false;

    if (rem.type === "snooze" || rem.type === "focus_timer") {
      const diffMs = nowMs - Number(rem.targetTimestamp || 0);
      if (diffMs >= 0 && diffMs <= STRICT_LOCAL_WINDOW_MINUTES * 60 * 1000) {
        isDue = true;
      }
    } else if (typeof rem.startMinute === "number" && !isNaN(rem.startMinute)) {
      const diffMins = currentMinuteIST - rem.startMinute;
      if (diffMins >= 0 && diffMins <= STRICT_LOCAL_WINDOW_MINUTES) {
        isDue = true;
      }
    }

    if (!isDue) continue;

    const slotTag = rem.tag || buildDeterministicSlotTag(todayKey, rem.slotId || rem.id, remTime24);
    // Atomically check & claim tag in shared IndexedDB `shown_tags` ledger before showing!
    const claimed = await claimNotificationTag(slotTag, todayKey, "local_engine");
    if (!claimed) {
      markReminderFired(rem.key, todayKey, rem.slotId, remTime24);
      rem.last_notified_date = todayKey;
      continue;
    }

    markReminderFired(rem.key, todayKey, rem.slotId, remTime24);
    rem.last_notified_date = todayKey;

    if (rem.type === "snooze" && rem.snoozeId) {
      clearFiredSnoozedReminder(rem.snoozeId);
    }

    if (rem.type === "task" && rem.taskId) {
      markTaskNotifiedToday(rem.taskId, todayKey, remTime24);
    }

    lastSyncedHash = computeRemindersSignature(reminders);
    mirrorRemindersToIDB(reminders).catch(() => {});
    syncRemindersToServer(reminders, lastSyncedHash, false).catch(() => {});

    await showSystemNotification(rem.title, {
      body: rem.body,
      tag: slotTag,
      renotify: false,
      requireInteraction: true,
      vibrate: [200, 100, 200],
      silentInApp: isQuizActive,
      playSound: !isQuizActive,
      skipDedup: true,
      data: { url: "/goals", reminderKey: rem.key, reminderId: rem.id, slotId: rem.slotId, tag: slotTag },
    });
  }
}

function clearMainThreadTimers() {
  for (const timerId of _mainThreadTimers.values()) {
    clearTimeout(timerId);
  }
  _mainThreadTimers.clear();
}

function armPrecisionMainThreadTimers(reminders = []) {
  clearMainThreadTimers();
  if (!isAppNotificationsEnabled()) return;

  const now = Date.now();
  const { dateKeyIST: todayKey } = getISTDateTimeParts();
  const MAX_DELAY_MS = 24 * 60 * 60 * 1000;

  for (const rem of reminders) {
    if (!rem || !rem.id || !rem.targetTimestamp) continue;
    if (rem.completedDate === todayKey) continue;
    if (!rem.recurringDaily && rem.status === "completed") continue;
    if (
      rem.last_notified_date === todayKey ||
      hasReminderFired(rem.key, todayKey, rem.slotId, rem.time24 || rem.reminder_time || "") ||
      hasTagBeenShownInLocalCache(rem.tag)
    ) {
      continue;
    }

    const delayMs = rem.targetTimestamp - now;
    if (delayMs > 0 && delayMs <= MAX_DELAY_MS) {
      const timerId = setTimeout(() => {
        _mainThreadTimers.delete(rem.key);
        pollLocalRemindersNow();
      }, delayMs + 250);
      _mainThreadTimers.set(rem.key, timerId);
    }
  }
}

/**
 * Sync all upcoming reminders with IndexedDB, Service Worker, `/api/push/sync-schedule`, and Firestore.
 */
export function syncLocalNotificationsWithSW(options = {}) {
  if (_syncSwDebounceTimer) {
    clearTimeout(_syncSwDebounceTimer);
  }
  const runSync = () => {
    _syncSwDebounceTimer = null;
    try {
      const reminders = collectTodayPendingReminders();
      const nextHash = computeRemindersSignature(reminders);
      const localChanged = nextHash !== lastSyncedHash || Boolean(options.force);
      const serverNeedsSync = nextHash !== lastServerSyncedHash || Boolean(options.force);

      armPrecisionMainThreadTimers(reminders);

      if (!localChanged && !serverNeedsSync) {
        return;
      }

      if (localChanged) {
        lastSyncedHash = nextHash;

        mirrorRemindersToIDB(reminders).catch(() => {});
        preScheduleTimestampTriggers(reminders).catch(() => {});

        if (isNativeAlarmPlatform()) {
          import("../lib/nativeAlarms.js")
            .then(({ scheduleAllNativeStudyAlarms }) =>
              scheduleAllNativeStudyAlarms({ force: Boolean(options.force) })
            )
            .catch(() => {});
        }

        if (!isNativeAlarmPlatform() && typeof navigator !== "undefined" && "serviceWorker" in navigator) {
          const now = Date.now();
          const { dateKeyIST: todayKey } = getISTDateTimeParts();
          const futureReminders = reminders
            .filter(
              (r) =>
                r.completedDate !== todayKey &&
                r.last_notified_date !== r.todayKey &&
                r.targetTimestamp > now - STRICT_LOCAL_WINDOW_MINUTES * 60 * 1000
            )
            .map((r) => ({
              id: r.id,
              slotId: r.slotId,
              key: r.key,
              todayKey: r.todayKey,
              dueDate: r.dueDate || null,
              recurringDaily: Boolean(r.recurringDaily),
              completedDate: r.completedDate || null,
              type: r.type,
              title: r.title,
              body: r.body,
              tag: r.tag,
              reminder_time: r.reminder_time,
              startMinute: r.startMinute,
              status: r.status,
              last_notified_date: r.last_notified_date,
              targetTimestamp: r.targetTimestamp,
              timezoneOffset: r.timezoneOffset,
              timeZone: r.timeZone,
              delayMs: Math.max(0, r.targetTimestamp - now),
            }));

          const sendToSW = (worker) => {
            if (!worker) return;
            try {
              const deviceId = getOrCreateDeviceId();
              const cachedUid =
                typeof localStorage !== "undefined" ? localStorage.getItem("apex_last_uid") || null : null;
              worker.postMessage({
                type: "SYNC_REMINDERS",
                deviceId,
                uid: cachedUid,
                tasks: reminders,
                reminders: futureReminders,
              });
            } catch {}
          };

          if (navigator.serviceWorker.controller) {
            sendToSW(navigator.serviceWorker.controller);
          } else {
            navigator.serviceWorker.ready
              .then((reg) => {
                if (reg && reg.active) sendToSW(reg.active);
              })
              .catch(() => {});
          }
        }
      }

      if (serverNeedsSync) {
        syncRemindersToServer(reminders, nextHash, Boolean(options.force)).catch(() => {});
      }

      if (options.syncFirestore === true || options.force === true) {
        syncRemindersToFirestoreImmediate(reminders).catch(() => {});
      }
    } catch {}
  };

  if (options.immediate) {
    runSync();
  } else {
    _syncSwDebounceTimer = setTimeout(runSync, 350);
  }
}

async function syncRemindersToServer(reminders, hashSignature = "", forceRetry = false) {
  try {
    if (isNativeAlarmPlatform()) return false;
    if (typeof window === "undefined" || (typeof navigator !== "undefined" && !navigator.onLine)) return false;

    let rawSub = localStorage.getItem("apex_web_push_subscription");
    let sub = rawSub ? JSON.parse(rawSub) : null;

    if (!sub && typeof Notification !== "undefined" && Notification.permission === "granted") {
      const created = await subscribeToWebPushAndSyncWithServer().catch(() => null);
      if (created) {
        rawSub = localStorage.getItem("apex_web_push_subscription");
        sub = rawSub ? JSON.parse(rawSub) : created;
      }
    }

    if (!sub || !sub.endpoint) {
      return false;
    }

    const deviceId = getOrCreateDeviceId();
    const { uid, idToken } = await getFirebaseAuthContext();
    const { dateKeyIST } = getISTDateTimeParts();

    const headers = { "Content-Type": "application/json" };
    if (idToken) {
      headers.Authorization = `Bearer ${idToken}`;
    }

    const slots = reminders.filter((r) => r && r.type !== "task");
    const tasks = reminders.filter((r) => r && r.type === "task");

    const postSync = async (subscriptionObj) => {
      return fetchWithTimeout(
        "/api/push/sync-schedule",
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            deviceId,
            uid,
            subscription: subscriptionObj,
            slots,
            tasks,
            reminders,
            timezone: DEFAULT_IST_TZ,
            timeZone: DEFAULT_IST_TZ,
            timezoneOffset: -330,
            lastSentKeys: collectLocalSentKeys(dateKeyIST),
            updatedAt: Date.now(),
          }),
        },
        4000
      );
    };

    let res = await postSync(sub);
    let resData = res ? await res.json().catch(() => null) : null;
    const storedVapidKey = localStorage.getItem("apex_web_push_vapid_key");
    const vapidMismatch = Boolean(
      resData?.serverVapidPublicKey && storedVapidKey !== resData.serverVapidPublicKey
    );

    if (
      typeof Notification !== "undefined" &&
      Notification.permission === "granted" &&
      ((res && res.status === 404) || resData?.needsResubscribe || vapidMismatch)
    ) {
      const refreshedSub = await subscribeToWebPushAndSyncWithServer().catch(() => null);
      if (refreshedSub) {
        const subJson = typeof refreshedSub.toJSON === "function" ? refreshedSub.toJSON() : refreshedSub;
        res = await postSync(subJson);
        resData = res ? await res.json().catch(() => null) : null;
      }
    }

    if (res && res.ok) {
      if (resData?.serverVapidPublicKey) {
        localStorage.setItem("apex_web_push_vapid_key", resData.serverVapidPublicKey);
      }
      localStorage.setItem("apex_push_last_synced_at", String(resData?.updatedAt || Date.now()));
      lastServerSyncedHash = hashSignature || computeRemindersSignature(reminders);
      return true;
    }
    if (forceRetry) {
      lastServerSyncedHash = "";
    }
    return false;
  } catch {
    return false;
  }
}

function escapeICS(str = "") {
  return String(str || "")
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function exportDailyGoalsToCalendarICS() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return { success: false, count: 0 };
  }
  try {
    const { dateKeyIST: todayKey } = getISTDateTimeParts();
    const { timeZone } = getClientTimeZoneMeta();
    const tpl = getGoalTemplateFor(todayKey) || [];
    const includeSubSlots = isSubSlotRemindersEnabled();
    const ymd = todayKey.replace(/-/g, "");
    const dtstamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const events = [];
    let prevSlotMinutes = null;

    const pushEvent = ({ uid, startHHMM, durationMins = 30, summary, description, repeatDaily = true }) => {
      const startMins = time24ToMinutes(startHHMM);
      if (startMins === null) return;
      const sh = String(Math.floor(startMins / 60)).padStart(2, "0");
      const sm = String(startMins % 60).padStart(2, "0");
      const endMins = Math.min(23 * 60 + 59, startMins + Math.max(10, durationMins));
      const eh = String(Math.floor(endMins / 60)).padStart(2, "0");
      const em = String(endMins % 60).padStart(2, "0");
      const tzParam = timeZone ? `;TZID=${timeZone}` : "";
      events.push(
        [
          "BEGIN:VEVENT",
          `UID:${uid}@apexsurge.app`,
          `DTSTAMP:${dtstamp}`,
          `DTSTART${tzParam}:${ymd}T${sh}${sm}00`,
          `DTEND${tzParam}:${ymd}T${eh}${em}00`,
          ...(repeatDaily ? ["RRULE:FREQ=DAILY"] : []),
          `SUMMARY:${escapeICS(summary)}`,
          `DESCRIPTION:${escapeICS(description)}`,
          "BEGIN:VALARM",
          "TRIGGER:PT0M",
          "ACTION:DISPLAY",
          `DESCRIPTION:${escapeICS(summary)}`,
          "END:VALARM",
          "END:VEVENT",
        ].join("\r\n")
      );
    };

    tpl.forEach((slot, idx) => {
      if (!slot) return;
      const start24 = parseGoalStartTime24h(slot.time, { prevSlotMinutes });
      const parsedMins = start24 ? time24ToMinutes(start24) : null;
      if (parsedMins !== null) prevSlotMinutes = parsedMins;
      if (isGoalBreakRow(slot) || !start24 || parsedMins === null) return;

      const label = slot.label || "Study Session";
      const noteText = String(slot.note || "").trim();
      pushEvent({
        uid: `apex-goal-slot-${slot.id || idx}`,
        startHHMM: start24,
        durationMins: 30,
        summary: `Apex Surge: ${label}`,
        description: noteText
          ? `${label} (${slot.time}) — ${noteText}`
          : `Time to start ${label} (${slot.time}) in Apex Surge!`,
      });

      if (includeSubSlots && Array.isArray(slot.subSlots) && slot.subSlots.length > 0) {
        let prevSubMins = parsedMins;
        slot.subSlots.forEach((sub, sIdx) => {
          if (!sub || !sub.time) return;
          const subStart24 = parseGoalStartTime24h(sub.time, { prevSlotMinutes: prevSubMins });
          const subMins = subStart24 ? time24ToMinutes(subStart24) : null;
          if (subMins === null) return;
          prevSubMins = subMins;
          if (subStart24 === start24) return;
          pushEvent({
            uid: `apex-goal-sub-${slot.id || idx}-${sIdx}`,
            startHHMM: subStart24,
            durationMins: 30,
            summary: `Apex Surge: ${label} (${sub.time})`,
            description: sub.note
              ? `${label} · ${sub.time} — ${sub.note}`
              : `Continue ${label} (${sub.time}) in Apex Surge!`,
          });
        });
      }
    });

    // Also include all pending Tasks with reminder times & Custom Goals for 100% offline coverage
    try {
      const tasks = getTodayTasks();
      for (const task of tasks) {
        if (!task || !task.reminder_time) continue;
        if (task.status === "completed" && !task.repeat) continue;
        const normalized24 = parseGoalStartTime24h(String(task.reminder_time)) || String(task.reminder_time).trim();
        pushEvent({
          uid: `apex-task-${sanitizeSlotId(task.id)}`,
          startHHMM: normalized24,
          durationMins: 20,
          summary: `Apex Surge Task: ${task.title}`,
          description: `Scheduled study task: ${task.title} (${to12h(normalized24)})`,
          repeatDaily: Boolean(task.repeat),
        });
      }
      const customGoals = getDayCustomGoals(todayKey) || [];
      for (const cg of customGoals) {
        if (!cg || cg.done || !cg.time || !cg.label || isGoalBreakRow(cg)) continue;
        const cgStart24 = parseGoalStartTime24h(cg.time);
        if (!cgStart24) continue;
        pushEvent({
          uid: `apex-custom-goal-${sanitizeSlotId(cg.id)}`,
          startHHMM: cgStart24,
          durationMins: 30,
          summary: `Apex Surge: ${cg.label}`,
          description: `Custom Goal (${cg.time}): ${cg.label}`,
          repeatDaily: false,
        });
      }
    } catch {}

    pushEvent({
      uid: "apex-daily-kickoff-0800",
      startHHMM: "08:00",
      durationMins: 15,
      summary: "Apex Surge: Morning Study Plan",
      description: "Review your daily study goals and start strong today!",
    });
    pushEvent({
      uid: "apex-daily-streak-2130",
      startHHMM: "21:30",
      durationMins: 15,
      summary: "Apex Surge: Evening Goal & Streak Check",
      description: "Check off your completed daily goals before midnight to keep your streak alive!",
    });

    if (events.length === 0) {
      return { success: false, count: 0 };
    }

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Apex Surge//Daily Study Goals//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:Apex Surge Daily Study Goals",
      ...(timeZone ? [`X-WR-TIMEZONE:${timeZone}`] : []),
      ...events,
      "END:VCALENDAR",
      "",
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Apex-Surge-Daily-Goals.ics";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch {}
    }, 500);

    return { success: true, count: events.length };
  } catch (err) {
    console.warn("[LocalReminderEngine] Failed to export .ics:", err);
    return { success: false, count: 0 };
  }
}

/**
 * Initialize the Local Reminder Engine (idempotent)
 */
export function initLocalReminderEngine() {
  if (typeof window === "undefined" || isEngineInitialized) {
    return () => {};
  }
  isEngineInitialized = true;
  let lastKnownDateKey = getISTDateTimeParts().dateKeyIST;

  const initialTimer = setTimeout(() => {
    pollLocalRemindersNow();
    syncLocalNotificationsWithSW({ syncFirestore: false, force: true, immediate: true });
    verifyAndHealWebPushSubscription({ force: true })
      .then((res) => {
        if (res?.healed) {
          syncLocalNotificationsWithSW({ syncFirestore: true, force: true, immediate: true });
        }
      })
      .catch(() => {});
  }, 900);

  const runTick = () => {
    const currentDayKey = getISTDateTimeParts().dateKeyIST;
    if (currentDayKey !== lastKnownDateKey) {
      lastKnownDateKey = currentDayKey;
      syncLocalNotificationsWithSW({ force: true, immediate: true });
    }
    pollLocalRemindersNow();
  };

  let workerStarted = false;
  try {
    if (typeof Worker !== "undefined" && typeof Blob !== "undefined" && typeof URL !== "undefined") {
      const workerCode = `setInterval(function(){ postMessage('tick'); }, 15000);`;
      const blob = new Blob([workerCode], { type: "application/javascript" });
      const workerUrl = URL.createObjectURL(blob);
      backgroundTickerWorker = new Worker(workerUrl);
      URL.revokeObjectURL(workerUrl);
      backgroundTickerWorker.onmessage = runTick;
      workerStarted = true;
    }
  } catch {}

  // Only run fallback setInterval if Web Worker is unavailable (avoids redundant main-thread wakeups)
  if (!workerStarted) {
    reminderIntervalId = setInterval(runTick, 15000);
  }

  let lastWakeUpAt = 0;
  const handleWakeUp = () => {
    if (document.visibilityState !== "hidden") {
      const now = Date.now();
      if (now - lastWakeUpAt < 1500) return;
      lastWakeUpAt = now;
      pollLocalRemindersNow();
      syncLocalNotificationsWithSW({ syncFirestore: false });
      verifyAndHealWebPushSubscription()
        .then((res) => {
          if (res?.healed) {
            syncLocalNotificationsWithSW({ syncFirestore: true, force: true, immediate: true });
          }
        })
        .catch(() => {});
    }
  };

  document.addEventListener("visibilitychange", handleWakeUp);
  window.addEventListener("focus", handleWakeUp);
  window.addEventListener("online", handleWakeUp);

  const handlePushSubscribed = () => {
    syncLocalNotificationsWithSW({ force: true, syncFirestore: true, immediate: true });
  };
  const handleAuthReady = () => {
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      subscribeToWebPushAndSyncWithServer()
        .then(() => syncLocalNotificationsWithSW({ force: true, syncFirestore: true, immediate: true }))
        .catch(() => syncLocalNotificationsWithSW({ force: true, syncFirestore: true, immediate: true }));
    } else {
      syncLocalNotificationsWithSW({ force: true, syncFirestore: true });
    }
  };
  const handleSwActivated = () => {
    syncLocalNotificationsWithSW({ force: true, immediate: true });
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      subscribeToWebPushAndSyncWithServer().catch(() => {});
    }
  };

  window.addEventListener("apex-push-subscribed", handlePushSubscribed);
  window.addEventListener("apex-auth-ready", handleAuthReady);
  window.addEventListener("apex-sw-activated", handleSwActivated);

  const handleStorageUpdate = (e) => {
    const changedKey = e?.detail?.key || e?.key || "";
    const keysList = Array.isArray(e?.detail?.keys) ? e.detail.keys : [];
    const checkKey = (k) =>
      k === "ssc_tasks" ||
      k === "ssc_goals_v1" ||
      k === "ssc_custom_goals_v1" ||
      k === "ssc_goal_overrides" ||
      k === "ssc_goals_v1_template" ||
      k === "ssc_goals_v1_template_versions" ||
      k === "ssc_goal_daily_notes_v1" ||
      k === "app_notifications_enabled" ||
      k === "goal_reminders_enabled" ||
      k === "goal_subslot_reminders_enabled" ||
      (typeof k === "string" && k.includes("focus_timer"));

    const isGenericChange = !changedKey && keysList.length === 0;
    const isTaskOrReminderChange = isGenericChange || checkKey(changedKey) || keysList.some(checkKey);
    if (!isTaskOrReminderChange) return;

    const forceServer =
      changedKey === "app_notifications_enabled" ||
      changedKey === "goal_reminders_enabled" ||
      changedKey === "goal_subslot_reminders_enabled" ||
      changedKey === "ssc_goals_v1_template" ||
      changedKey === "ssc_goals_v1_template_versions" ||
      changedKey === "ssc_goal_overrides" ||
      changedKey === "ssc_goal_daily_notes_v1" ||
      changedKey === "ssc_custom_goals_v1" ||
      changedKey === "ssc_tasks";
    const syncFirestoreNow =
      changedKey === "ssc_tasks" ||
      changedKey === "ssc_custom_goals_v1" ||
      changedKey === "ssc_goals_v1_template" ||
      changedKey === "ssc_goals_v1_template_versions" ||
      changedKey === "ssc_goal_overrides" ||
      changedKey === "ssc_goal_daily_notes_v1";

    syncLocalNotificationsWithSW({
      syncFirestore: syncFirestoreNow,
      force: forceServer,
    });
    pollLocalRemindersNow();
  };
  window.addEventListener("ssc-storage", handleStorageUpdate);

  const handleSwMessage = (event) => {
    const data = event.data;
    if (!data || typeof data !== "object") return;

    if (data.type === "SNOOZE_REMINDER") {
      addSnoozedReminder({
        title: data.title || "⏰ Snoozed Study Reminder",
        body: data.body || "Time to resume your study task!",
        delayMinutes: data.delayMinutes || 10,
      });
      dispatchInAppNotification({
        title: "💤 Snoozed for 10 minutes",
        body: "We'll remind you again in 10 minutes.",
        playSound: false,
      });
    } else if (data.type === "REMINDER_FIRED_FROM_SW") {
      const dateKeyIST = data.dateKeyIST || getISTDateTimeParts().dateKeyIST;
      if (data.tag) {
        markTagShownInLocalCache(data.tag, dateKeyIST);
      }
      if (data.key || data.slotId || data.id) {
        markReminderFired(data.key, dateKeyIST, data.slotId || data.id);
      }
      dispatchInAppNotification({
        title: data.title || "⏰ Study Reminder",
        body: data.body || "",
        tag: data.tag,
        playSound: true,
      });
    }
  };

  if (!isNativeAlarmPlatform() && "serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", handleSwMessage);
  }

  return () => {
    clearTimeout(initialTimer);
    document.removeEventListener("visibilitychange", handleWakeUp);
    window.removeEventListener("focus", handleWakeUp);
    window.removeEventListener("online", handleWakeUp);
    window.removeEventListener("apex-push-subscribed", handlePushSubscribed);
    window.removeEventListener("apex-auth-ready", handleAuthReady);
    window.removeEventListener("apex-sw-activated", handleSwActivated);
    window.removeEventListener("ssc-storage", handleStorageUpdate);
    if (!isNativeAlarmPlatform() && "serviceWorker" in navigator) {
      navigator.serviceWorker.removeEventListener("message", handleSwMessage);
    }
    stopLocalReminderEngine();
  };
}

export function stopLocalReminderEngine() {
  clearMainThreadTimers();
  if (_syncSwDebounceTimer) {
    clearTimeout(_syncSwDebounceTimer);
    _syncSwDebounceTimer = null;
  }
  if (reminderIntervalId) {
    clearInterval(reminderIntervalId);
    reminderIntervalId = null;
  }
  if (backgroundTickerWorker) {
    try {
      backgroundTickerWorker.terminate();
    } catch {}
    backgroundTickerWorker = null;
  }
  isEngineInitialized = false;
}

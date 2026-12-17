import { isNativeCapacitorRuntime } from "./nativePlatform.js";

const NATIVE_CHANNEL_ID = "apex-study-alarms";
const NATIVE_ACTION_TYPE_ID = "APEX_STUDY_ALARM";
const DAILY_SLOT_ID_BASE = 10000;
const EXTRA_ALARM_ID_BASE = 20000;
const SNOOZE_ALARM_ID_BASE = 30000;
const SCHEDULED_IDS_STORAGE_KEY = "apex_native_alarm_ids_v1";
const LAST_ALARM_SIG_STORAGE_KEY = "apex_native_alarm_sig_v1";

let _nativeAlarmsInitialized = false;
let _actionListenerHandle = null;
let _syncInFlight = null;
let _localNotifPromise = null;
let _dataDepsPromise = null;

async function getLocalNotificationsPlugin() {
  if (!_localNotifPromise) {
    _localNotifPromise = import("@capacitor/local-notifications")
      .then((mod) => mod?.LocalNotifications || null)
      .catch(() => null);
  }
  return _localNotifPromise;
}

async function getAlarmDataDependencies() {
  if (!_dataDepsPromise) {
    _dataDepsPromise = Promise.all([
      import("./storage.js"),
      import("./notifications.js"),
      import("./studyUtils.js"),
    ]).then(([storageMod, notifMod, utilsMod]) => ({
      storageMod,
      notifMod,
      utilsMod,
    }));
  }
  return _dataDepsPromise;
}

export function isNativeAlarmPlatform() {
  return isNativeCapacitorRuntime();
}

function parseTime24(hhmm) {
  if (!hhmm || typeof hhmm !== "string") return null;
  const parts = hhmm.trim().split(":");
  if (parts.length < 2) return null;
  const hour = Number.parseInt(parts[0], 10);
  const minute = Number.parseInt(parts[1], 10);
  if (
    Number.isNaN(hour) ||
    Number.isNaN(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }
  return { hour, minute, totalMinutes: hour * 60 + minute };
}

function hashToPositiveInt(str, base, range = 8999) {
  let hash = 0;
  const input = String(str || "");
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return base + (Math.abs(hash) % range) + 1;
}

function readPreviousScheduledIds() {
  try {
    if (typeof localStorage === "undefined") return [];
    const raw = localStorage.getItem(SCHEDULED_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === "number") : [];
  } catch {
    return [];
  }
}

function saveScheduledIds(ids) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SCHEDULED_IDS_STORAGE_KEY, JSON.stringify(ids));
    }
  } catch {}
}

/**
 * Collect all 22 daily study slots & sub-slots (6 main blocks + 14 sub-slots + 8:00 AM kickoff + 9:30 PM streak check)
 * plus any user-added custom goals and tasks with reminder times.
 */
export async function buildNativeAlarmPlan() {
  const { storageMod, notifMod, utilsMod } = await getAlarmDataDependencies();
  const {
    DEFAULT_GOAL_SLOTS,
    getGoalTemplateFor,
    getDayCustomGoals,
    getDayGoalNotes,
    getTodayTasks,
    isGoalBreakRow,
    getUserName,
  } = storageMod;
  const {
    getISTDateTimeParts,
    isAppNotificationsEnabled,
    isGoalRemindersEnabled,
    isSubSlotRemindersEnabled,
    parseGoalStartTime24h,
  } = notifMod;
  const { to12h } = utilsMod;

  const { dateKeyIST: todayKey } = getISTDateTimeParts();
  const myName = getUserName();
  const notifications = [];

  if (!isAppNotificationsEnabled()) {
    return notifications;
  }

  let dailySeq = 1;
  const nextDailyId = () => DAILY_SLOT_ID_BASE + dailySeq++;

  // 1. Daily Goal Slots & Sub-Slots (all 22 recurring daily study alarms)
  if (isGoalRemindersEnabled()) {
    const rawTpl = getGoalTemplateFor(todayKey);
    const tpl = Array.isArray(rawTpl) && rawTpl.length > 0 ? rawTpl : DEFAULT_GOAL_SLOTS;
    const dayNotes = getDayGoalNotes(todayKey) || {};
    const includeSubSlots = isSubSlotRemindersEnabled();

    let totalActionable = 0;
    let prevSlotMinutes = null;

    tpl.forEach((slot, idx) => {
      if (!slot) return;
      const startTime24 = parseGoalStartTime24h(slot.time, { prevSlotMinutes });
      const parsed = startTime24 ? parseTime24(startTime24) : null;
      if (parsed) {
        prevSlotMinutes = parsed.totalMinutes;
      }
      if (isGoalBreakRow(slot)) return;
      totalActionable++;

      if (!parsed) return;

      const rawMainNote = Object.prototype.hasOwnProperty.call(dayNotes, `main_${idx}`)
        ? dayNotes[`main_${idx}`]
        : slot.note || "";
      const mainNote = String(rawMainNote || "").trim();
      const subSlots = Array.isArray(slot.subSlots) ? slot.subSlots : [];
      const firstSubNote =
        !mainNote && subSlots.length > 0
          ? String(
              Object.prototype.hasOwnProperty.call(dayNotes, `sub_${idx}_0`)
                ? dayNotes[`sub_${idx}_0`]
                : subSlots[0]?.note || ""
            ).trim()
          : "";
      const effectiveNote = mainNote || firstSubNote;

      notifications.push({
        id: nextDailyId(),
        title: `🎯 ${slot.label}${effectiveNote ? ` — ${effectiveNote}` : ""}`,
        body: `${myName ? myName + ", it's " : "It's "}${slot.time}! Time to start your ${slot.label} session.`,
        channelId: NATIVE_CHANNEL_ID,
        actionTypeId: NATIVE_ACTION_TYPE_ID,
        schedule: {
          on: { hour: parsed.hour, minute: parsed.minute },
          repeats: true,
          allowWhileIdle: true,
        },
        extra: {
          url: "/goals",
          type: "goal",
          slotId: slot.id || `slot_${idx}`,
          time24: startTime24,
        },
      });

      // Schedule every 30-min sub-slot (excluding duplicate time matching main slot start)
      let prevSubMinutes = parsed.totalMinutes;
      const seenTimes = new Set([startTime24]);
      subSlots.forEach((sub, sIdx) => {
        if (!sub || !sub.time) return;
        const subStart24 = parseGoalStartTime24h(sub.time, { prevSlotMinutes: prevSubMinutes });
        const subParsed = subStart24 ? parseTime24(subStart24) : null;
        if (!subParsed) return;
        prevSubMinutes = subParsed.totalMinutes;
        if (seenTimes.has(subStart24)) return;
        seenTimes.add(subStart24);

        const subDoneKey = `sub_${idx}_${sIdx}`;
        const rawSubNote = Object.prototype.hasOwnProperty.call(dayNotes, subDoneKey)
          ? dayNotes[subDoneKey]
          : sub.note || "";
        const trimmedSubNote = String(rawSubNote || "").trim();
        if (!includeSubSlots && !trimmedSubNote) return;

        notifications.push({
          id: nextDailyId(),
          title: trimmedSubNote
            ? `⏰ ${slot.label}: ${trimmedSubNote}`
            : `⏰ ${slot.label} Sub-Slot (${sub.time})`,
          body: trimmedSubNote
            ? `${myName ? myName + ", it's " : "It's "}${sub.time}! Up next: "${trimmedSubNote}".`
            : `${myName ? myName + ", it's " : "It's "}${sub.time}! Stay locked in on your ${slot.label} block.`,
          channelId: NATIVE_CHANNEL_ID,
          actionTypeId: NATIVE_ACTION_TYPE_ID,
          schedule: {
            on: { hour: subParsed.hour, minute: subParsed.minute },
            repeats: true,
            allowWhileIdle: true,
          },
          extra: {
            url: "/goals",
            type: "goal_sub",
            slotId: sub.id || `${slot.id || idx}_sub_${sIdx}`,
            time24: subStart24,
          },
        });
      });
    });

    // Morning 8:00 AM Kickoff & Evening 9:30 PM Streak Check-In (completes all 22 daily slots)
    if (totalActionable > 0) {
      notifications.push({
        id: nextDailyId(),
        title: `🌅 Today's ${totalActionable} Study Blocks Are Ready!`,
        body: `${myName ? myName + ", start" : "Start"} strong today — tap to review your SSC CGL plan.`,
        channelId: NATIVE_CHANNEL_ID,
        actionTypeId: NATIVE_ACTION_TYPE_ID,
        schedule: {
          on: { hour: 8, minute: 0 },
          repeats: true,
          allowWhileIdle: true,
        },
        extra: {
          url: "/goals",
          type: "goal_summary",
          slotId: "daily_goal_morning",
          time24: "08:00",
        },
      });

      notifications.push({
        id: nextDailyId(),
        title: "🔥 Daily Goal Streak Check-In",
        body: `${myName ? myName + ", check" : "Check"} off your completed study goals before midnight to keep your streak alive!`,
        channelId: NATIVE_CHANNEL_ID,
        actionTypeId: NATIVE_ACTION_TYPE_ID,
        schedule: {
          on: { hour: 21, minute: 30 },
          repeats: true,
          allowWhileIdle: true,
        },
        extra: {
          url: "/goals",
          type: "goal_summary",
          slotId: "daily_goal_evening_streak",
          time24: "21:30",
        },
      });
    }

    // 2. One-time Custom Goals for today
    try {
      const customGoals = getDayCustomGoals(todayKey) || [];
      const now = new Date();
      for (const cg of customGoals) {
        if (!cg || cg.done || !cg.time || !cg.label || isGoalBreakRow(cg)) continue;
        const cgStart24 = parseGoalStartTime24h(cg.time);
        const cgParsed = cgStart24 ? parseTime24(cgStart24) : null;
        if (!cgParsed) continue;
        const target = new Date();
        target.setHours(cgParsed.hour, cgParsed.minute, 0, 0);
        if (target.getTime() <= now.getTime() + 5000) continue;

        notifications.push({
          id: hashToPositiveInt(`custom_${cg.id}_${cgStart24}`, EXTRA_ALARM_ID_BASE),
          title: `🎯 Custom Goal: ${cg.label}`,
          body: `${myName ? myName + ", it's " : "It's "}${cg.time}! Time to start "${cg.label}".`,
          channelId: NATIVE_CHANNEL_ID,
          actionTypeId: NATIVE_ACTION_TYPE_ID,
          schedule: {
            at: target,
            allowWhileIdle: true,
          },
          extra: {
            url: "/goals",
            type: "custom_goal",
            slotId: `custom_${cg.id}`,
            time24: cgStart24,
          },
        });
      }
    } catch {}
  }

  // 3. Pending Tasks with reminder_time
  try {
    const tasks = getTodayTasks() || [];
    const now = new Date();
    for (const task of tasks) {
      if (!task || !task.reminder_time) continue;
      const isRecurring = Boolean(task.repeat);
      if (task.status === "completed" && !isRecurring) continue;
      const norm24 = parseGoalStartTime24h(String(task.reminder_time)) || String(task.reminder_time).trim();
      const parsed = parseTime24(norm24);
      if (!parsed) continue;

      if (isRecurring) {
        notifications.push({
          id: hashToPositiveInt(`task_rec_${task.id}_${norm24}`, EXTRA_ALARM_ID_BASE),
          title: `⏰ Study Task: ${task.title}`,
          body: `${myName ? myName + ", time" : "Time"} to start "${task.title}" (${to12h(norm24)}).`,
          channelId: NATIVE_CHANNEL_ID,
          actionTypeId: NATIVE_ACTION_TYPE_ID,
          schedule: {
            on: { hour: parsed.hour, minute: parsed.minute },
            repeats: true,
            allowWhileIdle: true,
          },
          extra: {
            url: "/goals",
            type: "task",
            taskId: task.id,
            time24: norm24,
          },
        });
      } else {
        const target = new Date();
        target.setHours(parsed.hour, parsed.minute, 0, 0);
        if (target.getTime() <= now.getTime() + 5000) continue;

        notifications.push({
          id: hashToPositiveInt(`task_${task.id}_${norm24}`, EXTRA_ALARM_ID_BASE),
          title: `⏰ Study Task: ${task.title}`,
          body: `${myName ? myName + ", time" : "Time"} to start "${task.title}" (${to12h(norm24)}).`,
          channelId: NATIVE_CHANNEL_ID,
          actionTypeId: NATIVE_ACTION_TYPE_ID,
          schedule: {
            at: target,
            allowWhileIdle: true,
          },
          extra: {
            url: "/goals",
            type: "task",
            taskId: task.id,
            time24: norm24,
          },
        });
      }
    }
  } catch {}

  return notifications;
}

async function ensureChannelAndActions(LocalNotifications) {
  if (!LocalNotifications) return;
  try {
    await LocalNotifications.createChannel({
      id: NATIVE_CHANNEL_ID,
      name: "Apex Surge Study Alarms",
      description: "Offline exact-time alarms for all 22 daily SSC CGL study slots & tasks",
      importance: 5,
      visibility: 1,
      vibration: true,
      lights: true,
      lightColor: "#7C3AED",
    });
  } catch {}

  try {
    await LocalNotifications.registerActionTypes({
      types: [
        {
          id: NATIVE_ACTION_TYPE_ID,
          actions: [
            { id: "start_now", title: "Start Now" },
            { id: "snooze_10m", title: "Snooze 10m" },
          ],
        },
      ],
    });
  } catch {}
}

export async function requestNativeAlarmPermissions() {
  if (!isNativeAlarmPlatform()) {
    return { display: "web", exactAlarm: "web" };
  }

  const LocalNotifications = await getLocalNotificationsPlugin();
  if (!LocalNotifications) {
    return { display: "denied", exactAlarm: "unknown" };
  }

  let display = "prompt";
  let exactAlarm = "granted";

  try {
    const check = await LocalNotifications.checkPermissions();
    display = check.display;
    if (display !== "granted") {
      const req = await LocalNotifications.requestPermissions();
      display = req.display;
    }
  } catch {}

  try {
    if (typeof LocalNotifications.checkExactNotificationSetting === "function") {
      const exact = await LocalNotifications.checkExactNotificationSetting();
      exactAlarm = exact?.exact_alarm || "granted";
    }
  } catch {}

  return { display, exactAlarm };
}

export async function openNativeExactAlarmSettings() {
  if (!isNativeAlarmPlatform()) {
    return { exact_alarm: "web" };
  }
  try {
    const LocalNotifications = await getLocalNotificationsPlugin();
    if (LocalNotifications && typeof LocalNotifications.changeExactNotificationSetting === "function") {
      return await LocalNotifications.changeExactNotificationSetting();
    }
  } catch {}
  return { exact_alarm: "unknown" };
}

export async function cancelAllNativeStudyAlarms() {
  if (!isNativeAlarmPlatform()) return { cancelled: 0 };
  try {
    const LocalNotifications = await getLocalNotificationsPlugin();
    if (!LocalNotifications) return { cancelled: 0 };

    const pending = await LocalNotifications.getPending();
    const pendingIds = Array.isArray(pending?.notifications)
      ? pending.notifications.map((n) => n.id)
      : [];
    const prevIds = readPreviousScheduledIds();
    const uniqueIds = Array.from(new Set([...pendingIds, ...prevIds]));

    if (uniqueIds.length > 0) {
      await LocalNotifications.cancel({
        notifications: uniqueIds.map((id) => ({ id })),
      });
    }
    saveScheduledIds([]);
    try {
      localStorage.removeItem(LAST_ALARM_SIG_STORAGE_KEY);
    } catch {}
    return { cancelled: uniqueIds.length };
  } catch {
    return { cancelled: 0 };
  }
}

/**
 * Schedule all 22 daily study slots/sub-slots + tasks natively on Android using
 * @capacitor/local-notifications with allowWhileIdle: true and exact alarms.
 */
export async function scheduleAllNativeStudyAlarms({ force = false, requestPermission = false } = {}) {
  if (!isNativeAlarmPlatform()) {
    return { scheduled: 0, isNative: false };
  }

  if (_syncInFlight && !force) {
    return _syncInFlight;
  }

  _syncInFlight = (async () => {
    try {
      const LocalNotifications = await getLocalNotificationsPlugin();
      if (!LocalNotifications) {
        return { scheduled: 0, isNative: true, error: "plugin_unavailable" };
      }

      await ensureChannelAndActions(LocalNotifications);

      const { notifMod } = await getAlarmDataDependencies();
      if (!notifMod.isAppNotificationsEnabled()) {
        await cancelAllNativeStudyAlarms();
        return { scheduled: 0, isNative: true, disabled: true };
      }

      const permCheck = await LocalNotifications.checkPermissions();
      let displayPerm = permCheck.display;
      if (displayPerm !== "granted" && requestPermission) {
        const requested = await LocalNotifications.requestPermissions();
        displayPerm = requested.display;
      }
      if (displayPerm !== "granted") {
        return { scheduled: 0, isNative: true, permission: displayPerm };
      }

      let exactAlarm = "granted";
      try {
        if (typeof LocalNotifications.checkExactNotificationSetting === "function") {
          const exactRes = await LocalNotifications.checkExactNotificationSetting();
          exactAlarm = exactRes?.exact_alarm || "granted";
        }
      } catch {}

      const plan = await buildNativeAlarmPlan();
      const signature = JSON.stringify(
        plan.map((n) => ({
          id: n.id,
          title: n.title,
          on: n.schedule?.on || null,
          at: n.schedule?.at ? n.schedule.at.getTime() : null,
        }))
      );

      if (!force) {
        try {
          const prevSig = localStorage.getItem(LAST_ALARM_SIG_STORAGE_KEY);
          if (prevSig === signature) {
            return { scheduled: plan.length, isNative: true, cached: true, exactAlarm };
          }
        } catch {}
      }

      // Cancel old Apex Surge study alarm IDs cleanly before re-arming
      const pending = await LocalNotifications.getPending().catch(() => ({ notifications: [] }));
      const toCancel = new Set(readPreviousScheduledIds());
      for (const n of pending?.notifications || []) {
        if (n && typeof n.id === "number" && n.id >= DAILY_SLOT_ID_BASE && n.id < SNOOZE_ALARM_ID_BASE) {
          toCancel.add(n.id);
        }
      }
      if (toCancel.size > 0) {
        await LocalNotifications.cancel({
          notifications: Array.from(toCancel).map((id) => ({ id })),
        }).catch(() => {});
      }

      if (plan.length > 0) {
        await LocalNotifications.schedule({ notifications: plan });
      }

      saveScheduledIds(plan.map((n) => n.id));
      try {
        localStorage.setItem(LAST_ALARM_SIG_STORAGE_KEY, signature);
      } catch {}

      return {
        scheduled: plan.length,
        isNative: true,
        permission: displayPerm,
        exactAlarm,
      };
    } catch (err) {
      console.warn("[NativeAlarms] Failed to schedule native study alarms:", err);
      return { scheduled: 0, isNative: true, error: err?.message || "schedule_failed" };
    } finally {
      _syncInFlight = null;
    }
  })();

  return _syncInFlight;
}

export async function scheduleNativeSnoozeAlarm({ title, body, delayMinutes = 10 }) {
  if (!isNativeAlarmPlatform()) return false;
  try {
    const LocalNotifications = await getLocalNotificationsPlugin();
    if (!LocalNotifications) return false;

    await ensureChannelAndActions(LocalNotifications);
    const fireAt = new Date(Date.now() + Math.max(1, delayMinutes) * 60 * 1000);
    const id = hashToPositiveInt(`snooze_${Date.now()}`, SNOOZE_ALARM_ID_BASE);
    await LocalNotifications.schedule({
      notifications: [
        {
          id,
          title: title || "⏰ Snoozed Study Reminder",
          body: body || "Time to jump back into your scheduled study block!",
          channelId: NATIVE_CHANNEL_ID,
          actionTypeId: NATIVE_ACTION_TYPE_ID,
          schedule: {
            at: fireAt,
            allowWhileIdle: true,
          },
          extra: { url: "/goals", type: "snooze" },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

export async function scheduleNativeTestAlarm(delaySeconds = 10) {
  if (!isNativeAlarmPlatform()) {
    return { success: false, isNative: false };
  }
  try {
    const LocalNotifications = await getLocalNotificationsPlugin();
    if (!LocalNotifications) {
      return { success: false, isNative: true, error: "plugin_unavailable" };
    }

    await ensureChannelAndActions(LocalNotifications);
    const perms = await requestNativeAlarmPermissions();
    if (perms.display !== "granted") {
      return { success: false, isNative: true, error: "Notification permission denied" };
    }
    const { storageMod } = await getAlarmDataDependencies();
    const myName = storageMod.getUserName();
    const fireAt = new Date(Date.now() + Math.max(2, delaySeconds) * 1000);
    const id = hashToPositiveInt(`test_${Date.now()}`, SNOOZE_ALARM_ID_BASE);
    await LocalNotifications.schedule({
      notifications: [
        {
          id,
          title: "🔔 Apex Surge Offline Alarm Verified!",
          body: `${myName ? myName + ", this" : "This"} exact-time native Android alarm works 100% offline even when the app is closed.`,
          channelId: NATIVE_CHANNEL_ID,
          actionTypeId: NATIVE_ACTION_TYPE_ID,
          schedule: {
            at: fireAt,
            allowWhileIdle: true,
          },
          extra: { url: "/goals", type: "test" },
        },
      ],
    });
    return { success: true, isNative: true, exactAlarm: perms.exactAlarm, delaySeconds };
  } catch (err) {
    return { success: false, isNative: true, error: err?.message || "test_alarm_failed" };
  }
}

export async function getNativeAlarmStatus() {
  if (!isNativeAlarmPlatform()) {
    return {
      isNative: false,
      permission: "web",
      exactAlarm: "web",
      scheduledCount: 0,
    };
  }
  try {
    const LocalNotifications = await getLocalNotificationsPlugin();
    if (!LocalNotifications) {
      return {
        isNative: true,
        permission: "prompt",
        exactAlarm: "unknown",
        scheduledCount: 0,
      };
    }

    const [perm, pending] = await Promise.all([
      LocalNotifications.checkPermissions().catch(() => ({ display: "prompt" })),
      LocalNotifications.getPending().catch(() => ({ notifications: [] })),
    ]);
    let exactAlarm = "granted";
    try {
      if (typeof LocalNotifications.checkExactNotificationSetting === "function") {
        const res = await LocalNotifications.checkExactNotificationSetting();
        exactAlarm = res?.exact_alarm || "granted";
      }
    } catch {}
    return {
      isNative: true,
      permission: perm?.display || "prompt",
      exactAlarm,
      scheduledCount: Array.isArray(pending?.notifications) ? pending.notifications.length : 0,
    };
  } catch {
    return {
      isNative: true,
      permission: "prompt",
      exactAlarm: "unknown",
      scheduledCount: 0,
    };
  }
}

/**
 * Boot native Android offline study alarms & action handlers.
 */
export function initNativeStudyAlarms({ skipInitialSchedule = false } = {}) {
  if (!isNativeAlarmPlatform() || _nativeAlarmsInitialized) {
    return () => {};
  }
  _nativeAlarmsInitialized = true;
  let disposed = false;

  getLocalNotificationsPlugin()
    .then((LocalNotifications) => {
      if (disposed || !LocalNotifications || typeof LocalNotifications.addListener !== "function") return;
      return LocalNotifications.addListener("localNotificationActionPerformed", (action) => {
        const actionId = action?.actionId;
        const notif = action?.notification;
        if (actionId === "snooze_10m") {
          scheduleNativeSnoozeAlarm({
            title: notif?.title,
            body: notif?.body,
            delayMinutes: 10,
          }).catch(() => {});
          return;
        }
        const targetUrl = notif?.extra?.url || "/goals";
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("apex-start-reminder-task", {
              detail: { url: targetUrl, native: true, extra: notif?.extra || {} },
            })
          );
        }
      });
    })
    .then((handle) => {
      if (disposed && handle && typeof handle.remove === "function") {
        handle.remove().catch(() => {});
        return;
      }
      if (handle) {
        _actionListenerHandle = handle;
      }
    })
    .catch(() => {});

  const bootTimer = skipInitialSchedule
    ? null
    : setTimeout(() => {
        if (!disposed) {
          scheduleAllNativeStudyAlarms({ force: true, requestPermission: true }).catch(() => {});
        }
      }, 0);

  return () => {
    disposed = true;
    if (bootTimer) {
      clearTimeout(bootTimer);
    }
    if (_actionListenerHandle && typeof _actionListenerHandle.remove === "function") {
      _actionListenerHandle.remove().catch(() => {});
      _actionListenerHandle = null;
    }
    _nativeAlarmsInitialized = false;
  };
}

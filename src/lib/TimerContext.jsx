import { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Capacitor } from "@capacitor/core";
import { getTodayKey, getSubjectById } from "./studyUtils";
import { addSession, updateTaskTime, logDistraction } from "./storage";

const IS_NATIVE_CAPACITOR = (() => {
  try {
    return typeof Capacitor !== "undefined" && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
})();
import {
  playSingletonSilentAudio as playSilentAudio,
  pauseSingletonSilentAudio as pauseSilentAudio,
  stopSingletonSilentAudio as stopSilentAudio,
  playReusableAlertChime,
} from "@/utils/audioSingleton";
import { setupMediaSession, updateMediaSessionPosition, clearMediaSession } from "@/utils/mediaSessionManager";
import { isRecheckStudyActive } from "@/utils/recheckFocusTracker";
import { StrictStudyBlocker } from "@/lib/strictStudyNative";

export const TimerContext = createContext(null);
export const TimerStateContext = createContext(null);
export const TimerSecondsContext = createContext(0);

/**
 * Permanently records timer discard tombstone and purges timer keys
 * from all storage layers and Cloud Firestore master state.
 */
export async function recordDiscardedTimer() {
  const timestamp = Date.now();
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem("ssc_timer_discarded_at", String(timestamp));
      localStorage.removeItem("ssc_active_timer");
      localStorage.removeItem("ssc_focus_timer_state");
    } catch {}
  }
  if (typeof sessionStorage !== "undefined") {
    try {
      sessionStorage.removeItem("ssc_active_timer");
      sessionStorage.removeItem("ssc_focus_timer_state");
    } catch {}
  }
  try {
    const { memoryCache, idbStore } = await import("./StorageManager");
    if (memoryCache && memoryCache.set) {
      memoryCache.set("ssc_timer_discarded_at", timestamp);
      memoryCache.delete("ssc_active_timer");
      memoryCache.delete("ssc_focus_timer_state");
    }
    if (idbStore && idbStore.setItem) {
      await Promise.all([
        idbStore.setItem("ssc_timer_discarded_at", timestamp).catch(() => {}),
        idbStore.removeItem("ssc_active_timer").catch(() => {}),
        idbStore.removeItem("ssc_focus_timer_state").catch(() => {}),
      ]);
    }
  } catch {}
  if (typeof window !== "undefined" && typeof window.__triggerCloudSync === "function") {
    try {
      window.__triggerCloudSync();
    } catch {}
  }
}

export function formatDurationStr(seconds) {
  const sec = typeof seconds === "number" && !isNaN(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function playAlertChime() {
  playReusableAlertChime();
}

export async function requestTimerNotificationPermission() {
  if (typeof window === "undefined" || typeof Notification === "undefined") {
    return "unsupported";
  }
  try {
    const perm = await Notification.requestPermission();
    return perm;
  } catch {
    return Notification.permission;
  }
}

export function updateSWTimerNotification(task, elapsedSeconds, isPaused, isActive = true, pauseReason = "", targetSeconds = 0) {
  if (IS_NATIVE_CAPACITOR || typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  const targetStr = targetSeconds > 0 ? formatDurationStr(targetSeconds) : "";
  const remainingSeconds = targetSeconds > 0 ? Math.max(0, targetSeconds - elapsedSeconds) : 0;
  const remainingStr = targetSeconds > 0 ? formatDurationStr(remainingSeconds) : "";
  const isTargetReached = targetSeconds > 0 && elapsedSeconds >= targetSeconds;
  const taskTitle = task?.title || task?.topic || "Focus Session";
  const subjectName = task?.subject_name || "Apex Surge";

  const payload = {
    type: "UPDATE_TIMER_NOTIFICATION",
    taskTitle,
    subjectName,
    elapsedSeconds,
    elapsedStr: formatDurationStr(elapsedSeconds),
    remainingSeconds,
    remainingStr,
    targetSeconds,
    targetStr,
    paused: isPaused,
    isPaused,
    pauseReason: pauseReason || "",
    active: isActive,
    isTargetReached,
  };

  navigator.serviceWorker.ready
    .then(async (reg) => {
      // 1. Send postMessage to Service Worker
      const targetWorker = navigator.serviceWorker.controller || reg.active;
      if (targetWorker) {
        try {
          targetWorker.postMessage(payload);
        } catch {}
      }

      // 2. Clear notifications if session is ended or inactive
      if (!isActive) {
        if ("getNotifications" in reg) {
          try {
            const list1 = await reg.getNotifications({ tag: "study-focus-timer" });
            list1.forEach((n) => n.close());
            const list2 = await reg.getNotifications({ tag: "ssc_focus_timer" });
            list2.forEach((n) => n.close());
          } catch {}
        }
        return;
      }

      // 3. Directly show/update Android live notification card when permission is granted
      if (typeof Notification !== "undefined" && Notification.permission === "granted" && "showNotification" in reg) {
        let title;
        let body;
        if (isTargetReached) {
          title = `🎉 Focus Target Reached! (${taskTitle})`;
          body = `Goal achieved! ${formatDurationStr(elapsedSeconds)} completed. Tap to return to app.`;
        } else if (isPaused) {
          title = pauseReason ? `⏸️ Focus Paused: ${taskTitle} (${pauseReason})` : `⏸️ Focus Paused: ${taskTitle}`;
          body = `${subjectName} • Paused at ${formatDurationStr(elapsedSeconds)}${targetSeconds > 0 ? ` (${remainingStr} left)` : ""} • Tap to return`;
        } else {
          title = `⏱️ Focusing: ${taskTitle}`;
          body = `${subjectName} • ${formatDurationStr(elapsedSeconds)}${targetSeconds > 0 ? ` (${remainingStr} left)` : ""} • Tap to return to app`;
        }

        const actions = isPaused
          ? [
              { action: "resume", title: "▶️ Resume" },
              { action: "open", title: "Open App" },
            ]
          : [
              { action: "pause", title: "⏸️ Pause" },
              { action: "open", title: "Open App" },
            ];

        const notifOptions = {
          body,
          icon: "/pwa-192x192.png",
          badge: "/badge-monochrome-96.png",
          tag: "study-focus-timer",
          renotify: false,
          silent: true,
          requireInteraction: true,
          ongoing: true,
          data: { tag: "study-focus-timer", paused: isPaused, url: "/" },
          actions,
        };

        try {
          await reg.showNotification(title, notifOptions);
        } catch (err) {
          // Fallback for Android flavors that reject notification action buttons
          delete notifOptions.actions;
          reg.showNotification(title, notifOptions).catch(() => {});
        }
      }
    })
    .catch(() => {});
}

export function triggerTimerCompletedNotification(task, elapsedSeconds) {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  const payload = {
    type: "SHOW_TIMER_COMPLETED_NOTIFICATION",
    taskTitle: task?.title || task?.topic || "Focus Task",
    durationStr: formatDurationStr(elapsedSeconds),
  };
  navigator.serviceWorker.ready
    .then((reg) => {
      if (reg.active) {
        reg.active.postMessage(payload);
      }
      if (typeof Notification !== "undefined" && Notification.permission === "granted" && "showNotification" in reg) {
        reg.showNotification(`🎉 Target Complete: ${task?.title || "Focus Session"}`, {
          body: `Great job! You achieved your study goal on ${task?.subject_name || "SSC CGL"} (${formatDurationStr(elapsedSeconds)}).`,
          icon: "/pwa-192x192.png",
          badge: "/badge-monochrome-96.png",
          tag: "study-focus-timer",
          renotify: true,
          vibrate: [300, 100, 300, 100, 300],
          requireInteraction: true,
          data: { tag: "study-focus-timer", url: "/" },
          actions: [{ action: "open", title: "Open App" }],
        }).catch(() => {});
      }
    })
    .catch(() => {});
}

export function clearSWTimerNotification() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  const payload = { type: "CLEAR_TIMER_NOTIFICATION" };

  navigator.serviceWorker.ready
    .then((reg) => {
      if (reg.active) {
        reg.active.postMessage(payload);
      }
      if ("getNotifications" in reg) {
        reg.getNotifications({ tag: "study-focus-timer" }).then((list) => {
          list.forEach((n) => n.close());
        }).catch(() => {});
        reg.getNotifications({ tag: "ssc_focus_timer" }).then((list) => {
          list.forEach((n) => n.close());
        }).catch(() => {});
      }
    })
    .catch(() => {});
}

export function TimerProvider({ children }) {
  const [activeTask, setActiveTask] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pauseReason, setPauseReason] = useState("");
  const [distractions, setDistractions] = useState(0);
  const [warning, setWarning] = useState(false);
  const [strictMode, setStrictMode] = useState(() => localStorage.getItem("ssc_strict_mode") === "on");
  const [targetSeconds, setTargetSeconds] = useState(0);

  const startTimeRef = useRef(0);
  const accumulatedPausedTimeRef = useRef(0);
  const lastPauseTimestampRef = useRef(null);
  const wakeLockRef = useRef(null);

  const distractionsRef = useRef(0);
  const strictRef = useRef(strictMode);
  const targetAchievedRef = useRef(false);

  const activeTaskRef = useRef(activeTask);
  const pausedRef = useRef(paused);
  const targetSecondsRef = useRef(targetSeconds);
  const isEndingRef = useRef(false);
  const lastSWUpdateTimeRef = useRef(0);

  const pauseRef = useRef(null);
  const resumeRef = useRef(null);
  const endTimerRef = useRef(null);

  useEffect(() => { activeTaskRef.current = activeTask; }, [activeTask]);
  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { targetSecondsRef.current = targetSeconds; }, [targetSeconds]);
  useEffect(() => { strictRef.current = strictMode; }, [strictMode]);

  const acquireWakeLock = useCallback(async () => {
    if (typeof navigator !== "undefined" && "wakeLock" in navigator && !wakeLockRef.current) {
      try {
        wakeLockRef.current = await navigator.wakeLock.request("screen");
        wakeLockRef.current.addEventListener("release", () => {
          wakeLockRef.current = null;
        });
      } catch (e) {
        console.debug("[TimerContext] WakeLock notice:", e);
      }
    }
  }, []);

  const releaseWakeLock = useCallback(() => {
    if (wakeLockRef.current) {
      try {
        wakeLockRef.current.release();
      } catch {}
      wakeLockRef.current = null;
    }
  }, []);

  // Save state helper
  const saveStateToStorage = useCallback((task, isRunning, distCount, reason = "", targetSec = 0) => {
    if (!task || isEndingRef.current) return;
    try {
      localStorage.setItem(
        "ssc_active_timer",
        JSON.stringify({
          task,
          startTime: startTimeRef.current,
          accumulatedPausedTime: accumulatedPausedTimeRef.current,
          lastPauseTimestamp: lastPauseTimestampRef.current,
          isRunning,
          distractions: distCount,
          pauseReason: reason,
          targetSeconds: targetSec,
        })
      );
    } catch {}
  }, []);

  // Restore on mount with exact pause/active time calculation
  useEffect(() => {
    const saved = localStorage.getItem("ssc_active_timer");
    if (!saved) return;
    try {
      const timerDiscardedAt = Number(localStorage.getItem("ssc_timer_discarded_at") || 0);
      const s = JSON.parse(saved);
      if (!s || !s.task) {
        localStorage.removeItem("ssc_active_timer");
        return;
      }

      const now = Date.now();
      const startTime = s.startTime || s.segmentStart || now;
      const timerTime = s.updatedAt || startTime || 0;

      // 1. Strictly reject any timer that was discarded by the user
      if (timerDiscardedAt > 0 && timerDiscardedAt >= timerTime) {
        localStorage.removeItem("ssc_active_timer");
        return;
      }

      // 2. Never restore paused or abandoned timer across app launch/reload
      const isRunning = s.isRunning !== undefined ? s.isRunning : !s.paused;
      if (!isRunning) {
        localStorage.removeItem("ssc_active_timer");
        return;
      }

      // 3. Never restore from different calendar day or older than 3 hours
      const timerDate = new Date(timerTime);
      const today = new Date();
      const isSameDay =
        timerDate.getFullYear() === today.getFullYear() &&
        timerDate.getMonth() === today.getMonth() &&
        timerDate.getDate() === today.getDate();
      if (!isSameDay || now - timerTime > 3 * 60 * 60 * 1000) {
        localStorage.removeItem("ssc_active_timer");
        return;
      }

      const accumPaused = s.accumulatedPausedTime || s.accumulated || 0;
      const savedTarget = s.targetSeconds || s.target || 0;

      setActiveTask(s.task);
      setDistractions(s.distractions || 0);
      setTargetSeconds(savedTarget);

      // Timer was actively RUNNING
      startTimeRef.current = startTime;
      accumulatedPausedTimeRef.current = accumPaused;
      lastPauseTimestampRef.current = null;

      const activeMs = now - startTime - accumPaused;
      const activeSec = Math.max(0, Math.floor(activeMs / 1000));

      setElapsed(activeSec);
      setPaused(false);
      setPauseReason("");

      playSilentAudio();
      acquireWakeLock();

      setupMediaSession({
        title: s.task?.title || s.task?.topic || "Focus Session",
        subject: s.task?.subject_name || "SSC CGL",
        targetSeconds: savedTarget,
        elapsedSeconds: activeSec,
        isPaused: false,
        onPlay: () => resumeRef.current?.(),
        onPause: () => pauseRef.current?.("Notification Action"),
        onStop: () => endTimerRef.current?.(),
      });
    } catch (err) {
      console.warn("Failed to restore timer state:", err);
      localStorage.removeItem("ssc_active_timer");
    }
  }, [acquireWakeLock]);

  const timerIntervalRef = useRef(null);
  const swIntervalRef = useRef(null);

  // Tick timer
  useEffect(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    if (activeTask && !paused) {
      timerIntervalRef.current = setInterval(() => {
        if (isEndingRef.current || !activeTaskRef.current || startTimeRef.current === 0) {
          return;
        }

        const now = Date.now();
        const activeSec = Math.max(
          0,
          Math.floor((now - startTimeRef.current - accumulatedPausedTimeRef.current) / 1000)
        );
        setElapsed(activeSec);

        // Update MediaSession lock screen progress bar
        const currentTarget = targetSecondsRef.current;
        updateMediaSessionPosition({
          duration: currentTarget > 0 ? currentTarget : Math.max(activeSec, 1800),
          position: activeSec,
          isPaused: false,
        });


        // Check target completion (fires once)
        if (currentTarget > 0 && activeSec >= currentTarget && !targetAchievedRef.current) {
          targetAchievedRef.current = true;
          triggerTimerCompletedNotification(activeTaskRef.current, activeSec);
          playAlertChime();
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            try { navigator.vibrate([300, 100, 300, 100, 300]); } catch {}
          }
        }
      }, 1000);
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [activeTask, paused]);

  // Sync background notification on state changes (start, pause, resume, new target)
  useEffect(() => {
    if (isEndingRef.current || !activeTask) {
      clearSWTimerNotification();
      return;
    }

    const now = Date.now();
    const activeSec = startTimeRef.current > 0
      ? Math.max(0, Math.floor((now - startTimeRef.current - accumulatedPausedTimeRef.current) / 1000))
      : elapsed;

    lastSWUpdateTimeRef.current = now;
    updateSWTimerNotification(activeTask, activeSec, paused, true, pauseReason, targetSeconds);
  }, [activeTask?.id, paused, pauseReason, targetSeconds]);

  // Keep refs in sync & bridge Strict Study Mode toggle to native Android Accessibility blocker
  useEffect(() => { distractionsRef.current = distractions; }, [distractions]);
  useEffect(() => {
    localStorage.setItem("ssc_strict_mode", strictMode ? "on" : "off");
    strictRef.current = strictMode;
    if (StrictStudyBlocker.isNative()) {
      if (strictMode) {
        StrictStudyBlocker.enableBlocker({
          focusTaskTitle: activeTaskRef.current?.title || activeTaskRef.current?.topic || "",
        }).catch(() => {});
      } else {
        StrictStudyBlocker.disableBlocker().catch(() => {});
      }
    }
  }, [strictMode]);

  // Listen for native Android blocker events (WhatsApp / Chrome / YouTube Shorts) to log distractions
  useEffect(() => {
    if (!StrictStudyBlocker.isNative()) return;
    let handle = null;
    StrictStudyBlocker.addDistractionListener((event) => {
      const currentTask = activeTaskRef.current;
      if (currentTask && !isEndingRef.current) {
        const newD = (distractionsRef.current || 0) + 1;
        distractionsRef.current = newD;
        setDistractions(newD);
        try {
          logDistraction({
            task_title: currentTask.title || currentTask.topic || "Focus Task",
            subject_id: currentTask.subject_id || "gen",
            subject_name: currentTask.subject_name || "General",
            reason: event?.reason || "native_strict_blocker",
            timestamp: new Date().toISOString(),
            date: getTodayKey(),
          });
        } catch {}
      }
    })
      .then((h) => {
        handle = h;
      })
      .catch(() => {});
    return () => {
      if (handle && typeof handle.remove === "function") {
        handle.remove().catch(() => {});
      }
    };
  }, []);

  // Sync document title with active focus timer
  useEffect(() => {
    if (!activeTask) {
      document.title = "Apex Surge";
      return;
    }
    const formattedStr = formatDurationStr(elapsed);
    if (paused) {
      document.title = `⏸️ Paused (${formattedStr}) - ${activeTask.title || activeTask.topic || "Focus"}`;
    } else {
      document.title = `⏱️ ${formattedStr} - ${activeTask.title || activeTask.topic || "Focus"}`;
    }
  }, [activeTask, elapsed, paused]);

  // Pause action
  const pause = useCallback((reason = "Paused") => {
    if (isEndingRef.current || pausedRef.current || !activeTaskRef.current) return;
    const currentTask = activeTaskRef.current;
    const now = Date.now();
    const activeSec = Math.max(
      0,
      Math.floor((now - startTimeRef.current - accumulatedPausedTimeRef.current) / 1000)
    );
    lastPauseTimestampRef.current = now;
    setPaused(true);
    pausedRef.current = true;
    setPauseReason(reason);
    setElapsed(activeSec);

    pauseSilentAudio();
    releaseWakeLock();

    setupMediaSession({
      title: currentTask?.title || currentTask?.topic || "Focus Session",
      subject: currentTask?.subject_name || "SSC CGL",
      targetSeconds: targetSecondsRef.current,
      elapsedSeconds: activeSec,
      isPaused: true,
      onPlay: () => resumeRef.current?.(),
      onPause: () => pauseRef.current?.("Notification Action"),
      onStop: () => endTimerRef.current?.(),
    });

    saveStateToStorage(currentTask, false, distractionsRef.current, reason, targetSecondsRef.current);
    updateSWTimerNotification(currentTask, activeSec, true, true, reason, targetSecondsRef.current);
  }, [saveStateToStorage, releaseWakeLock]);

  // Resume action
  const resume = useCallback(() => {
    if (isEndingRef.current || !pausedRef.current || !activeTaskRef.current) return;
    const currentTask = activeTaskRef.current;
    const now = Date.now();
    if (lastPauseTimestampRef.current) {
      const pauseDuration = now - lastPauseTimestampRef.current;
      accumulatedPausedTimeRef.current += pauseDuration;
      lastPauseTimestampRef.current = null;
    }
    setPaused(false);
    pausedRef.current = false;
    setPauseReason("");
    setWarning(false);

    const activeSec = Math.max(
      0,
      Math.floor((now - startTimeRef.current - accumulatedPausedTimeRef.current) / 1000)
    );
    setElapsed(activeSec);

    playSilentAudio();
    acquireWakeLock();

    setupMediaSession({
      title: currentTask?.title || currentTask?.topic || "Focus Session",
      subject: currentTask?.subject_name || "SSC CGL",
      targetSeconds: targetSecondsRef.current,
      elapsedSeconds: activeSec,
      isPaused: false,
      onPlay: () => resumeRef.current?.(),
      onPause: () => pauseRef.current?.("Notification Action"),
      onStop: () => endTimerRef.current?.(),
    });

    saveStateToStorage(currentTask, true, distractionsRef.current, "", targetSecondsRef.current);
    updateSWTimerNotification(currentTask, activeSec, false, true, "", targetSecondsRef.current);
  }, [saveStateToStorage, acquireWakeLock]);

  // Listen for Service Worker timer actions (e.g., notification action clicks)
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    function handleSwMessage(event) {
      if (event.data && event.data.type === "TIMER_ACTION") {
        if (event.data.action === "PAUSE") {
          pauseRef.current?.("Notification Action");
        } else if (event.data.action === "RESUME") {
          resumeRef.current?.();
        }
      }
    }
    navigator.serviceWorker.addEventListener("message", handleSwMessage);
    return () => {
      navigator.serviceWorker.removeEventListener("message", handleSwMessage);
    };
  }, []);

  // Distraction & Mobile Screen Leave Detection (Instant Strict Mode Auto-Pause)
  useEffect(() => {
    function handleScreenLeave() {
      if (isEndingRef.current || !activeTaskRef.current) return;
      if (typeof window !== "undefined") {
        if (window.__APEX_QUIZ_ACTIVE__) return;
        if (isRecheckStudyActive()) return;
        if (window.__APEX_EXTERNAL_SEARCH_TS__ && Date.now() - window.__APEX_EXTERNAL_SEARCH_TS__ < 120000) return;
      }
      const currentTask = activeTaskRef.current;
      const isPaused = pausedRef.current;
      const isStrict = strictRef.current;

      // Only auto-pause if user explicitly enabled strict mode
      if (isStrict && currentTask && !isPaused) {
        pauseRef.current?.("Strict Mode: Left App Screen");
        setWarning(true);
        const newD = (distractionsRef.current || 0) + 1;
        distractionsRef.current = newD;
        setDistractions(newD);

        // Vibrate phone for feedback if supported
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          try { navigator.vibrate([200, 100, 200]); } catch {}
        }

        try {
          logDistraction({
            task_title: currentTask.title || currentTask.topic || "Focus Task",
            subject_id: currentTask.subject_id || "gen",
            subject_name: currentTask.subject_name || "General",
            timestamp: new Date().toISOString(),
            date: getTodayKey(),
          });
        } catch (e) {
          console.error("Error logging distraction:", e);
        }
      }
    }

    function onVisibilityChange() {
      if (document.hidden || document.visibilityState === "hidden") {
        if (activeTaskRef.current && !isEndingRef.current) {
          const now = Date.now();
          const activeSec = startTimeRef.current > 0
            ? Math.max(0, Math.floor((now - startTimeRef.current - accumulatedPausedTimeRef.current) / 1000))
            : 0;
          updateSWTimerNotification(
            activeTaskRef.current,
            activeSec,
            pausedRef.current,
            true,
            pausedRef.current ? "Paused in Background" : "",
            targetSecondsRef.current
          );
        }
        handleScreenLeave();
      } else if (document.visibilityState === "visible") {
        // App returned to foreground: recompute exact elapsed time without drift
        if (activeTaskRef.current && !pausedRef.current) {
          const now = Date.now();
          const activeSec = Math.max(
            0,
            Math.floor((now - startTimeRef.current - accumulatedPausedTimeRef.current) / 1000)
          );
          setElapsed(activeSec);
          acquireWakeLock();
          playSilentAudio();
          updateSWTimerNotification(
            activeTaskRef.current,
            activeSec,
            false,
            true,
            "",
            targetSecondsRef.current
          );
        }
      }
    }

    function onPageHide() {
      if (activeTaskRef.current && !isEndingRef.current) {
        const now = Date.now();
        const activeSec = startTimeRef.current > 0
          ? Math.max(0, Math.floor((now - startTimeRef.current - accumulatedPausedTimeRef.current) / 1000))
          : 0;
        updateSWTimerNotification(
          activeTaskRef.current,
          activeSec,
          pausedRef.current,
          true,
          pausedRef.current ? "Paused in Background" : "",
          targetSecondsRef.current
        );
      }
      handleScreenLeave();
    }

    function onWindowBlur() {
      if (document.hidden || document.visibilityState === "hidden") {
        handleScreenLeave();
      }
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("blur", onWindowBlur);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [acquireWakeLock]);

  const startTimer = useCallback((rawTask, targetSec = 0) => {
    const now = Date.now();
    const sub = getSubjectById(rawTask?.subject_id);
    const chosenTarget = targetSec || rawTask?.target || 0;
    const task = rawTask ? {
      ...rawTask,
      subject_name: rawTask.subject_name || sub?.name || (rawTask.subject_id !== "gen" && rawTask.subject_id !== "unknown" ? rawTask.subject_id : "General"),
      color: rawTask.color || sub?.color || "amber",
      target: chosenTarget,
    } : rawTask;

    setActiveTask(task);
    activeTaskRef.current = task;
    setElapsed(0);
    setPaused(false);
    pausedRef.current = false;
    setPauseReason("");
    setDistractions(0);
    distractionsRef.current = 0;
    setWarning(false);
    setTargetSeconds(chosenTarget);
    targetSecondsRef.current = chosenTarget;
    targetAchievedRef.current = false;

    startTimeRef.current = now;
    accumulatedPausedTimeRef.current = 0;
    lastPauseTimestampRef.current = null;

    // Start background audio anchor & screen wake lock
    playSilentAudio();
    acquireWakeLock();

    // Setup MediaSession lock screen & pull-down shade widget
    setupMediaSession({
      title: task?.title || task?.topic || "Focus Session",
      subject: task?.subject_name || "SSC CGL",
      targetSeconds: chosenTarget,
      elapsedSeconds: 0,
      isPaused: false,
      onPlay: () => resumeRef.current?.(),
      onPause: () => pauseRef.current?.("Notification Action"),
      onStop: () => endTimerRef.current?.(),
    });

    // Request notification permission during user interaction if not decided yet
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      try {
        Notification.requestPermission().then((perm) => {
          if (perm === "granted") {
            updateSWTimerNotification(task, 0, false, true, "", chosenTarget);
          }
        }).catch(() => {});
      } catch {}
    }

    localStorage.setItem(
      "ssc_active_timer",
      JSON.stringify({
        task,
        startTime: now,
        accumulatedPausedTime: 0,
        lastPauseTimestamp: null,
        isRunning: true,
        distractions: 0,
        pauseReason: "",
        targetSeconds: chosenTarget,
      })
    );
    updateSWTimerNotification(task, 0, false, true, "", chosenTarget);
  }, [acquireWakeLock]);

  const endTimer = useCallback(() => {
    isEndingRef.current = true;

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (swIntervalRef.current) {
      clearInterval(swIntervalRef.current);
      swIntervalRef.current = null;
    }

    const currentTask = activeTaskRef.current || activeTask;
    if (!currentTask) {
      setTimeout(() => { isEndingRef.current = false; }, 200);
      return null;
    }

    let finalElapsed = 0;
    const currentDistractions = distractionsRef.current || distractions || 0;

    try {
      const now = Date.now();
      const isPaused = pausedRef.current;
      const start = startTimeRef.current || now;
      const accum = accumulatedPausedTimeRef.current || 0;
      const lastP = lastPauseTimestampRef.current;

      const activeMs = (isPaused ? (lastP || now) : now) - start - accum;
      finalElapsed = Math.max(0, Math.floor(activeMs / 1000));

      if (finalElapsed >= 10) {
        const sub = getSubjectById(currentTask.subject_id);
        const resolvedSubName = currentTask.subject_name || sub?.name || (currentTask.subject_id !== "gen" && currentTask.subject_id !== "unknown" ? currentTask.subject_id : "General");
        addSession({
          task_id: currentTask.id || "manual",
          task_title: currentTask.title || currentTask.topic || "Focus Task",
          subject_id: currentTask.subject_id || sub?.id || "gen",
          subject_name: resolvedSubName,
          topic: currentTask.topic || currentTask.title || "General",
          duration_seconds: finalElapsed,
          session_type: currentTask.type || "study",
          date: getTodayKey(),
          started_at: new Date().toISOString(),
        });
        if (currentTask.id) {
          updateTaskTime(currentTask.id, finalElapsed);
        }
      }
    } catch (err) {
      console.error("Error ending timer and saving session:", err);
    }

    const result = { task: currentTask, duration: finalElapsed, distractions: currentDistractions };

    stopSilentAudio();
    releaseWakeLock();
    clearMediaSession();

    setActiveTask(null);
    activeTaskRef.current = null;
    setElapsed(0);
    setPaused(false);
    pausedRef.current = false;
    setPauseReason("");
    setDistractions(0);
    distractionsRef.current = 0;
    setWarning(false);
    setTargetSeconds(0);
    targetSecondsRef.current = 0;
    targetAchievedRef.current = false;

    startTimeRef.current = 0;
    accumulatedPausedTimeRef.current = 0;
    lastPauseTimestampRef.current = null;

    try {
      recordDiscardedTimer();
    } catch {}
    clearSWTimerNotification();

    setTimeout(() => {
      isEndingRef.current = false;
    }, 200);

    return result;
  }, [activeTask, distractions, releaseWakeLock]);

  const cancelTimer = useCallback(() => {
    isEndingRef.current = true;

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (swIntervalRef.current) {
      clearInterval(swIntervalRef.current);
      swIntervalRef.current = null;
    }

    stopSilentAudio();
    releaseWakeLock();
    clearMediaSession();

    setActiveTask(null);
    activeTaskRef.current = null;
    setElapsed(0);
    setPaused(false);
    pausedRef.current = false;
    setPauseReason("");
    setDistractions(0);
    distractionsRef.current = 0;
    setWarning(false);
    setTargetSeconds(0);
    targetSecondsRef.current = 0;
    targetAchievedRef.current = false;

    startTimeRef.current = 0;
    accumulatedPausedTimeRef.current = 0;
    lastPauseTimestampRef.current = null;

    try {
      recordDiscardedTimer();
    } catch {}
    clearSWTimerNotification();

    setTimeout(() => {
      isEndingRef.current = false;
    }, 200);

    return true;
  }, [releaseWakeLock]);

  pauseRef.current = pause;
  resumeRef.current = resume;
  endTimerRef.current = endTimer;

  const elapsedRef = useRef(elapsed);
  useEffect(() => {
    elapsedRef.current = elapsed;
  }, [elapsed]);

  const getElapsed = useCallback(() => elapsedRef.current, []);

  // Stable state context value - does NOT re-render on 1-second elapsed ticks!
  const stateContextValue = useMemo(
    () => ({
      activeTask,
      paused,
      pauseReason,
      distractions,
      warning,
      targetSeconds,
      startTimer,
      pause,
      resume,
      endTimer,
      cancelTimer,
      setWarning,
      strictMode,
      setStrictMode,
      getElapsed,
      get elapsed() {
        return elapsedRef.current;
      },
      requestNotificationPermission: requestTimerNotificationPermission,
    }),
    [
      activeTask,
      paused,
      pauseReason,
      distractions,
      warning,
      targetSeconds,
      startTimer,
      pause,
      resume,
      endTimer,
      cancelTimer,
      setWarning,
      strictMode,
      setStrictMode,
      getElapsed,
    ]
  );

  return (
    <TimerStateContext.Provider value={stateContextValue}>
      <TimerSecondsContext.Provider value={elapsed}>
        <TimerContext.Provider value={stateContextValue}>
          {children}
        </TimerContext.Provider>
      </TimerSecondsContext.Provider>
    </TimerStateContext.Provider>
  );
}

export function useTimer() {
  const ctx = useContext(TimerStateContext) || useContext(TimerContext);
  if (!ctx) {
    return {
      activeTask: null,
      elapsed: 0,
      paused: false,
      pauseReason: "",
      distractions: 0,
      warning: false,
      targetSeconds: 0,
      startTimer: () => {},
      pause: () => {},
      resume: () => {},
      endTimer: () => null,
      cancelTimer: () => true,
      setWarning: () => {},
      strictMode: false,
      setStrictMode: () => {},
      getElapsed: () => 0,
      requestNotificationPermission: async () => "unsupported",
    };
  }
  return ctx;
}

export function useTimerElapsed() {
  return useContext(TimerSecondsContext) ?? 0;
}

export function useTimerSeconds() {
  return useContext(TimerSecondsContext) ?? 0;
}


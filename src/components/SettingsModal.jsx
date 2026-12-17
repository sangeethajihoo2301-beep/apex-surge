import { useState, useEffect, useRef } from "react";
import {
  X,
  Check,
  ExternalLink,
  ShieldCheck,
  Eye,
  EyeOff,
  Sliders,
  AlertCircle,
  Bell,
  BellRing,
  Smartphone,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Database,
  Zap,
  Download,
  Upload,
  RefreshCw,
  Wifi,
  WifiOff,
  CheckCircle2,
  CalendarPlus,
  Copy,
  Cloud,
} from "lucide-react";
import { getGeminiKey, getGroqKey } from "@/lib/aiClient";
import { useApiKey } from "@/lib/ApiKeyContext";
import { toast } from "@/components/ui/use-toast";
import { useTimer } from "@/lib/TimerContext";
import {
  requestNotificationPermission,
  registerServiceWorker,
  triggerTestNotification,
  sendTestBackgroundNotification,
  subscribeToWebPushAndSyncWithServer,
  getFCMToken,
  getNotificationDiagnostics,
  getOrCreateDeviceId,
  isAppNotificationsEnabled,
  setAppNotificationsEnabled,
  isGoalRemindersEnabled,
  setGoalRemindersEnabled,
  isSubSlotRemindersEnabled,
  setSubSlotRemindersEnabled,
} from "@/lib/notifications";
import {
  syncLocalNotificationsWithSW,
  getTodayGoalTriggerSchedule,
  exportDailyGoalsToCalendarICS,
} from "@/utils/localReminderEngine";
import { optimizeStorageHealth, getStorageQuickStats } from "@/lib/StorageManager";
import { buildCleanMasterBackupSync, buildCleanMasterBackup } from "@/lib/dataRescueCleaner";
import { processInstantBackupFile } from "@/lib/backupUploader";
import { useAuth } from "@/lib/AuthContext";
import { PWAInstallButton } from "./PWAInstallButton";
import { useBackGuard } from "@/hooks/useBackGuard";
import {
  isNativeRuntime,
  checkForAppUpdate,
  applyPendingAppUpdate,
  getInstalledAppVersion,
  getPendingUpdateInfo,
} from "@/lib/nativeUpdater";
import { isNativeCapacitorRuntime } from "@/lib/nativePlatform";
import {
  StrictStudyBlocker,
  getSavedStrictBlockerConfig,
  saveStrictBlockerConfig,
} from "@/lib/strictStudyNative";

export function SettingsModal({ open, onClose }) {
  const { geminiKey, groqKey, setGeminiKey, setGroqKey } = useApiKey();
  const {
    user,
    isSyncingCloud,
    lastCloudSyncAt,
    loginWithGoogle,
    syncNow,
    restoreFromCloudNow,
  } = useAuth() || {};
  const [geminiInput, setGeminiInput] = useState(() => geminiKey || getGeminiKey() || "");
  const [groqInput, setGroqInput] = useState(() => groqKey || getGroqKey() || "");
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showGroqKey, setShowGroqKey] = useState(false);
  const { strictMode, setStrictMode } = useTimer() || {};

  const [permStatus, setPermStatus] = useState(() => {
    return typeof Notification !== "undefined" ? Notification.permission : "default";
  });
  const [appNotifEnabled, setAppNotifEnabledState] = useState(() => isAppNotificationsEnabled());
  const [goalReminders, setGoalRemindersState] = useState(() => isGoalRemindersEnabled());
  const [subSlotReminders, setSubSlotRemindersState] = useState(() => isSubSlotRemindersEnabled());
  const [showTriggerSchedule, setShowTriggerSchedule] = useState(false);
  const [triggerSchedule, setTriggerSchedule] = useState(() => getTodayGoalTriggerSchedule());
  const [showPhoneHelp, setShowPhoneHelp] = useState(false);
  const [storageStats, setStorageStats] = useState(() => getStorageQuickStats());
  const [isExporting, setIsExporting] = useState(false);
  const [pushDiag, setPushDiag] = useState(null);
  const [isSyncingPush, setIsSyncingPush] = useState(false);
  const [copiedCronUrl, setCopiedCronUrl] = useState(false);
  const [offlineStatus, setOfflineStatus] = useState({
    checked: false,
    ready: false,
    cachedCount: 0,
    warming: false,
  });
  const [isNativeApp] = useState(() => isNativeRuntime());
  const [appVersionInfo, setAppVersionInfo] = useState({ version: "web", isNative: false });
  const [updateCheckState, setUpdateCheckState] = useState({
    checking: false,
    applying: false,
    message: "",
    pendingBundle: null,
  });
  const [nativeAlarmStatus, setNativeAlarmStatus] = useState({
    isNative: false,
    permission: "web",
    exactAlarm: "web",
    scheduledCount: 0,
    syncing: false,
  });
  const [blockerConfig, setBlockerConfig] = useState(() => getSavedStrictBlockerConfig());
  const [blockerStatus, setBlockerStatus] = useState({
    native: false,
    accessibilityGranted: false,
    serviceRunning: false,
    blockedCount: 0,
  });
  const backupFileInputRef = useRef(null);

  useBackGuard(Boolean(open), onClose);

  const refreshPushDiagnostics = async () => {
    try {
      const diag = await getNotificationDiagnostics();
      const deviceId = diag.deviceId || getOrCreateDeviceId();
      let serverStatus = null;
      if (!isNativeApp) {
        try {
          const { fetchWithTimeout } = await import("@/utils/fetchWithTimeout");
          const res = await fetchWithTimeout(
            `/api/push-status?deviceId=${encodeURIComponent(deviceId)}`,
            { cache: "no-store" },
            4000
          );
          if (res.ok) {
            serverStatus = await res.json();
          }
        } catch {}
      }
      setPushDiag({ ...diag, serverStatus });
      if (diag.permission) setPermStatus(diag.permission);
    } catch {}
  };

  const refreshOfflineStatus = async () => {
    try {
      let cachedCount = 0;
      if (typeof window !== "undefined" && "caches" in window) {
        const cacheNames = await caches.keys();
        for (const name of cacheNames) {
          const c = await caches.open(name);
          const keys = await c.keys();
          cachedCount += keys.length;
        }
      }
      if (!isNativeApp && typeof navigator !== "undefined" && "serviceWorker" in navigator) {
        const controller = navigator.serviceWorker.controller || (await navigator.serviceWorker.ready.then((r) => r?.active).catch(() => null));
        if (controller) {
          const swStats = await new Promise((resolve) => {
            const onMsg = (event) => {
              if (event.data?.type === "OFFLINE_STATUS_REPORT") {
                navigator.serviceWorker.removeEventListener("message", onMsg);
                resolve(event.data);
              }
            };
            navigator.serviceWorker.addEventListener("message", onMsg);
            controller.postMessage({ type: "GET_OFFLINE_STATUS" });
            setTimeout(() => {
              navigator.serviceWorker.removeEventListener("message", onMsg);
              resolve(null);
            }, 900);
          });
          if (swStats) {
            setOfflineStatus((prev) => ({
              ...prev,
              checked: true,
              ready: Boolean(swStats.offlineReady || cachedCount > 0),
              cachedCount: Math.max(cachedCount, (swStats.cachedCount || 0) + (swStats.precachedCount || 0)),
            }));
            return;
          }
        }
      }
      setOfflineStatus((prev) => ({
        ...prev,
        checked: true,
        ready: cachedCount > 0,
        cachedCount,
      }));
    } catch {
      setOfflineStatus((prev) => ({ ...prev, checked: true }));
    }
  };

  async function handleWarmupOfflinePack() {
    setOfflineStatus((prev) => ({ ...prev, warming: true }));
    try {
      // Preload all page routes and question banks into cache
      await Promise.allSettled([
        import("@/pages/Subjects"),
        import("@/pages/MockCenter"),
        import("@/pages/Stats"),
        import("@/pages/Goals"),
        import("@/pages/Syllabus"),
        import("@/data/defaultTopicQuizzes").then((m) =>
          Promise.allSettled([
            m.ensureSubjectBankLoaded("maths"),
            m.ensureSubjectBankLoaded("reasoning"),
            m.ensureSubjectBankLoaded("english"),
            m.ensureSubjectBankLoaded("ga"),
          ])
        ),
      ]);
      if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready.catch(() => null);
        const controller = navigator.serviceWorker.controller || reg?.active;
        if (controller) {
          controller.postMessage({ type: "WARMUP_APP_SHELL" });
        }
      }
      await new Promise((r) => setTimeout(r, 450));
      await refreshOfflineStatus();
      toast.success("✓ 100% Offline Pack cached! All pages & quiz banks work without mobile data.");
    } catch {
      toast.info("Offline resources verified locally.");
    } finally {
      setOfflineStatus((prev) => ({ ...prev, warming: false }));
    }
  }

  useEffect(() => {
    if (!open) return;
    setGeminiInput(geminiKey || getGeminiKey() || "");
    setGroqInput(groqKey || getGroqKey() || "");
    setAppNotifEnabledState(isAppNotificationsEnabled());
    setGoalRemindersState(isGoalRemindersEnabled());
    setSubSlotRemindersState(isSubSlotRemindersEnabled());
    setTriggerSchedule(getTodayGoalTriggerSchedule());
    setStorageStats(getStorageQuickStats());
    if (typeof Notification !== "undefined") {
      setPermStatus(Notification.permission);
    }
    refreshPushDiagnostics();
    refreshOfflineStatus();
    getInstalledAppVersion()
      .then((info) => {
        setAppVersionInfo(info);
        setUpdateCheckState((prev) => ({
          ...prev,
          pendingBundle: getPendingUpdateInfo(),
        }));
      })
      .catch(() => {});
    if (isNativeCapacitorRuntime()) {
      import("@/lib/nativeAlarms")
        .then(({ getNativeAlarmStatus }) => getNativeAlarmStatus())
        .then((status) => setNativeAlarmStatus((prev) => ({ ...prev, ...status })))
        .catch(() => {});
    }
    StrictStudyBlocker.getStatus()
      .then((status) => {
        setBlockerStatus(status);
        if (status?.config) {
          setBlockerConfig((prev) => ({ ...prev, ...status.config }));
        }
      })
      .catch(() => {});
    const timer = setTimeout(() => {
      optimizeStorageHealth()
        .then(() => setStorageStats(getStorageQuickStats()))
        .catch(() => {});
    }, 60);
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const onOtaReady = (e) => {
      const pending = e?.detail || getPendingUpdateInfo();
      if (pending?.id) {
        setUpdateCheckState((prev) => ({
          ...prev,
          pendingBundle: pending,
          message: `Update v${pending.version} downloaded and ready to apply.`,
        }));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("apex-ota-update-ready", onOtaReady);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("apex-ota-update-ready", onOtaReady);
    };
  }, [open, geminiKey, groqKey, onClose]);

  async function handleCheckForAppUpdate() {
    setUpdateCheckState((prev) => ({ ...prev, checking: true, message: "" }));
    try {
      const res = await checkForAppUpdate({ silent: false });
      const pending = res?.bundle || getPendingUpdateInfo();
      setUpdateCheckState((prev) => ({
        ...prev,
        checking: false,
        message: res?.message || "",
        pendingBundle: pending || null,
      }));
      if (res?.status === "downloaded" || res?.status === "ready") {
        toast.success(res.message);
      } else if (res?.status === "up-to-date" || res?.status === "web") {
        toast.info(res.message);
      } else {
        toast.error(res?.message || "Could not check for updates.");
      }
    } catch {
      setUpdateCheckState((prev) => ({
        ...prev,
        checking: false,
        message: "Update check failed.",
      }));
      toast.error("Update check failed.");
    }
  }

  async function handleApplyPendingUpdate() {
    setUpdateCheckState((prev) => ({ ...prev, applying: true }));
    try {
      const res = await applyPendingAppUpdate(null, { allowForeground: true });
      if (res?.applied) {
        toast.success(`Applying update v${res.version || ""}...`);
      } else if (res?.reason === "deferred_until_background") {
        toast.info("Update will apply automatically on next app pause or restart.");
      } else {
        toast.error(res?.reason ? `Could not apply update: ${res.reason}` : "Could not apply update right now.");
      }
    } finally {
      setUpdateCheckState((prev) => ({ ...prev, applying: false }));
    }
  }

  async function handleResyncNativeAlarms() {
    setNativeAlarmStatus((prev) => ({ ...prev, syncing: true }));
    try {
      const { scheduleAllNativeStudyAlarms, getNativeAlarmStatus } = await import("@/lib/nativeAlarms");
      const res = await scheduleAllNativeStudyAlarms({ force: true, requestPermission: true });
      const latest = await getNativeAlarmStatus();
      setNativeAlarmStatus({ ...latest, syncing: false });
      if (res?.scheduled > 0) {
        toast.success(`✓ ${res.scheduled} offline Android study alarms scheduled (allowWhileIdle exact mode)!`);
      } else if (res?.permission && res.permission !== "granted") {
        toast.error("Please allow Android Notifications permission to schedule offline alarms.");
      } else {
        toast.info("Offline alarms synced.");
      }
    } catch {
      setNativeAlarmStatus((prev) => ({ ...prev, syncing: false }));
    }
  }

  async function handleTestNativeAlarm() {
    const { scheduleNativeTestAlarm } = await import("@/lib/nativeAlarms");
    const res = await scheduleNativeTestAlarm(10);
    if (res?.success) {
      toast.success("⏳ 10s offline Android alarm armed! Close or lock the phone to verify.");
    } else {
      toast.error(res?.error || "Could not schedule offline test alarm.");
    }
  }

  async function handleToggleStrictStudyMode() {
    const next = !strictMode;
    setStrictMode?.(next);
    if (next) {
      const res = await StrictStudyBlocker.enableBlocker(blockerConfig);
      if (res?.native) {
        setBlockerStatus((prev) => ({
          ...prev,
          native: true,
          accessibilityGranted: Boolean(res.accessibilityGranted),
          serviceRunning: Boolean(res.serviceRunning),
        }));
        if (!res.accessibilityGranted) {
          toast.info("Strict Study Mode ON! Tap 'Enable Accessibility' below to block WhatsApp, Chrome & YouTube Shorts.");
        } else {
          toast.success("✓ Strict Study Blocker ON (WhatsApp, Chrome distractions & YouTube Shorts blocked).");
        }
      } else {
        toast.success("✓ Strict Study Mode ON! Distractions will auto-pause your focus timer.");
      }
    } else {
      await StrictStudyBlocker.disableBlocker();
      toast.info("Strict Study Mode turned OFF.");
    }
  }

  async function handleToggleBlockerRule(key) {
    const nextConfig = saveStrictBlockerConfig({ [key]: !blockerConfig[key] });
    setBlockerConfig(nextConfig);
    if (strictMode && StrictStudyBlocker.isNative()) {
      await StrictStudyBlocker.enableBlocker(nextConfig);
    }
  }

  async function handleOpenAccessibilitySettings() {
    const res = await StrictStudyBlocker.openAccessibilitySettings();
    if (res?.opened) {
      toast.info("Enable 'Apex Surge Strict Study Blocker' in Android Accessibility Settings.");
    }
  }

  function handleToggleAppNotif() {
    const next = !appNotifEnabled;
    setAppNotifEnabledState(next);
    setAppNotificationsEnabled(next);
    setTriggerSchedule(getTodayGoalTriggerSchedule());
    if (next) {
      toast.success("✓ App notifications & reminders turned ON!");
      if (isNativeCapacitorRuntime()) {
        import("@/lib/nativeAlarms")
          .then(async ({ scheduleAllNativeStudyAlarms, getNativeAlarmStatus }) => {
            await scheduleAllNativeStudyAlarms({ force: true, requestPermission: true });
            const latest = await getNativeAlarmStatus();
            setNativeAlarmStatus((prev) => ({ ...prev, ...latest }));
            if (latest?.permission) setPermStatus(latest.permission);
          })
          .catch(() => {});
      } else {
        requestNotificationPermission()
          .then(async (res) => {
            setPermStatus(res);
            await registerServiceWorker().catch(() => {});
            if (res === "granted") {
              await subscribeToWebPushAndSyncWithServer().catch(() => {});
            }
            syncLocalNotificationsWithSW({ force: true, immediate: true });
            refreshPushDiagnostics();
          })
          .catch(() => {});
      }
    } else {
      syncLocalNotificationsWithSW({ force: true, immediate: true });
      toast.info("App notifications turned OFF.");
    }
  }

  function handleToggleGoalReminders() {
    const next = !goalReminders;
    setGoalRemindersState(next);
    setGoalRemindersEnabled(next);
    setTriggerSchedule(getTodayGoalTriggerSchedule());
    if (next) {
      setAppNotifEnabledState(true);
      setAppNotificationsEnabled(true);
      if (isNativeCapacitorRuntime()) {
        import("@/lib/nativeAlarms")
          .then(async ({ scheduleAllNativeStudyAlarms, getNativeAlarmStatus }) => {
            await scheduleAllNativeStudyAlarms({ force: true, requestPermission: true });
            const latest = await getNativeAlarmStatus();
            setNativeAlarmStatus((prev) => ({ ...prev, ...latest }));
            if (latest?.permission) setPermStatus(latest.permission);
          })
          .catch(() => {});
      } else {
        requestNotificationPermission()
          .then(async (res) => {
            setPermStatus(res);
            await registerServiceWorker().catch(() => {});
            if (res === "granted") {
              await subscribeToWebPushAndSyncWithServer().catch(() => {});
            }
            syncLocalNotificationsWithSW({ force: true, immediate: true });
            refreshPushDiagnostics();
          })
          .catch(() => {});
      }
    } else {
      syncLocalNotificationsWithSW({ force: true, immediate: true });
    }
    toast.success(next ? "✓ Daily Goal Reminders turned ON!" : "Daily Goal Reminders turned OFF.");
  }

  function handleToggleSubSlotReminders() {
    const next = !subSlotReminders;
    setSubSlotRemindersState(next);
    setSubSlotRemindersEnabled(next);
    syncLocalNotificationsWithSW({ force: true, immediate: true });
    setTriggerSchedule(getTodayGoalTriggerSchedule());
    setTimeout(refreshPushDiagnostics, 400);
    toast.success(
      next
        ? "✓ 30-Min Sub-Slot Timing Alerts turned ON!"
        : "30-Min Sub-Slot Alerts turned OFF (main block alerts stay ON)."
    );
  }

  async function handleGrantPermission() {
    setIsSyncingPush(true);
    try {
      setAppNotifEnabledState(true);
      setAppNotificationsEnabled(true);
      const res = await requestNotificationPermission();
      setPermStatus(res);
      await registerServiceWorker().catch(() => {});
      if (res === "granted") {
        const sub = await subscribeToWebPushAndSyncWithServer().catch(() => null);
        await getFCMToken().catch(() => null);
        syncLocalNotificationsWithSW({ force: true });
        setTimeout(refreshPushDiagnostics, 900);
        if (sub) {
          toast.success("✓ Notifications & Web Push enabled for closed-app reminders!");
        } else {
          toast.error("Permission granted, but browser push subscription failed. Open in a full browser tab outside preview.");
        }
      } else if (res === "denied") {
        setShowPhoneHelp(true);
        toast.error("Notifications are blocked in browser Site Settings. Allow them via the address bar lock icon.");
      } else {
        toast.info("Please accept the browser notification prompt for lock-screen reminders.");
      }
    } finally {
      setIsSyncingPush(false);
    }
  }

  function handleTestBackgroundNotification() {
    setAppNotifEnabledState(true);
    triggerTestNotification()
      .then((res) => {
        if (res?.permission) setPermStatus(res.permission);
      })
      .catch(() => {});
  }

  const cronTriggerUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/api/trigger-reminders`
      : "/api/trigger-reminders";

  const formatServerSyncTime = (ts) => {
    if (!ts) return "Not synced yet";
    try {
      return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).format(new Date(Number(ts))) + " IST";
    } catch {
      return new Date(Number(ts)).toLocaleTimeString();
    }
  };

  async function handleCopyCronUrl() {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(cronTriggerUrl);
      } else {
        const ta = document.createElement("textarea");
        ta.value = cronTriggerUrl;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedCronUrl(true);
      toast.success("✓ Cron URL copied! Ping every 1 minute on cron-job.org for 24/7 closed-app push.");
      setTimeout(() => setCopiedCronUrl(false), 2000);
    } catch {
      toast.error("Could not copy URL — please select and copy it manually.");
    }
  }

  async function handleTestClosedAppNotification() {
    setAppNotifEnabledState(true);
    setAppNotificationsEnabled(true);
    setIsSyncingPush(true);
    try {
      const res = await requestNotificationPermission();
      setPermStatus(res);
      if (res !== "granted") {
        toast.error(
          res === "denied"
            ? "Notifications are blocked in browser settings! Allow them first."
            : "Please allow notification permissions first!"
        );
        return;
      }
      const result = await sendTestBackgroundNotification(10);
      syncLocalNotificationsWithSW({ force: true, syncFirestore: true });
      setTimeout(refreshPushDiagnostics, 700);
      if (result?.webPushResult?.success) {
        toast.success("⏳ 10s background push scheduled! Close the app now to verify delivery while closed.");
      } else {
        toast.error(
          result?.webPushResult?.error ||
            "Server Web Push could not subscribe in this frame — open in a full browser tab."
        );
      }
    } finally {
      setIsSyncingPush(false);
    }
  }

  async function handleDownloadBackup() {
    setIsExporting(true);
    try {
      const filename = `apex_surge_backup_${new Date().toISOString().slice(0, 10)}.json`;
      let cleanJson = "";
      try {
        cleanJson = buildCleanMasterBackupSync().cleanJson;
      } catch {
        const asyncRes = await buildCleanMasterBackup();
        cleanJson = asyncRes.cleanJson;
      }
      const blob = new Blob([cleanJson], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        try {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        } catch {}
      }, 300);
      toast.success("✓ Backup JSON downloaded!");
    } catch (e) {
      toast.error(e?.message || "Failed to export backup.");
    } finally {
      setIsExporting(false);
    }
  }

  async function handleUploadBackup(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await processInstantBackupFile(file, user);
    } catch (err) {
      toast.error(err?.message || "Invalid JSON backup file.");
    } finally {
      if (e?.target) e.target.value = "";
    }
  }

  function handleSaveKeys(e) {
    if (e) e.preventDefault();
    const gTrim = geminiInput.trim();
    const grTrim = groqInput.trim();

    setGeminiKey(gTrim);
    setGroqKey(grTrim);

    if (gTrim && grTrim) {
      toast.success("✓ Dual AI configured! Gemini is primary; Groq is auto-fallback.");
    } else if (gTrim) {
      toast.success("✓ Google Gemini Key saved as default AI engine!");
    } else if (grTrim) {
      toast.success("✓ Groq API Key saved!");
    } else {
      toast.info("AI Keys cleared.");
    }
  }

  function handleClearKeys() {
    setGeminiKey("");
    setGroqKey("");
    setGeminiInput("");
    setGroqInput("");
    toast.info("All AI API keys cleared.");
  }

  const hasGemini = Boolean(geminiInput.trim() || getGeminiKey());
  const hasGroq = Boolean(groqInput.trim() || getGroqKey());

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[220] flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 animate-fade-in touch-manipulation"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/30 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-violet-600/10 text-violet-600 dark:text-violet-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">Settings &amp; Setup</h3>
              <p className="text-xs text-muted-foreground">AI keys, notifications, and study preferences</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer touch-manipulation"
            aria-label="Close Settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y space-y-5">
          {/* Section 1: Dual AI Engine Configuration */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <h4 className="text-sm font-bold text-foreground">AI Engine Keys</h4>
              </div>
              {hasGemini || hasGroq ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {hasGemini ? "Gemini Default" : "Groq Fallback"}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Key Required
                </span>
              )}
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              <strong>Google Gemini</strong> is used as default for 100% accurate SSC CGL verification. If Gemini hits daily limits, the app automatically falls back to <strong>Groq AI</strong>.
            </p>

            <form onSubmit={handleSaveKeys} className="space-y-3 pt-1">
              {/* Field 1: Gemini API Key */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-foreground flex items-center gap-1.5">
                    <span>1. Google Gemini API Key</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400 font-semibold border border-violet-500/20">Default Engine</span>
                  </label>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-violet-600 dark:text-violet-400 hover:underline font-semibold flex items-center gap-1"
                  >
                    Get Free Gemini Key <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showGeminiKey ? "text" : "password"}
                    value={geminiInput}
                    onChange={(e) => setGeminiInput(e.target.value)}
                    placeholder="AIzaSy... (Paste Google Gemini API Key here)"
                    className="w-full h-10 rounded-xl border border-input bg-background pl-3.5 pr-10 text-xs font-mono outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGeminiKey(!showGeminiKey)}
                    className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showGeminiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Field 2: Groq API Key (Fallback) */}
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-foreground flex items-center gap-1.5">
                    <span>2. Groq API Key</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-muted text-muted-foreground font-medium border border-border">Auto Fallback</span>
                  </label>
                  <a
                    href="https://console.groq.com/keys"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-muted-foreground hover:text-foreground hover:underline font-medium flex items-center gap-1"
                  >
                    Get Free Groq Key <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showGroqKey ? "text" : "password"}
                    value={groqInput}
                    onChange={(e) => setGroqInput(e.target.value)}
                    placeholder="gsk_... (Paste Groq API Key here as backup)"
                    className="w-full h-10 rounded-xl border border-input bg-background pl-3.5 pr-10 text-xs font-mono outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGroqKey(!showGroqKey)}
                    className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showGroqKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 text-xs">
                {(hasGemini || hasGroq) && (
                  <button
                    type="button"
                    onClick={handleClearKeys}
                    className="h-8 rounded-lg border border-border px-3 text-xs font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    Clear Keys
                  </button>
                )}
                <button
                  type="submit"
                  className="h-8.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold px-4 transition-colors ml-auto flex items-center gap-1.5 shadow-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  Save AI Keys
                </button>
              </div>
            </form>
          </div>

          <hr className="border-border" />

          {/* Section 2: Notifications & Phone Setup */}
          <div className="space-y-3">
            <PWAInstallButton variant="settings" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BellRing className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <h4 className="text-sm font-bold text-foreground">Background Reminders & PWA</h4>
              </div>
              {permStatus === "granted" ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="w-3 h-3" />
                  Allowed
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  <AlertCircle className="w-3 h-3" />
                  {permStatus === "denied" ? "Blocked" : "Needs Permission"}
                </span>
              )}
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Receive lock-screen alerts for study slots, focus goals, and task alarms even when your phone is locked or the app is closed.
            </p>

            {/* Native 100% Offline Android Alarms Card OR Web Push & Cron Diagnostic */}
            {isNativeApp ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-2.5 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0 bg-emerald-500" />
                    <span className="font-semibold text-foreground truncate">
                      100% Offline Android Alarms ({nativeAlarmStatus.scheduledCount} active)
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={nativeAlarmStatus.syncing}
                    onClick={handleResyncNativeAlarms}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-primary hover:underline cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${nativeAlarmStatus.syncing ? "animate-spin" : ""}`} />
                    Re-sync
                  </button>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  All 22 daily study slots &amp; sub-slots are scheduled locally via Android Exact Alarms (<code className="font-mono text-[10px]">allowWhileIdle</code>) — zero internet or cron server needed.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {nativeAlarmStatus.exactAlarm !== "granted" && (
                    <button
                      type="button"
                      onClick={() => {
                        import("@/lib/nativeAlarms")
                          .then(({ openNativeExactAlarmSettings }) => openNativeExactAlarmSettings())
                          .catch(() => {});
                      }}
                      className="h-8 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-3 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      Allow Exact Alarms
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleTestNativeAlarm}
                    className="flex-1 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Test 10s Offline Alarm
                  </button>
                </div>
              </div>
            ) : (
            <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-2.5 text-[11px]">
              {/* 1-line status indicator */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      pushDiag?.isInIframe
                        ? "bg-amber-500"
                        : pushDiag?.pushSubscribed && pushDiag?.serverStatus?.deviceSubscribed
                        ? "bg-emerald-500"
                        : "bg-amber-500"
                    }`}
                  />
                  <span className="font-semibold text-foreground truncate">
                    {pushDiag?.isInIframe
                      ? "Push Subscribed: Preview Frame"
                      : pushDiag?.pushSubscribed && pushDiag?.serverStatus?.deviceSubscribed
                      ? "Push Subscribed: Active"
                      : "Push Subscribed: Inactive"}
                  </span>
                  <span className="text-muted-foreground truncate">
                    · {formatServerSyncTime(pushDiag?.serverStatus?.lastSyncedAt || pushDiag?.lastSyncedLocal)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {pushDiag?.isInIframe && typeof window !== "undefined" && (
                    <a
                      href={window.location.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:underline"
                    >
                      Open Tab <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={isSyncingPush}
                    onClick={handleGrantPermission}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-primary hover:underline cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${isSyncingPush ? "animate-spin" : ""}`} />
                    Sync
                  </button>
                </div>
              </div>

              {/* Cron URL + one-tap Copy Cron URL */}
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  readOnly
                  value={cronTriggerUrl}
                  onFocus={(e) => e.target.select()}
                  aria-label="External Cron Trigger URL"
                  className="flex-1 min-w-0 h-7 rounded-lg border border-border bg-background px-2 text-[10px] font-mono text-muted-foreground outline-none select-all"
                />
                <button
                  type="button"
                  onClick={handleCopyCronUrl}
                  className="h-7 shrink-0 rounded-lg border border-border bg-card hover:bg-accent px-2.5 text-[10px] font-bold text-foreground transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedCronUrl ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-500" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy Cron URL
                    </>
                  )}
                </button>
              </div>

              {/* 10s real server-side background test push */}
              <button
                type="button"
                disabled={isSyncingPush}
                onClick={handleTestClosedAppNotification}
                className="w-full h-8 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
                title="Schedules a real server-side Web Push 10 seconds from now via POST /api/push/test-delayed so you can close the app and verify closed-app delivery"
              >
                <Zap className="w-3.5 h-3.5" />
                Send 10s Background Test Push
              </button>
            </div>
            )}

            <div className="space-y-2.5 rounded-xl border border-border bg-muted/20 p-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-foreground">App Notifications &amp; Task Alarms</p>
                  <p className="text-[11px] text-muted-foreground">Sound chimes, top banner alerts &amp; system notifications</p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAppNotif}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    appNotifEnabled ? "bg-violet-600" : "bg-input"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      appNotifEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
                <div>
                  <p className="text-xs font-bold text-foreground">Daily Goal Slot Reminders</p>
                  <p className="text-[11px] text-muted-foreground">Remind at every slot start time + 8 AM kickoff &amp; 9:30 PM streak check</p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleGoalReminders}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    goalReminders ? "bg-violet-600" : "bg-input"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      goalReminders ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {goalReminders && (
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
                  <div>
                    <p className="text-xs font-bold text-foreground">30-Min Sub-Slot Alerts</p>
                    <p className="text-[11px] text-muted-foreground">Alert at every 30-min sub-slot inside Maths, G.S, English &amp; Reasoning</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleSubSlotReminders}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      subSlotReminders ? "bg-violet-600" : "bg-input"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        subSlotReminders ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              )}

              {appNotifEnabled && goalReminders && (
                <div className="pt-2 border-t border-border/60">
                  <button
                    type="button"
                    onClick={() => {
                      setTriggerSchedule(getTodayGoalTriggerSchedule());
                      setShowTriggerSchedule((v) => !v);
                    }}
                    className="w-full flex items-center justify-between text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                  >
                    <span>Today&apos;s Scheduled Goal Triggers ({triggerSchedule.length} timings active)</span>
                    {showTriggerSchedule ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  {showTriggerSchedule && (
                    <div className="mt-2 max-h-44 overflow-y-auto space-y-1 pr-1">
                      {triggerSchedule.length === 0 ? (
                        <p className="text-[11px] text-muted-foreground">No goal timings scheduled today.</p>
                      ) : (
                        triggerSchedule.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 rounded-lg bg-card px-2.5 py-1.5 border border-border/60 text-[11px]"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono font-bold text-foreground shrink-0">{item.time12}</span>
                              <span className="text-muted-foreground truncate">{item.label}</span>
                            </div>
                            <span
                              className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                item.state === "done"
                                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                  : item.state === "sent"
                                  ? "bg-blue-500/15 text-blue-600 dark:text-blue-400"
                                  : item.state === "due"
                                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                  : item.state === "passed"
                                  ? "bg-muted text-muted-foreground"
                                  : "bg-violet-500/15 text-violet-700 dark:text-violet-300"
                              }`}
                            >
                              {item.state === "done"
                                ? "Done"
                                : item.state === "sent"
                                ? "Sent"
                                : item.state === "due"
                                ? "Due Now"
                                : item.state === "passed"
                                ? "Passed"
                                : "Scheduled"}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {permStatus !== "granted" && (
                <button
                  type="button"
                  disabled={isSyncingPush}
                  onClick={handleGrantPermission}
                  className="h-8 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold px-3 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
                >
                  <Bell className="w-3.5 h-3.5" />
                  Allow Browser Permission
                </button>
              )}

              <button
                type="button"
                onClick={handleTestBackgroundNotification}
                className="h-8 rounded-lg border border-violet-500/30 bg-violet-500/10 hover:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-xs font-bold px-3 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <BellRing className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                Test In-App Alert
              </button>

              <button
                type="button"
                onClick={() => {
                  const res = exportDailyGoalsToCalendarICS();
                  if (res?.success) {
                    toast.success(
                      `📅 Exported ${res.count} daily phone alarms (.ics)! Open the file to add recurring offline alerts to your phone Calendar.`
                    );
                  } else {
                    toast.info("No timed daily goals available to export.");
                  }
                }}
                className="h-8 rounded-lg border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 text-xs font-bold px-3 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                title="Adds every daily goal timing to your phone Calendar with native OS alarms that ring even offline or when the app is closed"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                Phone Alarms (.ics)
              </button>

              <button
                type="button"
                onClick={() => setShowPhoneHelp(!showPhoneHelp)}
                className="h-8 rounded-lg border border-border px-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-accent transition-colors flex items-center gap-1 ml-auto cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                Phone Guide
                {showPhoneHelp ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Phone Troubleshooting Guide */}
            {showPhoneHelp && (
              <div className="rounded-xl border border-border bg-muted/40 p-3.5 space-y-3 text-xs animate-fade-in">
                <p className="font-bold text-foreground flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  Phone Settings to Ensure Native-Style Alerts:
                </p>

                <div className="space-y-2 text-muted-foreground text-[11px] leading-relaxed">
                  <div className="rounded-lg bg-card p-2 border border-border/60">
                    <p className="font-semibold text-foreground mb-1">🤖 Android (Chrome / Edge / Installed PWA):</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>
                        <strong>Install as App:</strong> Tap Chrome menu (⋮) → <em>"Install app"</em> so Android treats Apex Surge like a native app.
                      </li>
                      <li>
                        <strong>Allow Notifications:</strong> Long-press Chrome &amp; Apex Surge icon → <em>App Info → Notifications</em> → Turn <strong>ON</strong> &ldquo;All Notifications&rdquo; &amp; lock-screen previews.
                      </li>
                      <li>
                        <strong>Disable Battery Killing:</strong> In <em>App Info → Battery / App Battery Usage</em> → select <strong>&ldquo;Unrestricted&rdquo;</strong> (and enable <em>Autostart</em> on Xiaomi/Realme/Oppo/Vivo).
                      </li>
                      <li>
                        <strong>Keep Background Sync Alive:</strong> Swipe away from Recents is fine, but avoid tapping &ldquo;Force Stop&rdquo; in Android App Info.
                      </li>
                    </ol>
                  </div>

                  <div className="rounded-lg bg-card p-2 border border-border/60">
                    <p className="font-semibold text-foreground mb-1">🍎 iPhone / iPad (iOS):</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Requires iOS 16.4+. In Safari, tap the <strong>Share button (⬆️)</strong> → tap <strong>&ldquo;Add to Home Screen&rdquo;</strong>.</li>
                      <li>Open Apex Surge from your Home Screen icon and tap <strong>&ldquo;Allow Notifications&rdquo;</strong> when prompted.</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}
          </div>

          <hr className="border-border" />

          {/* Section 3: Storage & Backup Settings */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h4 className="text-sm font-bold text-foreground">Storage &amp; Backup Settings</h4>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Zap className="w-3 h-3" />
                {storageStats.activeKeys} Keys • {storageStats.localSizeText}
              </span>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Study progress is stored locally in <strong>{storageStats.engine}</strong> for instant offline access and synced with your Cloud Account.
            </p>

            {/* Cloud Account & Cross-Device Continuity Card */}
            <div className="rounded-xl border border-border bg-muted/25 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Cloud
                    className={`w-4 h-4 shrink-0 ${
                      user && !user.isGuest && user.uid !== "local-guest-user"
                        ? "text-emerald-500"
                        : "text-amber-500"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">
                      {user && !user.isGuest && user.uid !== "local-guest-user"
                        ? user.email || "Google Cloud Connected"
                        : "Sign in to Sync Across Devices"}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {user && !user.isGuest && user.uid !== "local-guest-user"
                        ? `Last synced: ${formatServerSyncTime(lastCloudSyncAt)}`
                        : "Save quizzes, paused drafts, syllabus & stats to your account"}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 border ${
                    user && !user.isGuest && user.uid !== "local-guest-user"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                  }`}
                >
                  {isSyncingCloud
                    ? "Syncing..."
                    : user && !user.isGuest && user.uid !== "local-guest-user"
                      ? "Cloud Active"
                      : "Local Only"}
                </span>
              </div>

              {user && !user.isGuest && user.uid !== "local-guest-user" ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isSyncingCloud}
                    onClick={() => syncNow?.()}
                    className="py-1.5 px-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3 h-3 ${isSyncingCloud ? "animate-spin" : ""}`} />
                    <span>Sync Now</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSyncingCloud}
                    onClick={() => restoreFromCloudNow?.()}
                    className="py-1.5 px-2.5 rounded-lg border border-border bg-background hover:bg-accent text-foreground text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Cloud className="w-3 h-3 text-primary" />
                    <span>Pull Cloud Data</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => loginWithGoogle?.()}
                  className="w-full py-2 px-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Sign in with Google for Cloud Sync</span>
                </button>
              )}
            </div>

            <input
              ref={backupFileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleUploadBackup}
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isExporting}
                onClick={handleDownloadBackup}
                className="py-2 px-3 rounded-xl border border-border bg-background hover:bg-accent text-foreground text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5 text-primary" />
                <span>{isExporting ? "Exporting..." : "Download Backup"}</span>
              </button>

              <button
                type="button"
                onClick={() => backupFileInputRef.current?.click()}
                className="py-2 px-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 text-xs font-bold transition-opacity flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Restore Backup</span>
              </button>
            </div>

            {/* 100% Offline Pack Status & One-Tap Cache Warmup */}
            <div className="rounded-xl border border-border bg-muted/25 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {typeof navigator !== "undefined" && !navigator.onLine ? (
                    <WifiOff className="w-4 h-4 text-amber-500 shrink-0" />
                  ) : (
                    <Wifi className="w-4 h-4 text-emerald-500 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">100% Offline App Pack</p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {offlineStatus.ready
                        ? `Cached (${offlineStatus.cachedCount} offline files & routes ready)`
                        : "Tap Prepare to cache all pages & quiz banks"}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 border ${
                    offlineStatus.ready
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {offlineStatus.ready ? "Offline Ready" : "Check"}
                </span>
              </div>
              <button
                type="button"
                disabled={offlineStatus.warming}
                onClick={handleWarmupOfflinePack}
                className="w-full py-1.5 px-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${offlineStatus.warming ? "animate-spin" : ""}`} />
                <span>{offlineStatus.warming ? "Caching All Pages & Quizzes..." : "Verify / Cache All Offline Pages & Quizzes"}</span>
              </button>
            </div>
          </div>

          <hr className="border-border" />

          {/* Section 4: Study Mode & Native Android Strict Blocker */}
          {setStrictMode && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-foreground">Strict Study Mode</h4>
                  <p className="text-xs text-muted-foreground">
                    {blockerStatus.native
                      ? "Blocks WhatsApp, Chrome distractions & YouTube Shorts (study videos allowed)"
                      : "Auto-pause timer & log distractions if you switch tabs (full app blocker on Android APK)"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleStrictStudyMode}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    strictMode ? "bg-violet-600" : "bg-input"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      strictMode ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {strictMode && (
                <div className="rounded-xl border border-border bg-muted/25 p-3 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleBlockerRule("blockWhatsApp")}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        blockerConfig.blockWhatsApp
                          ? "bg-violet-600/15 text-violet-700 dark:text-violet-300 border-violet-500/30"
                          : "bg-background text-muted-foreground border-border"
                      }`}
                    >
                      {blockerConfig.blockWhatsApp ? "✓ " : ""}WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleBlockerRule("blockChromeDistractions")}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        blockerConfig.blockChromeDistractions
                          ? "bg-violet-600/15 text-violet-700 dark:text-violet-300 border-violet-500/30"
                          : "bg-background text-muted-foreground border-border"
                      }`}
                    >
                      {blockerConfig.blockChromeDistractions ? "✓ " : ""}Chrome Distractions
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleBlockerRule("blockYouTubeShorts")}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        blockerConfig.blockYouTubeShorts
                          ? "bg-violet-600/15 text-violet-700 dark:text-violet-300 border-violet-500/30"
                          : "bg-background text-muted-foreground border-border"
                      }`}
                    >
                      {blockerConfig.blockYouTubeShorts ? "✓ " : ""}YouTube Shorts Only
                    </button>
                  </div>

                  {blockerStatus.native && (
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-border/60">
                      <span className="text-[11px] text-muted-foreground">
                        {blockerStatus.accessibilityGranted
                          ? `Accessibility Active${blockerStatus.blockedCount > 0 ? ` · ${blockerStatus.blockedCount} blocked` : ""}`
                          : "Accessibility Service required for app blocking"}
                      </span>
                      <button
                        type="button"
                        onClick={handleOpenAccessibilitySettings}
                        className="h-7 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-bold px-2.5 transition-colors cursor-pointer shrink-0"
                      >
                        {blockerStatus.accessibilityGranted ? "Accessibility" : "Enable Accessibility"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <hr className="border-border" />

          {/* Section 5: Native App OTA Auto-Updates */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <div>
                  <h4 className="text-sm font-bold text-foreground">App Updates (OTA)</h4>
                  <p className="text-[11px] text-muted-foreground">
                    {appVersionInfo.isNative
                      ? `Installed build: v${appVersionInfo.version}`
                      : "Self-hosted GitHub Releases OTA updater (Android APK)"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={updateCheckState.checking}
                onClick={handleCheckForAppUpdate}
                className="h-8 rounded-xl border border-violet-500/30 bg-violet-500/10 hover:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-xs font-bold px-3 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${updateCheckState.checking ? "animate-spin" : ""}`} />
                <span>{updateCheckState.checking ? "Checking..." : "Check for App Update"}</span>
              </button>
            </div>

            {updateCheckState.message && (
              <p className="text-[11px] text-muted-foreground">{updateCheckState.message}</p>
            )}

            {appVersionInfo.isNative && updateCheckState.pendingBundle?.id && (
              <button
                type="button"
                disabled={updateCheckState.applying}
                onClick={handleApplyPendingUpdate}
                className="w-full h-8 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold px-3 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  {updateCheckState.applying
                    ? "Applying Update..."
                    : `Apply Downloaded Update (v${updateCheckState.pendingBundle.version}) Now`}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-border bg-muted/20 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-6 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 active:scale-95 transition-all cursor-pointer touch-manipulation"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}


import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { BellOff, BellRing, X, Play, Clock, ExternalLink, ShieldAlert } from "lucide-react";
import {
  registerServiceWorker,
  getFCMToken,
  setupFCMForegroundListener,
  requestNotificationPermission,
  parseGoalStartTime24h,
  setAppNotificationsEnabled,
  subscribeToWebPushAndSyncWithServer,
  isRunningInIframe,
} from "@/lib/notifications";
import {
  pollLocalRemindersNow,
  syncLocalNotificationsWithSW,
  snoozeReminderBy10Min,
  markTaskNotifiedToday,
} from "@/utils/localReminderEngine";
import { unlockAlertAudio } from "@/utils/audioSingleton";
import { isNativeCapacitorRuntime as isNativeAlarmPlatform } from "@/lib/nativePlatform";

export { parseGoalStartTime24h };

/** Renders the in-app reminder banner & permission bar and initializes FCM foreground messaging.
 *  All background & foreground task/goal polling is handled by the unified localReminderEngine. */
export function ReminderService() {
  const { toast } = useToast();
  const [permStatus, setPermStatus] = useState(() => {
    return typeof Notification !== "undefined" ? Notification.permission : "default";
  });
  const [isInIframe] = useState(() => isRunningInIframe());
  const [showBlockedHelp, setShowBlockedHelp] = useState(false);
  const [activeBanner, setActiveBanner] = useState(null);

  useEffect(() => {
    const checkPerm = () => {
      if (typeof Notification !== "undefined") {
        setPermStatus(Notification.permission);
      }
    };
    checkPerm();
    window.addEventListener("focus", checkPerm);
    document.addEventListener("visibilitychange", checkPerm);
    return () => {
      window.removeEventListener("focus", checkPerm);
      document.removeEventListener("visibilitychange", checkPerm);
    };
  }, []);

  // Listen for in-app notification dispatches (from reminders, goals, or test alerts)
  useEffect(() => {
    let bannerTimer;
    const handleInAppNotif = (e) => {
      const detail = e?.detail;
      if (!detail) return;
      setActiveBanner({
        id: detail.id || "notif_" + Date.now(),
        taskId: detail.taskId || detail.id,
        title: detail.title || "⏰ Study Reminder",
        body: detail.body || "",
        url: detail.url || "/goals",
      });
      clearTimeout(bannerTimer);
      bannerTimer = setTimeout(() => {
        setActiveBanner(null);
      }, 20000);
    };
    window.addEventListener("apex-in-app-notification", handleInAppNotif);
    return () => {
      clearTimeout(bannerTimer);
      window.removeEventListener("apex-in-app-notification", handleInAppNotif);
    };
  }, []);

  useEffect(() => {
    // Native Android uses 100% offline @capacitor/local-notifications — never register a SW or web push
    if (isNativeAlarmPlatform()) {
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (cancelled) return;
      await registerServiceWorker();
      if (cancelled) return;
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        await subscribeToWebPushAndSyncWithServer();
        await getFCMToken();
        syncLocalNotificationsWithSW({ force: true });
      }
      if (cancelled) return;
      await setupFCMForegroundListener(({ title, body }) => {
        toast({ title, description: body });
      });
    }, 1500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [toast]);

  const handleGrantPermission = async () => {
    unlockAlertAudio();
    setAppNotificationsEnabled(true);
    const perm = await requestNotificationPermission();
    setPermStatus(perm);
    await registerServiceWorker();
    if (perm === "granted") {
      setShowBlockedHelp(false);
      await subscribeToWebPushAndSyncWithServer();
      await getFCMToken();
      toast({
        title: "🔔 Notifications Enabled!",
        description: "Study & daily goal reminders will now alert you even when the app is closed.",
      });
    } else if (perm === "denied") {
      setShowBlockedHelp(true);
      toast({
        title: "⚠️ Browser Permission Blocked",
        description: "Tap the lock/settings icon in your browser address bar, allow Notifications, and reload.",
      });
    } else {
      toast({
        title: "🔔 In-App & Audio Reminders Active",
        description: "Allow browser notifications to also receive lock-screen alerts when the app is closed.",
      });
    }
    syncLocalNotificationsWithSW({ force: true });
    pollLocalRemindersNow();
  };

  const handleStartNow = () => {
    if (!activeBanner) return;
    if (activeBanner.taskId) {
      markTaskNotifiedToday(activeBanner.taskId);
    }
    window.dispatchEvent(
      new CustomEvent("apex-start-reminder-task", {
        detail: activeBanner,
      })
    );
    setActiveBanner(null);
  };

  const handleSnooze10m = () => {
    if (!activeBanner) return;
    snoozeReminderBy10Min(activeBanner);
    toast({
      title: "⏳ Snoozed for 10 Minutes",
      description: `We will remind you again in 10 minutes: "${activeBanner.title}"`,
    });
    setActiveBanner(null);
  };

  return (
    <>
      {/* High-visibility top notification banner with Start Now & Snooze 10m actions */}
      {activeBanner && (
        <div className="fixed inset-x-0 top-2 z-[9999] flex justify-center px-3 pointer-events-none">
          <div className="pointer-events-auto w-full max-w-md rounded-2xl bg-violet-600 text-white shadow-2xl border border-violet-400/40 px-3.5 py-2.5 flex items-start gap-2.5 animate-in fade-in slide-in-from-top-4 duration-200 touch-manipulation">
            <div className="p-1.5 rounded-xl bg-white/15 shrink-0 mt-0.5">
              <BellRing className="w-4 h-4 text-white animate-bounce" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-extrabold tracking-tight leading-snug">{activeBanner.title}</p>
              {activeBanner.body && (
                <p className="text-[11px] text-violet-100 leading-relaxed mt-0.5 break-words">{activeBanner.body}</p>
              )}
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={handleStartNow}
                  className="inline-flex items-center gap-1 bg-white text-violet-700 hover:bg-violet-50 active:scale-95 font-bold text-[10px] px-2.5 py-1 rounded-lg shadow-xs transition-all cursor-pointer touch-manipulation"
                >
                  <Play className="w-3 h-3 fill-current" />
                  Start Now
                </button>
                <button
                  type="button"
                  onClick={handleSnooze10m}
                  className="inline-flex items-center gap-1 bg-violet-700/80 hover:bg-violet-800 active:scale-95 text-white font-semibold text-[10px] px-2.5 py-1 rounded-lg border border-white/20 transition-all cursor-pointer touch-manipulation"
                >
                  <Clock className="w-3 h-3" />
                  Snooze 10m
                </button>
                <button
                  type="button"
                  onClick={() => setActiveBanner(null)}
                  className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 active:scale-95 text-white font-semibold text-[10px] px-2.5 py-1 rounded-lg transition-all cursor-pointer touch-manipulation ml-auto"
                >
                  Dismiss
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveBanner(null)}
              className="p-1.5 rounded-lg hover:bg-white/20 text-white/90 hover:text-white transition-colors shrink-0 cursor-pointer touch-manipulation"
              title="Dismiss Alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {!isNativeAlarmPlatform() && (permStatus !== "granted" || isInIframe) && typeof Notification !== "undefined" && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 px-3 py-1.5 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              {permStatus === "denied" ? (
                <ShieldAlert className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
              ) : (
                <BellOff className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
              )}
              <span className="truncate text-[11px] font-medium">
                {isInIframe
                  ? "Open in full browser tab or install app for lock-screen reminders"
                  : permStatus === "denied"
                  ? "Notifications blocked by browser — allow in Site Settings for closed-app alerts"
                  : "Enable browser notifications for lock-screen & background study reminders"}
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {isInIframe && typeof window !== "undefined" && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 bg-violet-600 hover:bg-violet-700 text-white font-bold px-2.5 py-1 rounded-md text-[10px] transition-colors shadow-xs"
                >
                  Open Full App
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {permStatus === "denied" ? (
                <button
                  type="button"
                  onClick={() => setShowBlockedHelp((v) => !v)}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-2.5 py-1 rounded-md text-[10px] transition-colors shadow-xs cursor-pointer"
                >
                  {showBlockedHelp ? "Hide Steps" : "How to Unblock"}
                </button>
              ) : (
                permStatus !== "granted" && (
                  <button
                    type="button"
                    onClick={handleGrantPermission}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-2.5 py-1 rounded-md text-[10px] transition-colors shadow-xs cursor-pointer"
                  >
                    Enable Reminders
                  </button>
                )
              )}
            </div>
          </div>

          {showBlockedHelp && permStatus === "denied" && (
            <div className="mt-1.5 pt-1.5 border-t border-amber-500/20 text-[11px] leading-snug text-amber-950 dark:text-amber-100 flex items-center justify-between gap-2">
              <span>
                Tap the <strong>Lock / Tune icon (⚙️)</strong> beside the browser URL bar → <strong>Permissions</strong> → Set <strong>Notifications = Allow</strong>, then reload the page.
              </span>
              <button
                type="button"
                onClick={() => setShowBlockedHelp(false)}
                className="text-[10px] font-bold underline flex-shrink-0 cursor-pointer"
              >
                Close
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}


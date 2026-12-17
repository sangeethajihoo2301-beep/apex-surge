import { useEffect, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClientInstance } from "@/lib/query-client";
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/lib/AuthContext";
import { ApiKeyProvider } from "@/lib/ApiKeyContext";
import ScrollToTop from "./components/ScrollToTop";
import { migrateLocalStorageToIndexedDB, hydrateMemoryCacheFromIndexedDB } from "@/lib/StorageManager";
import { AppLayout } from "./components/AppLayout";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { initLocalReminderEngine } from "./utils/localReminderEngine";
import { installRecheckFocusLifecycleListeners } from "./utils/recheckFocusTracker";
import { isNativeCapacitorRuntime, isNativeAndroidRuntime } from "@/lib/nativePlatform";
import { initNativeAutoUpdater } from "@/lib/nativeUpdater";
import { lazyWithRetry } from "@/lib/lazyWithRetry";

const UserNameModal = lazyWithRetry(() => import("./components/UserNameModal").then((m) => ({ default: m.UserNameModal })));
const Syllabus = lazyWithRetry(() => import("./pages/Syllabus"));

const RouteFallback = () => (
  <div className="min-h-[50vh] flex items-center justify-center">
    <div className="w-7 h-7 border-3 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const AuthenticatedApp = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Listen for Service Worker / In-App "Start Now" reminder actions to navigate directly to /goals
  useEffect(() => {
    const handleStartReminderTask = (e) => {
      const targetUrl = e?.detail?.url || "/goals";
      navigate(targetUrl);
    };
    const handleSwMessage = (event) => {
      if (event.data?.type === "NAVIGATE_ROUTE" && event.data?.url) {
        navigate(event.data.url);
      }
    };
    const isNative = isNativeCapacitorRuntime();
    window.addEventListener("apex-start-reminder-task", handleStartReminderTask);
    if (!isNative && "serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", handleSwMessage);
    }
    return () => {
      window.removeEventListener("apex-start-reminder-task", handleStartReminderTask);
      if (!isNative && "serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("message", handleSwMessage);
      }
    };
  }, [navigate]);

  // Show login modal if not authenticated
  if (!isAuthenticated) {
    return (
      <>
        <OfflineIndicator />
        <Suspense fallback={<RouteFallback />}>
          <UserNameModal />
        </Suspense>
      </>
    );
  }

  // Returning users with cached sessions boot directly into the app in 0ms.
  // AppLayout keeps all 5 primary bottom-nav pages mounted in memory once visited.
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={null} />
        <Route path="/subjects" element={null} />
        <Route path="/stats" element={null} />
        <Route path="/mocks" element={null} />
        <Route path="/goals" element={null} />
        <Route
          path="/syllabus/:subjectId"
          element={
            <Suspense fallback={<RouteFallback />}>
              <Syllabus />
            </Suspense>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  useEffect(() => {
    let disposed = false;
    const cleanupRecheckTracker = installRecheckFocusLifecycleListeners();
    let cleanupNativeUpdater = null;
    let cleanupNativeAlarms = null;
    let cleanupReminderEngine = null;

    // 1. Non-blocking local IndexedDB memory cache hydration right after first paint
    const idbTimer = setTimeout(async () => {
      try {
        await hydrateMemoryCacheFromIndexedDB();
        await migrateLocalStorageToIndexedDB();
      } catch (err) {
        console.warn("Storage background initialization:", err);
      }
    }, 50);

    // 2. Strictly defer native updater (notifyAppReady + GitHub latest.json check),
    // native exact alarms, and background reminder engine until 1500ms after first paint
    // so the Dashboard opens in <500ms even offline or on slow mobile data.
    const deferredBootTimer = setTimeout(async () => {
      if (disposed) return;
      if (typeof window !== "undefined") {
        window.__APEX_BOOT_DEFERRED_READY__ = true;
      }
      cleanupNativeUpdater = initNativeAutoUpdater();
      cleanupReminderEngine = initLocalReminderEngine();

      if (isNativeCapacitorRuntime()) {
        try {
          const {
            initNativeStudyAlarms,
            requestNativeAlarmPermissions,
            scheduleAllNativeStudyAlarms,
          } = await import("@/lib/nativeAlarms");
          if (disposed) return;
          cleanupNativeAlarms = initNativeStudyAlarms({ skipInitialSchedule: true });
          if (isNativeAndroidRuntime()) {
            await requestNativeAlarmPermissions().catch(() => {});
            await scheduleAllNativeStudyAlarms({ force: true, requestPermission: true }).catch(() => {});
          } else {
            await scheduleAllNativeStudyAlarms({ requestPermission: true }).catch(() => {});
          }
        } catch (err) {
          console.warn("Native alarms deferred init notice:", err);
        }
      }
    }, 1500);

    return () => {
      disposed = true;
      clearTimeout(idbTimer);
      clearTimeout(deferredBootTimer);
      if (typeof cleanupNativeUpdater === "function") {
        cleanupNativeUpdater();
      }
      if (typeof cleanupNativeAlarms === "function") {
        cleanupNativeAlarms();
      }
      if (typeof cleanupReminderEngine === "function") {
        cleanupReminderEngine();
      }
      if (typeof cleanupRecheckTracker === "function") {
        cleanupRecheckTracker();
      }
    };
  }, []);

  const RouterComponent = isNativeCapacitorRuntime() ? HashRouter : BrowserRouter;

  return (
    <ErrorBoundary>
      <AuthProvider>
        <ApiKeyProvider>
          <QueryClientProvider client={queryClientInstance}>
            <RouterComponent future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <ScrollToTop />
              <AuthenticatedApp />
            </RouterComponent>
            <Toaster />
          </QueryClientProvider>
        </ApiKeyProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;

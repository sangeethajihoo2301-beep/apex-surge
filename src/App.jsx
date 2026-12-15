import { useEffect, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClientInstance } from "@/lib/query-client";
import { BrowserRouter as Router, Route, Routes, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/lib/AuthContext";
import { ApiKeyProvider } from "@/lib/ApiKeyContext";
import ScrollToTop from "./components/ScrollToTop";
import { migrateLocalStorageToIndexedDB, hydrateMemoryCacheFromIndexedDB } from "@/lib/StorageManager";
import { AppLayout } from "./components/AppLayout";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { initLocalReminderEngine } from "./utils/localReminderEngine";
import { installRecheckFocusLifecycleListeners } from "./utils/recheckFocusTracker";
import { initNativeAutoUpdater } from "@/lib/nativeUpdater";
import { initNativeStudyAlarms } from "@/lib/nativeAlarms";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import PageNotFound from "./lib/PageNotFound";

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
    window.addEventListener("apex-start-reminder-task", handleStartReminderTask);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", handleSwMessage);
    }
    return () => {
      window.removeEventListener("apex-start-reminder-task", handleStartReminderTask);
      if ("serviceWorker" in navigator) {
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
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  useEffect(() => {
    // 0. Native Android startup: ALWAYS notify CapacitorUpdater app is ready + arm offline native alarms
    const cleanupNativeUpdater = initNativeAutoUpdater();
    const cleanupNativeAlarms = initNativeStudyAlarms();

    // 1. Start the 100% Offline Local Reminder & Notification Engine
    const cleanupReminderEngine = initLocalReminderEngine();
    const cleanupRecheckTracker = installRecheckFocusLifecycleListeners();

    // 2. Defer IndexedDB background hydration until after the initial paint
    const initTimer = setTimeout(async () => {
      try {
        await hydrateMemoryCacheFromIndexedDB();
        await migrateLocalStorageToIndexedDB();
      } catch (err) {
        console.warn("Storage background initialization:", err);
      }
    }, 250);

    return () => {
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
      clearTimeout(initTimer);
    };
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <ApiKeyProvider>
          <QueryClientProvider client={queryClientInstance}>
            <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <ScrollToTop />
              <AuthenticatedApp />
            </Router>
            <Toaster />
          </QueryClientProvider>
        </ApiKeyProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;

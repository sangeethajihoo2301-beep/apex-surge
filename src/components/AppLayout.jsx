import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, BookOpen, ClipboardCheck, BarChart3, Target, Flame, CalendarCheck, User as UserIcon, RefreshCw } from "lucide-react";

import { useTheme } from "@/lib/useTheme";
import { TimerProvider } from "@/lib/TimerContext";
import { useEffect, useState, useMemo, Suspense, memo } from "react";
import Dashboard from "@/pages/Dashboard";
import { lazyWithRetry } from "@/lib/lazyWithRetry";

const loadSubjects = () => import("@/pages/Subjects");
const loadMockCenter = () => import("@/pages/MockCenter");
const loadStats = () => import("@/pages/Stats");
const loadGoals = () => import("@/pages/Goals");

const Subjects = lazyWithRetry(loadSubjects);
const MockCenter = lazyWithRetry(loadMockCenter);
const Stats = lazyWithRetry(loadStats);
const Goals = lazyWithRetry(loadGoals);
const GlobalSearch = lazyWithRetry(() => import("./GlobalSearch").then((m) => ({ default: m.GlobalSearch })), { optionalFallback: () => null });
const StrictStudyMode = lazyWithRetry(() => import("./StrictStudyMode").then((m) => ({ default: m.StrictStudyMode })));
const SettingsModal = lazyWithRetry(() => import("./SettingsModal").then((m) => ({ default: m.SettingsModal })));
const ProfileModal = lazyWithRetry(() => import("./ProfileModal").then((m) => ({ default: m.ProfileModal })));
const UserNameModal = lazyWithRetry(() => import("./UserNameModal").then((m) => ({ default: m.UserNameModal })));
const ThemeMascot = lazyWithRetry(() => import("./ThemeMascot").then((m) => ({ default: m.ThemeMascot })), { optionalFallback: () => null });
const BackgroundUploadProgress = lazyWithRetry(
  () => import("./BackgroundUploadProgress").then((m) => ({ default: m.BackgroundUploadProgress })),
  { optionalFallback: () => null }
);

import { ReminderService } from "./ReminderService";
import { OfflineIndicator } from "./OfflineIndicator";
import { ensureDefaults, runDailyReset, getTasks, computeStreak, getUserName } from "@/lib/storage";
import { getStoredProfile } from "@/utils/profileStorage";
import { applyVibe, getVibe } from "@/lib/themes";
import { previousDayKey, getTodayKey } from "@/lib/studyUtils";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/lib/AuthContext";

import { ErrorBoundary } from "./ErrorBoundary";
import { PWAInstallButton } from "./PWAInstallButton";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, Component: Dashboard },
  { to: "/subjects", label: "Subjects", icon: BookOpen, Component: Subjects },
  { to: "/mocks", label: "Quiz/Mock", icon: Target, Component: MockCenter },
  { to: "/stats", label: "Statistics", icon: BarChart3, Component: Stats },
  { to: "/goals", label: "Goals", icon: CalendarCheck, Component: Goals },
];

const TabFallback = () => (
  <div className="min-h-[45vh] flex items-center justify-center">
    <div className="w-7 h-7 border-3 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const MemoizedTabPane = memo(function MemoizedTabPane({ Component }) {
  return (
    <Suspense fallback={<TabFallback />}>
      <Component />
    </Suspense>
  );
});

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const { displayMode, brightness } = useTheme();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let t;
    const handleStorageEvent = (e) => {
      const key = e?.detail?.key || e?.key;
      if (
        key === "active_quiz_session" ||
        key === "ssc_quiz_session" ||
        key === "apex_surge_last_updated" ||
        key === "ssc_route" ||
        key === "ssc_last_route"
      ) {
        return;
      }
      clearTimeout(t);
      t = setTimeout(() => {
        if (!key || key.includes("session") || key.includes("task") || key.includes("mock")) {
          setTick((n) => n + 1);
        }
      }, 300);
    };
    window.addEventListener("ssc-storage", handleStorageEvent);
    window.addEventListener("storage", handleStorageEvent);
    return () => {
      clearTimeout(t);
      window.removeEventListener("ssc-storage", handleStorageEvent);
      window.removeEventListener("storage", handleStorageEvent);
    };
  }, []);
  const [mountedAfterPaint, setMountedAfterPaint] = useState(false);
  const streak = useMemo(() => (mountedAfterPaint ? computeStreak() : 0), [tick, mountedAfterPaint]);
  const navPaths = ["/", "/subjects", "/mocks", "/stats", "/goals"];
  const isNested = !navPaths.includes(location.pathname);
  const [visitedTabs, setVisitedTabs] = useState(() => ({
    [navPaths.includes(location.pathname) ? location.pathname : "/"]: true,
  }));

  useEffect(() => {
    if (navPaths.includes(location.pathname)) {
      setVisitedTabs((prev) => (prev[location.pathname] ? prev : { ...prev, [location.pathname]: true }));
    }
     
  }, [location.pathname]);

  useEffect(() => {
    applyVibe(getVibe());
    const runStartupTasks = () => {
      setMountedAfterPaint(true);
      ensureDefaults();
      runDailyReset();
      try {
        const prevKey = previousDayKey(getTodayKey());
        const flag = "flowtime_eod_" + prevKey;
        if (localStorage.getItem(flag)) return;
        localStorage.setItem(flag, "1");
        const yTasks = getTasks().filter((t) => t.date === prevKey);
        if (yTasks.length === 0) return;
        const completed = yTasks.filter((t) => t.status === "completed").length;
        const allDone = completed === yTasks.length;
        const myName = getUserName() || "You";
        setTimeout(() => toast({
          title: allDone ? `🎉 Great job yesterday, ${myName}!` : `⚠️ ${myName}, yesterday's tasks pending`,
          description: allDone
            ? `You completed all ${completed} tasks yesterday. Keep that streak going today!`
            : `You left ${yTasks.length - completed} of ${yTasks.length} tasks incomplete yesterday. No excuses — let's catch up today!`,
        }), 1200);
      } catch {}
    };

    let idleId;
    let timerId;
    let prefetchTimer;
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(runStartupTasks, { timeout: 300 });
    } else {
      timerId = setTimeout(runStartupTasks, 80);
    }
    prefetchTimer = setTimeout(() => {
      if (typeof navigator !== "undefined" && !navigator.onLine) return;
      loadGoals().catch(() => {});
      loadSubjects().catch(() => {});
      loadMockCenter().catch(() => {});
      loadStats().catch(() => {});
      import("@/pages/Syllabus").catch(() => {});
    }, 900);
    return () => {
      if (idleId && typeof window !== "undefined" && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId) clearTimeout(timerId);
      if (prefetchTimer) clearTimeout(prefetchTimer);
    };
     
  }, []);

  const { user, userName, userPhoto, isAuthenticated, isLoadingAuth, logout: _logout } = useAuth();
  const [photoState, setPhotoState] = useState(() => {
    const p = getStoredProfile();
    const storedP = p.photo_base64 || p.avatar_url;
    const rawP = storedP || user?.photoURL || userPhoto || (typeof localStorage !== "undefined" ? localStorage.getItem("ssc_profile_photo") : "") || "";
    return rawP.includes("default-profile-avatar.svg") ? "" : rawP;
  });

  const [nameState, setNameState] = useState(() => {
    const p = getStoredProfile();
    const customLocal = p.display_name && p.display_name !== "Aspirant" ? p.display_name : "";
    return customLocal || (user?.name && user.name !== "Aspirant" ? user.name : "") || (userName && userName !== "Aspirant" ? userName : "") || getUserName() || "Aspirant";
  });

  useEffect(() => {
    const p = getStoredProfile();
    const customLocal = p.display_name && p.display_name !== "Aspirant" ? p.display_name : "";
    const effective = customLocal || (user?.name && user.name !== "Aspirant" ? user.name : "") || (userName && userName !== "Aspirant" ? userName : "") || getUserName() || "Aspirant";
    setNameState(effective);

    const handleNameUpdate = (e) => {
      const key = e?.detail?.key || e?.key;
      if (e?.type === "ssc-storage" && key && !String(key).includes("user_name") && !String(key).includes("profile")) {
        return;
      }
      const pLatest = getStoredProfile();
      const customLatest = pLatest.display_name && pLatest.display_name !== "Aspirant" ? pLatest.display_name : "";
      const lsName = typeof localStorage !== "undefined" ? localStorage.getItem("ssc_user_name") : "";
      const customLs = lsName && lsName !== "Aspirant" ? lsName : "";
      const eventName = e?.detail?.name || e?.detail?.display_name || "";
      const newN =
        (eventName && eventName !== "Aspirant" ? eventName : "") ||
        customLatest ||
        customLs ||
        (user?.name && user.name !== "Aspirant" ? user.name : "") ||
        (userName && userName !== "Aspirant" ? userName : "") ||
        eventName ||
        getUserName() ||
        "Aspirant";
      if (newN) setNameState(newN);
    };

    window.addEventListener("ssc-username-updated", handleNameUpdate);
    window.addEventListener("apex-profile-updated", handleNameUpdate);
    window.addEventListener("ssc-storage", handleNameUpdate);
    return () => {
      window.removeEventListener("ssc-username-updated", handleNameUpdate);
      window.removeEventListener("apex-profile-updated", handleNameUpdate);
      window.removeEventListener("ssc-storage", handleNameUpdate);
    };
  }, [user?.name, userName]);

  useEffect(() => {
    const p = getStoredProfile();
    const storedP = p.photo_base64 || p.avatar_url;
    const rawP = storedP || user?.photoURL || userPhoto || (typeof localStorage !== "undefined" ? localStorage.getItem("ssc_profile_photo") : "") || "";
    const currentP = rawP.includes("default-profile-avatar.svg") ? "" : rawP;
    setPhotoState(currentP);

    const handlePhotoUpdate = (e) => {
      const key = e?.detail?.key || e?.key;
      if (e?.type === "ssc-storage" && key && !String(key).includes("photo") && !String(key).includes("profile")) {
        return;
      }
      const pLatest = getStoredProfile();
      const storedLatest = pLatest.photo_base64 || pLatest.avatar_url;
      const explicitPhoto = e?.detail?.photo !== undefined ? e.detail.photo : (e?.detail?.photoURL !== undefined ? e.detail.photoURL : undefined);
      const raw =
        explicitPhoto !== undefined
          ? explicitPhoto
          : (storedLatest || (typeof localStorage !== "undefined" ? localStorage.getItem("ssc_profile_photo") : "") || user?.photoURL || userPhoto || "");
      const clean = raw && !raw.includes("default-profile-avatar.svg") ? raw : "";
      setPhotoState(clean);
    };

    window.addEventListener("ssc-photo-updated", handlePhotoUpdate);
    window.addEventListener("apex-profile-updated", handlePhotoUpdate);
    window.addEventListener("ssc-storage", handlePhotoUpdate);
    return () => {
      window.removeEventListener("ssc-photo-updated", handlePhotoUpdate);
      window.removeEventListener("apex-profile-updated", handlePhotoUpdate);
      window.removeEventListener("ssc-storage", handlePhotoUpdate);
    };
  }, [user?.photoURL, userPhoto]);

  const currentUserName =
    (nameState && nameState !== "Aspirant" ? nameState : "") ||
    (user?.name && user.name !== "Aspirant" ? user.name : "") ||
    (userName && userName !== "Aspirant" ? userName : "") ||
    nameState ||
    "Aspirant";
  const currentUserPhoto =
    photoState ||
    (user?.photoURL && !user.photoURL.includes("default-profile-avatar.svg") ? user.photoURL : "") ||
    (userPhoto && !userPhoto.includes("default-profile-avatar.svg") ? userPhoto : "") ||
    "";
  const [avatarImgError, setAvatarImgError] = useState(false);
  useEffect(() => {
    setAvatarImgError(false);
  }, [currentUserPhoto]);

  // Restore last route on mount (prevents going to home after app switch)
  useEffect(() => {
    if (!isAuthenticated) return;
    try {
      const saved = sessionStorage.getItem("ssc_route");
      const isValidSavedRoute =
        saved &&
        (navPaths.includes(saved) || saved.startsWith("/syllabus/"));
      if (isValidSavedRoute && saved !== "/" && saved !== location.pathname) {
        navigate(saved, { replace: true });
      }
    } catch {}
     
  }, [isAuthenticated]);

  // Persist current route for restoration
  useEffect(() => {
    try { sessionStorage.setItem("ssc_route", location.pathname); } catch {}
  }, [location.pathname]);

  const [authLoaderTimedOut, setAuthLoaderTimedOut] = useState(false);
  useEffect(() => {
    if (!isLoadingAuth) {
      setAuthLoaderTimedOut(false);
      return;
    }
    const fallbackTimer = setTimeout(() => setAuthLoaderTimedOut(true), 2000);
    return () => clearTimeout(fallbackTimer);
  }, [isLoadingAuth]);

  if (isLoadingAuth && !authLoaderTimedOut) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Suspense fallback={null}>
        <UserNameModal />
      </Suspense>
    );
  }

  return (
    <TimerProvider>
      <div className="min-h-screen relative z-10">
        {mountedAfterPaint && (
          <Suspense fallback={null}>
            <ThemeMascot />
          </Suspense>
        )}
        {/* Desktop sidebar */}
        <aside className="hidden md:flex fixed inset-y-0 left-0 w-60 flex-col border-r border-border bg-card/95 px-4 py-6 z-30">
          <div className="flex items-center gap-2.5 px-2 mb-10">
            <div className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/20">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <div className="flex flex-col items-center gap-0">
              <span className="text-primary text-sm font-bold leading-none">Apex Surge</span>
              <span className="text-[9px] text-muted-foreground font-medium leading-none mt-0.5">(by Saju)</span>
            </div>
          </div>
          <div className="mb-4 min-h-[36px]">
            {mountedAfterPaint && (
              <Suspense fallback={null}>
                <GlobalSearch />
              </Suspense>
            )}
          </div>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={(e) => {
                    e.preventDefault();
                    if (location.pathname !== item.to) {
                      window.scrollTo(0, 0);
                      setVisitedTabs((prev) => (prev[item.to] ? prev : { ...prev, [item.to]: true }));
                      navigate(item.to);
                    }
                  }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors active:scale-[0.98] ${
                  active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"}`
                  }>
                  
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>);

            })}
          </nav>
          <div className="mt-auto space-y-2 pt-4 border-t border-border">
            <PWAInstallButton variant="sidebar" />
            {/* User Account & Profile Menu Trigger */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowProfile(true)}
                className="flex-1 min-w-0 p-2.5 rounded-xl bg-accent/40 border border-border/80 flex items-center gap-2.5 hover:bg-accent/70 transition-colors text-left cursor-pointer"
                title="Open Profile & Settings"
              >
                {currentUserPhoto && !avatarImgError ? (
                  <img src={currentUserPhoto} alt={currentUserName} onError={() => setAvatarImgError(true)} className="w-8 h-8 rounded-full border border-border object-cover shrink-0" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0 border border-primary/20">
                    {currentUserName ? currentUserName.charAt(0).toUpperCase() : <UserIcon className="w-4 h-4" />}
                  </div>
                )}
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs font-semibold text-foreground truncate">{currentUserName || "Aspirant"}</span>
                  <span className="text-[10px] text-muted-foreground truncate">{user?.isGuest ? "Local Account" : user?.email || "Profile & Settings"}</span>
                </div>
              </button>
            </div>
          </div>
        </aside>



        {/* Mobile top bar — non-dashboard main pages */}
        {!isNested && location.pathname !== '/' && (
          <header className="md:hidden flex items-center justify-between px-4 min-h-[3.25rem] border-b border-border bg-card sticky top-0 z-20" style={{ paddingTop: "env(safe-area-inset-top)" }}>
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setShowProfile(true)}
                title="Profile & Settings"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:opacity-80 transition-opacity shrink-0 focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer touch-manipulation"
              >
                {currentUserPhoto && !avatarImgError ? (
                  <img src={currentUserPhoto} alt={currentUserName} onError={() => setAvatarImgError(true)} className="w-8 h-8 rounded-full object-cover border border-border" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center border border-primary/20">
                    {currentUserName ? currentUserName.charAt(0).toUpperCase() : <UserIcon className="w-3.5 h-3.5" />}
                  </div>
                )}
              </button>
              <span className="font-bold text-sm text-foreground tracking-tight truncate">
                {location.pathname === "/subjects" ? "Subjects" :
                 location.pathname === "/mocks" ? "Quiz/Mock" :
                 location.pathname === "/stats" ? "Statistics" :
                 location.pathname === "/goals" ? "Goals" : "Apex Surge (by Saju)"}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <PWAInstallButton variant="header" />
              <div className="flex items-center gap-1 px-1.5 py-1" title="Study Streak">
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                <span className="text-xs font-bold tabular-nums text-foreground">{streak}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  toast({ title: "Refreshing app...", description: "Reloading application to clear any lag." });
                  setTimeout(() => {
                    window.location.reload();
                  }, 250);
                }}
                title="Refresh App & Clear Lag"
                className="min-w-[38px] min-h-[38px] rounded-full bg-muted/55 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center border border-border/80 cursor-pointer touch-manipulation"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </header>
        )}

        {/* Mobile top bar — Dashboard only */}
        {!isNested && location.pathname === '/' && (
          <header className="md:hidden flex items-center justify-between px-3.5 min-h-[3.25rem] border-b border-border bg-card sticky top-0 z-20" style={{ paddingTop: "env(safe-area-inset-top)" }}>
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setShowProfile(true)}
                title="Profile & Settings"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:opacity-80 transition-opacity shrink-0 focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer touch-manipulation"
              >
                {currentUserPhoto && !avatarImgError ? (
                  <img src={currentUserPhoto} alt={currentUserName} onError={() => setAvatarImgError(true)} className="w-8 h-8 rounded-full object-cover border border-border" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center border border-primary/20">
                    {currentUserName ? currentUserName.charAt(0).toUpperCase() : <UserIcon className="w-4 h-4" />}
                  </div>
                )}
              </button>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-foreground truncate max-w-[140px] leading-tight">
                  {currentUserName || "Aspirant"}
                </span>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground leading-tight">
                  <span className="font-medium text-foreground/80">{new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                  <span>({new Date().toLocaleDateString("en-US", { weekday: "short" })})</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <PWAInstallButton variant="header" />
              <div className="flex items-center gap-1 px-1.5 py-1" title="Study Streak">
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                <span className="text-xs font-bold tabular-nums text-foreground">{streak}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  toast({ title: "Refreshing app...", description: "Reloading application to clear any lag." });
                  setTimeout(() => {
                    window.location.reload();
                  }, 250);
                }}
                title="Refresh App & Clear Lag"
                className="min-w-[38px] min-h-[38px] rounded-full bg-muted/55 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center border border-border/80 cursor-pointer touch-manipulation"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </header>
        )}

        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border bg-card/95 backdrop-blur-sm pb-[env(safe-area-inset-bottom)] safe-area">
          <div className="flex items-center justify-around h-16 px-1 gap-0.5">
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={(e) => {
                    e.preventDefault();
                    if (location.pathname !== item.to) {
                      window.scrollTo(0, 0);
                      setVisitedTabs((prev) => (prev[item.to] ? prev : { ...prev, [item.to]: true }));
                      navigate(item.to);
                    }
                  }}
                  className={`flex flex-1 flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors touch-manipulation active:scale-95 ${
                    active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <main className="md:pl-60 pb-24 md:pb-0 min-h-screen">
          <ErrorBoundary>
            {navItems.map((item) => {
              if (!visitedTabs[item.to]) return null;
              const isActive = !isNested && location.pathname === item.to;
              return (
                <div
                  key={item.to}
                  style={{ display: isActive ? "block" : "none" }}
                  hidden={!isActive}
                >
                  <MemoizedTabPane Component={item.Component} />
                </div>
              );
            })}
            {isNested && <Outlet />}
          </ErrorBoundary>
        </main>

        {/* Settings & Profile Modals */}
        {showSettings && (
          <Suspense fallback={null}>
            <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />
          </Suspense>
        )}
        {showProfile && (
          <Suspense fallback={null}>
            <ProfileModal
              open={showProfile}
              onClose={() => setShowProfile(false)}
              onOpenSettings={() => {
                setShowProfile(false);
                setShowSettings(true);
              }}
            />
          </Suspense>
        )}

        {/* Full-screen Strict Study Mode overlay & background services */}
        {mountedAfterPaint && (
          <>
            <ErrorBoundary fallback={null}>
              <Suspense fallback={null}>
                <StrictStudyMode />
              </Suspense>
            </ErrorBoundary>
            <ReminderService />
            <ErrorBoundary fallback={null}>
              <Suspense fallback={null}>
                <BackgroundUploadProgress />
              </Suspense>
            </ErrorBoundary>
            <OfflineIndicator />
          </>
        )}
        {/* Eye Comfort warm tint & Brightness Reducer veil (always keeps text crisp & readable) */}
        {displayMode === "eye-comfort" && (
          <div
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none z-[9998] transition-opacity duration-200"
            style={{ backgroundColor: "rgba(255, 194, 102, 0.065)" }}
          />
        )}
        {brightness < 100 && (
          <div
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none z-[9999] bg-black transition-opacity duration-150"
            style={{ opacity: Math.min(0.5, Math.max(0, (100 - brightness) / 100)) }}
          />
        )}
      </div>
    </TimerProvider>);
}
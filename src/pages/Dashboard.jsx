import { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, ChevronRight, ShieldAlert, Target, X, Timer } from "lucide-react";
import {
  getSubjects,
  getLocalDateKey,
  formatStudyDuration,
  getUnifiedDayFocusSummary,
  getColor,
  getSyllabus,
  coverageFor,
  getDailyQuote,
  loadCustomSyllabusFromStorage,
} from "@/lib/studyUtils";
import { ensureDefaults, getSyllabusProgress, getTodayTasks, getDayActivity, getUnifiedMockLogs } from "@/lib/storage";
import { PullToRefresh } from "@/components/PullToRefresh";
import { useTimer, useTimerSeconds } from "@/lib/TimerContext";

const DayLogDialog = lazyWithRetry(() => import("@/components/DayLogDialog").then((m) => ({ default: m.DayLogDialog })));
const MockLogModal = lazyWithRetry(() => import("@/components/MockLogList").then((m) => ({ default: m.MockLogModal })));

function computeDashboardActivitySnapshot(todayKey) {
  try {
    const p = getSyllabusProgress("cgl") || {};
    const rawTasks = getTodayTasks();
    const todayTasks = Array.isArray(rawTasks) ? rawTasks : [];
    const activity = getDayActivity(todayKey) || { study: [], revised: [], mocked: [] };
    const sCount = Array.isArray(activity?.study)
      ? activity.study.length
      : todayTasks.filter((t) => t && t.status === "completed" && t.type === "study").length;
    const rCount = Array.isArray(activity?.revised) ? activity.revised.length : 0;
    const qCount = Array.isArray(activity?.mocked) ? activity.mocked.length : 0;
    const rawMocks = getUnifiedMockLogs();
    const unifiedMocks = Array.isArray(rawMocks) ? rawMocks : [];

    return {
      completedTasks: sCount + rCount + qCount,
      sCount,
      rCount,
      qCount,
      fullMocksToday: unifiedMocks.filter((m) => m && getLocalDateKey(m.dateKey || m.date || m.created_at) === todayKey).length,
      fullMocksTotal: unifiedMocks.length,
      progress: p,
    };
  } catch (err) {
    console.error("Error computing dashboard activity snapshot:", err);
    return {
      completedTasks: 0,
      sCount: 0,
      rCount: 0,
      qCount: 0,
      fullMocksToday: 0,
      fullMocksTotal: 0,
      progress: {},
    };
  }
}

export default function Dashboard() {
  const location = useLocation();
  const [tick, setTick] = useState(0);
  const { activeTask = null, distractions: sessionDistractions = 0 } = useTimer() || {};
  const activeTimerElapsed = useTimerSeconds();
  const [logTab, setLogTab] = useState(null);
  const [alertDismissed, setAlertDismissed] = useState(false);

  const todayKey = getLocalDateKey();

  const refresh = useCallback(() => {
    setTick((t) => t + 1);
  }, []);

  const activeTimer = useMemo(
    () => (activeTask && activeTimerElapsed > 0 ? { elapsedSeconds: activeTimerElapsed, activeTask } : null),
    [activeTask, activeTimerElapsed]
  );

  // Single Source of Truth: exact same canonical aggregator as Stats.jsx (This Week + Day Breakdown)
  const todayFocusSummary = useMemo(() => {
    try {
      const res = getUnifiedDayFocusSummary(todayKey, { activeTimer });
      return res && typeof res === "object"
        ? {
            totalSeconds: Number(res.totalSeconds) || 0,
            sessionCount: Number(res.sessionCount) || 0,
            subjectSeconds: res.subjectSeconds && typeof res.subjectSeconds === "object" ? res.subjectSeconds : {},
          }
        : { totalSeconds: 0, sessionCount: 0, subjectSeconds: {} };
    } catch {
      return { totalSeconds: 0, sessionCount: 0, subjectSeconds: {} };
    }
  }, [todayKey, tick, activeTimer]);

  const activitySnap = useMemo(
    () => computeDashboardActivitySnapshot(todayKey),
    [todayKey, tick]
  );

  const progress = activitySnap?.progress || {};

  useEffect(() => {
    ensureDefaults();
    loadCustomSyllabusFromStorage().then(refresh).catch(() => {});

    let debounceTimer;
    const handleStorage = (e) => {
      const key = e?.detail?.key;
      if (
        key === "ssc_route" ||
        key === "ssc_last_route" ||
        key === "apex_surge_last_updated"
      ) {
        return;
      }
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(refresh, 25);
    };

    const handleImmediateRefresh = () => {
      refresh();
    };

    const handleCloudRestore = () => {
      refresh();
      loadCustomSyllabusFromStorage().then(refresh).catch(refresh);
    };

    if (typeof window !== "undefined") {
      window.__HYDRATE_ALL_APP_STATE__ = () => {
        refresh();
        loadCustomSyllabusFromStorage().then(refresh).catch(refresh);
      };
    }

    const handleWakeRefresh = () => {
      if (typeof document === "undefined" || document.visibilityState !== "hidden") {
        refresh();
      }
    };

    // Safety-net post-boot refresh after IndexedDB memory cache finishes hydrating
    const bootTimer1 = setTimeout(refresh, 350);
    const bootTimer2 = setTimeout(refresh, 900);

    window.addEventListener("apex-study-time-updated", handleImmediateRefresh);
    window.addEventListener("apex-storage-hydrated", handleCloudRestore);
    window.addEventListener("ssc-storage", handleStorage);
    window.addEventListener("ssc-exam-changed", handleImmediateRefresh);
    window.addEventListener("storage", handleCloudRestore);
    window.addEventListener("cloud-sync-complete", handleCloudRestore);
    window.addEventListener("apex-surge-restore-completed", handleCloudRestore);
    window.addEventListener("quiz-completed", handleImmediateRefresh);
    window.addEventListener("quiz-paused", handleImmediateRefresh);
    window.addEventListener("focus-session-saved", handleImmediateRefresh);
    window.addEventListener("focus", handleWakeRefresh);
    document.addEventListener("visibilitychange", handleWakeRefresh);
    return () => {
      clearTimeout(debounceTimer);
      clearTimeout(bootTimer1);
      clearTimeout(bootTimer2);
      window.removeEventListener("apex-study-time-updated", handleImmediateRefresh);
      window.removeEventListener("apex-storage-hydrated", handleCloudRestore);
      window.removeEventListener("ssc-storage", handleStorage);
      window.removeEventListener("ssc-exam-changed", handleImmediateRefresh);
      window.removeEventListener("storage", handleCloudRestore);
      window.removeEventListener("cloud-sync-complete", handleCloudRestore);
      window.removeEventListener("apex-surge-restore-completed", handleCloudRestore);
      window.removeEventListener("quiz-completed", handleImmediateRefresh);
      window.removeEventListener("quiz-paused", handleImmediateRefresh);
      window.removeEventListener("focus-session-saved", handleImmediateRefresh);
      window.removeEventListener("focus", handleWakeRefresh);
      document.removeEventListener("visibilitychange", handleWakeRefresh);
    };
  }, [refresh]);

  // Recompute immediately whenever user navigates back to Dashboard (kept mounted by AppLayout)
  useEffect(() => {
    if (location.pathname === "/") {
      refresh();
    }
  }, [location.pathname, refresh]);

  const cards = [
    {
      key: "focus",
      label: "Focus",
      value: formatStudyDuration(todayFocusSummary?.totalSeconds || 0),
      sub: (todayFocusSummary?.sessionCount || 0) > 0
        ? `${todayFocusSummary.sessionCount} session${todayFocusSummary.sessionCount > 1 ? "s" : ""}`
        : "\u00A0",
      icon: Timer,
      color: "text-amber-500",
    },
    {
      key: "tasks",
      label: "Tasks",
      value: activitySnap?.completedTasks ?? 0,
      sub: `${activitySnap?.sCount ?? 0}S · ${activitySnap?.rCount ?? 0}R · ${activitySnap?.qCount ?? 0}Q`,
      icon: CheckCircle2,
      color: "text-emerald-500",
    },
    {
      key: "fullmock",
      label: "Full Mock",
      value: activitySnap?.fullMocksTotal ?? 0,
      sub: (activitySnap?.fullMocksToday || 0) > 0 ? `${activitySnap.fullMocksToday} today` : "\u00A0",
      icon: Target,
      color: "text-primary",
    },
  ];

  const subjectCards = useMemo(() => {
    try {
      const subSecMap = todayFocusSummary?.subjectSeconds || {};
      const subjectsList = getSubjects();
      return (Array.isArray(subjectsList) ? subjectsList : [])
        .filter((sub) => Boolean(sub?.id))
        .map((sub) => {
          const c = getColor(sub?.color) || { dot: "bg-primary", solid: "bg-primary" };
          const cov = coverageFor(sub.id, progress || {}, "cgl") || {
            pct: 0,
            covered: 0,
            total: 0,
            revised: 0,
            mocked: 0,
          };
          const syl = getSyllabus(sub.id);
          const hasSyllabus = Array.isArray(syl) && syl.length > 0;
          const todaySec = Number(subSecMap?.[sub.id]) || 0;
          return { sub, c, cov, hasSyllabus, todaySec };
        });
    } catch {
      return [];
    }
  }, [progress, todayFocusSummary]);

  const dailyQuote = useMemo(() => {
    try {
      return getDailyQuote() || "Consistency beats intensity every single day.";
    } catch {
      return "Consistency beats intensity every single day.";
    }
  }, []);

  return (
    <PullToRefresh onRefresh={refresh}>
    <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Daily motivation quote */}
      <div className="rounded-2xl border border-[#d4c8fb] dark:border-violet-500/35 bg-gradient-to-b from-[#e4dbff] via-[#efeaff] to-[#f8f6ff] dark:from-violet-950/85 dark:via-purple-950/60 dark:to-card px-4 py-3 shadow-[0_1px_2px_rgba(99,102,241,0.06)]">
        <p className="text-[13.5px] sm:text-sm font-semibold text-[#111827] dark:text-foreground leading-snug">“{dailyQuote}”</p>
      </div>

      {/* Summary cards — tappable */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {cards.map((c) => (
          <button
            key={c.key}
            onClick={() => setLogTab(c.key)}
            className="text-left rounded-xl border border-border/80 bg-card px-2.5 py-2 sm:px-3.5 sm:py-2.5 hover:border-primary/35 hover:bg-card/80 active:scale-[0.985] transition-all duration-150 flex flex-col justify-between cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          >
            <div className="flex items-center gap-1 mb-1 min-w-0">
              <c.icon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${c.color} shrink-0`} />
              <span className="text-[10.5px] sm:text-[11px] font-semibold text-muted-foreground tracking-tight leading-none whitespace-nowrap">{c.label}</span>
            </div>
            <div className="text-[15px] sm:text-lg font-bold tracking-tight tabular-nums leading-tight text-foreground">{c.value}</div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground tabular-nums leading-tight mt-0.5 truncate">{c.sub}</span>
          </button>
        ))}
      </div>

      {/* Subject progress */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Subject Progress
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
          {subjectCards.map(({ sub, c, cov, hasSyllabus, todaySec }) => {
            const inner = (
              <>
                <div className="flex items-center gap-2.5 mb-3">
                  <span className={`w-2 h-2 rounded-full ${c.dot} shrink-0`} />
                  <span className="text-sm font-semibold text-foreground flex-1 truncate">{sub.name}</span>
                  {todaySec > 0 && (
                    <span className="text-[11px] font-semibold tabular-nums text-amber-600 dark:text-amber-400 shrink-0">
                      +{formatStudyDuration(todaySec)}
                    </span>
                  )}
                  <span className="text-sm font-bold tabular-nums text-foreground shrink-0">{cov.pct}%</span>
                  {hasSyllabus && (
                    <ChevronRight className="w-4 h-4 text-muted-foreground/70 group-hover:text-foreground group-hover:translate-x-0.5 transition-all duration-150 shrink-0" />
                  )}
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className={`h-full ${c.solid} rounded-full transition-all duration-300`} style={{ width: `${cov.pct}%` }} />
                </div>
                <p className="text-[11px] text-muted-foreground mt-2 tabular-nums">
                  {cov.covered}/{cov.total} done · {cov.revised} revised · {cov.mocked} quizzed
                </p>
              </>
            );

            if (hasSyllabus) {
              return (
                <Link
                  key={sub.id}
                  to={`/syllabus/${sub.id}`}
                  className="group block rounded-2xl border border-border/80 bg-card p-3.5 sm:p-4 hover:border-primary/35 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  {inner}
                </Link>
              );
            }
            return (
              <div
                key={sub.id}
                className="group block rounded-2xl border border-border/80 bg-card p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
              >
                {inner}
              </div>
            );
          })}
        </div>
      </section>

      {/* Distraction alert */}
      {activeTask && (Number(sessionDistractions) || 0) > 0 && !alertDismissed && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 transition-opacity duration-150">
          <ShieldAlert className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <p className="text-sm text-amber-700 dark:text-amber-400 flex-1">
            <span className="font-semibold">{sessionDistractions}</span> distraction{sessionDistractions > 1 ? "s" : ""} this session. Stay focused!
          </p>
          <button onClick={() => setAlertDismissed(true)} className="p-1 rounded-lg hover:bg-amber-500/20 flex-shrink-0"><X className="w-4 h-4 text-amber-500" /></button>
        </div>
      )}

      {logTab && logTab !== "fullmock" && (
        <Suspense fallback={null}>
          <DayLogDialog dayKey={todayKey} initialTab={logTab} includeStatsArchived={true} onClose={() => setLogTab(null)} />
        </Suspense>
      )}
      {logTab === "fullmock" && (
        <Suspense fallback={null}>
          <MockLogModal onClose={() => setLogTab(null)} />
        </Suspense>
      )}
    </div>
    </PullToRefresh>
  );
}
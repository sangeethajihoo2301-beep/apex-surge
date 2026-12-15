import { useState, useEffect, useMemo, useCallback, Component } from "react";
import { useLocation } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend, LabelList } from "recharts";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SubjectBadge } from "@/components/SubjectBadge";
import { PullToRefresh } from "@/components/PullToRefresh";
import {
  getColor,
  getLocalDateKey,
  previousDayKey,
  formatStudyDuration,
  getUnifiedDayFocusSummary,
  getUnifiedStudyRecords,
  getStatsSubjects,
  getStudySecondsByDate,
  matchSessionSubject,
} from "@/lib/studyUtils";
import { ensureDefaults, runDailyReset, get3HrFocusDays } from "@/lib/storage";
import { useTimer, useTimerSeconds } from "@/lib/TimerContext";
import { DayStreakCard } from "@/components/DayStreakCard";
import { DayDetailContent } from "@/components/DayLogDialog";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function barSecLabel(sec) {
  const s = Math.round(Number(sec) || 0);
  if (s <= 0) return "";
  return formatStudyDuration(s);
}

function nextDayKeyClamped(dateKey, maxKey) {
  if (!dateKey || dateKey >= maxKey) return maxKey;
  const d = new Date(dateKey + "T12:00:00");
  if (isNaN(d.getTime())) return maxKey;
  d.setDate(d.getDate() + 1);
  const next = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return next > maxKey ? maxKey : next;
}

function intensityClass(seconds) {
  if (!seconds || seconds <= 0) return "bg-muted/30 text-muted-foreground";
  const h = seconds / 3600;
  // 0 to 1 hour: same neutral style as other days with no color highlight
  if (h < 1) return "bg-muted/30 text-muted-foreground";
  if (h < 3) return "bg-primary/25 text-foreground font-medium";
  return "bg-primary text-primary-foreground font-bold ring-1 ring-primary/50 shadow-sm";
}

class StatsErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    console.error("Stats page rendering error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-2xl mx-auto px-4 py-12 text-center space-y-4">
          <div className="p-6 rounded-2xl border border-border bg-card">
            <h2 className="text-lg font-semibold text-foreground mb-1">No statistics available yet</h2>
            <p className="text-sm text-muted-foreground mb-4">An issue occurred while calculating analytics. Start logging study sessions to see your progress!</p>
            <button
              onClick={() => this.setState({ hasError: false })}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              Reload Analytics
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function Stats() {
  const location = useLocation();
  const [viewDate, setViewDate] = useState(new Date());
  const [dayKey, setDayKey] = useState(() => getLocalDateKey());
  const [streakDay, setStreakDay] = useState(() => getLocalDateKey());
  const [weekOffset, setWeekOffset] = useState(0);
  const [tick, setTick] = useState(0);
  const { activeTask = null } = useTimer() || {};
  const activeTimerElapsed = useTimerSeconds();

  const todayKey = getLocalDateKey();

  const activeTimer = useMemo(
    () => (activeTask && activeTimerElapsed > 0 ? { elapsedSeconds: activeTimerElapsed, activeTask } : null),
    [activeTask, activeTimerElapsed]
  );

  const refresh = useCallback(() => {
    setTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (location.pathname === "/stats") {
      refresh();
    }
  }, [location.pathname, refresh]);

  useEffect(() => {
    try {
      ensureDefaults();
      runDailyReset();
    } catch {}
  }, []);

  useEffect(() => {
    let debounceTimer;
    const handleStorage = (e) => {
      const k = e?.detail?.key;
      if (
        k === "apex_surge_last_updated" ||
        k === "ssc_route" ||
        k === "ssc_last_route"
      ) {
        return;
      }
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(refresh, 60);
    };
    const handleWakeRefresh = () => {
      if (typeof document === "undefined" || document.visibilityState !== "hidden") {
        refresh();
      }
    };
    window.addEventListener("apex-study-time-updated", refresh);
    window.addEventListener("ssc-storage", handleStorage);
    window.addEventListener("storage", refresh);
    window.addEventListener("ssc-exam-changed", handleStorage);
    window.addEventListener("cloud-sync-complete", refresh);
    window.addEventListener("apex-storage-hydrated", refresh);
    window.addEventListener("apex-surge-restore-completed", refresh);
    window.addEventListener("quiz-completed", refresh);
    window.addEventListener("quiz-paused", refresh);
    window.addEventListener("focus-session-saved", refresh);
    window.addEventListener("focus", handleWakeRefresh);
    document.addEventListener("visibilitychange", handleWakeRefresh);
    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener("apex-study-time-updated", refresh);
      window.removeEventListener("ssc-storage", handleStorage);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("ssc-exam-changed", handleStorage);
      window.removeEventListener("cloud-sync-complete", refresh);
      window.removeEventListener("apex-storage-hydrated", refresh);
      window.removeEventListener("apex-surge-restore-completed", refresh);
      window.removeEventListener("quiz-completed", refresh);
      window.removeEventListener("quiz-paused", refresh);
      window.removeEventListener("focus-session-saved", refresh);
      window.removeEventListener("focus", handleWakeRefresh);
      document.removeEventListener("visibilitychange", handleWakeRefresh);
    };
  }, [refresh]);

  const allSessions = useMemo(() => {
    try {
      const res = getUnifiedStudyRecords({ activeTimer });
      return Array.isArray(res) ? res : [];
    } catch {
      return [];
    }
  }, [tick, activeTimer]);

  const allSubjects = useMemo(() => {
    try {
      const res = getStatsSubjects(allSessions);
      return Array.isArray(res) ? res : [];
    } catch {
      return [];
    }
  }, [allSessions, tick]);

  const productiveDays = useMemo(() => {
    try {
      return get3HrFocusDays() || [];
    } catch {
      return [];
    }
  }, [allSessions, tick]);

  const secondsByDate = useMemo(() => {
    try {
      const res = getStudySecondsByDate({ activeTimer });
      return res instanceof Map ? res : new Map();
    } catch {
      return new Map();
    }
  }, [tick, activeTimer]);

  const { weekData, weekRangeLabel, isCurrentWeek } = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const distanceToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + distanceToMon + weekOffset * 7);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const monMonth = monday.toLocaleDateString("en-US", { month: "short" });
    const sunMonth = sunday.toLocaleDateString("en-US", { month: "short" });
    const monDay = monday.getDate();
    const sunDay = sunday.getDate();

    let rangeStr = "";
    if (monMonth === sunMonth) {
      rangeStr = `${monMonth} ${monDay} - ${sunDay}`;
    } else {
      rangeStr = `${monMonth} ${monDay} - ${sunMonth} ${sunDay}`;
    }

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const labels = ["M", "T", "W", "T", "F", "S", "S"];
    const list = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateStr = getLocalDateKey(d);
      const sec = secondsByDate.get(dateStr) || 0;

      list.push({
        day: labels[i],
        label: days[i],
        key: dateStr,
        hours: Number((sec / 3600).toFixed(3)),
        seconds: sec,
      });
    }
    return { weekData: list, weekRangeLabel: rangeStr, isCurrentWeek: weekOffset === 0 };
  }, [weekOffset, secondsByDate]);

  const year = viewDate?.getFullYear?.() ?? new Date().getFullYear();
  const month = viewDate?.getMonth?.() ?? new Date().getMonth();
  const firstDay = new Date(year, month, 1);
  const startWeekday = !isNaN(firstDay.getTime()) ? firstDay.getDay() : 0;
  const daysInMonth = !isNaN(firstDay.getTime()) ? new Date(year, month + 1, 0).getDate() : 30;
  const monthName = (!isNaN(firstDay.getTime()) && viewDate?.toLocaleDateString)
    ? viewDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "";

  const cells = useMemo(() => {
    const list = [];
    for (let i = 0; i < startWeekday; i++) list.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const sec = secondsByDate.get(dateStr) || 0;
      list.push({ day: d, dateStr, seconds: sec });
    }
    return list;
  }, [secondsByDate, year, month, startWeekday, daysInMonth]);

  const isCoreSubject = (s) => !s.custom || s.id === "full_mock" || String(s.fullName || s.name || "").toLowerCase().includes("full mock");

  const subjectStats = useMemo(() => {
    const times = {};
    for (const s of allSessions || []) {
      if (!s) continue;
      const matched = matchSessionSubject(s, allSubjects || []);
      if (matched?.id) {
        times[matched.id] = (times[matched.id] || 0) + (Number(s?.duration_seconds) || 0);
      }
    }

    // Always include core subjects (Reasoning, GS, Maths, English, Full Mock) and any custom subjects with > 0 seconds
    return (allSubjects || [])
      .filter((sub) => Boolean(sub?.id))
      .map((sub) => ({
        id: sub.id,
        name: sub?.short || sub?.name || "Subject",
        fullName: sub?.name || sub?.short || "Subject",
        color: sub?.color || "violet",
        seconds: times[sub.id] || 0,
        custom: Boolean(sub?.custom),
      }))
      .filter((s) => isCoreSubject(s) || s.seconds > 0)
      .sort((a, b) => b.seconds - a.seconds); // Sort by most tracked time
  }, [allSessions, allSubjects]);

  const maxSubjectSeconds = useMemo(() => {
    const max = Math.max(0, ...subjectStats.map((s) => s?.seconds || 0));
    return max > 0 ? max : 1;
  }, [subjectStats]);

  // Exact same canonical function + arguments as Dashboard.jsx FOCUS card
  const daySummary = useMemo(() => {
    try {
      return (
        getUnifiedDayFocusSummary(dayKey, {
          activeTimer: dayKey === todayKey ? activeTimer : null,
        }) || { totalSeconds: 0, sessionCount: 0, subjectSeconds: {}, bySubject: [], sessions: [] }
      );
    } catch {
      return { totalSeconds: 0, sessionCount: 0, subjectSeconds: {}, bySubject: [], sessions: [] };
    }
  }, [dayKey, todayKey, tick, activeTimer]);

  const dayBySubject = daySummary.bySubject;
  const dayStudySeconds = daySummary.totalSeconds;
  const dayStudyMin = daySummary.totalMinutes;

  const notStudiedMin = Math.max(0, 960 - dayStudyMin);
  const pieData = [
    { name: "Focused", value: dayStudyMin, seconds: dayStudySeconds, color: "hsl(var(--primary))" },
    { name: "Not focused", value: notStudiedMin, seconds: notStudiedMin * 60, color: "hsl(var(--muted-foreground) / 0.35)" },
  ];

  const dayDateObj = new Date((dayKey || todayKey) + "T12:00:00");
  const dayLabel = !isNaN(dayDateObj.getTime())
    ? dayDateObj.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
    : dayKey || "Today";

  return (
    <PullToRefresh onRefresh={refresh}>
      <div className="max-w-2xl mx-auto px-4 py-4 md:py-6 space-y-4">

        {/* Weekly chart */}
        <div className="rounded-2xl border border-border bg-card p-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold flex items-center gap-1.5 flex-wrap">
              <span>{isCurrentWeek ? "This Week" : "Weekly Report"}</span>
              <span className="text-xs font-normal text-muted-foreground">({weekRangeLabel})</span>
            </h2>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setWeekOffset((prev) => prev - 1)}
                className="p-1.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                title="Previous Week"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setWeekOffset((prev) => Math.min(0, prev + 1))}
                disabled={isCurrentWeek}
                className="p-1.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none"
                title="Next Week"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekData} barSize={20} margin={{ top: 14, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} className="text-xs" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis domain={[0, 12]} ticks={[3, 6, 9, 12]} interval={0} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} width={28} tickFormatter={(v) => `${v}h`} />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted)/0.3)" }}
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  formatter={(value, _name, item) => [
                    formatStudyDuration(item?.payload?.seconds ?? Math.round((Number(value) || 0) * 3600)),
                    "Focus",
                  ]}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.label || ""}
                />
                <Bar dataKey="hours" fill="hsl(var(--primary) / 0.55)" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                  <LabelList dataKey="seconds" position="top" formatter={barSecLabel} style={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Day breakdown */}
        <div className="rounded-2xl border border-border bg-card p-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold">Day Breakdown</h2>
            <div className="flex items-center gap-1">
              <button onClick={() => setDayKey(previousDayKey(dayKey))} className="p-1.5 rounded-lg hover:bg-accent transition-colors"><ChevronLeft className="w-4 h-4" /></button>
              <span className="text-xs text-muted-foreground w-28 text-center">{dayLabel}</span>
              <button onClick={() => dayKey !== todayKey && setDayKey(nextDayKeyClamped(dayKey, todayKey))} disabled={dayKey === todayKey} className="p-1.5 rounded-lg hover:bg-accent transition-colors disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground mb-2">Time per subject</p>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dayBySubject} barSize={Math.max(12, Math.min(26, Math.floor(140 / Math.max(3, dayBySubject.length))))} margin={{ top: 14, right: 4, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis domain={[0, 240]} ticks={[60, 120, 180, 240]} interval={0} axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} width={26} tickFormatter={(v) => `${Math.round(v / 60)}h`} />
                    <Tooltip
                      cursor={{ fill: "hsl(var(--muted)/0.3)" }}
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                      formatter={(v, _n, item) => [
                        formatStudyDuration(item?.payload?.seconds ?? Math.round((Number(v) || 0) * 60)),
                        "Focus",
                      ]}
                    />
                    <Bar dataKey="minutes" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                      {dayBySubject.map((d, i) => <Cell key={i} fill={getColor(d?.color || "violet")?.hex || "#8b5cf6"} />)}
                      <LabelList dataKey="seconds" position="top" formatter={barSecLabel} style={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground mb-2">Focused vs not focused</p>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={28} outerRadius={44} paddingAngle={2} isAnimationActive={false}>
                      {pieData.map((d, i) => <Cell key={i} fill={d?.color} />)}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                      formatter={(v, n, item) => [
                        n === "Focused" ? formatStudyDuration(item?.payload?.seconds ?? (Number(v) || 0) * 60) : `${v} min`,
                        n,
                      ]}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Calendar */}
        <div className="rounded-2xl border border-border bg-card p-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-semibold">{monthName}</h2>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="p-1.5 rounded-lg hover:bg-accent transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="p-1.5 rounded-lg hover:bg-accent transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 mb-1.5">
            {WEEKDAYS.map((d) => (
              <div key={d} className="text-center text-[9px] font-medium text-muted-foreground uppercase">
                {d.slice(0, 1)}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, i) => {
              if (!cell) return <div key={i} className="h-6" />;
              const isSelected = cell.dateStr === streakDay;
              const isToday = cell.dateStr === todayKey;
              return (
                <div key={i} className="h-6">
                  <div
                    onClick={() => cell.dateStr && setStreakDay(cell.dateStr)}
                    className={`relative w-full h-full rounded-md flex flex-col items-center justify-center text-[9px] cursor-pointer transition-transform duration-150 ${intensityClass(cell.seconds)} ${
                      isSelected
                        ? "ring-2 ring-primary ring-offset-1 ring-offset-card font-bold shadow-sm scale-105 z-10"
                        : isToday
                        ? "ring-1 ring-primary/60 font-medium"
                        : "hover:opacity-80"
                    }`}
                    title={cell.seconds > 0 ? `${formatStudyDuration(cell.seconds)} focus` : "No study · tap to view card"}
                  >
                    {cell.day}
                    {productiveDays?.has?.(cell.dateStr) && <span className="absolute top-0 right-0.5 text-[8px] leading-none">🔥</span>}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-end gap-2 mt-2 text-[10px] text-muted-foreground">
            <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded bg-muted/40 border border-border" /><span>&lt;1h</span></div>
            <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded bg-primary/25" /><span>1h–3h</span></div>
            <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 rounded bg-primary" /><span>3h+</span></div>
          </div>
        </div>

        {/* Selected day streak card */}
        <DayStreakCard dayKey={streakDay} />

        {/* Selected day full detail */}
        <div className="rounded-2xl border border-border bg-card p-3">
          <DayDetailContent key={streakDay} dayKey={streakDay} mockCompact allowDelete={false} />
        </div>

        {/* Subject breakdown */}
        <div className="rounded-2xl border border-border bg-card p-3">
          <h2 className="text-sm font-semibold mb-2">By Subject</h2>
          <div className="space-y-2">
            {subjectStats.map((stat) => {
              const c = getColor(stat?.color || "violet");
              return (
                <div key={stat.id || stat.name} className="flex items-center gap-3">
                  <div className="w-28 flex-shrink-0">
                    <SubjectBadge color={stat?.color || "violet"} name={stat?.fullName || stat?.name || "Subject"} />
                  </div>
                  <div className="flex-1 h-5 rounded-md bg-muted/40 overflow-hidden">
                    <div
                      className={`h-full ${c?.solid || "bg-violet-500"} rounded-md transition-all duration-150`}
                      style={{ width: `${((stat?.seconds || 0) / maxSubjectSeconds) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold tabular-nums min-w-[3.5rem] text-right">{formatStudyDuration(stat?.seconds || 0)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </PullToRefresh>
  );
}

export default function StatsWithBoundary() {
  return (
    <StatsErrorBoundary>
      <Stats />
    </StatsErrorBoundary>
  );
}

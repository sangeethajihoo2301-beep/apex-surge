import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, Clock, Target, Save, Trash2, TrendingDown, Check } from "lucide-react";
import { SSC_SUBJECTS, getColor, formatDuration, getSubjectById, getLocalDateKey, getUnifiedDayFocusSummary } from "@/lib/studyUtils";
import { getDayActivity, saveFullLengthMock, getTasks, getUnifiedMockLogs, getMocks, getMocksByTopic, deleteSession } from "@/lib/storage";
import { Input } from "@/components/ui/input";
import { MockLogList } from "@/components/MockLogList";

/** The tabbed day detail (Focus / Tasks / Full Mock). Used both inline below
 *  the Statistics calendar (via DayDetail) and inside the DayLogDialog modal. */
export function DayDetailContent({ dayKey, initialTab = "focus", mockCompact = false, allowDelete = true, includeStatsArchived = true }) {
  const [tab, setTab] = useState(initialTab || "focus");
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  useEffect(() => {
    let debounceTimer;
    const handleStorage = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(refresh, 60);
    };
    window.addEventListener("apex-study-time-updated", refresh);
    window.addEventListener("ssc-storage", handleStorage);
    window.addEventListener("storage", refresh);
    window.addEventListener("ssc-exam-changed", handleStorage);
    window.addEventListener("cloud-sync-complete", refresh);
    window.addEventListener("apex-storage-hydrated", refresh);
    window.addEventListener("quiz-completed", refresh);
    window.addEventListener("quiz-paused", refresh);
    window.addEventListener("focus-session-saved", refresh);
    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener("apex-study-time-updated", refresh);
      window.removeEventListener("ssc-storage", handleStorage);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("ssc-exam-changed", handleStorage);
      window.removeEventListener("cloud-sync-complete", refresh);
      window.removeEventListener("apex-storage-hydrated", refresh);
      window.removeEventListener("quiz-completed", refresh);
      window.removeEventListener("quiz-paused", refresh);
      window.removeEventListener("focus-session-saved", refresh);
    };
  }, []);

  const {
    sessions: _sessions,
    focusTypes,
    focusTotal,
    activityItems,
    activityBySubject,
    subjectFocusSeconds,
    topicFocusSeconds,
    pausedTopicKeys,
    completedMockDayKeys,
    history,
    typeMeta,
  } = useMemo(() => {
    const normKey = (val) => String(val || "").trim().toLowerCase();
    const resolveSid = (rawId, rawName) => {
      const sub = getSubjectById(rawId) || (rawName ? getSubjectById(rawName) : null);
      return sub?.id || rawId || "unknown";
    };

    const unifiedSummary = getUnifiedDayFocusSummary(dayKey);
    const sessions = Array.isArray(unifiedSummary?.sessions) ? unifiedSummary.sessions : [];

    const dayMocks = (getMocks({ includeStatsArchived }) || []).filter(
      (m) => m && getLocalDateKey(m.dateKey || m.date || m.created_at) === dayKey
    );
    const completedMockDayKeys = new Set();
    for (const m of dayMocks) {
      const sid = resolveSid(m.subject_id, m.subject_name);
      if (m.topic) completedMockDayKeys.add(`${sid}:::${normKey(m.topic)}`);
    }

    const focusByType = {};
    const subjectFocusSeconds = {};
    const topicFocusSeconds = {};
    const topicStatusMap = {};

    for (const s of sessions) {
      if (!s) continue;
      const isFullMock = s.session_type === "quiz" && (s.topic === "Full Mock" || (s.task_title || "").startsWith("Full Mock"));
      const type = isFullMock ? "mock" : (s.session_type || "study");
      if (!focusByType[type]) focusByType[type] = { type, total: 0, subjects: {} };
      const dur = Number(s.duration_seconds) || 0;
      focusByType[type].total += dur;
      const sid = resolveSid(s.subject_id, s.subject_name);
      const topic = s.topic || s.task_title || "General";
      if (!focusByType[type].subjects[sid]) focusByType[type].subjects[sid] = { subject_id: sid, topics: {} };
      focusByType[type].subjects[sid].topics[topic] = (focusByType[type].subjects[sid].topics[topic] || 0) + dur;

      subjectFocusSeconds[sid] = (subjectFocusSeconds[sid] || 0) + dur;
      const tKey = `${sid}:::${normKey(topic)}`;
      topicFocusSeconds[tKey] = (topicFocusSeconds[tKey] || 0) + dur;
      const typedTKey = `${type}:::${tKey}`;
      topicFocusSeconds[typedTKey] = (topicFocusSeconds[typedTKey] || 0) + dur;

      if (type === "quiz") {
        if (!topicStatusMap[tKey]) topicStatusMap[tKey] = { hasPaused: false, hasCompleted: false };
        if (s.quiz_status === "paused") topicStatusMap[tKey].hasPaused = true;
        else topicStatusMap[tKey].hasCompleted = true;
      }
    }

    const pausedTopicKeys = new Set();
    for (const [tKey, st] of Object.entries(topicStatusMap)) {
      if (st.hasPaused && !st.hasCompleted && !completedMockDayKeys.has(tKey)) {
        pausedTopicKeys.add(tKey);
      }
    }

    const focusTypes = Object.values(focusByType);
    const focusTotal = sessions.reduce((a, s) => a + (Number(s?.duration_seconds) || 0), 0);

    const rawTasks = getTasks();
    const safeTasks = Array.isArray(rawTasks) ? rawTasks : [];
    const dayTasks = safeTasks.filter((t) => t && t.date === dayKey && t.status === "completed" && (includeStatsArchived || !t.stats_only_archived));
    const studyTasks = dayTasks.filter((t) => t && t.type === "study");
    const activity = getDayActivity(dayKey, { includeStatsArchived }) || { study: [], revised: [], mocked: [] };
    const studyList = Array.isArray(activity?.study) && activity.study.length > 0
      ? activity.study
      : studyTasks.map((s) => ({ subject_id: s.subject_id, topic: s.title }));
    const revisedList = Array.isArray(activity?.revised) ? activity.revised : [];
    const mockedList = Array.isArray(activity?.mocked) ? activity.mocked : [];
    const activityItems = [
      ...studyList.map((s) => ({ ...s, subject_id: resolveSid(s.subject_id), type: "study" })),
      ...revisedList.map((r) => ({ ...r, subject_id: resolveSid(r.subject_id), type: "revised" })),
      ...mockedList.map((m) => ({ ...m, subject_id: resolveSid(m.subject_id), type: "mocked" })),
    ];
    const activityBySubject = {};
    for (const it of activityItems) {
      if (!it || !it.subject_id) continue;
      if (!activityBySubject[it.subject_id]) activityBySubject[it.subject_id] = [];
      activityBySubject[it.subject_id].push(it);
    }

    const rawHistory = getUnifiedMockLogs();
    const history = Array.isArray(rawHistory) ? rawHistory : [];

    const typeMeta = {
      focus: { label: "Focus", badge: "F", color: "bg-amber-500/15 text-amber-600 dark:text-amber-400", Icon: Clock },
      study: { label: "Study", badge: "S", color: "bg-blue-500/15 text-blue-600 dark:text-blue-400", Icon: Clock },
      revised: { label: "Revise", badge: "R", color: "bg-amber-500/15 text-amber-600 dark:text-amber-400", Icon: Clock },
      revision: { label: "Revise", badge: "R", color: "bg-amber-500/15 text-amber-600 dark:text-amber-400", Icon: Clock },
      mocked: { label: "Quiz/Mock", badge: "Q", color: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", Icon: Target },
      quiz: { label: "Quiz", badge: "Q", color: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", Icon: Clock },
      mock: { label: "Full Mock", badge: "M", color: "bg-violet-500/15 text-violet-600 dark:text-violet-400", Icon: Target },
    };

    return {
      sessions,
      focusTypes,
      focusTotal,
      activityItems,
      activityBySubject,
      subjectFocusSeconds,
      topicFocusSeconds,
      pausedTopicKeys,
      completedMockDayKeys,
      history,
      typeMeta,
    };
  }, [dayKey, tick, includeStatsArchived]);

  const [mockDate, setMockDate] = useState(() => dayKey || getLocalDateKey());
  const [scores, setScores] = useState(() => {
    const init = {};
    for (const sub of SSC_SUBJECTS) {
      init[sub.id] = { correct: "", wrong: "" };
    }
    return init;
  });
  const [mockName, setMockName] = useState("");
  const [saved, setSaved] = useState(false);

  const flTotals = useMemo(() => {
    return (SSC_SUBJECTS || []).map((sub) => {
      const subScore = scores?.[sub?.id] || {};
      const hasInput = (subScore.correct !== "" && subScore.correct !== undefined) || (subScore.wrong !== "" && subScore.wrong !== undefined);
      const correct = subScore.correct !== "" && subScore.correct !== undefined ? Number(subScore.correct) || 0 : 0;
      const wrong = subScore.wrong !== "" && subScore.wrong !== undefined ? Number(subScore.wrong) || 0 : 0;
      const unattempt = hasInput ? Math.max(0, 25 - correct - wrong) : null;
      const rightMarks = correct * 2;
      const wrongMarks = wrong * 0.5;
      const final = hasInput ? Math.round((rightMarks - wrongMarks) * 10) / 10 : 0;
      return { sub, hasInput, correct, wrong, unattempt, rightMarks, wrongMarks, final };
    });
  }, [scores]);

  const total = useMemo(() => flTotals.reduce((a, f) => a + f.final, 0), [flTotals]);
  const weaker = useMemo(() => flTotals.reduce((min, f) => {
    if (!f.hasInput) return min;
    if (!min || f.final < min.final) return f;
    return min;
  }, null), [flTotals]);

  function setField(subId, field, val) {
    setScores((s) => ({ ...s, [subId]: { ...s[subId], [field]: val } }));
  }
  function handleSave() {
    saveFullLengthMock(mockDate || dayKey, scores, mockName.trim() || undefined);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      clearForm();
    }, 1500);
  }
  function clearForm() {
    const init = {};
    for (const sub of SSC_SUBJECTS) init[sub.id] = { correct: "", wrong: "" };
    setScores(init);
    setMockName("");
  }
  function deleteTopicSessions(type, sid, topic) {
    const all = getSessions({ includeStatsArchived }).filter((s) => {
      const sSub = getSubjectById(s.subject_id) || getSubjectById(s.subject_name);
      const sSid = sSub?.id || s.subject_id || "unknown";
      return s.date === dayKey && (s.session_type || "study") === type && sSid === sid && (s.topic || s.task_title || "General") === topic;
    });
    for (const s of all) deleteSession(s.id);
    refresh();
  }
  function deleteFullMockSubjectSessions(sid) {
    const all = getSessions({ includeStatsArchived }).filter((s) => {
      const sSub = getSubjectById(s.subject_id) || getSubjectById(s.subject_name);
      const sSid = sSub?.id || s.subject_id || "unknown";
      return s.date === dayKey && s.session_type === "quiz" && sSid === sid && (s.topic === "Full Mock" || (s.task_title || "").startsWith("Full Mock"));
    });
    for (const s of all) deleteSession(s.id);
    refresh();
  }

  const tabs = [
    { key: "focus", label: "Focus", icon: Clock },
    { key: "tasks", label: "Tasks", icon: CheckCircle2 },
    { key: "fullmock", label: "Full Mock", icon: Target },
  ];

  return (
    <div className="space-y-3">
      <div className="flex gap-1 p-1 rounded-lg bg-muted/50">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-all ${
              tab === t.key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:bg-accent/50"
            }`}
          >
            <t.icon className="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {tab === "focus" && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Total focus: <span className="font-semibold text-foreground">{formatDuration(focusTotal)}</span></p>
            {focusTypes.length === 0 ? (
              <p className="text-sm text-muted-foreground">No focus sessions this day.</p>
            ) : (
              focusTypes.map((ft) => {
                const meta = typeMeta[ft.type] || {
                  label: ft.type ? ft.type.charAt(0).toUpperCase() + ft.type.slice(1) : "Focus",
                  badge: "F",
                  color: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
                  Icon: Clock,
                };
                const IconComp = meta.Icon || Clock;
                return (
                  <div key={ft.type} className="rounded-lg border border-border p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center ${meta.color}`}><IconComp className="w-3 h-3" /></span>
                      <span className="text-sm font-semibold flex-1">{meta.label}</span>
                      <span className="text-xs tabular-nums text-muted-foreground">{formatDuration(ft.total)}</span>
                    </div>
                    {ft.type === "mock" ? (
                      <div className="space-y-1 pl-7">
                        {Object.values(ft.subjects).map((fs) => {
                          const sub = getSubjectById(fs.subject_id);
                          const c = getColor(sub?.color);
                          const subTotal = Object.values(fs.topics).reduce((a, b) => a + b, 0);
                          return (
                            <div key={fs.subject_id} className="flex items-center gap-1.5">
                              <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                              <span className="text-xs font-medium flex-1 truncate">{sub?.name || (fs.subject_id !== "unknown" ? fs.subject_id : "Subject")}</span>
                              <span className="text-[10px] tabular-nums text-muted-foreground">{formatDuration(subTotal)}</span>
                              {allowDelete && (
                                <button onClick={() => deleteFullMockSubjectSessions(fs.subject_id)} className="p-0.5 ml-1 rounded hover:bg-destructive/10" title="Delete">
                                  <Trash2 className="w-3 h-3 text-muted-foreground hover:text-destructive" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="space-y-1.5 pl-7">
                        {Object.values(ft.subjects).map((fs) => {
                          const sub = getSubjectById(fs.subject_id);
                          const c = getColor(sub?.color);
                          const subTotal = Object.values(fs.topics).reduce((a, b) => a + b, 0);
                          return (
                            <div key={fs.subject_id}>
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                                <span className="text-xs font-medium flex-1">{sub?.name || (fs.subject_id !== "unknown" ? fs.subject_id : "Subject")}</span>
                                <span className="text-[10px] tabular-nums text-muted-foreground">{formatDuration(subTotal)}</span>
                              </div>
                              <div className="pl-3 space-y-0.5">
                                {Object.entries(fs.topics).map(([topic, secs]) => {
                                  const isPausedQuiz = ft.type === "quiz" && pausedTopicKeys.has(`${fs.subject_id}:::${String(topic || "").trim().toLowerCase()}`);
                                  return (
                                    <div key={topic} className="flex items-center justify-between text-[11px] gap-1.5">
                                      <span className="text-muted-foreground truncate flex-1">{topic}</span>
                                      {isPausedQuiz && (
                                        <span className="text-[9px] font-semibold px-1.5 py-0.25 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
                                          Paused
                                        </span>
                                      )}
                                      <span className="tabular-nums text-muted-foreground shrink-0">{formatDuration(secs)}</span>
                                      {allowDelete && (
                                        <button onClick={() => deleteTopicSessions(ft.type, fs.subject_id, topic)} className="p-0.5 ml-0.5 rounded hover:bg-destructive/10 shrink-0" title="Delete">
                                          <Trash2 className="w-3 h-3 text-muted-foreground hover:text-destructive" />
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === "tasks" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Tasks (study + revised + quiz) this day: <span className="font-semibold text-foreground">{activityItems.length}</span></span>
              {focusTotal > 0 && (
                <span className="tabular-nums font-semibold text-foreground">{formatDuration(focusTotal)}</span>
              )}
            </div>
            {activityItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">No study, revised, or quiz-attended topics this day.</p>
            ) : (
              Object.entries(activityBySubject).map(([sid, list]) => {
                const sub = getSubjectById(sid);
                const c = getColor(sub?.color);
                const subSecs = Number(subjectFocusSeconds[sid]) || 0;
                return (
                  <div key={sid} className="rounded-lg border border-border p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`w-2 h-2 rounded-full ${c.dot}`} />
                      <span className="text-sm font-semibold flex-1">{sub?.name || (sid !== "unknown" ? sid : "Subject")}</span>
                      {subSecs > 0 && (
                        <span className="text-[11px] font-semibold tabular-nums text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                          {formatDuration(subSecs)}
                        </span>
                      )}
                      <span className="text-xs tabular-nums text-muted-foreground">{list.length}</span>
                    </div>
                    <div className="space-y-1.5 pl-4">
                      {list.map((it, i) => {
                        const meta = typeMeta[it.type] || typeMeta.study;
                        const normT = String(it.topic || "").trim().toLowerCase();
                        const tKey = `${sid}:::${normT}`;
                        const typedKey = `${it.type === "mocked" ? "quiz" : it.type === "revised" ? "revision" : "study"}:::${tKey}`;
                        const topicSecs = Number(topicFocusSeconds[typedKey] || topicFocusSeconds[tKey]) || 0;
                        const isPausedQuiz = it.type === "mocked" && pausedTopicKeys.has(tKey);
                        const hasCompletedToday = it.type === "mocked" && completedMockDayKeys.has(tKey);
                        const marks = hasCompletedToday ? (() => {
                          const ms = getMocksByTopic(it.subject_id, it.topic).filter((m) => m && m.date === dayKey);
                          if (!ms.length) return null;
                          const last = ms[ms.length - 1];
                          return `${last.correct}/${last.total_questions}`;
                        })() : null;
                        return (
                          <div key={i} className="flex items-center gap-2 text-xs">
                            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${meta.color}`}>{meta.badge}</span>
                            <span className="flex-1 truncate">{it.topic}</span>
                            {isPausedQuiz && (
                              <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
                                Paused
                              </span>
                            )}
                            {topicSecs > 0 && (
                              <span className="text-[10px] font-medium tabular-nums text-muted-foreground shrink-0">
                                {formatDuration(topicSecs)}
                              </span>
                            )}
                            {marks && <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">{marks}</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === "fullmock" && (
          mockCompact ? <MockLogList compact /> : (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Mock Name</label>
                <input
                  value={mockName}
                  onChange={(e) => setMockName(e.target.value)}
                  placeholder={`Mock ${history.length + 1}`}
                  className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Date</label>
                <input
                  type="date"
                  value={mockDate}
                  onChange={(e) => setMockDate(e.target.value)}
                  className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="grid grid-cols-[minmax(78px,1fr)_48px_48px_46px_36px] gap-1 px-2 py-2 bg-muted/50 text-[11px] font-semibold text-muted-foreground tracking-wide items-center">
                <span>Subject</span>
                <span className="text-center">Crct</span>
                <span className="text-center">Wrg</span>
                <span className="text-center">Unattend</span>
                <span className="text-right">T</span>
              </div>
              {SSC_SUBJECTS.map((sub) => {
                const c = getColor(sub.color);
                const subScore = scores?.[sub.id] || { correct: "", wrong: "" };
                const hasInput = (subScore.correct !== "" && subScore.correct !== undefined) || (subScore.wrong !== "" && subScore.wrong !== undefined);
                const correct = subScore.correct !== "" && subScore.correct !== undefined ? Number(subScore.correct) || 0 : 0;
                const wrong = subScore.wrong !== "" && subScore.wrong !== undefined ? Number(subScore.wrong) || 0 : 0;
                const unattempt = hasInput ? Math.max(0, 25 - correct - wrong) : "—";
                const rightMarks = correct * 2;
                const wrongMarks = wrong * 0.5;
                const final = hasInput ? Math.round((rightMarks - wrongMarks) * 10) / 10 : "—";
                return (
                  <div key={sub.id} className="grid grid-cols-[minmax(78px,1fr)_48px_48px_46px_36px] gap-1 px-2 py-1.5 items-center border-t border-border">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className={`w-2 h-2 rounded-full ${c.dot} flex-shrink-0`} />
                      <span className="text-xs font-semibold text-foreground whitespace-nowrap">{sub.short}</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5">
                      <Input
                        type="number"
                        min="0"
                        max="25"
                        placeholder="0"
                        value={subScore.correct}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v === "") { setField(sub.id, "correct", ""); return; }
                          let n = parseInt(v) || 0;
                          if (n > 25) n = 25;
                          if (n < 0) n = 0;
                          setField(sub.id, "correct", n);
                        }}
                        className="h-7 w-full text-center text-xs tabular-nums px-1"
                      />
                      {subScore.correct !== "" && subScore.correct !== undefined && (
                        <span className="text-[9px] text-emerald-600 dark:text-emerald-400 tabular-nums">(+{rightMarks})</span>
                      )}
                    </div>
                    <div className="flex flex-col items-center gap-0.5">
                      <Input
                        type="number"
                        min="0"
                        max="25"
                        placeholder="0"
                        value={subScore.wrong}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v === "") { setField(sub.id, "wrong", ""); return; }
                          let n = parseInt(v) || 0;
                          if (n > 25) n = 25;
                          if (n < 0) n = 0;
                          setField(sub.id, "wrong", n);
                        }}
                        className="h-7 w-full text-center text-xs tabular-nums px-1"
                      />
                      {subScore.wrong !== "" && subScore.wrong !== undefined && (
                        <span className="text-[9px] text-rose-600 dark:text-rose-400 tabular-nums">(−{wrongMarks})</span>
                      )}
                    </div>
                    <div className="flex flex-col items-center justify-center">
                      <span className="text-xs font-semibold tabular-nums text-muted-foreground">{unattempt}</span>
                    </div>
                    <span className="text-xs tabular-nums text-right font-bold text-foreground">{final}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2.5">
              <span className="text-sm font-medium">Total Marks</span>
              <span className="text-sm font-bold tabular-nums">{total}/200</span>
            </div>
            {weaker && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2.5">
                <TrendingDown className="w-4 h-4 text-rose-500" />
                <span className="text-xs text-rose-700 dark:text-rose-400">Weakest: <span className="font-semibold">{weaker.sub.name}</span> ({weaker.final} marks)</span>
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={handleSave} className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-primary text-primary-foreground py-2 text-sm font-medium hover:bg-primary/90 transition-colors cursor-pointer">
                {saved ? <><Check className="w-4 h-4" /> Saved</> : <><Save className="w-4 h-4" /> Save log</>}
              </button>
            </div>
          </div>
          )
        )}
      </div>
    </div>
  );
}

export function DayLogDialog({ dayKey, initialTab = "study", onClose, includeStatsArchived = false }) {
  if (!dayKey) return null;
  const label = new Date(dayKey + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[120] bg-background/70 backdrop-blur-sm flex items-end md:items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          className="w-full max-w-lg max-h-[85vh] flex flex-col rounded-t-2xl md:rounded-2xl border border-border bg-card shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div>
              <h3 className="font-semibold">Day Log</h3>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent"><X className="w-4 h-4" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <DayDetailContent dayKey={dayKey} initialTab={initialTab} includeStatsArchived={includeStatsArchived} />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, ChevronDown, RotateCw, X, Trash2, Check } from "lucide-react";
import { getAllMistakes, removeMistake, resolveMistakesByQuestions, inferQuestionExam, upsertSession } from "@/lib/storage";
import { getTodayKey, getSubjectById } from "@/lib/studyUtils";
import { AnswerExplanation } from "@/components/AnswerExplanation";
import { MathRenderer } from "./MathRenderer";
import { QuestionDisplay } from "./QuestionDisplay";
import { QuestionYearBadge } from "./QuestionYearBadge";
import { QuizPlayer } from "./QuizPlayer";
import { getDisplayQuestionId, getQuestionYear } from "@/types/question";

function optLabel(idx) {
  return idx == null ? "Skipped" : String.fromCharCode(65 + idx);
}

export function TopicMistakeLog({ subjectId, subjectName: _subjectName, topic, heading: _heading, headingId }) {
  const [open, setOpen] = useState(false);
  const [openQ, setOpenQ] = useState(null);
  const [playing, setPlaying] = useState(null);
  const [reattemptPaused, setReattemptPaused] = useState(false);
  const [tick, setTick] = useState(0);
  const playingRef = useRef(false);
  const pausedRef = useRef(false);
  const recheckPausedRef = useRef(false);
  const runIdRef = useRef(null);
  const runStartRef = useRef(null);
  const startedAtRef = useRef(null);
  const loggedByDateRef = useRef({});

  const flushReattemptTime = useCallback(({ pauseAfter = false, completed = false } = {}) => {
    const now = Date.now();
    const today = getTodayKey();
    let deltaSec = 0;
    if (runStartRef.current != null) {
      deltaSec = Math.max(0, Math.round((now - runStartRef.current) / 1000));
      runStartRef.current = pauseAfter || completed ? null : now;
    }
    if (deltaSec > 0) {
      loggedByDateRef.current[today] = (Number(loggedByDateRef.current[today]) || 0) + deltaSec;
    }
    const todaySec = Number(loggedByDateRef.current[today]) || 0;
    if (todaySec >= 1 && runIdRef.current) {
      const sub = getSubjectById(subjectId);
      const resolvedSubId = sub?.id || subjectId || "quant";
      const resolvedSubName = sub?.name || _subjectName || resolvedSubId;
      try {
        upsertSession({
          id: `mistake_run_${runIdRef.current}_${today}`,
          subject_id: resolvedSubId,
          subject_name: resolvedSubName,
          topic: topic || "Mistakes Reattempt",
          task_title: `Reattempt: ${topic || "Mistakes"}`,
          duration_seconds: todaySec,
          session_type: "quiz",
          quiz_status: completed ? "completed" : "paused",
          date: today,
          started_at: startedAtRef.current || new Date(now).toISOString(),
        });
      } catch {}
    }
  }, [subjectId, _subjectName, topic]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden" && playingRef.current) {
        flushReattemptTime({ pauseAfter: pausedRef.current, completed: false });
      }
    };
    const onPageHide = () => {
      if (playingRef.current) {
        flushReattemptTime({ pauseAfter: true, completed: false });
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      if (playingRef.current) {
        flushReattemptTime({ pauseAfter: true, completed: false });
      }
    };
  }, [flushReattemptTime]);

  useEffect(() => {
    let debounceTimer;
    const handleStorage = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => setTick((t) => t + 1), 80);
    };
    window.addEventListener("ssc-storage", handleStorage);
    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener("ssc-storage", handleStorage);
    };
  }, []);

  const mistakes = useMemo(() => {
    return getAllMistakes()
      .filter((m) => {
        const ex = String(m.examId || m.exam || "").toLowerCase();
        if (ex.includes("cpo")) return false;
        const sMatch = m.subject_id === subjectId;
        const tMatch = m.topic === topic || m.topic?.trim().toLowerCase() === topic?.trim().toLowerCase();
        const hMatch = !headingId || !m.heading_id || m.heading_id === headingId;
        return sMatch && tMatch && hMatch;
      })
      .map((m) => {
        const examInfo = inferQuestionExam(m);
        return {
          ...m,
          exam: m.exam || examInfo.exam,
          examId: m.examId || examInfo.examId,
        };
      });
     
  }, [tick, open, subjectId, topic, headingId]);

  const filteredMistakes = mistakes;
  const pending = filteredMistakes.filter((m) => m.status !== "resolved");

  function reattempt() {
    const questions = filteredMistakes.map((m) => ({
      id: m.questionStorageId || m.id,
      question: m.question,
      options: m.options,
      answer: m.answer,
      explanation: m.explanation,
      optionExplanations: m.optionExplanations || [],
      exam: m.exam,
      examId: m.examId,
      year: getQuestionYear(m),
      questionId: getDisplayQuestionId(m) || m.questionId,
      shiftCode: m.shiftCode,
      shiftLabel: m.shiftLabel || m.shift,
      shift: m.shift || m.shiftLabel,
      shift_id: m.shift_id,
      quesId: m.quesId || m.questionId,
    }));
    runIdRef.current = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    runStartRef.current = Date.now();
    startedAtRef.current = new Date().toISOString();
    loggedByDateRef.current = {};
    playingRef.current = true;
    pausedRef.current = false;
    setReattemptPaused(false);
    setPlaying({ questions });
  }

  function handleCloseReattempt() {
    flushReattemptTime({ pauseAfter: true, completed: false });
    playingRef.current = false;
    pausedRef.current = false;
    setReattemptPaused(false);
    setPlaying(null);
    setTick((t) => t + 1);
  }

  function handleToggleReattemptPause(nextPaused) {
    const target = typeof nextPaused === "boolean" ? nextPaused : !pausedRef.current;
    if (target) {
      flushReattemptTime({ pauseAfter: true, completed: false });
      pausedRef.current = true;
      setReattemptPaused(true);
    } else {
      runStartRef.current = Date.now();
      pausedRef.current = false;
      setReattemptPaused(false);
    }
  }

  function onComplete(result) {
    flushReattemptTime({ pauseAfter: true, completed: true });
    playingRef.current = false;
    pausedRef.current = false;
    setReattemptPaused(false);
    const correctQs = result.prepared
      .filter((q, i) => result.answers[i] === q.answer)
      .map((q) => q.question);
    if (correctQs.length) {
      resolveMistakesByQuestions(subjectId, topic, correctQs, headingId);
    }
    setPlaying(null);
    setTick((t) => t + 1);
  }

  function handleDelete(id) {
    removeMistake(id);
    setTick((t) => t + 1);
  }

  if (playing) {
    return (
      <div className="fixed inset-0 z-[110] bg-background flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="font-semibold text-sm">Reattempt · {topic}</h3>
          <button onClick={handleCloseReattempt} className="p-1.5 rounded-lg hover:bg-accent"><X className="w-4 h-4" /></button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <QuizPlayer
            questions={playing.questions}
            settings={{ shuffleQ: true, shuffleO: true }}
            title="Mistakes"
            subjectId={subjectId}
            subjectName={_subjectName}
            topic={topic}
            paused={reattemptPaused}
            onTogglePause={handleToggleReattemptPause}
            onRecheckPauseChange={(isRecheckOpen) => {
              if (isRecheckOpen) {
                if (!recheckPausedRef.current && !pausedRef.current && playingRef.current) {
                  flushReattemptTime({ pauseAfter: true, completed: false });
                }
                recheckPausedRef.current = true;
              } else {
                const wasRecheckPaused = recheckPausedRef.current;
                recheckPausedRef.current = false;
                if (wasRecheckPaused && !pausedRef.current && playingRef.current) {
                  runStartRef.current = Date.now();
                }
              }
            }}
            onComplete={onComplete}
          />
        </div>
      </div>
    );
  }

  if (mistakes.length === 0) return null;

  return (
    <div className="mt-2 rounded-lg border border-rose-500/20 bg-rose-500/5 overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-2 p-2">
        <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
        <span className="text-xs font-medium flex-1 text-left">Mistakes Log</span>
        <span className="text-[10px] text-rose-500 bg-rose-500/10 rounded-full px-1.5 py-0.5">{pending.length} pending</span>
        <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-2.5 pb-2.5 space-y-1.5">
              {filteredMistakes.map((m, idx) => {
                const qOpen = openQ === m.id;
                const resolved = m.status === "resolved";
                const rawQTime = m.timeTaken ?? m.time_taken_seconds;
                const qTimeSec = rawQTime != null && Number(rawQTime) > 0 ? Math.round(Number(rawQTime)) : null;
                const isSlowQ = qTimeSec != null && qTimeSec > 30;
                const displayId = getDisplayQuestionId(m);
                return (
                  <div key={m.id} className="rounded-md border border-border/60 bg-background/50">
                    <div className="flex items-center gap-1 p-1.5">
                      <button onClick={() => setOpenQ(qOpen ? null : m.id)} className="flex-1 flex items-center gap-1.5 text-left min-w-0">
                        {resolved ? <Check className="w-3 h-3 text-emerald-500 flex-shrink-0" /> : <span className="w-1.5 h-1.5 rounded-full bg-rose-500 flex-shrink-0" />}
                        <span className="inline-flex items-center justify-center min-w-[18px] h-4 px-1 rounded bg-muted text-[9px] font-bold text-muted-foreground tabular-nums shrink-0">
                          {idx + 1}
                        </span>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide shrink-0 border bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30">
                          SSC CGL
                        </span>
                        <QuestionYearBadge question={m} />
                        {displayId && (
                          <span className="text-[10px] font-mono font-semibold text-muted-foreground shrink-0">
                            {displayId}
                          </span>
                        )}
                        <span className={`text-xs flex-1 truncate ${resolved ? "text-muted-foreground line-through" : "text-foreground"}`}>
                          <MathRenderer text={m.question} inline={true} />
                        </span>
                        {qTimeSec != null && (
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] tabular-nums shrink-0 border ${
                              isSlowQ
                                ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/40 font-bold"
                                : "bg-muted/60 text-muted-foreground border-border font-medium"
                            }`}
                            title={isSlowQ ? "Took more than 30 seconds" : "Time taken"}
                          >
                            ⏱ {qTimeSec}s
                          </span>
                        )}
                        <ChevronDown className={`w-3 h-3 text-muted-foreground transition-transform shrink-0 ${qOpen ? "rotate-180" : ""}`} />
                      </button>
                      <button onClick={() => handleDelete(m.id)} className="p-1 rounded text-muted-foreground/50 hover:text-rose-500 hover:bg-rose-500/10 shrink-0" title="Delete">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <AnimatePresence initial={false}>
                      {qOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="px-2 pb-2 space-y-1.5 pt-1">
                            <QuestionDisplay question={m} questionNumber={idx + 1} size="compact" />
                            {m.options?.map((opt, oi) => {
                              const isAnswer = oi === m.answer;
                              const picked = m.user_answer === oi;
                              return (
                                <div key={oi} className={`text-[11px] px-2 py-1 rounded whitespace-pre-line leading-relaxed ${isAnswer ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-medium" : picked ? "bg-rose-500/10 text-rose-600 dark:text-rose-400" : "text-muted-foreground"}`}>
                                  {String.fromCharCode(65 + oi)}. <MathRenderer text={opt} inline={true} />{isAnswer && " ✓"}{picked && !isAnswer && " ✗"}
                                </div>
                              );
                            })}
                            <p className="text-[10px] text-muted-foreground">
                              Your attempt: <span className={m.user_answer === m.answer ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-rose-600 dark:text-rose-400 font-semibold"}>{optLabel(m.user_answer)}</span> · Correct: <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{optLabel(m.answer)}</span>
                              {qTimeSec != null && (
                                <> · <span className={isSlowQ ? "text-rose-600 dark:text-rose-400 font-bold" : "text-muted-foreground font-medium"}>Time: {qTimeSec}s{isSlowQ ? " (>30s)" : ""}</span></>
                              )}
                            </p>
                            <div className="mt-1"><AnswerExplanation q={m} showAnswer={false} /></div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
              {pending.length > 0 && (
                <button onClick={reattempt} className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 py-1.5 text-xs font-medium text-primary hover:bg-primary/10">
                  <RotateCw className="w-3 h-3" /> Reattempt Mistakes ({pending.length})
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
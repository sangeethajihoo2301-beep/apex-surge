import { useState, useMemo, useEffect, useCallback, useRef, memo } from "react";
import { Check, X, ChevronRight, ChevronLeft, Clock, Trophy, RotateCw, Pencil, Sparkles, CheckCircle2, Play, Pause, AlertCircle } from "lucide-react";
import { AnswerExplanation, prewarmAnswerExplanation } from "./AnswerExplanation";
import { QuestionEditModal } from "./QuestionEditModal";
import { QuestionRecheckModal } from "./QuestionRecheckModal";
import { QuestionDisplay } from "./QuestionDisplay";
import { MathRenderer, prewarmQuestionMath } from "./MathRenderer";
import { sanitizeQuestionObj } from "@/lib/studyUtils";
import { toast } from "@/components/ui/use-toast";
import { deepMergeQuestion, saveQuestionOverride, applyQuestionOverrides, saveQuizProgress } from "@/utils/quizStorage";

function formatQuestionTime(sec) {
  const s = Math.max(1, Math.round(Number(sec) || 1));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
}

/**
 * Memoized Player Question Card
 * Prevents re-rendering the question text and KaTeX on timer updates.
 */
const MemoizedPlayerQuestionCard = memo(function MemoizedPlayerQuestionCard({ question, questionNumber }) {
  if (!question) return null;
  return (
    <div className="rounded-2xl border border-border/80 bg-card px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] mb-2.5">
      <QuestionDisplay question={question} questionNumber={questionNumber} size="compact" />
    </div>
  );
});

/**
 * Memoized Player Option Button
 * Prevents re-rendering options that didn't change state.
 */
const MemoizedPlayerOptionButton = memo(function MemoizedPlayerOptionButton({
  index,
  opt,
  locked,
  isExamMode,
  isAnswer,
  picked,
  paused,
  onSelect,
}) {
  let cls = "border-border/80 bg-card hover:border-primary/45 hover:bg-primary/[0.04] text-foreground";
  if (locked) {
    if (isAnswer) cls = "border-emerald-500/80 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100 font-semibold";
    else if (picked) cls = "border-rose-500/80 bg-rose-500/10 text-rose-950 dark:text-rose-100 font-semibold";
    else cls = "border-border/55 bg-muted/20 opacity-60 text-muted-foreground";
  } else if (isExamMode && picked) {
    cls = "border-primary bg-primary/10 text-foreground font-semibold ring-1 ring-primary/30";
  }

  return (
    <div>
      <button
        type="button"
        disabled={paused}
        onClick={() => onSelect(index)}
        className={`w-full text-left text-[13.5px] sm:text-sm rounded-xl px-3.5 py-3 min-h-[48px] border transition-colors duration-75 flex items-center gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)] active:scale-[0.99] cursor-pointer touch-manipulation select-none ${cls}`}
      >
        <span
          className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${
            locked && isAnswer
              ? "border-emerald-500 bg-emerald-500 text-white"
              : locked && picked
              ? "border-rose-500 bg-rose-500 text-white"
              : isExamMode && picked
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border/90 bg-muted/45 text-foreground/80"
          }`}
        >
          {locked && isAnswer ? (
            <Check className="w-3.5 h-3.5" strokeWidth={3} />
          ) : locked && picked ? (
            <X className="w-3.5 h-3.5" strokeWidth={3} />
          ) : (
            String.fromCharCode(65 + index)
          )}
        </span>
        <span className="flex-1 min-w-0 whitespace-pre-line leading-relaxed break-words font-medium">
          <MathRenderer text={typeof opt === "string" ? opt : String(opt ?? "")} inline={true} />
        </span>
      </button>
    </div>
  );
});

const MemoizedAnswerExplanation = memo(function MemoizedAnswerExplanation({ q }) {
  return <AnswerExplanation q={q} />;
});

/**
 * Isolated 1-second timer badge component.
 * Ticks every second without re-rendering the parent QuizPlayer, QuestionDisplay, Options, or Modals.
 */
const QuizTimerBadges = memo(function QuizTimerBadges({
  idx,
  finished,
  locked,
  paused,
  isTimeOutModal,
  timePerQ,
  totalTimeSec,
  initialTimeLeft,
  initialTotalTimeLeft,
  initialExtraTimeSec,
  isExtraTimeMode,
  timerRef,
  onQuestionTimeUp,
  onTotalTimeUp,
}) {
  const [timeLeft, setTimeLeft] = useState(() =>
    timePerQ ? (initialTimeLeft != null ? initialTimeLeft : timePerQ) : null
  );
  const [totalTimeLeft, setTotalTimeLeft] = useState(() =>
    totalTimeSec
      ? initialTotalTimeLeft != null
        ? initialTotalTimeLeft
        : initialTimeLeft != null
        ? initialTimeLeft
        : totalTimeSec
      : null
  );
  const [extraTimeSec, setExtraTimeSec] = useState(() => initialExtraTimeSec || 0);
  const prevIdxRef = useRef(idx);

  useEffect(() => {
    if (prevIdxRef.current !== idx) {
      prevIdxRef.current = idx;
      if (timePerQ) {
        setTimeLeft(timePerQ);
        timerRef.current.timeLeft = timePerQ;
      }
    }
  }, [idx, timePerQ, timerRef]);

  useEffect(() => {
    timerRef.current.timeLeft = timeLeft;
    timerRef.current.totalTimeLeft = totalTimeLeft;
    timerRef.current.extraTimeSec = extraTimeSec;
  }, [timeLeft, totalTimeLeft, extraTimeSec, timerRef]);

  useEffect(() => {
    if (finished || locked || !timePerQ || paused || isTimeOutModal) return;
    if (timeLeft !== null && timeLeft <= 0) {
      onQuestionTimeUp?.();
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => (s != null ? s - 1 : s)), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, locked, finished, timePerQ, paused, isTimeOutModal, onQuestionTimeUp]);

  useEffect(() => {
    if (finished || paused || !totalTimeSec || isTimeOutModal) return;
    if (isExtraTimeMode) {
      const t = setTimeout(() => setExtraTimeSec((s) => s + 1), 1000);
      return () => clearTimeout(t);
    }
    if (totalTimeLeft !== null && totalTimeLeft <= 0) {
      onTotalTimeUp?.();
      return;
    }
    const t = setTimeout(() => setTotalTimeLeft((s) => (s != null ? s - 1 : s)), 1000);
    return () => clearTimeout(t);
  }, [totalTimeLeft, extraTimeSec, finished, paused, totalTimeSec, isExtraTimeMode, isTimeOutModal, onTotalTimeUp]);

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {isExtraTimeMode && !paused && (
        <span className="flex items-center gap-1 text-[11px] font-bold text-rose-500 tabular-nums bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
          <Clock className="w-3 h-3" /> +{Math.floor(extraTimeSec / 60)}:{String(extraTimeSec % 60).padStart(2, "0")}
        </span>
      )}
      {!isExtraTimeMode && timePerQ && !paused && timeLeft !== null && (
        <span className={`flex items-center gap-1 text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded bg-muted ${timeLeft <= 5 ? "text-rose-500 font-bold animate-pulse" : "text-amber-500"}`}>
          <Clock className="w-3 h-3" /> {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
        </span>
      )}
      {!isExtraTimeMode && totalTimeSec && !paused && totalTimeLeft !== null && (
        <span className={`flex items-center gap-1 text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded bg-muted ${totalTimeLeft <= 60 ? "text-rose-500 font-bold" : "text-primary"}`}>
          <Clock className="w-3 h-3" /> {Math.floor(totalTimeLeft / 60)}:{String(totalTimeLeft % 60).padStart(2, "0")}
        </span>
      )}
    </div>
  );
});

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Reusable quiz taking engine with immediate per-answer feedback and
 *  per-option explanations. Pauses when `paused` is true.
 *  @param {{ questions: any[]; settings?: any; title?: any; statusLabel?: string; onClose?: any; onComplete?: any; onReattemptWrong?: any; paused?: boolean; onTogglePause?: any; onSaveAndExit?: any; onSaveDraft?: any; isDefaultQuiz?: boolean; isMath?: boolean; startIdx?: number; initialAnswers?: any; initialTimeLeft?: any; initialTotalTimeLeft?: any; initialExtraTimeSec?: number; initialIsExtraTimeMode?: boolean; onReady?: any; onStateChange?: any; onEditQuestion?: any; }} props
 */
export function QuizPlayer({
  questions = [],
  settings = /** @type {any} */ ({}),
  title = "",
  subjectId = "",
  subjectName = "",
  topic = "",
  isMath = false,
  statusLabel = "Quiz in progress",
  onClose = null,
  onComplete = null,
  onReattemptWrong = null,
  paused = false,
  onTogglePause = null,
  onRecheckPauseChange = null,
  onSaveDraft: _onSaveDraft = null,
  isDefaultQuiz: _isDefaultQuiz = false,
  startIdx = 0,
  initialAnswers = null,
  initialQuestionTimes = null,
  initialTimeLeft = null,
  initialTotalTimeLeft = null,
  initialExtraTimeSec = 0,
  initialIsExtraTimeMode = false,
  onReady = null,
  onStateChange = null,
  onEditQuestion = null,
}) {
  const isExamMode = settings?.mode === "exam";

  // Lightweight O(n) structural preparation on mount (no heavy regex sanitization of all 150 questions upfront)
  const buildPreparedQuestions = useCallback((rawList) => {
    let qs = applyQuestionOverrides(Array.isArray(rawList) ? rawList : []);
    if (settings.shuffleQ) qs = shuffleArray(qs);
    if (settings.shuffleO) {
      qs = qs.map((q) => {
        const rawOpts = Array.isArray(q.options) ? q.options : [];
        const rawExpls = Array.isArray(q.optionExplanations) ? q.optionExplanations : [];
        const ansIdx = typeof q.answer === "number" ? q.answer : 0;
        const opts = rawOpts.map((opt, oi) => ({
          opt,
          correct: oi === ansIdx,
          expl: rawExpls[oi] || "",
        }));
        const shuffled = shuffleArray(opts);
        return {
          ...q,
          options: shuffled.map((o) => o.opt),
          answer: Math.max(0, shuffled.findIndex((o) => o.correct)),
          optionExplanations: shuffled.map((o) => o.expl),
        };
      });
    }
    return qs;
  }, [settings.shuffleQ, settings.shuffleO]);

  const prepared = useMemo(() => buildPreparedQuestions(questions), []);  

  const [preparedList, setPreparedList] = useState(prepared);
  const [editingQIndex, setEditingQIndex] = useState(null);
  const [recheckData, setRecheckData] = useState(null);
  const [visibleReviewCount, setVisibleReviewCount] = useState(15);
  const [showPalette, setShowPalette] = useState(false);
  const scrollContainerRef = useRef(null);
  const quizStartTimeRef = useRef(Date.now());
  const isRecheckOpen = Boolean(recheckData);
  const effectivePaused = paused || isRecheckOpen;
  const resolvedSubjectId = subjectId || settings?.subjectId || (isMath ? "quant" : "");
  const resolvedSubjectName = subjectName || settings?.subjectName || (isMath ? "Quantitative Aptitude" : "");
  const resolvedTopic = topic || settings?.topic || title || "";

  const timePerQ = settings.timePerQ || null;
  const negative = settings.negative || 0;
  const totalTimeSec = settings.totalTimeSec || null;

  const initialIdx = typeof startIdx === "number" && startIdx >= 0 && startIdx < preparedList.length ? startIdx : 0;
  const [idx, setIdx] = useState(initialIdx);

  const initialAnswersArr = useMemo(() => {
    if (Array.isArray(initialAnswers) && initialAnswers.length === preparedList.length) {
      return [...initialAnswers];
    }
    const arr = Array(preparedList.length).fill(null);
    if (Array.isArray(initialAnswers)) {
      for (let i = 0; i < Math.min(initialAnswers.length, arr.length); i++) {
        arr[i] = initialAnswers[i] ?? null;
      }
    }
    return arr;
  }, []);  

  // Mutable ref holds the live answers array so clicking an option never has to clone & diff a 150-item React state array
  const answersRef = useRef(initialAnswersArr);
  const [answers, setAnswers] = useState(initialAnswersArr);

  const initialQuestionTimesArr = useMemo(() => {
    const arr = Array(preparedList.length).fill(0);
    if (Array.isArray(initialQuestionTimes)) {
      for (let i = 0; i < Math.min(initialQuestionTimes.length, arr.length); i++) {
        arr[i] = Math.max(0, Number(initialQuestionTimes[i]) || 0);
      }
    } else {
      for (let i = 0; i < preparedList.length; i++) {
        const qTime = Number(preparedList[i]?.timeTaken ?? preparedList[i]?.time_taken_seconds) || 0;
        if (qTime > 0) arr[i] = qTime;
      }
    }
    return arr;
  }, []);  

  const questionTimesRef = useRef(initialQuestionTimesArr);
  const [questionTimes, setQuestionTimes] = useState(initialQuestionTimesArr);
  const questionEnterTimeRef = useRef(Date.now());
  const [unansweredWarning, setUnansweredWarning] = useState(null);

  const [selected, setSelected] = useState(() => {
    const a = initialAnswersArr[initialIdx];
    return a != null ? a : null;
  });
  const [locked, setLocked] = useState(() => !isExamMode && initialAnswersArr[initialIdx] != null);

  // Sync preparedList if questions prop finishes hydrating, refreshes explanations, or upgrades curated order after mount
  useEffect(() => {
    if (!Array.isArray(questions) || questions.length === 0) return;
    const keyOf = (item, fallback) =>
      String(item?.id || item?.quesId || item?.questionId || item?.shift_id || `idx_${fallback}`).trim();

    if (preparedList.length === 0) {
      const nextPrepared = buildPreparedQuestions(questions);
      setPreparedList(nextPrepared);
      const nextAns = Array(nextPrepared.length).fill(null);
      answersRef.current = nextAns;
      setAnswers(nextAns);
      const nextTimes = Array(nextPrepared.length).fill(0);
      questionTimesRef.current = nextTimes;
      setQuestionTimes(nextTimes);
      questionEnterTimeRef.current = Date.now();
    } else if (questions.length === preparedList.length && !settings.shuffleQ && !settings.shuffleO) {
      // Check if order changed (e.g., resumed paused quiz upgraded to fresh Model/Method order)
      let orderChanged = false;
      for (let i = 0; i < preparedList.length; i++) {
        if (keyOf(preparedList[i], i) !== keyOf(questions[i], i)) {
          orderChanged = true;
          break;
        }
      }

      if (orderChanged) {
        const curAnsByKey = new Map();
        const curTimeByKey = new Map();
        const activeKey = keyOf(preparedList[idx], idx);
        for (let i = 0; i < preparedList.length; i++) {
          const k = keyOf(preparedList[i], i);
          if (answersRef.current[i] !== null && answersRef.current[i] !== undefined) {
            curAnsByKey.set(k, answersRef.current[i]);
          }
          if (Number(questionTimesRef.current[i]) > 0) {
            curTimeByKey.set(k, Number(questionTimesRef.current[i]));
          }
        }
        const nextPrepared = buildPreparedQuestions(questions);
        const remappedAns = nextPrepared.map((nq, i) => {
          const k = keyOf(nq, i);
          return curAnsByKey.has(k) ? curAnsByKey.get(k) : null;
        });
        const remappedTimes = nextPrepared.map((nq, i) => {
          const k = keyOf(nq, i);
          return curTimeByKey.has(k) ? curTimeByKey.get(k) : 0;
        });
        const nextIdx = Math.max(
          0,
          nextPrepared.findIndex((nq, i) => keyOf(nq, i) === activeKey)
        );
        answersRef.current = remappedAns;
        questionTimesRef.current = remappedTimes;
        setPreparedList(nextPrepared);
        setAnswers(remappedAns);
        setQuestionTimes(remappedTimes);
        setIdx(nextIdx);
        const nextSel = remappedAns[nextIdx] ?? null;
        setSelected(nextSel);
        setLocked(!isExamMode && nextSel !== null);
        return;
      }

      let changed = false;
      const merged = preparedList.map((pq, i) => {
        const fq = questions[i];
        if (!fq) return pq;
        if (
          pq.explanation !== fq.explanation ||
          pq.question !== fq.question ||
          pq.formula !== fq.formula ||
          pq.model !== fq.model ||
          pq.methodSignature !== fq.methodSignature ||
          pq.methodLabel !== fq.methodLabel ||
          pq.difficulty !== fq.difficulty
        ) {
          changed = true;
          return {
            ...pq,
            question: fq.question,
            options: fq.options || pq.options,
            explanation: fq.explanation,
            formula: fq.formula ?? pq.formula,
            model: fq.model ?? pq.model,
            modelNumber: fq.modelNumber ?? pq.modelNumber,
            modelOrder: fq.modelOrder ?? pq.modelOrder,
            methodSignature: fq.methodSignature ?? pq.methodSignature,
            methodLabel: fq.methodLabel ?? pq.methodLabel,
            methodClusterRank: fq.methodClusterRank ?? pq.methodClusterRank,
            methodOrder: fq.methodOrder ?? pq.methodOrder,
            difficulty: fq.difficulty ?? pq.difficulty,
            difficultyScore: fq.difficultyScore ?? pq.difficultyScore,
            complexityScore: fq.complexityScore ?? pq.complexityScore,
          };
        }
        return pq;
      });
      if (changed) {
        setPreparedList(merged);
      }
    }
  }, [questions, preparedList, idx, isExamMode, buildPreparedQuestions, settings.shuffleQ, settings.shuffleO]);

  const [finished, setFinished] = useState(false);
  const [isTimeOutModal, setIsTimeOutModal] = useState(false);
  const [isExtraTimeMode, setIsExtraTimeMode] = useState(!!initialIsExtraTimeMode);

  // Live timer ref updated by QuizTimerBadges without re-rendering QuizPlayer
  const timerRef = useRef({
    timeLeft: timePerQ ? (initialTimeLeft != null ? initialTimeLeft : timePerQ) : null,
    totalTimeLeft: totalTimeSec
      ? initialTotalTimeLeft != null
        ? initialTotalTimeLeft
        : initialTimeLeft != null
        ? initialTimeLeft
        : totalTimeSec
      : null,
    extraTimeSec: initialExtraTimeSec || 0,
  });

  // Sanitize only the active question on-demand (WeakMap cached in studyUtils.js -> <0.05ms)
  const rawActiveQ = preparedList[idx];
  const q = useMemo(() => (rawActiveQ ? sanitizeQuestionObj(rawActiveQ) : null), [rawActiveQ]);

  // Background pre-warming: pre-compute explanation steps + KaTeX HTML for current & next 2 questions during idle time
  useEffect(() => {
    if (finished || !preparedList.length) return;
    const timer = setTimeout(() => {
      try {
        const curQ = preparedList[idx] ? sanitizeQuestionObj(preparedList[idx]) : null;
        if (curQ) {
          prewarmQuestionMath(curQ);
          prewarmAnswerExplanation(curQ);
        }
        const nextQ1 = preparedList[idx + 1] ? sanitizeQuestionObj(preparedList[idx + 1]) : null;
        if (nextQ1) {
          prewarmQuestionMath(nextQ1);
          prewarmAnswerExplanation(nextQ1);
        }
        const nextQ2 = preparedList[idx + 2] ? sanitizeQuestionObj(preparedList[idx + 2]) : null;
        if (nextQ2) {
          prewarmQuestionMath(nextQ2);
        }
      } catch {}
    }, 12);
    return () => clearTimeout(timer);
  }, [idx, preparedList, finished]);

  const displayTitle = useMemo(() => {
    let t = (title || "").trim();
    if (!t) return "Quiz";
    t = t
      .replace(/^\[?\s*SSC\s*(?:CGL|CPO)\s*\]?\s*[:·\-]?\s*/i, "")
      .replace(/\s+draft\b/gi, "")
      .trim();
    if (!t) return "Quiz";

    const fullDateMatch = t.match(/\((\d{1,4}[/\-.]\d{1,2}[/\-.]\d{1,4})\)/);
    if (fullDateMatch) {
      const parsed = new Date(fullDateMatch[1]);
      const short = !isNaN(parsed.getTime())
        ? parsed.toLocaleDateString("en-US", { month: "short", day: "numeric" })
        : new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return t.replace(fullDateMatch[0], `(${short})`).trim();
    }

    if (/\([A-Za-z]{3}\s+\d{1,2}\)/.test(t)) {
      return t;
    }

    const short = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return `${t} (${short})`;
  }, [title]);

  useEffect(() => {
    onReady?.(preparedList);
     
  }, []);

  // Notify parent quiz container (e.g., MockFlow / TopicMistakeLog) when Recheck opens/closes
  // so quiz elapsed time freezes while Recheck / Google study time is tracked separately as Focus Time
  const onRecheckPauseChangeRef = useRef(onRecheckPauseChange);
  onRecheckPauseChangeRef.current = onRecheckPauseChange;
  useEffect(() => {
    onRecheckPauseChangeRef.current?.(isRecheckOpen);
    return () => {
      if (isRecheckOpen) {
        onRecheckPauseChangeRef.current?.(false);
      }
    };
  }, [isRecheckOpen]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.__APEX_QUIZ_ACTIVE__ = !finished && !effectivePaused;
    }
    return () => {
      if (typeof window !== "undefined") {
        window.__APEX_QUIZ_ACTIVE__ = false;
      }
    };
  }, [finished, effectivePaused]);

  const stateRef = useRef({
    idx,
    paused: effectivePaused,
    preparedList,
    onStateChange,
    settings,
    timePerQ,
    isExamMode,
    isExtraTimeMode,
  });
  stateRef.current = {
    idx,
    paused: effectivePaused,
    preparedList,
    onStateChange,
    settings,
    timePerQ,
    isExamMode,
    isExtraTimeMode,
  };

  const flushCurrentQuestionTime = useCallback((targetIndex, isAnsweringNow = false) => {
    const now = Date.now();
    const enteredAt = questionEnterTimeRef.current || now;
    questionEnterTimeRef.current = now;
    if (targetIndex < 0 || targetIndex >= questionTimesRef.current.length) return;
    // Only accumulate active thinking time while the question is not already locked in instant mode
    const alreadyLocked = !stateRef.current.isExamMode && answersRef.current[targetIndex] !== null && answersRef.current[targetIndex] !== undefined && !isAnsweringNow;
    if (!alreadyLocked && !stateRef.current.paused) {
      const deltaSec = Math.max(0, Math.round((now - enteredAt) / 1000));
      const prevSec = Number(questionTimesRef.current[targetIndex]) || 0;
      questionTimesRef.current[targetIndex] = isAnsweringNow
        ? Math.max(1, prevSec + deltaSec)
        : prevSec + deltaSec;
    } else if (isAnsweringNow && !questionTimesRef.current[targetIndex]) {
      questionTimesRef.current[targetIndex] = 1;
    }
  }, []);

  // Reset questionEnterTimeRef when pausing/unpausing (or opening/closing Recheck) so away time never inflates quiz speed
  useEffect(() => {
    if (effectivePaused) {
      const now = Date.now();
      const enteredAt = questionEnterTimeRef.current || now;
      const curIdx = stateRef.current.idx;
      const alreadyLocked = !stateRef.current.isExamMode && answersRef.current[curIdx] !== null && answersRef.current[curIdx] !== undefined;
      if (!alreadyLocked && curIdx >= 0 && curIdx < questionTimesRef.current.length) {
        const deltaSec = Math.max(0, Math.round((now - enteredAt) / 1000));
        questionTimesRef.current[curIdx] = (Number(questionTimesRef.current[curIdx]) || 0) + deltaSec;
      }
      const totalQSec = questionTimesRef.current.reduce((acc, v) => acc + (Number(v) || 0), 0);
      stateRef.current.onStateChange?.({
        idx: curIdx,
        currentIndex: curIdx,
        answers: answersRef.current,
        questionTimes: questionTimesRef.current,
        elapsedSeconds: Math.round(totalQSec),
        timeLeft: timerRef.current?.timeLeft,
        totalTimeLeft: timerRef.current?.totalTimeLeft,
        extraTimeSec: timerRef.current?.extraTimeSec || 0,
        isExtraTimeMode: stateRef.current.isExtraTimeMode,
        paused,
      });
    }
    questionEnterTimeRef.current = Date.now();
  }, [effectivePaused, paused]);

  const lockAnswer = useCallback((choice) => {
    const {
      idx: curIdx,
      paused: isPaused,
      onStateChange: notifyState,
      settings: curSettings,
      isExamMode: examMode,
      isExtraTimeMode: curIsExtraTimeMode,
    } = stateRef.current;
    if (isPaused) return;

    const {
      timeLeft: curTimeLeft,
      totalTimeLeft: curTotalTimeLeft,
      extraTimeSec: curExtraTimeSec,
    } = timerRef.current;

    if (choice !== null && choice !== undefined) {
      flushCurrentQuestionTime(curIdx, true);
    } else {
      flushCurrentQuestionTime(curIdx, false);
    }

    // O(1) in-place update on ref for instant <1ms UI state transition
    answersRef.current[curIdx] = choice;
    const nextAnswers = answersRef.current;
    const nextQuestionTimes = questionTimesRef.current;
    setSelected(choice);
    if (!examMode && choice !== null && choice !== undefined) {
      setLocked(true);
    }

    // Clear or update unanswered reminder banner if the user just answered a skipped question
    setUnansweredWarning((prev) => {
      if (!prev) return null;
      const remaining = [];
      for (let i = 0; i < stateRef.current.preparedList.length; i++) {
        if (nextAnswers[i] === null || nextAnswers[i] === undefined) {
          remaining.push(i);
        }
      }
      if (remaining.length === 0) return null;
      return {
        targetIdx: remaining[0],
        count: remaining.length,
        list: remaining.slice(0, 8).map((n) => n + 1),
      };
    });

    if (notifyState) {
      notifyState({
        idx: curIdx,
        currentIndex: curIdx,
        answers: nextAnswers,
        questionTimes: nextQuestionTimes,
        timeLeft: curTimeLeft,
        totalTimeLeft: curTotalTimeLeft,
        extraTimeSec: curExtraTimeSec,
        isExtraTimeMode: curIsExtraTimeMode,
        paused: isPaused,
      });
    } else {
      saveQuizProgress({
        quizId: curSettings?.quizId || curSettings?.sessionId || "active_quiz",
        currentIndex: curIdx,
        idx: curIdx,
        answers: nextAnswers,
        questionTimes: nextQuestionTimes,
        timeLeft: curTimeLeft,
        totalTimeLeft: curTotalTimeLeft,
        extraTimeSec: curExtraTimeSec,
        isExtraTimeMode: curIsExtraTimeMode,
      });
    }
  }, [flushCurrentQuestionTime]);

  const goToQuestion = useCallback((newIdx) => {
    const {
      idx: prevIdx,
      paused: isPaused,
      preparedList: curPrepared,
      onStateChange: notifyState,
      settings: curSettings,
      timePerQ: curTimePerQ,
      isExamMode: examMode,
      isExtraTimeMode: curIsExtraTimeMode,
    } = stateRef.current;
    if (newIdx < 0 || newIdx >= curPrepared.length) return;

    flushCurrentQuestionTime(prevIdx, false);

    const {
      timeLeft: curTimeLeft,
      totalTimeLeft: curTotalTimeLeft,
      extraTimeSec: curExtraTimeSec,
    } = timerRef.current;

    stateRef.current.idx = newIdx;
    questionEnterTimeRef.current = Date.now();
    const nextAnswers = answersRef.current;
    const nextQuestionTimes = questionTimesRef.current;
    const prevAns = nextAnswers[newIdx];
    const hasPrevAns = prevAns !== undefined && prevAns !== null;
    const nextTimeLeft = curTimePerQ ? curTimePerQ : curTimeLeft;

    setIdx(newIdx);
    setSelected(hasPrevAns ? prevAns : null);
    setLocked(!examMode && hasPrevAns);

    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    if (notifyState) {
      notifyState({
        idx: newIdx,
        currentIndex: newIdx,
        answers: nextAnswers,
        questionTimes: nextQuestionTimes,
        timeLeft: nextTimeLeft,
        totalTimeLeft: curTotalTimeLeft,
        extraTimeSec: curExtraTimeSec,
        isExtraTimeMode: curIsExtraTimeMode,
        paused: isPaused,
      });
    } else {
      saveQuizProgress({
        quizId: curSettings?.quizId || curSettings?.sessionId || "active_quiz",
        currentIndex: newIdx,
        idx: newIdx,
        answers: nextAnswers,
        questionTimes: nextQuestionTimes,
        timeLeft: nextTimeLeft,
        totalTimeLeft: curTotalTimeLeft,
        extraTimeSec: curExtraTimeSec,
        isExtraTimeMode: curIsExtraTimeMode,
      });
    }
  }, [flushCurrentQuestionTime]);

  const handleQuestionTimeUp = useCallback(() => {
    const { idx: curIdx, preparedList: curPrepared } = stateRef.current;
    flushCurrentQuestionTime(curIdx, false);
    if (curIdx + 1 < curPrepared.length) {
      goToQuestion(curIdx + 1);
    }
  }, [flushCurrentQuestionTime, goToQuestion]);

  const handleTotalTimeUp = useCallback(() => {
    setIsTimeOutModal(true);
  }, []);

  const handleCloseRecheck = useCallback(() => {
    setRecheckData(null);
  }, []);

  const handleCloseEditModal = useCallback(() => {
    setEditingQIndex(null);
  }, []);

  function finish() {
    flushCurrentQuestionTime(idx, false);
    const finalAnswers = [...answersRef.current];
    const unansweredIndices = [];
    for (let i = 0; i < preparedList.length; i++) {
      if (finalAnswers[i] === null || finalAnswers[i] === undefined) {
        unansweredIndices.push(i);
      }
    }

    // Do NOT allow finishing the quiz if any question was skipped or unanswered
    if (unansweredIndices.length > 0) {
      const firstUnansweredIdx = unansweredIndices[0];
      const qNumbers = unansweredIndices.slice(0, 8).map((n) => n + 1);
      setUnansweredWarning({
        targetIdx: firstUnansweredIdx,
        count: unansweredIndices.length,
        list: qNumbers,
      });
      toast.error(
        unansweredIndices.length === 1
          ? `⚠️ Question #${firstUnansweredIdx + 1} was skipped! Please answer it before finishing the quiz.`
          : `⚠️ ${unansweredIndices.length} questions (${qNumbers.map((n) => `Q${n}`).join(", ")}${unansweredIndices.length > 8 ? "…" : ""}) are unanswered! Taking you to Q${firstUnansweredIdx + 1} now.`
      );
      goToQuestion(firstUnansweredIdx);
      setLocked(false);
      return;
    }

    if (typeof window !== "undefined") {
      window.__APEX_QUIZ_ACTIVE__ = false;
    }
    setUnansweredWarning(null);
    setAnswers(finalAnswers);
    const finalQuestionTimes = preparedList.map((_, i) =>
      Math.max(1, Math.round(Number(questionTimesRef.current[i]) || 1))
    );
    setQuestionTimes(finalQuestionTimes);

    const sanitizedAll = preparedList.map((item, i) => ({
      ...sanitizeQuestionObj(item),
      timeTaken: finalQuestionTimes[i],
      time_taken_seconds: finalQuestionTimes[i],
    }));
    setPreparedList(sanitizedAll);
    setVisibleReviewCount(15);

    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    const wrongQuestions = [];
    for (let i = 0; i < sanitizedAll.length; i++) {
      const userAns = finalAnswers[i];
      if (userAns === null || userAns === undefined) {
        skipped++;
      } else if (userAns === sanitizedAll[i].answer) {
        correct++;
      } else {
        wrong++;
        wrongQuestions.push({
          id: sanitizedAll[i].id,
          question: sanitizedAll[i].question,
          options: sanitizedAll[i].options,
          answer: sanitizedAll[i].answer,
          explanation: sanitizedAll[i].explanation,
          optionExplanations: sanitizedAll[i].optionExplanations || [],
          userAnswer: userAns,
          timeTaken: finalQuestionTimes[i],
          time_taken_seconds: finalQuestionTimes[i],
          exam: sanitizedAll[i].exam || settings?.exam,
          examId: sanitizedAll[i].examId || settings?.examId,
          year: sanitizedAll[i].year === 2026 ? 2026 : 2025,
          questionId: sanitizedAll[i].questionId || sanitizedAll[i].quesId || sanitizedAll[i].shift_id,
          shiftCode: sanitizedAll[i].shiftCode,
          shiftLabel: sanitizedAll[i].shiftLabel || sanitizedAll[i].shift,
          shift: sanitizedAll[i].shift || sanitizedAll[i].shiftLabel,
          shift_id: sanitizedAll[i].shift_id,
          quesId: sanitizedAll[i].quesId || sanitizedAll[i].questionId,
        });
      }
    }
    const score = Number((correct - wrong * negative).toFixed(2));
    const sumQuestionSec = finalQuestionTimes.reduce((acc, s) => acc + s, 0);
    const elapsedSec = Math.max(
      1,
      sumQuestionSec,
      Math.floor((Date.now() - (quizStartTimeRef.current || Date.now())) / 1000) +
        (Number(timerRef.current?.extraTimeSec) || Number(initialExtraTimeSec) || 0)
    );
    setFinished(true);
    onComplete?.({
      correct,
      wrong,
      skipped,
      attempted: correct + wrong,
      total: sanitizedAll.length,
      score,
      negative,
      durationSeconds: elapsedSec,
      questionTimes: finalQuestionTimes,
      prepared: sanitizedAll,
      answers: finalAnswers,
      wrongQuestions,
      status: "completed",
    });
  }

  function handleSaveEditedQuestion(updatedQ) {
    if (editingQIndex == null) return;
    const targetIdx = editingQIndex;
    const nextList = [...preparedList];
    const merged = deepMergeQuestion(nextList[targetIdx], updatedQ);
    nextList[targetIdx] = merged;
    setPreparedList(nextList);

    saveQuestionOverride(nextList[targetIdx], merged);

    if (targetIdx === idx && selected !== null) {
      if (selected >= (nextList[targetIdx].options?.length || 4)) {
        setSelected(null);
        setLocked(false);
      }
    }

    const curAnswers = [...answersRef.current];
    setAnswers(curAnswers);
    onEditQuestion?.(targetIdx, nextList[targetIdx], nextList);
    onStateChange?.({
      prepared: nextList,
      idx,
      answers: curAnswers,
      timeLeft: timerRef.current.timeLeft,
      totalTimeLeft: timerRef.current.totalTimeLeft,
      extraTimeSec: timerRef.current.extraTimeSec,
      isExtraTimeMode,
      paused,
    });
    setEditingQIndex(null);
  }

  if (finished) {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    const wrongQuestions = [];
    for (let i = 0; i < preparedList.length; i++) {
      const userAns = answers[i];
      if (userAns === null || userAns === undefined) {
        skipped++;
      } else if (userAns === preparedList[i].answer) {
        correct++;
      } else {
        wrong++;
        wrongQuestions.push({
          id: preparedList[i].id,
          question: preparedList[i].question,
          options: preparedList[i].options,
          answer: preparedList[i].answer,
          explanation: preparedList[i].explanation,
          optionExplanations: preparedList[i].optionExplanations || [],
          userAnswer: userAns,
          exam: preparedList[i].exam || settings?.exam,
          examId: preparedList[i].examId || settings?.examId,
          year: preparedList[i].year === 2026 ? 2026 : 2025,
          questionId: preparedList[i].questionId || preparedList[i].quesId || preparedList[i].shift_id,
          shiftCode: preparedList[i].shiftCode,
          shiftLabel: preparedList[i].shiftLabel || preparedList[i].shift,
          shift: preparedList[i].shift || preparedList[i].shiftLabel,
          shift_id: preparedList[i].shift_id,
          quesId: preparedList[i].quesId || preparedList[i].questionId,
        });
      }
    }
    const visibleReviewItems = preparedList.slice(0, visibleReviewCount);
    const remainingReviewCount = Math.max(0, preparedList.length - visibleReviewCount);
    return (
      <div className="flex flex-col h-full">
        <div className="px-3.5 py-2.5 border-b border-border bg-card/60 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <span className="text-xs md:text-sm font-semibold text-foreground truncate block">{displayTitle}</span>
            <p className="text-[11px] text-muted-foreground">Quiz Completed · Score &amp; Review</p>
          </div>
          {onClose && (
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer" title="Close">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="flex flex-col items-center py-4 gap-2 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-500/15 flex items-center justify-center shadow-inner">
              <Trophy className="w-7 h-7 text-emerald-500" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Completed &amp; Saved</span>
            </div>
            <p className="text-3xl font-bold tabular-nums">{correct}/{preparedList.length}</p>
            <div className="flex items-center justify-center gap-3 text-xs font-semibold tabular-nums">
              <span className="text-emerald-600 dark:text-emerald-400">✓ {correct} Correct</span>
              <span className="text-rose-600 dark:text-rose-400">✗ {wrong} Wrong</span>
              {skipped > 0 && <span className="text-muted-foreground">• {skipped} Skipped</span>}
            </div>
            {negative > 0 && <p className="text-sm font-semibold tabular-nums">Score: {Number((correct - wrong * negative).toFixed(2))}</p>}
            <p className="text-xs text-muted-foreground">{preparedList.length > 0 ? Math.round((correct / preparedList.length) * 100) : 0}% accuracy · Automatically logged to Quiz Log &amp; Mistakes</p>
          </div>

          {wrong > 0 && onReattemptWrong && (
            <button
              type="button"
              onClick={() => onReattemptWrong(wrongQuestions)}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/5 py-2.5 text-xs sm:text-sm font-semibold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
            >
              <RotateCw className="w-4 h-4" /> Reattempt Wrong Questions ({wrong})
            </button>
          )}

          {visibleReviewItems.map((rawItem, i) => {
            const itemQ = sanitizeQuestionObj(rawItem);
            const userAns = answers[i];
            const isSkipped = userAns === null || userAns === undefined;
            const ok = !isSkipped && userAns === itemQ.answer;
            const qTimeSec = Math.max(
              1,
              Math.round(
                Number(rawItem?.timeTaken ?? rawItem?.time_taken_seconds ?? questionTimes[i]) || 1
              )
            );
            const isSlow = qTimeSec > 30;
            return (
              <div key={i} className="rounded-xl border border-border p-3">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-start gap-2 flex-1 min-w-0">
                    {ok ? (
                      <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    ) : isSkipped ? (
                      <Clock className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <X className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                    )}
                    <QuestionDisplay question={itemQ} questionNumber={i + 1} size="compact" className="flex-1 min-w-0" />
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] tabular-nums border ${
                        isSlow
                          ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/40 font-bold"
                          : "bg-muted/60 text-muted-foreground border-border font-medium"
                      }`}
                      title={isSlow ? "Took more than 30 seconds" : "Time taken on this question"}
                    >
                      <Clock className="w-2.5 h-2.5" />
                      {formatQuestionTime(qTimeSec)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRecheckData({
                          question: itemQ.question,
                          options: itemQ.options,
                          userAnswer: answers[i],
                          markedAnswer: itemQ.answer,
                          explanation: itemQ.explanation || "",
                          subjectId: itemQ.subjectId || itemQ.subject || resolvedSubjectId,
                          subjectName: itemQ.subjectName || resolvedSubjectName,
                          topic: itemQ.topic || resolvedTopic,
                          title,
                          shift: itemQ.shift || itemQ.shiftId,
                          type: "quiz",
                        })
                      }
                      className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors flex items-center gap-1 text-xs cursor-pointer"
                      title="Recheck answer & search Google / Testbook (counted as Focus Time)"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-primary" />
                      <span className="text-[10px] hidden sm:inline font-medium">Recheck</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingQIndex(i)}
                      className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors flex-shrink-0 cursor-pointer"
                      title="Edit this question"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5 ml-6">
                  {itemQ.options.map((opt, oi) => {
                    const isAnswer = oi === itemQ.answer;
                    const picked = answers[i] === oi;
                    return (
                      <div key={oi}>
                        <div
                          className={`text-xs px-2.5 py-1.5 rounded-md font-semibold ${
                            isAnswer
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                              : picked
                              ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                              : "text-muted-foreground"
                          }`}
                        >
                          <span className="font-semibold">{String.fromCharCode(65 + oi)}. </span>
                          <MathRenderer text={typeof opt === "string" ? opt : String(opt ?? "")} inline={true} />
                          {isAnswer && " ✓"}
                          {picked && !isAnswer && " ✗"}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-2 ml-6">
                  <MemoizedAnswerExplanation q={itemQ} />
                </div>
              </div>
            );
          })}

          {remainingReviewCount > 0 && (
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setVisibleReviewCount((c) => c + 25)}
                className="flex-1 rounded-xl border border-border bg-card hover:bg-accent py-2.5 text-xs font-semibold text-foreground transition-colors cursor-pointer"
              >
                Show Next {Math.min(25, remainingReviewCount)} Questions ({remainingReviewCount} remaining)
              </button>
              {remainingReviewCount > 25 && (
                <button
                  type="button"
                  onClick={() => setVisibleReviewCount(preparedList.length)}
                  className="rounded-xl border border-border bg-muted/40 hover:bg-accent px-3 py-2.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  Show All
                </button>
              )}
            </div>
          )}

          <QuestionEditModal
            isOpen={editingQIndex !== null}
            onClose={handleCloseEditModal}
            questionObj={editingQIndex !== null ? preparedList[editingQIndex] : null}
            questionIndex={editingQIndex !== null ? editingQIndex : 0}
            onSave={handleSaveEditedQuestion}
          />

          <QuestionRecheckModal
            isOpen={Boolean(recheckData)}
            onClose={handleCloseRecheck}
            data={recheckData}
          />
        </div>
      </div>
    );
  }

  const isCorrect = locked && selected === q?.answer;

  return (
    <div className="flex flex-col h-full relative">
      {/* ── Single Consolidated Space-Efficient Quiz Header ── */}
      <div className="px-3.5 py-2 border-b border-border bg-card/70 space-y-1.5 shrink-0">
        {/* Top Row (Left to Right): Main Title string (Topic Name + Short Date) */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className="text-xs md:text-sm font-semibold text-foreground truncate">{displayTitle}</span>
          {/* Isolated Active Timer Badges (re-renders only itself once per second) */}
          <QuizTimerBadges
            idx={idx}
            finished={finished}
            locked={locked}
            paused={effectivePaused}
            isTimeOutModal={isTimeOutModal}
            timePerQ={timePerQ}
            totalTimeSec={totalTimeSec}
            initialTimeLeft={initialTimeLeft}
            initialTotalTimeLeft={initialTotalTimeLeft}
            initialExtraTimeSec={initialExtraTimeSec}
            isExtraTimeMode={isExtraTimeMode}
            timerRef={timerRef}
            onQuestionTimeUp={handleQuestionTimeUp}
            onTotalTimeUp={handleTotalTimeUp}
          />
        </div>

        {/* Bottom Row (Left to Right): 'Quiz resumed' (or status) • Q [current]/[total] (done) • 2026 • Actions */}
        <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-border/40 text-[11px]">
          <div className="flex items-center gap-1 min-w-0 text-muted-foreground">
            <span className="truncate max-w-[96px] sm:max-w-none font-medium">{statusLabel || "Quiz in progress"}</span>
            <span className="shrink-0">•</span>
            <button
              type="button"
              onClick={() => setShowPalette((v) => !v)}
              className="font-semibold text-foreground hover:text-primary transition-colors whitespace-nowrap inline-flex items-center gap-1 px-1 py-0.5 rounded-md hover:bg-accent cursor-pointer shrink-0"
              title="Toggle Question Navigator"
            >
              <span>Q {idx + 1}/{preparedList.length}</span>
              <span className="text-[10px] text-muted-foreground font-normal">
                ({answersRef.current.filter((a) => a !== null && a !== undefined).length} done)
              </span>
            </button>
            <span className="shrink-0">•</span>
            <span className="font-bold text-primary tabular-nums shrink-0">2026</span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* [AI Icon Button] */}
            {q && (
              <button
                type="button"
                onClick={() =>
                  setRecheckData({
                    question: q.question,
                    options: q.options,
                    userAnswer: selected,
                    markedAnswer: q.answer,
                    explanation: q.explanation || "",
                    subjectId: q.subjectId || q.subject || resolvedSubjectId,
                    subjectName: q.subjectName || resolvedSubjectName,
                    topic: q.topic || resolvedTopic,
                    title,
                    shift: q.shift || q.shiftId,
                    type: "quiz",
                  })
                }
                className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors flex items-center gap-1 cursor-pointer touch-manipulation"
                title="Recheck answer & search Google / Testbook (counted as Focus Time)"
              >
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span className="text-[10px] hidden sm:inline font-medium">Recheck</span>
              </button>
            )}

            {/* [Edit Icon Button] */}
            <button
              type="button"
              onClick={() => setEditingQIndex(idx)}
              className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer touch-manipulation"
              title="Edit this question"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>

            {/* [Pause / Resume Button - immediately saves progress & adds elapsed time to subject] */}
            {onTogglePause && (
              <button
                type="button"
                onClick={() => onTogglePause(!paused)}
                className={`px-1.5 py-1 rounded-md transition-colors flex items-center gap-1 cursor-pointer touch-manipulation ${
                  paused
                    ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 hover:bg-amber-500/30"
                    : "text-muted-foreground hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-500/10"
                }`}
                title={paused ? "Resume Quiz" : "Pause Quiz & Log Time"}
              >
                {paused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
                <span className="text-[10px] hidden sm:inline font-medium">{paused ? "Resume" : "Pause"}</span>
              </button>
            )}

            {/* [Close/X Button] */}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors ml-0.5 cursor-pointer touch-manipulation"
                title="Close Quiz"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Question Navigator Palette */}
        {showPalette && (
          <div className="pt-2 pb-1 border-t border-border/40">
            <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1.5">
              <span>Jump to question:</span>
              <button
                type="button"
                onClick={() => setShowPalette(false)}
                className="hover:text-foreground cursor-pointer"
              >
                Hide
              </button>
            </div>
            <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto pr-1">
              {preparedList.map((item, qi) => {
                const ans = answersRef.current[qi];
                const isAnswered = ans !== null && ans !== undefined;
                const isCurrent = qi === idx;
                let pillClass = "border-border bg-background text-muted-foreground hover:bg-accent";
                if (isAnswered) {
                  if (!isExamMode) {
                    pillClass =
                      ans === item.answer
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold"
                        : "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold";
                  } else {
                    pillClass = "border-primary/40 bg-primary/15 text-primary font-bold";
                  }
                }
                if (isCurrent) {
                  pillClass += " ring-2 ring-primary/60";
                }
                return (
                  <button
                    key={qi}
                    type="button"
                    onClick={() => {
                      goToQuestion(qi);
                      setShowPalette(false);
                    }}
                    className={`w-6 h-6 rounded-md border text-[10px] flex items-center justify-center transition-all cursor-pointer ${pillClass}`}
                  >
                    {qi + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {paused && (
        <div className="bg-amber-500/12 border-b border-amber-500/25 px-4 py-2 flex items-center justify-between gap-3 text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2">
            <Pause className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="font-semibold">Quiz paused · Timer stopped &amp; progress saved</span>
          </div>
          {onTogglePause && (
            <button
              type="button"
              onClick={() => onTogglePause(false)}
              className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs transition-colors flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <Play className="w-3 h-3 fill-current" /> Resume
            </button>
          )}
        </div>
      )}

      {isTimeOutModal && (
        <div className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border p-5 max-w-sm w-full space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center mx-auto">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base text-foreground">⏰ Time Out!</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Your allotted timer has expired. The session is currently paused. You can manually resume to run extra time or submit now.
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsTimeOutModal(false);
                  setIsExtraTimeMode(true);
                }}
                className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity shadow-sm cursor-pointer"
              >
                Resume &amp; Run Extra Time
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsTimeOutModal(false);
                  finish();
                }}
                className="w-full py-2.5 rounded-xl border border-border bg-muted/30 text-xs font-medium text-foreground hover:bg-accent cursor-pointer"
              >
                Submit Quiz Now
              </button>
            </div>
          </div>
        </div>
      )}

      {unansweredWarning && (
        <div className="bg-rose-500/15 border-b border-rose-500/30 px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-rose-700 dark:text-rose-300">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span className="font-semibold truncate">
              Please complete all skipped questions before finishing ({unansweredWarning.count} left: {unansweredWarning.list.map((n) => `Q${n}`).join(", ")}{unansweredWarning.count > 8 ? "…" : ""})
            </span>
          </div>
          {idx !== unansweredWarning.targetIdx && (
            <button
              type="button"
              onClick={() => goToQuestion(unansweredWarning.targetIdx)}
              className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] shrink-0 cursor-pointer transition-colors"
            >
              Go to Q{unansweredWarning.targetIdx + 1}
            </button>
          )}
        </div>
      )}

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-3 sm:p-4">
        <div className="max-w-3xl mx-auto w-full flex flex-col justify-start">
          {q && (
            <div>
              {/* Memoized Question Card: Reuses DOM nodes across Next/Previous clicks for <2ms transitions */}
              <MemoizedPlayerQuestionCard question={q} questionNumber={idx + 1} />

              {/* Memoized Option Buttons: Isolated from timer re-renders */}
              <div className="space-y-2 sm:space-y-2.5">
                {q.options.map((opt, oi) => {
                  const isAnswer = oi === q.answer;
                  const picked = selected === oi;
                  return (
                    <MemoizedPlayerOptionButton
                      key={oi}
                      index={oi}
                      opt={opt}
                      locked={locked}
                      isExamMode={isExamMode}
                      isAnswer={isAnswer}
                      picked={picked}
                      paused={paused}
                      onSelect={lockAnswer}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {locked && !isExamMode && q && (
            <div className="mt-4 rounded-2xl border border-border/80 bg-card/70 p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <p className={`text-xs font-semibold ${isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                  {isCorrect ? "Correct answer" : selected === null ? "Time up · Skipped" : "Incorrect answer"}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setRecheckData({
                      question: q.question,
                      options: q.options,
                      userAnswer: selected,
                      markedAnswer: q.answer,
                      explanation: q.explanation || "",
                      subjectId: q.subjectId || q.subject || resolvedSubjectId,
                      subjectName: q.subjectName || resolvedSubjectName,
                      topic: q.topic || resolvedTopic,
                      title,
                      shift: q.shift || q.shiftId,
                      type: "quiz",
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-primary/25 bg-primary/8 hover:bg-primary/15 text-primary transition-colors cursor-pointer"
                  title="Recheck answer & search Google / Testbook (counted as Focus Time)"
                >
                  <Sparkles className="w-3 h-3 text-primary" />
                  <span>Recheck</span>
                </button>
              </div>
              <MemoizedAnswerExplanation q={q} />
            </div>
          )}
        </div>
      </div>

      <div className="px-3.5 py-2.5 border-t border-border/80 flex items-center justify-between gap-2 bg-card/95 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-2">
          {idx > 0 && (
            <button
              type="button"
              onClick={() => goToQuestion(idx - 1)}
              disabled={paused}
              className="flex items-center gap-1 rounded-full border border-border bg-background px-3.5 py-2 min-h-[38px] text-xs font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-40 cursor-pointer touch-manipulation active:scale-95 select-none"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Previous
            </button>
          )}
          {!locked && selected === null ? (
            <button
              type="button"
              onClick={() => (idx + 1 < preparedList.length ? goToQuestion(idx + 1) : finish())}
              disabled={paused}
              className="text-xs font-medium text-muted-foreground hover:text-foreground disabled:opacity-40 px-2.5 py-1.5 min-h-[36px] cursor-pointer touch-manipulation select-none"
            >
              Skip
            </button>
          ) : (
            <span className="text-xs text-muted-foreground hidden sm:inline">Answered</span>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <span className="text-xs text-muted-foreground tabular-nums hidden xs:inline">{Math.round(((idx + 1) / preparedList.length) * 100)}%</span>

          {unansweredWarning && selected !== null && idx !== unansweredWarning.targetIdx && (
            <button
              type="button"
              onClick={() => goToQuestion(unansweredWarning.targetIdx)}
              disabled={paused}
              className="flex items-center gap-1 rounded-full bg-amber-500 hover:bg-amber-600 text-white px-3.5 py-2 min-h-[38px] text-xs font-bold transition-colors disabled:opacity-40 cursor-pointer touch-manipulation active:scale-95 select-none"
            >
              Next Skipped (Q{unansweredWarning.targetIdx + 1}) <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}

          {preparedList.length > 0 && answersRef.current.every((a) => a !== null && a !== undefined) ? (
            <button
              type="button"
              id="quiz-finish-and-save-btn"
              onClick={finish}
              disabled={paused}
              className="flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white px-5 py-2 min-h-[38px] text-xs font-bold shadow-sm transition-all disabled:opacity-40 cursor-pointer touch-manipulation select-none"
            >
              <CheckCircle2 className="w-4 h-4" /> Submit Quiz
            </button>
          ) : idx + 1 < preparedList.length ? (
            <button
              type="button"
              onClick={() => goToQuestion(idx + 1)}
              disabled={paused}
              className="flex items-center gap-1 rounded-full bg-primary text-primary-foreground px-4.5 py-2 min-h-[38px] text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 cursor-pointer touch-manipulation active:scale-95 select-none"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              id="quiz-finish-and-save-btn"
              onClick={finish}
              disabled={paused}
              className="flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white px-5 py-2 min-h-[38px] text-xs font-bold shadow-sm transition-all disabled:opacity-40 cursor-pointer touch-manipulation select-none"
            >
              <CheckCircle2 className="w-4 h-4" /> Submit Quiz
            </button>
          )}
        </div>
      </div>

      {editingQIndex !== null && (
        <QuestionEditModal
          isOpen={editingQIndex !== null}
          onClose={handleCloseEditModal}
          questionObj={editingQIndex !== null ? preparedList[editingQIndex] : null}
          questionIndex={editingQIndex !== null ? editingQIndex : 0}
          onSave={handleSaveEditedQuestion}
        />
      )}

      <QuestionRecheckModal
        isOpen={Boolean(recheckData)}
        onClose={handleCloseRecheck}
        data={recheckData}
      />
    </div>
  );
}
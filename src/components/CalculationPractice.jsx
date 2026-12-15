import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calculator,
  Play,
  Pause,
  RotateCw,
  Flame,
  Clock,
  AlertCircle,
  Trash2,
  Check,
  ChevronDown,
  Delete,
  CornerDownLeft,
  X,
  Trophy,
  Sparkles,
  Target,
  BookOpen,
} from "lucide-react";
import { QuestionRecheckModal } from "@/components/QuestionRecheckModal";
import { SpeedMathConfigModal } from "@/components/SpeedMathConfigModal";
import { CalculationNotesModal } from "@/components/CalculationNotesModal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DIGIT_OPTIONS,
  OPERATION_OPTIONS,
  SPEED_MATH_MODULES,
  generateCalculationSet,
  generateSpeedMathSet,
  validateCalcAnswer,
} from "@/lib/calcEngine";
import {
  getCalcMistakes,
  addCalcMistakes,
  resolveCalcMistakesByEquations,
  removeCalcMistake,
  clearResolvedCalcMistakes,
  saveCalcSession,
  getCalcHistory,
  getSpeedMathConfigs,
  saveSpeedMathSession,
  getSpeedMathHistory,
  getSpeedMathModuleStats,
} from "@/lib/calcStorage";
import { upsertSession } from "@/lib/storage";
import { formatDuration, getTodayKey } from "@/lib/studyUtils";
import { toast } from "@/components/ui/use-toast";

export function CalculationPractice() {
  // Speed Math modal configuration state
  const [activeConfigModule, setActiveConfigModule] = useState(null);
  const [activeNotesTopic, setActiveNotesTopic] = useState(null);
  const [speedConfigs, setSpeedConfigs] = useState(() => getSpeedMathConfigs());

  // Standard Arithmetic Setup state
  const [arithmeticOpen, setArithmeticOpen] = useState(false);
  const [digitId, setDigitId] = useState("2");
  const [selectedOps, setSelectedOps] = useState([
    "addition",
    "subtraction",
    "multiplication",
    "division",
  ]);
  const [questionCount, setQuestionCount] = useState(20);

  // Active Session state
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionMode, setSessionMode] = useState("speed_math"); // "speed_math" | "arithmetic"
  const [activeModuleId, setActiveModuleId] = useState(null);
  const [activeModuleConfig, setActiveModuleConfig] = useState(null);

  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInputs, setUserInputs] = useState({});
  const [questionResults, setQuestionResults] = useState({});
  const [currentInput, setCurrentInput] = useState("");
  const [qStartTime, setQStartTime] = useState(Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isReattemptMode, setIsReattemptMode] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Feedback animation state
  const [feedback, setFeedback] = useState(null); // { type: "correct" | "wrong", msg: string }

  // Mistake modal and module logs state
  const [mistakesTick, setMistakesTick] = useState(0);
  const [showMistakesModal, setShowMistakesModal] = useState(false);
  const [openModuleLogs, setOpenModuleLogs] = useState(() => new Set());
  const [historyOpen, setHistoryOpen] = useState(true);
  const [recheckData, setRecheckData] = useState(null);

  useEffect(() => {
    let debounceTimer;
    const handleStorage = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        setSpeedConfigs(getSpeedMathConfigs());
        setMistakesTick((t) => t + 1);
      }, 100);
    };
    window.addEventListener("ssc-storage", handleStorage);
    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener("ssc-storage", handleStorage);
    };
  }, []);

  function toggleModuleLogs(moduleId) {
    setOpenModuleLogs((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  }

  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const sessionActiveRef = useRef(false);
  const isCompletedRef = useRef(false);
  const isPausedRef = useRef(false);
  const sessionModeRef = useRef("speed_math");
  const activeModuleIdRef = useRef(null);
  const digitIdRef = useRef("2");
  const sessionStartTimeRef = useRef(Date.now());
  const activeRunStartRef = useRef(null);
  const calcLoggedByDateRef = useRef({});
  const calcTotalElapsedRef = useRef(0);

  useEffect(() => {
    sessionActiveRef.current = sessionActive;
    isCompletedRef.current = isCompleted;
    isPausedRef.current = isPaused;
    sessionModeRef.current = sessionMode;
    activeModuleIdRef.current = activeModuleId;
    digitIdRef.current = digitId;
  }, [sessionActive, isCompleted, isPaused, sessionMode, activeModuleId, digitId]);

  function getCalcSessionTitle() {
    return sessionModeRef.current === "speed_math" && activeModuleIdRef.current
      ? `Speed Math (${SPEED_MATH_MODULES.find((m) => m.id === activeModuleIdRef.current)?.shortTitle || "Core Values"})`
      : `Speed Math (${DIGIT_OPTIONS.find((d) => d.id === digitIdRef.current)?.label || "Calculation"})`;
  }

  function flushCalcActiveTime({ pauseAfter = false, completed = false } = {}) {
    const now = Date.now();
    const today = getTodayKey();
    let deltaSec = 0;

    if (activeRunStartRef.current != null) {
      deltaSec = Math.max(0, Math.round((now - activeRunStartRef.current) / 1000));
      activeRunStartRef.current = pauseAfter || completed ? null : now;
    }

    if (deltaSec > 0) {
      calcTotalElapsedRef.current += deltaSec;
      calcLoggedByDateRef.current[today] = (Number(calcLoggedByDateRef.current[today]) || 0) + deltaSec;
    }

    const todaySec = Number(calcLoggedByDateRef.current[today]) || 0;
    if (todaySec >= 1) {
      const startMs = sessionStartTimeRef.current || now;
      try {
        upsertSession({
          id: `calc_run_${startMs}_${today}`,
          task_id: `calc-${startMs}`,
          task_title: getCalcSessionTitle(),
          subject_id: "quant",
          subject_name: "Quantitative Aptitude",
          topic: "Speed Math & Calculations",
          duration_seconds: todaySec,
          session_type: "study",
          quiz_status: completed ? "completed" : "paused",
          date: today,
          started_at: new Date(startMs).toISOString(),
        });
      } catch (e) {
        console.warn("Calculation session save error:", e);
      }
    }
    return calcTotalElapsedRef.current;
  }

  function togglePauseCalc(nextPaused) {
    const target = typeof nextPaused === "boolean" ? nextPaused : !isPausedRef.current;
    if (target) {
      flushCalcActiveTime({ pauseAfter: true, completed: false });
      setElapsedSeconds(calcTotalElapsedRef.current);
      isPausedRef.current = true;
      setIsPaused(true);
    } else {
      activeRunStartRef.current = Date.now();
      isPausedRef.current = false;
      setIsPaused(false);
    }
  }

  // Load mistakes and history
  const allMistakes = useMemo(() => getCalcMistakes(), [mistakesTick, sessionActive]);
  const pendingMistakes = useMemo(
    () => allMistakes.filter((m) => m.status !== "resolved"),
    [allMistakes]
  );
  const calcHistory = useMemo(() => getCalcHistory(), [mistakesTick, sessionActive]);
  const speedHistory = useMemo(() => getSpeedMathHistory(), [mistakesTick, sessionActive]);

  // Freeze calculation timer while Recheck modal / Google search is open so Focus Time is never double-counted
  const recheckPausedCalcRef = useRef(false);
  const isRecheckOpen = Boolean(recheckData);
  useEffect(() => {
    if (isRecheckOpen) {
      if (sessionActiveRef.current && !isCompletedRef.current && !isPausedRef.current && !recheckPausedCalcRef.current) {
        flushCalcActiveTime({ pauseAfter: true, completed: false });
        setElapsedSeconds(calcTotalElapsedRef.current);
        recheckPausedCalcRef.current = true;
      }
    } else if (recheckPausedCalcRef.current) {
      recheckPausedCalcRef.current = false;
      if (sessionActiveRef.current && !isCompletedRef.current && !isPausedRef.current) {
        activeRunStartRef.current = Date.now();
      }
    }
  }, [isRecheckOpen]);

  // Session live timer (epoch-based so background throttling never drops seconds)
  useEffect(() => {
    if (sessionActive && !isCompleted && !isPaused && !isRecheckOpen) {
      if (activeRunStartRef.current == null) {
        activeRunStartRef.current = Date.now();
      }
      timerRef.current = setInterval(() => {
        if (activeRunStartRef.current != null) {
          const live = calcTotalElapsedRef.current + Math.max(0, Math.round((Date.now() - activeRunStartRef.current) / 1000));
          setElapsedSeconds(live);
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sessionActive, isCompleted, isPaused, isRecheckOpen]);

  // Flush elapsed time on tab backgrounding, pagehide, and component unmount
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "hidden" && sessionActiveRef.current && !isCompletedRef.current) {
        flushCalcActiveTime({ pauseAfter: isPausedRef.current, completed: false });
      }
    };
    const handlePageHide = () => {
      if (sessionActiveRef.current && !isCompletedRef.current) {
        flushCalcActiveTime({ pauseAfter: true, completed: false });
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pagehide", handlePageHide);
      if (sessionActiveRef.current && !isCompletedRef.current) {
        flushCalcActiveTime({ pauseAfter: true, completed: false });
      }
    };
  }, []);

  // Focus input automatically on step change
  useEffect(() => {
    if (sessionActive && !isCompleted) {
      setCurrentInput("");
      setQStartTime(Date.now());
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  }, [currentIndex, sessionActive, isCompleted]);

  function toggleOp(opId) {
    if (selectedOps.includes(opId)) {
      if (selectedOps.length === 1) {
        toast({ title: "Please select at least one operation." });
        return;
      }
      setSelectedOps(selectedOps.filter((o) => o !== opId));
    } else {
      setSelectedOps([...selectedOps, opId]);
    }
  }

  /* ─────────────────────────────────────────────────────────────
     START SPEED MATH PRACTICE
  ───────────────────────────────────────────────────────────── */
  function handleStartSpeedMath(moduleId, config) {
    setActiveConfigModule(null);
    setSpeedConfigs(getSpeedMathConfigs());

    const qs = generateSpeedMathSet({
      moduleId,
      config,
      count: config?.count || 20,
    });

    if (!qs.length) {
      toast({ title: "Could not generate questions for this module." });
      return;
    }

    const startNow = Date.now();
    sessionStartTimeRef.current = startNow;
    activeRunStartRef.current = startNow;
    calcLoggedByDateRef.current = {};
    calcTotalElapsedRef.current = 0;
    setSessionMode("speed_math");
    setActiveModuleId(moduleId);
    setActiveModuleConfig(config);
    setSessionQuestions(qs);
    setCurrentIndex(0);
    setUserInputs({});
    setQuestionResults({});
    setCurrentInput("");
    setElapsedSeconds(0);
    setQStartTime(startNow);
    setStreak(0);
    setMaxStreak(0);
    setIsCompleted(false);
    setIsReattemptMode(false);
    setIsPaused(false);
    setSessionActive(true);
    setFeedback(null);
  }

  /* ─────────────────────────────────────────────────────────────
     START STANDARD ARITHMETIC PRACTICE
  ───────────────────────────────────────────────────────────── */
  function startArithmeticPractice(customQuestions = null, isReattempt = false) {
    let qs = customQuestions;
    if (!qs || !qs.length) {
      qs = generateCalculationSet({
        digitId,
        selectedOperations: selectedOps,
        count: questionCount,
        ensureNonRepeatDaily: true,
      });
    }

    if (!qs.length) {
      toast({ title: "Could not generate calculations. Please try again." });
      return;
    }

    const startNow = Date.now();
    sessionStartTimeRef.current = startNow;
    activeRunStartRef.current = startNow;
    calcLoggedByDateRef.current = {};
    calcTotalElapsedRef.current = 0;
    setSessionMode("arithmetic");
    setActiveModuleId(null);
    setActiveModuleConfig(null);
    setSessionQuestions(qs);
    setCurrentIndex(0);
    setUserInputs({});
    setQuestionResults({});
    setCurrentInput("");
    setElapsedSeconds(0);
    setQStartTime(startNow);
    setStreak(0);
    setMaxStreak(0);
    setIsCompleted(false);
    setIsReattemptMode(isReattempt);
    setIsPaused(false);
    setSessionActive(true);
    setFeedback(null);
  }

  /* ─────────────────────────────────────────────────────────────
     REATTEMPT MISTAKES
  ───────────────────────────────────────────────────────────── */
  function handleReattemptMistakes() {
    if (pendingMistakes.length === 0) {
      toast({ title: "No pending mistakes to reattempt! 🎉" });
      return;
    }
    const mistakeQuestions = pendingMistakes.map((m, idx) => ({
      id: `mistake_q_${m.id}_${idx}`,
      key: m.key || `${m.num1}_${m.operator}_${m.num2}`,
      num1: m.num1,
      num2: m.num2,
      operator: m.operator,
      operatorSymbol: m.operatorSymbol || "+",
      displayPrompt: m.displayPrompt || m.equation || `${m.num1} ${m.operatorSymbol || "+"} ${m.num2}`,
      correctAnswer: m.correctAnswer,
      correctAnswerStr: String(m.correctAnswer),
      digitType: m.digitType || "2-digit",
      operationType: m.operationType || "addition",
      explanation: m.explanation || `${m.equation || `${m.num1} ${m.operatorSymbol || "+"} ${m.num2}`} = ${m.correctAnswer}`,
      moduleType: m.moduleType || "arithmetic",
    }));
    startArithmeticPractice(mistakeQuestions, true);
  }

  /* ─────────────────────────────────────────────────────────────
     SUBMIT ANSWER (WITH FULL DECIMAL POINT '.' AND SYMBOL SUPPORT)
  ───────────────────────────────────────────────────────────── */
  function handleSubmitAnswer(valToSubmit = currentInput) {
    if (valToSubmit === "" || valToSubmit == null) return;
    const currentQ = sessionQuestions[currentIndex];
    if (!currentQ) return;

    const timeSpent = (Date.now() - qStartTime) / 1000;
    const validation = validateCalcAnswer(valToSubmit, currentQ);
    const isCorrect = validation.isCorrect;

    // Update streak & feedback
    if (isCorrect) {
      setStreak((s) => {
        const next = s + 1;
        if (next > maxStreak) setMaxStreak(next);
        return next;
      });
      setFeedback({ type: "correct", msg: "Correct! ✓" });
    } else {
      setStreak(0);
      setFeedback({
        type: "wrong",
        msg: `Answer: ${currentQ.correctAnswerStr || currentQ.correctAnswer}`,
      });
    }

    const updatedResults = {
      ...questionResults,
      [currentIndex]: {
        isCorrect,
        userAnswer: valToSubmit,
        correctAnswer: currentQ.correctAnswerStr || currentQ.correctAnswer,
        timeSpent,
        question: currentQ,
      },
    };
    setQuestionResults(updatedResults);
    setUserInputs({ ...userInputs, [currentIndex]: valToSubmit });

    // Rapid transition with feedback
    setTimeout(() => {
      setFeedback(null);
      if (currentIndex + 1 < sessionQuestions.length) {
        setCurrentIndex((i) => i + 1);
      } else {
        finishSession(updatedResults);
      }
    }, 450);
  }

  function handleSkip() {
    const currentQ = sessionQuestions[currentIndex];
    if (!currentQ) return;
    const timeSpent = (Date.now() - qStartTime) / 1000;

    setStreak(0);
    const updatedResults = {
      ...questionResults,
      [currentIndex]: {
        isCorrect: false,
        skipped: true,
        userAnswer: null,
        correctAnswer: currentQ.correctAnswerStr || currentQ.correctAnswer,
        timeSpent,
        question: currentQ,
      },
    };
    setQuestionResults(updatedResults);
    setUserInputs({ ...userInputs, [currentIndex]: "Skipped" });

    if (currentIndex + 1 < sessionQuestions.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      finishSession(updatedResults);
    }
  }

  function finishSession(finalResults) {
    setIsCompleted(true);
    const total = sessionQuestions.length;
    let correctCount = 0;
    const mistakesToLog = [];
    const correctEquationKeys = [];

    Object.keys(finalResults).forEach((idx) => {
      const res = finalResults[idx];
      if (res.isCorrect) {
        correctCount++;
        correctEquationKeys.push(res.question.key);
      } else {
        mistakesToLog.push({
          key: res.question.key,
          equation: res.question.displayPrompt || `${res.question.num1} ${res.question.operatorSymbol} ${res.question.num2}`,
          num1: res.question.num1,
          num2: res.question.num2,
          operator: res.question.operator,
          operatorSymbol: res.question.operatorSymbol,
          displayPrompt: res.question.displayPrompt,
          correctAnswer: res.question.correctAnswerStr || res.question.correctAnswer,
          userAnswer: res.userAnswer,
          digitType: res.question.digitType || res.question.subType || "Speed Math",
          operationType: res.question.operationType || res.question.moduleType || "speed_math",
          moduleType: res.question.moduleType,
          explanation: res.question.explanation,
        });
      }
    });

    const finalElapsedSeconds = flushCalcActiveTime({ pauseAfter: true, completed: true });
    setElapsedSeconds(finalElapsedSeconds);
    const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const avgSpeed = total > 0 ? Number((finalElapsedSeconds / total).toFixed(1)) : 0;

    // Log mistakes to storage
    if (mistakesToLog.length > 0) {
      addCalcMistakes(mistakesToLog);
    }

    // Resolve successfully reattempted mistakes
    if (correctEquationKeys.length > 0) {
      resolveCalcMistakesByEquations(correctEquationKeys);
    }

    // Save session record based on mode
    if (sessionMode === "speed_math" && activeModuleId) {
      const mod = SPEED_MATH_MODULES.find((m) => m.id === activeModuleId);
      saveSpeedMathSession({
        moduleId: activeModuleId,
        moduleTitle: mod?.title || activeModuleId,
        totalQuestions: total,
        correct: correctCount,
        accuracy,
        durationSeconds: finalElapsedSeconds,
        avgSpeedSeconds: avgSpeed,
        config: activeModuleConfig,
      });
    } else {
      saveCalcSession({
        totalQuestions: total,
        correct: correctCount,
        accuracy,
        durationSeconds: finalElapsedSeconds,
        avgSpeedSeconds: avgSpeed,
        digitId,
        digitLabel: DIGIT_OPTIONS.find((d) => d.id === digitId)?.label || "2 Digits",
        operations: selectedOps,
        isReattempt: isReattemptMode,
      });
    }

    setMistakesTick((t) => t + 1);
  }

  function handleExitSession() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (!isCompletedRef.current) {
      flushCalcActiveTime({ pauseAfter: true, completed: false });
    }
    activeRunStartRef.current = null;
    calcLoggedByDateRef.current = {};
    calcTotalElapsedRef.current = 0;
    setIsPaused(false);
    setIsCompleted(false);
    setSessionActive(false);
    setActiveModuleId(null);
    setActiveModuleConfig(null);
    setSessionQuestions([]);
    setCurrentIndex(0);
    setUserInputs({});
    setQuestionResults({});
    setCurrentInput("");
    setFeedback(null);
    setIsReattemptMode(false);
    setElapsedSeconds(0);
  }

  /* ─────────────────────────────────────────────────────────────
     KEYPAD HANDLER (INCLUDES '.' DECIMAL POINT & '/' FRACTION)
  ───────────────────────────────────────────────────────────── */
  function handleKeypadPress(val) {
    if (val === "backspace") {
      setCurrentInput((prev) => prev.slice(0, -1));
    } else if (val === "clear") {
      setCurrentInput("");
    } else if (val === "submit") {
      handleSubmitAnswer();
    } else if (val === ".") {
      // Allow only one decimal point
      if (!currentInput.includes(".")) {
        setCurrentInput((prev) => (prev === "" ? "0." : prev + "."));
      }
    } else if (val === "/") {
      if (!currentInput.includes("/")) {
        setCurrentInput((prev) => prev + "/");
      }
    } else if (val === "%") {
      if (!currentInput.includes("%")) {
        setCurrentInput((prev) => prev + "%");
      }
    } else {
      if (currentInput.length < 10) {
        setCurrentInput((prev) => prev + val);
      }
    }
  }

  const currentQ = sessionQuestions[currentIndex];

  /* ─────────────────────────────────────────────────────────────
     RENDER: COMPLETED SESSION SUMMARY
  ───────────────────────────────────────────────────────────── */
  if (sessionActive && isCompleted) {
    const total = sessionQuestions.length;
    const correctCount = Object.values(questionResults).filter((r) => r.isCorrect).length;
    const wrongCount = Object.values(questionResults).filter((r) => !r.isCorrect && !r.skipped).length;
    const skippedCount = Object.values(questionResults).filter((r) => r.skipped).length;
    const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const avgSpeed = total > 0 ? (elapsedSeconds / total).toFixed(1) : 0;

    return (
      <div className="space-y-3">
        <div className="rounded-xl border border-border bg-card p-3.5 sm:p-4 text-center shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-2">
            <Trophy className="w-5 h-5" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-foreground">Practice Completed!</h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {sessionMode === "speed_math"
              ? `${SPEED_MATH_MODULES.find((m) => m.id === activeModuleId)?.title || "Speed Math"} Performance`
              : isReattemptMode
              ? "Mistake Reattempt Summary"
              : "Speed Calculation Performance"}{" "}
            · Logged to Focus Time
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 my-3">
            <div className="rounded-lg border border-border/80 bg-background/60 p-2">
              <p className="text-[9px] uppercase font-semibold text-muted-foreground">Score</p>
              <p className="text-base font-bold text-foreground mt-0.5 tabular-nums">
                {correctCount}<span className="text-[10px] text-muted-foreground">/{total}</span>
              </p>
            </div>
            <div className="rounded-lg border border-border/80 bg-background/60 p-2">
              <p className="text-[9px] uppercase font-semibold text-muted-foreground">Accuracy</p>
              <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums">
                {accuracy}%
              </p>
            </div>
            <div className="rounded-lg border border-border/80 bg-background/60 p-2">
              <p className="text-[9px] uppercase font-semibold text-muted-foreground">Avg Speed</p>
              <p className="text-base font-bold text-primary mt-0.5 tabular-nums">
                {avgSpeed}s
              </p>
            </div>
            <div className="rounded-lg border border-border/80 bg-background/60 p-2">
              <p className="text-[9px] uppercase font-semibold text-muted-foreground">Focus Time</p>
              <p className="text-base font-bold text-foreground mt-0.5 tabular-nums">
                {formatDuration(elapsedSeconds)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-1.5 pt-1 flex-wrap">
            <button
              onClick={() => {
                if (sessionMode === "speed_math" && activeModuleId) {
                  handleStartSpeedMath(activeModuleId, activeModuleConfig);
                } else {
                  startArithmeticPractice();
                }
              }}
              className="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 flex items-center gap-1.5 shadow-xs transition-all"
            >
              <RotateCw className="w-3.5 h-3.5" /> Practice Again
            </button>
            {wrongCount + skippedCount > 0 && (
              <button
                onClick={handleReattemptMistakes}
                className="px-3.5 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-500/20 flex items-center gap-1.5 transition-all"
              >
                <AlertCircle className="w-3.5 h-3.5" /> Reattempt ({wrongCount + skippedCount})
              </button>
            )}
            <button
              onClick={handleExitSession}
              className="px-3.5 py-1.5 rounded-lg border border-border text-foreground text-xs font-medium hover:bg-accent transition-all cursor-pointer"
            >
              Back to Speed Math
            </button>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="rounded-xl border border-border bg-card p-3 space-y-2 shadow-xs">
          <p className="text-xs font-semibold text-foreground">Question Breakdown</p>
          <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
            {sessionQuestions.map((q, idx) => {
              const res = questionResults[idx];
              const isCor = res?.isCorrect;
              const skipped = res?.skipped;
              const display = q.displayPrompt || `${q.num1} ${q.operatorSymbol} ${q.num2}`;

              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between p-2 rounded-lg border text-xs ${
                    isCor
                      ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-950 dark:text-emerald-200"
                      : skipped
                      ? "border-amber-500/20 bg-amber-500/5 text-amber-950 dark:text-amber-200"
                      : "border-rose-500/20 bg-rose-500/5 text-rose-950 dark:text-rose-200"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-muted-foreground w-4">
                      {idx + 1}.
                    </span>
                    <span className="font-semibold text-foreground tracking-wide font-mono">
                      {display} = {q.correctAnswerStr || q.correctAnswer}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {!isCor && !skipped && (
                      <span className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                        Your ans: {res?.userAnswer} ✗
                      </span>
                    )}
                    {skipped && (
                      <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                        Skipped
                      </span>
                    )}
                    {isCor && (
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium font-mono">
                        {res?.timeSpent?.toFixed(1)}s ✓
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setRecheckData({
                          question: `${display} = ?`,
                          userAnswer: res?.userAnswer ?? (skipped ? "Skipped" : "Not answered"),
                          markedAnswer: q.correctAnswerStr || q.correctAnswer,
                          explanation: q.explanation || `${display} = ${q.correctAnswerStr || q.correctAnswer}`,
                          subjectId: "quant",
                          subjectName: "Quantitative Aptitude",
                          topic: "Calculation Practice",
                          type: "calculation",
                        })
                      }
                      className="px-2 py-0.5 rounded-md border border-primary/30 bg-primary/5 hover:bg-primary/15 text-primary text-[10px] font-semibold flex items-center gap-1 transition-all"
                      title="Recheck answer & search Google / Testbook (counted as Focus Time)"
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>Recheck</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  /* ─────────────────────────────────────────────────────────────
     RENDER: ACTIVE PRACTICE SESSION SCREEN (FLASHCARD / RAPID INPUT)
  ───────────────────────────────────────────────────────────── */
  if (sessionActive && !isCompleted && currentQ) {
    const progressPercent = ((currentIndex + 1) / sessionQuestions.length) * 100;
    const currentDisplayPrompt = currentQ.displayPrompt || `${currentQ.num1} ${currentQ.operatorSymbol} ${currentQ.num2}`;

    return (
      <div className="space-y-2.5 max-w-lg mx-auto">
        {/* Header bar - Compact */}
        <div className="flex items-center justify-between bg-card border border-border/80 rounded-xl px-3 py-2 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-foreground tabular-nums">
              Q{currentIndex + 1} / {sessionQuestions.length}
            </span>
            {streak > 1 && (
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-orange-500 bg-orange-500/10 px-1.5 py-0.5 rounded-md animate-pulse">
                <Flame className="w-2.5 h-2.5 fill-orange-500" /> {streak} Streak
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() =>
                setRecheckData({
                  question: `${currentDisplayPrompt} = ?`,
                  userAnswer: currentInput ? currentInput : "In progress",
                  markedAnswer: currentQ.correctAnswerStr || currentQ.correctAnswer,
                  explanation: currentQ.explanation || `${currentDisplayPrompt} = ${currentQ.correctAnswerStr || currentQ.correctAnswer}`,
                  subjectId: "quant",
                  subjectName: "Quantitative Aptitude",
                  topic: "Calculation Practice",
                  type: "calculation",
                })
              }
              className="p-1 rounded-lg border border-border/80 bg-background/80 hover:bg-accent text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 text-[10px] font-medium cursor-pointer"
              title="Recheck answer & search Google / Testbook (counted as Focus Time)"
            >
              <Sparkles className="w-3 h-3 text-primary" />
              <span className="hidden sm:inline">Recheck</span>
            </button>
            <button
              type="button"
              onClick={() => togglePauseCalc()}
              className={`p-1 rounded-lg border text-[10px] font-medium transition-colors flex items-center gap-1 cursor-pointer ${
                isPaused
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background/80 border-border/80 hover:bg-accent text-muted-foreground hover:text-foreground"
              }`}
              title={isPaused ? "Resume timer" : "Pause timer"}
            >
              {isPaused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
              <span className="hidden sm:inline">{isPaused ? "Resume" : "Pause"}</span>
            </button>
            <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1 tabular-nums px-1">
              <Clock className="w-3.5 h-3.5 text-primary" /> {formatDuration(elapsedSeconds)}
            </span>
            <button
              type="button"
              onClick={handleExitSession}
              className="px-2 py-1 rounded-lg border border-border/80 bg-background/80 hover:bg-rose-500/10 hover:text-rose-500 text-muted-foreground text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
              title="Cancel / Exit practice"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cancel</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-muted/60 h-1 rounded-full overflow-hidden">
          <div
            className="bg-primary h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Flashcard / Math Problem Card (FILL-UPS ONLY) */}
        <div className="relative rounded-xl border border-border bg-card p-4 sm:p-6 flex flex-col items-center justify-center text-center shadow-xs overflow-hidden min-h-[140px] sm:min-h-[160px]">
          {/* Paused Screen Overlay */}
          {isPaused && (
            <div className="absolute inset-0 bg-background/95 backdrop-blur-xs flex flex-col items-center justify-center z-20 p-4 text-center rounded-xl animate-in fade-in duration-150">
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-2">
                <Pause className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-foreground">Practice Paused</h3>
              <p className="text-xs text-muted-foreground mt-0.5 mb-3">
                Timer is paused. You can resume anytime or exit.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePauseCalc(false)}
                  className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" /> Resume Practice
                </button>
                <button
                  type="button"
                  onClick={handleExitSession}
                  className="px-3.5 py-2 rounded-xl border border-border hover:bg-muted text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  Exit & Cancel
                </button>
              </div>
            </div>
          )}

          <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1.5">
            {currentQ.subType || currentQ.moduleType || "Speed Math"}
          </span>

          <div className="flex items-center justify-center gap-2 sm:gap-3 my-1 flex-wrap">
            <span className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground tabular-nums font-mono">
              {currentDisplayPrompt}
            </span>
            <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-muted-foreground">
              =
            </span>
            <div className="min-w-[70px] sm:min-w-[90px] md:min-w-[110px] h-10 sm:h-12 md:h-14 rounded-lg border-2 border-primary/60 bg-background flex items-center justify-center px-2.5 shadow-inner">
              <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground font-mono tabular-nums">
                {currentInput || "?"}
              </span>
            </div>
          </div>

          {/* Feedback overlay */}
          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className={`absolute inset-0 flex items-center justify-center font-bold text-base sm:text-lg backdrop-blur-xs z-10 ${
                  feedback.type === "correct"
                    ? "bg-emerald-500/90 text-white"
                    : "bg-rose-500/90 text-white"
                }`}
              >
                {feedback.msg}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Physical keyboard input field supporting decimals, negative, fractions */}
          <input
            ref={inputRef}
            type="text"
            inputMode="decimal"
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value.replace(/[^0-9./%-]/g, ""))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSubmitAnswer();
              }
            }}
            className="opacity-0 absolute -z-10 h-0 w-0 pointer-events-none"
            autoFocus
          />
        </div>

        {/* Compact Numeric Keypad with '.' Decimal Point and '/' */}
        <div className="rounded-xl border border-border/80 bg-card p-2 sm:p-2.5 shadow-xs space-y-1.5 max-w-sm mx-auto">
          <div className="grid grid-cols-3 gap-1.5">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <button
                key={num}
                onClick={() => handleKeypadPress(num)}
                className="h-9 sm:h-10 rounded-lg bg-background border border-border/80 hover:bg-accent active:scale-95 text-lg font-bold text-foreground transition-all flex items-center justify-center font-mono shadow-2xs"
              >
                {num}
              </button>
            ))}
            {/* Decimal Point Button '.' */}
            <button
              onClick={() => handleKeypadPress(".")}
              className="h-9 sm:h-10 rounded-lg bg-background border border-border/80 hover:bg-accent active:scale-95 text-xl font-extrabold text-foreground transition-all flex items-center justify-center font-mono shadow-2xs"
              title="Decimal point"
            >
              .
            </button>
            <button
              onClick={() => handleKeypadPress("0")}
              className="h-9 sm:h-10 rounded-lg bg-background border border-border/80 hover:bg-accent active:scale-95 text-lg font-bold text-foreground transition-all flex items-center justify-center font-mono shadow-2xs"
            >
              0
            </button>
            <button
              onClick={() => handleKeypadPress("backspace")}
              className="h-9 sm:h-10 rounded-lg bg-muted/40 border border-border/80 hover:bg-muted active:scale-95 text-muted-foreground transition-all flex items-center justify-center"
              title="Backspace"
            >
              <Delete className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-0.5">
            <button
              onClick={() => handleKeypadPress("clear")}
              className="h-8.5 sm:h-9 rounded-lg bg-muted/40 border border-border/80 hover:bg-muted text-[11px] font-semibold text-muted-foreground active:scale-95 transition-all flex items-center justify-center uppercase"
            >
              Clear
            </button>
            <button
              onClick={handleSkip}
              className="h-8.5 sm:h-9 rounded-lg border border-border/80 bg-background hover:bg-accent text-xs font-medium text-muted-foreground active:scale-98 transition-all flex items-center justify-center gap-1"
            >
              Skip
            </button>
            <button
              onClick={() => handleSubmitAnswer()}
              disabled={!currentInput.trim()}
              className="h-8.5 sm:h-9 rounded-lg bg-primary text-primary-foreground text-xs sm:text-sm font-bold active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-40"
            >
              Submit <CornerDownLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ─────────────────────────────────────────────────────────────
     RENDER: SPEED MATH LIST & DASHBOARD
  ───────────────────────────────────────────────────────────── */
  return (
    <div className="space-y-3">
      {/* ── 1. SPEED MATH PRACTICE HEADER & ACTIONS ── */}
      <div className="flex items-center justify-between px-1 gap-2 flex-wrap">
        <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
          <Target className="w-3.5 h-3.5 text-primary" /> Speed Math Practice
        </h3>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveNotesTopic("tables")}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary transition-colors shadow-2xs cursor-pointer"
            title="Read Study Notes & Formula Reference"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Study Notes</span>
          </button>
          <button
            type="button"
            onClick={() => setShowMistakesModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border border-border/80 bg-card hover:bg-accent text-foreground transition-colors shadow-2xs cursor-pointer"
          >
            <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
            <span>Review Mistakes</span>
            {pendingMistakes.length > 0 && (
              <span className="text-[10px] font-bold text-white bg-rose-500 px-1.5 py-0.5 rounded-full leading-none tabular-nums">
                {pendingMistakes.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── 2. COMPACT SINGLE-ROW MODULE CARDS WITH NESTED MINIMIZED LOGS ── */}
      <div className="space-y-2">
        {SPEED_MATH_MODULES.map((mod) => {
          const stats = getSpeedMathModuleStats(mod.id);
          const moduleLogs = speedHistory.filter((h) => h.moduleId === mod.id);
          const isLogOpen = openModuleLogs.has(mod.id);

          return (
            <div
              key={mod.id}
              className="rounded-xl border border-border/80 bg-card overflow-hidden shadow-2xs transition-all hover:border-primary/40"
            >
              {/* Single Slim Row */}
              <div
                onClick={() => setActiveConfigModule(mod)}
                className="flex flex-row items-center justify-between px-3 py-2 sm:py-2.5 hover:bg-accent/40 transition-colors cursor-pointer gap-2.5"
              >
                {/* Topic Icon on the far left */}
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs flex-shrink-0">
                  {mod.symbol}
                </div>

                {/* Title in the center (no descriptive subtext) */}
                <div className="flex-1 min-w-0 flex items-center gap-2">
                  <h4 className="text-xs sm:text-sm font-bold text-foreground truncate">
                    {mod.title}
                  </h4>
                  <span className="hidden sm:inline-flex text-[9px] font-semibold px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground border border-border/60">
                    {mod.badge}
                  </span>
                  {stats.bestAccuracy > 0 && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      Best: {stats.bestAccuracy}%
                    </span>
                  )}
                </div>

                {/* Far Right: Notes button + Logs toggle + Play/Start button */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveNotesTopic(mod.id);
                    }}
                    className="px-2 sm:px-2.5 py-1.5 rounded-lg border border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                    title={`Read ${mod.shortTitle || mod.title} Study Notes`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Notes</span>
                  </button>

                  {moduleLogs.length > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleModuleLogs(mod.id);
                      }}
                      className={`px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-medium border border-border transition-colors flex items-center gap-1 cursor-pointer ${
                        isLogOpen
                          ? "bg-accent text-foreground"
                          : "bg-background text-muted-foreground hover:text-foreground"
                      }`}
                      title={isLogOpen ? "Collapse Attempt Logs" : "View Attempt Logs"}
                    >
                      <span>{moduleLogs.length} {moduleLogs.length === 1 ? "log" : "logs"}</span>
                      <ChevronDown
                        className={`w-3 h-3 transition-transform duration-200 ${
                          isLogOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveConfigModule(mod);
                    }}
                    className="w-8 h-8 rounded-lg bg-primary text-primary-foreground hover:opacity-90 active:scale-95 flex items-center justify-center shadow-xs transition-all cursor-pointer"
                    title={`Start ${mod.title} Practice`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </button>
                </div>
              </div>

              {/* Nested Accordion for logs under this specific module (Minimized by default) */}
              <AnimatePresence initial={false}>
                {isLogOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-border/60 bg-muted/15"
                  >
                    <div className="p-2 sm:p-2.5 space-y-1 max-h-48 overflow-y-auto pr-1">
                      {moduleLogs.map((h, i) => (
                        <div
                          key={h.id || i}
                          className="p-2 rounded-lg border border-border/60 bg-card flex items-center justify-between text-xs"
                        >
                          <div>
                            <p className="font-semibold text-foreground text-[11px] sm:text-xs">
                              {h.correct}/{h.totalQuestions} correct ({h.accuracy}%)
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {h.date} · ⏱ {formatDuration(h.durationSeconds || 0)} · {h.avgSpeedSeconds}s/Q
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                              h.accuracy >= 90
                                ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
                                : h.accuracy >= 70
                                ? "text-blue-600 dark:text-blue-400 bg-blue-500/10"
                                : "text-amber-600 dark:text-amber-400 bg-amber-500/10"
                            }`}
                          >
                            {h.accuracy}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* ── 3. ARITHMETIC DRILL SECTION (Collapsible Card) ── */}
      <div className="rounded-xl border border-border/80 bg-card overflow-hidden shadow-2xs">
        <button
          onClick={() => setArithmeticOpen(!arithmeticOpen)}
          className="w-full flex items-center justify-between px-3.5 py-2.5 hover:bg-accent/40 transition-colors text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-foreground">
                Mental Arithmetic Operations Drill
              </p>
              <p className="text-[10px] text-muted-foreground">
                Customizable 1, 2, 3 digits addition, subtraction, multiplication & division
              </p>
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${
              arithmeticOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence initial={false}>
          {arithmeticOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-border/80 p-3 space-y-3"
            >
              {/* Digit selection */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-foreground">1. Number of Digits</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {DIGIT_OPTIONS.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setDigitId(d.id)}
                      className={`py-1.5 px-2 rounded-lg border text-xs font-bold transition-all text-center cursor-pointer ${
                        digitId === d.id
                          ? "border-primary bg-primary/10 text-primary shadow-2xs ring-1 ring-primary/30"
                          : "border-border bg-background hover:bg-accent text-foreground"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Operation selection */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-foreground">2. Operations</p>
                  <button
                    onClick={() => {
                      if (selectedOps.length === OPERATION_OPTIONS.length) {
                        setSelectedOps(["addition"]);
                      } else {
                        setSelectedOps(OPERATION_OPTIONS.map((o) => o.id));
                      }
                    }}
                    className="text-[10px] text-primary hover:underline font-medium cursor-pointer"
                  >
                    {selectedOps.length === OPERATION_OPTIONS.length ? "Single Op" : "Select All"}
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {OPERATION_OPTIONS.map((op) => {
                    const active = selectedOps.includes(op.id);
                    return (
                      <button
                        key={op.id}
                        onClick={() => toggleOp(op.id)}
                        className={`py-1.5 px-2 rounded-lg border text-xs font-bold transition-all text-center cursor-pointer ${
                          active
                            ? "border-primary bg-primary/10 text-primary shadow-2xs ring-1 ring-primary/30"
                            : "border-border bg-background hover:bg-accent text-foreground"
                        }`}
                      >
                        <span className="font-mono">{op.symbol}</span> {op.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question Count and Start Button */}
              <div className="space-y-2">
                <div className="grid grid-cols-4 gap-1.5">
                  {[10, 20, 30, 50].map((cnt) => (
                    <button
                      key={cnt}
                      onClick={() => setQuestionCount(cnt)}
                      className={`py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                        questionCount === cnt
                          ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                          : "border-border bg-background text-foreground hover:bg-accent"
                      }`}
                    >
                      {cnt} Qs
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => startArithmeticPractice()}
                  className="w-full py-2 rounded-lg bg-primary text-primary-foreground font-bold text-xs hover:opacity-90 active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" /> Start Arithmetic Drill
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── 4. RECENT PRACTICE HISTORY ── */}
      {(speedHistory.length > 0 || calcHistory.length > 0) && (
        <div className="rounded-xl border border-border/80 bg-card overflow-hidden shadow-2xs">
          <button
            onClick={() => setHistoryOpen(!historyOpen)}
            className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-accent/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-bold text-foreground">Practice History</span>
              <span className="text-[10px] text-muted-foreground">
                ({speedHistory.length + calcHistory.length} logged)
              </span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${
                historyOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {historyOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden border-t border-border/80"
              >
                <div className="p-2.5 space-y-1 max-h-48 overflow-y-auto pr-1">
                  {[...speedHistory, ...calcHistory]
                    .sort((a, b) => new Date(b.created_at || b.date).getTime() - new Date(a.created_at || a.date).getTime())
                    .slice(0, 30)
                    .map((h, i) => (
                      <div
                        key={h.id || i}
                        className="p-2 rounded-lg border border-border/70 bg-background/50 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-semibold text-foreground text-xs">
                            {h.moduleTitle || h.digitLabel || "Speed Math"} · {h.correct}/{h.totalQuestions} ({h.accuracy}%)
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {h.date} · ⏱ {formatDuration(h.durationSeconds || 0)} · {h.avgSpeedSeconds}s/Q
                          </p>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                            h.accuracy >= 90
                              ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
                              : h.accuracy >= 70
                              ? "text-blue-600 dark:text-blue-400 bg-blue-500/10"
                              : "text-amber-600 dark:text-amber-400 bg-amber-500/10"
                          }`}
                        >
                          {h.accuracy}%
                        </span>
                      </div>
                    ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ── 5. MISTAKES BANK MODAL ── */}
      <Dialog open={showMistakesModal} onOpenChange={setShowMistakesModal}>
        <DialogContent className="max-w-lg max-h-[85vh] flex flex-col p-4 sm:p-5 overflow-hidden">
          <DialogHeader className="pb-2 border-b border-border/80 text-left">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base font-bold flex items-center gap-2 text-foreground">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                Calculation Mistake Bank
              </DialogTitle>
            </div>
            <p className="text-xs text-muted-foreground">
              Review and reattempt errors from Speed Math & calculation practice drills.
            </p>
          </DialogHeader>

          {/* Action buttons bar */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <p className="text-xs text-muted-foreground">
              {pendingMistakes.length} pending {pendingMistakes.length === 1 ? "mistake" : "mistakes"}
            </p>
            <div className="flex items-center gap-1.5">
              {pendingMistakes.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setShowMistakesModal(false);
                    handleReattemptMistakes();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-xs font-bold hover:opacity-90 active:scale-95 flex items-center gap-1.5 shadow-2xs cursor-pointer transition-all"
                >
                  <RotateCw className="w-3 h-3" /> Reattempt ({pendingMistakes.length})
                </button>
              )}
              {allMistakes.some((m) => m.status === "resolved") && (
                <button
                  type="button"
                  onClick={() => {
                    clearResolvedCalcMistakes();
                    setMistakesTick((t) => t + 1);
                    toast({ title: "Cleared resolved mistakes" });
                  }}
                  className="px-2 py-1 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                >
                  Clean Resolved
                </button>
              )}
            </div>
          </div>

          {/* Mistakes list */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 py-2 min-h-[140px] max-h-[50vh]">
            {allMistakes.length === 0 ? (
              <div className="py-10 text-center text-xs text-muted-foreground border border-dashed border-border/80 rounded-xl">
                <Check className="w-6 h-6 text-emerald-500 mx-auto mb-1.5" />
                No calculation mistakes recorded yet! Keep up the high accuracy! 🎉
              </div>
            ) : (
              allMistakes.map((m) => {
                const resolved = m.status === "resolved";
                return (
                  <div
                    key={m.id}
                    className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                      resolved
                        ? "border-border/60 bg-muted/20 opacity-60"
                        : "border-rose-500/30 bg-rose-500/5"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {resolved ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`font-bold font-mono text-xs sm:text-sm ${
                            resolved ? "text-muted-foreground line-through" : "text-foreground"
                          }`}
                        >
                          {m.displayPrompt || m.equation} = {m.correctAnswer}
                        </p>
                        <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 flex-wrap">
                          <span>{m.digitType || m.operationType}</span>
                          {m.userAnswer != null && (
                            <span className="text-rose-600 dark:text-rose-400 font-semibold">
                              (You answered: {m.userAnswer})
                            </span>
                          )}
                          <span>· {m.date}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                      <button
                        type="button"
                        onClick={() =>
                          setRecheckData({
                            question: `${m.displayPrompt || m.equation} = ?`,
                            userAnswer: m.userAnswer ?? "Not answered",
                            markedAnswer: m.correctAnswer,
                            explanation: m.explanation || `${m.displayPrompt || m.equation} = ${m.correctAnswer}`,
                            subjectId: "quant",
                            subjectName: "Quantitative Aptitude",
                            topic: "Calculation Practice",
                            type: "calculation",
                          })
                        }
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                        title="Recheck answer & search Google / Testbook (counted as Focus Time)"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-primary" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          removeCalcMistake(m.id);
                          setMistakesTick((t) => t + 1);
                        }}
                        className="p-1.5 rounded-lg text-muted-foreground/60 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Delete mistake"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* ── 6. DYNAMIC SPEED MATH CONFIGURATION MODAL ── */}
      <SpeedMathConfigModal
        module={activeConfigModule}
        initialConfig={activeConfigModule ? speedConfigs[activeConfigModule.id] : null}
        isOpen={Boolean(activeConfigModule)}
        onClose={() => setActiveConfigModule(null)}
        onStart={handleStartSpeedMath}
        onOpenNotes={(modId) => setActiveNotesTopic(modId)}
      />

      {/* ── 7. CALCULATION STUDY NOTES MODAL ── */}
      {activeNotesTopic && (
        <CalculationNotesModal
          topicId={activeNotesTopic}
          onClose={() => setActiveNotesTopic(null)}
          onAttend={(topicId, config) => {
            setActiveNotesTopic(null);
            handleStartSpeedMath(topicId, config);
          }}
        />
      )}

      {/* ── 8. RECHECK MODAL ── */}
      <QuestionRecheckModal
        isOpen={Boolean(recheckData)}
        onClose={() => setRecheckData(null)}
        data={recheckData}
      />
    </div>
  );
}

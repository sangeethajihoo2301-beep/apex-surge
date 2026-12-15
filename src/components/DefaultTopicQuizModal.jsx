import { useState, useMemo, useEffect } from "react";
import {
  X,
  Play,
  FileText,
  Search,
  Eye,
  EyeOff,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Plus,
  RotateCcw,
  BookOpen,
  Loader2
} from "lucide-react";
import { MathRenderer, prewarmQuestionMath } from "./MathRenderer";
import { DiagramViewer } from "./DiagramViewer";
import { AnswerExplanation } from "./AnswerExplanation";
import { QuestionYearBadge } from "./QuestionYearBadge";
import { applyQuestionOverrides } from "../utils/questionOverrides.js";
import {
  getDefaultQuizForTopic,
  getTopicQuestionCount,
  getTopicQuizAsync,
  ensureSubjectBankLoaded,
} from "../data/defaultTopicQuizzes.js";
import { inferQuestionExam } from "../lib/storage.js";
import {
  getDisplayQuestionId,
  getQuestionShiftCode,
  getQuestionShiftLabel,
  getQuestionYear,
  sortQuestionsByYearDesc,
} from "../types/question.ts";
import { orderMathsQuestionsByModelAndDifficulty } from "../utils/mathsModelOrdering.js";

export function DefaultTopicQuizModal({
  isOpen: _isOpen = true,
  subject,
  heading,
  headingId,
  topic,
  topicId,
  shiftCode,
  shiftSlot,
  defaultQuiz,
  pausedSession,
  isMocked: _isMocked = false,
  onUntickQuiz: _onUntickQuiz,
  onClose,
  onAttendQuiz,
  onResumeQuiz,
  onCreateCustom,
}) {
  const currentSubjectId = subject?.id || defaultQuiz?.subject_id || defaultQuiz?.subjectId || "";
  const is2026ShiftQuiz =
    currentSubjectId === "full_mock" && (headingId === "2026_pyq" || Boolean(shiftCode));
  const isCglSubject = ["quant", "reasoning", "english", "ga"].includes(currentSubjectId) || is2026ShiftQuiz;
  const [isStartingAsync, setIsStartingAsync] = useState(false);

  const [overridesVersion, setOverridesVersion] = useState(0);

  useEffect(() => {
    ensureSubjectBankLoaded(currentSubjectId, "cgl", headingId);
  }, [currentSubjectId, headingId]);

  useEffect(() => {
    const handleUpdate = () => setOverridesVersion((v) => v + 1);
    window.addEventListener("ssc-question-overrides-updated", handleUpdate);
    window.addEventListener("ssc-question-bank-loaded", handleUpdate);
    return () => {
      window.removeEventListener("ssc-question-overrides-updated", handleUpdate);
      window.removeEventListener("ssc-question-bank-loaded", handleUpdate);
    };
  }, []);

  const cglCount = useMemo(() => {
    if (!isCglSubject) return defaultQuiz?.questions?.length || defaultQuiz?.total_questions || 0;
    return getTopicQuestionCount({
      subjectId: currentSubjectId,
      topicTitle: topic,
      headingId,
      topicId,
      exam: "cgl",
    });
  }, [isCglSubject, currentSubjectId, topic, headingId, topicId, defaultQuiz, overridesVersion]);

  const activeQuiz = useMemo(() => {
    return (
      getDefaultQuizForTopic({
        subjectId: currentSubjectId,
        topicTitle: topic,
        headingId,
        topicId,
        exam: "cgl",
        shiftCode,
        shiftSlot,
      }) || defaultQuiz
    );
  }, [defaultQuiz, currentSubjectId, topic, headingId, topicId, shiftCode, shiftSlot, overridesVersion]);

  const isQuantTopic =
    !shiftCode &&
    ["quant", "maths", "math"].includes(String(currentSubjectId || "").toLowerCase());

  const rawQuestions = activeQuiz?.questions || [];
  const questions = useMemo(() => {
    if (!rawQuestions.length) return [];
    const base = applyQuestionOverrides(rawQuestions);
    const normalized = base.map((q) => {
      const year = getQuestionYear(q);
      const displayId = getDisplayQuestionId(q);
      return {
        ...q,
        year,
        questionId: q.questionId || displayId || undefined,
        exam: q.exam || "SSC CGL",
        examId: q.examId || "cgl",
      };
    });
    return isQuantTopic
      ? orderMathsQuestionsByModelAndDifficulty(normalized, topic)
      : sortQuestionsByYearDesc(normalized);
  }, [rawQuestions, overridesVersion, isQuantTopic, topic]);
  const totalCount = questions.length;
  const expectedBankCount = isCglSubject
    ? cglCount
    : activeQuiz?.total_questions || defaultQuiz?.total_questions || 0;
  const isBankHydrating = totalCount === 0 && (Boolean(activeQuiz?._isStub) || expectedBankCount > 0);

  // Note: Do not set window.__APEX_QUIZ_ACTIVE__ in the preview modal so storage updates propagate freely.

  useEffect(() => {
    if (!questions.length) return;
    const t = setTimeout(() => {
      try {
        for (let i = 0; i < Math.min(3, questions.length); i++) {
          prewarmQuestionMath(questions[i]);
        }
      } catch {}
    }, 10);
    return () => clearTimeout(t);
  }, [questions]);

  const [searchQuery, setSearchQuery] = useState("");
  const [showAllSolutions, setShowAllSolutions] = useState(false);
  const [expandedSolutions, setExpandedSolutions] = useState({});

  // Quiz Player Settings
  const [mode, setMode] = useState("instant"); // 'instant' or 'exam'
  const [timeMode, setTimeMode] = useState("untimed"); // 'untimed', 'perQ', 'perQ60', 'total15', 'total', 'total30'
  const [timePerQ] = useState(45); // seconds
  const [totalTimeMin] = useState(20); // minutes
  const [negative, setNegative] = useState(0.5); // SSC standard 0.5 per wrong
  const [shuffleQ, setShuffleQ] = useState(false);
  const [shuffleO, setShuffleO] = useState(false);

  const availableModels = useMemo(() => {
    const modelsMap = new Map();
    questions.forEach((q) => {
      const m = q.model || q.subTopic;
      if (m) {
        modelsMap.set(m, (modelsMap.get(m) || 0) + 1);
      }
    });
    return Array.from(modelsMap.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  }, [questions]);

  const [selectedModel, setSelectedModel] = useState("all");
  const [selectedYear, setSelectedYear] = useState("all"); // 'all' | '2026' | '2025'
  const [visibleCount, setVisibleCount] = useState(15);

  const yearCounts = useMemo(() => {
    let y2026 = 0;
    let y2025 = 0;
    questions.forEach((q) => {
      if (getQuestionYear(q) === 2026) y2026 += 1;
      else y2025 += 1;
    });
    return { all: questions.length, y2026, y2025 };
  }, [questions]);

  const questionIndexMap = useMemo(() => {
    const map = new Map();
    questions.forEach((q, idx) => map.set(q, idx));
    return map;
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    let pool = questions;
    if (selectedYear !== "all") {
      const targetYear = Number(selectedYear);
      pool = pool.filter((q) => getQuestionYear(q) === targetYear);
    }
    if (selectedModel !== "all") {
      pool = pool.filter((q) => (q.model || q.subTopic) === selectedModel);
    }
    if (!searchQuery.trim()) return pool;
    const qLower = searchQuery.toLowerCase().trim();
    return pool.filter((q, i) => {
      const qNumStr = `q${i + 1} question ${i + 1}`;
      const qYearStr = String(getQuestionYear(q));
      const qDisplayId = getDisplayQuestionId(q).toLowerCase();
      const qShiftCode = getQuestionShiftCode(q).toLowerCase();
      const qShiftLabel = getQuestionShiftLabel(q).toLowerCase();
      const qText = (q.question || q.text || "").toLowerCase();
      const expl = (q.explanation || "").toLowerCase();
      const opts = (q.options || []).join(" ").toLowerCase();
      const sub = (q.subTopic || "").toLowerCase();
      const mod = (q.model || "").toLowerCase();
      const meth = `${q.methodLabel || ""} ${q.methodSignature || ""}`.toLowerCase();
      const shift = (q.shift_id || q.quesId || q.shift || q.id || "").toLowerCase();
      return (
        qNumStr.includes(qLower) ||
        qYearStr.includes(qLower) ||
        qDisplayId.includes(qLower) ||
        qShiftCode.includes(qLower) ||
        qShiftLabel.includes(qLower) ||
        qText.includes(qLower) ||
        expl.includes(qLower) ||
        opts.includes(qLower) ||
        sub.includes(qLower) ||
        mod.includes(qLower) ||
        meth.includes(qLower) ||
        shift.includes(qLower)
      );
    });
  }, [questions, selectedYear, selectedModel, searchQuery]);

  const displayedQuestions = useMemo(() => {
    return filteredQuestions.slice(0, visibleCount);
  }, [filteredQuestions, visibleCount]);

  function toggleSolution(index) {
    setExpandedSolutions((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  }

  async function handleStart(attendOnlyFiltered = false) {
    const useFiltered = attendOnlyFiltered === true;
    let resolvedQuestions = questions;
    if (!resolvedQuestions.length) {
      setIsStartingAsync(true);
      try {
        const loadedQuiz = await getTopicQuizAsync({
          subjectId: currentSubjectId,
          topicTitle: topic,
          headingId,
          topicId,
          exam: "cgl",
          shiftCode,
          shiftSlot,
        });
        const rawLoaded = loadedQuiz?.questions || [];
        const base = applyQuestionOverrides(rawLoaded);
        const mappedLoaded = base.map((q) => {
          const year = getQuestionYear(q);
          const displayId = getDisplayQuestionId(q);
          return {
            ...q,
            year,
            questionId: q.questionId || displayId || undefined,
            exam: q.exam || "SSC CGL",
            examId: q.examId || "cgl",
          };
        });
        resolvedQuestions = isQuantTopic
          ? orderMathsQuestionsByModelAndDifficulty(mappedLoaded, topic)
          : sortQuestionsByYearDesc(mappedLoaded);
      } finally {
        setIsStartingAsync(false);
      }
    }

    let questionsToAttend = resolvedQuestions;
    if (useFiltered) {
      if (selectedYear !== "all") {
        const targetYear = Number(selectedYear);
        questionsToAttend = questionsToAttend.filter((q) => getQuestionYear(q) === targetYear);
      }
      if (selectedModel !== "all") {
        questionsToAttend = questionsToAttend.filter((q) => (q.model || q.subTopic) === selectedModel);
      }
    }
    if (!questionsToAttend.length) return;

    const bankPrefix = "SSC CGL";
    const yearTag = useFiltered && selectedYear !== "all" ? ` [${selectedYear}]` : "";
    const modelTag =
      useFiltered && selectedModel !== "all"
        ? ` - ${selectedModel.split(":")[0] || selectedModel}`
        : "";
    const quizTitle =
      useFiltered && (selectedYear !== "all" || selectedModel !== "all")
        ? `[${bankPrefix}]${yearTag} ${topic}${modelTag} (${questionsToAttend.length} Qs)`
        : activeQuiz?.title || `[${bankPrefix}] ${topic}`;

    const resolvedTimePerQ =
      timeMode === "perQ" ? 30 : timeMode === "perQ60" ? 60 : timeMode === "perQ45" ? timePerQ : null;
    const resolvedTotalSec =
      timeMode === "total15"
        ? 15 * 60
        : timeMode === "total"
        ? totalTimeMin * 60
        : timeMode === "total30"
        ? 30 * 60
        : null;

    const finalSettings = {
      shuffleQ,
      shuffleO,
      negative,
      timePerQ: resolvedTimePerQ,
      totalTimeSec: resolvedTotalSec,
      mode,
      exam: bankPrefix,
      examId: "cgl",
    };

    const topicSlug = String(topicId || topic || "quiz").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 32);
    const quizSessionId = `pq_${subject?.id || "quant"}_${topicSlug}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    onAttendQuiz({
      id: quizSessionId,
      sessionId: quizSessionId,
      quizSessionId,
      prepared: questionsToAttend,
      questions: questionsToAttend,
      title: quizTitle,
      quizName: quizTitle,
      settings: finalSettings,
      mode,
      isDefault: true,
      exam: bankPrefix,
      examId: "cgl",
      subjectId: subject?.id,
      subjectName: subject?.name,
      heading: heading || activeQuiz?.heading,
      heading_id: headingId || activeQuiz?.heading_id,
      topic,
      topic_id: topicId || activeQuiz?.topic_id,
      shiftCode: shiftCode || activeQuiz?.shiftCode,
      shiftSlot: shiftSlot || activeQuiz?.shiftSlot,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 animate-in fade-in duration-150">
      <div className="bg-card text-card-foreground border border-border rounded-xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-border bg-muted/20 flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-primary/10 text-primary">
                {subject?.name || "Subject"}
              </span>
              {heading && (
                <span className="text-[11px] font-medium text-muted-foreground">
                  • {typeof heading === "string" ? heading : heading?.title}
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border bg-primary/10 text-primary border-primary/25">
                <CheckCircle2 className="w-3 h-3" />
                SSC CGL Question Bank
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-1">
              <div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground truncate">
                  {topic}
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {totalCount > 0
                    ? `${totalCount} SSC CGL curated questions for this topic.`
                    : `No SSC CGL questions found for this topic.`}
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors flex-shrink-0"
            title="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        {totalCount > 0 ? (
          <div className="flex-1 overflow-y-auto min-h-0 flex flex-col">
            {/* Top Toolbar: Attend CTA + Settings & Search */}
            <div className="p-4 sm:p-5 bg-background border-b border-border space-y-3.5">
              {/* Primary Actions Row */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-primary/5 dark:bg-primary/10 border border-primary/20 rounded-lg p-3 sm:p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary flex-shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">
                      Ready to Attend SSC CGL Topic Quiz?
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {totalCount} Questions • Instant explanation / Exam mode • Auto score &amp; mistake logging
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                  {pausedSession && (
                    <button
                      onClick={() => onResumeQuiz(pausedSession)}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white shadow-xs active:scale-95 transition-all"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Resume ({pausedSession.idx || 0}/{totalCount})
                    </button>
                  )}
                  {selectedYear !== "all" || selectedModel !== "all" ? (
                    <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                      <button
                        onClick={() => handleStart(true)}
                        disabled={filteredQuestions.length === 0}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 shadow-md active:scale-95 transition-all cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-primary-foreground" /> Attend{" "}
                        {selectedYear !== "all" ? `${selectedYear} ` : ""}
                        {selectedModel !== "all" ? `${selectedModel.split(":")[0]} ` : ""}
                        ({filteredQuestions.length} Qs)
                      </button>
                      <button
                        onClick={() => handleStart(false)}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-border bg-card hover:bg-muted text-foreground transition-all cursor-pointer"
                      >
                        Attend All ({totalCount} Qs)
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleStart(false)}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-md active:scale-95 transition-all cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-primary-foreground" /> Attend Quiz Now
                    </button>
                  )}
                </div>
              </div>

              {/* Quiz Configuration Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-1 text-xs">
                {/* Mode Selector */}
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">
                    Quiz Mode
                  </label>
                  <div className="flex rounded-md border border-border bg-muted/40 p-0.5">
                    <button
                      type="button"
                      onClick={() => setMode("instant")}
                      className={`flex-1 py-1 rounded text-[11px] font-medium transition-all ${
                        mode === "instant"
                          ? "bg-background text-foreground shadow-xs font-semibold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Instant Review
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("exam")}
                      className={`flex-1 py-1 rounded text-[11px] font-medium transition-all ${
                        mode === "exam"
                          ? "bg-background text-foreground shadow-xs font-semibold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Exam Mode
                    </button>
                  </div>
                </div>

                {/* Year Filter Toggle (All | 2026 | 2025) */}
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">
                    Year Filter
                  </label>
                  <div className="flex rounded-md border border-border bg-muted/40 p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedYear("all");
                        setVisibleCount(15);
                      }}
                      className={`flex-1 py-1 px-1 rounded text-[11px] font-medium transition-all cursor-pointer ${
                        selectedYear === "all"
                          ? "bg-background text-foreground shadow-xs font-semibold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      title={`All years (${yearCounts.all} questions)`}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedYear("2026");
                        setVisibleCount(15);
                      }}
                      className={`flex-1 py-1 px-1 rounded text-[11px] font-medium transition-all cursor-pointer ${
                        selectedYear === "2026"
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 shadow-xs font-bold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      title={`2026 PYQs (${yearCounts.y2026} questions)`}
                    >
                      2026{yearCounts.y2026 > 0 ? ` (${yearCounts.y2026})` : ""}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedYear("2025");
                        setVisibleCount(15);
                      }}
                      className={`flex-1 py-1 px-1 rounded text-[11px] font-medium transition-all cursor-pointer ${
                        selectedYear === "2025"
                          ? "bg-amber-500/20 text-amber-700 dark:text-amber-300 shadow-xs font-bold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      title={`2025 PYQs (${yearCounts.y2025} questions)`}
                    >
                      2025{yearCounts.y2025 > 0 ? ` (${yearCounts.y2025})` : ""}
                    </button>
                  </div>
                </div>

                {/* Timer Selector */}
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">
                    Timer Limit
                  </label>
                  <select
                    value={timeMode}
                    onChange={(e) => setTimeMode(e.target.value)}
                    className="h-7 px-2 text-[11px] rounded-md border border-border bg-background text-foreground outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="untimed">No Timer (Self-Paced)</option>
                    <option value="total15">15 Mins (SSC Section Timer)</option>
                    <option value="perQ">30 Sec / Question</option>
                    <option value="perQ60">60 Sec / Question</option>
                    <option value="total">20 Mins Total</option>
                    <option value="total30">30 Mins Total</option>
                  </select>
                </div>

                {/* Negative Marking */}
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">
                    Negative Marking
                  </label>
                  <select
                    value={negative}
                    onChange={(e) => setNegative(parseFloat(e.target.value))}
                    className="h-7 px-2 text-[11px] rounded-md border border-border bg-background text-foreground outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value={0}>No Negative (0.00)</option>
                    <option value={0.25}>-0.25 Marks</option>
                    <option value={0.5}>-0.50 Marks (SSC Standard)</option>
                    <option value={0.66}>-0.66 Marks</option>
                  </select>
                </div>

                {/* Shuffling Options */}
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">
                    Options
                  </label>
                  <div className="flex items-center gap-3 h-7">
                    <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-muted-foreground hover:text-foreground">
                      <input
                        type="checkbox"
                        checked={shuffleQ}
                        onChange={(e) => setShuffleQ(e.target.checked)}
                        className="rounded border-border text-primary focus:ring-primary"
                      />
                      Shuffle Qs
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-muted-foreground hover:text-foreground">
                      <input
                        type="checkbox"
                        checked={shuffleO}
                        onChange={(e) => setShuffleO(e.target.checked)}
                        className="rounded border-border text-primary focus:ring-primary"
                      />
                      Shuffle Opts
                    </label>
                  </div>
                </div>
              </div>

              {/* Model Filter Pills if quiz has classified models (excluding reasoning) */}
              {currentSubjectId !== "reasoning" && availableModels.length > 1 && (
                <div className="pt-2 border-t border-border/60">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
                    <span className="text-[11px] font-semibold text-muted-foreground whitespace-nowrap mr-1">
                      Models:
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedModel("all")}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        selectedModel === "all"
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "bg-muted/70 text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                    >
                      All Models ({totalCount})
                    </button>
                    {availableModels.map((m) => (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => setSelectedModel(m.name)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                          selectedModel === m.name
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "bg-muted/70 text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                      >
                        {m.name} ({m.count})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Search & Show/Hide Solution Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2">
                <div className="relative w-full sm:flex-1 sm:max-w-sm">
                  <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search year (2026/2025), shift (1OS1), ID (1OS1.Q1), or keyword..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-border bg-muted/30 focus:bg-background outline-none focus:ring-1 focus:ring-primary text-foreground placeholder:text-muted-foreground"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-[10px]"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground font-medium hidden sm:inline">
                    Showing {filteredQuestions.length} of {totalCount} questions
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !showAllSolutions;
                      setShowAllSolutions(next);
                      const map = {};
                      if (next) {
                        questions.forEach((_, i) => {
                          map[i] = true;
                        });
                      }
                      setExpandedSolutions(map);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-border bg-muted/40 hover:bg-muted text-foreground transition-colors"
                  >
                    {showAllSolutions ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-muted-foreground" /> Hide All Solutions
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-muted-foreground" /> Show All Solutions
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Questions List */}
            <div className="p-4 sm:p-6 divide-y divide-border/60">
              {filteredQuestions.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground space-y-2">
                  <HelpCircle className="w-8 h-8 mx-auto opacity-40" />
                  <p className="text-sm font-medium">
                    {searchQuery
                      ? `No questions matched "${searchQuery}"`
                      : `No ${selectedYear !== "all" ? `${selectedYear} ` : ""}questions available for this filter yet.`}
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedYear("all");
                      setSelectedModel("all");
                    }}
                    className="text-xs text-primary underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <>
                  {displayedQuestions.map((q, displayIdx) => {
                  const originalIndex = questionIndexMap.get(q) ?? displayIdx;
                  const isSolutionVisible =
                    showAllSolutions || !!expandedSolutions[originalIndex];
                  const qExamInfo = inferQuestionExam(q);
                  const qYear = getQuestionYear(q);
                  const displayId = getDisplayQuestionId(q);
                  const qShiftLabel = getQuestionShiftLabel(q);

                  return (
                    <div
                      key={q.id || q.quesId || originalIndex}
                      className="py-4 first:pt-0 last:pb-0 space-y-2.5 w-full"
                    >
                      {/* Separate Question Header Row: [1] [SSC CGL] [2026/2025] QuestionID + Hide/View Explanation toggle */}
                      <div className="flex flex-wrap items-start sm:items-center justify-between gap-2 sm:gap-3 w-full">
                        <div className="flex items-center gap-1.5 flex-wrap min-w-0 flex-1">
                          <span className="flex-shrink-0 w-6 h-6 rounded-md bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                            {originalIndex + 1}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase border bg-primary/10 text-primary border-primary/25">
                            {qExamInfo.exam}
                          </span>
                          <QuestionYearBadge question={q} />
                          {displayId && (
                            <span className="text-[11px] font-mono text-muted-foreground font-semibold">
                              {displayId}
                            </span>
                          )}
                          {qShiftLabel && (
                            <span className="hidden sm:inline-block text-[11px] text-muted-foreground">
                              • {qShiftLabel}
                            </span>
                          )}
                          {isQuantTopic && q.model && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25 max-w-full truncate">
                              {q.model}
                            </span>
                          )}
                          {isQuantTopic && q.methodLabel && (
                            <span
                              title={q.methodSignature || q.methodLabel}
                              className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25 max-w-full truncate"
                            >
                              {q.methodLabel}
                            </span>
                          )}
                          {isQuantTopic && q.difficulty && (
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${
                                q.difficulty === "Easy"
                                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                                  : q.difficulty === "Moderate"
                                    ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25"
                                    : "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25"
                              }`}
                            >
                              {q.difficulty}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleSolution(originalIndex)}
                          className="flex-shrink-0 text-xs font-medium text-primary hover:underline inline-flex items-center gap-1.5 px-2 py-1 rounded hover:bg-primary/5 transition-colors cursor-pointer"
                        >
                          {isSolutionVisible ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" /> Hide Explanation
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" /> View Explanation
                            </>
                          )}
                        </button>
                      </div>

                      {/* Passage Block for Reading Comprehension & Cloze Test */}
                      {q.passage && (
                        <div className="p-3 sm:p-3.5 rounded-xl bg-muted/35 border border-primary/20 text-xs sm:text-sm leading-relaxed text-foreground space-y-1.5 shadow-2xs">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-primary uppercase tracking-wider">
                            <BookOpen className="w-3.5 h-3.5 shrink-0" />
                            <span>{q.passageTitle || "Passage (Read carefully to answer):"}</span>
                          </div>
                          <div className="text-foreground/90 font-normal leading-relaxed whitespace-pre-line">
                            <MathRenderer text={q.passage} />
                          </div>
                        </div>
                      )}

                      {/* Unified Question Stem Block - Zero Horizontal Gap */}
                      <div className="w-full text-left text-sm sm:text-base font-medium leading-relaxed text-foreground whitespace-pre-line">
                        {(() => {
                          const rawQ = String(q.question || q.text || "").trim();
                          const shiftId = String(displayId || q.shift_id || q.quesId || "").replace(/\.+$/, "").trim();
                          const cleanQText = shiftId
                            ? rawQ.replace(new RegExp(`^\\*?\\[?${shiftId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\]?[.:)]?\\s*`, "i"), "").trim()
                            : rawQ;
                          return (
                            <>
                              {shiftId && (
                                <span className="font-bold text-indigo-600 dark:text-indigo-400 mr-1.5">
                                  {qYear} • {shiftId}.
                                </span>
                              )}
                              <MathRenderer text={cleanQText} />
                            </>
                          );
                        })()}
                      </div>

                      {(q.diagram || q.questionImage) && (
                        <DiagramViewer diagram={q.diagram || q.questionImage} title="Question Figure" />
                      )}

                      {/* 4 Options Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full pt-1">
                        {q.options?.map((opt, optIdx) => {
                          const correctIdx = typeof q?.answer === "number" && Number.isFinite(q.answer)
                            ? q.answer
                            : (typeof q?.correctAnswer === "number" && Number.isFinite(q.correctAnswer)
                              ? q.correctAnswer
                              : (Array.isArray(q?.options) && q?.answer ? q.options.indexOf(q.answer) : -1));
                          const isCorrect = optIdx === correctIdx;
                          const optLetter = String.fromCharCode(65 + optIdx);

                          return (
                            <div
                              key={optIdx}
                              className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs sm:text-sm font-semibold transition-colors ${
                                isCorrect
                                  ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300"
                                  : "bg-card border-border text-foreground"
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5 ${
                                  isCorrect
                                    ? "bg-emerald-500 text-white"
                                    : "bg-muted text-muted-foreground"
                                }`}
                              >
                                {optLetter}
                              </span>
                              <span className="flex-1 min-w-0 pt-0.5 leading-snug font-semibold">
                                <MathRenderer text={opt} inline={true} />
                              </span>
                              {isCorrect && (
                                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex-shrink-0 pt-0.5">
                                  Correct
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Step-by-Step Solution Box */}
                      {isSolutionVisible && (
                        <div className="w-full p-3.5 rounded-xl bg-muted/30 border border-border/70 text-xs sm:text-sm space-y-1.5 animate-in fade-in-50 duration-150">
                          <AnswerExplanation
                            q={q}
                            showAnswer={false}
                            fallbackTopic={topic}
                            fallbackSubject={currentSubjectId}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}

                {visibleCount < filteredQuestions.length && (
                  <div className="pt-4 pb-2 text-center flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => Math.min(prev + 15, filteredQuestions.length))}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm cursor-pointer"
                    >
                      Load 15 More Questions ({displayedQuestions.length} of {filteredQuestions.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleCount(filteredQuestions.length)}
                      className="w-full sm:w-auto px-3 py-2 rounded-xl text-xs font-medium border border-border bg-background hover:bg-muted text-foreground transition-colors cursor-pointer"
                    >
                      Show All ({filteredQuestions.length})
                    </button>
                  </div>
                )}
              </>
            )}
            </div>
          </div>
        ) : isBankHydrating || isStartingAsync ? (
          /* Fast Loading State while Question Bank chunk hydrates */
          <div className="flex-1 p-8 text-center flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <div className="max-w-md space-y-1">
              <h3 className="text-base font-bold text-foreground">
                Loading SSC CGL Questions...
              </h3>
              <p className="text-xs text-muted-foreground">
                Preparing {expectedBankCount > 0 ? `${expectedBankCount} ` : ""}curated questions and solutions for "{topic}".
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleStart(false)}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-primary-foreground" /> Attend Quiz Now
            </button>
          </div>
        ) : (
          /* Empty State if topic has no default questions yet */
          <div className="flex-1 p-8 text-center flex flex-col items-center justify-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
              <FileText className="w-7 h-7" />
            </div>
            <div className="max-w-md space-y-1.5">
              <h3 className="text-base font-bold text-foreground">
                No SSC CGL Questions for "{topic}"
              </h3>
              <p className="text-xs text-muted-foreground">
                You can create a custom quiz for this topic by pasting question text, or generate a fresh practice set using AI.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2 flex-wrap justify-center">
              <button
                onClick={() => {
                  onClose();
                  onCreateCustom?.("custom");
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-primary/40 text-primary hover:bg-primary/10 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Paste Custom Questions
              </button>
              <button
                onClick={() => {
                  onClose();
                  onCreateCustom?.("ai");
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" /> Generate with AI
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        {totalCount > 0 && (
          <div className="px-4 sm:px-6 py-3 border-t border-border bg-muted/20 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-muted-foreground font-medium">
              <span className="font-bold text-foreground">{totalCount}</span> practice questions in this bank
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                Close Preview
              </button>
              <button
                type="button"
                onClick={() => handleStart(selectedYear !== "all" || selectedModel !== "all")}
                disabled={filteredQuestions.length === 0}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 active:scale-95 transition-all shadow-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-primary-foreground" /> Attend Quiz
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

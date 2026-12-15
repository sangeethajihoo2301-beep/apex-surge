import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Copy,
  Check,
  Calculator,
  Compass,
  BookOpen,
  Brain,
  HelpCircle,
  Key,
  Layers,
  Search,
  ExternalLink,
  ShieldCheck,
  Wand2,
  Sparkles,
  Clock
} from "lucide-react";
import { recheckQuestionWithAI, hasUsableKey, copyQuestionToClipboard, searchQuestionOnWeb, searchQuestionOnTestbook, detectProvider } from "@/lib/aiClient";
import { generateManualRecheckReport } from "@/lib/mathSolver";
import { validateQuestionContent, autoCorrectQuestionContent, saveValidatedQuestionToFirestore } from "@/utils/questionValidator";
import { startRecheckWebStudy, finalizeRecheckWebStudy, logRecheckModalStudyTime } from "@/utils/recheckFocusTracker";
import { QuestionDisplay } from "./QuestionDisplay";
import { MathRenderer } from "./MathRenderer";
import { toast } from "@/components/ui/use-toast";

export function QuestionRecheckModal({
  isOpen,
  onClose,
  data, // { question, options, userAnswer, markedAnswer, explanation, subjectId, type, onApplyCorrection }
}) {
  const [loadingAI, setLoadingAI] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [copiedQuestion, setCopiedQuestion] = useState(false);
  const [aiMode, setAiMode] = useState(false);
  const [currentQuestionData, setCurrentQuestionData] = useState(data);

  // Track in-modal study time & external Google/Testbook seconds already logged during this open visit
  const modalOpenAtRef = useRef(null);
  const externalLoggedSecRef = useRef(0);
  const latestMetaRef = useRef(null);

  useEffect(() => {
    setCurrentQuestionData(data);
    if (data) {
      latestMetaRef.current = {
        subjectId: data.subjectId || data.subject || "",
        subjectName: data.subjectName || "",
        topic: data.topic || "",
        title: data.title || "",
      };
    }
  }, [data]);

  // Listen for external Google/Testbook recheck logs so we never double-count those seconds on modal close
  useEffect(() => {
    if (!isOpen) return;
    const onWebStudyLogged = (event) => {
      const sec = Number(event?.detail?.elapsedSec) || 0;
      if (sec > 0) {
        externalLoggedSecRef.current += sec;
      }
    };
    window.addEventListener("apex-recheck-study-logged", onWebStudyLogged);
    return () => {
      window.removeEventListener("apex-recheck-study-logged", onWebStudyLogged);
    };
  }, [isOpen]);

  // Start counting Focus Time when modal opens; flush remaining in-modal study time when modal closes
  useEffect(() => {
    if (isOpen && data) {
      modalOpenAtRef.current = Date.now();
      externalLoggedSecRef.current = 0;
      latestMetaRef.current = {
        subjectId: data.subjectId || data.subject || "",
        subjectName: data.subjectName || "",
        topic: data.topic || "",
        title: data.title || "",
      };
    }

    return () => {
      if (modalOpenAtRef.current) {
        const startedAt = modalOpenAtRef.current;
        modalOpenAtRef.current = null;
        // Flush any still-open external web search session first
        const webFlush = finalizeRecheckWebStudy({ reason: "modal_closed", showToast: true });
        const totalExternalSec = externalLoggedSecRef.current + (webFlush?.loggedSeconds || 0);
        externalLoggedSecRef.current = 0;
        const meta = latestMetaRef.current || {};
        logRecheckModalStudyTime({
          startedAt,
          alreadyLoggedExternalSec: totalExternalSec,
          subjectId: meta.subjectId,
          subjectName: meta.subjectName,
          topic: meta.topic,
          title: meta.title,
        });
      }
    };
  }, [isOpen, data]);

  // Real-time Testbook content and typo audit
  const typoReport = useMemo(() => {
    if (!currentQuestionData) return null;
    return validateQuestionContent(currentQuestionData, currentQuestionData.subjectId || currentQuestionData.subject);
  }, [currentQuestionData]);

  const runAIRecheck = useCallback(async (overrideTarget = null) => {
    const target = overrideTarget || currentQuestionData || data;
    if (!target) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast({
        title: "Offline Mode",
        description: "Showing verified local syllabus explanation. Connect online for live AI recheck.",
      });
      setLoadingAI(false);
      return;
    }
    setLoadingAI(true);

    try {
      if (!hasUsableKey()) {
        setLoadingAI(false);
        return;
      }

      // Format user answer and marked answer strings
      let userAnsDisplay = target.userAnswer;
      if (typeof target.userAnswer === "number" && Array.isArray(target.options)) {
        userAnsDisplay = `${String.fromCharCode(65 + target.userAnswer)}) ${target.options[target.userAnswer] || ""}`;
      }

      let markedAnsDisplay = target.markedAnswer;
      if (typeof target.markedAnswer === "number" && Array.isArray(target.options)) {
        markedAnsDisplay = `${String.fromCharCode(65 + target.markedAnswer)}) ${target.options[target.markedAnswer] || ""}`;
      }

      const res = await recheckQuestionWithAI({
        question: target.question,
        options: target.options || [],
        userAnswer: userAnsDisplay,
        markedAnswer: markedAnsDisplay,
        explanation: target.explanation || "",
        type: target.type || "quiz",
        subject: target.subjectId || target.subject || "general",
      });

      if (res && (res.verdictTitle || res.trueCorrectOption)) {
        setResult((prev) => ({
          ...prev,
          ...res,
          uiConfig: prev?.uiConfig,
          category: prev?.category,
        }));
        setAiMode(true);
      }
    } catch (err) {
      console.warn("AI recheck note (using subject fallback):", err);
    } finally {
      setLoadingAI(false);
    }
  }, [currentQuestionData, data]);

  useEffect(() => {
    if (isOpen && data) {
      // 1. Instantly compute subject-tailored manual structural verification (0ms latency, offline-ready)
      const manualReport = generateManualRecheckReport({
        question: data.question,
        options: data.options || [],
        userAnswer: data.userAnswer,
        markedAnswer: data.markedAnswer,
        explanation: data.explanation || "",
        subjectId: data.subjectId || data.subject || "",
        type: data.type || "quiz",
      });
      setResult(manualReport);
      setAiMode(false);

      // 2. If Gemini or Groq API key is set and user is online, auto-enhance in the background without blocking the UI
      if (hasUsableKey() && (typeof navigator === "undefined" || navigator.onLine)) {
        runAIRecheck(data);
      }
    } else {
      setResult(null);
      setLoadingAI(false);
      setAiMode(false);
    }
  }, [isOpen, data]);

  async function handleCopy() {
    if (!result) return;
    const textToCopy = `Question Solution Report:
Problem / Question: ${currentQuestionData?.question || data?.question || ""}
Verdict: ${result?.verdictTitle || result?.status || "Verified"}
Verified True Answer: ${result?.trueCorrectOption || "N/A"}
Summary: ${result?.verificationSummary || ""}
Key Steps / Concept Breakdown:
${result?.stepByStepProof || ""}

Explanation:
${result?.detailedExplanation || ""}`;

    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textToCopy);
        ok = true;
      }
    } catch {}

    if (!ok && typeof document !== "undefined") {
      try {
        const ta = document.createElement("textarea");
        ta.value = textToCopy;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {}
    }

    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "✓ Solution report copied to clipboard" });
    } else {
      toast({ title: "Could not access clipboard", variant: "destructive" });
    }
  }

  async function handleCopyQuestionText() {
    const targetQ = currentQuestionData || data;
    if (!targetQ) return;
    const ok = await copyQuestionToClipboard({
      question: targetQ.question,
      options: targetQ.options,
      explanation: targetQ.explanation
    });
    if (ok) {
      setCopiedQuestion(true);
      setTimeout(() => setCopiedQuestion(false), 2000);
      toast({ title: "✓ Question text copied to clipboard" });
    }
  }

  function handleWebSearch() {
    const targetQ = currentQuestionData || data;
    if (!targetQ) return;
    startRecheckWebStudy({
      subjectId: targetQ.subjectId || targetQ.subject || data?.subjectId || "",
      subjectName: targetQ.subjectName || data?.subjectName || "",
      topic: targetQ.topic || data?.topic || "",
      title: targetQ.title || data?.title || "",
      source: "Google PYQ",
      questionSnippet: targetQ.question || "",
    });
    searchQuestionOnWeb({
      question: targetQ.question,
      options: targetQ.options
    });
    toast({
      title: "🔍 Opened Google PYQ — Focus Time Active",
      description: "Time spent studying on Google will be credited to your Focus Time when you return.",
    });
  }

  function handleTestbookSearch() {
    const targetQ = currentQuestionData || data;
    if (!targetQ) return;
    startRecheckWebStudy({
      subjectId: targetQ.subjectId || targetQ.subject || data?.subjectId || "",
      subjectName: targetQ.subjectName || data?.subjectName || "",
      topic: targetQ.topic || data?.topic || "",
      title: targetQ.title || data?.title || "",
      source: "Testbook",
      questionSnippet: targetQ.question || "",
    });
    searchQuestionOnTestbook({
      question: targetQ.question,
      options: targetQ.options,
      shift: targetQ.shift || targetQ.shiftId
    });
    toast({
      title: "🔍 Opened Testbook — Focus Time Active",
      description: "Time spent verifying on Testbook will be credited to your Focus Time when you return.",
    });
  }

  // Auto-corrects question/option errors first, then stores permanently in Firestore
  async function handleAutoFixAndSave() {
    const targetQ = currentQuestionData || data;
    if (!targetQ) return;

    const { correctedQuestion, changesMade } = autoCorrectQuestionContent(
      targetQ,
      targetQ.subjectId || targetQ.subject
    );

    if (changesMade.length === 0) {
      toast({ title: "✓ Question and options are clean", description: "No typos or formatting defects detected." });
      return;
    }

    // Permanently write override to LocalStorage and Cloud Firestore
    const res = await saveValidatedQuestionToFirestore(targetQ, correctedQuestion, {
      source: "Official Testbook Exam Audit",
      status: "testbook_verified",
      changesMade,
    });

    setCurrentQuestionData(correctedQuestion);

    if (typeof data.onApplyCorrection === "function") {
      data.onApplyCorrection(correctedQuestion);
    }

    toast({
      title: "✓ Typo Fixed & Stored in Firestore",
      description: res?.firestoreSaved
        ? `Corrected ${changesMade.length} issue(s) & synced permanently to Firestore.`
        : `Corrected ${changesMade.length} issue(s) and saved locally.`,
    });
  }

  if (!isOpen || !data) return null;
  const userAnsText =
    typeof data.userAnswer === "number" && Array.isArray(data.options)
      ? `${String.fromCharCode(65 + data.userAnswer)}) ${data.options[data.userAnswer]}`
      : data.userAnswer != null
      ? String(data.userAnswer)
      : "Not answered";

  const markedAnsText =
    typeof data.markedAnswer === "number" && Array.isArray(data.options)
      ? `${String.fromCharCode(65 + data.markedAnswer)}) ${data.options[data.markedAnswer]}`
      : data.markedAnswer != null
      ? String(data.markedAnswer)
      : "N/A";

  const isCorrect =
    result?.isUserAnswerCorrect ||
    (String(userAnsText).trim() === String(result?.trueCorrectOption || markedAnsText).trim());

  const category = result?.category || "gs";
  const uiConfig = result?.uiConfig || {
    badge: "Expert Explanation Recheck",
    subTitle: "Accurate explanation and high-yield exam insights",
    stepHeader: "Conceptual Breakdown & Explanation",
    stepSubheader: "Explanation",
    tipHeader: "Key SSC CGL Fact Sheet & Exam Insights",
  };

  const renderSubjectIcon = () => {
    switch (category) {
      case "math":
        return <Calculator className="w-4 h-4" />;
      case "english":
        return <BookOpen className="w-4 h-4" />;
      case "reasoning":
        return <Brain className="w-4 h-4" />;
      case "gs":
      default:
        return <Compass className="w-4 h-4" />;
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-4 bg-background/80 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          className="relative w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-border bg-muted/40 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                {renderSubjectIcon()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm sm:text-base text-foreground">
                    {uiConfig.badge}
                  </h3>
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25"
                    title="Recheck & Google study time is logged to Focus Time without adding to quiz speed"
                  >
                    <Clock className="w-2.5 h-2.5" />
                    Focus Time Active
                  </span>
                  {aiMode && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/25">
                      {detectProvider() === "gemini" ? "Gemini AI" : "AI"}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">{uiConfig.subTitle}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
            {/* Quick Actions: Copy Question, Google & Testbook Web Search in New Tab */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-muted/30 border border-border/80">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <span>⚡</span> Quick Tools:
              </span>
              <div className="flex flex-wrap items-center gap-1.5 ml-auto">
                <button
                  type="button"
                  onClick={handleCopyQuestionText}
                  className="px-2.5 py-1 rounded-lg border border-border bg-background hover:bg-accent text-[11px] font-medium text-foreground transition-all flex items-center gap-1.5 shadow-2xs"
                >
                  {copiedQuestion ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedQuestion ? "Copied! ✓" : "Copy Question"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleTestbookSearch}
                  className="px-2.5 py-1 rounded-lg border border-primary/30 bg-primary/10 hover:bg-primary/20 text-[11px] font-semibold text-primary transition-all flex items-center gap-1.5 shadow-2xs"
                  title="Search this exact question on Testbook in a new tab"
                >
                  <Search className="w-3 h-3 text-primary" />
                  <span>Search Testbook</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                </button>
                <button
                  type="button"
                  onClick={handleWebSearch}
                  className="px-2.5 py-1 rounded-lg border border-border bg-background hover:bg-accent text-[11px] font-medium text-foreground transition-all flex items-center gap-1.5 shadow-2xs"
                  title="Search this question on Google in a new tab without losing your quiz/notes progress"
                >
                  <Search className="w-3 h-3 text-blue-500" />
                  <span>Google PYQ</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                </button>
              </div>
            </div>

            {/* Testbook Typo Audit & Source Validation Banner */}
            {typoReport && typoReport.flags.length > 0 && (
              <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-200">
                    <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Official Source Audit: {typoReport.flags.length} Typo/Defect Flagged</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoFixAndSave}
                    className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                    title="Auto-correct question and option errors first, then store permanently to Firestore"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Auto-Fix &amp; Save to Firestore</span>
                  </button>
                </div>
                <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                  Official Exam Rule: Question or options contain transcription errors. Answer keys must be verified <em>after</em> correcting question errors.
                </p>
                <div className="space-y-1 pt-1 border-t border-amber-500/20">
                  {typoReport.flags.map((f, i) => (
                    <div key={i} className="text-[11px] flex items-start gap-1.5 text-amber-900 dark:text-amber-200">
                      <span className="text-amber-600 dark:text-amber-400 font-bold">•</span>
                      <span><strong>{f.message}</strong> ({f.suggestion})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Question Details Card */}
            <div className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-2 select-text">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Target Question / Problem
              </div>
              <QuestionDisplay text={currentQuestionData?.question || data.question} className="text-xs font-medium text-foreground" />

              {/* Options */}
              {Array.isArray(currentQuestionData?.options || data.options) && (currentQuestionData?.options || data.options).length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                  {(currentQuestionData?.options || data.options).map((opt, i) => (
                    <div
                      key={i}
                      className="px-2.5 py-1.5 rounded-lg border border-border/60 bg-background/60 text-xs flex items-center gap-2"
                    >
                      <span className="w-4 h-4 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold shrink-0">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="text-foreground truncate">{opt}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Answer Comparison Strip */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl border border-border bg-card">
                <span className="text-[10px] font-semibold text-muted-foreground block mb-0.5">
                  Your Answer
                </span>
                <span className="text-xs font-bold text-foreground break-words">
                  {userAnsText}
                </span>
              </div>
              <div className="p-3 rounded-xl border border-border bg-card">
                <span className="text-[10px] font-semibold text-muted-foreground block mb-0.5">
                  Designated Correct Answer
                </span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 break-words">
                  {markedAnsText}
                </span>
              </div>
            </div>

            {/* Result / Derivation Section */}
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                {/* Status Banner */}
                <div
                  className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                    isCorrect
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200"
                      : "bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200"
                  }`}
                >
                  <div className="p-1 rounded-lg bg-background shrink-0 mt-0.5 shadow-2xs">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <h4 className="text-xs font-bold">
                        {result.verdictTitle || `${uiConfig.badge} Result`}
                      </h4>
                      {result.trueCorrectOption && (
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                          Verified Key: {result.trueCorrectOption}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {result.verificationSummary}
                    </p>
                  </div>
                </div>

                {/* Detected Errors in Question / Options if reported by AI */}
                {result.detectedErrors && result.detectedErrors.length > 0 && (
                  <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 text-xs space-y-1.5">
                    <div className="font-bold text-primary flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-primary" />
                      <span>Official Source Discrepancies Detected &amp; Corrected First</span>
                    </div>
                    <ul className="list-disc list-inside text-[11px] text-muted-foreground space-y-0.5">
                      {result.detectedErrors.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Corrected Version / Sentence Callout Box */}
                {result.correctedSentence && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-950 dark:text-emerald-100 space-y-1">
                    <div className="text-[10px] uppercase font-bold tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Corrected Version / Sentence</span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-foreground leading-relaxed pl-5 select-text">
                      <MathRenderer text={"\"" + result.correctedSentence + "\""} />
                    </div>
                  </div>
                )}

                {/* Step-by-Step 3-Point Subject Solution */}
                {result.stepByStepProof && (
                  <div className="p-3.5 rounded-xl border border-primary/20 bg-primary/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                        <Layers className="w-3.5 h-3.5 text-primary" />
                        <span>{uiConfig.stepHeader || "3-Point Concept & Derivation"}</span>
                      </div>
                      <span className="text-[10px] font-medium text-muted-foreground">
                        Crisp 3-Point Breakdown
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-background border border-border text-xs leading-relaxed text-foreground space-y-2 whitespace-pre-line select-text">
                      <MathRenderer text={result.stepByStepProof} />
                    </div>
                  </div>
                )}

                {/* Detailed Reasoning / High-Yield Tips */}
                {result.detailedExplanation && (
                  <div className="p-3 rounded-xl border border-border bg-card space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <HelpCircle className="w-3.5 h-3.5 text-primary" />
                      <span>{uiConfig.tipHeader || "High-Yield Exam Takeaways"}</span>
                    </div>
                    <div className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line select-text">
                      <MathRenderer text={result.detailedExplanation} />
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* AI Loading indicator if fetching Gemini / Groq in background */}
            {loadingAI && (
              <div className="p-2.5 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-center gap-2 text-xs text-primary">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Running deep SSC CGL academic recheck...</span>
              </div>
            )}

            {/* Optional AI Notice if API key missing */}
            {!hasUsableKey() && (
              <div className="p-2.5 rounded-xl border border-border/80 bg-muted/30 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span>Add Gemini (Free tier) or Groq API Key in Settings for deep AI academic rechecks.</span>
                <button
                  onClick={() => {
                    onClose();
                    window.dispatchEvent(new CustomEvent("open-settings"));
                  }}
                  className="px-2 py-1 rounded bg-primary/10 text-primary hover:bg-primary/20 font-medium shrink-0 flex items-center gap-1 transition-colors"
                >
                  <Key className="w-3 h-3" /> Settings
                </button>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-muted/20 flex-wrap gap-2">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => runAIRecheck()}
                disabled={loadingAI}
                className="px-3 py-1.5 rounded-lg border border-border hover:bg-accent text-xs font-medium flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-all disabled:opacity-50"
                title="Re-run verification"
              >
                <RotateCw className={`w-3 h-3 ${loadingAI ? "animate-spin" : ""}`} />
                <span>{hasUsableKey() ? "AI Re-verify" : "Refresh"}</span>
              </button>
              {result && (
                <button
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-lg border border-border hover:bg-accent text-xs font-medium flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-all"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? "Copied" : "Copy Solution"}</span>
                </button>
              )}
            </div>

            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-all shadow-xs"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}


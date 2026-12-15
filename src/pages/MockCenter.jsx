import { useState, useEffect, useMemo, useCallback, memo, Suspense } from "react";
import { useSearchParams } from "react-router-dom";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { RotateCw, Trash2, Pencil, Eye, Check, CheckCircle2, X, ChevronDown, Plus, Sparkles, Play } from "lucide-react";
import { SSC_SUBJECTS, getColor, coverageFor, getTodayKey, formatDuration, getSubjectById, getSyllabus } from "@/lib/studyUtils";
import { ensureDefaults, getMocks, deleteMock, updateMock, getSyllabusProgress, renameMock, getActiveQuizSession, getAllPausedQuizzes, getPausedQuizByTopic, getSubjectPausedQuizzes, clearActiveQuizSession, getDeletedItems, getQuizDrafts, deleteQuizDraft, deleteQuizDraftAsync } from "@/lib/storage";
import { TopicMistakeLog } from "@/components/TopicMistakeLog";
import { getTopicQuestionCount, getHeadingQuestionCount } from "@/data/defaultTopicQuizzes";

const MockFlow = lazyWithRetry(() => import("@/components/MockFlow").then((m) => ({ default: m.MockFlow })));
const CalculationPractice = lazyWithRetry(() => import("@/components/CalculationPractice").then((m) => ({ default: m.CalculationPractice })));
const MockLogList = lazyWithRetry(() => import("@/components/MockLogList").then((m) => ({ default: m.MockLogList })));
const DayLogDialog = lazyWithRetry(() => import("@/components/DayLogDialog").then((m) => ({ default: m.DayLogDialog })));
const MockLogAIReport = lazyWithRetry(() => import("@/components/MockLogAIReport").then((m) => ({ default: m.MockLogAIReport })));
const ManualAddQuestionModal = lazyWithRetry(() => import("@/components/ManualAddQuestionModal").then((m) => ({ default: m.ManualAddQuestionModal })));
const QuestionEditModal = lazyWithRetry(() => import("@/components/QuestionEditModal").then((m) => ({ default: m.QuestionEditModal })));
const DeletedItemsModal = lazyWithRetry(() => import("@/components/DeletedItemsModal").then((m) => ({ default: m.DeletedItemsModal })));
const AttendedQuizActionModal = lazyWithRetry(() => import("@/components/AttendedQuizActionModal").then((m) => ({ default: m.AttendedQuizActionModal })));
const QuizSolutionReviewModal = lazyWithRetry(() => import("@/components/QuizSolutionReviewModal").then((m) => ({ default: m.QuizSolutionReviewModal })));
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import { deepMergeQuestion } from "@/utils/quizStorage";
import { buildCompletedQuizMap, lookupCompletedQuiz } from "@/utils/quizLogHydrator";

const PAGE_SIZE = 20;

const DraftItemCard = memo(function DraftItemCard({ d, onPreview, onResume, onDelete }) {
  const qCount = (d.questions || d.prepared || []).length;
  const draftTitle = d.title || `Custom Quiz (${qCount} Qs)`;
  const dateStr = d.updated_at ? new Date(d.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
  return (
    <div className="rounded-lg border border-primary/30 bg-primary/5 px-2.5 py-2 hover:border-primary/50 transition-colors">
      <div className="flex flex-col gap-1.5 w-full py-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-foreground whitespace-normal break-words leading-snug">
            {draftTitle}
          </span>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded leading-none shrink-0 bg-primary/15 text-primary border border-primary/25">
            Draft
          </span>
        </div>
        <div className="flex items-center justify-between w-full pt-1.5 border-t border-border/40">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground min-w-0">
            <span>{qCount} {qCount === 1 ? "question" : "questions"}</span>
            {dateStr && <span>•</span>}
            {dateStr && <span>Updated {dateStr}</span>}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onPreview(d)}
              className="px-2 py-1 rounded-md bg-accent hover:bg-accent/80 text-foreground text-xs font-medium flex items-center gap-1 transition-all cursor-pointer"
              title="Preview and edit questions"
            >
              <Eye className="w-3 h-3 text-primary" />
              Preview
            </button>
            <button
              onClick={() => onResume(d)}
              className="px-2 py-1 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center gap-1 shadow-xs transition-all active:scale-95 cursor-pointer"
              title="Start or resume this quiz"
            >
              <Play className="w-3 h-3 fill-primary-foreground" />
              Start
            </button>
            <button
              onClick={() => onDelete(d)}
              className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
              title="Delete draft"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

export default function MockCenter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState("topics"); // "topics" | "calculation" | "log"
  const [activeSubject, setActiveSubject] = useState(SSC_SUBJECTS[0].id);
  const [mocks, setMocks] = useState([]);
  const [progress, setProgress] = useState(/** @type {any} */ ({}));
  const [replay, setReplay] = useState(null);
  const [viewMock, setViewMock] = useState(null);
  const [attendedActionTarget, setAttendedActionTarget] = useState(null);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState(/** @type {any} */ ({}));
  const [openHeadings, setOpenHeadings] = useState(() => new Set());
  const [openTopics, setOpenTopics] = useState(() => new Set());
  const [headingTopicLimits, setHeadingTopicLimits] = useState({});
  const [logDay, setLogDay] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showWholeAI, setShowWholeAI] = useState(false);
  const [renameId, setRenameId] = useState(null);
  const [renameText, setRenameText] = useState("");
  const [pausedQuiz, setPausedQuiz] = useState(null);
  const [showAddQuestionModal, setShowAddQuestionModal] = useState(false);
  const [addQuestionTarget, setAddQuestionTarget] = useState(null);
  const [editMockQ, setEditMockQ] = useState(null);
  const [showDeletedModal, setShowDeletedModal] = useState(false);
  const [deletedCount, setDeletedCount] = useState(0);
  const [allPausedList, setAllPausedList] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [, setBankVersion] = useState(0);

  const refresh = useCallback(() => {
    const loadedMocks = getMocks();
    setMocks(Array.isArray(loadedMocks) ? loadedMocks : []);
    const loadedDrafts = getQuizDrafts();
    setDrafts(Array.isArray(loadedDrafts) ? loadedDrafts : []);
    setProgress(getSyllabusProgress("cgl") || {});
    setAllPausedList(getAllPausedQuizzes());
    const active = getActiveQuizSession(activeSubject);
    setPausedQuiz(active || null);
    setDeletedCount(getDeletedItems().length);
  }, [activeSubject]);

  function handleSaveMockQuestion(updatedQ) {
    if (!viewMock || editMockQ == null) return;
    const currentQs = [...(viewMock.questions || [])];
    const targetIdx = editMockQ.index;
    const existing = currentQs[targetIdx] || {};
    const merged = deepMergeQuestion(existing, updatedQ);

    currentQs[targetIdx] = merged;
    const updatedViewMock = { ...viewMock, questions: currentQs };
    updateMock(viewMock.id, { questions: currentQs });
    setViewMock(updatedViewMock);
    setEditMockQ(null);
    refresh();
    toast.success(`✓ Question #${targetIdx + 1} updated!`);
  }

  function handleAddQuestionToSavedMock(newQs) {
    const target = addQuestionTarget || viewMock;
    if (!target) return;
    const addedArr = Array.isArray(newQs) ? newQs : [newQs];
    if (!addedArr.length) return;
    const currentQs = target.questions || [];
    const updatedQs = [...currentQs, ...addedArr];
    const updatedTotal = updatedQs.length;
    updateMock(target.id, { questions: updatedQs, total_questions: updatedTotal });
    if (viewMock && viewMock.id === target.id) {
      setViewMock({ ...viewMock, questions: updatedQs, total_questions: updatedTotal });
    }
    toast.success(`✓ Added ${addedArr.length} question(s) to saved quiz!`);
    refresh();
    setAddQuestionTarget(null);
  }

  function isItemCpo(item) {
    if (!item || typeof item !== "object") return false;
    const ex = String(item.examId || item.exam || item.settings?.examId || item.settings?.exam || "").toLowerCase();
    if (ex.includes("cpo")) return true;
    if (ex.includes("cgl")) return false;
    const hId = String(item.heading_id || item.headingId || "").toLowerCase();
    const tId = String(item.topic_id || item.topicId || item.id || "").toLowerCase();
    const title = String(item.name || item.title || item.quizName || "").toLowerCase();
    return (
      hId.startsWith("cpo_") ||
      tId.startsWith("cpo_") ||
      tId.includes("cpo_2025_") ||
      tId.includes("cpo_2024_") ||
      title.includes("ssc cpo")
    );
  }

  const matchesSelectedExam = useCallback((item) => !isItemCpo(item), []);

  useEffect(() => {
    ensureDefaults();
    refresh();
    let timeoutId;
    const handleStorageChange = (e) => {
      const k = e?.detail?.key;
      if (
        k === "quiz_progress" ||
        k === "active_quiz_session" ||
        k === "ssc_quiz_session" ||
        k === "apex_surge_last_updated"
      ) {
        return;
      }
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        refresh();
      }, 150);
    };
    const handleBankLoaded = () => setBankVersion((v) => v + 1);
    window.addEventListener("ssc-storage", handleStorageChange);
    window.addEventListener("ssc-exam-changed", refresh);
    window.addEventListener("ssc-question-bank-loaded", handleBankLoaded);
    window.addEventListener("apex-storage-hydrated", refresh);
    window.addEventListener("apex-surge-restore-completed", refresh);
    return () => {
      window.removeEventListener("ssc-storage", handleStorageChange);
      window.removeEventListener("ssc-exam-changed", refresh);
      window.removeEventListener("ssc-question-bank-loaded", handleBankLoaded);
      window.removeEventListener("apex-storage-hydrated", refresh);
      window.removeEventListener("apex-surge-restore-completed", refresh);
      clearTimeout(timeoutId);
    };
  }, [activeSubject, refresh]);

  const subject = getSubjectById(activeSubject) || SSC_SUBJECTS.find((s) => s.id === activeSubject) || SSC_SUBJECTS[0];
  const cov = useMemo(() => coverageFor(subject.id, progress, "cgl"), [subject.id, progress]);
  const examFilteredMocks = useMemo(() => mocks.filter((m) => matchesSelectedExam(m)), [mocks, matchesSelectedExam]);
  // O(1) indexed lookup map for completed quizzes across hundreds of logged attempts (<1ms lookup)
  const completedQuizMap = useMemo(() => buildCompletedQuizMap(examFilteredMocks), [examFilteredMocks]);
  const subjectTopicCountMap = useMemo(() => {
    const sets = new Map();
    for (const m of examFilteredMocks) {
      if (!m) continue;
      const sId = m.subject_id || m.subjectId;
      const resolvedId = getSubjectById(sId)?.id || String(sId || "").toLowerCase();
      if (!resolvedId) continue;
      if (!sets.has(resolvedId)) sets.set(resolvedId, new Set());
      sets.get(resolvedId).add(m.topic || "General");
    }
    const counts = new Map();
    for (const [k, set] of sets.entries()) counts.set(k, set.size);
    return counts;
  }, [examFilteredMocks]);
  const subjectMocks = useMemo(() => examFilteredMocks.filter((m) => {
    if (!m) return false;
    const sId = m.subject_id || m.subjectId;
    if (sId === activeSubject || sId?.toLowerCase() === activeSubject.toLowerCase()) return true;
    const resolved = getSubjectById(sId);
    return resolved && resolved.id === subject.id;
  }), [examFilteredMocks, activeSubject, subject.id]);
  const subjectDrafts = useMemo(() => drafts.filter((d) => {
    if (!d || !matchesSelectedExam(d)) return false;
    const sId = d.subject_id || d.subjectId;
    if (sId === activeSubject || sId?.toLowerCase() === activeSubject.toLowerCase()) return true;
    const resolved = getSubjectById(sId);
    return resolved && resolved.id === subject.id;
  }), [drafts, activeSubject, subject.id, matchesSelectedExam]);
  const subjectPausedQuizzes = useMemo(
    () => getSubjectPausedQuizzes(activeSubject).filter((p) => matchesSelectedExam(p)),
    [activeSubject, allPausedList, pausedQuiz, matchesSelectedExam]
  );
  const subjectPausedQuiz = subjectPausedQuizzes[0] || null;

  const syllabusSections = useMemo(() => getSyllabus(activeSubject, "cgl") || [], [activeSubject]);

  const headingGroups = useMemo(() => {
    const headingMap = new Map();

    function getOrCreateHeading(id, title) {
      const key = id || title || "general";
      if (!headingMap.has(key)) {
        headingMap.set(key, {
          id: key,
          title: title || "General Topics",
          topicMap: new Map(),
        });
      }
      return headingMap.get(key);
    }

    for (const m of subjectMocks) {
      if (!m) continue;
      const t = m.topic || "General";
      let hTitle = m.heading || m.heading_title || "";
      let hId = m.heading_id || "";

      if (!hTitle && !hId) {
        const cleanT = t.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
        for (const sec of syllabusSections) {
          if (sec.topics && sec.topics.some((tp) => (tp || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "") === cleanT)) {
            hTitle = sec.heading;
            hId = sec.id;
            break;
          }
        }
      }
      if (!hTitle) hTitle = "General Topics";

      const hGroup = getOrCreateHeading(hId, hTitle);
      if (!hGroup.topicMap.has(t)) {
        hGroup.topicMap.set(t, {
          topic: t,
          heading: hTitle,
          headingId: hId,
          mocks: [],
          drafts: [],
        });
      }
      const tGroup = hGroup.topicMap.get(t);
      tGroup.mocks.push(m);
    }

    for (const d of subjectDrafts) {
      if (!d) continue;
      const t = d.topic || d.topicName || "General";
      let hTitle = d.heading || d.heading_title || "";
      let hId = d.heading_id || "";
      if (!hTitle && !hId) {
        const cleanT = t.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
        for (const sec of syllabusSections) {
          if (sec.topics && sec.topics.some((tp) => (tp || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "") === cleanT)) {
            hTitle = sec.heading;
            hId = sec.id;
            break;
          }
        }
      }
      if (!hTitle) hTitle = "General Topics";

      const hGroup = getOrCreateHeading(hId, hTitle);
      if (!hGroup.topicMap.has(t)) {
        hGroup.topicMap.set(t, {
          topic: t,
          heading: hTitle,
          headingId: hId,
          mocks: [],
          drafts: [],
        });
      }
      const tGroup = hGroup.topicMap.get(t);
      if (!tGroup.drafts) tGroup.drafts = [];
      tGroup.drafts.push(d);
    }

    for (const pSess of subjectPausedQuizzes) {
      if (!pSess || !pSess.topic) continue;
      const t = pSess.topic;
      let hTitle = pSess.heading || pSess.heading_title || "";
      let hId = pSess.heading_id || "";
      if (!hTitle && !hId) {
        const cleanT = t.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
        for (const sec of syllabusSections) {
          if (sec.topics && sec.topics.some((tp) => (tp || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "") === cleanT)) {
            hTitle = sec.heading;
            hId = sec.id;
            break;
          }
        }
      }
      if (!hTitle) hTitle = "General Topics";

      const hGroup = getOrCreateHeading(hId, hTitle);
      if (!hGroup.topicMap.has(t)) {
        hGroup.topicMap.set(t, {
          topic: t,
          heading: hTitle,
          headingId: hId,
          mocks: [],
          drafts: [],
        });
      }
    }

    return Array.from(headingMap.values()).map((h) => {
      const topics = Array.from(h.topicMap.values()).map((top) => {
        const topMocks = top.mocks || [];
        topMocks.sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.id || 0) - (a.id || 0));
        const topDrafts = top.drafts || [];
        topDrafts.sort((a, b) => (b.updated_at || b.created_at || "").localeCompare(a.updated_at || a.created_at || ""));
        return {
          ...top,
          mocks: topMocks,
          drafts: topDrafts,
          totalCount: topMocks.length + topDrafts.length,
        };
      }).sort((a, b) => a.topic.localeCompare(b.topic));

      const totalCount = topics.reduce((sum, t) => sum + t.totalCount, 0);
      return {
        id: h.id,
        title: h.title,
        topics,
        totalCount,
      };
    }).filter((h) => h.totalCount > 0 || (subjectPausedQuizzes.length > 0 && h.topics.some((t) => subjectPausedQuizzes.some((sq) => sq.topic === t.topic))));
  }, [subjectMocks, subjectDrafts, subjectPausedQuizzes, syllabusSections]);

  function startRename(m) { setRenameId(m.id); setRenameText(m.name || `Quiz ${m.attempt_number || 1}`); }
  function saveRename() { if (renameText.trim()) renameMock(renameId, renameText.trim()); setRenameId(null); refresh(); }

  const resumeDraft = useCallback((d) => {
    if (!d) return;
    const subId = d.subject_id || d.subjectId || activeSubject || "quant";
    setActiveSubject(subId);
    setReplay({
      topic: d.topic || d.topicName,
      heading: d.heading || d.heading_title,
      heading_id: d.heading_id || d.headingId,
      topic_id: d.topic_id || d.topicId,
      draftData: d,
    });
  }, [activeSubject]);

  const previewDraftInMock = useCallback((d) => {
    if (!d) return;
    const subId = d.subject_id || d.subjectId || activeSubject || "quant";
    setActiveSubject(subId);
    setReplay({
      topic: d.topic || d.topicName,
      heading: d.heading || d.heading_title,
      heading_id: d.heading_id || d.headingId,
      topic_id: d.topic_id || d.topicId,
      previewDraft: d,
    });
  }, [activeSubject]);

  const confirmDeleteDraft = useCallback((d) => {
    const title = d.title || d.topic || "Quiz Draft";
    setConfirmDelete({
      title: "Delete Quiz Draft",
      message: `Are you sure you want to delete the draft "${title}"?`,
      action: () => {
        deleteQuizDraft(d.id);
        refresh();
        toast.success("✓ Draft deleted");
        deleteQuizDraftAsync(d.id).catch(() => {});
      },
    });
  }, [refresh]);

  function resumePausedQuiz(customSession = null) {
    const target = customSession || subjectPausedQuiz || pausedQuiz;
    if (!target) return;
    const subId = target.subjectId || target.subject_id || activeSubject || "quant";
    setActiveSubject(subId);
    setReplay({
      topic: target.topic,
      heading: target.heading || target.heading_title,
      heading_id: target.heading_id || target.headingId,
      heading_title: target.heading_title || target.heading,
      topic_id: target.topic_id || target.topicId,
      resumeData: {
        id: target.id || target.sessionId,
        sessionId: target.sessionId || target.id,
        subjectId: subId,
        subjectName: target.subjectName || target.subject_name || getSubjectById(subId)?.name || "Subject",
        heading: target.heading || target.heading_title,
        heading_id: target.heading_id || target.headingId,
        heading_title: target.heading_title || target.heading,
        topic_id: target.topic_id || target.topicId,
        questions: target.prepared || target.questions || [],
        prepared: target.prepared || target.questions || [],
        settings: { ...(target.settings || {}), shuffleQ: false, shuffleO: false },
        mode: target.mode || "ai",
        idx: target.idx || 0,
        answers: target.answers || [],
        questionTimes: target.questionTimes || [],
        timeLeft: target.timeLeft,
        totalTimeLeft: target.totalTimeLeft,
        extraTimeSec: target.extraTimeSec || 0,
        isExtraTimeMode: !!target.isExtraTimeMode,
        quizName: target.quizName || "",
        paused: false,
      },
    });
  }

  // Testbook-style deep-link resume from Dashboard "Continue Where You Left Off" card
  useEffect(() => {
    const resumeId = searchParams.get("resume");
    if (!resumeId) return;
    const pausedList = getAllPausedQuizzes() || [];
    const matchedPaused = pausedList.find(
      (p) => p && (String(p.id) === resumeId || String(p.sessionId) === resumeId || String(p.topic) === resumeId)
    );
    if (matchedPaused) {
      resumePausedQuiz(matchedPaused);
      const next = new URLSearchParams(searchParams);
      next.delete("resume");
      setSearchParams(next, { replace: true });
      return;
    }
    const draftList = getQuizDrafts() || [];
    const matchedDraft = draftList.find((d) => d && String(d.id) === resumeId);
    if (matchedDraft) {
      resumeDraft(matchedDraft);
      const next = new URLSearchParams(searchParams);
      next.delete("resume");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, resumeDraft]);

  function discardPausedQuiz(targetOrSession = null) {
    const sessionObj =
      typeof targetOrSession === "object"
        ? targetOrSession
        : allPausedList.find((s) => s.id === targetOrSession || s.sessionId === targetOrSession) ||
          subjectPausedQuiz ||
          pausedQuiz;

    const sessionTitle = sessionObj?.quizName || sessionObj?.topic || "this paused quiz";
    const sessionId = sessionObj?.id || sessionObj?.sessionId || (typeof targetOrSession === "string" ? targetOrSession : null);

    setConfirmDelete({
      title: "Discard Paused Quiz",
      message: `Are you sure you want to discard the paused quiz for "${sessionTitle}"? Other paused quizzes will remain completely intact.`,
      action: () => {
        clearActiveQuizSession(sessionObj || sessionId || targetOrSession || subjectPausedQuiz, true);
        refresh();
        toast.success("✓ Paused quiz discarded");
      },
    });
  }

  function saveEdit() {
    const correct = parseInt(editForm.correct || "0", 10);
    const attempted = parseInt(editForm.attempted || "0", 10);
    updateMock(editId, { correct, attempted, total_questions: parseInt(editForm.total_questions || attempted, 10) });
    setEditId(null);
    refresh();
  }

  if (replay) {
    const replaySubject = getSubjectById(
      replay.resumeData?.subjectId ||
      replay.resumeData?.subject_id ||
      replay.subject_id ||
      replay.subjectId ||
      pausedQuiz?.subjectId ||
      activeSubject
    ) || subject;
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <Suspense fallback={<div className="min-h-[40vh] flex items-center justify-center"><div className="w-7 h-7 border-3 border-primary border-t-transparent rounded-full animate-spin" /></div>}>
          <MockFlow
            subject={replaySubject}
            topic={replay.topic}
            heading={replay.heading || replay.heading_title || replay.resumeData?.heading || replay.resumeData?.heading_title}
            headingId={replay.heading_id || replay.resumeData?.heading_id || replay.resumeData?.headingId}
            topicId={replay.topic_id || replay.resumeData?.topic_id || replay.resumeData?.topicId}
            replay={replay}
            resumeData={replay.resumeData}
            onClose={() => { setReplay(null); refresh(); }}
            onDone={() => { refresh(); }}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-3 md:py-4 space-y-2.5">

      {/* View toggle, Exam Switcher, and Deleted Files folder button in one row */}
      <div className="flex items-center justify-between gap-1.5 w-full flex-nowrap">
        <div className="flex gap-0.5 sm:gap-1 p-0.5 sm:p-1 rounded-lg bg-muted/50 flex-shrink-0">
          <button onClick={() => setView("topics")} className={`px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-md text-[11px] sm:text-xs font-medium transition-all whitespace-nowrap ${view === "topics" ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground"}`}>Quiz</button>
          <button onClick={() => setView("calculation")} className={`px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-md text-[11px] sm:text-xs font-medium transition-all whitespace-nowrap ${view === "calculation" ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground"}`}>Calculation</button>
          <button onClick={() => setView("log")} className={`px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-md text-[11px] sm:text-xs font-medium transition-all whitespace-nowrap ${view === "log" ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground"}`}>Mock Log</button>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={() => setShowDeletedModal(true)}
            className="relative p-1.5 sm:p-2 rounded-lg border border-border bg-card hover:border-rose-500/40 hover:bg-rose-500/5 text-muted-foreground hover:text-foreground transition-all shadow-xs flex-shrink-0 flex items-center justify-center"
            title="Deleted Files"
            aria-label="Deleted Files"
          >
            <Trash2 className="w-4 h-4 text-rose-500" />
            {deletedCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1 min-w-3.5 h-3.5 flex items-center justify-center rounded-full bg-rose-500 text-white font-bold text-[9px] leading-none shadow-xs">
                {deletedCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── TOPIC MOCKS ── */}
      {view === "topics" && (
        <>
          {/* Subject selector - 4 cards equal width in single row */}
          <div className="grid grid-cols-4 gap-1.5 w-full">
            {SSC_SUBJECTS.map((s) => {
              const c = getColor(s.color);
              const active = activeSubject === s.id;
              const subPaused = getSubjectPausedQuizzes(s.id).filter((p) => matchesSelectedExam(p));
              const hasPaused = subPaused.length > 0;
              const cnt = subjectTopicCountMap.get(s.id) || 0;
              return (
                <button
                  key={s.id}
                  onClick={() => { setActiveSubject(s.id); setOpenTopics(new Set()); }}
                  className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-2 border transition-all min-w-0 w-full text-center ${
                    active ? `${c.soft} ${c.border} ring-1 ring-primary/30 shadow-xs` : "border-border bg-card hover:border-foreground/20"
                  }`}
                >
                  {hasPaused && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                    </span>
                  )}
                  <div className="flex items-center justify-center gap-1 min-w-0 w-full px-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${c.dot}`} />
                    <span className="text-xs font-bold truncate text-foreground leading-tight">{s.short}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground tabular-nums font-medium truncate w-full">
                    {cnt} quiz{cnt !== 1 ? "s" : ""}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Slim 'Paused Quiz' Banner */}
          {subjectPausedQuiz && (
            <div className="rounded-xl border border-amber-500/60 bg-amber-500/10 px-3 py-2 shadow-2xs flex items-center justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                  <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                    {subjectPausedQuiz.quizName || subjectPausedQuiz.topic}
                  </p>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                  Q{(subjectPausedQuiz.idx || 0) + 1}/{(subjectPausedQuiz.prepared || subjectPausedQuiz.questions || []).length} • Paused{subjectPausedQuiz.timeLeft != null && ` · ${formatDuration(subjectPausedQuiz.timeLeft)} left`}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => discardPausedQuiz(subjectPausedQuiz.id || subjectPausedQuiz.sessionId || subjectPausedQuiz)}
                  className="px-2 py-1 rounded-md text-xs font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                >
                  Discard
                </button>
                <button
                  onClick={() => resumePausedQuiz(subjectPausedQuiz)}
                  className="w-fit px-2.5 py-1 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-xs flex items-center gap-1 shrink-0 transition-all active:scale-95 cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-white" />
                  Resume Quiz
                </button>
              </div>
            </div>
          )}

          {/* Compact Subject Summary Row - Thin Bar */}
          <div className="rounded-lg border border-border bg-card px-3 py-1.5 flex flex-row items-center justify-between shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs text-foreground font-medium truncate">
              <span className="font-semibold">{subject.name}</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">Completed ({cov.mocked}/{cov.total})</span>
            </div>
            <div className="text-xs font-bold text-foreground tabular-nums shrink-0 ml-2">
              {cov.total > 0 ? `${Math.round((cov.mocked / cov.total) * 100)}%` : "0%"}
            </div>
          </div>

          {/* Mocks grouped by heading -> topics -> AI & Custom quizzes */}
          {headingGroups.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center">
              <p className="text-sm text-muted-foreground">No quiz recorded for {subject.name} yet. Start a quiz from any topic in the Syllabus.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {headingGroups.map((hGroup) => {
                const hKey = `${activeSubject}-heading-${hGroup.id}`;
                const isHeadingOpen = openHeadings.has(hKey);
                const topicLimit = headingTopicLimits[hKey] || PAGE_SIZE;
                const visibleTopics = isHeadingOpen ? hGroup.topics.slice(0, topicLimit) : [];
                const remainingTopics = isHeadingOpen ? Math.max(0, hGroup.topics.length - visibleTopics.length) : 0;

                return (
                  <div key={hGroup.id} className="rounded-xl border border-border bg-card overflow-hidden shadow-2xs">
                    {/* Heading Header */}
                    <button
                      onClick={() => {
                        setOpenHeadings((prev) => {
                          const next = new Set(prev);
                          if (next.has(hKey)) next.delete(hKey);
                          else next.add(hKey);
                          return next;
                        });
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 hover:bg-accent/40 transition-colors cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-2 h-2 rounded-full ${getColor(subject.color).dot} shrink-0`} />
                        <span className="text-sm font-semibold text-foreground truncate">
                          {hGroup.title}
                          {(() => {
                            const count = getHeadingQuestionCount({
                              subjectId: activeSubject,
                              heading: hGroup,
                              headingId: hGroup.id,
                              topics: hGroup.topics?.map((t) => t.topic),
                              exam: "cgl",
                            });
                            return count > 0 ? (
                              <span className="text-muted-foreground/60 font-normal text-xs ml-1.5">
                                ({count})
                              </span>
                            ) : null;
                          })()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground tabular-nums">
                          {hGroup.totalCount} {hGroup.totalCount === 1 ? "quiz" : "quizzes"}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-150 ${isHeadingOpen ? "rotate-180" : ""}`} />
                      </div>
                    </button>

                    {/* Topics under this Heading */}
                    {isHeadingOpen && (
                      <div className="overflow-hidden">
                        <div className="px-3 pb-2.5 pt-1 space-y-1.5 border-t border-border/40">
                          {visibleTopics.map((tItem) => {
                            const tKey = `${activeSubject}-${hGroup.id}-${tItem.topic}`;
                            const isTopicOpen = openTopics.has(tKey);
                            const topicPaused = getPausedQuizByTopic(activeSubject, tItem.topic, tItem.headingId);
                            const tQCount = getTopicQuestionCount({
                              subjectId: activeSubject,
                              topicTitle: tItem.topic,
                              headingId: tItem.headingId || hGroup.id,
                              topicId: tItem.topicId,
                              exam: "cgl",
                            });

                            const indexedTopicAttempts = lookupCompletedQuiz(completedQuizMap, {
                              subjectId: activeSubject,
                              topic: tItem.topic,
                              headingId: tItem.headingId || hGroup.id,
                              topicId: tItem.topicId,
                            });
                            const topicCompletedAttempts = tItem.mocks.length > 0 ? tItem.mocks : indexedTopicAttempts;
                            const isTopicAttended = topicCompletedAttempts.length > 0;

                            return (
                              <div key={tItem.topic} className="rounded-lg border border-border/70 bg-background/50 overflow-hidden">
                                {/* Topic Header with Permanent Attended Green Tick & Inline Resume Button if Paused */}
                                <div
                                  role="button"
                                  tabIndex={0}
                                  onClick={() => {
                                    setOpenTopics((prev) => {
                                      const next = new Set(prev);
                                      if (next.has(tKey)) next.delete(tKey);
                                      else next.add(tKey);
                                      return next;
                                    });
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.preventDefault();
                                      setOpenTopics((prev) => {
                                        const next = new Set(prev);
                                        if (next.has(tKey)) next.delete(tKey);
                                        else next.add(tKey);
                                        return next;
                                      });
                                    }
                                  }}
                                  className="w-full flex items-center justify-between gap-2 px-3 py-1.5 hover:bg-accent/30 transition-colors text-left cursor-pointer select-none"
                                >
                                  <div className="flex items-center gap-2 min-w-0 flex-1">
                                    {isTopicAttended && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setAttendedActionTarget({
                                            title: tItem.topic,
                                            subjectName: subject.name,
                                            examLabel: "SSC CGL",
                                            attempts: topicCompletedAttempts,
                                            selectedAttempt: topicCompletedAttempts[0],
                                          });
                                        }}
                                        className="w-5 h-5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs transition-transform active:scale-95 cursor-pointer"
                                        title="Attended — click to View Solutions or Re-attend Quiz"
                                        aria-label={`Attended quiz actions for ${tItem.topic}`}
                                      >
                                        <Check className="w-3 h-3" strokeWidth={3} />
                                      </button>
                                    )}
                                    <span className="text-xs font-normal text-foreground truncate">
                                      {tItem.topic}
                                      {tQCount > 0 && (
                                        <span className="text-muted-foreground/60 font-normal ml-1">
                                          ({tQCount})
                                        </span>
                                      )}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {topicPaused && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          resumePausedQuiz(topicPaused);
                                        }}
                                        className="w-fit px-2 py-0.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold flex items-center gap-1 shadow-2xs transition-all active:scale-95 cursor-pointer animate-pulse"
                                        title="Resume paused quiz on this topic"
                                      >
                                        <Play className="w-2.5 h-2.5 fill-white" />
                                        Resume
                                      </button>
                                    )}
                                    <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                                      {tItem.totalCount} {tItem.totalCount === 1 ? "quiz" : "quizzes"}
                                    </span>
                                    <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-150 ${isTopicOpen ? "rotate-180" : ""}`} />
                                  </div>
                                </div>

                                {isTopicOpen && (
                                  <div className="overflow-hidden">
                                    <div className="px-2.5 pb-2.5 pt-1 space-y-1.5">
                                      {/* In-progress Paused Quiz Row if this topic is paused */}
                                      {topicPaused && (
                                        <div className="rounded-lg border border-amber-500/60 bg-amber-500/10 px-2.5 py-1.5 flex items-center justify-between gap-2 shadow-xs">
                                          <div className="flex items-center gap-2 min-w-0 flex-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse flex-shrink-0" />
                                            <div className="min-w-0">
                                              <span className="text-xs font-bold text-foreground truncate block">
                                                {topicPaused.quizName || topicPaused.topic || "Quiz"}
                                              </span>
                                              <p className="text-[10px] text-muted-foreground">
                                                Q{(topicPaused.idx || 0) + 1}/{(topicPaused.prepared || topicPaused.questions || []).length} • Paused{topicPaused.timeLeft != null && ` · ${formatDuration(topicPaused.timeLeft)} left`}
                                              </p>
                                            </div>
                                          </div>
                                          <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                              onClick={() => resumePausedQuiz(topicPaused)}
                                              className="w-fit px-2.5 py-1 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all active:scale-95 cursor-pointer"
                                            >
                                              <Play className="w-3 h-3 fill-white" />
                                              Resume
                                            </button>
                                            <button
                                              onClick={() => discardPausedQuiz(topicPaused.id || topicPaused.sessionId || topicPaused)}
                                              className="p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                                              title="Discard paused quiz"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        </div>
                                      )}

                                      {/* Saved Drafts under this topic */}
                                      {tItem.drafts && tItem.drafts.length > 0 && (
                                        <div className="space-y-1.5">
                                          {tItem.drafts.map((d) => (
                                            <DraftItemCard
                                              key={d.id}
                                              d={d}
                                              onPreview={previewDraftInMock}
                                              onResume={resumeDraft}
                                              onDelete={confirmDeleteDraft}
                                            />
                                          ))}
                                        </div>
                                      )}

                                      {/* Direct list of quizzes under this topic */}
                                      {tItem.mocks.length > 0 && (
                                        <div className="space-y-1.5">
                                          {tItem.mocks.map((m) => {
                                            const isAi = m.mode === "ai" || m.created_via === "ai" || m.is_ai;
                                            const dateFormatted = m.date ? new Date(m.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
                                            const rawName = m.name || `Quiz ${m.attempt_number || 1}`;
                                            const cleanName = rawName.replace(/\s+Draft\b/gi, '').replace(/\s*\([^)]*\)/g, '').trim() || rawName;
                                            return (
                                              <div key={m.id} className="rounded-lg border border-border/80 bg-card px-2.5 py-2 hover:border-primary/30 transition-colors">
                                                {editId === m.id ? (
                                                  <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-[10px] text-muted-foreground">Correct</span>
                                                    <Input type="number" value={editForm.correct ?? ""} onChange={(e) => setEditForm({ ...editForm, correct: e.target.value })} className="h-7 w-14 text-xs" />
                                                    <span className="text-[10px] text-muted-foreground">Attempted</span>
                                                    <Input type="number" value={editForm.attempted ?? ""} onChange={(e) => setEditForm({ ...editForm, attempted: e.target.value })} className="h-7 w-14 text-xs" />
                                                    <span className="text-[10px] text-muted-foreground">Total</span>
                                                    <Input type="number" value={editForm.total_questions ?? ""} onChange={(e) => setEditForm({ ...editForm, total_questions: e.target.value })} className="h-7 w-14 text-xs" />
                                                    <Button size="sm" onClick={saveEdit} className="h-7 px-2"><Check className="w-3.5 h-3.5" /></Button>
                                                    <Button size="sm" variant="ghost" onClick={() => setEditId(null)} className="h-7 px-2"><X className="w-3.5 h-3.5" /></Button>
                                                  </div>
                                                ) : renameId === m.id ? (
                                                  <div className="flex items-center gap-2">
                                                    <input autoFocus value={renameText} onChange={(e) => setRenameText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") saveRename(); if (e.key === "Escape") setRenameId(null); }} className="flex-1 h-7 rounded-lg border border-input bg-background px-2 text-xs outline-none focus:ring-1 focus:ring-primary" />
                                                    <button onClick={saveRename} className="p-1 rounded hover:bg-primary/10"><Check className="w-3.5 h-3.5 text-primary" /></button>
                                                    <button onClick={() => setRenameId(null)} className="p-1 rounded hover:bg-accent"><X className="w-3.5 h-3.5 text-muted-foreground" /></button>
                                                  </div>
                                                ) : (
                                                  <div
                                                    role="button"
                                                    tabIndex={0}
                                                    onClick={() =>
                                                      setAttendedActionTarget({
                                                        title: cleanName,
                                                        subjectName: subject.name,
                                                        examLabel: "SSC CGL",
                                                        attempts: tItem.mocks,
                                                        selectedAttempt: m,
                                                      })
                                                    }
                                                    onKeyDown={(e) => {
                                                      if (e.key === "Enter" || e.key === " ") {
                                                        e.preventDefault();
                                                        setAttendedActionTarget({
                                                          title: cleanName,
                                                          subjectName: subject.name,
                                                          examLabel: "SSC CGL",
                                                          attempts: tItem.mocks,
                                                          selectedAttempt: m,
                                                        });
                                                      }
                                                    }}
                                                    className="flex flex-col gap-1.5 w-full py-0.5 cursor-pointer"
                                                  >
                                                    <div className="w-full flex items-center justify-between gap-2">
                                                      <span className="text-xs font-bold text-foreground whitespace-normal break-words leading-snug" title={cleanName}>
                                                        {cleanName}
                                                      </span>
                                                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[10px] font-bold shrink-0">
                                                        <CheckCircle2 className="w-2.5 h-2.5" /> Attended
                                                      </span>
                                                    </div>
                                                    <div className="flex items-center justify-between w-full pt-1.5 border-t border-border/40">
                                                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground min-w-0">
                                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded leading-none shrink-0 ${isAi ? "bg-primary/15 text-primary" : "bg-blue-500/20 text-blue-700 dark:text-blue-300"}`}>
                                                          {isAi ? "AI" : "Cus"}
                                                        </span>
                                                        {dateFormatted && <span>({dateFormatted})</span>}
                                                        <span>•</span>
                                                        <span className="font-semibold text-foreground tabular-nums">Score: {m.correct}/{m.total_questions ?? m.total ?? 0}</span>
                                                      </div>
                                                      <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                                                        <button onClick={() => { setAddQuestionTarget(m); setShowAddQuestionModal(true); }} className="p-1 rounded hover:bg-primary/10 text-primary transition-colors cursor-pointer" title="Edit / Add Questions"><Plus className="w-3 h-3" /></button>
                                                        <button onClick={() => startRename(m)} className="p-1 rounded hover:bg-primary/10 text-muted-foreground hover:text-foreground transition-colors cursor-pointer" title="Rename"><Pencil className="w-3 h-3" /></button>
                                                        <button
                                                          onClick={() =>
                                                            setAttendedActionTarget({
                                                              title: cleanName,
                                                              subjectName: subject.name,
                                                              examLabel: "SSC CGL",
                                                              attempts: tItem.mocks,
                                                              selectedAttempt: m,
                                                            })
                                                          }
                                                          className="p-1 rounded hover:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 transition-colors cursor-pointer"
                                                          title="View Solutions & Analysis or Re-attend"
                                                        >
                                                          <Eye className="w-3 h-3" />
                                                        </button>
                                                        <button onClick={() => setReplay(m)} className="p-1 rounded hover:bg-primary/10 text-primary transition-colors cursor-pointer" title="Re-attend Quiz (preserves history)"><RotateCw className="w-3 h-3" /></button>
                                                        <button onClick={() => setConfirmDelete({ title: "Delete Mock Result", message: "Are you sure you want to delete this result?", action: () => { deleteMock(m.id); toast.success("✓ Mock result deleted"); refresh(); } })} className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors cursor-pointer" title="Delete"><Trash2 className="w-3 h-3" /></button>
                                                      </div>
                                                    </div>
                                                  </div>
                                                )}
                                              </div>
                                            );
                                          })}
                                        </div>
                                      )}

                                      <TopicMistakeLog subjectId={activeSubject} subjectName={subject.name} topic={tItem.topic} heading={hGroup.title} headingId={hGroup.id} />
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                          {remainingTopics > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setHeadingTopicLimits((prev) => ({
                                  ...prev,
                                  [hKey]: (prev[hKey] || PAGE_SIZE) + PAGE_SIZE,
                                }))
                              }
                              className="w-full py-2 text-xs font-semibold text-primary hover:bg-accent/50 rounded-lg border border-dashed border-border transition-colors cursor-pointer"
                            >
                              Show {Math.min(PAGE_SIZE, remainingTopics)} more topics ({remainingTopics} remaining)
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ── CALCULATION PRACTICE ── */}
      {view === "calculation" && (
        <Suspense fallback={<div className="min-h-[35vh] flex items-center justify-center"><div className="w-6 h-6 border-3 border-primary border-t-transparent rounded-full animate-spin" /></div>}>
          <CalculationPractice />
        </Suspense>
      )}

      {/* ── MOCK LOG ── */}
      {view === "log" && (
        <div className="space-y-3">
          <div className="rounded-xl border border-border bg-card p-2.5 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Mock Log</p>
              <p className="text-xs text-muted-foreground mt-0.5">Attended &amp; logged mocks</p>
            </div>
          </div>
          <button onClick={() => setShowWholeAI(v => !v)} className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-primary/40 bg-primary/5 text-primary py-2.5 text-sm font-medium hover:bg-primary/10 transition-all cursor-pointer">
            <Sparkles className="w-4 h-4" /> AI Analysis — All Mocks
          </button>
          {showWholeAI && (
            <Suspense fallback={null}>
              <MockLogAIReport onClose={() => setShowWholeAI(false)} />
            </Suspense>
          )}
          <button onClick={() => setLogDay(getTodayKey())} className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-medium hover:bg-primary/90">
            <Plus className="w-4 h-4" /> Add Log
          </button>
          <Suspense fallback={null}>
            <MockLogList />
          </Suspense>
        </div>
      )}

      {/* Attended Quiz Action Modal: View Solutions & Analysis / Re-attend Quiz */}
      {attendedActionTarget && (
        <Suspense fallback={null}>
          <AttendedQuizActionModal
            isOpen={!!attendedActionTarget}
            title={attendedActionTarget.title}
            subjectName={attendedActionTarget.subjectName}
            examLabel={attendedActionTarget.examLabel}
            attempts={attendedActionTarget.attempts}
            selectedAttempt={attendedActionTarget.selectedAttempt}
            onClose={() => setAttendedActionTarget(null)}
            onViewSolutions={(att) => {
              setAttendedActionTarget(null);
              setViewMock(att);
            }}
            onReattend={(att) => {
              setAttendedActionTarget(null);
              if (att) setReplay(att);
            }}
          />
        </Suspense>
      )}

      {/* Hydrated Review Mode Modal for topic mock attempt */}
      {viewMock && (
        <Suspense fallback={null}>
          <QuizSolutionReviewModal
            attempt={viewMock}
            allGroupAttempts={
              viewMock.mock_group_id
                ? mocks
                    .filter((m) => m.mock_group_id === viewMock.mock_group_id)
                    .sort((a, b) => (a.attempt_number || 1) - (b.attempt_number || 1))
                : []
            }
            onClose={() => setViewMock(null)}
            onReattend={(att) => {
              setViewMock(null);
              if (att) setReplay(att);
            }}
            onAddQuestions={(att) => {
              setAddQuestionTarget(att);
              setShowAddQuestionModal(true);
            }}
            onEditQuestion={(q, index) => setEditMockQ({ q, index })}
            onDeleteAttempt={(a, i) =>
              setConfirmDelete({
                title: "Delete Attempt",
                message: `Are you sure you want to delete Attempt ${i + 1}?`,
                action: () => {
                  deleteMock(a.id);
                  refresh();
                  setViewMock(null);
                },
              })
            }
          />
        </Suspense>
      )}

      {logDay && (
        <Suspense fallback={null}>
          <DayLogDialog dayKey={logDay} initialTab="fullmock" onClose={() => { setLogDay(null); refresh(); }} />
        </Suspense>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setConfirmDelete(null)}>
          <div className="bg-card rounded-2xl border border-border p-5 max-w-sm w-full space-y-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div>
              <h3 className="font-semibold text-base text-foreground">{confirmDelete.title || "Confirm Delete"}</h3>
              <p className="text-xs text-muted-foreground mt-1">{confirmDelete.message || "Are you sure you want to delete this? [Yes] / [Cancel]"}</p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl border border-border text-xs font-medium hover:bg-accent transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  confirmDelete.action?.();
                  setConfirmDelete(null);
                }}
                className="px-4 py-2 rounded-xl bg-destructive text-destructive-foreground text-xs font-medium hover:opacity-90 transition-opacity"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddQuestionModal && (
        <Suspense fallback={null}>
          <ManualAddQuestionModal
            isOpen={showAddQuestionModal}
            onClose={() => { setShowAddQuestionModal(false); setAddQuestionTarget(null); }}
            onAdd={handleAddQuestionToSavedMock}
            title={`Add Question to ${addQuestionTarget?.name || viewMock?.name || "Quiz"}`}
          />
        </Suspense>
      )}

      {editMockQ && (
        <Suspense fallback={null}>
          <QuestionEditModal
            isOpen={!!editMockQ}
            onClose={() => setEditMockQ(null)}
            questionObj={editMockQ?.q}
            question={editMockQ?.q}
            questionIndex={editMockQ?.index || 0}
            onSave={handleSaveMockQuestion}
          />
        </Suspense>
      )}

      {showDeletedModal && (
        <Suspense fallback={null}>
          <DeletedItemsModal
            isOpen={showDeletedModal}
            onClose={() => { setShowDeletedModal(false); refresh(); }}
            onRestored={() => refresh()}
          />
        </Suspense>
      )}
    </div>
  );
}
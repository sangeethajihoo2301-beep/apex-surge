import { useState, useEffect, useRef, useCallback } from "react";
import { X, Loader2, Settings2, FileText, Sparkles, ChevronRight, ListChecks, Bookmark, FolderOpen, Trash2, Plus, Pencil, CheckCircle2, Save, Eye, Play } from "lucide-react";
import localforage from "localforage";
import { generateQuestions } from "@/lib/aiClient";
import {
  addMockAttempt,
  addMistakes,
  getUsedQuestions,
  addUsedQuestions,
  upsertSession,
  getSessions,
  getMistakes,
  resolveMistakesByQuestions,
  getMocksByTopic,
  setSyllabusTopic,
  getQuizDrafts,
  saveQuizDraft,
  deleteQuizDraft,
  deleteQuizDraftAsync,
  saveActiveQuizSession,
  clearActiveQuizSession,
  getPausedQuizByTopic,
  saveQuizProgress
} from "@/lib/storage";
import { getLocalDateKey, getTodayKey, getSyllabus, syllabusTopicId, parseBulkQuestions, sanitizeQuestions, getSubjectById, formatDuration } from "@/lib/studyUtils";
import { getDefaultQuizForTopic, ensureSubjectBankLoaded } from "@/data/defaultTopicQuizzes";
import { orderMathsQuestionsByModelAndDifficulty } from "@/utils/mathsModelOrdering";
import { QuizPlayer } from "./QuizPlayer";
import { QuizAIEditor } from "./QuizAIEditor";
import { CelebrationOverlay } from "./CelebrationOverlay";
import { ManualAddQuestionModal } from "./ManualAddQuestionModal";
import { QuestionEditModal } from "./QuestionEditModal";
import { useBackGuard } from "@/hooks/useBackGuard";
import { toast } from "@/components/ui/use-toast";
import { deepMergeQuestion, saveActiveQuizDraft, purgeDiscardedQuiz, isDraftExpired } from "@/utils/quizStorage";
import { hydrateQuizAttempt } from "@/utils/quizLogHydrator";
import { MathRenderer } from "./MathRenderer";

function normalizeTopicForMatch(str) {
  return String(str || "")
    .replace(/^\[SSC\s+(?:CGL|CPO)\]\s*/i, "")
    .replace(/\s*\([^)]*\)\s*$/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function markSyllabusTopicQuizzed(subId, topicTitle, headingId, candidateTopicId, patch) {
  if (!subId) return;
  const primaryExam = "cgl";

  // 1. Update candidateTopicId directly if provided
  if (candidateTopicId) {
    setSyllabusTopic(candidateTopicId, patch, primaryExam);
  }

  // 2. Always resolve and update the canonical syllabusTopicId(subId, h, i) so Syllabus.jsx reflects it immediately
  const rawTarget = String(topicTitle || "").replace(/^\[SSC\s+(?:CGL|CPO)\]\s*/i, "").trim();
  const cleanTarget = normalizeTopicForMatch(rawTarget);
  if (!cleanTarget) return;

  const examsToCheck = ["cgl"];
  for (const ex of examsToCheck) {
    const syl = getSyllabus(subId) || [];
    let matchedInExam = false;

    // Pass 1: Exact match within matching heading (or any heading if headingId not set)
    for (const h of syl) {
      if (headingId && h.id && h.id !== headingId) continue;
      for (let i = 0; i < (h.topics || []).length; i++) {
        const tClean = normalizeTopicForMatch(h.topics[i]);
        if (tClean && tClean === cleanTarget) {
          setSyllabusTopic(syllabusTopicId(subId, h, i), patch, ex);
          matchedInExam = true;
        }
      }
    }

    // Pass 2: Exact match across any heading in this subject
    if (!matchedInExam) {
      for (const h of syl) {
        for (let i = 0; i < (h.topics || []).length; i++) {
          const tClean = normalizeTopicForMatch(h.topics[i]);
          if (tClean && tClean === cleanTarget) {
            setSyllabusTopic(syllabusTopicId(subId, h, i), patch, ex);
            matchedInExam = true;
          }
        }
      }
    }

    // Pass 3: Substring match if still not matched
    if (!matchedInExam) {
      for (const h of syl) {
        if (headingId && h.id && h.id !== headingId) continue;
        for (let i = 0; i < (h.topics || []).length; i++) {
          const tClean = normalizeTopicForMatch(h.topics[i]);
          if (tClean && (cleanTarget.includes(tClean) || tClean.includes(cleanTarget))) {
            setSyllabusTopic(syllabusTopicId(subId, h, i), patch, ex);
            matchedInExam = true;
          }
        }
      }
    }
  }
}

export function MockFlow({ subject, topic, heading, headingId, topicId, onClose, onDone, replay, resumeData }) {
  const [activeResumeData, setActiveResumeData] = useState(() => resumeData || null);
  const effectiveHeading = heading || activeResumeData?.heading || activeResumeData?.heading_title || activeResumeData?.headingTitle || resumeData?.heading || resumeData?.heading_title || resumeData?.headingTitle || replay?.heading || replay?.heading_title || null;
  const effectiveHeadingId = headingId || activeResumeData?.heading_id || activeResumeData?.headingId || resumeData?.heading_id || resumeData?.headingId || replay?.heading_id || null;
  const effectiveTopicId = topicId || activeResumeData?.topic_id || activeResumeData?.topicId || resumeData?.topic_id || resumeData?.topicId || replay?.topic_id || null;
  const [phase, setPhase] = useState(resumeData ? "playing" : (replay ? "playing" : "menu"));
  const [difficulty] = useState("medium");
  const [_questions, setQuestions] = useState(() => {
    if (resumeData) return resumeData.prepared || resumeData.questions || [];
    if (replay) return replay.questions || [];
    return [];
  });
  const [playerQuestions, setPlayerQuestions] = useState(() => {
    if (resumeData) return resumeData.prepared || resumeData.questions || [];
    if (replay) return replay.questions || [];
    return [];
  });
  const [playerKey, setPlayerKey] = useState(0);
  const [lastWrong, setLastWrong] = useState([]);
  const [settings, setSettings] = useState(resumeData ? (resumeData.settings || { shuffleQ: false, shuffleO: false, timePerQ: null, negative: 0 }) : (replay ? (replay.settings || { shuffleQ: false, shuffleO: false, timePerQ: null, negative: 0 }) : { shuffleQ: false, shuffleO: false, timePerQ: null, negative: 0 }));
  const [error, setError] = useState(null);
  const [mode, setMode] = useState(resumeData ? resumeData.mode || "ai" : (replay ? replay.mode || "ai" : "ai"));
  const [bulkText, setBulkText] = useState("");
  const [parsed, setParsed] = useState([]);
  const [done, setDone] = useState(false);
  const [celebrate, setCelebrate] = useState(null);
  const [aiParsing, setAiParsing] = useState(false);
  const [paused, setPaused] = useState(false);
  const [quizName, setQuizName] = useState(() => {
    if (resumeData?.quizName || resumeData?.title || resumeData?.name) return resumeData.quizName || resumeData.title || resumeData.name;
    if (replay?.name || replay?.title) return replay.name || replay.title;
    return "";
  });
  const [questionCount, setQuestionCount] = useState(10);
  const [currentDraftId, setCurrentDraftId] = useState(null);
  const [topicDrafts, setTopicDrafts] = useState([]);
  const draftsList = topicDrafts;
  const [previewDraft, setPreviewDraft] = useState(null);
  const [showDraftManualAdd, setShowDraftManualAdd] = useState(false);
  const [editingDraftQIndex, setEditingDraftQIndex] = useState(null);
  const [editingParsedQIndex, setEditingParsedQIndex] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const mockStartRef = useRef(null);
  const doneRef = useRef(false);
  const pausedRef = useRef(false);
  const currentSessionIdRef = useRef(
    resumeData?.quizSessionId || resumeData?.quiz_session_id || resumeData?.sessionId || resumeData?.id || replay?.quizSessionId || null
  );
  const totalElapsedSecRef = useRef(
    Math.max(Number(resumeData?.elapsedSeconds) || 0, Number(resumeData?.elapsedSec) || 0, Number(resumeData?.timeSpent) || 0)
  );
  const todayDateRef = useRef(getLocalDateKey());
  const todayLoggedSecRef = useRef(0);
  const loggedByDateRef = useRef(
    resumeData?.loggedByDate && typeof resumeData.loggedByDate === "object"
      ? { ...resumeData.loggedByDate }
      : {}
  );
  const sessionStartedAtRef = useRef(resumeData?.startedAt || new Date().toISOString());

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Seed today's already-logged seconds & prior-day splits for an existing quiz session so resuming never bleeds yesterday's time into today
  const hydrateLoggedSecondsForSession = useCallback((sessId, resumeObj = null) => {
    const today = getTodayKey();
    todayDateRef.current = today;
    const prevByDate =
      resumeObj?.loggedByDate && typeof resumeObj.loggedByDate === "object"
        ? { ...resumeObj.loggedByDate }
        : {};
    let existingTodaySec = Number(prevByDate[today]) || 0;
    if (sessId) {
      try {
        const prefix = `quiz_run_${sessId}_`;
        const allSess = getSessions() || [];
        for (let i = 0; i < allSess.length; i++) {
          const s = allSess[i];
          if (!s) continue;
          const sidStr = String(s.id || "");
          const matchesSess =
            sidStr.startsWith(prefix) ||
            s.quizSessionId === sessId ||
            s.quiz_session_id === sessId;
          if (!matchesSess) continue;
          const sDate = s.date || (sidStr.startsWith(prefix) ? sidStr.slice(prefix.length) : null);
          const sDur = Math.max(0, Math.round(Number(s.duration_seconds) || 0));
          if (sDate && sDur > 0) {
            prevByDate[sDate] = Math.max(Number(prevByDate[sDate]) || 0, sDur);
            if (sDate === today) {
              existingTodaySec = Math.max(existingTodaySec, sDur);
            }
          }
        }
      } catch {}
    }
    todayLoggedSecRef.current = existingTodaySec;
    if (existingTodaySec > 0) prevByDate[today] = existingTodaySec;
    loggedByDateRef.current = prevByDate;

    const sumByDate = Object.values(prevByDate).reduce((acc, v) => acc + (Math.max(0, Number(v) || 0)), 0);
    const resumeQTimesSum = Array.isArray(resumeObj?.questionTimes)
      ? Math.round(resumeObj.questionTimes.reduce((acc, v) => acc + (Number(v) || 0), 0))
      : 0;
    totalElapsedSecRef.current = Math.max(
      Number(resumeObj?.elapsedSeconds) || 0,
      Number(resumeObj?.elapsedSec) || 0,
      Number(resumeObj?.timeSpent) || 0,
      resumeQTimesSum,
      sumByDate,
      existingTodaySec
    );
    sessionStartedAtRef.current = resumeObj?.startedAt || new Date().toISOString();
  }, []);

  useEffect(() => {
    if (resumeData) {
      const sid = resumeData.quizSessionId || resumeData.quiz_session_id || resumeData.sessionId || resumeData.id || null;
      if (sid) currentSessionIdRef.current = sid;
      hydrateLoggedSecondsForSession(sid, resumeData);
    }
  }, [resumeData, hydrateLoggedSecondsForSession]);

  const refreshDefaultQuestionsIfNeeded = useCallback((sess) => {
    if (!sess || typeof sess !== "object") return sess;
    const curList = sess.prepared || sess.questions || [];
    if (!Array.isArray(curList) || curList.length === 0) return sess;

    const resolvedSubjectId = String(sess.subjectId || sess.subject_id || subject?.id || "").toLowerCase();
    const resolvedTopic = sess.topic || sess.topicName || topic || "";
    const isQuantTopicQuiz =
      (resolvedSubjectId === "quant" || resolvedSubjectId === "maths" || resolvedSubjectId === "math") &&
      !sess.shiftCode &&
      resolvedSubjectId !== "full_mock";

    const getCanonicalKey = (q, fallbackIdx = -1) => {
      const k = q?.id || q?.quesId || q?.questionId || q?.shift_id;
      return k ? String(k).trim() : `idx_${fallbackIdx}`;
    };

    // Snapshot user's saved answers, per-question times, and current question ID before re-ordering
    const oldAnswers = Array.isArray(sess.answers) ? sess.answers : [];
    const oldTimes = Array.isArray(sess.questionTimes) ? sess.questionTimes : [];
    const oldIdx = typeof sess.idx === "number" && sess.idx >= 0 && sess.idx < curList.length ? sess.idx : 0;
    const activeKeyBefore = getCanonicalKey(curList[oldIdx], oldIdx);
    const ansByKey = new Map();
    const timeByKey = new Map();
    const curKeySet = new Set();
    for (let i = 0; i < curList.length; i++) {
      const k = getCanonicalKey(curList[i], i);
      curKeySet.add(k);
      if (i < oldAnswers.length && oldAnswers[i] !== null && oldAnswers[i] !== undefined) {
        ansByKey.set(k, oldAnswers[i]);
      }
      if (i < oldTimes.length && Number(oldTimes[i]) > 0) {
        timeByKey.set(k, Number(oldTimes[i]));
      }
    }

    const fresh = getDefaultQuizForTopic({
      subjectId: sess.subjectId || sess.subject_id || subject?.id,
      topicTitle: resolvedTopic,
      headingId: sess.headingId || sess.heading_id || effectiveHeadingId,
      topicId: sess.topicId || sess.topic_id || effectiveTopicId,
      exam: "cgl",
      shiftCode: sess.shiftCode,
      shiftSlot: sess.shiftSlot,
    });

    const freshMap = new Map();
    const freshQuestions =
      fresh && !fresh._isStub && Array.isArray(fresh.questions) && fresh.questions.length > 0
        ? fresh.questions
        : [];
    for (const fq of freshQuestions) {
      const k = getCanonicalKey(fq);
      if (k) freshMap.set(k, fq);
      if (fq?.quesId) freshMap.set(String(fq.quesId).trim(), fq);
      if (fq?.questionId) freshMap.set(String(fq.questionId).trim(), fq);
    }

    const mergeWithFresh = (cq) => {
      const k = getCanonicalKey(cq);
      const freshQ =
        freshMap.get(k) ||
        (cq?.quesId ? freshMap.get(String(cq.quesId).trim()) : null) ||
        (cq?.questionId ? freshMap.get(String(cq.questionId).trim()) : null) ||
        null;
      if (freshQ) {
        return {
          ...cq,
          question: freshQ.question,
          options: freshQ.options,
          explanation: freshQ.explanation,
          formula: freshQ.formula ?? cq.formula,
          answer: freshQ.answer ?? cq.answer,
          year: freshQ.year ?? cq.year,
          questionId: freshQ.questionId ?? cq.questionId,
          quesId: freshQ.quesId ?? cq.quesId,
          shiftCode: freshQ.shiftCode ?? cq.shiftCode,
          shiftLabel: freshQ.shiftLabel ?? cq.shiftLabel,
          model: freshQ.model ?? cq.model,
          modelNumber: freshQ.modelNumber ?? cq.modelNumber,
          modelOrder: freshQ.modelOrder ?? cq.modelOrder,
          methodSignature: freshQ.methodSignature ?? cq.methodSignature,
          methodLabel: freshQ.methodLabel ?? cq.methodLabel,
          methodClusterRank: freshQ.methodClusterRank ?? cq.methodClusterRank,
          methodOrder: freshQ.methodOrder ?? cq.methodOrder,
          stemType: freshQ.stemType ?? cq.stemType,
          stemTypeLabel: freshQ.stemTypeLabel ?? cq.stemTypeLabel,
          difficulty: freshQ.difficulty ?? cq.difficulty,
          difficultyScore: freshQ.difficultyScore ?? cq.difficultyScore,
          complexityScore: freshQ.complexityScore ?? cq.complexityScore,
        };
      }
      return sanitizeQuestions([cq])[0] || cq;
    };

    let updatedList = curList.map(mergeWithFresh);

    // For Maths topicwise quizzes (when not intentionally shuffled), NEVER keep stale frozen order:
    // re-apply the exact curated (modelNumber -> methodClusterRank -> stemType -> complexityScore) order!
    if (isQuantTopicQuiz && !sess?.settings?.shuffleQ) {
      if (freshQuestions.length > 0) {
        // Pull the exact subset of paused questions in the fresh curated bank order
        const matchedKeys = new Set();
        const orderedFromFresh = [];
        for (const fq of freshQuestions) {
          const fk = getCanonicalKey(fq);
          const fqAlt = fq?.quesId ? String(fq.quesId).trim() : null;
          const fqAlt2 = fq?.questionId ? String(fq.questionId).trim() : null;
          const hitKey = curKeySet.has(fk)
            ? fk
            : fqAlt && curKeySet.has(fqAlt)
              ? fqAlt
              : fqAlt2 && curKeySet.has(fqAlt2)
                ? fqAlt2
                : null;
          if (hitKey && !matchedKeys.has(hitKey)) {
            matchedKeys.add(hitKey);
            orderedFromFresh.push(fq);
          }
        }
        // Append any custom/legacy questions not present in freshQuestions so zero questions are lost
        const extras = updatedList.filter((q, i) => !matchedKeys.has(getCanonicalKey(q, i)));
        const combined = extras.length > 0 ? [...orderedFromFresh, ...extras] : orderedFromFresh;
        updatedList = orderMathsQuestionsByModelAndDifficulty(combined, resolvedTopic);
      } else {
        // Even before async bank finishes loading, immediately sort curList by canonical 4-key comparator
        updatedList = orderMathsQuestionsByModelAndDifficulty(updatedList, resolvedTopic);
      }
    }

    // Remap saved answers, timings, and active index onto updatedList by canonical question ID
    const remappedAnswers = updatedList.map((q, i) => {
      const k = getCanonicalKey(q, i);
      const alt1 = q?.quesId ? String(q.quesId).trim() : null;
      const alt2 = q?.questionId ? String(q.questionId).trim() : null;
      if (ansByKey.has(k)) return ansByKey.get(k);
      if (alt1 && ansByKey.has(alt1)) return ansByKey.get(alt1);
      if (alt2 && ansByKey.has(alt2)) return ansByKey.get(alt2);
      return null;
    });

    const remappedTimes = updatedList.map((q, i) => {
      const k = getCanonicalKey(q, i);
      const alt1 = q?.quesId ? String(q.quesId).trim() : null;
      const alt2 = q?.questionId ? String(q.questionId).trim() : null;
      if (timeByKey.has(k)) return timeByKey.get(k);
      if (alt1 && timeByKey.has(alt1)) return timeByKey.get(alt1);
      if (alt2 && timeByKey.has(alt2)) return timeByKey.get(alt2);
      return 0;
    });

    let remappedIdx = updatedList.findIndex((q, i) => {
      const k = getCanonicalKey(q, i);
      return k === activeKeyBefore || String(q?.quesId || "").trim() === activeKeyBefore || String(q?.questionId || "").trim() === activeKeyBefore;
    });
    if (remappedIdx < 0) remappedIdx = Math.min(oldIdx, Math.max(0, updatedList.length - 1));

    return {
      ...sess,
      prepared: updatedList,
      questions: updatedList,
      answers: remappedAnswers,
      questionTimes: remappedTimes,
      idx: remappedIdx,
    };
  }, [subject?.id, topic, effectiveHeadingId, effectiveTopicId]);

  const lastResumeKeyRef = useRef(null);

  useEffect(() => {
    if (resumeData) {
      const rKey = `${resumeData.id || resumeData.sessionId || ""}:::${resumeData.title || resumeData.quizName || ""}:::${(resumeData.prepared || resumeData.questions || []).length}`;
      if (lastResumeKeyRef.current === rKey) return;
      lastResumeKeyRef.current = rKey;

      const targetSubjId = resumeData.subjectId || resumeData.subject_id || subject?.id;
      if (targetSubjId) {
        ensureSubjectBankLoaded(targetSubjId);
      }

      const synced = refreshDefaultQuestionsIfNeeded(resumeData);
      setActiveResumeData(synced);
      const list = synced.prepared || synced.questions || [];
      if (list.length > 0) {
        setQuestions(list);
        setPlayerQuestions(list);
        setParsed(list);
        setPhase("playing");
      }
      if (synced.quizName || synced.title || synced.name) {
        setQuizName(synced.quizName || synced.title || synced.name);
      }
      if (synced.settings) {
        setSettings(synced.settings);
      }
      if (synced.mode) {
        setMode(synced.mode);
      }
    }
  }, [resumeData, refreshDefaultQuestionsIfNeeded, subject?.id]);

  useEffect(() => {
    const handleBankLoaded = () => {
      if (activeResumeData) {
        const synced = refreshDefaultQuestionsIfNeeded(activeResumeData);
        if (synced !== activeResumeData) {
          const list = synced.prepared || synced.questions || [];
          setActiveResumeData(synced);
          setQuestions(list);
          setPlayerQuestions(list);
          setParsed(list);
          if (synced.quizName || synced.title) setQuizName(synced.quizName || synced.title);
          sessionRef.current.prepared = list;
        }
      }
    };
    window.addEventListener("ssc-question-bank-loaded", handleBankLoaded);
    return () => window.removeEventListener("ssc-question-bank-loaded", handleBankLoaded);
  }, [activeResumeData, refreshDefaultQuestionsIfNeeded]);

  useEffect(() => {
    if (replay?.previewDraft) {
      setPreviewDraft(replay.previewDraft);
    } else if (replay?.draftData) {
      loadDraft(replay.draftData, { openSettings: replay.openSettings });
    } else if (replay && (!Array.isArray(replay.questions) || replay.questions.length === 0) && !resumeData) {
      let active = true;
      hydrateQuizAttempt(replay)
        .then((hydrated) => {
          if (!active) return;
          const list = Array.isArray(hydrated?.questions) ? hydrated.questions : [];
          if (list.length > 0) {
            // Strip prior userAnswer so re-attending starts completely fresh
            const freshList = list.map((q) => {
              const { userAnswer: _u, timeTaken: _t, time_taken_seconds: _ts, ...cleanQ } = q || {};
              return cleanQ;
            });
            setQuestions(freshList);
            setPlayerQuestions(freshList);
            setParsed(freshList);
            sessionRef.current.prepared = freshList;
            setPhase("playing");
          }
        })
        .catch(() => {});
      return () => {
        active = false;
      };
    }
  }, [replay, resumeData]);

  function getSessionId() {
    if (!currentSessionIdRef.current) {
      currentSessionIdRef.current = `pq_${subject?.id || "quiz"}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    }
    return currentSessionIdRef.current;
  }

  const sessionRef = useRef({
    prepared: resumeData?.prepared || resumeData?.questions || [],
    idx: resumeData?.idx || 0,
    answers: resumeData?.answers || [],
    questionTimes: resumeData?.questionTimes || [],
    timeLeft: resumeData?.timeLeft,
    totalTimeLeft: resumeData?.totalTimeLeft,
    extraTimeSec: resumeData?.extraTimeSec || 0,
    isExtraTimeMode: !!resumeData?.isExtraTimeMode,
    paused: false,
  });

  const matchesCurrentTopic = useCallback((d) => {
    if (!d) return false;

    const dTopicId = d.topicId || d.topic_id;
    const targetTopicId = effectiveTopicId || topicId;
    const curNorm = String(topic || "").trim().toLowerCase();
    const dTopic = String(d.topic || d.topicName || "").trim().toLowerCase();
    const cleanCur = curNorm.replace(/[^a-z0-9]/g, "");
    const cleanD = dTopic.replace(/[^a-z0-9]/g, "");

    if (targetTopicId && dTopicId && String(dTopicId).trim() === String(targetTopicId).trim()) {
      return true;
    }
    if (!cleanCur || !cleanD) return false;
    return cleanCur === cleanD;
  }, [topic, effectiveTopicId, topicId, subject?.id]);

  const getCleanPausedSession = useCallback(() => {
    const s = getPausedQuizByTopic(subject?.id, topic, effectiveHeadingId, effectiveTopicId);
    if (!s || isDraftExpired(s)) return null;
    return refreshDefaultQuestionsIfNeeded(s);
  }, [subject?.id, topic, effectiveHeadingId, effectiveTopicId, refreshDefaultQuestionsIfNeeded]);

  const [topicPausedSession, setTopicPausedSession] = useState(getCleanPausedSession);

  const refreshDraftsList = useCallback(() => {
    const all = getQuizDrafts();
    if (!Array.isArray(all)) {
      setTopicDrafts([]);
    } else {
      const filtered = all.filter((d) => matchesCurrentTopic(d) && !isDraftExpired(d));
      setTopicDrafts(filtered);
    }
    setTopicPausedSession(getCleanPausedSession());
  }, [matchesCurrentTopic, getCleanPausedSession]);

  function handleResumePausedQuiz() {
    if (!topicPausedSession) return;
    const synced = refreshDefaultQuestionsIfNeeded(topicPausedSession);
    const list = synced.prepared || synced.questions || [];
    if (list.length > 0) {
      const sanitized = sanitizeQuestions(list);
      setParsed(sanitized);
      setPlayerQuestions(sanitized);
      setQuestions(sanitized);
      const sid = synced.sessionId || synced.id || null;
      if (sid) currentSessionIdRef.current = sid;
      hydrateLoggedSecondsForSession(sid, synced);
      setPaused(false);
      pausedRef.current = false;
      mockStartRef.current = Date.now();
      setActiveResumeData(synced);
      if (synced.quizName || synced.title) {
        setQuizName(synced.quizName || synced.title);
      }
      sessionRef.current = {
        prepared: sanitized,
        idx: synced.idx || 0,
        answers: synced.answers || Array(sanitized.length).fill(null),
        questionTimes: Array.isArray(synced.questionTimes) ? synced.questionTimes : Array(sanitized.length).fill(0),
        timeLeft: synced.timeLeft != null ? synced.timeLeft : null,
        totalTimeLeft: synced.totalTimeLeft != null ? synced.totalTimeLeft : null,
        extraTimeSec: synced.extraTimeSec || 0,
        isExtraTimeMode: !!synced.isExtraTimeMode,
        paused: false,
      };
      setPhase("playing");
      toast({ title: "Resumed Quiz ⚡", description: `Resumed paused quiz for "${topic || 'Topic'}"` });
    }
  }

  useEffect(() => {
    if (phase === "playing") return;
    refreshDraftsList();
    let debounceTimer;
    const handleStorageChange = (e) => {
      const k = e?.detail?.key;
      if (k === "active_quiz_session" || k === "ssc_quiz_session" || k === "apex_surge_last_updated") {
        return;
      }
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(refreshDraftsList, 80);
    };
    window.addEventListener("ssc-storage", handleStorageChange);
    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener("ssc-storage", handleStorageChange);
    };
  }, [refreshDraftsList, phase, topic, subject?.id, effectiveHeadingId, effectiveTopicId]);

  function handleAddQuestionToDraft(newQs) {
    if (!previewDraft) return;
    const addedArr = Array.isArray(newQs) ? newQs : [newQs];
    if (!addedArr.length) return;
    try {
      const currentQs = Array.isArray(previewDraft.questions)
        ? [...previewDraft.questions]
        : (Array.isArray(previewDraft.prepared) ? [...previewDraft.prepared] : parseBulkQuestions(previewDraft.raw_text || previewDraft.bulkText || ""));
      const updatedQs = [...currentQs, ...addedArr];
      const updatedDraft = {
        ...previewDraft,
        heading: previewDraft.heading || effectiveHeading,
        heading_id: previewDraft.heading_id || effectiveHeadingId,
        topic_id: previewDraft.topic_id || effectiveTopicId,
        topic: previewDraft?.topic || topic || "Custom Quiz",
        topicName: previewDraft?.topicName || previewDraft?.topic || topic || "Custom Quiz",
        questions: [...updatedQs],
        prepared: [...updatedQs],
        updated_at: new Date().toISOString()
      };
      const saved = saveQuizDraft(updatedDraft);
      const savedWithQs = { ...saved, questions: [...updatedQs], prepared: [...updatedQs] };
      setPreviewDraft(savedWithQs);
      setTopicDrafts((prev) => {
        const idx = prev.findIndex((d) => d.id === saved.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = savedWithQs;
          return next;
        }
        return [savedWithQs, ...prev];
      });
      refreshDraftsList();
      toast.success(`✓ Added ${addedArr.length} question(s) to draft!`);
    } catch (err) {
      console.error("handleAddQuestionToDraft failed:", err);
      toast.error(`Failed to save question: ${err?.message || "Storage write error"}`);
    }
  }

  function handleSaveDraftQuestion(index, updatedQ) {
    if (!previewDraft || index == null) return;
    try {
      const currentQs = Array.isArray(previewDraft.questions)
        ? [...previewDraft.questions]
        : (Array.isArray(previewDraft.prepared) ? [...previewDraft.prepared] : parseBulkQuestions(previewDraft.raw_text || previewDraft.bulkText || ""));
      
      if (index >= 0 && index < currentQs.length) {
        currentQs[index] = deepMergeQuestion(currentQs[index], updatedQ);
        const updatedDraft = {
          ...previewDraft,
          heading: previewDraft.heading || effectiveHeading,
          heading_id: previewDraft.heading_id || effectiveHeadingId,
          topic_id: previewDraft.topic_id || effectiveTopicId,
          topic: previewDraft?.topic || topic || "Custom Quiz",
          topicName: previewDraft?.topicName || previewDraft?.topic || topic || "Custom Quiz",
          questions: [...currentQs],
          prepared: [...currentQs],
          updated_at: new Date().toISOString()
        };
        const saved = saveQuizDraft(updatedDraft);
        saveActiveQuizDraft(saved);
        const savedWithQs = { ...saved, questions: [...currentQs], prepared: [...currentQs] };
        setPreviewDraft(savedWithQs);
        setTopicDrafts((prev) => {
          const idx = prev.findIndex((d) => d.id === saved.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = savedWithQs;
            return next;
          }
          return [savedWithQs, ...prev];
        });
        refreshDraftsList();
        toast.success(`✓ Question #${index + 1} updated!`);
      }
    } catch (err) {
      console.error("handleSaveDraftQuestion failed:", err);
      toast.error(`Failed to update question: ${err?.message || "Storage write error"}`);
    }
    setEditingDraftQIndex(null);
  }

  function handleDeleteDraftQuestion(index) {
    if (!previewDraft || index == null) return;
    try {
      const currentQs = Array.isArray(previewDraft.questions)
        ? [...previewDraft.questions]
        : (Array.isArray(previewDraft.prepared) ? [...previewDraft.prepared] : parseBulkQuestions(previewDraft.raw_text || previewDraft.bulkText || ""));
      
      if (index >= 0 && index < currentQs.length) {
        currentQs.splice(index, 1);
        const updatedDraft = {
          ...previewDraft,
          heading: previewDraft.heading || effectiveHeading,
          heading_id: previewDraft.heading_id || effectiveHeadingId,
          topic_id: previewDraft.topic_id || effectiveTopicId,
          topic: previewDraft?.topic || topic || "Custom Quiz",
          topicName: previewDraft?.topicName || previewDraft?.topic || topic || "Custom Quiz",
          questions: [...currentQs],
          prepared: [...currentQs],
          updated_at: new Date().toISOString()
        };
        const saved = saveQuizDraft(updatedDraft);
        const savedWithQs = { ...saved, questions: [...currentQs], prepared: [...currentQs] };
        setPreviewDraft(savedWithQs);
        setTopicDrafts((prev) => {
          const idx = prev.findIndex((d) => d.id === saved.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = savedWithQs;
            return next;
          }
          return [savedWithQs, ...prev];
        });
        refreshDraftsList();
        toast.success(`✓ Question deleted! (${currentQs.length} remaining)`);
      }
    } catch (err) {
      console.error("handleDeleteDraftQuestion failed:", err);
      toast.error(`Failed to delete question.`);
    }
    setEditingDraftQIndex(null);
  }

  function handleDeleteParsedQuestion(index) {
    if (index == null || index < 0) return;
    const next = [...parsed];
    next.splice(index, 1);
    setParsed(next);
    toast.success("✓ Question deleted!");
    setEditingParsedQIndex(null);
  }

  function handleLiveQuestionEdit(targetIdx, updatedQ, nextList) {
    if (!nextList || !nextList.length) return;
    
    const safeList = [...nextList];
    if (updatedQ && targetIdx >= 0 && targetIdx < safeList.length) {
      safeList[targetIdx] = deepMergeQuestion(safeList[targetIdx], updatedQ);
    }

    setQuestions(safeList);
    setParsed(safeList);

    sessionRef.current = {
      ...sessionRef.current,
      prepared: safeList,
    };
    persistSession(paused);
    saveActiveQuizDraft(sessionRef.current);

    // Sync directly to saved draft if applicable
    try {
      const allDrafts = getQuizDrafts();
      let matchedDraft = null;
      if (currentDraftId) {
        matchedDraft = allDrafts.find((d) => d.id === currentDraftId);
      }
      if (!matchedDraft && topic) {
        const norm = topic.trim().toLowerCase();
        matchedDraft = allDrafts.find(
          (d) => d.topic && d.topic.trim().toLowerCase() === norm && (!effectiveHeadingId || !d.heading_id || d.heading_id === effectiveHeadingId)
        );
      }
      if (!matchedDraft && subject?.id) {
        matchedDraft = allDrafts.find(
          (d) => d.subject_id === subject.id && (d.title === quizName || !quizName)
        );
      }
      if (matchedDraft) {
        const updatedDraft = {
          ...matchedDraft,
          heading: matchedDraft.heading || effectiveHeading,
          heading_id: matchedDraft.heading_id || effectiveHeadingId,
          topic_id: matchedDraft.topic_id || effectiveTopicId,
          questions: nextList,
          updated_at: new Date().toISOString(),
        };
        const saved = saveQuizDraft(updatedDraft);
        setTopicDrafts((prev) => {
          const idx = prev.findIndex((d) => d.id === saved.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = saved;
            return next;
          }
          return [saved, ...prev];
        });
        refreshDraftsList();
      }
    } catch (err) {
      console.warn("Failed to sync edited question to draft:", err);
    }

    toast.success(`✓ Question #${targetIdx + 1} updated in quiz & draft!`);
  }

  function handleSaveDraft(playerState = null) {
    const isLiveState = playerState && typeof playerState === "object" && !playerState.nativeEvent && !playerState.preventDefault;
    const s = /** @type {any} */ (sessionRef.current || {});
    if (isLiveState) {
      if (playerState.prepared) s.prepared = playerState.prepared;
      if (typeof playerState.idx === "number") s.idx = playerState.idx;
      if (Array.isArray(playerState.answers)) s.answers = playerState.answers;
      if (playerState.timeLeft !== undefined) s.timeLeft = playerState.timeLeft;
      if (playerState.totalTimeLeft !== undefined) s.totalTimeLeft = playerState.totalTimeLeft;
      if (playerState.extraTimeSec !== undefined) s.extraTimeSec = playerState.extraTimeSec;
      if (playerState.isExtraTimeMode !== undefined) s.isExtraTimeMode = playerState.isExtraTimeMode;
    }

    const isPlaying = phase === "playing";
    let currentQs = isPlaying ? (s.prepared || playerQuestions) : (parsed.length ? parsed : []);

    if ((!currentQs || !currentQs.length) && bulkText.trim()) {
      const autoParsed = parseBulkQuestions(bulkText);
      if (autoParsed && autoParsed.length > 0) {
        currentQs = sanitizeQuestions(autoParsed);
        setParsed(currentQs);
      }
    }

    if (!bulkText.trim() && (!currentQs || !currentQs.length)) {
      toast.error("Please enter or paste questions first.");
      return;
    }

    if (isPlaying && isLiveState && playerState.isDefaultQuiz) {
      persistSession(paused);
      const sessId = getSessionId();
      saveQuizProgress({
        quizId: sessId,
        sessionId: sessId,
        id: sessId,
        subjectId: subject?.id,
        topic,
        topicId: effectiveTopicId,
        currentIndex: s.idx || 0,
        idx: s.idx || 0,
        answers: s.answers || [],
        timeLeft: s.timeLeft,
        totalTimeLeft: s.totalTimeLeft,
        extraTimeSec: s.extraTimeSec || 0,
        isExtraTimeMode: !!s.isExtraTimeMode,
      });
      toast.success(`✓ Quiz progress saved (Q ${(s.idx || 0) + 1}/${currentQs.length})!`);
      return;
    }

    const existingDraft = currentDraftId ? topicDrafts.find(d => String(d.id) === String(currentDraftId)) : previewDraft;
    const originalTopic = existingDraft?.topic || existingDraft?.topicName || topic || "Custom Quiz";
    const originalTopicName = existingDraft?.topicName || existingDraft?.topic || topic || "Custom Quiz";
    const shortDate = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const draftTitle = quizName.trim() || `${originalTopic} (${shortDate})`;

    try {
      const saved = saveQuizDraft({
        id: currentDraftId || undefined,
        subject_id: subject?.id || "",
        subjectId: subject?.id || "",
        subject_name: subject?.name || "",
        subjectName: subject?.name || "",
        topic: originalTopic,
        topicName: originalTopicName,
        heading_id: effectiveHeadingId || "",
        headingId: effectiveHeadingId || "",
        heading_title: effectiveHeading || "",
        headingTitle: effectiveHeading || "",
        heading: effectiveHeading || "",
        topic_id: effectiveTopicId || topicId || "",
        topicId: effectiveTopicId || topicId || "",
        title: draftTitle,
        bulkText: bulkText.trim(),
        raw_text: bulkText.trim(),
        questions: [...(currentQs || [])],
        prepared: [...(currentQs || [])],
        idx: isPlaying ? (s.idx || 0) : (activeResumeData?.idx || 0),
        answers: isPlaying ? (s.answers || []) : (activeResumeData?.answers || []),
        timeLeft: isPlaying ? (s.timeLeft !== undefined ? s.timeLeft : null) : (activeResumeData?.timeLeft ?? null),
        totalTimeLeft: isPlaying ? (s.totalTimeLeft !== undefined ? s.totalTimeLeft : null) : (activeResumeData?.totalTimeLeft ?? null),
        extraTimeSec: isPlaying ? (s.extraTimeSec || 0) : (activeResumeData?.extraTimeSec || 0),
        isExtraTimeMode: isPlaying ? !!s.isExtraTimeMode : (!!activeResumeData?.isExtraTimeMode),
        mode: mode || "custom",
        settings: settings || null,
        paused: isPlaying,
      });

      if (isPlaying) {
        persistSession(true);
      }
      const savedWithQs = { ...saved, questions: [...(currentQs || [])], prepared: [...(currentQs || [])] };
      setCurrentDraftId(saved.id);
      setTopicDrafts((prev) => {
        const idx = prev.findIndex((d) => d.id === saved.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = savedWithQs;
          return next;
        }
        return [savedWithQs, ...prev];
      });
      refreshDraftsList();
      toast.success(`✓ Draft "${draftTitle}" saved to "${originalTopic}"!`);
    } catch (err) {
      console.error("handleSaveDraft failed:", err);
      toast.error(`Failed to save draft: ${err?.message || "Storage error"}`);
    }
  }

  function loadDraft(d, options = {}) {
    if (!d) return;
    setCurrentDraftId(d.id);
    const textContent = d.bulkText || d.raw_text || "";
    setBulkText(textContent);
    setQuizName(d.title || "");
    if (d.settings) setSettings(d.settings);

    let qList = Array.isArray(d.prepared) && d.prepared.length ? d.prepared : (Array.isArray(d.questions) ? d.questions : []);
    if (!qList.length && textContent.trim()) {
      const autoParsed = parseBulkQuestions(textContent);
      if (autoParsed && autoParsed.length > 0) {
        qList = autoParsed;
      }
    }

    if (qList.length > 0) {
      const sanitized = sanitizeQuestions(qList);
      setParsed(sanitized);
      setPlayerQuestions(sanitized);
      setQuestions(sanitized);

      const hasAnswers = Array.isArray(d.answers) && d.answers.some((a) => a !== null && a !== undefined);
      const hasIdx = typeof d.idx === "number" && d.idx > 0;
      const hasTimer = d.timeLeft != null || d.totalTimeLeft != null || (typeof d.extraTimeSec === "number" && d.extraTimeSec > 0);
      const hasProgress = hasAnswers || hasIdx || hasTimer;

      const newResumeData = {
        id: d.id,
        sessionId: d.sessionId || d.id,
        subjectId: d.subject_id || subject?.id,
        subjectName: d.subject_name || subject?.name,
        topic: d.topic || topic,
        heading: d.heading || effectiveHeading,
        heading_id: d.heading_id || effectiveHeadingId,
        topic_id: d.topic_id || effectiveTopicId,
        idx: typeof d.idx === "number" ? d.idx : 0,
        answers: Array.isArray(d.answers) && d.answers.length === sanitized.length ? d.answers : Array(sanitized.length).fill(null),
        questionTimes: Array.isArray(d.questionTimes) ? d.questionTimes : Array(sanitized.length).fill(0),
        timeLeft: d.timeLeft != null ? d.timeLeft : null,
        totalTimeLeft: d.totalTimeLeft != null ? d.totalTimeLeft : null,
        extraTimeSec: typeof d.extraTimeSec === "number" ? d.extraTimeSec : 0,
        isExtraTimeMode: !!d.isExtraTimeMode,
        prepared: sanitized,
        questions: sanitized,
        mode: d.mode || "custom",
      };

      setActiveResumeData(newResumeData);
      sessionRef.current = {
        prepared: sanitized,
        idx: newResumeData.idx,
        answers: newResumeData.answers,
        questionTimes: newResumeData.questionTimes,
        timeLeft: newResumeData.timeLeft,
        totalTimeLeft: newResumeData.totalTimeLeft,
        extraTimeSec: newResumeData.extraTimeSec,
        isExtraTimeMode: newResumeData.isExtraTimeMode,
        paused: false,
      };

      if (options.openSettings) {
        setMode(d.mode || "custom");
        setPhase("customSettings");
        toast({ title: "Draft Loaded 📁", description: `Loaded "${d.title || topic || 'Quiz'}" in settings.` });
      } else {
        setMode(d.mode || "custom");
        setPhase("playing");
        setPlayerKey((k) => k + 1);
        if (hasProgress) {
          toast.success(`✓ Resumed draft "${d.title || topic || 'Quiz'}" from Q ${(newResumeData.idx || 0) + 1}!`);
        } else {
          toast.success(`✓ Quiz draft loaded! Starting "${d.title || topic || 'Quiz'}" (${sanitized.length} Qs)...`);
        }
      }
    } else {
      setMode(d.mode || "custom");
      setPhase("customBuild");
      toast({ title: "Draft Loaded 📁", description: `Loaded text draft "${d.title || topic || 'Quiz'}"` });
    }
  }

  function handleDeleteDraft(e, draftId) {
    if (e && typeof e.stopPropagation === "function") e.stopPropagation();
    const targetId = String(draftId);

    // 1. 0ms synchronous UI state removal
    setTopicDrafts((prev) => prev.filter((d) => String(d.id) !== targetId));
    if (String(currentDraftId) === targetId) setCurrentDraftId(null);
    if (String(previewDraft?.id) === targetId) setPreviewDraft(null);

    // 2. Synchronous tombstone + localStorage + lastUpdatedAt update + cloud sync trigger
    try {
      deleteQuizDraft(draftId);
      purgeDiscardedQuiz({ quizId: draftId, reason: "draft_deleted" });
      window.dispatchEvent(new Event("ssc-storage"));
      refreshDraftsList();
      toast({ title: "Draft Deleted ✓" });
    } catch (err) {
      console.error("Failed to delete draft synchronously:", err);
    }

    // 3. Non-blocking background IndexedDB cleanup
    Promise.resolve().then(async () => {
      try {
        await deleteQuizDraftAsync(draftId);
        for (const k of ["ssc_all_quiz_drafts", "ssc_quiz_drafts", "ssc_all_paused_quizzes"]) {
          const list = (await localforage.getItem(k)) || [];
          if (Array.isArray(list)) {
            const next = list.filter((d) => String(d.id) !== targetId);
            await localforage.setItem(k, next);
          }
        }
      } catch (err) {
        console.debug("Background IDB draft cleanup notice:", err);
      }
    });
  }

  const recheckPausedRef = useRef(false);

  useEffect(() => {
    if (phase === "playing" && !paused && !recheckPausedRef.current && !done && !doneRef.current) {
      if (!mockStartRef.current) {
        mockStartRef.current = Date.now();
      }
    }
  }, [phase, paused, done]);

  /**
   * Flushes active (non-paused) elapsed quiz seconds into `ssc_sessions` via an idempotent
   * per-day record (`quiz_run_<sessionId>_<YYYY-MM-DD>`). Guarantees paused, backgrounded,
   * exited, and completed quizzes all immediately credit their exact active duration to the
   * respective subject on today's Statistics and Dashboard (Focus + Tasks) views with zero
   * double-counting across pauses, resumes, or multi-day sessions.
   */
  const syncActiveQuizElapsed = useCallback(
    ({ pauseAfter = false, completed = false, silent = false, minTotalSeconds = 0 } = {}) => {
      const now = Date.now();
      const today = getLocalDateKey(now);
      const sessId = getSessionId();

      // Handle midnight rollover cleanly so each day gets only that day's study seconds
      if (todayDateRef.current !== today) {
        todayDateRef.current = today;
        let existingToday = Number(loggedByDateRef.current?.[today]) || 0;
        try {
          const rec = (getSessions() || []).find((s) => s && s.id === `quiz_run_${sessId}_${today}`);
          if (rec) existingToday = Math.max(existingToday, Number(rec.duration_seconds) || 0);
        } catch {}
        todayLoggedSecRef.current = existingToday;
      }

      let deltaSec = 0;
      if (mockStartRef.current) {
        deltaSec = Math.max(0, Math.floor((now - mockStartRef.current) / 1000));
        if (pauseAfter || completed) {
          mockStartRef.current = null;
        } else if (deltaSec > 0) {
          // Advance by exact whole seconds so sub-second remainders never drift
          mockStartRef.current += deltaSec * 1000;
        }
      } else if (pauseAfter || completed) {
        mockStartRef.current = null;
      }

      if (deltaSec > 0) {
        totalElapsedSecRef.current += deltaSec;
        todayLoggedSecRef.current += deltaSec;
        loggedByDateRef.current = {
          ...loggedByDateRef.current,
          [today]: todayLoggedSecRef.current,
        };
      }

      // Also reconcile against QuizPlayer's live per-question timings on pause or complete
      const liveQTimes = Array.isArray(sessionRef.current?.questionTimes)
        ? Math.round(sessionRef.current.questionTimes.reduce((acc, v) => acc + (Number(v) || 0), 0))
        : 0;
      const minTotal = Math.max(0, Math.round(Number(minTotalSeconds) || 0), liveQTimes);
      if ((completed || pauseAfter) && minTotal > totalElapsedSecRef.current) {
        const extraUnlogged = minTotal - totalElapsedSecRef.current;
        totalElapsedSecRef.current = minTotal;
        todayLoggedSecRef.current += extraUnlogged;
        loggedByDateRef.current = {
          ...loggedByDateRef.current,
          [today]: todayLoggedSecRef.current,
        };
      }

      if (completed && todayLoggedSecRef.current < 1 && totalElapsedSecRef.current < 1) {
        todayLoggedSecRef.current = 1;
        totalElapsedSecRef.current = 1;
        loggedByDateRef.current = {
          ...loggedByDateRef.current,
          [today]: 1,
        };
      }

      const resolvedSub =
        getSubjectById(
          subject?.id ||
            activeResumeData?.subjectId ||
            activeResumeData?.subject_id ||
            resumeData?.subjectId ||
            resumeData?.subject_id
        ) || subject;

      if ((pauseAfter || completed) && typeof window !== "undefined") {
        window.__APEX_QUIZ_ACTIVE__ = false;
      }

      if (todayLoggedSecRef.current >= 1 && resolvedSub?.id) {
        upsertSession(
          {
            id: `quiz_run_${sessId}_${today}`,
            task_id: `mock-${sessId}`,
            task_title: `Quiz: ${topic}`,
            subject_id: resolvedSub.id,
            subject_name: resolvedSub.name || subject?.name || "Subject",
            topic,
            topic_id: effectiveTopicId,
            heading_id: effectiveHeadingId,
            duration_seconds: todayLoggedSecRef.current,
            durationSeconds: todayLoggedSecRef.current,
            session_type: "quiz",
            quiz_status: completed ? "completed" : "paused",
            quizSessionId: sessId,
            quiz_session_id: sessId,
            stats_only_archived: false,
            date: today,
            dateKey: today,
            started_at: sessionStartedAtRef.current,
          },
          { silent, flushSync: true }
        );
      }

      if (!silent && typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("apex-study-time-updated", {
            detail: {
              dateKey: today,
              quizSessionId: sessId,
              elapsedSeconds: todayLoggedSecRef.current,
              status: completed ? "completed" : "paused",
            },
          })
        );
      }

      return {
        deltaSec,
        todaySec: todayLoggedSecRef.current,
        totalSec: totalElapsedSecRef.current,
        subjectName: resolvedSub?.name || subject?.name || "Subject",
      };
    },
    [subject, activeResumeData, resumeData, topic, effectiveTopicId, effectiveHeadingId]
  );

  function logMockSession(force = false) {
    if (!force && (doneRef.current || done)) return { deltaSec: 0, todaySec: todayLoggedSecRef.current, totalSec: totalElapsedSecRef.current };
    return syncActiveQuizElapsed({ pauseAfter: true, completed: false, silent: false });
  }

  const hasInitialSessionSavedRef = useRef(false);

  // Only suppress global storage listeners while actively playing (NOT when paused or finished!)
  useEffect(() => {
    const isPlayingActive = phase === "playing" && !done && !paused;
    if (typeof window !== "undefined") {
      window.__APEX_QUIZ_ACTIVE__ = isPlayingActive;
    }
    return () => {
      if (typeof window !== "undefined") {
        window.__APEX_QUIZ_ACTIVE__ = false;
      }
    };
  }, [phase, done, paused]);

  // Crash-proof 15s checkpoint while playing so even sudden mobile OS tab eviction preserves subject time
  useEffect(() => {
    if (phase !== "playing" || paused || done) return;
    const iv = setInterval(() => {
      if (!doneRef.current && !pausedRef.current && mockStartRef.current) {
        syncActiveQuizElapsed({ pauseAfter: false, completed: false, silent: true });
      }
    }, 15000);
    return () => clearInterval(iv);
  }, [phase, paused, done, syncActiveQuizElapsed]);

  function persistSession(customPaused = true, force = false) {
    if (!force && (doneRef.current || done)) return;
    const s = sessionRef.current;
    const currentQs = s.prepared || playerQuestions;
    if (currentQs && currentQs.length) {
      const sessId = getSessionId();
      const nowMs = Date.now();
      const dateKey = getLocalDateKey(nowMs);
      hasInitialSessionSavedRef.current = true;
      const exactIdx = typeof s.idx === "number" ? s.idx : 0;
      const liveRunSec = mockStartRef.current
        ? Math.max(0, Math.floor((nowMs - mockStartRef.current) / 1000))
        : 0;
      const qTimesSum = Array.isArray(s.questionTimes)
        ? Math.round(s.questionTimes.reduce((acc, v) => acc + (Number(v) || 0), 0))
        : 0;
      const totalElapsedSec = Math.max(totalElapsedSecRef.current + liveRunSec, qTimesSum);
      saveActiveQuizSession(
        {
          id: sessId,
          sessionId: sessId,
          quizSessionId: sessId,
          quiz_session_id: sessId,
          subject: subject?.id,
          subjectId: subject?.id,
          subjectName: subject?.name,
          topic,
          heading: effectiveHeading,
          heading_id: effectiveHeadingId,
          heading_title: effectiveHeading,
          topic_id: effectiveTopicId,
          mode,
          quizName,
          prepared: currentQs,
          idx: exactIdx,
          currentIndex: exactIdx,
          answers: s.answers || [],
          questionTimes: s.questionTimes || [],
          timeLeft: s.timeLeft,
          totalTimeLeft: s.totalTimeLeft,
          extraTimeSec: s.extraTimeSec || 0,
          elapsedSeconds: totalElapsedSec,
          elapsedSec: totalElapsedSec,
          timeSpent: totalElapsedSec,
          pausedAt: nowMs,
          dateKey,
          date: dateKey,
          loggedByDate: { ...loggedByDateRef.current },
          startedAt: sessionStartedAtRef.current,
          isExtraTimeMode: !!s.isExtraTimeMode,
          settings,
          paused: customPaused,
        },
        { silent: !customPaused }
      );
    }
  }

  function handlePlayerStateChange(st) {
    if (doneRef.current || done) return;
    const cur = sessionRef.current;
    if (st.prepared) cur.prepared = st.prepared;
    if (st.idx !== undefined) cur.idx = st.idx;
    if (st.currentIndex !== undefined) cur.idx = st.currentIndex;
    if (st.answers !== undefined) cur.answers = st.answers;
    if (st.questionTimes !== undefined) cur.questionTimes = st.questionTimes;
    if (st.timeLeft !== undefined) cur.timeLeft = st.timeLeft;
    if (st.totalTimeLeft !== undefined) cur.totalTimeLeft = st.totalTimeLeft;
    if (st.extraTimeSec !== undefined) cur.extraTimeSec = st.extraTimeSec;
    if (st.isExtraTimeMode !== undefined) cur.isExtraTimeMode = st.isExtraTimeMode;
    cur.paused = st.paused !== undefined ? st.paused : paused;

    if (phase === "playing" && !done && !doneRef.current) {
      const sessId = getSessionId();
      if (!hasInitialSessionSavedRef.current) {
        persistSession(true);
      }
      // Synchronous 0ms save of exact nextIndex and nextAnswers on every question step
      saveQuizProgress({
        quizId: sessId,
        sessionId: sessId,
        id: sessId,
        subjectId: subject?.id,
        topic,
        topicId: effectiveTopicId,
        currentIndex: cur.idx || 0,
        idx: cur.idx || 0,
        answers: cur.answers || [],
        questionTimes: cur.questionTimes || [],
        timeLeft: cur.timeLeft,
        totalTimeLeft: cur.totalTimeLeft,
        extraTimeSec: cur.extraTimeSec || 0,
        isExtraTimeMode: !!cur.isExtraTimeMode,
      });
    }
  }

  function triggerSinglePostQuizSync(eventType = "quiz-paused") {
    if (typeof window !== "undefined") {
      window.__APEX_QUIZ_ACTIVE__ = false;
      const todayKey = getLocalDateKey();
      window.dispatchEvent(new Event("ssc-storage"));
      if (eventType) {
        window.dispatchEvent(
          new CustomEvent(eventType, {
            detail: {
              subjectId: subject?.id,
              topic,
              date: todayKey,
              dateKey: todayKey,
              quizSessionId: currentSessionIdRef.current,
            },
          })
        );
      }
      window.dispatchEvent(
        new CustomEvent("apex-study-time-updated", {
          detail: {
            dateKey: todayKey,
            quizSessionId: currentSessionIdRef.current,
            source: eventType || "quiz-sync",
          },
        })
      );
      if (typeof window.__triggerCloudSync === "function") {
        try {
          window.__triggerCloudSync(false);
        } catch {}
      }
    }
  }

  function handleClose() {
    if (phase === "playing" && !doneRef.current && !done) {
      setShowExitConfirm(true);
      return;
    }
    logMockSession(true);
    triggerSinglePostQuizSync();
    onClose();
  }

  function handleConfirmPauseAndExit() {
    if (typeof window !== "undefined") {
      window.__APEX_QUIZ_ACTIVE__ = false;
    }
    setShowExitConfirm(false);
    const logged = syncActiveQuizElapsed({ pauseAfter: true, completed: false, silent: false });
    persistSession(true, true);
    doneRef.current = true;
    triggerSinglePostQuizSync();
    const timeSuffix = logged?.todaySec > 0 ? ` (${formatDuration(logged.todaySec)} added to ${logged.subjectName})` : "";
    toast.success(`⏸️ Quiz paused & saved${timeSuffix}! You can resume anytime.`);
    onClose();
  }

  function handleConfirmDiscard() {
    doneRef.current = true;
    setDone(true);
    setShowExitConfirm(false);
    // Still credit any real study time spent before discarding
    syncActiveQuizElapsed({ pauseAfter: true, completed: false, silent: false });
    const sessId = currentSessionIdRef.current;
    clearActiveQuizSession(
      sessId
        ? { id: sessId, sessionId: sessId, topic, subjectId: subject?.id, headingId: effectiveHeadingId, topicId: effectiveTopicId }
        : { topic, subjectId: subject?.id, headingId: effectiveHeadingId, topicId: effectiveTopicId },
      false
    );
    purgeDiscardedQuiz({ quizId: sessId || currentDraftId, reason: "user_discard" });
    triggerSinglePostQuizSync();
    toast.info("Quiz discarded");
    onClose();
  }

  useEffect(() => {
    function flushOnBackground() {
      if (phase === "playing" && !doneRef.current) {
        const isExternalSearch =
          typeof window !== "undefined" &&
          window.__APEX_EXTERNAL_SEARCH_TS__ &&
          Date.now() - window.__APEX_EXTERNAL_SEARCH_TS__ < 120000;

        if (!isExternalSearch) {
          syncActiveQuizElapsed({ pauseAfter: true, completed: false, silent: false });
          pausedRef.current = true;
          setPaused(true);
        } else {
          syncActiveQuizElapsed({ pauseAfter: false, completed: false, silent: true });
        }

        if (!hasInitialSessionSavedRef.current) {
          persistSession(true);
        } else {
          persistSession(true);
          const cur = sessionRef.current;
          const sessId = getSessionId();
          saveQuizProgress({
            quizId: sessId,
            sessionId: sessId,
            id: sessId,
            subjectId: subject?.id,
            topic,
            topicId: effectiveTopicId,
            currentIndex: cur.idx || 0,
            idx: cur.idx || 0,
            answers: cur.answers || [],
            questionTimes: cur.questionTimes || [],
            timeLeft: cur.timeLeft,
            totalTimeLeft: cur.totalTimeLeft,
            extraTimeSec: cur.extraTimeSec || 0,
            isExtraTimeMode: !!cur.isExtraTimeMode,
          });
        }
      }
    }
    function onVis() {
      if (document.hidden) {
        flushOnBackground();
      }
    }
    function onPageHide() {
      if (phase === "playing" && !doneRef.current) {
        syncActiveQuizElapsed({ pauseAfter: true, completed: false, silent: false });
        persistSession(true);
      }
    }
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("beforeunload", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("beforeunload", onPageHide);
    };
  }, [phase, playerQuestions, settings, quizName, topic, subject, effectiveTopicId, syncActiveQuizElapsed]);

  useEffect(() => {
    return () => {
      if (phase === "playing" && !doneRef.current) {
        syncActiveQuizElapsed({ pauseAfter: true, completed: false, silent: false });
        persistSession(true);
      }
      if (typeof window !== "undefined") {
        window.__APEX_QUIZ_ACTIVE__ = false;
      }
    };
  }, [phase, syncActiveQuizElapsed]);

  useBackGuard(phase === "playing" && !done, handleClose);

  async function generateAI() {
    setPhase("aiLoading");
    setMode("ai");
    setError(null);
    try {
      await ensureSubjectBankLoaded(subject?.id);
      const defaultQuiz = getDefaultQuizForTopic({
        subjectId: subject?.id,
        topicTitle: topic,
        headingId: effectiveHeadingId,
        topicId: effectiveTopicId
      });
      const defaultQuestions = Array.isArray(defaultQuiz?.questions) ? defaultQuiz.questions : [];
      const used = getUsedQuestions(subject.id, topic, effectiveHeadingId);

      // Extract sample reference questions to strictly match official difficulty level and format
      let referenceExamples = "";
      if (defaultQuestions.length > 0) {
        const sampleQs = defaultQuestions.slice(0, 2);
        referenceExamples = `\n\n### OFFICIAL REFERENCE QUESTIONS (MANDATORY FORMAT & DIFFICULTY LEVEL TO MATCH):
${sampleQs.map((sq, idx) => `[Sample ${idx + 1}]
Question: ${sq.question}
Options: ${JSON.stringify(sq.options)}
Answer: ${sq.answer != null ? sq.answer : (sq.correct_option != null ? sq.correct_option : 0)}
Explanation: ${sq.explanation || ""}`).join("\n\n")}`;
      }

      // Combine used questions and default questions into exclusion list to avoid repetition across reattempts
      const excludeList = [
        ...defaultQuestions.map((dq) => (dq.question || "").trim()),
        ...used.map((uq) => (typeof uq === "string" ? uq : uq.question || "").trim())
      ].filter(Boolean);

      const usedList = excludeList.length
        ? `\n\nCRITICAL ANTI-DUPLICATION MANDATE:
Do NOT repeat any of these previously asked or syllabus questions. Generate completely FRESH, NEW questions with different values, scenarios, and sentences:
${excludeList.slice(-40).map((q, i) => `${i + 1}. ${q.replace(/\n/g, " ").slice(0, 100)}`).join("\n")}`
        : "";

      const groqPrompt = `Generate ${questionCount} official SSC CGL (Tier 1) standard multiple-choice questions for the topic "${topic}" under subject "${subject.name}" at ${difficulty.toUpperCase()} difficulty level.${referenceExamples}

Each question must have exactly 4 options. Provide the correct option index (0-3). Return a JSON object {"questions": [...]} where each item has EXACTLY these keys: "question" (string), "options" (array of 4 strings), "answer" (number 0-3 = index of correct option), "explanation" (string), "optionExplanations" (array of 4 strings). Optional key: "solutionDiagram" (string).

Follow these expert explanation rules strictly:
1. Mathematics/Quant: optionExplanations = ["","","",""] (all empty).
   CRITICAL FOR EXPLANATIONS: NEVER provide vague, textbook filler like 'Evaluating according to standard BODMAS' or 'Mathematical Solution'. You MUST show the EXACT direct calculations line-by-line:
   Example:
   Step 1: Sum of numbers = (28 + 22) = 50
   Step 2: Multiply by 8 = 50 × 8 = 400
   Result: 400 (Option B)
   In "explanation", provide a short, neat, vertical step-by-step solution with actual calculation steps, formula, and concepts. Use proper mathematical symbols: × ÷ + − = % √ ² ³ (never use * or ^). Include "💡 Shortcut Trick: <quick formula/method>" where applicable. For Mensuration/Geometry, include clean <svg> in "solutionDiagram".
2. English Error Detection & Sentence Structure / Grammar:
   - For Error Detection, format question with '/'-separated parts: 'Find the part of the sentence that contains an error:\nPart A (1) / Part B (2) / Part C (3) / Part D (4)' with options ['(1)', '(2)', '(3)', '(4)'].
   - In "explanation", provide:
     * **Grammar Rule / Reason**: (mention specific terms and concise, authoritative rule)
     * **❌ Error & Correction**: ❌ Incorrect: '<incorrect phrase>' (Part X) ➔ ✓ Correct: '<correct phrase>'
     * **✓ Corrected Sentence**: "<full grammatically correct sentence>"
     * **Why other options are incorrect**: brief note on why each other part has no error.
     * **📚 Key Vocabulary**: If the question or sentence contains uncommon/difficult new words, provide them with Tamil in brackets: "• [Word] [Tamil meaning in brackets] – [English definition]". (Do not give meaning for common everyday words).
   - In "optionExplanations": provide short explanation for each option.
3. English Active/Passive Voice & Direct/Indirect Speech:
   - In "explanation", provide:
     * **Grammar Rule / Reason**: specify the exact tense transformation or narration rule.
     * **Active/Direct Structure** & **Passive/Indirect Structure**
     * **Step-by-Step Conversion**
     * **Why other options are incorrect**: note the error in each wrong option.
     * **📚 Key Vocabulary**: provide Tamil meanings in brackets for any uncommon words.
4. English Reading Comprehension & Cloze Test:
   - Provide clear passage contextual evidence in "explanation".
   - Explain why the selected word/option is syntactically and semantically the right fit.
   - Explain why each alternative option is incorrect in the given context.
   - Include Tamil meanings in brackets for any uncommon/difficult new words in the passage or options.
5. English Vocabulary (Synonyms, Antonyms, Idioms, One-word Substitution, Spellings):
   - In "explanation": ALWAYS provide the Question Word info: "[WORD] - [Tamil meaning in brackets] - [English definition]". Example: "SUBTERFUGE - [தந்திரம்] - deceit used in order to achieve one's goal".
   - In "optionExplanations": for EACH of the 4 options provide: "[Tamil meaning in brackets] - <concise clear English definition>".
6. General Awareness & Reasoning:
   - Provide clear, expert conceptual breakdown with dates/facts/logic.
   - For unfamiliar or specialized terminology, include Tamil meaning in brackets.

GENERAL FORMATTING:
- ALL options must be strictly in English; never insert Tamil inside the option choices.
- In ALL explanation and optionExplanations text, refer to answer choices ONLY as A, B, C, D — NEVER use 0, 1, 2, 3.
${usedList}

Return JSON only.`;

      const res = await generateQuestions(groqPrompt);
      const qs = Array.isArray(res?.questions) ? res.questions : [];
      if (!qs.length) throw new Error("empty");
      const usedSet = new Set(excludeList.map((q) => q.toLowerCase().trim()));
      const uniqueQs = qs.filter((q) => !usedSet.has((q.question || "").toLowerCase().trim()));
      const finalQs = uniqueQs.length >= 3 ? uniqueQs : qs;
      addUsedQuestions(subject.id, topic, finalQs, effectiveHeadingId);
      setQuestions(finalQs);
      setPlayerQuestions(finalQs);
      setPlayerKey((k) => k + 1);
      setPhase("playing");
    } catch (err) {
      console.warn("AI generation failed, loading verified topic questions:", err);
      if (defaultQuestions && defaultQuestions.length > 0) {
        const shuffled = [...defaultQuestions].sort(() => 0.5 - Math.random());
        const finalQs = shuffled.slice(0, Math.min(questionCount, shuffled.length));
        setQuestions(finalQs);
        setPlayerQuestions(finalQs);
        setPlayerKey((k) => k + 1);
        setPhase("playing");
        toast.success(`⚡ Loaded ${finalQs.length} verified practice questions!`);
        return;
      }
      setError("Could not generate questions. Please check your API key in Settings or try standard topic quiz.");
      setPhase("aiDifficulty");
    }
  }

  function startCustom() {
    if (!parsed.length) return;
    const sanitized = sanitizeQuestions(parsed);
    setMode("custom");
    setQuestions(sanitized);
    setPlayerQuestions(sanitized);
    setPlayerKey((k) => k + 1);
    setPhase("playing");
  }

  function goSettings() {
    const qs = parseBulkQuestions(bulkText);
    if (!qs.length) { setError("Couldn't find any questions. Use the format shown below or try AI Import."); return; }
    setParsed(qs);
    setMode("custom");
    setPhase("customSettings");
  }

  async function handleAiImport() {
    if (!bulkText.trim() || aiParsing) return;

    // Count questions in bulk text using header pattern
    const questionHeadersCount = (bulkText.match(/(?:^|\n)\s*(?:Q(?:uestion)?\s*\d*[:.)]?|\d+[.)])\s+/gi) || []).length;
    const estimatedCount = Math.max(1, questionHeadersCount);

    if (estimatedCount > 50) {
      setError("Please reduce the questions list to 50 or fewer questions.");
      return;
    }

    // State cleanup on click: explicitly clear whiteboard and reset all error states
    setError(null);
    setParsed([]);
    setAiParsing(true);

    try {
      const concisePrompt = `Parse these raw quiz questions into JSON {"questions": [...]}.
Each item must have:
- "question" (string)
- "options" (array of 4 strings)
- "answer" (0-3 correct option index)
- "explanation" (concise explanation string)
- "optionExplanations" (array of 4 strings, one per option)

Rules for explanations:
- CRITICAL FOR EXPLANATIONS: NEVER provide vague, textbook filler like 'Evaluating according to standard BODMAS' or 'Mathematical Solution'. You MUST show the EXACT direct calculations line-by-line:
  Example:
  Step 1: Sum of numbers = (28 + 22) = 50
  Step 2: Multiply by 8 = 50 × 8 = 400
  Result: 400 (Option B)
- When generating question explanations, keep them extremely brief and clean without heavy headers or long descriptions.
- Use simple, short, vertical bullet steps (• ...) and plain text only. If fraction means use maths typography (e.g. \\frac{a}{b}).
- For English vocabulary questions (synonyms, antonyms, one-word substitution, idioms, phrasal verbs, homonyms, spellings):
  * in "explanation", provide the question word meaning: "Question Word: [WORD] - [Tamil meaning] - [Clear English definition / alternative synonyms]"
  * in "optionExplanations", for EACH of the 4 options provide: "<Tamil meaning in Tamil script> - <concise clear English definition/synonyms>". Never repeat the option word itself as the English definition.
- Use plain-text math notation (× ÷ + − = % √ ² ³). Reference options as A, B, C, D in explanations.

RAW INPUT:
${bulkText.slice(0, 12000)}`;

      const maxTok = estimatedCount <= 10 ? 2048 : 4096;
      const res = await generateQuestions(concisePrompt, { maxTokens: maxTok });
      const rawQs = Array.isArray(res?.questions) ? res.questions.filter((q) => q.question && q.options?.length >= 2) : [];
      const qs = sanitizeQuestions(rawQs);

      if (!qs.length) {
        throw new Error("AI could not extract structured questions from the provided text.");
      }

      setParsed(qs);
      setMode("custom");
      setPhase("customSettings");
      toast.success(`✨ AI parsed ${qs.length} question(s)!`);
      return;
    } catch (err) {
      console.warn("[handleAiImport] AI Parse error:", err);
      const errStr = String(err?.message || err || "").toLowerCase();

      const isKeyError =
        err?.isMissingKey ||
        err?.isInvalidKey ||
        errStr.includes("no api key") ||
        errStr.includes("api key not valid") ||
        errStr.includes("key_invalid");

      const isRateLimited =
        !isKeyError &&
        (err?.status === 429 ||
          err?.isRateLimit ||
          errStr.includes("resource_exhausted") ||
          errStr.includes("too many requests") ||
          (err?.status === 429 && errStr.includes("429")));

      if (isKeyError) {
        toast({
          title: "API Key Required",
          description: "Please set a valid Gemini API Key in Settings to use AI features.",
          variant: "destructive",
        });
        setError("Gemini API key is missing or invalid. Click Settings (⚙️) to enter your API key.");
      } else if (isRateLimited) {
        toast({
          title: "AI Busy / Rate Limited",
          description: "AI rate limit reached. Click 'Manual Parse' if you want manual local parsing.",
          variant: "destructive",
        });
        setError("AI rate limit reached. Click 'Manual Parse' if you want manual local parsing.");
      } else {
        toast({
          title: "AI Parse Failed",
          description: err?.message || "AI couldn't parse the text.",
          variant: "destructive",
        });
        setError("AI parsing failed: " + (err?.message || "Could not parse text.") + " Click 'Manual Parse' for manual local parsing.");
      }
    } finally {
      setAiParsing(false);
    }
  }

  const aiImport = handleAiImport;

  function handleComplete(result) {
    // Immediately mark quiz inactive so all storage writes below trigger live UI & cloud sync listeners
    if (typeof window !== "undefined") {
      window.__APEX_QUIZ_ACTIVE__ = false;
    }

    // 1. Flush only today's unlogged active seconds via idempotent upsertSession (ZERO double-counting!)
    const qTimesTotal = Array.isArray(result?.questionTimes)
      ? result.questionTimes.reduce((acc, v) => acc + (Number(v) || 0), 0)
      : 0;
    const playerDuration = Math.max(Number(result?.durationSeconds) || 0, Math.round(qTimesTotal));
    const synced = syncActiveQuizElapsed({
      pauseAfter: true,
      completed: true,
      silent: false,
      minTotalSeconds: playerDuration,
    });
    const totalDuration = Math.max(1, synced.totalSec || 0, playerDuration);
    mockStartRef.current = null;
    doneRef.current = true;
    setDone(true);

    const logDuration = totalDuration > 0 ? totalDuration : 60;
    const today = getTodayKey();
    const totalCount = result.total || (result.prepared || playerQuestions).length || 0;
    const correctCount = result.correct || 0;
    const wrongCount = result.wrong != null ? result.wrong : (result.wrongQuestions?.length || 0);
    const attemptedCount = result.attempted != null ? result.attempted : (correctCount + wrongCount);
    const skippedCount = result.skipped != null ? result.skipped : Math.max(0, totalCount - attemptedCount);
    const acc = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    const resolvedExam = "cgl";

    // 2. Add mock attempt (persists in Quiz Log / MockCenter & auto-syncs syllabus + active session)
    try {
      const isBankDefault = Boolean(
        activeResumeData?.isDefault ||
          resumeData?.isDefault ||
          replay?.isDefault ||
          replay?.isBankBacked
      );
      addMockAttempt({
        subject_id: subject?.id,
        subject_name: subject?.name,
        topic,
        heading: effectiveHeading,
        heading_id: effectiveHeadingId,
        heading_title: effectiveHeading,
        topic_id: effectiveTopicId,
        examId: resolvedExam,
        exam: "SSC CGL",
        isDefault: isBankDefault,
        isBankBacked: isBankDefault,
        quizId: replay?.quizId || activeResumeData?.quizId || resumeData?.quizId || undefined,
        quizSessionId: getSessionId(),
        quiz_session_id: getSessionId(),
        today_logged_seconds: synced.todaySec,
        loggedByDate: { ...loggedByDateRef.current },
        mode: mode || "custom",
        status: "completed",
        date: today,
        dateKey: today,
        name: quizName.trim() || (getMocksByTopic(subject?.id, topic, effectiveHeadingId).length > 0 ? "Reattempt" : undefined),
        mock_group_id: replay ? (replay.mock_group_id || replay.id) : undefined,
        total_questions: totalCount,
        attempted: attemptedCount,
        correct: correctCount,
        wrong: wrongCount,
        skipped: skippedCount,
        accuracy: acc,
        marks: result.score,
        negative: settings.negative,
        settings,
        duration_seconds: logDuration,
        questionTimes: Array.isArray(result.questionTimes) ? result.questionTimes : [],
        questions: (result.prepared || playerQuestions).map((q, i) => {
          const qTime = Math.max(
            1,
            Math.round(
              Number(result.questionTimes?.[i] ?? q.timeTaken ?? q.time_taken_seconds) || 1
            )
          );
          return {
            ...q,
            userAnswer: result.answers?.[i],
            timeTaken: qTime,
            time_taken_seconds: qTime,
          };
        }),
        notes: "",
      });
    } catch (err) {
      console.error("Failed to save mock attempt:", err);
    }

    // 3. Mark both candidate topicId AND canonical syllabusTopicId(subject.id, h, i) as quizzed
    try {
      if (subject?.id) {
        markSyllabusTopicQuizzed(
          subject.id,
          topic,
          effectiveHeadingId,
          effectiveTopicId,
          { mocked: true, mocked_date: today, mockScore: acc },
          resolvedExam
        );
      }
    } catch (err) {
      console.error("Failed to mark syllabus topic quizzed:", err);
    }

    // 4. Clear ONLY this specific completed paused quiz session
    try {
      const sessId = currentSessionIdRef.current;
      if (sessId) {
        clearActiveQuizSession(sessId, false);
      } else {
        clearActiveQuizSession({ topic, subjectId: subject?.id }, false);
      }
    } catch (err) {
      console.warn("Failed to clear active quiz session:", err);
    }

    const correctQuestions = (result.prepared || playerQuestions)
      .filter((q, i) => result.answers?.[i] === q.answer)
      .map((q) => q.question);
    if (correctQuestions.length && subject?.id) {
      resolveMistakesByQuestions(subject.id, topic, correctQuestions, effectiveHeadingId);
    }
    if (result.wrongQuestions?.length && subject?.id) {
      const existingQs = new Set(
        getMistakes().filter((m) => m.subject_id === subject.id && m.topic === topic && (!effectiveHeadingId || !m.heading_id || m.heading_id === effectiveHeadingId)).map((m) => m.question)
      );
      const newMistakes = result.wrongQuestions.filter((w) => !existingQs.has(w.question));
      if (newMistakes.length) {
        addMistakes(newMistakes.map((w) => ({
          subject_id: subject.id,
          subject_name: subject.name,
          topic,
          heading: effectiveHeading,
          heading_id: effectiveHeadingId,
          heading_title: effectiveHeading,
          topic_id: effectiveTopicId,
          questionStorageId: w.id,
          question: w.question,
          options: w.options,
          answer: w.answer,
          user_answer: w.userAnswer,
          timeTaken: w.timeTaken ?? w.time_taken_seconds,
          time_taken_seconds: w.time_taken_seconds ?? w.timeTaken,
          explanation: w.explanation,
          optionExplanations: w.optionExplanations || [],
          exam: w.exam || settings?.exam,
          examId: w.examId || settings?.examId,
          year: w.year === 2026 ? 2026 : 2025,
          questionId: w.questionId || w.quesId || w.shift_id,
          shiftCode: w.shiftCode,
          shiftLabel: w.shiftLabel || w.shift,
          shift: w.shift || w.shiftLabel,
          shift_id: w.shift_id,
          quesId: w.quesId || w.questionId,
        })));
      }
    }
    setLastWrong(result.wrongQuestions || []);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ssc-storage"));
      window.dispatchEvent(
        new CustomEvent("quiz-completed", {
          detail: {
            subjectId: subject?.id,
            topic,
            date: today,
            dateKey: today,
            quizSessionId: currentSessionIdRef.current,
            durationSeconds: totalDuration,
          },
        })
      );
      window.dispatchEvent(
        new CustomEvent("apex-study-time-updated", {
          detail: {
            dateKey: today,
            quizSessionId: currentSessionIdRef.current,
            durationSeconds: totalDuration,
            source: "quiz-completed",
          },
        })
      );
      if (typeof window.__triggerCloudSync === "function") {
        try {
          window.__triggerCloudSync(false);
        } catch {}
      }
    }
    toast.success("✓ Quiz completed & saved to Quiz Log!");
    if (acc >= 80) setCelebrate(acc >= 90 ? "Brilliant! 🌟" : "Awesome! 🎉");
    onDone?.(result);
  }

  function handleReattemptWrong(wrongQs) {
    if (!wrongQs?.length) return;
    setPlayerQuestions(
      wrongQs.map((w) => ({
        id: w.id || w.questionStorageId,
        question: w.question,
        options: w.options,
        answer: w.answer,
        explanation: w.explanation,
        optionExplanations: w.optionExplanations || [],
        exam: w.exam || settings?.exam,
        examId: w.examId || settings?.examId,
        year: w.year === 2026 ? 2026 : 2025,
        questionId: w.questionId || w.quesId || w.shift_id,
        shiftCode: w.shiftCode,
        shiftLabel: w.shiftLabel || w.shift,
        shift: w.shift || w.shiftLabel,
        shift_id: w.shift_id,
        quesId: w.quesId || w.questionId,
      }))
    );
    setPlayerKey((k) => k + 1);
    setDone(false);
    doneRef.current = false;
    setPaused(false);
    pausedRef.current = false;
    currentSessionIdRef.current = null;
    totalElapsedSecRef.current = 0;
    todayLoggedSecRef.current = 0;
    loggedByDateRef.current = {};
    sessionStartedAtRef.current = new Date().toISOString();
    mockStartRef.current = Date.now();
    setCelebrate(null);
    setPhase("playing");
  }

  function startAnother() {
    setDone(false);
    doneRef.current = false;
    setPaused(false);
    pausedRef.current = false;
    currentSessionIdRef.current = null;
    totalElapsedSecRef.current = 0;
    todayLoggedSecRef.current = 0;
    loggedByDateRef.current = {};
    sessionStartedAtRef.current = new Date().toISOString();
    mockStartRef.current = null;
    setCelebrate(null);
    setQuestions([]);
    setPlayerQuestions([]);
    setPlayerKey((k) => k + 1);
    setLastWrong([]);
    setParsed([]);
    setBulkText("");
    setSettings({ shuffleQ: false, shuffleO: false, timePerQ: null, negative: 0, totalTimeSec: null });
    setPhase("menu");
  }

  const fullScreen = phase === "playing";

  return (
    <div
      className={`fixed inset-0 z-[110] flex items-end md:items-center justify-center ${fullScreen ? "bg-background" : "bg-background/95"}`}
      onClick={fullScreen ? undefined : onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex flex-col border border-border bg-card shadow-2xl ${fullScreen ? "w-full h-full max-w-none max-h-none rounded-none" : "w-full md:max-w-2xl max-h-[94vh] rounded-t-2xl md:rounded-2xl"}`}
      >
          {phase !== "playing" && (
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div>
                <p className="text-xs text-muted-foreground">{quizName.trim() ? quizName.trim() : `${subject.short} · ${topic}`}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <h3 className="font-semibold text-sm">
                    {phase === "menu" && "Create Quiz"}
                    {phase === "aiDifficulty" && "AI Quiz · Setup"}
                    {phase === "aiLoading" && "Generating…"}
                    {phase === "customBuild" && "Custom Quiz · Add questions"}
                    {phase === "customSettings" && "Custom Quiz · Settings"}
                  </h3>
                </div>
              </div>
              <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-accent"><X className="w-4 h-4" /></button>
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            {phase === "menu" && (
              <div className="p-3.5 sm:p-5 grid gap-3">
                {topicPausedSession && (
                  <div className="p-3.5 rounded-xl border border-amber-500/40 bg-amber-500/10 flex items-center justify-between gap-3 shadow-sm animate-pulse">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold">
                        <Play className="w-4 h-4 fill-white" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-amber-700 dark:text-amber-400">Paused Quiz Available</p>
                        <p className="text-[11px] text-muted-foreground truncate max-w-[200px]">{topicPausedSession.quizName || topic || "Resume session"}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleResumePausedQuiz}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow transition-all cursor-pointer flex-shrink-0"
                    >
                      Resume Now
                    </button>
                  </div>
                )}

                {draftsList.length > 0 && (
                  <div className="p-3.5 rounded-xl border border-primary/40 bg-primary/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-primary flex items-center gap-1.5">
                        <FolderOpen className="w-3.5 h-3.5 text-primary" /> Saved Drafts for this Topic ({draftsList.length})
                      </span>
                      <span className="text-[11px] text-muted-foreground">Tap to view & edit questions</span>
                    </div>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {draftsList.map((d) => (
                        <div
                          key={d.id}
                          onClick={() => setPreviewDraft(d)}
                          className="flex items-center justify-between p-2.5 rounded-lg border border-border bg-card hover:border-primary hover:bg-primary/10 cursor-pointer transition-all group"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-foreground group-hover:text-primary truncate">
                              {d.title || `${topic || "Quiz"} Draft`}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {d.prepared?.length || d.questions?.length || 0} questions · {d.updatedAt ? new Date(d.updatedAt).toLocaleDateString() : ""}
                            </p>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary flex-shrink-0 ml-2" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs text-muted-foreground">Quiz name</label>
                  <input value={quizName} onChange={(e) => setQuizName(e.target.value)} placeholder={getMocksByTopic(subject.id, topic, effectiveHeadingId).length > 0 ? "Reattempt" : `Quiz ${getMocksByTopic(subject.id, topic, effectiveHeadingId).length + 1}`} className="mt-1 w-full h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <button onClick={() => setPhase("aiDifficulty")} className="flex items-center gap-3 rounded-xl border border-border p-4 hover:border-primary hover:bg-primary/5 transition-all text-left">
                  <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center"><Sparkles className="w-5 h-5 text-violet-500" /></div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">AI Quiz</p>
                    <p className="text-xs text-muted-foreground">Auto-generate questions for this topic</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
                <button onClick={() => setPhase("customBuild")} className="flex items-center gap-3 rounded-xl border border-border p-4 hover:border-primary hover:bg-primary/5 transition-all text-left">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center"><FileText className="w-5 h-5 text-blue-500" /></div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">Custom Quiz</p>
                    <p className="text-xs text-muted-foreground">Add your own questions & options</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>


              </div>
            )}

            {phase === "aiDifficulty" && (
              <div className="p-3.5 sm:p-5 space-y-4">

                <div>
                  <label className="text-xs text-muted-foreground">Number of questions</label>
                  <div className="grid grid-cols-5 gap-1.5 mt-1.5">
                    {[5, 10, 15, 20, 25].map((n) => (
                      <button key={n} onClick={() => setQuestionCount(n)} className={`h-9 rounded-lg border text-xs font-medium transition-all ${questionCount === n ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-foreground/20"}`}>{n}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Time per question</label>
                  <div className="grid grid-cols-6 gap-1.5 mt-1.5">
                    {[null, 10, 20, 30, 60, 120].map((sec) => (
                      <button key={String(sec)} onClick={() => setSettings((s) => ({ ...s, timePerQ: sec }))}
                        className={`h-9 rounded-lg border text-xs font-medium transition-all ${settings.timePerQ === sec ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-foreground/20"}`}>
                        {sec === null ? "None" : sec < 60 ? `${sec}s` : `${sec / 60}m`}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Total quiz time</label>
                  <div className="grid grid-cols-4 gap-1.5 mt-1.5">
                    {[null, 300, 600, 900].map((sec) => (
                      <button key={String(sec)} onClick={() => setSettings((s) => ({ ...s, totalTimeSec: sec }))}
                        className={`h-9 rounded-lg border text-xs font-medium transition-all ${settings.totalTimeSec === sec ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-foreground/20"}`}>
                        {sec === null ? "None" : `${sec / 60}m`}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Negative marks per wrong</label>
                  <div className="grid grid-cols-6 gap-1.5 mt-1.5">
                    {[0, 0.25, 0.5, 1, 1.5, 2].map((n) => (
                      <button key={String(n)} onClick={() => setSettings((s) => ({ ...s, negative: n }))}
                        className={`h-9 rounded-lg border text-xs font-semibold tabular-nums transition-all ${settings.negative === n ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-foreground/20"}`}>
                        {n === 0 ? "0" : `-${n}`}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground text-center">⏱ Time spent is always tracked regardless of timer setting.</p>
                {error && <p className="text-xs text-rose-500">{error}</p>}
                <button onClick={generateAI} className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-medium flex items-center justify-center gap-2"><Sparkles className="w-4 h-4" /> Generate {questionCount} questions</button>
              </div>
            )}

            {phase === "aiLoading" && (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Generating {questionCount} questions on {topic}…</p>
              </div>
            )}

            {phase === "customBuild" && (
              <div className="p-3.5 sm:p-5 space-y-3">
                <p className="text-sm text-muted-foreground">Paste all your questions in one go. Mark the correct answer with <span className="font-semibold text-foreground">Answer: A/B/C/D</span>.</p>
                <textarea
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={`1. What is 25% of 200?\nA) 25\nB) 50\nC) 75\nD) 100\nAnswer: B\nExplanation: 25% of 200 = 50\n\n2. Which is a prime number?\nA) 9\nB) 15\nC) 17\nD) 21\nAnswer: C`}
                  className="w-full min-h-[220px] rounded-xl border border-input bg-background p-3 text-sm font-mono outline-none focus:ring-1 focus:ring-primary resize-y leading-relaxed"
                />
                <div className="rounded-lg bg-muted/50 p-2.5 text-[11px] text-muted-foreground">
                  Format: number each question, list options A–D, then <code className="text-foreground">Answer: X</code> and optional <code className="text-foreground">Explanation: …</code>
                </div>
                {error && <p className="text-xs text-rose-500">{error}</p>}
                <div className="grid grid-cols-3 gap-2">
                  <button onClick={goSettings} disabled={!bulkText.trim()} className="h-11 rounded-xl border border-border text-xs font-medium flex items-center justify-center gap-1.5 disabled:opacity-40 hover:bg-accent"><Settings2 className="w-3.5 h-3.5" /> Manual Parse</button>
                  <button onClick={aiImport} disabled={!bulkText.trim() || aiParsing} className="h-11 rounded-xl bg-primary text-primary-foreground text-xs font-medium flex items-center justify-center gap-1.5 disabled:opacity-40"><Sparkles className="w-3.5 h-3.5" /> {aiParsing ? "Parsing…" : "AI Import"}</button>
                  <button onClick={handleSaveDraft} disabled={!bulkText.trim()} className="h-11 rounded-xl border border-primary/40 text-primary hover:bg-primary/10 text-xs font-medium flex items-center justify-center gap-1.5 disabled:opacity-40"><Bookmark className="w-3.5 h-3.5" /> Save Draft</button>
                </div>

                {currentDraftId && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <div>
                        <p className="font-semibold">Draft saved inside &quot;{topic}&quot;</p>
                        <p className="text-[11px] text-muted-foreground">{parsed.length || parseBulkQuestions(bulkText).length} question(s) stored</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const d = topicDrafts.find((x) => x.id === currentDraftId) || {
                          id: currentDraftId,
                          topic: topic,
                          subject_name: subject?.name,
                          questions: parsed.length ? parsed : parseBulkQuestions(bulkText),
                          raw_text: bulkText,
                          title: quizName.trim() || topic,
                        };
                        setPreviewDraft(d);
                      }}
                      className="h-7 px-2.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> Preview Draft
                    </button>
                  </div>
                )}
              </div>
            )}

            {phase === "customSettings" && (
              <div className="p-3.5 sm:p-5 space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground">Time per question</label>
                  <div className="grid grid-cols-6 gap-2 mt-1.5">
                    {[null, 10, 20, 30, 60, 120].map((sec) => (
                      <button key={String(sec)} onClick={() => setSettings((s) => ({ ...s, timePerQ: sec }))}
                        className={`h-10 rounded-lg border text-xs font-medium transition-all ${settings.timePerQ === sec ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-foreground/20"}`}>
                        {sec === null ? "None" : sec < 60 ? `${sec}s` : `${sec / 60}m`}
                      </button>
                    ))}
                  </div>
                  <input type="number" min="1" placeholder="Custom (seconds)" value={settings.timePerQ && ![null, 10, 20, 30, 60, 120].includes(settings.timePerQ) ? settings.timePerQ : ""} onChange={(e) => setSettings((s) => ({ ...s, timePerQ: e.target.value ? Math.max(1, parseInt(e.target.value)) : null }))} className="mt-2 w-full h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Negative marks per wrong answer</label>
                  <div className="grid grid-cols-6 gap-2 mt-1.5">
                    {[0, 0.25, 0.5, 1, 1.5, 2].map((n) => (
                      <button key={String(n)} onClick={() => setSettings((s) => ({ ...s, negative: n }))}
                        className={`h-10 rounded-lg border text-xs font-semibold tabular-nums transition-all ${settings.negative === n ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-foreground/20"}`}>
                        {n === 0 ? "0" : `-${n}`}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Toggle label="Shuffle Qs" checked={settings.shuffleQ} onChange={(v) => setSettings((s) => ({ ...s, shuffleQ: v }))} />
                  <Toggle label="Shuffle Options" checked={settings.shuffleO} onChange={(v) => setSettings((s) => ({ ...s, shuffleO: v }))} />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-muted-foreground">[{parsed.length}] Questions Found</p>
                    <span className="text-[10px] text-muted-foreground">Tap pencil to edit, trash to delete</span>
                  </div>
                  <QuizAIEditor questions={parsed} onUpdate={setParsed} contextLabel={`${subject.short} · ${topic}`} />
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {parsed.map((q, qi) => (
                    <div key={qi} className="rounded-xl border border-border bg-background/60 p-2.5 space-y-1.5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-foreground leading-relaxed flex-1">
                          <span className="text-muted-foreground mr-1">{qi + 1}.</span>
                          <MathRenderer text={q.question} inline={true} />
                        </p>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingParsedQIndex(qi)}
                            className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                            title="Edit question"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteParsedQuestion(qi)}
                            className="p-1 rounded-md text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                            title="Delete question"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      {Array.isArray(q.options) && q.options.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-0.5">
                          {q.options.map((opt, oi) => {
                            const isAns = oi === q.answer;
                            return (
                              <div
                                key={oi}
                                className={`text-[11px] p-1 rounded border flex items-center gap-1 font-semibold ${
                                  isAns
                                    ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                    : "border-border text-muted-foreground"
                                }`}
                              >
                                <span className={`w-3 h-3 rounded-full flex items-center justify-center text-[8px] font-bold ${isAns ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"}`}>
                                  {String.fromCharCode(65 + oi)}
                                </span>
                                <span className="flex-1 truncate font-semibold">{opt}</span>
                                {isAns && " ✓"}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <button onClick={handleSaveDraft} className="h-11 px-4 rounded-xl border border-primary/40 text-primary hover:bg-primary/10 text-sm font-medium flex items-center justify-center gap-1.5"><Bookmark className="w-4 h-4" /> Save Draft</button>
                  <button onClick={startCustom} className="flex-1 h-11 rounded-xl bg-primary text-primary-foreground font-medium flex items-center justify-center gap-2"><ListChecks className="w-4 h-4" /> Start Quiz</button>
                </div>
              </div>
            )}

            {phase === "playing" && (
              <QuizPlayer
                key={playerKey}
                questions={playerQuestions}
                settings={settings}
                paused={paused}
                isDefaultQuiz={Boolean(activeResumeData?.isDefault || activeResumeData?.isDefaultQuiz || resumeData?.isDefault || resumeData?.isDefaultQuiz)}
                onTogglePause={(next) => {
                  const isP = typeof next === "boolean" ? next : !paused;
                  if (isP) {
                    const logged = syncActiveQuizElapsed({ pauseAfter: true, completed: false, silent: false });
                    pausedRef.current = true;
                    setPaused(true);
                    persistSession(true);
                    triggerSinglePostQuizSync();
                    if (logged?.todaySec > 0) {
                      toast.success(`⏸️ Paused · ${formatDuration(logged.todaySec)} added to ${logged.subjectName}`);
                    }
                  } else {
                    pausedRef.current = false;
                    setPaused(false);
                    if (!recheckPausedRef.current) {
                      mockStartRef.current = Date.now();
                    }
                    persistSession(false);
                  }
                }}
                onRecheckPauseChange={(isRecheckOpen) => {
                  if (isRecheckOpen) {
                    if (!recheckPausedRef.current && !pausedRef.current && !doneRef.current) {
                      syncActiveQuizElapsed({ pauseAfter: true, completed: false, silent: true });
                    }
                    recheckPausedRef.current = true;
                  } else {
                    const wasRecheckPaused = recheckPausedRef.current;
                    recheckPausedRef.current = false;
                    if (wasRecheckPaused && !pausedRef.current && !doneRef.current && phase === "playing") {
                      mockStartRef.current = Date.now();
                    }
                  }
                }}
                subjectId={subject.id}
                subjectName={subject.name}
                topic={topic}
                isMath={subject.id === "quant"}
                title={quizName.trim() ? quizName.trim() : `${subject.short} · ${topic}`}
                statusLabel={activeResumeData ? "Quiz resumed" : (lastWrong.length === playerQuestions.length && playerQuestions.length > 0 ? "Reattempt: wrong only" : "Quiz in progress")}
                onClose={handleClose}
                onSaveDraft={handleSaveDraft}
                onComplete={handleComplete}
                onReattemptWrong={handleReattemptWrong}
                startIdx={activeResumeData?.idx}
                initialAnswers={activeResumeData?.answers}
                initialQuestionTimes={activeResumeData?.questionTimes}
                initialTimeLeft={activeResumeData?.timeLeft}
                initialTotalTimeLeft={activeResumeData?.totalTimeLeft}
                initialExtraTimeSec={activeResumeData?.extraTimeSec}
                initialIsExtraTimeMode={activeResumeData?.isExtraTimeMode}
                onReady={(p) => {
                  sessionRef.current.prepared = p;
                }}
                onStateChange={handlePlayerStateChange}
                onEditQuestion={handleLiveQuestionEdit}
              />
            )}
          </div>

          {phase === "playing" && done && (
            <div className="p-3 border-t border-border flex gap-2">
              <button onClick={startAnother} className="flex-1 h-10 rounded-lg bg-primary text-primary-foreground text-sm font-medium">+ New quiz</button>
              <button onClick={handleClose} className="flex-1 h-10 rounded-lg border border-border text-sm font-medium hover:bg-accent">Close</button>
            </div>
          )}
        </div>

        {previewDraft && (() => {
          const previewQs = Array.isArray(previewDraft.questions)
            ? previewDraft.questions
            : (Array.isArray(previewDraft.prepared)
              ? previewDraft.prepared
              : parseBulkQuestions(previewDraft.raw_text || previewDraft.bulkText || ""));
          return (
            <div className="fixed inset-0 z-[160] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 md:p-6" onClick={() => setPreviewDraft(null)}>
              <div className="bg-card rounded-2xl border border-border w-full max-w-xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
                {/* Clean, compact header in single neat row */}
                <div className="p-3.5 border-b border-border flex items-center justify-between gap-2 bg-muted/15">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-sm text-foreground truncate">{previewDraft.title || previewDraft.topic || "Quiz"}</h3>
                    <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span className="font-medium text-foreground/80">{previewDraft.topic || previewDraft.topicName || topic || "Topic Draft"}</span>
                      <span>·</span>
                      <span>{previewDraft.subject_name || subject?.name}</span>
                      <span>·</span>
                      <span className="font-semibold text-primary">{previewQs.length} question{previewQs.length === 1 ? "" : "s"}</span>
                      <span>·</span>
                      <span>{new Date(previewDraft.updated_at || previewDraft.created_at || Date.now()).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      onClick={() => setShowDraftManualAdd(true)}
                      className="h-7 px-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity flex items-center gap-1 shadow-sm"
                      title="Add Question"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Ques
                    </button>
                    <button onClick={() => setPreviewDraft(null)} className="p-1 rounded-lg hover:bg-accent text-muted-foreground" title="Close">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Question List */}
                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  {previewQs.length > 0 ? (
                    previewQs.map((q, qi) => (
                      <div key={qi} className="rounded-xl border border-border bg-background/60 p-3 space-y-2 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div className="w-full text-left font-semibold text-foreground leading-relaxed flex-1 whitespace-pre-line">
                            <span className="text-muted-foreground mr-1.5">{qi + 1}.</span>
                            <MathRenderer text={q.question} />
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditingDraftQIndex(qi)}
                              className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                              title="Edit this question"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDraftQuestion(qi)}
                              className="p-1.5 rounded-md text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                              title="Delete this question"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        {Array.isArray(q.options) && q.options.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
                            {q.options.map((opt, oi) => {
                              const isAns = oi === q.answer;
                              return (
                                <div
                                  key={oi}
                                  className={`text-xs p-1.5 rounded-lg border flex items-center gap-1.5 font-semibold ${
                                    isAns
                                      ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                      : "border-border text-muted-foreground"
                                  }`}
                                >
                                  <span
                                    className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold ${
                                      isAns ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"
                                    }`}
                                  >
                                    {String.fromCharCode(65 + oi)}
                                  </span>
                                  <div className="flex-1 min-w-0 break-words font-semibold">
                                    <MathRenderer text={typeof opt === "string" ? opt : String(opt ?? "")} inline={true} />
                                  </div>
                                  {isAns && " ✓"}
                                </div>
                              );
                            })}
                          </div>
                        )}
                        {q.explanation && (
                          <div className="text-[11px] bg-muted/40 p-2 rounded-lg border border-border/50 text-muted-foreground leading-relaxed">
                            <span className="font-semibold text-foreground">Explanation: </span>
                            <MathRenderer text={q.explanation} className="mt-1" />
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">No questions in this draft.</p>
                      <p className="text-xs text-muted-foreground/70">Click &quot;Add Ques&quot; above to add questions manually.</p>
                    </div>
                  )}
                </div>

                {/* Compact uncluttered footer */}
                <div className="p-2.5 border-t border-border flex items-center justify-between gap-2 bg-muted/10">
                  <button
                    onClick={() => {
                      setConfirmDelete({
                        title: "Delete Quiz Draft",
                        message: `Are you sure you want to delete "${previewDraft.title || previewDraft.topic || "Quiz Draft"}"?`,
                        action: async () => {
                          const idToDelete = previewDraft.id;
                          setPreviewDraft(null);
                          await handleDeleteDraft(null, idToDelete);
                        },
                      });
                    }}
                    className="h-8 px-2.5 rounded-lg border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 text-xs font-medium transition-colors flex items-center gap-1"
                    title="Delete Draft"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        const updatedDraft = {
                          ...previewDraft,
                          heading: previewDraft.heading || effectiveHeading,
                          heading_id: previewDraft.heading_id || effectiveHeadingId,
                          topic_id: previewDraft.topic_id || effectiveTopicId,
                          topic: previewDraft?.topic || topic || "Custom Quiz",
                          topicName: previewDraft?.topicName || previewDraft?.topic || topic || "Custom Quiz",
                          questions: [...previewQs],
                          prepared: [...previewQs],
                          updated_at: new Date().toISOString()
                        };
                        const saved = saveQuizDraft(updatedDraft);
                        const savedWithQs = { ...saved, questions: [...previewQs], prepared: [...previewQs] };
                        setPreviewDraft(savedWithQs);
                        setTopicDrafts((prev) => {
                          const idx = prev.findIndex((d) => d.id === saved.id);
                          if (idx >= 0) {
                            const next = [...prev];
                            next[idx] = savedWithQs;
                            return next;
                          }
                          return [savedWithQs, ...prev];
                        });
                        refreshDraftsList();
                        toast.success("✓ Draft saved successfully!");
                      }}
                      className="h-8 px-3 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-sm"
                      title="Save Draft"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Draft</span>
                    </button>
                    <button
                      onClick={() => setPreviewDraft(null)}
                      className="h-8 px-3 rounded-lg border border-border text-xs font-medium hover:bg-accent transition-colors"
                    >
                      Close
                    </button>
                    <button
                      onClick={() => { loadDraft(previewDraft); setPreviewDraft(null); }}
                      className="h-8 px-3.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity flex items-center gap-1.5 shadow-sm"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Start Quiz</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        <ManualAddQuestionModal
          isOpen={showDraftManualAdd}
          onClose={() => setShowDraftManualAdd(false)}
          onAdd={handleAddQuestionToDraft}
          title={`Add Question to ${previewDraft?.title || "Draft"}`}
        />

        <QuestionEditModal
          isOpen={editingDraftQIndex !== null}
          onClose={() => setEditingDraftQIndex(null)}
          questionObj={editingDraftQIndex !== null && previewDraft ? (
            (previewDraft.questions && previewDraft.questions.length > 0
              ? previewDraft.questions
              : parseBulkQuestions(previewDraft.raw_text || "")
            )[editingDraftQIndex]
          ) : null}
          questionIndex={editingDraftQIndex !== null ? editingDraftQIndex : 0}
          onSave={(updatedQ) => handleSaveDraftQuestion(editingDraftQIndex, updatedQ)}
          onDelete={() => handleDeleteDraftQuestion(editingDraftQIndex)}
        />

        <QuestionEditModal
          isOpen={editingParsedQIndex !== null}
          onClose={() => setEditingParsedQIndex(null)}
          questionObj={editingParsedQIndex !== null ? parsed[editingParsedQIndex] : null}
          questionIndex={editingParsedQIndex !== null ? editingParsedQIndex : 0}
          onSave={(updatedQ) => {
            if (editingParsedQIndex !== null) {
              const next = [...parsed];
              next[editingParsedQIndex] = updatedQ;
              setParsed(next);
              toast.success(`✓ Question #${editingParsedQIndex + 1} updated!`);
            }
            setEditingParsedQIndex(null);
          }}
          onDelete={() => handleDeleteParsedQuestion(editingParsedQIndex)}
        />

        {showExitConfirm && (
          <div className="fixed inset-0 z-[210] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setShowExitConfirm(false)}>
            <div className="bg-card rounded-2xl border border-border p-5 max-w-md w-full space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                  <h3 className="font-bold text-base text-foreground">Quiz in Progress</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  You must answer all questions to finish the quiz. Would you like to pause and save your progress for later, continue answering, or discard this session?
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleConfirmPauseAndExit}
                  className="w-full h-10 rounded-xl border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-amber-400 active:scale-[0.99] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>⏸️</span> Pause &amp; Save for Later
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowExitConfirm(false)}
                    className="flex-1 h-10 rounded-xl border border-border bg-card hover:bg-accent text-foreground text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Continue
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDiscard}
                    className="flex-1 h-10 rounded-xl border border-destructive/30 bg-destructive/10 hover:bg-destructive/20 text-destructive text-xs font-semibold transition-colors cursor-pointer"
                    title="Discard quiz progress without saving"
                  >
                    Discard
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {confirmDelete && (
          <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setConfirmDelete(null)}>
            <div className="bg-card rounded-2xl border border-border p-5 max-w-sm w-full space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="space-y-1">
                <h3 className="font-semibold text-base text-foreground">{confirmDelete.title || "Confirm Delete"}</h3>
                <p className="text-xs text-muted-foreground">{confirmDelete.message || "Are you sure you want to delete this?"}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="flex-1 h-9 rounded-xl border border-border text-xs font-medium hover:bg-accent transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    confirmDelete.action?.();
                    setConfirmDelete(null);
                  }}
                  className="flex-1 h-9 rounded-xl bg-destructive text-destructive-foreground text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {celebrate && <CelebrationOverlay show message={celebrate} subtitle="" onDone={() => setCelebrate(null)} />}
      </div>
    );
}

function Toggle({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm">{label}</span>
      <button onClick={() => onChange(!checked)} className={`w-11 h-6 rounded-full transition-colors relative ${checked ? "bg-primary" : "bg-muted"}`}>
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}
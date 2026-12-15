import { applyQuestionOverrides } from "./questionOverrides.js";

/**
 * Derives a stable, deterministic question ID for compact answer mapping.
 * 2026 questions prioritize their globally unique storage key (`cgl_2026_*`).
 */
export function deriveStableQuestionId(q, fallbackIndex = 0) {
  if (!q || typeof q !== "object") return String(fallbackIndex);
  const is2026 = q.year === 2026 || Number(q.year) === 2026 || String(q.id || "").startsWith("cgl_2026_");
  if (is2026 && q.id) {
    return String(q.id).trim();
  }
  const raw = q.quesId || q.shift_id || q.id || q.questionId;
  if (raw !== undefined && raw !== null && String(raw).trim() !== "") {
    return String(raw).trim();
  }
  return `idx_${fallbackIndex}`;
}

/**
 * Builds a deterministic quizId key for a topic/exam/subject pair so compact quiz logs
 * can dynamically re-hydrate their question bank on demand.
 */
export function buildCompactQuizId({ examId, exam, subjectId, subject_id, headingId, heading_id, topicId, topic_id, topic }) {
  const ex = String(examId || exam || "cgl").toLowerCase().includes("cpo") ? "cpo" : "cgl";
  const sub = String(subjectId || subject_id || "quant").toLowerCase();
  const hId = String(headingId || heading_id || "").trim();
  const tId = String(topicId || topic_id || "").trim();
  const cleanTopic = String(topic || "general")
    .replace(/^\[SSC\s+(?:CGL|CPO)\]\s*/i, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_");
  return `${ex}::${sub}::${hId || "all"}::${tId || cleanTopic}`;
}

/**
 * Detects whether a set of questions originates from a built-in static bank
 * (so full question bodies can be stripped from localStorage and hydrated dynamically).
 */
export function isBankBackedQuiz(entry) {
  if (!entry || typeof entry !== "object") return false;
  if (entry.isDefault === true || entry.isBankBacked === true) return true;
  if (entry.mode === "instant" || entry.mode === "exam") {
    const qs = Array.isArray(entry.questions) ? entry.questions : [];
    if (qs.length === 0) return Boolean(entry.quizId && entry.userAnswersMap);
    // Built-in bank questions always have structured IDs (e.g. 27JunS1_E_Q1, cpo_*, cgl_*, q_*, etc.)
    const withBankIdCount = qs.filter((q) => {
      if (!q) return false;
      if (q.quesId || q.shift_id) return true;
      const idStr = String(q.id || "");
      return (
        idStr.startsWith("cgl_") ||
        idStr.startsWith("cpo_") ||
        idStr.startsWith("q_") ||
        /_Q\d+/i.test(idStr)
      );
    }).length;
    if (withBankIdCount >= Math.ceil(qs.length * 0.7)) {
      return true;
    }
  }
  return false;
}

/**
 * Converts a quiz attempt into the ultra-compact schema (<200 bytes per attempt for bank quizzes)
 * while preserving full backward-compatible metadata fields for stats, charts, and review mode.
 */
export function compactQuizAttempt(entry, options = {}) {
  if (!entry || typeof entry !== "object") return entry;
  const { forceStripBankQuestions = true } = options;

  const qs = Array.isArray(entry.questions) ? entry.questions : [];
  const existingAnswersMap =
    entry.userAnswersMap && typeof entry.userAnswersMap === "object" ? { ...entry.userAnswersMap } : {};
  const existingTimesMap =
    entry.questionTimesMap && typeof entry.questionTimesMap === "object" ? { ...entry.questionTimesMap } : {};
  const existingOrder = Array.isArray(entry.questionOrder) ? [...entry.questionOrder] : [];

  const userAnswersMap = { ...existingAnswersMap };
  const questionTimesMap = { ...existingTimesMap };
  const questionOrder = existingOrder.length > 0 ? existingOrder : [];

  if (qs.length > 0) {
    questionOrder.length = 0;
    for (let i = 0; i < qs.length; i++) {
      const q = qs[i];
      const qId = deriveStableQuestionId(q, i);
      questionOrder.push(qId);
      if (q && q.userAnswer !== undefined && q.userAnswer !== null) {
        userAnswersMap[qId] = q.userAnswer;
      }
      const qTime = q?.timeTaken ?? q?.time_taken_seconds ?? entry.questionTimes?.[i];
      if (qTime !== undefined && qTime !== null && Number.isFinite(Number(qTime))) {
        questionTimesMap[qId] = Math.max(1, Math.round(Number(qTime)));
      }
    }
  }

  const subId = entry.subject_id || entry.subjectId || "quant";
  const resolvedExamId = "cgl";
  const resolvedExamLabel = "SSC CGL";

  const quizId =
    entry.quizId ||
    buildCompactQuizId({
      examId: resolvedExamId,
      subjectId: subId,
      headingId: entry.heading_id || entry.headingId,
      topicId: entry.topic_id || entry.topicId,
      topic: entry.topic,
    });

  const bankBacked = isBankBackedQuiz({ ...entry, quizId, userAnswersMap });
  const totalQs = Number(entry.total_questions ?? entry.total ?? qs.length ?? questionOrder.length ?? 0);
  const correctCount = Number(entry.correct ?? 0);
  const attemptedCount = Number(entry.attempted ?? totalQs);
  const accuracy =
    entry.accuracy != null
      ? Number(entry.accuracy)
      : totalQs > 0
      ? Math.round((correctCount / totalQs) * 100)
      : 0;
  const durationSec = Number(entry.duration_seconds ?? entry.timeTaken ?? 0);
  const completedAt = entry.completedAt || entry.created_at || new Date().toISOString();
  const attemptId = entry.attemptId || entry.id;

  const compactBase = {
    ...entry,
    id: entry.id || attemptId,
    attemptId,
    quizId,
    subject: entry.subject || entry.subject_name || subId,
    subject_id: subId,
    examId: resolvedExamId,
    exam: resolvedExamLabel,
    score: entry.score !== undefined ? entry.score : (entry.marks !== undefined ? entry.marks : correctCount),
    total: totalQs,
    total_questions: totalQs,
    correct: correctCount,
    attempted: attemptedCount,
    accuracy,
    timeTaken: durationSec,
    duration_seconds: durationSec,
    userAnswersMap,
    questionOrder,
    questionTimesMap,
    completedAt,
    created_at: completedAt,
    isBankBacked: bankBacked,
    isCompact: bankBacked && forceStripBankQuestions,
  };

  if (bankBacked && forceStripBankQuestions) {
    // Strip heavy full question objects for built-in bank quizzes (hydrated dynamically on View Solutions!)
    delete compactBase.questions;
    delete compactBase.prepared;
  } else if (qs.length > 0) {
    // For custom/AI quizzes not backed by a static bank, still trim bloated fields
    compactBase.questions = qs.map((q) => {
      if (!q || typeof q !== "object") return q;
      const { passage, ...rest } = q;
      const trimmed = {
        id: q.id || q.quesId,
        year: q.year === 2026 ? 2026 : 2025,
        questionId: q.questionId || q.quesId || q.shift_id || q.id,
        quesId: q.quesId,
        shift_id: q.shift_id,
        shiftCode: q.shiftCode,
        shiftLabel: q.shiftLabel,
        question: q.question,
        options: Array.isArray(q.options) ? q.options : [],
        answer: q.answer,
        userAnswer: q.userAnswer,
        timeTaken: q.timeTaken ?? q.time_taken_seconds,
        explanation: typeof q.explanation === "string" ? q.explanation : "",
        topic: q.topic,
        subTopic: q.subTopic,
        shift: q.shift,
        exam: q.exam,
        examId: q.examId,
        diagram: q.diagram,
        questionImage: q.questionImage,
      };
      if (passage) trimmed.passage = passage;
      if (rest.passageTitle) trimmed.passageTitle = rest.passageTitle;
      return trimmed;
    });
    delete compactBase.prepared;
  }

  return compactBase;
}

/**
 * Dynamically hydrates a compact (or legacy) quiz log attempt with full questions from the
 * question bank module by quizId/topic and overlays the user's saved userAnswersMap & timing.
 */
export async function hydrateQuizAttempt(attempt) {
  if (!attempt || typeof attempt !== "object") return { ...attempt, questions: [] };

  const subId = attempt.subject_id || attempt.subjectId || "quant";
  const examId = String(attempt.examId || attempt.exam || attempt.settings?.examId || "cgl")
    .toLowerCase()
    .includes("cpo")
    ? "cpo"
    : "cgl";
  const answersMap = attempt.userAnswersMap && typeof attempt.userAnswersMap === "object" ? attempt.userAnswersMap : {};
  const timesMap = attempt.questionTimesMap && typeof attempt.questionTimesMap === "object" ? attempt.questionTimesMap : {};
  const order = Array.isArray(attempt.questionOrder) ? attempt.questionOrder : [];

  // Attempt to load fresh question bank questions so solutions/explanations are always up to date
  let bankQuestions = [];
  try {
    const { getTopicQuizAsync } = await import("../data/defaultTopicQuizzes.js");
    const bankQuiz = await getTopicQuizAsync({
      subjectId: subId,
      topicTitle: attempt.topic,
      headingId: attempt.heading_id || attempt.headingId,
      topicId: attempt.topic_id || attempt.topicId,
      shiftCode: attempt.shiftCode,
      shiftSlot: attempt.shiftSlot,
      exam: examId,
    });
    if (bankQuiz && Array.isArray(bankQuiz.questions) && bankQuiz.questions.length > 0) {
      bankQuestions = applyQuestionOverrides(bankQuiz.questions);
    }
  } catch (err) {
    console.warn("[quizLogHydrator] Dynamic bank load warning:", err);
  }

  const bankById = new Map();
  bankQuestions.forEach((bq, idx) => {
    const id = deriveStableQuestionId(bq, idx);
    bankById.set(id, bq);
    const is2026 = bq?.year === 2026 || Number(bq?.year) === 2026 || String(bq?.id || "").startsWith("cgl_2026_");
    if (bq?.id) bankById.set(String(bq.id).trim(), bq);
    if (!is2026) {
      if (bq?.quesId) bankById.set(String(bq.quesId).trim(), bq);
      if (bq?.shift_id) bankById.set(String(bq.shift_id).trim(), bq);
    }
  });

  // Case 1: Attempt already has stored questions (custom/AI/legacy) — merge fresh bank explanations if matched
  if (Array.isArray(attempt.questions) && attempt.questions.length > 0) {
    const merged = attempt.questions.map((q, idx) => {
      const qId = deriveStableQuestionId(q, idx);
      const fresh = bankById.get(qId);
      const savedAns =
        q.userAnswer !== undefined && q.userAnswer !== null
          ? q.userAnswer
          : answersMap[qId] !== undefined
          ? answersMap[qId]
          : null;
      const savedTime =
        q.timeTaken ??
        q.time_taken_seconds ??
        timesMap[qId] ??
        attempt.questionTimes?.[idx] ??
        null;

      if (fresh) {
        return {
          ...fresh,
          ...q,
          question: fresh.question || q.question,
          options: Array.isArray(fresh.options) && fresh.options.length > 0 ? fresh.options : q.options,
          explanation: fresh.explanation || q.explanation,
          answer: fresh.answer !== undefined ? fresh.answer : q.answer,
          userAnswer: savedAns,
          timeTaken: savedTime,
        };
      }
      return {
        ...q,
        userAnswer: savedAns,
        timeTaken: savedTime,
      };
    });
    return { ...attempt, questions: merged };
  }

  // Case 2: Compact attempt — reconstruct ordered question array from bank + overlay userAnswersMap
  if (bankQuestions.length > 0) {
    const reconstructed = [];
    if (order.length > 0) {
      order.forEach((qId, idx) => {
        let matched = bankById.get(String(qId));
        if (!matched && String(qId).startsWith("idx_")) {
          const numIdx = parseInt(String(qId).slice(4), 10);
          if (Number.isFinite(numIdx) && bankQuestions[numIdx]) {
            matched = bankQuestions[numIdx];
          }
        }
        if (!matched && bankQuestions[idx]) {
          matched = bankQuestions[idx];
        }
        if (matched) {
          reconstructed.push({
            ...matched,
            userAnswer: answersMap[qId] !== undefined ? answersMap[qId] : null,
            timeTaken: timesMap[qId] ?? attempt.questionTimes?.[idx] ?? null,
          });
        }
      });
    } else {
      bankQuestions.forEach((bq, idx) => {
        const qId = deriveStableQuestionId(bq, idx);
        reconstructed.push({
          ...bq,
          userAnswer: answersMap[qId] !== undefined ? answersMap[qId] : null,
          timeTaken: timesMap[qId] ?? attempt.questionTimes?.[idx] ?? null,
        });
      });
    }
    return { ...attempt, questions: reconstructed };
  }

  return { ...attempt, questions: [] };
}

/**
 * Builds an O(1) indexed lookup map of completed quizzes from the mocks array.
 * Keys include topic_id, quizId, and normalized `${exam}::${subject}::${topic}` & `${subject}::${topic}`.
 */
export function buildCompletedQuizMap(mocks = []) {
  const map = new Map();
  if (!Array.isArray(mocks)) return map;

  const addToKey = (key, m) => {
    if (!key) return;
    let bucket = map.get(key);
    if (!bucket) {
      bucket = {
        attempts: [],
        seenIds: new Set(),
        latest: m,
        bestAccuracy: Number(m.accuracy) || 0,
        count: 0,
      };
      map.set(key, bucket);
    }
    const dedupId = m.id || m.attemptId;
    if (dedupId && bucket.seenIds.has(dedupId)) return;
    if (dedupId) bucket.seenIds.add(dedupId);
    bucket.attempts.push(m);
    bucket.count = bucket.attempts.length;
    const acc = Number(m.accuracy) || 0;
    if (acc > bucket.bestAccuracy) bucket.bestAccuracy = acc;
    const prevTs = bucket.latest?.completedAt || bucket.latest?.created_at || bucket.latest?.date || "";
    const curTs = m.completedAt || m.created_at || m.date || "";
    if (curTs >= prevTs) bucket.latest = m;
  };

  for (let i = 0; i < mocks.length; i++) {
    const m = mocks[i];
    if (!m || typeof m !== "object") continue;
    const sub = String(m.subject_id || m.subjectId || "").toLowerCase();
    const ex = String(m.examId || m.exam || "").toLowerCase().includes("cpo") ? "cpo" : "cgl";
    const normTopic = String(m.topic || "")
      .replace(/^\[SSC\s+(?:CGL|CPO)\]\s*/i, "")
      .replace(/\s*\([^)]*\)\s*$/g, "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    if (m.id) addToKey(`id::${m.id}`, m);
    if (m.quizId) addToKey(`quiz::${m.quizId}`, m);
    if (m.topic_id) addToKey(`tid::${m.topic_id}`, m);
    if (sub && normTopic) {
      addToKey(`st::${sub}::${normTopic}`, m);
      addToKey(`est::${ex}::${sub}::${normTopic}`, m);
      if (m.heading_id) {
        addToKey(`sht::${sub}::${m.heading_id}::${normTopic}`, m);
      }
    }
  }

  for (const bucket of map.values()) {
    if (bucket.attempts.length > 1) {
      bucket.attempts.sort((a, b) => {
        const tsA = a?.completedAt || a?.created_at || a?.date || "";
        const tsB = b?.completedAt || b?.created_at || b?.date || "";
        return tsB.localeCompare(tsA);
      });
      bucket.latest = bucket.attempts[0];
    }
    delete bucket.seenIds;
  }

  return map;
}

const EMPTY_ATTEMPTS = Object.freeze([]);

/**
 * O(1) lookup helper using a precomputed completedQuizMap.
 * Always returns an array of matching attempts (sorted newest-first), or an empty array if none exist.
 */
export function lookupCompletedQuiz(completedQuizMap, { topicId, quizId, subjectId, headingId, topic, exam } = {}) {
  if (!completedQuizMap || completedQuizMap.size === 0) return EMPTY_ATTEMPTS;

  const unwrap = (bucket) => (Array.isArray(bucket?.attempts) ? bucket.attempts : EMPTY_ATTEMPTS);

  if (quizId && completedQuizMap.has(`quiz::${quizId}`)) return unwrap(completedQuizMap.get(`quiz::${quizId}`));
  if (topicId && completedQuizMap.has(`tid::${topicId}`)) return unwrap(completedQuizMap.get(`tid::${topicId}`));

  const sub = String(subjectId || "").toLowerCase();
  const normTopic = String(topic || "")
    .replace(/^\[SSC\s+(?:CGL|CPO)\]\s*/i, "")
    .replace(/\s*\([^)]*\)\s*$/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  if (sub && normTopic) {
    if (headingId && completedQuizMap.has(`sht::${sub}::${headingId}::${normTopic}`)) {
      return unwrap(completedQuizMap.get(`sht::${sub}::${headingId}::${normTopic}`));
    }
    if (exam) {
      const ex = String(exam).toLowerCase().includes("cpo") ? "cpo" : "cgl";
      if (completedQuizMap.has(`est::${ex}::${sub}::${normTopic}`)) {
        return unwrap(completedQuizMap.get(`est::${ex}::${sub}::${normTopic}`));
      }
    }
    if (completedQuizMap.has(`st::${sub}::${normTopic}`)) {
      return unwrap(completedQuizMap.get(`st::${sub}::${normTopic}`));
    }
  }
  return EMPTY_ATTEMPTS;
}

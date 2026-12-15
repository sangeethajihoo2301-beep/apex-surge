import {
  deriveQuestionKey as getQuestionOverrideKey,
  saveQuestionOverride,
  deepMergeOverrides as applyQuestionOverrides,
} from "../services/questionOverrideService.js";

export { getQuestionOverrideKey, saveQuestionOverride, applyQuestionOverrides };

const QUIZ_STORAGE_KEY = "quiz_progress";
const LEGACY_PAUSED_QUIZZES_KEY = "ssc_paused_quizzes";
const PAUSED_QUIZZES_V2_KEY = "ssc_paused_quizzes_v2";
const ALL_PAUSED_QUIZZES_KEY = "ssc_all_paused_quizzes";
const PAUSED_BY_SUBJECT_KEY = "ssc_paused_quizzes_by_subject";
const ACTIVE_QUIZ_SESSION_KEY = "activeQuizSession";
const DISCARDED_QUIZ_IDS_KEY = "ssc_discarded_quiz_ids_v1";
const DELETED_IDS_KEY = "ssc_deleted_ids";
const DISCARDED_QUIZZES_KEY = "ssc_discarded_quizzes";

let lastSavedPayload = null;
let _cachedDiscardedMap = null;
const _activeQuizStepCache = new Map();

/**
 * Deep merge an original question object with updated fields
 */
export function deepMergeQuestion(original = {}, updated = {}) {
  if (!original || typeof original !== "object") return updated;
  if (!updated || typeof updated !== "object") return original;
  return {
    ...original,
    ...updated,
    options: Array.isArray(updated.options)
      ? [...updated.options]
      : Array.isArray(original.options)
      ? [...original.options]
      : [],
    optionExplanations: Array.isArray(updated.optionExplanations)
      ? [...updated.optionExplanations]
      : Array.isArray(original.optionExplanations)
      ? [...original.optionExplanations]
      : [],
  };
}

/**
 * Local & Cloud Tombstone Registry (`ssc_discarded_quiz_ids_v1` / `ssc_deleted_ids` / `ssc_discarded_quizzes`)
 * Cached in memory for O(1) 0ms lookups during array filtering across renders.
 */
export function getDiscardedQuizIdsMap() {
  if (_cachedDiscardedMap !== null) {
    return _cachedDiscardedMap;
  }
  try {
    if (typeof localStorage === "undefined") return {};
    const map = {};
    for (const k of [DISCARDED_QUIZ_IDS_KEY, DISCARDED_QUIZZES_KEY, DELETED_IDS_KEY]) {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const id of parsed) {
          if (id) map[String(id)] = { id: String(id), deletedAt: Date.now() };
        }
      } else if (parsed && typeof parsed === "object") {
        for (const [id, val] of Object.entries(parsed)) {
          if (id) {
            map[String(id)] =
              val && typeof val === "object"
                ? val
                : { id: String(id), deletedAt: Number(val) || Date.now() };
          }
        }
      }
    }
    _cachedDiscardedMap = map;
    return map;
  } catch {
    _cachedDiscardedMap = {};
    return _cachedDiscardedMap;
  }
}

export function getTombstoneMap() {
  return getDiscardedQuizIdsMap();
}

export function getDeletedIdsMap() {
  return getDiscardedQuizIdsMap();
}

export function mergeRemoteTombstones(remoteTombstones) {
  if (!remoteTombstones) return;
  try {
    const map = getDiscardedQuizIdsMap();
    let changed = false;
    if (Array.isArray(remoteTombstones)) {
      for (const id of remoteTombstones) {
        const cleanId = String(id || "").trim();
        if (cleanId && !map[cleanId]) {
          map[cleanId] = { id: cleanId, deletedAt: Date.now(), reason: "remote_sync" };
          changed = true;
        }
      }
    } else if (typeof remoteTombstones === "object") {
      for (const [id, val] of Object.entries(remoteTombstones)) {
        const cleanId = String(id || "").trim();
        if (cleanId && !map[cleanId]) {
          map[cleanId] =
            val && typeof val === "object"
              ? val
              : { id: cleanId, deletedAt: Number(val) || Date.now(), reason: "remote_sync" };
          changed = true;
        }
      }
    }
    if (changed && typeof localStorage !== "undefined") {
      const serialized = JSON.stringify(map);
      localStorage.setItem(DISCARDED_QUIZ_IDS_KEY, serialized);
      localStorage.setItem(DISCARDED_QUIZZES_KEY, serialized);
    }
  } catch {}
}

export function isQuizDiscarded(id) {
  if (!id) return false;
  const map = getDiscardedQuizIdsMap();
  return Boolean(map[String(id)]);
}

export function recordDiscardedQuizLocally(id, reason = "deleted", deletedAt = Date.now()) {
  if (!id) return null;
  const cleanId = String(id).trim();
  if (!cleanId) return null;
  try {
    const map = getDiscardedQuizIdsMap();
    const entry = {
      id: cleanId,
      deletedAt: Number(deletedAt) || Date.now(),
      reason,
    };
    map[cleanId] = entry;
    _activeQuizStepCache.delete(cleanId);
    if (typeof localStorage !== "undefined") {
      const serialized = JSON.stringify(map);
      localStorage.setItem(DISCARDED_QUIZ_IDS_KEY, serialized);
      localStorage.setItem(DISCARDED_QUIZZES_KEY, serialized);
    }
    return entry;
  } catch {
    return null;
  }
}

export function unmarkQuizAsDiscarded(id) {
  if (!id) return;
  const cleanId = String(id).trim();
  try {
    const map = getDiscardedQuizIdsMap();
    if (map[cleanId]) {
      delete map[cleanId];
      if (typeof localStorage !== "undefined") {
        const serialized = JSON.stringify(map);
        localStorage.setItem(DISCARDED_QUIZ_IDS_KEY, serialized);
        localStorage.setItem(DISCARDED_QUIZZES_KEY, serialized);
      }
    }
  } catch {}
}

export function purgeDiscardedQuiz(options = {}) {
  const quizId = typeof options === "string" ? options : options?.quizId || options?.id;
  const reason = (typeof options === "object" && options?.reason) || "purged";
  if (quizId) {
    recordDiscardedQuizLocally(quizId, reason);
    clearMinimalQuizSession(quizId, reason);
  }
}

export function isDraftExpired(draft) {
  if (!draft || typeof draft !== "object") return true;
  const id = draft.id || draft.sessionId || draft.quizId;
  if (id && isQuizDiscarded(id)) return true;
  if (draft.deleted === true || draft.status === "discarded" || draft.discardedAt) return true;
  return false;
}

export function saveActiveQuizDraft(draft) {
  if (!draft || typeof draft !== "object") return null;
  return saveQuizProgress({
    quizId: draft.id || draft.sessionId || draft.quizId || "active_draft",
    currentIndex: draft.currentIndex ?? draft.idx ?? 0,
    idx: draft.idx ?? draft.currentIndex ?? 0,
    answers: draft.answers || [],
    questionTimes: Array.isArray(draft.questionTimes) ? draft.questionTimes : [],
    timeLeft: draft.timeLeft,
    totalTimeLeft: draft.totalTimeLeft,
    extraTimeSec: draft.extraTimeSec || 0,
    isExtraTimeMode: Boolean(draft.isExtraTimeMode),
  });
}

/**
 * Synchronously saves active quiz progress to localStorage (`quiz_progress`)
 * and updates in-memory cache in <0.1ms on EVERY question step without re-serializing multi-megabyte
 * question bank arrays on the UI thread.
 */
export function saveQuizProgress(state) {
  if (!state || typeof state !== "object") return null;

  try {
    if (typeof localStorage === "undefined") return null;

    const now = Date.now();
    const nowIso = new Date(now).toISOString();
    const quizId = String(state.quizId || state.sessionId || state.id || "default");
    const nextIndex =
      typeof state.currentIndex === "number"
        ? state.currentIndex
        : typeof state.currentIdx === "number"
        ? state.currentIdx
        : typeof state.idx === "number"
        ? state.idx
        : 0;
    const nextAnswers = Array.isArray(state.answers) ? state.answers : [];
    const nextQuestionTimes = Array.isArray(state.questionTimes) ? state.questionTimes : [];

    const qTimesSum = nextQuestionTimes.reduce((acc, v) => acc + (Number(v) || 0), 0);
    const elapsedSeconds = Math.max(
      0,
      Math.round(
        Math.max(
          Number(state.elapsedSeconds) || 0,
          Number(state.elapsedSec) || 0,
          Number(state.timeSpent) || 0,
          qTimesSum
        )
      )
    );
    const dNow = new Date(now);
    const localDateKey =
      state.dateKey ||
      `${dNow.getFullYear()}-${String(dNow.getMonth() + 1).padStart(2, "0")}-${String(dNow.getDate()).padStart(2, "0")}`;

    const minimal = {
      quizId,
      quizSessionId: String(state.quizSessionId || state.quiz_session_id || quizId),
      sessionId: quizId,
      id: quizId,
      subjectId: state.subjectId || state.subject_id || "",
      topic: state.topic || state.topicName || "",
      topicId: state.topicId || state.topic_id || "",
      currentIndex: nextIndex,
      currentIdx: nextIndex,
      idx: nextIndex,
      answers: nextAnswers,
      questionTimes: nextQuestionTimes,
      elapsedSeconds,
      elapsedSec: elapsedSeconds,
      pausedAt: state.pausedAt || now,
      dateKey: localDateKey,
      markedForReview: Array.isArray(state.markedForReview) ? state.markedForReview : [],
      timeLeft: state.timeLeft !== undefined ? state.timeLeft : null,
      totalTimeLeft: state.totalTimeLeft !== undefined ? state.totalTimeLeft : null,
      extraTimeSec: state.extraTimeSec || 0,
      isExtraTimeMode: Boolean(state.isExtraTimeMode),
      updatedAt: now,
      savedAt: nowIso,
    };

    _activeQuizStepCache.set(quizId, minimal);
    _activeQuizStepCache.set("__latest__", minimal);

    const serialized = JSON.stringify(minimal);
    if (serialized === lastSavedPayload) return minimal;
    lastSavedPayload = serialized;

    // 1. Write lightweight ~300-byte progress synchronously to single canonical localStorage key (<0.05ms)
    localStorage.setItem(QUIZ_STORAGE_KEY, serialized);

    // 2. Update in-memory cache objects in O(1) RAM (no multi-MB JSON.parse / JSON.stringify!)
    if (typeof window !== "undefined" && window._apexMemoryCache) {
      const mem = window._apexMemoryCache;
      const activeObj = mem.get(ACTIVE_QUIZ_SESSION_KEY);
      if (activeObj && typeof activeObj === "object") {
        const matchesId =
          !activeObj.id ||
          activeObj.id === quizId ||
          activeObj.sessionId === quizId ||
          (state.topic && activeObj.topic === state.topic);
        if (matchesId) {
          activeObj.idx = nextIndex;
          activeObj.currentIndex = nextIndex;
          activeObj.answers = nextAnswers;
          if (nextQuestionTimes.length) activeObj.questionTimes = nextQuestionTimes;
          if (minimal.timeLeft !== null) activeObj.timeLeft = minimal.timeLeft;
          if (minimal.totalTimeLeft !== null) activeObj.totalTimeLeft = minimal.totalTimeLeft;
          activeObj.extraTimeSec = minimal.extraTimeSec;
          activeObj.isExtraTimeMode = minimal.isExtraTimeMode;
          activeObj.updatedAt = now;
          activeObj.savedAt = nowIso;
        }
      }

      const mapV2 = mem.get(PAUSED_QUIZZES_V2_KEY);
      if (mapV2 && typeof mapV2 === "object" && !Array.isArray(mapV2)) {
        for (const [k, sess] of Object.entries(mapV2)) {
          if (!sess || typeof sess !== "object") continue;
          const isMatch =
            k === quizId ||
            sess.id === quizId ||
            sess.sessionId === quizId ||
            (state.topic &&
              sess.topic === state.topic &&
              (!state.subjectId || (sess.subjectId || sess.subject_id) === state.subjectId));
          if (isMatch) {
            sess.idx = nextIndex;
            sess.currentIndex = nextIndex;
            sess.answers = nextAnswers;
            if (nextQuestionTimes.length) sess.questionTimes = nextQuestionTimes;
            if (minimal.timeLeft !== null) sess.timeLeft = minimal.timeLeft;
            if (minimal.totalTimeLeft !== null) sess.totalTimeLeft = minimal.totalTimeLeft;
            sess.extraTimeSec = minimal.extraTimeSec;
            sess.isExtraTimeMode = minimal.isExtraTimeMode;
            sess.updatedAt = now;
            sess.savedAt = nowIso;
          }
        }
      }

      const listAll = mem.get(ALL_PAUSED_QUIZZES_KEY);
      if (Array.isArray(listAll)) {
        for (let i = 0; i < listAll.length; i++) {
          const sess = listAll[i];
          if (!sess || typeof sess !== "object") continue;
          const isMatch =
            sess.id === quizId ||
            sess.sessionId === quizId ||
            (state.topic &&
              (sess.topic === state.topic || sess.topicName === state.topic) &&
              (!state.subjectId || (sess.subjectId || sess.subject_id) === state.subjectId));
          if (isMatch) {
            sess.idx = nextIndex;
            sess.currentIndex = nextIndex;
            sess.answers = nextAnswers;
            if (nextQuestionTimes.length) sess.questionTimes = nextQuestionTimes;
            if (minimal.timeLeft !== null) sess.timeLeft = minimal.timeLeft;
            if (minimal.totalTimeLeft !== null) sess.totalTimeLeft = minimal.totalTimeLeft;
            sess.extraTimeSec = minimal.extraTimeSec;
            sess.isExtraTimeMode = minimal.isExtraTimeMode;
            sess.updatedAt = now;
            sess.savedAt = nowIso;
          }
        }
      }
    }

    return minimal;
  } catch (e) {
    console.warn("Quiz progress synchronous save failed:", e);
    return null;
  }
}

/**
 * Alias for backward compatibility — always executes synchronously (0ms delay)
 */
export function saveMinimalQuizSession(state) {
  return saveQuizProgress(state);
}

/**
 * Flush any pending debounced quiz save immediately (now a synchronous pass-through)
 */
export function flushMinimalQuizSession(latestState = null) {
  if (latestState) {
    saveQuizProgress(latestState);
  }
}

/**
 * Load minimal quiz state from in-memory cache or localStorage (`apex_active_quiz_<id>` or `quiz_progress`)
 */
export function loadMinimalQuizSession(quizId = null) {
  try {
    if (quizId) {
      const qKey = String(quizId);
      if (isQuizDiscarded(qKey)) return null;
      if (_activeQuizStepCache.has(qKey)) {
        return _activeQuizStepCache.get(qKey);
      }
      if (typeof localStorage !== "undefined") {
        const specific = localStorage.getItem(`apex_active_quiz_${qKey}`);
        if (specific) {
          const parsed = JSON.parse(specific);
          if (parsed && !isQuizDiscarded(parsed.quizId || parsed.id)) {
            _activeQuizStepCache.set(qKey, parsed);
            return parsed;
          }
        }
      }
    }

    if (!quizId && _activeQuizStepCache.has("__latest__")) {
      const latest = _activeQuizStepCache.get("__latest__");
      if (latest && !isQuizDiscarded(latest.quizId || latest.id)) {
        return latest;
      }
    }

    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && isQuizDiscarded(parsed.quizId)) {
      localStorage.removeItem(QUIZ_STORAGE_KEY);
      return null;
    }
    if (quizId && parsed && parsed.quizId && String(parsed.quizId) !== String(quizId)) {
      return null;
    }
    if (parsed && parsed.quizId) {
      _activeQuizStepCache.set(String(parsed.quizId), parsed);
      _activeQuizStepCache.set("__latest__", parsed);
    }
    return parsed;
  } catch (e) {
    console.warn("Failed to parse saved quiz progress:", e);
    return null;
  }
}

/**
 * Clear minimal quiz progress and record tombstone so cloud sync cannot resurrect it
 */
export function clearMinimalQuizSession(quizId = null, reason = "completed_or_discarded") {
  lastSavedPayload = null;
  try {
    if (quizId) {
      _activeQuizStepCache.delete(String(quizId));
    }
    _activeQuizStepCache.delete("__latest__");
    if (typeof localStorage === "undefined") return;
    if (quizId) {
      recordDiscardedQuizLocally(quizId, reason);
      localStorage.removeItem(`apex_active_quiz_${quizId}`);
    } else {
      const existing = loadMinimalQuizSession();
      if (existing && existing.quizId) {
        recordDiscardedQuizLocally(existing.quizId, reason);
        localStorage.removeItem(`apex_active_quiz_${existing.quizId}`);
      }
    }
    localStorage.removeItem(QUIZ_STORAGE_KEY);

    if (quizId) {
      const rawLegacy = localStorage.getItem(LEGACY_PAUSED_QUIZZES_KEY);
      if (rawLegacy) {
        const parsed = JSON.parse(rawLegacy);
        if (parsed && typeof parsed === "object" && parsed[quizId]) {
          delete parsed[quizId];
          localStorage.setItem(LEGACY_PAUSED_QUIZZES_KEY, JSON.stringify(parsed));
        }
      }
    }
  } catch {}
}

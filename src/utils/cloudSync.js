import {
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db, auth, onAuthStateChanged } from "../firebase.js";
import { safeFirestoreWrite, safeFirestoreRead, isQuotaExhausted } from "./firestoreQuotaGuard.js";

import {
  isQuizDiscarded,
  getDeletedIdsMap,
  mergeRemoteTombstones,
} from "./quizStorage.js";
import {
  idbStore,
  flushPendingLocalStorageMirrors,
  scheduleLocalStorageMirror,
  notifyStorageChange,
  setIsSyncing,
  setBatchImmediate,
  flushAllSync,
} from "../lib/StorageManager.js";
import {
  filterProgressOnly,
  computeStudyDataRichnessScore,
} from "../lib/progressFilter.js";

const LEGACY_STUDY_DATA_DOC_ID = "studyData";

// Local storage keys tracked by the SSC CGL app
export const SYNC_KEYS = {
  SESSIONS: "ssc_sessions",
  TASKS: "ssc_tasks",
  GOALS: "ssc_goals_v1",
  STREAK_LOG: "ssc_streak_log",
  MISTAKES: "ssc_mistakes",
  SYLLABUS: "ssc_syllabus",
  CPO_SYLLABUS: "ssc_cpo_topic_completion",
  SELECTED_EXAM: "ssc_selected_exam",
  QUIZ_DEFAULT_TO_EXAM: "ssc_quiz_default_to_exam",
  TOPIC_NOTES: "ssc_topic_notes",
  FULL_MOCKS: "ssc_full_mock_v2",
  HISTORY: "ssc_study_history",
  SUBJECT_ACCURACY: "ssc_subject_accuracy",
  BOOKMARKS: "ssc_bookmarked_questions",
  MOCK_SCORES: "ssc_mocks",
  QUIZ_SCORES: "ssc_quiz_scores",
  DAILY_LOGS: "ssc_daily_logs",
  USER_STATS: "ssc_study_stats",
  QUESTION_OVERRIDES: "ssc_question_overrides",
  CUSTOM_QUESTION_OVERRIDES: "custom_question_overrides",
  PAUSED_QUIZZES_V2: "ssc_paused_quizzes_v2",
  ALL_PAUSED_QUIZZES: "ssc_all_paused_quizzes",
  PAUSED_BY_SUBJECT: "ssc_paused_quizzes_by_subject",
  ACTIVE_QUIZ: "ssc_active_quiz_v2",
  QUIZ_DRAFTS: "ssc_quiz_drafts",
  ALL_QUIZ_DRAFTS: "ssc_all_quiz_drafts",
  CACHED_USER: "ssc_cached_user",
  USER_NAME: "ssc_user_name",
  PROFILE_PHOTO: "ssc_profile_photo",
  IS_CUSTOM_NAME: "ssc_is_custom_name",
  LAST_SYNC: "ssc_last_cloud_sync_timestamp",
  LAST_UPDATED_AT: "lastUpdatedAt",
  APEX_LAST_UPDATED: "apex_surge_last_updated",
  DELETED_IDS: "ssc_deleted_ids",
  DISCARDED_QUIZZES: "ssc_discarded_quizzes",
  MASTERED_FORMULAS: "ssc_mastered_formulas",
  MASTERED_VOCAB: "ssc_mastered_vocab",
  GOAL_TEMPLATE: "ssc_goals_v1_template",
  GOAL_TEMPLATE_VERSIONS: "ssc_goals_v1_template_versions",
  GOAL_OVERRIDES: "ssc_goal_overrides",
  GOAL_DAILY_NOTES: "ssc_goal_daily_notes_v1",
  CUSTOM_GOALS: "ssc_custom_goals_v1",
  THREE_HR_DAYS: "ssc_3hr_focus_days",
  MOCK_FOLDERS: "ssc_mock_folders_v1",
  USED_QUESTIONS: "ssc_used_questions",
  CALC_STATS: "ssc_calc_stats_v1",
  CALC_SESSIONS: "ssc_calc_sessions_v1",
  CALC_MISTAKES: "ssc_calc_mistakes_v1",
  CALC_HISTORY: "ssc_calc_history_v1",
  CALC_PRESETS: "ssc_calc_custom_presets_v1",
  SPEEDMATH_HISTORY: "ssc_speedmath_history_v1",
  LAST_ACTIVITY: "ssc_last_activity_v1",
};

/**
 * Valid even-segment Firestore document references for Testbook-style multi-device storage:
 * - doc(db, 'users', uid) -> profile, streak, XP, fcmTokens, updatedAt
 * - doc(db, 'users', uid, 'studyData', 'progress') -> bookmarks, errorLogs, mastered formulas/vocab, daily goals, study schedule slots
 * - doc(db, 'users', uid, 'studyData', 'activeDrafts') -> paused/in-progress mock tests & topic quizzes (currentQuestionIndex, remainingTimeMs, selectedAnswers, questionPaletteStates, updatedAt)
 * - doc(db, 'users', uid, 'studyData', 'attempts') -> completed mock test scorecards and shiftwise analytics
 */
export function getUserCloudDocRefs(uid) {
  return {
    userRef: doc(db, "users", uid),
    progressRef: doc(db, "users", uid, "studyData", "progress"),
    activeDraftsRef: doc(db, "users", uid, "studyData", "activeDrafts"),
    attemptsRef: doc(db, "users", uid, "studyData", "attempts"),
    legacyRef: doc(db, "users", uid, "studyData", LEGACY_STUDY_DATA_DOC_ID),
  };
}

/**
 * Helper to extract numeric timestamp from any study item
 */
function getItemUpdatedAt(item) {
  if (!item || typeof item !== "object") return 0;
  return (
    Number(item.updatedAt) ||
    Number(item.timestamp) ||
    Number(item.bookmarkedAt) ||
    (item.updated_at ? new Date(item.updated_at).getTime() : 0) ||
    (item.started_at ? new Date(item.started_at).getTime() : 0) ||
    (item.created_at ? new Date(item.created_at).getTime() : 0) ||
    0
  );
}

function isItemTombstoned(item, resolvedKey = null) {
  if (!item) return true;
  if (typeof item === "object") {
    if (item.deleted === true || item.status === "discarded" || item.discardedAt) return true;
    if (item.id && isQuizDiscarded(item.id)) return true;
    if (item.sessionId && isQuizDiscarded(item.sessionId)) return true;
    if (item.quizId && isQuizDiscarded(item.quizId)) return true;
    if (item.questionId && isQuizDiscarded(item.questionId)) return true;
  }
  if (resolvedKey && isQuizDiscarded(resolvedKey)) return true;
  return false;
}

/**
 * Authoritative & Tombstone-safe array merge by unique `id` (or fallback key):
 * - Always strips any item present in the persistent `deletedIds` / `ssc_discarded_quizzes` set.
 * - When `isLocalAuthoritative` is true (`localData.lastUpdatedAt >= remoteData.lastUpdatedAt`),
 *   local state is the single source of truth—never resurrect items from `remoteArr` that were deleted locally!
 */
export function mergeByIdWithUpdatedAt(localArr = [], remoteArr = [], fallbackKeyFn = null, options = {}) {
  const { isLocalAuthoritative = false } = options;
  const safeLocal = Array.isArray(localArr) ? localArr : [];
  const safeRemote = Array.isArray(remoteArr) ? remoteArr : [];
  const itemMap = new Map();

  const resolveKey = (item) => {
    if (item === null || item === undefined) return null;
    if (typeof item !== "object") return String(item);
    if (item.id !== undefined && item.id !== null && item.id !== "") return String(item.id);
    if (item.sessionId !== undefined && item.sessionId !== null && item.sessionId !== "") return String(item.sessionId);
    if (item.questionId !== undefined && item.questionId !== null && item.questionId !== "") return String(item.questionId);
    if (item.quizId !== undefined && item.quizId !== null && item.quizId !== "") return String(item.quizId);
    if (fallbackKeyFn) {
      const k = fallbackKeyFn(item);
      if (k) return String(k);
    }
    return JSON.stringify(item);
  };

  // Always union-merge non-tombstoned items from both remote and local;
  // deleted items are already excluded by `isItemTombstoned(item, key)`.
  for (const rItem of safeRemote) {
    const key = resolveKey(rItem);
    if (!key || isItemTombstoned(rItem, key)) continue;
    itemMap.set(key, rItem);
  }

  for (const lItem of safeLocal) {
    const key = resolveKey(lItem);
    if (!key || isItemTombstoned(lItem, key)) continue;
    if (!itemMap.has(key)) {
      itemMap.set(key, lItem);
    } else {
      const existing = itemMap.get(key);
      const rTime = getItemUpdatedAt(existing);
      const lTime = getItemUpdatedAt(lItem);
      if (isLocalAuthoritative || lTime >= rTime) {
        itemMap.set(
          key,
          typeof existing === "object" && typeof lItem === "object"
            ? { ...existing, ...lItem, updatedAt: Math.max(lTime, rTime) || Date.now() }
            : lItem
        );
      } else {
        itemMap.set(
          key,
          typeof existing === "object" && typeof lItem === "object"
            ? { ...lItem, ...existing, updatedAt: Math.max(lTime, rTime) || Date.now() }
            : existing
        );
      }
    }
  }

  return Array.from(itemMap.values());
}

/**
 * Normalize a draft / paused quiz object to include canonical Testbook fields:
 * `currentQuestionIndex`, `remainingTimeMs`, `selectedAnswers`, `questionPaletteStates`, `updatedAt`.
 */
export function normalizeActiveDraft(draft, fallbackId = "") {
  if (!draft || typeof draft !== "object") return null;
  const id = String(draft.id || draft.sessionId || draft.quizId || draft.topic || fallbackId || `draft_${Date.now()}`);
  let currentQuestionIndex = Number(
    draft.currentIndex ?? draft.idx ?? draft.currentQuestionIndex ?? draft.qIdx ?? draft.currentQ ?? 0
  );
  if (isNaN(currentQuestionIndex) || currentQuestionIndex < 0) currentQuestionIndex = 0;

  const remainingTimeMs = Number(
    draft.remainingTimeMs ??
      (draft.remainingSeconds !== undefined ? Number(draft.remainingSeconds) * 1000 : 0) ??
      (draft.timeLeft !== undefined ? Number(draft.timeLeft) * 1000 : 0)
  );
  let selectedAnswers =
    draft.answers ?? draft.selectedAnswers ?? draft.userAnswers ?? [];
  const questionPaletteStates =
    draft.questionPaletteStates ?? draft.paletteStates ?? draft.markedForReview ?? {};

  let updatedAt = 0;
  if (typeof draft.updatedAt === "number" && !isNaN(draft.updatedAt)) {
    updatedAt = draft.updatedAt;
  } else if (typeof draft.updatedAt === "string" && draft.updatedAt) {
    updatedAt = Number(draft.updatedAt) || Date.parse(draft.updatedAt) || 0;
  } else if (draft.savedAt) {
    updatedAt = Date.parse(draft.savedAt) || 0;
  } else if (typeof draft.timestamp === "number") {
    updatedAt = draft.timestamp;
  } else if (typeof draft.timestamp === "string" && draft.timestamp) {
    updatedAt = Number(draft.timestamp) || Date.parse(draft.timestamp) || 0;
  }

  // Check if local synchronous step key (`apex_active_quiz_<id>`) has a newer question index
  if (typeof localStorage !== "undefined") {
    try {
      const rawStep = localStorage.getItem(`apex_active_quiz_${id}`);
      if (rawStep) {
        const stepObj = JSON.parse(rawStep);
        const stepTs = Number(stepObj?.updatedAt) || 0;
        if (stepObj && stepTs >= updatedAt) {
          const stepIdx =
            typeof stepObj.currentIndex === "number"
              ? stepObj.currentIndex
              : typeof stepObj.idx === "number"
              ? stepObj.idx
              : currentQuestionIndex;
          currentQuestionIndex = stepIdx;
          if (Array.isArray(stepObj.answers) && stepObj.answers.length > 0) {
            selectedAnswers = stepObj.answers;
          }
          updatedAt = stepTs;
        }
      }
    } catch {}
  }

  return {
    ...draft,
    id,
    sessionId: draft.sessionId || id,
    idx: currentQuestionIndex,
    currentIndex: currentQuestionIndex,
    currentQuestionIndex,
    remainingTimeMs,
    answers: Array.isArray(selectedAnswers) ? selectedAnswers : draft.answers || [],
    selectedAnswers,
    questionPaletteStates,
    updatedAt,
  };
}

export function getLocalAuthoritativeTimestamp(state = null) {
  let ts = 0;
  if (state && typeof state === "object") {
    ts = Math.max(
      ts,
      Number(state.lastUpdatedAt || 0),
      Number(state.apex_surge_last_updated || 0),
      Number(state.deviceTimestamp || 0)
    );
  }
  if (typeof window !== "undefined" && window._apexMemoryCache && window._apexMemoryCache.get) {
    ts = Math.max(
      ts,
      Number(window._apexMemoryCache.get("lastUpdatedAt") || 0),
      Number(window._apexMemoryCache.get("apex_surge_last_updated") || 0)
    );
  }
  if (typeof localStorage !== "undefined") {
    try {
      ts = Math.max(
        ts,
        Number(localStorage.getItem("lastUpdatedAt") || 0),
        Number(localStorage.getItem("apex_surge_last_updated") || 0)
      );
    } catch {}
  }
  return ts;
}

/**
 * Retrieve local data for all tracked study keys
 */
export function getLocalStudyState() {
  const localState = {};
  if (typeof window === "undefined") {
    return localState;
  }

  Object.values(SYNC_KEYS).forEach((key) => {
    try {
      let val = null;
      if (typeof window !== "undefined" && window._apexMemoryCache && window._apexMemoryCache.has(key)) {
        val = window._apexMemoryCache.get(key);
      }
      if ((val === null || val === undefined) && typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(key);
        if (raw !== null) {
          try {
            val = JSON.parse(raw);
          } catch {
            val = raw;
          }
        }
      }
      if (val !== null && val !== undefined) {
        localState[key] = val;
      }
    } catch {
      if (typeof localStorage !== "undefined") {
        localState[key] = localStorage.getItem(key);
      }
    }
  });

  const lastUpdatedAt = getLocalAuthoritativeTimestamp(localState);
  if (lastUpdatedAt > 0) {
    localState.lastUpdatedAt = lastUpdatedAt;
    localState.apex_surge_last_updated = String(lastUpdatedAt);
  }
  const tombstoneMap = getDeletedIdsMap();
  localState[SYNC_KEYS.DISCARDED_QUIZZES] = tombstoneMap;
  localState[SYNC_KEYS.DELETED_IDS] = Object.keys(tombstoneMap);

  return localState;
}

/**
 * Persist merged state back to local storage, memoryCache, and IndexedDB, and dispatch notification events.
 * Strictly strips any item present in `ssc_deleted_ids` or `ssc_discarded_quizzes` before writing.
 */
export function setLocalStudyState(state) {
  if (typeof window === "undefined" || !state) {
    return;
  }

  setIsSyncing(true);
  try {
    if (state.deletedIds) {
      mergeRemoteTombstones(state.deletedIds);
    }
    if (state[SYNC_KEYS.DISCARDED_QUIZZES]) {
      mergeRemoteTombstones(state[SYNC_KEYS.DISCARDED_QUIZZES]);
    }
    if (state[SYNC_KEYS.DELETED_IDS]) {
      mergeRemoteTombstones(state[SYNC_KEYS.DELETED_IDS]);
    }

    const arrayKeysToFilter = new Set([
      SYNC_KEYS.QUIZ_DRAFTS,
      SYNC_KEYS.ALL_QUIZ_DRAFTS,
      SYNC_KEYS.ALL_PAUSED_QUIZZES,
      SYNC_KEYS.TASKS,
      SYNC_KEYS.MISTAKES,
      SYNC_KEYS.SESSIONS,
      SYNC_KEYS.MOCK_SCORES,
      SYNC_KEYS.FULL_MOCKS,
      SYNC_KEYS.BOOKMARKS,
    ]);

    const cleanRecords = {};
    Object.entries(state).forEach(([key, rawValue]) => {
      if (rawValue !== undefined) {
        try {
          let value = rawValue;
          if (value !== null && arrayKeysToFilter.has(key) && Array.isArray(value)) {
            value = value.filter((item) => item && !isItemTombstoned(item, item.id || item.sessionId || item.quizId || item.questionId));
          } else if (
            value !== null &&
            (key === SYNC_KEYS.PAUSED_QUIZZES_V2 || key === SYNC_KEYS.PAUSED_BY_SUBJECT) &&
            typeof value === "object" &&
            !Array.isArray(value)
          ) {
            const cleanMap = {};
            Object.entries(value).forEach(([k, v]) => {
              if (v && !isItemTombstoned(v, k)) {
                cleanMap[k] = v;
              }
            });
            value = cleanMap;
          }

          if (value === null) {
            if (typeof localStorage !== "undefined") localStorage.removeItem(key);
            if (window._apexMemoryCache) window._apexMemoryCache.delete(key);
            if (idbStore) idbStore.removeItem(key).catch(() => {});
            return;
          }
          cleanRecords[key] = value;
        } catch (e) {
          console.warn(`[CloudSync] Error preparing ${key} for storage:`, e);
        }
      }
    });

    cleanRecords[SYNC_KEYS.LAST_SYNC] = String(Date.now());
    setBatchImmediate(cleanRecords);
    flushAllSync();
  } finally {
    setIsSyncing(false);
  }
}

/**
 * Partition flat state into the 4 structured Firestore document payloads
 */
function buildStructuredCloudPayloads(state = {}, user = null) {
  const now = Number(state.lastUpdatedAt || state.apex_surge_last_updated || Date.now());
  const tombstoneMap = getDeletedIdsMap();
  const deletedIdsList = Object.keys(tombstoneMap);

  const stats = typeof state[SYNC_KEYS.USER_STATS] === "object" && state[SYNC_KEYS.USER_STATS] !== null
    ? state[SYNC_KEYS.USER_STATS]
    : {};

  // Build normalized activeDrafts array (strictly filtering out tombstoned drafts)
  const rawDrafts = Array.isArray(state[SYNC_KEYS.ALL_QUIZ_DRAFTS])
    ? state[SYNC_KEYS.ALL_QUIZ_DRAFTS]
    : Array.isArray(state[SYNC_KEYS.QUIZ_DRAFTS])
      ? state[SYNC_KEYS.QUIZ_DRAFTS]
      : [];
  const normalizedDraftList = rawDrafts
    .filter((d) => d && !isItemTombstoned(d, d.id))
    .map((d, i) => normalizeActiveDraft(d, `draft_${i}`))
    .filter(Boolean);

  const pausedV2 =
    typeof state[SYNC_KEYS.PAUSED_QUIZZES_V2] === "object" && state[SYNC_KEYS.PAUSED_QUIZZES_V2] !== null
      ? state[SYNC_KEYS.PAUSED_QUIZZES_V2]
      : {};
  const normalizedPausedV2 = {};
  Object.entries(pausedV2).forEach(([k, v]) => {
    if (v && typeof v === "object" && !isItemTombstoned(v, k)) {
      normalizedPausedV2[k] = normalizeActiveDraft(v, k);
    }
  });

  const allPausedArr = Array.isArray(state[SYNC_KEYS.ALL_PAUSED_QUIZZES])
    ? state[SYNC_KEYS.ALL_PAUSED_QUIZZES].filter((s) => s && !isItemTombstoned(s, s.id || s.sessionId))
    : Object.values(normalizedPausedV2);

  const rawActiveQuiz = state[SYNC_KEYS.ACTIVE_QUIZ];
  const activeQuizNorm =
    rawActiveQuiz && !isItemTombstoned(rawActiveQuiz, rawActiveQuiz.id || rawActiveQuiz.sessionId)
      ? normalizeActiveDraft(rawActiveQuiz, "active_quiz")
      : null;

  const cleanBookmarks = Array.isArray(state[SYNC_KEYS.BOOKMARKS])
    ? state[SYNC_KEYS.BOOKMARKS].filter((b) => b && !isItemTombstoned(b, b.id || b.questionId))
    : [];
  const cleanMistakes = Array.isArray(state[SYNC_KEYS.MISTAKES])
    ? state[SYNC_KEYS.MISTAKES].filter((m) => m && !isItemTombstoned(m, m.id))
    : [];
  const cleanSessions = Array.isArray(state[SYNC_KEYS.SESSIONS])
    ? state[SYNC_KEYS.SESSIONS].filter((s) => s && !isItemTombstoned(s, s.id))
    : [];
  const cleanTasks = Array.isArray(state[SYNC_KEYS.TASKS])
    ? state[SYNC_KEYS.TASKS].filter((t) => t && !isItemTombstoned(t, t.id))
    : [];
  const cleanMocks = Array.isArray(state[SYNC_KEYS.MOCK_SCORES])
    ? state[SYNC_KEYS.MOCK_SCORES].filter((m) => m && !isItemTombstoned(m, m.id))
    : [];
  const cleanFullMocks = Array.isArray(state[SYNC_KEYS.FULL_MOCKS])
    ? state[SYNC_KEYS.FULL_MOCKS].filter((m) => m && !isItemTombstoned(m, m.id))
    : [];

  const userDocPayload = {
    uid: user?.uid || "",
    email: user?.email || "",
    displayName: state[SYNC_KEYS.USER_NAME] || user?.displayName || "Aspirant",
    photoURL: state[SYNC_KEYS.PROFILE_PHOTO] || user?.photoURL || "",
    [SYNC_KEYS.USER_NAME]: state[SYNC_KEYS.USER_NAME] || user?.displayName || "Aspirant",
    [SYNC_KEYS.PROFILE_PHOTO]: state[SYNC_KEYS.PROFILE_PHOTO] || user?.photoURL || "",
    [SYNC_KEYS.IS_CUSTOM_NAME]: Boolean(state[SYNC_KEYS.IS_CUSTOM_NAME]),
    [SYNC_KEYS.SELECTED_EXAM]: state[SYNC_KEYS.SELECTED_EXAM] || "SSC CGL",
    [SYNC_KEYS.QUIZ_DEFAULT_TO_EXAM]: state[SYNC_KEYS.QUIZ_DEFAULT_TO_EXAM] ?? true,
    [SYNC_KEYS.USER_STATS]: stats,
    [SYNC_KEYS.STREAK_LOG]: Array.isArray(state[SYNC_KEYS.STREAK_LOG]) ? state[SYNC_KEYS.STREAK_LOG] : [],
    streak: Number(stats.streak || stats.currentStreak || 0),
    xp: Number(stats.xp || stats.totalXp || 0),
    fcmTokens: Array.isArray(state.fcmTokens) ? state.fcmTokens : [],
    deletedIds: deletedIdsList,
    [SYNC_KEYS.DELETED_IDS]: deletedIdsList,
    [SYNC_KEYS.DISCARDED_QUIZZES]: tombstoneMap,
    lastUpdatedAt: now,
    apex_surge_last_updated: String(now),
    deviceTimestamp: now,
    updatedAt: serverTimestamp(),
  };

  const progressDocPayload = {
    userId: user?.uid || "",
    bookmarks: cleanBookmarks,
    errorLogs: cleanMistakes,
    focusSessions: cleanSessions,
    studyScheduleSlots: cleanTasks,
    dailyGoals: state[SYNC_KEYS.GOALS] || {},
    masteredFormulas: Array.isArray(state[SYNC_KEYS.MASTERED_FORMULAS]) ? state[SYNC_KEYS.MASTERED_FORMULAS] : [],
    masteredVocab: Array.isArray(state[SYNC_KEYS.MASTERED_VOCAB]) ? state[SYNC_KEYS.MASTERED_VOCAB] : [],
    [SYNC_KEYS.BOOKMARKS]: cleanBookmarks,
    [SYNC_KEYS.MISTAKES]: cleanMistakes,
    [SYNC_KEYS.SESSIONS]: cleanSessions,
    [SYNC_KEYS.TASKS]: cleanTasks,
    [SYNC_KEYS.GOALS]: state[SYNC_KEYS.GOALS] || {},
    [SYNC_KEYS.GOAL_TEMPLATE]: state[SYNC_KEYS.GOAL_TEMPLATE] || null,
    [SYNC_KEYS.GOAL_TEMPLATE_VERSIONS]: Array.isArray(state[SYNC_KEYS.GOAL_TEMPLATE_VERSIONS])
      ? state[SYNC_KEYS.GOAL_TEMPLATE_VERSIONS]
      : [],
    [SYNC_KEYS.GOAL_OVERRIDES]: state[SYNC_KEYS.GOAL_OVERRIDES] || {},
    [SYNC_KEYS.GOAL_DAILY_NOTES]: state[SYNC_KEYS.GOAL_DAILY_NOTES] || {},
    [SYNC_KEYS.CUSTOM_GOALS]: state[SYNC_KEYS.CUSTOM_GOALS] || {},
    [SYNC_KEYS.SYLLABUS]: state[SYNC_KEYS.SYLLABUS] || {},
    [SYNC_KEYS.CPO_SYLLABUS]: state[SYNC_KEYS.CPO_SYLLABUS] || {},
    [SYNC_KEYS.TOPIC_NOTES]: state[SYNC_KEYS.TOPIC_NOTES] || {},
    [SYNC_KEYS.DAILY_LOGS]: Array.isArray(state[SYNC_KEYS.DAILY_LOGS]) ? state[SYNC_KEYS.DAILY_LOGS] : [],
    [SYNC_KEYS.HISTORY]: state[SYNC_KEYS.HISTORY] || {},
    [SYNC_KEYS.QUESTION_OVERRIDES]: state[SYNC_KEYS.QUESTION_OVERRIDES] || {},
    [SYNC_KEYS.CUSTOM_QUESTION_OVERRIDES]: state[SYNC_KEYS.CUSTOM_QUESTION_OVERRIDES] || {},
    deletedIds: deletedIdsList,
    [SYNC_KEYS.DELETED_IDS]: deletedIdsList,
    [SYNC_KEYS.DISCARDED_QUIZZES]: tombstoneMap,
    lastUpdatedAt: now,
    apex_surge_last_updated: String(now),
    deviceTimestamp: now,
    updatedAt: serverTimestamp(),
  };

  const activeDraftsDocPayload = {
    userId: user?.uid || "",
    activeDrafts: normalizedDraftList,
    [SYNC_KEYS.QUIZ_DRAFTS]: normalizedDraftList,
    [SYNC_KEYS.ALL_QUIZ_DRAFTS]: normalizedDraftList,
    [SYNC_KEYS.PAUSED_QUIZZES_V2]: normalizedPausedV2,
    [SYNC_KEYS.ALL_PAUSED_QUIZZES]: allPausedArr,
    [SYNC_KEYS.PAUSED_BY_SUBJECT]: state[SYNC_KEYS.PAUSED_BY_SUBJECT] || {},
    [SYNC_KEYS.ACTIVE_QUIZ]: activeQuizNorm,
    currentQuestionIndex: activeQuizNorm?.currentQuestionIndex ?? 0,
    remainingTimeMs: activeQuizNorm?.remainingTimeMs ?? 0,
    selectedAnswers: activeQuizNorm?.selectedAnswers ?? {},
    questionPaletteStates: activeQuizNorm?.questionPaletteStates ?? {},
    deletedIds: deletedIdsList,
    [SYNC_KEYS.DELETED_IDS]: deletedIdsList,
    [SYNC_KEYS.DISCARDED_QUIZZES]: tombstoneMap,
    lastUpdatedAt: now,
    apex_surge_last_updated: String(now),
    deviceTimestamp: now,
    updatedAt: serverTimestamp(),
  };

  const attemptsDocPayload = {
    userId: user?.uid || "",
    attempts: cleanMocks,
    [SYNC_KEYS.MOCK_SCORES]: cleanMocks,
    [SYNC_KEYS.FULL_MOCKS]: cleanFullMocks,
    [SYNC_KEYS.QUIZ_SCORES]: state[SYNC_KEYS.QUIZ_SCORES] || {},
    [SYNC_KEYS.SUBJECT_ACCURACY]: state[SYNC_KEYS.SUBJECT_ACCURACY] || {},
    deletedIds: deletedIdsList,
    [SYNC_KEYS.DELETED_IDS]: deletedIdsList,
    [SYNC_KEYS.DISCARDED_QUIZZES]: tombstoneMap,
    lastUpdatedAt: now,
    apex_surge_last_updated: String(now),
    deviceTimestamp: now,
    updatedAt: serverTimestamp(),
  };

  return {
    userDocPayload,
    progressDocPayload,
    activeDraftsDocPayload,
    attemptsDocPayload,
  };
}

/**
 * Reconstruct a unified remote study state object from the 4 structured cloud documents
 * (plus legacy `studyData/studyData` if present so zero user data is ever lost).
 */
function combineRemoteDocSnapshots({
  userDoc = {},
  progressDoc = {},
  activeDraftsDoc = {},
  attemptsDoc = {},
  legacyDoc = {},
}) {
  const combined = {
    ...legacyDoc,
    ...userDoc,
    ...progressDoc,
    ...activeDraftsDoc,
    ...attemptsDoc,
  };

  // Compute the maximum remote timestamp across all 4 documents
  const maxRemoteTs = Math.max(
    Number(userDoc.lastUpdatedAt || userDoc.deviceTimestamp || 0),
    Number(progressDoc.lastUpdatedAt || progressDoc.deviceTimestamp || 0),
    Number(activeDraftsDoc.lastUpdatedAt || activeDraftsDoc.deviceTimestamp || 0),
    Number(attemptsDoc.lastUpdatedAt || attemptsDoc.deviceTimestamp || 0),
    Number(legacyDoc.lastUpdatedAt || legacyDoc.deviceTimestamp || 0)
  );
  if (maxRemoteTs > 0) {
    combined.lastUpdatedAt = maxRemoteTs;
    combined.deviceTimestamp = maxRemoteTs;
  }

  // Merge remote tombstones across all docs
  const allDeletedIds = new Set([
    ...(Array.isArray(userDoc.deletedIds) ? userDoc.deletedIds : []),
    ...(Array.isArray(progressDoc.deletedIds) ? progressDoc.deletedIds : []),
    ...(Array.isArray(activeDraftsDoc.deletedIds) ? activeDraftsDoc.deletedIds : []),
    ...(Array.isArray(attemptsDoc.deletedIds) ? attemptsDoc.deletedIds : []),
    ...(Array.isArray(combined[SYNC_KEYS.DELETED_IDS]) ? combined[SYNC_KEYS.DELETED_IDS] : []),
  ]);
  combined.deletedIds = Array.from(allDeletedIds);
  combined[SYNC_KEYS.DELETED_IDS] = Array.from(allDeletedIds);

  if (Array.isArray(progressDoc.bookmarks) && !Array.isArray(combined[SYNC_KEYS.BOOKMARKS])) {
    combined[SYNC_KEYS.BOOKMARKS] = progressDoc.bookmarks;
  }
  if (Array.isArray(progressDoc.errorLogs) && !Array.isArray(combined[SYNC_KEYS.MISTAKES])) {
    combined[SYNC_KEYS.MISTAKES] = progressDoc.errorLogs;
  }
  if (Array.isArray(progressDoc.focusSessions) && !Array.isArray(combined[SYNC_KEYS.SESSIONS])) {
    combined[SYNC_KEYS.SESSIONS] = progressDoc.focusSessions;
  }
  if (Array.isArray(progressDoc.studyScheduleSlots) && !Array.isArray(combined[SYNC_KEYS.TASKS])) {
    combined[SYNC_KEYS.TASKS] = progressDoc.studyScheduleSlots;
  }
  if (progressDoc.dailyGoals && !combined[SYNC_KEYS.GOALS]) {
    combined[SYNC_KEYS.GOALS] = progressDoc.dailyGoals;
  }
  if (Array.isArray(activeDraftsDoc.activeDrafts) && !Array.isArray(combined[SYNC_KEYS.QUIZ_DRAFTS])) {
    combined[SYNC_KEYS.QUIZ_DRAFTS] = activeDraftsDoc.activeDrafts;
    combined[SYNC_KEYS.ALL_QUIZ_DRAFTS] = activeDraftsDoc.activeDrafts;
  }
  if (Array.isArray(attemptsDoc.attempts) && !Array.isArray(combined[SYNC_KEYS.MOCK_SCORES])) {
    combined[SYNC_KEYS.MOCK_SCORES] = attemptsDoc.attempts;
  }

  return combined;
}

/**
 * Strict Timestamp Authoritative Sync (`lastUpdatedAt`) + Tombstone Support:
 * - Compares `localLastUpdatedAt` vs `remoteLastUpdatedAt`.
 * - If `localLastUpdatedAt >= remoteLastUpdatedAt` (and `localLastUpdatedAt > 0`), local state is authoritative
 *   and overwrites stale cloud arrays without resurrecting deleted items.
 * - Always strips any item whose ID is in `deletedIds` / `ssc_discarded_quizzes`.
 */
export function mergeStudyData(rawLocalData = {}, rawRemoteData = {}) {
  const localData = filterProgressOnly(rawLocalData || {});
  const remoteData = filterProgressOnly(rawRemoteData || {});

  // 0. Merge any incoming tombstones first so deleted items are never resurrected
  if (remoteData.deletedIds) mergeRemoteTombstones(remoteData.deletedIds);
  if (remoteData[SYNC_KEYS.DELETED_IDS]) mergeRemoteTombstones(remoteData[SYNC_KEYS.DELETED_IDS]);
  if (remoteData[SYNC_KEYS.DISCARDED_QUIZZES]) mergeRemoteTombstones(remoteData[SYNC_KEYS.DISCARDED_QUIZZES]);
  if (localData.deletedIds) mergeRemoteTombstones(localData.deletedIds);
  if (localData[SYNC_KEYS.DELETED_IDS]) mergeRemoteTombstones(localData[SYNC_KEYS.DELETED_IDS]);
  if (localData[SYNC_KEYS.DISCARDED_QUIZZES]) mergeRemoteTombstones(localData[SYNC_KEYS.DISCARDED_QUIZZES]);

  const localTs = getLocalAuthoritativeTimestamp(localData);
  const remoteTs = Math.max(
    Number(remoteData.lastUpdatedAt || 0),
    Number(remoteData.apex_surge_last_updated || 0),
    Number(remoteData.deviceTimestamp || 0)
  );

  const localRichness = computeStudyDataRichnessScore(localData);
  const remoteRichness = computeStudyDataRichnessScore(remoteData);

  // Never allow a sparse/fresh local state (e.g. 0 syllabus topics / 1 mock) to claim authority over a richer cloud state
  const isLocalRichEnough =
    localRichness.score >= remoteRichness.score &&
    localRichness.syllabusCount >= remoteRichness.syllabusCount;

  const hasLocalState = localRichness.score > 0;
  const isLocalAuthoritative = hasLocalState && isLocalRichEnough && localTs > 0 && localTs >= remoteTs;

  const merged = isLocalAuthoritative ? { ...remoteData, ...localData } : { ...remoteData };

  // Copy local keys without letting empty local containers overwrite populated remote containers
  Object.entries(localData).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    if (Array.isArray(v) && v.length === 0 && Array.isArray(remoteData[k]) && remoteData[k].length > 0) return;
    if (typeof v === "object" && !Array.isArray(v) && Object.keys(v).length === 0 && remoteData[k] && typeof remoteData[k] === "object" && Object.keys(remoteData[k]).length > 0) return;
    if (k === "ssc_user_name" && String(v).trim().toLowerCase() === "aspirant" && remoteData[k] && String(remoteData[k]).trim().toLowerCase() !== "aspirant") return;
    merged[k] = v;
  });

  // 0. Merge Syllabus Progress (per-topic covered, revised, mocked, text notes, and image notes) for both CGL and CPO
  for (const sylKey of [SYNC_KEYS.SYLLABUS, SYNC_KEYS.CPO_SYLLABUS]) {
    const localSyllabus = (localData[sylKey] && typeof localData[sylKey] === "object" && !Array.isArray(localData[sylKey]))
      ? localData[sylKey]
      : {};
    const remoteSyllabus = (remoteData[sylKey] && typeof remoteData[sylKey] === "object" && !Array.isArray(remoteData[sylKey]))
      ? remoteData[sylKey]
      : {};
    const allTopicIds = new Set([...Object.keys(remoteSyllabus), ...Object.keys(localSyllabus)]);
    if (allTopicIds.size > 0) {
      const mergedSyllabus = {};
      allTopicIds.forEach((topicId) => {
        const remT = remoteSyllabus[topicId];
        const locT = localSyllabus[topicId];
        if (!remT) {
          mergedSyllabus[topicId] = locT;
          return;
        }
        if (!locT) {
          // Always preserve remote topic progress when local has no entry for this topicId
          mergedSyllabus[topicId] = remT;
          return;
        }
        const remTime = Number(remT.updatedAt) || remoteTs || 0;
        const locTime = Number(locT.updatedAt) || localTs || 0;
        const localWins = locTime > remTime || (isLocalAuthoritative && locTime >= remTime);
        const primary = localWins ? locT : remT;
        const secondary = localWins ? remT : locT;

        let mergedImages = [];
        if (localWins && locTime > remTime && remTime > 0) {
          mergedImages = Array.isArray(primary.noteImages) ? primary.noteImages : [];
        } else {
          const imgMap = new Map();
          const remImgs = Array.isArray(remT.noteImages) ? remT.noteImages : [];
          const locImgs = Array.isArray(locT.noteImages) ? locT.noteImages : [];
          [...remImgs, ...locImgs].forEach((img) => {
            if (!img) return;
            const key = typeof img === "object" ? (img.id || img.url) : String(img);
            if (key && !isQuizDiscarded(key)) {
              imgMap.set(key, typeof img === "object" ? img : { id: key, url: String(img), createdAt: Date.now() });
            }
          });
          mergedImages = Array.from(imgMap.values());
        }

        const mergedNotes =
          (primary.notes && String(primary.notes).trim())
            ? primary.notes
            : (secondary.notes || "");

        mergedSyllabus[topicId] = {
          ...secondary,
          ...primary,
          covered:
            remT.covered === true || locT.covered === true
              ? true
              : remT.covered === "half" || locT.covered === "half"
              ? "half"
              : Boolean(primary.covered),
          revised: Boolean(remT.revised || locT.revised),
          mocked: Boolean(remT.mocked || locT.mocked),
          notes: mergedNotes,
          ...(mergedImages.length > 0 || Array.isArray(primary.noteImages) || Array.isArray(secondary.noteImages)
            ? { noteImages: mergedImages }
            : {}),
          updatedAt: Math.max(remTime, locTime) || Date.now(),
        };
      });
      merged[sylKey] = mergedSyllabus;
    }
  }

  // Always keep selected exam pinned to SSC CGL
  merged[SYNC_KEYS.SELECTED_EXAM] = "cgl";

  // 0b. Merge Topic Notes dictionary (ssc_topic_notes)
  const localTopicNotes = (localData[SYNC_KEYS.TOPIC_NOTES] && typeof localData[SYNC_KEYS.TOPIC_NOTES] === "object") ? localData[SYNC_KEYS.TOPIC_NOTES] : {};
  const remoteTopicNotes = (remoteData[SYNC_KEYS.TOPIC_NOTES] && typeof remoteData[SYNC_KEYS.TOPIC_NOTES] === "object") ? remoteData[SYNC_KEYS.TOPIC_NOTES] : {};
  const noteKeys = new Set([...Object.keys(remoteTopicNotes), ...Object.keys(localTopicNotes)]);
  if (noteKeys.size > 0) {
    const mergedTopicNotes = {};
    noteKeys.forEach((nk) => {
      const rn = remoteTopicNotes[nk];
      const ln = localTopicNotes[nk];
      if (!rn) {
        mergedTopicNotes[nk] = ln;
      } else if (!ln) {
        mergedTopicNotes[nk] = rn;
      } else {
        const rTime = new Date(rn.updated_at || rn.updatedAt || 0).getTime() || 0;
        const lTime = new Date(ln.updated_at || ln.updatedAt || 0).getTime() || 0;
        mergedTopicNotes[nk] = (isLocalAuthoritative || lTime >= rTime) ? { ...rn, ...ln } : { ...ln, ...rn };
      }
    });
    merged[SYNC_KEYS.TOPIC_NOTES] = mergedTopicNotes;
  }

  // 1. Focus Sessions
  const hasLocalSessions = Array.isArray(localData[SYNC_KEYS.SESSIONS]);
  const localSessions = hasLocalSessions ? localData[SYNC_KEYS.SESSIONS] : [];
  const remoteSessions = Array.isArray(remoteData[SYNC_KEYS.SESSIONS])
    ? remoteData[SYNC_KEYS.SESSIONS]
    : Array.isArray(remoteData.focusSessions)
      ? remoteData.focusSessions
      : [];
  merged[SYNC_KEYS.SESSIONS] = mergeByIdWithUpdatedAt(
    localSessions,
    remoteSessions,
    (s) => s.started_at || `${s.date || ""}_${s.topic || ""}_${s.session_type || ""}_${s.duration_seconds || s.duration || ""}`,
    { isLocalAuthoritative: isLocalAuthoritative && hasLocalSessions }
  ).sort((a, b) => new Date(b.started_at || b.date || 0).getTime() - new Date(a.started_at || a.date || 0).getTime());

  // 2. Study Schedule Slots / Tasks
  const hasLocalTasks = Array.isArray(localData[SYNC_KEYS.TASKS]);
  const localTasks = hasLocalTasks ? localData[SYNC_KEYS.TASKS] : [];
  const remoteTasks = Array.isArray(remoteData[SYNC_KEYS.TASKS])
    ? remoteData[SYNC_KEYS.TASKS]
    : Array.isArray(remoteData.studyScheduleSlots)
      ? remoteData.studyScheduleSlots
      : [];
  merged[SYNC_KEYS.TASKS] = mergeByIdWithUpdatedAt(
    localTasks,
    remoteTasks,
    (t) => `${t.title || ""}_${t.date || ""}`,
    { isLocalAuthoritative: isLocalAuthoritative && hasLocalTasks }
  );

  // 3. Merge Goals
  const localGoals = localData[SYNC_KEYS.GOALS] || {};
  const remoteGoals = remoteData[SYNC_KEYS.GOALS] || remoteData.dailyGoals || {};
  if (isLocalAuthoritative && localData[SYNC_KEYS.GOALS] !== undefined) {
    merged[SYNC_KEYS.GOALS] = localGoals;
  } else {
    const mergedGoals = { ...remoteGoals };
    if (typeof localGoals === "object" && localGoals !== null) {
      Object.entries(localGoals).forEach(([dateKey, dayGoals]) => {
        if (typeof dayGoals === "object" && dayGoals !== null) {
          const remDay = mergedGoals[dateKey] && typeof mergedGoals[dateKey] === "object" ? mergedGoals[dateKey] : {};
          const mergedNotes = {
            ...(remDay._notes && typeof remDay._notes === "object" ? remDay._notes : {}),
            ...(dayGoals._notes && typeof dayGoals._notes === "object" ? dayGoals._notes : {}),
          };
          mergedGoals[dateKey] = {
            ...remDay,
            ...dayGoals,
            ...(Object.keys(mergedNotes).length > 0 ? { _notes: mergedNotes } : {}),
          };
        } else {
          mergedGoals[dateKey] = dayGoals;
        }
      });
    }
    merged[SYNC_KEYS.GOALS] = mergedGoals;
  }

  // 4. Bookmarks
  const hasLocalBookmarks = Array.isArray(localData[SYNC_KEYS.BOOKMARKS]);
  const localBookmarks = hasLocalBookmarks ? localData[SYNC_KEYS.BOOKMARKS] : [];
  const remoteBookmarks = Array.isArray(remoteData[SYNC_KEYS.BOOKMARKS])
    ? remoteData[SYNC_KEYS.BOOKMARKS]
    : Array.isArray(remoteData.bookmarks)
      ? remoteData.bookmarks
      : [];
  merged[SYNC_KEYS.BOOKMARKS] = mergeByIdWithUpdatedAt(
    localBookmarks,
    remoteBookmarks,
    null,
    { isLocalAuthoritative: isLocalAuthoritative && hasLocalBookmarks }
  );

  // 5. Mock Attempts / Scores
  const hasLocalMocks = Array.isArray(localData[SYNC_KEYS.MOCK_SCORES]);
  const localMocks = hasLocalMocks ? localData[SYNC_KEYS.MOCK_SCORES] : [];
  const remoteMocks = Array.isArray(remoteData[SYNC_KEYS.MOCK_SCORES])
    ? remoteData[SYNC_KEYS.MOCK_SCORES]
    : Array.isArray(remoteData.attempts)
      ? remoteData.attempts
      : [];
  merged[SYNC_KEYS.MOCK_SCORES] = mergeByIdWithUpdatedAt(
    localMocks,
    remoteMocks,
    (mock) => mock.timestamp || `${mock.title || mock.name || ""}_${mock.date || ""}_${mock.created_at || ""}`,
    { isLocalAuthoritative: isLocalAuthoritative && hasLocalMocks }
  ).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  // 5b. Full Mock V2 & Full Length Mocks & Streak Log
  const hasLocalFullMocks = Array.isArray(localData[SYNC_KEYS.FULL_MOCKS]);
  const localFullMocksV2 = hasLocalFullMocks ? localData[SYNC_KEYS.FULL_MOCKS] : [];
  const remoteFullMocksV2 = Array.isArray(remoteData[SYNC_KEYS.FULL_MOCKS]) ? remoteData[SYNC_KEYS.FULL_MOCKS] : [];
  if (hasLocalFullMocks || remoteFullMocksV2.length > 0) {
    merged[SYNC_KEYS.FULL_MOCKS] = mergeByIdWithUpdatedAt(
      localFullMocksV2,
      remoteFullMocksV2,
      (fm) => `${fm.name || ""}_${fm.date || ""}`,
      { isLocalAuthoritative: isLocalAuthoritative && hasLocalFullMocks }
    );
  }

  const hasLocalFullLen = Array.isArray(localData.ssc_full_length_mocks);
  const localFullLen = hasLocalFullLen ? localData.ssc_full_length_mocks : [];
  const remoteFullLen = Array.isArray(remoteData.ssc_full_length_mocks) ? remoteData.ssc_full_length_mocks : [];
  if (hasLocalFullLen || remoteFullLen.length > 0) {
    merged.ssc_full_length_mocks = mergeByIdWithUpdatedAt(
      localFullLen,
      remoteFullLen,
      (fl) => `${fl.date || ""}_${fl.custom_name || ""}`,
      { isLocalAuthoritative: isLocalAuthoritative && hasLocalFullLen }
    );
  }

  const hasLocalStreakLog = Array.isArray(localData[SYNC_KEYS.STREAK_LOG]);
  const localStreakLog = hasLocalStreakLog ? localData[SYNC_KEYS.STREAK_LOG] : [];
  const remoteStreakLog = Array.isArray(remoteData[SYNC_KEYS.STREAK_LOG]) ? remoteData[SYNC_KEYS.STREAK_LOG] : [];
  if (hasLocalStreakLog || remoteStreakLog.length > 0) {
    merged[SYNC_KEYS.STREAK_LOG] = mergeByIdWithUpdatedAt(
      localStreakLog,
      remoteStreakLog,
      (entry) => entry.date,
      { isLocalAuthoritative: isLocalAuthoritative && hasLocalStreakLog }
    );
  }

  // 6. Merge Subject Accuracy
  const localAccuracy = localData[SYNC_KEYS.SUBJECT_ACCURACY] || {};
  const remoteAccuracy = remoteData[SYNC_KEYS.SUBJECT_ACCURACY] || {};
  merged[SYNC_KEYS.SUBJECT_ACCURACY] = { ...remoteAccuracy, ...localAccuracy };

  // 7. Merge Daily Logs
  const hasLocalLogs = Array.isArray(localData[SYNC_KEYS.DAILY_LOGS]);
  const localLogs = hasLocalLogs ? localData[SYNC_KEYS.DAILY_LOGS] : [];
  const remoteLogs = Array.isArray(remoteData[SYNC_KEYS.DAILY_LOGS]) ? remoteData[SYNC_KEYS.DAILY_LOGS] : [];
  merged[SYNC_KEYS.DAILY_LOGS] = mergeByIdWithUpdatedAt(
    localLogs,
    remoteLogs,
    (log) => `${log.date}_${log.subjectId || log.topic}`,
    { isLocalAuthoritative: isLocalAuthoritative && hasLocalLogs }
  );

  // 8. Merge Quiz Scores (keep newer timestamp per quizId, excluding tombstoned)
  const localQuizzes = localData[SYNC_KEYS.QUIZ_SCORES] || {};
  const remoteQuizzes = remoteData[SYNC_KEYS.QUIZ_SCORES] || {};
  const mergedQuizzes = isLocalAuthoritative ? {} : { ...remoteQuizzes };
  Object.entries(localQuizzes).forEach(([qId, lScore]) => {
    if (isQuizDiscarded(qId)) return;
    const rScore = mergedQuizzes[qId];
    if (!rScore || getItemUpdatedAt(lScore) >= getItemUpdatedAt(rScore)) {
      mergedQuizzes[qId] = lScore;
    }
  });
  merged[SYNC_KEYS.QUIZ_SCORES] = mergedQuizzes;

  // 9. Merge Permanent Question Overrides
  const localOverrides = {
    ...(typeof localData[SYNC_KEYS.CUSTOM_QUESTION_OVERRIDES] === "object" ? localData[SYNC_KEYS.CUSTOM_QUESTION_OVERRIDES] : {}),
    ...(typeof localData[SYNC_KEYS.QUESTION_OVERRIDES] === "object" ? localData[SYNC_KEYS.QUESTION_OVERRIDES] : {}),
  };
  const remoteOverrides = {
    ...(typeof remoteData[SYNC_KEYS.CUSTOM_QUESTION_OVERRIDES] === "object" ? remoteData[SYNC_KEYS.CUSTOM_QUESTION_OVERRIDES] : {}),
    ...(typeof remoteData[SYNC_KEYS.QUESTION_OVERRIDES] === "object" ? remoteData[SYNC_KEYS.QUESTION_OVERRIDES] : {}),
  };
  const mergedOverrides = { ...remoteOverrides, ...localOverrides };
  merged[SYNC_KEYS.QUESTION_OVERRIDES] = mergedOverrides;
  merged[SYNC_KEYS.CUSTOM_QUESTION_OVERRIDES] = mergedOverrides;

  // 10. Merge Paused Quizzes (strictly respect tombstones & per-quiz updatedAt timestamp protection)
  const hasLocalPaused = localData[SYNC_KEYS.PAUSED_QUIZZES_V2] !== undefined && localData[SYNC_KEYS.PAUSED_QUIZZES_V2] !== null;
  const localPaused = hasLocalPaused && typeof localData[SYNC_KEYS.PAUSED_QUIZZES_V2] === "object" ? localData[SYNC_KEYS.PAUSED_QUIZZES_V2] : {};
  const remotePaused = typeof remoteData[SYNC_KEYS.PAUSED_QUIZZES_V2] === "object" && remoteData[SYNC_KEYS.PAUSED_QUIZZES_V2] !== null ? remoteData[SYNC_KEYS.PAUSED_QUIZZES_V2] : {};
  const mergedPaused = {};

  const isLocalQuizNewerOrEqual = (lQuiz, rQuiz) => {
    if (!rQuiz) return true;
    if (!lQuiz) return false;
    const lTime = getItemUpdatedAt(lQuiz);
    const rTime = getItemUpdatedAt(rQuiz);
    if (lTime > 0 && rTime > 0) {
      if (lTime !== rTime) return lTime >= rTime;
    } else if (lTime > 0 && rTime === 0) {
      return true;
    }
    const lIdx = Number(lQuiz.currentIndex ?? lQuiz.idx ?? lQuiz.currentQuestionIndex ?? 0);
    const rIdx = Number(rQuiz.currentIndex ?? rQuiz.idx ?? rQuiz.currentQuestionIndex ?? 0);
    return lIdx >= rIdx;
  };

  if (!isLocalAuthoritative || !hasLocalPaused) {
    Object.entries(remotePaused).forEach(([k, rVal]) => {
      if (rVal && !isItemTombstoned(rVal, k)) {
        mergedPaused[k] = normalizeActiveDraft(rVal, k);
      }
    });
  }
  Object.entries(localPaused).forEach(([k, lVal]) => {
    if (!lVal || isItemTombstoned(lVal, k)) return;
    const normL = normalizeActiveDraft(lVal, k);
    const rVal = mergedPaused[k];
    if (!rVal || isLocalQuizNewerOrEqual(normL, rVal)) {
      mergedPaused[k] = normL;
    } else {
      mergedPaused[k] = normalizeActiveDraft(rVal, k);
    }
  });
  merged[SYNC_KEYS.PAUSED_QUIZZES_V2] = mergedPaused;
  merged[SYNC_KEYS.ALL_PAUSED_QUIZZES] = Object.values(mergedPaused);

  const localPausedSub = typeof localData[SYNC_KEYS.PAUSED_BY_SUBJECT] === "object" && localData[SYNC_KEYS.PAUSED_BY_SUBJECT] !== null ? localData[SYNC_KEYS.PAUSED_BY_SUBJECT] : {};
  const remotePausedSub = typeof remoteData[SYNC_KEYS.PAUSED_BY_SUBJECT] === "object" && remoteData[SYNC_KEYS.PAUSED_BY_SUBJECT] !== null ? remoteData[SYNC_KEYS.PAUSED_BY_SUBJECT] : {};
  const cleanPausedSub = {};
  if (!isLocalAuthoritative) {
    Object.entries(remotePausedSub).forEach(([subKey, rSess]) => {
      if (rSess && !isItemTombstoned(rSess, rSess.id || rSess.sessionId)) {
        cleanPausedSub[subKey] = normalizeActiveDraft(rSess, rSess.id || subKey);
      }
    });
  }
  Object.entries(localPausedSub).forEach(([subKey, lSess]) => {
    if (!lSess || isItemTombstoned(lSess, lSess.id || lSess.sessionId)) return;
    const normL = normalizeActiveDraft(lSess, lSess.id || subKey);
    const rSess = cleanPausedSub[subKey];
    if (!rSess || isLocalQuizNewerOrEqual(normL, rSess)) {
      cleanPausedSub[subKey] = normL;
    }
  });
  merged[SYNC_KEYS.PAUSED_BY_SUBJECT] = cleanPausedSub;

  // 11. Merge Active Quiz Drafts (strictly respect tombstones & local authority)
  const hasLocalDrafts = Array.isArray(localData[SYNC_KEYS.ALL_QUIZ_DRAFTS]) || Array.isArray(localData[SYNC_KEYS.QUIZ_DRAFTS]);
  const localDrafts = Array.isArray(localData[SYNC_KEYS.ALL_QUIZ_DRAFTS])
    ? localData[SYNC_KEYS.ALL_QUIZ_DRAFTS]
    : Array.isArray(localData[SYNC_KEYS.QUIZ_DRAFTS])
      ? localData[SYNC_KEYS.QUIZ_DRAFTS]
      : [];
  const remoteDrafts = Array.isArray(remoteData[SYNC_KEYS.ALL_QUIZ_DRAFTS])
    ? remoteData[SYNC_KEYS.ALL_QUIZ_DRAFTS]
    : Array.isArray(remoteData[SYNC_KEYS.QUIZ_DRAFTS])
      ? remoteData[SYNC_KEYS.QUIZ_DRAFTS]
      : Array.isArray(remoteData.activeDrafts)
        ? remoteData.activeDrafts
        : [];
  const mergedDrafts = mergeByIdWithUpdatedAt(
    localDrafts.filter((d) => d && !isItemTombstoned(d, d.id)).map((d, i) => normalizeActiveDraft(d, `local_draft_${i}`)).filter(Boolean),
    remoteDrafts.filter((d) => d && !isItemTombstoned(d, d.id)).map((d, i) => normalizeActiveDraft(d, `remote_draft_${i}`)).filter(Boolean),
    (d) => `${d.topic || ""}_${d.heading || ""}_${d.created_at || d.timestamp || ""}`,
    { isLocalAuthoritative: isLocalAuthoritative && hasLocalDrafts }
  );
  merged[SYNC_KEYS.QUIZ_DRAFTS] = mergedDrafts;
  merged[SYNC_KEYS.ALL_QUIZ_DRAFTS] = mergedDrafts;

  // 12. Active Quiz Session (never resurrect a discarded or cleared active quiz, and never overwrite newer local progress)
  const rawLocalActive = localData[SYNC_KEYS.ACTIVE_QUIZ];
  const rawRemoteActive = remoteData[SYNC_KEYS.ACTIVE_QUIZ];
  const localActive = rawLocalActive && !isItemTombstoned(rawLocalActive, rawLocalActive.id || rawLocalActive.sessionId)
    ? normalizeActiveDraft(rawLocalActive, "active_quiz")
    : null;
  const remoteActive = rawRemoteActive && !isItemTombstoned(rawRemoteActive, rawRemoteActive.id || rawRemoteActive.sessionId)
    ? normalizeActiveDraft(rawRemoteActive, "active_quiz")
    : null;

  if (localActive && remoteActive) {
    merged[SYNC_KEYS.ACTIVE_QUIZ] = isLocalQuizNewerOrEqual(localActive, remoteActive)
      ? localActive
      : remoteActive;
  } else if (localActive) {
    merged[SYNC_KEYS.ACTIVE_QUIZ] = localActive;
  } else if (!isLocalAuthoritative && remoteActive) {
    merged[SYNC_KEYS.ACTIVE_QUIZ] = remoteActive;
  } else {
    merged[SYNC_KEYS.ACTIVE_QUIZ] = null;
  }

  // 13. Mistakes / Error Logs
  const hasLocalMistakes = Array.isArray(localData[SYNC_KEYS.MISTAKES]);
  const localMistakes = hasLocalMistakes ? localData[SYNC_KEYS.MISTAKES] : [];
  const remoteMistakes = Array.isArray(remoteData[SYNC_KEYS.MISTAKES])
    ? remoteData[SYNC_KEYS.MISTAKES]
    : Array.isArray(remoteData.errorLogs)
      ? remoteData.errorLogs
      : [];
  merged[SYNC_KEYS.MISTAKES] = mergeByIdWithUpdatedAt(
    localMistakes,
    remoteMistakes,
    null,
    { isLocalAuthoritative: isLocalAuthoritative && hasLocalMistakes }
  );

  // Preserve authoritative timestamp and tombstone set
  const finalTs = Math.max(localTs, remoteTs) || Date.now();
  merged.lastUpdatedAt = finalTs;
  merged.apex_surge_last_updated = String(finalTs);
  const finalTombstones = getDeletedIdsMap();
  merged[SYNC_KEYS.DISCARDED_QUIZZES] = finalTombstones;
  merged[SYNC_KEYS.DELETED_IDS] = Object.keys(finalTombstones);

  return merged;
}

/**
 * Write the reconciled study state to the 4 canonical even-segment Firestore documents
 */
async function writeStructuredDocsToFirestore(user, state, contextLabel = "cloud_sync") {
  if (!user || !user.uid || !db || isQuotaExhausted()) return;
  const { userRef, progressRef, activeDraftsRef, attemptsRef } = getUserCloudDocRefs(user.uid);
  const {
    userDocPayload,
    progressDocPayload,
    activeDraftsDocPayload,
    attemptsDocPayload,
  } = buildStructuredCloudPayloads(state, user);

  await safeFirestoreWrite(async () => {
    await Promise.all([
      setDoc(userRef, userDocPayload, { merge: true }),
      setDoc(progressRef, progressDocPayload, { merge: true }),
      setDoc(activeDraftsRef, activeDraftsDocPayload, { merge: true }),
      setDoc(attemptsRef, attemptsDocPayload, { merge: true }),
    ]);
  }, contextLabel);
}

// Active real-time snapshot unsubscribers for cross-device live sync
let _activeSnapshotUnsubs = [];
let _activeSubscribedUid = null;
let _lastLocalWriteTimestamp = 0;

export function unsubscribeFromCloudSync() {
  if (_activeSnapshotUnsubs.length > 0) {
    _activeSnapshotUnsubs.forEach((unsub) => {
      try {
        unsub();
      } catch {}
    });
    _activeSnapshotUnsubs = [];
  }
  _activeSubscribedUid = null;
}

/**
 * Quota-safe real-time cross-device listener (Testbook-style multi-device continuity).
 * Subscribes ONLY to the single lightweight `users/{uid}` metadata doc (zero writes inside onSnapshot).
 * Whenever another device saves newer progress (`remoteTs > localTs + 3000`), automatically pulls & merges!
 */
export function subscribeToCloudSync(user) {
  if (!user || !user.uid || !db) return () => {};
  if (typeof navigator !== "undefined" && !navigator.onLine) return () => {};
  if (auth?.currentUser?.uid && auth.currentUser.uid !== user.uid) return () => {};

  if (_activeSubscribedUid === user.uid && _activeSnapshotUnsubs.length > 0) {
    return unsubscribeFromCloudSync;
  }

  unsubscribeFromCloudSync();
  _activeSubscribedUid = user.uid;

  try {
    const userRef = doc(db, "users", user.uid);
    let isFirstSnapshot = true;
    const unsub = onSnapshot(
      userRef,
      (snap) => {
        if (isFirstSnapshot) {
          isFirstSnapshot = false;
          return;
        }
        if (!snap?.exists?.()) return;
        if (
          typeof window !== "undefined" &&
          (window.__APEX_IS_RESTORING__ || window.__APEX_QUIZ_ACTIVE__ || window.__APEX_INITIAL_PULL_PENDING__)
        ) {
          return;
        }
        const now = Date.now();
        const lastOwnWrite = Math.max(
          _lastLocalWriteTimestamp,
          Number(typeof window !== "undefined" ? window.__APEX_LAST_CLOUD_WRITE_TS__ || 0 : 0)
        );
        if (now - lastOwnWrite < 4000) return;

        const data = snap.data() || {};
        const remoteTs = Number(data.lastUpdatedAt || data.apex_surge_last_updated || 0);
        const localTs = Number(
          (typeof localStorage !== "undefined"
            ? localStorage.getItem("lastUpdatedAt") || localStorage.getItem("apex_surge_last_updated")
            : 0) || 0
        );
        if (remoteTs > localTs + 3000) {
          import("../lib/cloudSyncManager.js")
            .then((m) => m.pullLatestCloudIfNewer?.({ uid: user.uid, email: user.email || "" }, { force: true }))
            .catch(() => {});
        }
      },
      (err) => {
        console.debug("[CloudSync] Live metadata listener notice:", err?.code || err?.message || err);
      }
    );
    _activeSnapshotUnsubs.push(unsub);
  } catch (err) {
    console.debug("[CloudSync] Failed to attach live sync listener:", err?.message || err);
  }

  return unsubscribeFromCloudSync;
}

/**
 * Triggered upon Google login:
 * 1. Pulls existing cloud documents first (`users/{uid}`, `studyData/progress`, `studyData/activeDrafts`, `studyData/attempts`, plus legacy doc).
 * 2. Compares `localData.lastUpdatedAt` vs `remoteData.lastUpdatedAt`. If local state is newer, local state is authoritative and overwrites stale cloud arrays.
 * 3. Writes reconciled state to both local storage and Firestore without forcing live snapshot loops.
 * @param {import("firebase/auth").User} user
 */
export async function syncUserDataOnLogin(user) {
  if (!user || !user.uid || !db) return null;

  try {
    flushPendingLocalStorageMirrors();
    const { userRef, progressRef, activeDraftsRef, attemptsRef, legacyRef } = getUserCloudDocRefs(user.uid);

    // 1. Pull-first: fetch all remote documents in parallel with resilient 8000ms timeout for mobile networks
    const [userSnap, progressSnap, draftsSnap, attemptsSnap, legacySnap] = await Promise.all([
      safeFirestoreRead(() => getDoc(userRef), 8000),
      safeFirestoreRead(() => getDoc(progressRef), 8000),
      safeFirestoreRead(() => getDoc(activeDraftsRef), 8000),
      safeFirestoreRead(() => getDoc(attemptsRef), 8000),
      safeFirestoreRead(() => getDoc(legacyRef), 8000),
    ]);

    const remoteData = combineRemoteDocSnapshots({
      userDoc: userSnap?.exists?.() ? userSnap.data() : {},
      progressDoc: progressSnap?.exists?.() ? progressSnap.data() : {},
      activeDraftsDoc: draftsSnap?.exists?.() ? draftsSnap.data() : {},
      attemptsDoc: attemptsSnap?.exists?.() ? attemptsSnap.data() : {},
      legacyDoc: legacySnap?.exists?.() ? legacySnap.data() : {},
    });

    // 2. Retrieve local offline/guest data
    const localData = getLocalStudyState();
    const lastResetTime =
      typeof localStorage !== "undefined"
        ? Number(localStorage.getItem("apex_surge_last_reset_time") || 0)
        : 0;
    const isResetFlagSet =
      typeof localStorage !== "undefined" &&
      localStorage.getItem("apex_surge_reset_flag") === "true";
    const remoteTs = Number(remoteData?.lastUpdatedAt || 0);

    if (isResetFlagSet || remoteData?.isReset === true || (lastResetTime > 0 && remoteTs <= lastResetTime + 5000)) {
      return localData;
    }

    // 3. Perform authoritative timestamp + tombstone reconciliation
    const reconciledData = mergeStudyData(localData, remoteData);

    // 4. Persist reconciled state locally immediately in 0ms
    setLocalStudyState(reconciledData);

    // 5. Push reconciled state back to Firestore asynchronously in the background without blocking UI
    _lastLocalWriteTimestamp = Date.now();
    writeStructuredDocsToFirestore(user, reconciledData, "initial_sync").catch(() => {});

    return reconciledData;
  } catch (error) {
    console.error("[CloudSync] Error syncing on login:", error);
    return getLocalStudyState();
  }
}

// Debounce state for explicit quiz/draft cloud sync
let _syncDebounceTimer = null;

/**
 * Schedule a 2-second debounced sync to Firestore ONLY when explicitly triggered
 * (5s after boot, or when deleting a draft, pausing a quiz, or submitting/discarding a quiz).
 */
export function scheduleCloudSync(delayMs = 2000) {
  if (typeof window === "undefined") return;
  if (window.__APEX_IS_RESTORING__) return;
  if (window.__APEX_QUIZ_ACTIVE__) return;
  if (window.__APEX_INITIAL_PULL_PENDING__) return;
  if (isQuotaExhausted()) return;

  if (_syncDebounceTimer) {
    clearTimeout(_syncDebounceTimer);
  }

  const effectiveDelay = Math.max(2000, Number(delayMs) || 2000);

  _syncDebounceTimer = setTimeout(() => {
    _syncDebounceTimer = null;
    const runSync = async () => {
      try {
        if (typeof window !== "undefined" && (window.__APEX_IS_RESTORING__ || window.__APEX_QUIZ_ACTIVE__ || window.__APEX_INITIAL_PULL_PENDING__)) {
          return;
        }
        if (typeof navigator !== "undefined" && !navigator.onLine) {
          return;
        }
        if (isQuotaExhausted()) return;

        const currentUser = auth?.currentUser;
        if (!currentUser || !currentUser.uid || !db) return;

        if (typeof window !== "undefined" && !window.__APEX_INITIAL_HYDRATION_DONE__) {
          return;
        }
        const localData = getLocalStudyState();
        const richness = computeStudyDataRichnessScore(localData);
        if ((richness?.score || 0) <= 0) {
          return;
        }
        _lastLocalWriteTimestamp = Date.now();
        await writeStructuredDocsToFirestore(currentUser, localData, "schedule_sync");

        scheduleLocalStorageMirror(SYNC_KEYS.LAST_SYNC, String(Date.now()));
      } catch (err) {
        console.debug("[CloudSync] Background sync notice:", err);
      }
    };

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      window.requestIdleCallback(() => {
        runSync();
      }, { timeout: 3000 });
    } else {
      setTimeout(runSync, 100);
    }
  }, effectiveDelay);
}

/**
 * Immediately push current local data to Firestore (e.g., on app minimize, tab close, delete draft, or quiz discard)
 */
export async function flushCloudSync() {
  if (typeof window !== "undefined" && window.__APEX_IS_RESTORING__) return;
  if (_syncDebounceTimer) {
    clearTimeout(_syncDebounceTimer);
    _syncDebounceTimer = null;
  }

  flushPendingLocalStorageMirrors();

  if (typeof window !== "undefined" && (window.__APEX_INITIAL_PULL_PENDING__ || !window.__APEX_INITIAL_HYDRATION_DONE__)) return;
  if (isQuotaExhausted()) return;

  try {
    const currentUser = auth?.currentUser;
    if (!currentUser || !currentUser.uid || !db) return;

    const localData = getLocalStudyState();
    const richness = computeStudyDataRichnessScore(localData);
    if ((richness?.score || 0) <= 0) return;
    _lastLocalWriteTimestamp = Date.now();
    await writeStructuredDocsToFirestore(currentUser, localData, "flush_sync");
  } catch (e) {
    console.debug("[CloudSync] Flush sync notice:", e);
  }
}

/**
 * Save or update a Testbook-style paused / in-progress quiz draft to memoryCache + debounced localStorage
 * and sync to `doc(db, 'users', uid, 'studyData', 'activeDrafts')` (debounced by 2s).
 */
export async function saveActiveDraft(draftPayload) {
  if (typeof window === "undefined" || !draftPayload) return null;
  const normalized = normalizeActiveDraft(draftPayload);
  if (!normalized) return null;

  try {
    const now = Date.now();
    const mem = window._apexMemoryCache;
    const list = (mem && mem.get(SYNC_KEYS.QUIZ_DRAFTS)) || [];
    const mergedList = mergeByIdWithUpdatedAt([normalized], Array.isArray(list) ? list : []);
    if (mem) {
      mem.set(SYNC_KEYS.QUIZ_DRAFTS, mergedList);
      mem.set(SYNC_KEYS.ALL_QUIZ_DRAFTS, mergedList);
      mem.set("lastUpdatedAt", now);
      mem.set("apex_surge_last_updated", String(now));
    }
    scheduleLocalStorageMirror(SYNC_KEYS.QUIZ_DRAFTS, mergedList);
    scheduleLocalStorageMirror(SYNC_KEYS.ALL_QUIZ_DRAFTS, mergedList);
    scheduleLocalStorageMirror("lastUpdatedAt", String(now));
    scheduleLocalStorageMirror("apex_surge_last_updated", String(now));

    const pausedMap = { ...((mem && mem.get(SYNC_KEYS.PAUSED_QUIZZES_V2)) || {}) };
    pausedMap[normalized.id] = normalized;
    if (mem) mem.set(SYNC_KEYS.PAUSED_QUIZZES_V2, pausedMap);
    scheduleLocalStorageMirror(SYNC_KEYS.PAUSED_QUIZZES_V2, pausedMap);

    notifyStorageChange(SYNC_KEYS.PAUSED_QUIZZES_V2);
    scheduleCloudSync(2000);
    return normalized;
  } catch (err) {
    console.warn("[CloudSync] Failed to save active draft:", err);
    return normalized;
  }
}

/**
 * Specialized helpers to record study events and trigger 2s debounced cloud sync
 */
export async function recordQuizResult(quizResult) {
  if (typeof window === "undefined" || !quizResult) return;
  try {
    const now = Date.now();
    const mem = window._apexMemoryCache;
    const scores = { ...((mem && mem.get(SYNC_KEYS.QUIZ_SCORES)) || {}) };
    const key = quizResult.quizId || `quiz_${now}`;
    scores[key] = {
      ...quizResult,
      id: key,
      timestamp: now,
      updatedAt: now,
    };
    if (mem) {
      mem.set(SYNC_KEYS.QUIZ_SCORES, scores);
      mem.set("lastUpdatedAt", now);
      mem.set("apex_surge_last_updated", String(now));
    }
    scheduleLocalStorageMirror(SYNC_KEYS.QUIZ_SCORES, scores);
    scheduleLocalStorageMirror("lastUpdatedAt", String(now));
    scheduleLocalStorageMirror("apex_surge_last_updated", String(now));
    notifyStorageChange(SYNC_KEYS.QUIZ_SCORES);
    scheduleCloudSync(2000);
  } catch (err) {
    console.error("[CloudSync] Error saving quiz result:", err);
  }
}

export async function recordMockTestResult(mockResult) {
  if (typeof window === "undefined" || !mockResult) return;
  try {
    const mem = window._apexMemoryCache;
    const existing = (mem && mem.get(SYNC_KEYS.MOCK_SCORES)) || [];
    const mocks = Array.isArray(existing) ? [...existing] : [];
    const now = Date.now();
    mocks.unshift({
      ...mockResult,
      id: mockResult.id || `mock_${now}`,
      timestamp: now,
      updatedAt: now,
    });
    if (mem) {
      mem.set(SYNC_KEYS.MOCK_SCORES, mocks);
      mem.set("lastUpdatedAt", now);
      mem.set("apex_surge_last_updated", String(now));
    }
    scheduleLocalStorageMirror(SYNC_KEYS.MOCK_SCORES, mocks);
    scheduleLocalStorageMirror("lastUpdatedAt", String(now));
    scheduleLocalStorageMirror("apex_surge_last_updated", String(now));
    notifyStorageChange(SYNC_KEYS.MOCK_SCORES);
    scheduleCloudSync(2000);
  } catch (err) {
    console.error("[CloudSync] Error saving mock test:", err);
  }
}

export async function toggleQuestionBookmark(question) {
  if (typeof window === "undefined" || !question) return false;
  try {
    const now = Date.now();
    const mem = window._apexMemoryCache;
    const raw = (mem && mem.get(SYNC_KEYS.BOOKMARKS)) || [];
    let bookmarks = Array.isArray(raw) ? [...raw] : [];
    const qId = question.id || question.questionId;

    const exists = bookmarks.some((b) => (b.id || b.questionId) === qId);
    if (exists) {
      bookmarks = bookmarks.filter((b) => (b.id || b.questionId) !== qId);
    } else {
      bookmarks.push({ ...question, id: qId, bookmarkedAt: now, updatedAt: now });
    }

    if (mem) {
      mem.set(SYNC_KEYS.BOOKMARKS, bookmarks);
      mem.set("lastUpdatedAt", now);
      mem.set("apex_surge_last_updated", String(now));
    }
    scheduleLocalStorageMirror(SYNC_KEYS.BOOKMARKS, bookmarks);
    scheduleLocalStorageMirror("lastUpdatedAt", String(now));
    scheduleLocalStorageMirror("apex_surge_last_updated", String(now));
    notifyStorageChange(SYNC_KEYS.BOOKMARKS);
    scheduleCloudSync(2000);
    return !exists;
  } catch (err) {
    console.error("[CloudSync] Error toggling bookmark:", err);
    return false;
  }
}

/**
 * Silent, background-only cloud sync for completed mock scorecards.
 * Pushes final scorecard payload to `doc(db, 'users', uid, 'studyData', 'attempts')` and `scorecards/{quizId}`.
 */
export async function syncCompletedScorecard(scorecardPayload) {
  if (!scorecardPayload || !scorecardPayload.quizId) return null;

  const now = Number(scorecardPayload.timestamp || Date.now());
  const cleanPayload = {
    id: String(scorecardPayload.quizId),
    quizId: String(scorecardPayload.quizId),
    score: Number(scorecardPayload.score || 0),
    accuracy: Number(scorecardPayload.accuracy || 0),
    timestamp: now,
    updatedAt: now,
  };

  // 1. Immediately record in memoryCache and debounced localStorage (non-blocking)
  if (typeof window !== "undefined") {
    try {
      const mem = window._apexMemoryCache;
      const map = { ...((mem && mem.get(SYNC_KEYS.QUIZ_SCORES)) || {}) };
      map[cleanPayload.quizId] = cleanPayload;
      if (mem) {
        mem.set(SYNC_KEYS.QUIZ_SCORES, map);
        mem.set("lastUpdatedAt", now);
        mem.set("apex_surge_last_updated", String(now));
      }
      scheduleLocalStorageMirror(SYNC_KEYS.QUIZ_SCORES, map);
      scheduleLocalStorageMirror("lastUpdatedAt", String(now));
      scheduleLocalStorageMirror("apex_surge_last_updated", String(now));
      notifyStorageChange(SYNC_KEYS.QUIZ_SCORES);
    } catch (e) {
      console.debug("[CloudSync] Local scorecard record warning:", e);
    }
  }

  // 2. Push asynchronously to Firestore without blocking the UI
  try {
    const user = auth?.currentUser;
    if (user && user.uid && db) {
      const scorecardsDocRef = doc(db, "users", user.uid, "scorecards", cleanPayload.quizId);
      setDoc(
        scorecardsDocRef,
        {
          ...cleanPayload,
          syncedAt: serverTimestamp(),
        },
        { merge: true }
      ).catch((err) => {
        console.debug("[CloudSync] Silent scorecard cloud sync note:", err?.message || err);
      });
      scheduleCloudSync(2000);
    }
  } catch (err) {
    console.debug("[CloudSync] Scorecard background dispatch warning:", err);
  }

  return cleanPayload;
}

// Unified cloud sync trigger & lifecycle hooks (keeps studyData/* and appState/master strictly in sync)
if (typeof window !== "undefined") {
  window.__triggerCloudSync = (immediate = false) => {
    if (immediate) {
      scheduleCloudSync(1200);
    } else {
      scheduleCloudSync(2000);
    }
    import("../lib/cloudSyncManager.js")
      .then((m) => m.scheduleCloudSync?.())
      .catch(() => {});
  };

  window.addEventListener("beforeunload", () => {
    if (window.__APEX_IS_RESTORING__) return;
    flushPendingLocalStorageMirrors();
  });
  window.addEventListener("pagehide", () => {
    if (window.__APEX_IS_RESTORING__) return;
    flushPendingLocalStorageMirrors();
    flushCloudSync().catch(() => {});
  });
  document.addEventListener("visibilitychange", () => {
    if (window.__APEX_IS_RESTORING__) return;
    if (document.visibilityState === "hidden") {
      flushPendingLocalStorageMirrors();
      // Always flush in-progress quiz drafts & progress in the background so switching devices resumes seamlessly
      flushCloudSync().catch(() => {});
    }
  });
}


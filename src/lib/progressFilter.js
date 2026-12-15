import localforage from "localforage";

const _storageRefs = {
  idbStore: null,
  memoryCache: null,
  cancelAllPendingStorageWrites: null,
};

export function registerProgressFilterStorageRefs(refs = {}) {
  if (!refs || typeof refs !== "object") return;
  if (refs.idbStore) _storageRefs.idbStore = refs.idbStore;
  if (refs.memoryCache) _storageRefs.memoryCache = refs.memoryCache;
  if (typeof refs.cancelAllPendingStorageWrites === "function") {
    _storageRefs.cancelAllPendingStorageWrites = refs.cancelAllPendingStorageWrites;
  }
}

async function resolveStorageRefsAsync() {
  if (_storageRefs.idbStore && _storageRefs.memoryCache && _storageRefs.cancelAllPendingStorageWrites) {
    return _storageRefs;
  }
  try {
    const mod = await import("./StorageManager.js");
    registerProgressFilterStorageRefs(mod);
  } catch {}
  return _storageRefs;
}

/**
 * Forbidden keys that mutate the core app syllabus structure or inject unwanted profiles.
 * These will NEVER be imported, synced to cloud, or allowed to overwrite the default syllabus.
 */
export const FORBIDDEN_STRUCTURAL_KEYS = new Set([
  "ssc_custom_syllabus_v1",
  "ssc_custom_syllabus",
  "ssc_custom_subjects_v1",
  "ssc_custom_subjects",
  "ssc_syllabus_custom",
  "ssc_topic_orders",
  "ssc_renamed_subjects",
  "ssc_renamed_topic_aliases",
]);

/**
 * Ephemeral runtime keys (active timers, live quiz screens, in-flight drafts).
 * These MUST NEVER be restored from cloud backup/sync or master state to prevent
 * discarded timers and abandoned quizzes from resurrecting on refresh.
 */
export const EPHEMERAL_RUNTIME_KEYS = new Set([
  "ssc_active_timer",
  "ssc_focus_timer_state",
  "active_quiz_draft",
  "ssc_active_quiz_draft",
  "active_quiz_session",
  "ssc_active_quiz_session",
  "activeQuizSession",
  "ssc_quiz_session",
  "ssc_active_mock",
  "ssc_fullmock_session",
  "quiz_progress",
  "quiz_timer",
  "quiz_time_elapsed",
]);

/**
 * Resolves all tombstoned / discarded item IDs across localStorage, memoryCache, and cloud payload.
 */
export function getDiscardedQuizTombstones(rawData = null) {
  const map = {};
  if (typeof localStorage !== "undefined") {
    try {
      const raw = localStorage.getItem("ssc_discarded_quizzes");
      if (raw) Object.assign(map, JSON.parse(raw));
    } catch {}
    try {
      const delRaw = localStorage.getItem("ssc_deleted_ids");
      if (delRaw) {
        const parsedDel = JSON.parse(delRaw);
        if (Array.isArray(parsedDel)) {
          parsedDel.forEach((id) => {
            if (id) map[String(id)] = Date.now();
          });
        } else if (parsedDel && typeof parsedDel === "object") {
          Object.assign(map, parsedDel);
        }
      }
    } catch {}
    try {
      const single = localStorage.getItem("ssc_quiz_discard_tombstone");
      if (single) {
        const parsed = JSON.parse(single);
        if (parsed?.quizId) map[String(parsed.quizId)] = parsed.discardedAt || Date.now();
      }
    } catch {}
  }
  const memCache = _storageRefs.memoryCache;
  if (memCache && memCache.get) {
    const memDiscarded = memCache.get("ssc_discarded_quizzes");
    const memDeleted = memCache.get("ssc_deleted_ids");
    if (memDiscarded && typeof memDiscarded === "object") Object.assign(map, memDiscarded);
    if (memDeleted && typeof memDeleted === "object") Object.assign(map, memDeleted);
  }
  if (rawData && typeof rawData === "object") {
    for (const srcKey of ["ssc_discarded_quizzes", "ssc_deleted_ids", "deletedIds"]) {
      const src = rawData[srcKey];
      if (!src) continue;
      if (Array.isArray(src)) {
        src.forEach((id) => {
          if (id) map[String(id)] = map[String(id)] || Date.now();
        });
      } else if (typeof src === "object") {
        for (const [id, ts] of Object.entries(src)) {
          if (id) map[String(id)] = ts;
        }
      }
    }
  }
  return map;
}

function isItemStaleOrDiscarded(item, tombstones = {}, fallbackKey = "") {
  if (!item || typeof item !== "object") return true;
  if (fallbackKey && tombstones[String(fallbackKey)]) return true;
  const candidateIds = [
    item.id,
    item.sessionId,
    item.quizId,
    item.questionId,
    item.question_key,
  ];
  for (const cid of candidateIds) {
    if (cid !== undefined && cid !== null && cid !== "" && tombstones[String(cid)]) {
      return true;
    }
  }
  if (item.discardedAt || item.status === "discarded" || item.deleted === true) return true;
  return false;
}

const KEY_ALIASES = {
  streakLog: "ssc_streak_log",
  streak_log: "ssc_streak_log",
  streakLogs: "ssc_streak_log",
  streak: "ssc_streak",
  current_streak: "ssc_streak",
  currentStreak: "ssc_streak",
  study_streak: "ssc_streak",
  saved_streak: "ssc_streak",
  ssc_saved_streak: "ssc_streak",
  ssc_current_streak: "ssc_streak",
  sessions: "ssc_sessions",
  study_sessions: "ssc_sessions",
  focusSessions: "ssc_sessions",
  focus_sessions: "ssc_sessions",
  tasks: "ssc_tasks",
  todo_tasks: "ssc_tasks",
  studyScheduleSlots: "ssc_tasks",
  study_schedule_slots: "ssc_tasks",
  mocks: "ssc_mocks",
  mock_results: "ssc_mocks",
  ssc_mock_logs: "ssc_mocks",
  ssc_mock_attempts: "ssc_mocks",
  ssc_quiz_results: "ssc_mocks",
  ssc_mock_results_v2: "ssc_mocks",
  ssc_mock_results: "ssc_mocks",
  attempts: "ssc_mocks",
  syllabus: "ssc_syllabus",
  ssc_syllabus_progress: "ssc_syllabus",
  syllabus_progress: "ssc_syllabus",
  ssc_cpo_syllabus: "ssc_cpo_topic_completion",
  cpo_syllabus: "ssc_cpo_topic_completion",
  cpo_topic_completion: "ssc_cpo_topic_completion",
  topic_notes: "ssc_topic_notes",
  distractions: "ssc_distractions",
  goals: "ssc_goals_v1",
  dailyGoals: "ssc_goals_v1",
  daily_goals: "ssc_goals_v1",
  calc_stats: "ssc_calc_stats_v1",
  calc_sessions: "ssc_calc_sessions_v1",
  calc_mistakes: "ssc_calc_mistakes_v1",
  full_mock_v2: "ssc_full_mock_v2",
  full_mocks: "ssc_full_length_mocks",
  full_length_mocks: "ssc_full_length_mocks",
  mistakes: "ssc_mistakes",
  errorLogs: "ssc_mistakes",
  error_logs: "ssc_mistakes",
  bookmarks: "ssc_bookmarked_questions",
  quiz_drafts: "ssc_quiz_drafts",
  all_quiz_drafts: "ssc_all_quiz_drafts",
  activeDrafts: "ssc_all_quiz_drafts",
  paused_quizzes: "ssc_paused_quizzes_v2",
  ssc_paused_quizzes: "ssc_paused_quizzes_v2",
  paused_by_subject: "ssc_paused_quizzes_by_subject",
  all_paused_quizzes: "ssc_all_paused_quizzes",
  question_overrides: "ssc_question_overrides",
  custom_question_overrides: "custom_question_overrides",
  focus_days: "ssc_3hr_focus_days",
  "3hr_focus_days": "ssc_3hr_focus_days",
};

const TOMBSTONE_FILTERED_ARRAY_KEYS = new Set([
  "ssc_all_quiz_drafts",
  "ssc_quiz_drafts",
  "ssc_all_paused_quizzes",
  "ssc_tasks",
  "ssc_mistakes",
  "ssc_sessions",
  "ssc_mocks",
  "ssc_full_mock_v2",
  "ssc_full_length_mocks",
  "ssc_bookmarked_questions",
]);

const JSON_COLLECTION_KEYS = new Set([
  "ssc_syllabus",
  "ssc_cpo_topic_completion",
  "ssc_topic_notes",
  "ssc_tasks",
  "ssc_sessions",
  "ssc_mocks",
  "ssc_full_mock_v2",
  "ssc_full_length_mocks",
  "ssc_mistakes",
  "ssc_bookmarked_questions",
  "ssc_goals_v1",
  "ssc_goals_v1_template",
  "ssc_goals_v1_template_versions",
  "ssc_custom_goals_v1",
  "ssc_goal_overrides",
  "ssc_goal_daily_notes_v1",
  "ssc_all_quiz_drafts",
  "ssc_quiz_drafts",
  "ssc_all_paused_quizzes",
  "ssc_paused_quizzes_v2",
  "ssc_paused_quizzes_by_subject",
  "ssc_streak_log",
  "ssc_quiz_scores",
  "ssc_subject_accuracy",
]);

/**
 * Unwraps nested Firestore delta/wrapper objects ({ key, value }, { payload }, { data }, { state })
 * and parses double-stringified JSON values so Dashboard/Syllabus readers always receive native objects/arrays.
 */
export function unwrapStudyValue(key, rawVal, depth = 0) {
  if (rawVal === null || rawVal === undefined || depth > 4) return rawVal;

  if (typeof rawVal === "string") {
    const trimmed = rawVal.trim();
    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]"))
    ) {
      try {
        const parsed = JSON.parse(trimmed);
        return unwrapStudyValue(key, parsed, depth + 1);
      } catch {
        return rawVal;
      }
    }
    return rawVal;
  }

  if (typeof rawVal === "object" && !Array.isArray(rawVal)) {
    // Check if this is a per-key Firestore delta wrapper: { key: "ssc_mocks", value: [...] } or { payload: [...] }
    if (
      rawVal.value !== undefined &&
      (rawVal.key === key || Object.keys(rawVal).every((k) => ["key", "value", "lastUpdatedAt", "updatedAt", "timestamp"].includes(k)))
    ) {
      return unwrapStudyValue(key, rawVal.value, depth + 1);
    }
    if (
      rawVal.payload !== undefined &&
      Object.keys(rawVal).every((k) => ["key", "payload", "lastUpdatedAt", "updatedAt", "timestamp"].includes(k))
    ) {
      return unwrapStudyValue(key, rawVal.payload, depth + 1);
    }
  }

  return rawVal;
}

/**
 * Normalizes a single syllabus topic entry (supporting boolean `true`, `{ completed: true }`, `{ status: 'completed' }`, or standard `{ covered, revised, mocked }`).
 */
export function normalizeSyllabusTopicEntry(rawEntry) {
  if (rawEntry === null || rawEntry === undefined) return null;
  let entry = rawEntry;
  if (typeof entry === "string") {
    const trimmed = entry.trim();
    if (trimmed === "true" || trimmed === "completed" || trimmed === "covered") {
      return { covered: true, revised: false, mocked: false, notes: "", noteImages: [] };
    }
    if (trimmed.startsWith("{")) {
      try {
        entry = JSON.parse(trimmed);
      } catch {
        return null;
      }
    } else {
      return null;
    }
  }
  if (entry === true) {
    return { covered: true, revised: false, mocked: false, notes: "", noteImages: [] };
  }
  if (typeof entry !== "object" || Array.isArray(entry)) return null;

  // Unwrap if wrapped in { value: ... }
  if (entry.value !== undefined && typeof entry.value === "object") {
    entry = entry.value;
  }

  const isCovered =
    entry.covered === true ||
    entry.completed === true ||
    entry.done === true ||
    entry.checked === true ||
    entry.status === "completed" ||
    entry.status === "covered"
      ? true
      : entry.covered === "half" || entry.status === "half"
      ? "half"
      : false;

  const isRevised = Boolean(entry.revised || entry.isRevised);
  const isMocked = Boolean(entry.mocked || entry.isMocked || entry.quizAttended || (Number(entry.mockScore) > 0));

  return {
    ...entry,
    covered: isCovered,
    revised: isRevised,
    mocked: isMocked,
    notes: typeof entry.notes === "string" ? entry.notes : "",
    noteImages: Array.isArray(entry.noteImages) ? entry.noteImages : [],
  };
}

/**
 * Normalizes an entire syllabus dictionary (e.g. `ssc_syllabus` or `ssc_cpo_topic_completion`).
 */
export function normalizeSyllabusDictionary(rawDict) {
  const unwrapped = unwrapStudyValue("ssc_syllabus", rawDict);
  if (!unwrapped || typeof unwrapped !== "object" || Array.isArray(unwrapped)) return {};
  const result = {};
  for (const [topicKey, rawVal] of Object.entries(unwrapped)) {
    if (!topicKey || topicKey === "lastUpdatedAt" || topicKey === "updatedAt") continue;
    const norm = normalizeSyllabusTopicEntry(rawVal);
    if (
      norm &&
      (norm.covered ||
        norm.revised ||
        norm.mocked ||
        (norm.notes && norm.notes.trim()) ||
        (Array.isArray(norm.noteImages) && norm.noteImages.length > 0) ||
        norm.mockScore != null)
    ) {
      result[topicKey] = norm;
    }
  }
  return result;
}

/**
 * Computes a numerical richness score for any study state snapshot so we can always
 * identify the richest backup and prevent empty/1-mock states from overwriting real study progress.
 */
export function computeStudyDataRichnessScore(rawState) {
  if (!rawState || typeof rawState !== "object") {
    return {
      score: 0,
      syllabusCount: 0,
      cglSyllabusCount: 0,
      cpoSyllabusCount: 0,
      mocksCount: 0,
      tasksCount: 0,
      sessionsCount: 0,
      draftsCount: 0,
      notesCount: 0,
      goalsCount: 0,
    };
  }

  const state = rawState.state && typeof rawState.state === "object" ? { ...rawState, ...rawState.state } : rawState;
  const cglSyl = normalizeSyllabusDictionary(state.ssc_syllabus || state.ssc_syllabus_progress || state.syllabus);
  const cpoSyl = normalizeSyllabusDictionary(state.ssc_cpo_topic_completion || state.ssc_cpo_syllabus || state.cpo_syllabus);

  // Also count any top-level topic keys if present in uncleaned raw state
  let looseTopicCount = 0;
  for (const [k, v] of Object.entries(state)) {
    if (/^(quant|reasoning|english|ga)[_-]/i.test(k) || /^cpo_2025_/i.test(k)) {
      const norm = normalizeSyllabusTopicEntry(v);
      if (norm && (norm.covered || norm.revised || norm.mocked || norm.notes)) {
        looseTopicCount++;
      }
    }
  }

  const cglSyllabusCount = Object.values(cglSyl).filter((t) => t && (t.covered || t.revised || t.mocked || t.notes)).length;
  const cpoSyllabusCount = Object.values(cpoSyl).filter((t) => t && (t.covered || t.revised || t.mocked || t.notes)).length;
  const syllabusCount = cglSyllabusCount + cpoSyllabusCount + looseTopicCount;

  const mocksArr = unwrapStudyValue("ssc_mocks", state.ssc_mocks || state.ssc_mock_logs || state.attempts || []);
  const fullMocksArr = unwrapStudyValue("ssc_full_mock_v2", state.ssc_full_mock_v2 || state.ssc_full_length_mocks || []);
  const mocksCount = (Array.isArray(mocksArr) ? mocksArr.length : 0) + (Array.isArray(fullMocksArr) ? fullMocksArr.length : 0);

  const tasksArr = unwrapStudyValue("ssc_tasks", state.ssc_tasks || state.studyScheduleSlots || []);
  const tasksCount = Array.isArray(tasksArr) ? tasksArr.length : 0;

  const sessionsArr = unwrapStudyValue("ssc_sessions", state.ssc_sessions || state.focusSessions || []);
  const sessionsCount = Array.isArray(sessionsArr) ? sessionsArr.length : 0;

  const draftsArr = unwrapStudyValue("ssc_all_quiz_drafts", state.ssc_all_quiz_drafts || state.ssc_quiz_drafts || state.activeDrafts || []);
  const pausedObj = unwrapStudyValue("ssc_paused_quizzes_v2", state.ssc_paused_quizzes_v2 || {});
  const draftsCount =
    (Array.isArray(draftsArr) ? draftsArr.length : 0) +
    (pausedObj && typeof pausedObj === "object" && !Array.isArray(pausedObj) ? Object.keys(pausedObj).length : 0);

  const topicNotesObj = unwrapStudyValue("ssc_topic_notes", state.ssc_topic_notes || {});
  const notesCount = topicNotesObj && typeof topicNotesObj === "object" ? Object.keys(topicNotesObj).length : 0;

  const goalsObj = unwrapStudyValue("ssc_goals_v1", state.ssc_goals_v1 || state.dailyGoals || {});
  const goalsCount = goalsObj && typeof goalsObj === "object" ? Object.keys(goalsObj).length : 0;

  // Weighted score prioritizing syllabus coverage, completed mocks, study sessions, tasks, notes, and goals
  const score =
    syllabusCount * 25 +
    mocksCount * 20 +
    sessionsCount * 10 +
    tasksCount * 10 +
    notesCount * 15 +
    goalsCount * 8 +
    draftsCount * 5;

  return {
    score,
    syllabusCount,
    cglSyllabusCount,
    cpoSyllabusCount,
    mocksCount,
    tasksCount,
    sessionsCount,
    draftsCount,
    notesCount,
    goalsCount,
    valueOf() {
      return score;
    },
    [Symbol.toPrimitive]() {
      return score;
    },
  };
}

function normTopicSlug(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/^\[ssc\s+(?:cgl|cpo)\]\s*/i, "")
    .replace(/^[a-z0-9]{2,6}\s*-\s*/i, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Reconciles and recomputes all progress summaries (`ssc_syllabus`, `ssc_cpo_topic_completion`,
 * `ssc_streak_log`, `ssc_3hr_focus_days`) from raw/restored study keys so Dashboard, Subjects,
 * and Syllabus immediately show 100% accurate percentages in 0ms without requiring a page reload.
 */
export function recomputeAllProgressSummaries(stateObj) {
  if (!stateObj || typeof stateObj !== "object") return stateObj;

  try {
    const cglSyl = normalizeSyllabusDictionary(stateObj.ssc_syllabus || {});
    const cpoSyl = normalizeSyllabusDictionary(stateObj.ssc_cpo_topic_completion || {});
    const topicNotes =
      stateObj.ssc_topic_notes && typeof stateObj.ssc_topic_notes === "object" && !Array.isArray(stateObj.ssc_topic_notes)
        ? stateObj.ssc_topic_notes
        : {};
    const mocks = Array.isArray(stateObj.ssc_mocks) ? stateObj.ssc_mocks : [];
    const tasks = Array.isArray(stateObj.ssc_tasks)
      ? stateObj.ssc_tasks.filter((t) => t && !t.archived && (t.status === "completed" || t.completed === true || t.done === true))
      : [];

    // Merge topicNotes into cglSyl & cpoSyl
    for (const [tid, nObj] of Object.entries(topicNotes)) {
      if (!nObj || typeof nObj !== "object") continue;
      const notesText = typeof nObj.notes === "string" ? nObj.notes : typeof nObj.content === "string" ? nObj.content : "";
      const noteImgs = Array.isArray(nObj.noteImages) ? nObj.noteImages : [];
      if (notesText || noteImgs.length > 0) {
        cglSyl[tid] = {
          covered: false,
          revised: false,
          mocked: false,
          ...(cglSyl[tid] || {}),
          notes: cglSyl[tid]?.notes || notesText,
          noteImages: Array.isArray(cglSyl[tid]?.noteImages) && cglSyl[tid].noteImages.length > 0 ? cglSyl[tid].noteImages : noteImgs,
        };
      }
    }

    const sylMap = typeof window !== "undefined" ? window.__APEX_SYLLABUS_MAP__ : null;
    if (sylMap && sylMap.cgl) {
      // Build topic-name lookup from CGL syllabus dictionary so progress ticks stay canonical
      const topicProgressBySubAndName = {};
      const recordByTopicName = (subId, tName, entry) => {
        if (!subId || !tName || !entry) return;
        const norm = normTopicSlug(tName);
        if (!norm) return;
        const key = `${subId}::${norm}`;
        const prev = topicProgressBySubAndName[key] || {};
        topicProgressBySubAndName[key] = {
          ...prev,
          ...entry,
          covered:
            prev.covered === true || entry.covered === true
              ? true
              : prev.covered === "half" || entry.covered === "half"
              ? "half"
              : false,
          revised: Boolean(prev.revised || entry.revised),
          mocked: Boolean(prev.mocked || entry.mocked),
          mockScore:
            prev.mockScore != null || entry.mockScore != null
              ? Math.max(Number(prev.mockScore) || 0, Number(entry.mockScore) || 0)
              : null,
          notes: prev.notes || entry.notes || "",
          noteImages:
            Array.isArray(prev.noteImages) && prev.noteImages.length > 0
              ? prev.noteImages
              : Array.isArray(entry.noteImages)
              ? entry.noteImages
              : [],
        };
      };

      for (const examKey of ["cgl", "cpo"]) {
        const examSyl = sylMap[examKey] || {};
        const dict = examKey === "cpo" ? cpoSyl : cglSyl;
        for (const subId of ["quant", "english", "reasoning", "ga"]) {
          const headings = examSyl[subId] || [];
          for (const h of headings) {
            const topics = h.topics || [];
            for (let i = 0; i < topics.length; i++) {
              const tName = topics[i];
              const canonicalId = `${subId}-${h.id}-${i}`;
              const cleanSlug = String(tName || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
              const altId = `${subId}_${String(h.id || "general").toLowerCase()}_${cleanSlug}`;
              const legacyId = `${subId}__${h.id || "general"}__${cleanSlug}`;
              const found =
                dict[canonicalId] ||
                dict[altId] ||
                dict[legacyId] ||
                cglSyl[canonicalId] ||
                cglSyl[altId] ||
                cglSyl[legacyId] ||
                cpoSyl[canonicalId] ||
                cpoSyl[altId] ||
                cpoSyl[legacyId];
              if (found) {
                recordByTopicName(subId, tName, found);
              }
            }
          }
        }
      }

      // Also fold completed tasks and completed mocks into topicProgressBySubAndName
      for (const t of tasks) {
        const subId = String(t.subject_id || t.subjectId || "").toLowerCase();
        const tName = t.topic || t.title;
        if (!subId || !tName) continue;
        const patch = {};
        const tDate = t.completed_date || (t.completed_at ? String(t.completed_at).slice(0, 10) : null) || t.date;
        if (t.type === "study" || !t.type) {
          patch.covered = true;
          if (tDate) patch.covered_date = tDate;
        } else if (t.type === "revision" || t.type === "revise") {
          patch.revised = true;
          if (tDate) patch.revised_date = tDate;
        } else if (t.type === "quiz" || t.type === "mock") {
          patch.mocked = true;
          if (tDate) patch.mocked_date = tDate;
        }
        recordByTopicName(subId, tName, patch);
      }

      for (const m of mocks) {
        if (!m || typeof m !== "object") continue;
        const subId = String(m.subject_id || m.subjectId || "").toLowerCase();
        const tName = m.topic || m.topicName;
        if (!subId || !tName) continue;
        recordByTopicName(subId, tName, {
          mocked: true,
          mocked_date: m.date || (m.created_at ? String(m.created_at).slice(0, 10) : undefined),
          mockScore: Number(m.accuracy) || 0,
        });
      }

      // Write canonical IDs back into both cglSyl and cpoSyl
      for (const examKey of ["cgl", "cpo"]) {
        const examSyl = sylMap[examKey] || {};
        const targetDict = examKey === "cpo" ? cpoSyl : cglSyl;
        for (const subId of ["quant", "english", "reasoning", "ga"]) {
          const headings = examSyl[subId] || [];
          for (const h of headings) {
            const topics = h.topics || [];
            for (let i = 0; i < topics.length; i++) {
              const tName = topics[i];
              const canonicalId = `${subId}-${h.id}-${i}`;
              const norm = normTopicSlug(tName);
              const byName = topicProgressBySubAndName[`${subId}::${norm}`];
              const existing = targetDict[canonicalId];
              if (byName || existing) {
                const combined = {
                  ...(byName || {}),
                  ...(existing || {}),
                  covered:
                    existing?.covered === true || byName?.covered === true
                      ? true
                      : existing?.covered === "half" || byName?.covered === "half"
                      ? "half"
                      : false,
                  revised: Boolean(existing?.revised || byName?.revised),
                  mocked: Boolean(existing?.mocked || byName?.mocked),
                };
                if (
                  combined.covered ||
                  combined.revised ||
                  combined.mocked ||
                  (combined.notes && combined.notes.trim()) ||
                  (Array.isArray(combined.noteImages) && combined.noteImages.length > 0) ||
                  combined.mockScore != null
                ) {
                  targetDict[canonicalId] = combined;
                }
              }
            }
          }
        }
      }
    }

    if (Object.keys(cglSyl).length > 0 || stateObj.ssc_syllabus !== undefined) {
      stateObj.ssc_syllabus = { ...(stateObj.ssc_syllabus || {}), ...cglSyl };
    }
    if (Object.keys(cpoSyl).length > 0 || stateObj.ssc_cpo_topic_completion !== undefined) {
      stateObj.ssc_cpo_topic_completion = { ...(stateObj.ssc_cpo_topic_completion || {}), ...cpoSyl };
    }
  } catch (err) {
    console.debug("[progressFilter] recomputeAllProgressSummaries notice:", err);
  }

  return stateObj;
}

/**
 * Filters any raw payload (JSON upload, cloud sync, snapshot) to guarantee that ONLY user study progress
 * (ticks, revised status, session durations, tasks, quiz attended, quiz drafts, stats, goals, mistakes, streak)
 * is restored, while keeping the default syllabus structure, subjects, and app UI pristine.
 *
 * Also unwraps nested Firestore payloads, normalizes legacy key aliases, and folds any loose top-level
 * syllabus topic keys (`quant-...`, `english-...`, `reasoning-...`, `ga-...`, `cpo_2025_...`) into
 * `ssc_syllabus` and `ssc_cpo_topic_completion` so Dashboard and Syllabus immediately display 100% of restored progress.
 */
export function filterProgressOnly(rawData, { allowEphemeral = false } = {}) {
  if (!rawData || typeof rawData !== "object") return {};

  // 0. Flatten any top-level wrapper dictionaries (state, data, payload, raw, cleanedData, studyData)
  let sourceData = { ...rawData };
  for (const wrapKey of ["raw", "cleanedData", "studyData", "data", "payload", "state"]) {
    if (sourceData[wrapKey]) {
      const inner = unwrapStudyValue(wrapKey, sourceData[wrapKey]);
      if (inner && typeof inner === "object" && !Array.isArray(inner)) {
        sourceData = { ...inner, ...sourceData };
        delete sourceData[wrapKey];
      }
    }
  }

  const cleaned = {};
  const foldedSyllabus = {};
  const foldedCpoSyllabus = {};
  const tombstones = getDiscardedQuizTombstones(sourceData);

  let timerDiscardedAt = 0;
  if (typeof localStorage !== "undefined") {
    try {
      timerDiscardedAt = Number(localStorage.getItem("ssc_timer_discarded_at") || 0);
    } catch {}
  }
  if (!timerDiscardedAt && sourceData.ssc_timer_discarded_at) {
    timerDiscardedAt = Number(sourceData.ssc_timer_discarded_at || 0);
  }

  for (let [key, rawValue] of Object.entries(sourceData)) {
    if (rawValue === undefined || rawValue === null) continue;
    if (["raw", "cleanedData", "studyData", "data", "payload", "state"].includes(key)) continue;

    // 1. Fold any loose top-level topic progress keys into ssc_syllabus / ssc_cpo_topic_completion
    if (/^(quant|reasoning|english|ga)[_-]/i.test(key) || /^cpo_2025_/i.test(key)) {
      const normTopic = normalizeSyllabusTopicEntry(rawValue);
      if (
        normTopic &&
        (normTopic.covered ||
          normTopic.revised ||
          normTopic.mocked ||
          (normTopic.notes && normTopic.notes.trim()) ||
          (Array.isArray(normTopic.noteImages) && normTopic.noteImages.length > 0) ||
          normTopic.mockScore != null)
      ) {
        foldedSyllabus[key] = normTopic;
        if (/cpo/i.test(key)) {
          foldedCpoSyllabus[key] = normTopic;
        }
      }
      continue;
    }

    // Ignore test seed keys like topic_0..topic_1999
    if (/^topic_\d+$/i.test(key)) {
      continue;
    }

    // 2. Check alias mapping
    const targetKey = KEY_ALIASES[key] || key;

    // Reject structural overrides that overwrite the default syllabus
    if (FORBIDDEN_STRUCTURAL_KEYS.has(targetKey) || FORBIDDEN_STRUCTURAL_KEYS.has(key)) continue;

    // Reject ephemeral runtime keys by default to prevent ghost timers & discarded quiz popups
    if (!allowEphemeral && (EPHEMERAL_RUNTIME_KEYS.has(targetKey) || EPHEMERAL_RUNTIME_KEYS.has(key))) {
      continue;
    }

    // Unwrap stringified JSON or { key, value } wrappers
    let value = JSON_COLLECTION_KEYS.has(targetKey) ? unwrapStudyValue(targetKey, rawValue) : rawValue;
    if (value === undefined || value === null) continue;

    // Never restore discarded timers or paused timers from previous sessions
    if (targetKey === "ssc_active_timer" || targetKey === "ssc_focus_timer_state") {
      if (timerDiscardedAt > 0) continue;
      if (value && typeof value === "object") {
        if (value.isPaused || !value.isRunning) continue;
        const timerTime = value.updatedAt || value.startTime || 0;
        if (Date.now() - timerTime > 3 * 60 * 60 * 1000) continue;
      }
    }

    // Normalize syllabus dictionaries and merge when aliases map to the same canonical key
    if (targetKey === "ssc_syllabus" || targetKey === "ssc_cpo_topic_completion") {
      const normDict = normalizeSyllabusDictionary(value);
      cleaned[targetKey] = {
        ...(cleaned[targetKey] && typeof cleaned[targetKey] === "object" ? cleaned[targetKey] : {}),
        ...normDict,
      };
      continue;
    }

    // Filter array collections to strictly exclude tombstoned/discarded items and merge aliases
    if (TOMBSTONE_FILTERED_ARRAY_KEYS.has(targetKey)) {
      if (!Array.isArray(value)) continue;
      const filteredArr = value.filter((item) => !isItemStaleOrDiscarded(item, tombstones));
      if (Array.isArray(cleaned[targetKey]) && cleaned[targetKey].length > 0) {
        const byId = new Map();
        for (const item of [...cleaned[targetKey], ...filteredArr]) {
          const itemKey = item?.id || item?.sessionId || item?.quizId || item?.questionId || JSON.stringify(item);
          byId.set(String(itemKey), item);
        }
        cleaned[targetKey] = Array.from(byId.values());
      } else {
        cleaned[targetKey] = filteredArr;
      }
      continue;
    }

    // Filter paused quizzes dictionary to strictly exclude discarded items (checking both key and value)
    if ((targetKey === "ssc_paused_quizzes_v2" || targetKey === "ssc_paused_quizzes_by_subject") && value && typeof value === "object" && !Array.isArray(value)) {
      const cleanMap = { ...(cleaned[targetKey] && typeof cleaned[targetKey] === "object" ? cleaned[targetKey] : {}) };
      for (const [k, sess] of Object.entries(value)) {
        if (sess && !isItemStaleOrDiscarded(sess, tombstones, k)) {
          cleanMap[k] = sess;
        }
      }
      cleaned[targetKey] = cleanMap;
      continue;
    }

    // Filter out obsolete hardcoded avatars
    if (targetKey === "ssc_profile_photo" && typeof value === "string") {
      if (value.includes("default-profile-avatar.svg") || value.includes("angel")) {
        continue;
      }
    }

    // Don't let an empty alias overwrite an already-populated canonical key
    if (cleaned[targetKey] !== undefined) {
      if (Array.isArray(value) && value.length === 0 && Array.isArray(cleaned[targetKey]) && cleaned[targetKey].length > 0) {
        continue;
      }
      if (typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0 && typeof cleaned[targetKey] === "object" && Object.keys(cleaned[targetKey]).length > 0) {
        continue;
      }
    }

    cleaned[targetKey] = value;
  }

  // Merge any folded top-level topic keys into ssc_syllabus and ssc_cpo_topic_completion
  if (Object.keys(foldedSyllabus).length > 0) {
    cleaned.ssc_syllabus = {
      ...foldedSyllabus,
      ...(cleaned.ssc_syllabus && typeof cleaned.ssc_syllabus === "object" ? cleaned.ssc_syllabus : {}),
    };
  }
  if (Object.keys(foldedCpoSyllabus).length > 0) {
    cleaned.ssc_cpo_topic_completion = {
      ...foldedCpoSyllabus,
      ...(cleaned.ssc_cpo_topic_completion && typeof cleaned.ssc_cpo_topic_completion === "object" ? cleaned.ssc_cpo_topic_completion : {}),
    };
  }

  // Keep ssc_all_quiz_drafts and ssc_quiz_drafts synchronized
  if (Array.isArray(cleaned.ssc_all_quiz_drafts) || Array.isArray(cleaned.ssc_quiz_drafts)) {
    const drafts =
      Array.isArray(cleaned.ssc_all_quiz_drafts) && cleaned.ssc_all_quiz_drafts.length > 0
        ? cleaned.ssc_all_quiz_drafts
        : Array.isArray(cleaned.ssc_quiz_drafts)
        ? cleaned.ssc_quiz_drafts
        : [];
    cleaned.ssc_all_quiz_drafts = drafts;
    cleaned.ssc_quiz_drafts = drafts;
  }

  // Keep ssc_paused_quizzes_v2 and ssc_all_paused_quizzes synchronized
  if (cleaned.ssc_paused_quizzes_v2 && typeof cleaned.ssc_paused_quizzes_v2 === "object" && !Array.isArray(cleaned.ssc_paused_quizzes_v2)) {
    if (!Array.isArray(cleaned.ssc_all_paused_quizzes) || cleaned.ssc_all_paused_quizzes.length === 0) {
      cleaned.ssc_all_paused_quizzes = Object.values(cleaned.ssc_paused_quizzes_v2);
    }
  } else if (Array.isArray(cleaned.ssc_all_paused_quizzes) && cleaned.ssc_all_paused_quizzes.length > 0) {
    const mapFromArr = {};
    cleaned.ssc_all_paused_quizzes.forEach((item, idx) => {
      if (item && typeof item === "object") {
        const id = String(item.id || item.sessionId || item.quizId || item.topic || `paused_${idx}`);
        mapFromArr[id] = item;
      }
    });
    cleaned.ssc_paused_quizzes_v2 = mapFromArr;
  }

  // Preserve tombstone markers and authoritative timestamps so they persist across local and cloud environments
  if (Object.keys(tombstones).length > 0) {
    cleaned.ssc_discarded_quizzes = tombstones;
    cleaned.ssc_deleted_ids = tombstones;
    cleaned.deletedIds = tombstones;
  }
  if (timerDiscardedAt > 0) {
    cleaned.ssc_timer_discarded_at = timerDiscardedAt;
  }

  recomputeAllProgressSummaries(cleaned);

  return cleaned;
}

const PROTECTED_AUTH_IDENTITY_KEYS = new Set([
  "ssc_user_name",
  "ssc_user_name_updated_at",
  "ssc_is_custom_name",
  "ssc_user_photo",
  "ssc_profile_photo",
  "ssc_profile_photo_updated_at",
  "ssc_google_email",
  "ssc_profile_v1",
  "apex_surge_cached_session",
  "apex_cached_user",
  "ssc_cached_user",
  "theme",
  "flowtime_display_mode",
  "flowtime_brightness",
]);

/**
 * Wipes all local storage, IndexedDB, localforage, and in-memory caches.
 * Cleans out any stale uploaded JSON data or previous session artifacts.
 */
export async function clearAllAppLocalData(options = {}) {
  const { preserveAuth = false } = options || {};
  try {
    if (typeof window !== "undefined") {
      window.__APEX_IS_RESTORING__ = true;
    }
    const { idbStore, memoryCache, cancelAllPendingStorageWrites } = await resolveStorageRefsAsync();
    try {
      if (typeof cancelAllPendingStorageWrites === "function") {
        cancelAllPendingStorageWrites();
      }
    } catch {}

    // 1. Preserve auth/profile keys if requested so the user stays signed into a fresh app
    const preserved = {};
    if (preserveAuth && typeof localStorage !== "undefined") {
      for (const k of PROTECTED_AUTH_IDENTITY_KEYS) {
        try {
          const val = localStorage.getItem(k);
          if (val !== null && val !== undefined) {
            preserved[k] = val;
          }
        } catch {}
      }
    }

    // 2. Wipe in-memory synchronous cache
    if (memoryCache && typeof memoryCache.clear === "function") {
      memoryCache.clear();
    }

    // 3. Wipe browser localStorage
    if (typeof localStorage !== "undefined") {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (preserveAuth && (PROTECTED_AUTH_IDENTITY_KEYS.has(k) || k.startsWith("firebase:"))) {
          continue;
        }
        if (
          k.startsWith("ssc_") ||
          k.startsWith("flowtime_") ||
          k.startsWith("apex_") ||
          k.startsWith("guest_") ||
          k === "activeQuizSession" ||
          k === "quiz_progress" ||
          k === "lastUpdatedAt" ||
          k === "deletedIds" ||
          k === "custom_question_overrides"
        ) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => {
        try {
          localStorage.removeItem(k);
        } catch {}
      });
      try {
        localStorage.removeItem("ssc_offline_auth");
        localStorage.removeItem("apex_surge_master_active");
        localStorage.removeItem("apex_surge_local_snapshots");
        localStorage.removeItem("apex_local_version_vault_v1");
        localStorage.removeItem("apex_surge_last_updated");
      } catch {}

      // Restore preserved auth keys if needed
      if (preserveAuth) {
        for (const [k, v] of Object.entries(preserved)) {
          try {
            localStorage.setItem(k, v);
            if (memoryCache && typeof memoryCache.set === "function") {
              try {
                memoryCache.set(k, JSON.parse(v));
              } catch {
                memoryCache.set(k, v);
              }
            }
          } catch {}
        }
      }
    }

    // 4. Wipe browser sessionStorage (do NOT set ssc_explicitly_logged_out when preserving auth)
    if (typeof sessionStorage !== "undefined") {
      try {
        sessionStorage.clear();
      } catch {}
    }

    // 5. Wipe IndexedDB & localforage instances
    if (idbStore && typeof idbStore.clear === "function") {
      await idbStore.clear().catch(() => {});
    }
    if (localforage && typeof localforage.clear === "function") {
      await localforage.clear().catch(() => {});
    }

    // 6. Explicitly seed empty clean collections into memoryCache & localStorage so all pages render 0 ticks/progress immediately
    const cleanEmptyState = {
      ssc_syllabus: {},
      ssc_cpo_topic_completion: {},
      ssc_sessions: [],
      ssc_tasks: [],
      ssc_mocks: [],
      ssc_full_mock_v2: [],
      ssc_full_length_mocks: [],
      ssc_goals_v1: {},
      ssc_custom_goals_v1: {},
      ssc_goal_overrides: {},
      ssc_goal_daily_notes_v1: {},
      ssc_mistakes: [],
      ssc_deleted_items_v1: [],
      ssc_stats_archived_activity_v1: [],
      ssc_paused_quizzes_v2: {},
      ssc_all_paused_quizzes: [],
      ssc_paused_quizzes_by_subject: {},
      ssc_active_quiz_v2: null,
      ssc_quiz_drafts: [],
      ssc_all_quiz_drafts: [],
      ssc_topic_notes: {},
      ssc_bookmarked_questions: [],
      ssc_quiz_scores: {},
      ssc_study_history: [],
      ssc_daily_logs: [],
      ssc_streak_log: [],
      ssc_3hr_focus_days: [],
      ssc_used_questions: {},
      ssc_folders: [],
      ssc_upcoming_mocks: [],
      ssc_distractions: [],
    };
    for (const [k, emptyVal] of Object.entries(cleanEmptyState)) {
      if (memoryCache && typeof memoryCache.set === "function") {
        memoryCache.set(k, emptyVal);
      }
      if (typeof localStorage !== "undefined" && k !== "ssc_deleted_items_v1") {
        try {
          localStorage.setItem(k, JSON.stringify(emptyVal));
        } catch {}
      }
    }

    // 7. Notify all listeners
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ssc-storage"));
      window.dispatchEvent(new Event("storage"));
    }
  } catch (err) {
    console.warn("clearAllAppLocalData error:", err);
  }
}

/**
 * Complete app reset:
 * 1. Locks beforeunload/pagehide flushes (`window.__APEX_IS_RESTORING__ = true`)
 * 2. Cancels any pending auto-sync or localStorage debounce timers
 * 3. Wipes local Express server backup (`/api/user-backup`)
 * 4. Clears cloud study records & sets persistent isReset flag in Firestore for the profile
 * 5. Clears all local storage, IndexedDB, local snapshots, and in-memory cache (while keeping the user signed in!)
 * 6. Sets local persistent reset timestamp so old cloud backups are never auto-restored on reload
 * 7. Navigates to "/" and reloads into a 100% fresh application with 0 ticks, 0 progress, and 0 data
 */
export async function executeCompleteAppReset() {
  const resetTimestamp = Date.now();
  try {
    if (typeof window !== "undefined") {
      window.__APEX_IS_RESTORING__ = true;
      window.__APEX_IS_RESETTING__ = true;
    }

    const { memoryCache, cancelAllPendingStorageWrites } = await resolveStorageRefsAsync();
    try {
      if (typeof cancelAllPendingStorageWrites === "function") {
        cancelAllPendingStorageWrites();
      }
    } catch {}

    // 1. Cancel pending cloud sync
    try {
      const { cancelScheduledCloudSync } = await import("./cloudSyncManager");
      cancelScheduledCloudSync();
    } catch {}

    // 2. Wipe local Express server backup (/api/user-backup)
    if (typeof window !== "undefined" && typeof fetch === "function") {
      await Promise.all([
        fetch("/api/user-backup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isReset: true, force: true, state: {} }),
        }).catch(() => {}),
        fetch("/api/user-backup", { method: "DELETE" }).catch(() => {}),
      ]);
    }

    // 3. Clear cloud study records for logged-in profile and set persistent isReset flag
    try {
      const { auth, db } = await import("./firebase");
      const currentUser = auth?.currentUser;
      const cachedUid =
        currentUser?.uid ||
        (() => {
          try {
            const raw = typeof localStorage !== "undefined" ? localStorage.getItem("apex_surge_cached_session") : null;
            return raw ? JSON.parse(raw)?.uid : null;
          } catch {
            return null;
          }
        })();

      if (cachedUid && cachedUid !== "local-guest-user" && db) {
        const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
        const resetDocPayload = {
          userId: cachedUid,
          userEmail: currentUser?.email || "",
          state: {},
          isReset: true,
          resetAt: serverTimestamp(),
          resetAtTimestamp: resetTimestamp,
          lastUpdatedAt: resetTimestamp,
          apex_surge_last_updated: resetTimestamp,
          clientUpdatedAt: new Date(resetTimestamp).toISOString(),
          deviceTimestamp: resetTimestamp,
        };
        const emptyStudyPayload = {
          isReset: true,
          resetAtTimestamp: resetTimestamp,
          lastUpdatedAt: resetTimestamp,
          ssc_syllabus: {},
          ssc_cpo_topic_completion: {},
          ssc_sessions: [],
          ssc_tasks: [],
          ssc_mocks: [],
          ssc_full_mock_v2: [],
          ssc_goals_v1: {},
          ssc_mistakes: [],
          ssc_paused_quizzes_v2: {},
          ssc_all_paused_quizzes: [],
          ssc_quiz_drafts: [],
          ssc_all_quiz_drafts: [],
          activeDrafts: [],
          quizScores: {},
          subjectCompletion: {},
          studyStatistics: {},
        };

        await Promise.race([
          Promise.all([
            setDoc(doc(db, "users", cachedUid, "appState", "master"), resetDocPayload),
            setDoc(doc(db, "users", cachedUid, "appState", "current"), resetDocPayload),
            setDoc(doc(db, "users", cachedUid, "studyData", "progress"), emptyStudyPayload),
            setDoc(doc(db, "users", cachedUid, "studyData", "activeDrafts"), emptyStudyPayload),
            setDoc(doc(db, "users", cachedUid, "studyData", "attempts"), emptyStudyPayload),
            setDoc(doc(db, "users", cachedUid, "studyData", "studyData"), resetDocPayload),
            setDoc(doc(db, "users", cachedUid, "study_data", "main"), resetDocPayload),
            setDoc(
              doc(db, "users", cachedUid),
              {
                isReset: true,
                resetAtTimestamp: resetTimestamp,
                lastUpdatedAt: resetTimestamp,
                quizScores: {},
                subjectCompletion: {},
                studyStatistics: {},
              },
              { merge: true }
            ),
          ]),
          new Promise((resolve) => setTimeout(resolve, 2000)),
        ]).catch((cloudResetErr) => {
          console.warn("Cloud profile reset record notice:", cloudResetErr);
        });
      }
    } catch (cloudErr) {
      console.warn("Cloud reset step notice:", cloudErr);
    }

    // 4. Wipe all local caches, localStorage, and IndexedDB while keeping user authenticated
    await clearAllAppLocalData({ preserveAuth: true });

    // 5. Set persistent reset markers so old cloud snapshots are never re-imported
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("apex_surge_reset_flag", "true");
      localStorage.setItem("apex_surge_last_reset_time", String(resetTimestamp));
      localStorage.setItem("lastUpdatedAt", String(resetTimestamp));
      localStorage.setItem("apex_surge_last_updated", String(resetTimestamp));
    }
    if (memoryCache && typeof memoryCache.set === "function") {
      memoryCache.set("lastUpdatedAt", resetTimestamp);
      memoryCache.set("apex_surge_last_updated", String(resetTimestamp));
    }
  } catch (e) {
    console.error("executeCompleteAppReset error:", e);
  } finally {
    if (typeof window !== "undefined") {
      window.__APEX_IS_RESTORING__ = true;
      window.location.replace("/");
    }
  }
}


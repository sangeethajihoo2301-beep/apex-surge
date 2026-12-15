import localforage from "localforage";
import { idbStore, memoryCache } from "./StorageManager.js";
import { computeStreak } from "./storage.js";

export const USER_STUDY_KEYS = [
  // Dashboard & Activity
  "ssc_tasks",
  "ssc_sessions",
  "ssc_streak",
  "ssc_streak_log",
  "ssc_distractions",
  "ssc_3hr_focus_days",
  "ssc_active_timer",
  "ssc_pomodoro_stats",
  "ssc_strict_mode",
  "ssc_strict_min",

  // Subjects & Topics & Custom Edits
  "ssc_custom_subjects_v1",
  "ssc_custom_subjects",
  "ssc_topic_orders",
  "ssc_renamed_subjects",
  "ssc_renamed_topic_aliases",
  "ssc_subject_colors",
  "ssc_topic_notes",

  // Syllabus & Chapters
  "ssc_custom_syllabus_v1",
  "ssc_custom_syllabus",
  "ssc_syllabus",
  "ssc_cpo_topic_completion",
  "ssc_selected_exam",
  "ssc_quiz_default_to_exam",
  "ssc_syllabus_custom",

  // Statistics & Mock Tests
  "ssc_mocks",
  "ssc_mock_results_v2",
  "ssc_mock_results",
  "ssc_upcoming_mocks",
  "ssc_full_length_mocks",
  "ssc_full_mock_v2",
  "ssc_fullmock_draft",
  "ssc_fullmock_session",
  "ssc_active_mock",
  "ssc_mock_folders_v1",

  // Quizzes & Drafts
  "ssc_all_quiz_drafts",
  "ssc_quiz_drafts",
  "ssc_all_paused_quizzes",
  "ssc_paused_quizzes_v2",
  "ssc_paused_quizzes_by_subject",
  "ssc_active_quiz_sessions_v1",
  "ssc_active_quiz_session",
  "activeQuizSession",
  "ssc_quiz_session",
  "ssc_used_questions",

  // Calculation Engine & Speed Math
  "ssc_calc_mistakes_v1",
  "ssc_calc_stats_v1",
  "ssc_calc_sessions_v1",
  "ssc_calc_custom_presets_v1",
  "ssc_calc_history_v1",
  "ssc_calc_daily_used_v1",
  "ssc_speedmath_configs_v1",
  "ssc_speedmath_history_v1",

  // Goals & Targets & Schedule
  "ssc_goals_v1",
  "ssc_goals_v1_template",
  "ssc_goals_v1_template_versions",
  "ssc_custom_goals_v1",
  "ssc_goal_overrides",
  "ssc_study_plan_v1",
  "goal_reminders_enabled",
  "ssc_reminders_db",

  // Revision, Flashcards, Notebook & Mistakes
  "ssc_mistakes",
  "ssc_mistake_notebook_v1",
  "ssc_pinned_questions",
  "ssc_flashcards_v1",
  "ssc_notes_v1",
  "ssc_groups",
  "ssc_group_posts",
  "ssc_deleted_items_v1",

  // Authoritative Timestamps & Tombstones
  "lastUpdatedAt",
  "apex_surge_last_updated",
  "deletedIds",
  "ssc_deleted_ids",
  "ssc_discarded_quizzes",

  // User Profile, Themes & Preferences
  "ssc_user_name",
  "ssc_profile_photo",
  "apex_surge_user_profile",
  "flowtime_theme",
  "flowtime_vibe",
  "GROQ_API_KEY",
  "groqApiKey",
  "apex_ai_groq_key",
];

const STATEFUL_COLLECTION_KEYS = new Set([
  "ssc_all_quiz_drafts",
  "ssc_quiz_drafts",
  "ssc_all_paused_quizzes",
  "ssc_paused_quizzes_v2",
  "ssc_paused_quizzes_by_subject",
  "ssc_tasks",
  "ssc_mistakes",
  "ssc_sessions",
  "ssc_mocks",
  "ssc_full_mock_v2",
  "ssc_bookmarked_questions",
  "ssc_deleted_ids",
  "ssc_discarded_quizzes",
  "deletedIds",
]);

// Auto-sanitize legacy bloated circular master states while preserving user snapshots
(async function autoSanitizeBloat() {
  try {
    if (typeof window !== "undefined") {
      localforage.removeItem("apex_surge_master_active").catch(() => {});
      if (idbStore) {
        idbStore.removeItem("apex_surge_master_active").catch(() => {});
      }
      localStorage.removeItem("apex_surge_master_active");
    }
  } catch {}
})();

/**
 * Fast string cleaner: strips heavy redundant circular snapshot clones while preserving all user data
 */
function cleanVal(v, keyName = "") {
  if (typeof v === "string") {
    // Preserve profile photo image data URLs (up to 2MB)
    if (keyName === "ssc_profile_photo") {
      return v.length > 2000000 ? "" : v;
    }
    return v;
  }
  if (Array.isArray(v)) {
    return v.map((item) => cleanVal(item, keyName));
  }
  if (v !== null && typeof v === "object") {
    const o = {};
    for (const k in v) {
      // Exclude heavy recursive snapshot clones
      if (
        k === "apex_surge_local_snapshots" ||
        k === "apex_surge_master_active" ||
        k === "rawBlobs"
      ) {
        continue;
      }
      o[k] = cleanVal(v[k], k);
    }
    return o;
  }
  return v;
}

/**
 * Synchronous instant clean backup generator (0ms execution time from localStorage)
 * Exhaustively captures all defined study keys and any dynamic ssc_/flowtime_/apex_ keys in localStorage
 */
export function buildCleanMasterBackupSync() {
  const cleanData = {};

  // 1. Read from in-memory cache first (contains heavy keys like ssc_mocks, ssc_sessions, ssc_tasks, ssc_mistakes, ssc_quiz_drafts)
  if (memoryCache && typeof memoryCache.entries === "function") {
    for (const key of USER_STUDY_KEYS) {
      if (memoryCache.has(key)) {
        const val = memoryCache.get(key);
        if (val !== null && val !== undefined) {
          cleanData[key] = cleanVal(val, key);
        }
      }
    }
    for (const [k, val] of memoryCache.entries()) {
      if (
        k &&
        cleanData[k] === undefined &&
        (k.startsWith("ssc_") ||
          k.startsWith("flowtime_") ||
          k.startsWith("goal_") ||
          k === "activeQuizSession" ||
          k === "apex_surge_user_profile" ||
          k === "apex_user_profile" ||
          k === "GROQ_API_KEY" ||
          k === "groqApiKey" ||
          k === "apex_ai_groq_key") &&
        k !== "apex_surge_local_snapshots" &&
        k !== "apex_surge_master_active"
      ) {
        if (val !== null && val !== undefined) {
          cleanData[k] = cleanVal(val, k);
        }
      }
    }
  }

  if (typeof localStorage !== "undefined") {
    // 2. Defined keys fallback from localStorage
    for (const key of USER_STUDY_KEYS) {
      if (cleanData[key] !== undefined) continue;
      const ls = localStorage.getItem(key);
      if (ls !== null && ls !== undefined) {
        try {
          cleanData[key] = cleanVal(JSON.parse(ls), key);
        } catch {
          cleanData[key] = cleanVal(ls, key);
        }
      }
    }

    // 3. Dynamic discovery of all relevant localStorage keys
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (
        k &&
        (k.startsWith("ssc_") ||
          k.startsWith("flowtime_") ||
          k.startsWith("goal_") ||
          k === "activeQuizSession" ||
          k === "apex_surge_user_profile" ||
          k === "apex_user_profile" ||
          k === "GROQ_API_KEY" ||
          k === "groqApiKey" ||
          k === "apex_ai_groq_key") &&
        k !== "apex_surge_local_snapshots" &&
        k !== "apex_surge_master_active"
      ) {
        if (cleanData[k] === undefined) {
          const ls = localStorage.getItem(k);
          if (ls !== null && ls !== undefined) {
            try {
              cleanData[k] = cleanVal(JSON.parse(ls), k);
            } catch {
              cleanData[k] = cleanVal(ls, k);
            }
          }
        }
      }
    }
  }

  // Deduplicate legacy keys to keep file pristine
  if (cleanData["ssc_custom_subjects_v1"] && cleanData["ssc_custom_subjects"]) {
    delete cleanData["ssc_custom_subjects"];
  }
  if (cleanData["ssc_custom_syllabus_v1"] && cleanData["ssc_syllabus_custom"]) {
    delete cleanData["ssc_syllabus_custom"];
  }
  // Keep both ssc_quiz_drafts and ssc_all_quiz_drafts in sync so Firestore merge:true updates both
  if (Array.isArray(cleanData["ssc_all_quiz_drafts"])) {
    cleanData["ssc_quiz_drafts"] = cleanData["ssc_all_quiz_drafts"];
  } else if (Array.isArray(cleanData["ssc_quiz_drafts"])) {
    cleanData["ssc_all_quiz_drafts"] = cleanData["ssc_quiz_drafts"];
  }

  // Ensure streak is captured
  try {
    const currentStreakVal = computeStreak();
    if (currentStreakVal > 0) {
      cleanData["ssc_streak"] = currentStreakVal;
    }
  } catch {}

  // Omit unnecessary empty data, EXCEPT stateful collections (drafts, paused quizzes, tasks, etc.) which must remain []/{} so Firestore overwrites deleted items!
  for (const k of Object.keys(cleanData)) {
    if (
      k === "ssc_profile_photo" ||
      k === "apex_surge_user_profile" ||
      k === "ssc_user_name" ||
      k === "lastUpdatedAt" ||
      k === "apex_surge_last_updated" ||
      STATEFUL_COLLECTION_KEYS.has(k)
    ) {
      continue;
    }
    const val = cleanData[k];
    if (
      val === null ||
      val === undefined ||
      val === "" ||
      (Array.isArray(val) && val.length === 0) ||
      (typeof val === "object" && Object.keys(val).length === 0)
    ) {
      delete cleanData[k];
    }
  }

  const cleanJson = JSON.stringify(cleanData);
  const cleanBytes = cleanJson.length;
  const sizeMB = (cleanBytes / (1024 * 1024)).toFixed(2);
  const sizeKB = Math.round(cleanBytes / 1024);

  return {
    cleanedData: cleanData,
    cleanJson,
    stats: {
      cleanMB: Number(sizeMB) > 0.05 ? `${sizeMB} MB` : `${sizeKB} KB`,
      cleanKB: `${sizeKB} KB`,
      keyCount: Object.keys(cleanData).length,
    },
  };
}

/**
 * Instant clean backup generator with fast IndexedDB & localforage fallbacks (<30ms execution time)
 * Produces pure essential study data (topics, syllabus, mocks, logs, notes) with 0 bloat
 */
export async function buildCleanMasterBackup() {
  // Start with instant synchronous data
  const syncResult = buildCleanMasterBackupSync();
  const cleanData = { ...syncResult.cleanedData };

  // Helper with strict 80ms timeout to avoid any IndexedDB hangs
  const getWithTimeout = (store, key) =>
    Promise.race([
      store.getItem(key).catch(() => null),
      new Promise((resolve) => setTimeout(() => resolve(null), 80)),
    ]);

  try {
    // 1. Gather all keys from idbStore & localforage
    const idbKeysPromise = idbStore && idbStore.keys ? idbStore.keys().catch(() => []) : Promise.resolve([]);
    const lfKeysPromise = localforage && localforage.keys ? localforage.keys().catch(() => []) : Promise.resolve([]);

    const [idbKeys, lfKeys] = await Promise.all([idbKeysPromise, lfKeysPromise]);

    const allDiscoveredKeys = new Set([
      ...USER_STUDY_KEYS,
      ...(idbKeys || []),
      ...(lfKeys || []),
    ]);

    const fetchPromises = Array.from(allDiscoveredKeys).map(async (key) => {
      if (
        key === "apex_surge_local_snapshots" ||
        key === "apex_surge_master_active" ||
        key.startsWith("ssc_daily_reset_") ||
        key.startsWith("ssc_reminded_")
      ) {
        return;
      }

      // Check idbStore first if available
      let val = null;
      if (idbStore) {
        try {
          val = await getWithTimeout(idbStore, key);
        } catch {}
      }

      // Fallback to localforage
      if (val === null || val === undefined) {
        try {
          val = await getWithTimeout(localforage, key);
        } catch {}
      }

      if (val !== null && val !== undefined) {
        const cleanedIdbVal = cleanVal(val, key);
        const existing = cleanData[key];
        if (existing !== undefined && existing !== null) {
          if (Array.isArray(existing) && Array.isArray(cleanedIdbVal) && existing.length >= cleanedIdbVal.length) {
            return;
          }
          if (
            typeof existing === "object" &&
            !Array.isArray(existing) &&
            typeof cleanedIdbVal === "object" &&
            !Array.isArray(cleanedIdbVal) &&
            Object.keys(existing).length >= Object.keys(cleanedIdbVal).length
          ) {
            cleanData[key] = { ...cleanedIdbVal, ...existing };
            return;
          }
        }
        cleanData[key] = cleanedIdbVal;
      }
    });

    await Promise.all(fetchPromises);
  } catch (err) {
    console.warn("IndexedDB backup enrichment skipped:", err);
  }

  // Deduplicate legacy keys
  if (cleanData["ssc_custom_subjects_v1"] && cleanData["ssc_custom_subjects"]) {
    delete cleanData["ssc_custom_subjects"];
  }
  if (cleanData["ssc_custom_syllabus_v1"] && cleanData["ssc_syllabus_custom"]) {
    delete cleanData["ssc_syllabus_custom"];
  }
  if (Array.isArray(cleanData["ssc_all_quiz_drafts"])) {
    cleanData["ssc_quiz_drafts"] = cleanData["ssc_all_quiz_drafts"];
  } else if (Array.isArray(cleanData["ssc_quiz_drafts"])) {
    cleanData["ssc_all_quiz_drafts"] = cleanData["ssc_quiz_drafts"];
  }

  const cleanJson = JSON.stringify(cleanData);
  const cleanBytes = cleanJson.length;
  const sizeMB = (cleanBytes / (1024 * 1024)).toFixed(2);
  const sizeKB = Math.round(cleanBytes / 1024);

  return {
    cleanedData: cleanData,
    cleanJson,
    stats: {
      cleanMB: Number(sizeMB) > 0.05 ? `${sizeMB} MB` : `${sizeKB} KB`,
      cleanKB: `${sizeKB} KB`,
      keyCount: Object.keys(cleanData).length,
    },
  };
}

export async function purgeLocalBloatAndReclaimMemory() {
  try {
    await localforage.removeItem("apex_surge_local_snapshots");
    await localforage.removeItem("apex_surge_master_active");
    if (idbStore) {
      await idbStore.removeItem("apex_surge_local_snapshots").catch(() => {});
      await idbStore.removeItem("apex_surge_master_active").catch(() => {});
    }
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("apex_surge_local_snapshots");
      localStorage.removeItem("apex_surge_master_active");
    }
    return { success: true };
  } catch (e) {
    return { success: false, error: e };
  }
}


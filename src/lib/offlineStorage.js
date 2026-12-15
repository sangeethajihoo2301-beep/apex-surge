import localforage from "localforage";

export const STORAGE_KEYS = [
  "ssc_tasks",
  "ssc_sessions",
  "ssc_mocks",
  "ssc_streak",
  "ssc_streak_log",
  "ssc_3hr_focus_days",
  "ssc_upcoming_mocks",
  "ssc_distractions",
  "ssc_groups",
  "ssc_group_posts",
  "ssc_syllabus",
  "ssc_mistakes",
  "ssc_full_length_mocks",
  "ssc_full_mock_v2",
  "ssc_fullmock_draft",
  "ssc_used_questions",
  "ssc_goals_v1",
  "ssc_streak_log",
  "ssc_goals_v1_template",
  "ssc_goals_v1_template_versions",
  "ssc_custom_goals_v1",
  "ssc_goal_overrides",
  "ssc_user_name",
  "ssc_profile_photo",
  "ssc_custom_subjects_v1",
  "ssc_custom_subjects",
  "ssc_custom_syllabus_v1",
  "ssc_syllabus_custom",
  "ssc_topic_orders",
  "ssc_mock_folders_v1",
  "ssc_all_quiz_drafts",
  "ssc_quiz_drafts",
  "ssc_all_paused_quizzes",
  "ssc_paused_quizzes_v2",
  "ssc_paused_quizzes_by_subject",
  "ssc_active_quiz_sessions_v1",
  "ssc_active_quiz_session",
  "activeQuizSession",
  "ssc_quiz_session",
  "ssc_topic_notes",
  "ssc_renamed_subjects",
  "ssc_subject_colors",
  "apex_surge_master_active",
  "apex_surge_local_snapshots"
];

export function getStorageItemSync(key, defaultValue = null) {
  try {
    if (typeof localStorage !== "undefined") {
      const ls = localStorage.getItem(key);
      if (ls !== null && ls !== undefined) {
        try { return JSON.parse(ls); } catch { return ls; }
      }
    }
    return defaultValue;
  } catch {
    return defaultValue;
  }
}

export async function getStorageItem(key, defaultValue = null) {
  try {
    const val = await localforage.getItem(key);
    if (val !== null && val !== undefined) return val;
    if (typeof localStorage !== "undefined") {
      const ls = localStorage.getItem(key);
      if (ls !== null && ls !== undefined) {
        try { return JSON.parse(ls); } catch { return ls; }
      }
    }
    return defaultValue;
  } catch {
    return defaultValue;
  }
}

export async function setStorageItem(key, value, options = {}) {
  try {
    await localforage.setItem(key, value);
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
    }
    import("./LocalStorageVault.js")
      .then((m) => m.saveMasterStateLocal?.())
      .catch(() => {});
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ssc-storage"));
    }
  } catch (err) {
    console.warn(`setStorageItem error for ${key}:`, err);
  }
}

export async function removeStorageItem(key) {
  try {
    await localforage.removeItem(key);
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(key);
    }
    import("./LocalStorageVault.js")
      .then((m) => m.saveMasterStateLocal?.())
      .catch(() => {});
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ssc-storage"));
    }
  } catch (err) {
    console.warn(`removeStorageItem error for ${key}:`, err);
  }
}

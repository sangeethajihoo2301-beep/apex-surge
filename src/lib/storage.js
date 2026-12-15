import { getLocalDateKey, getTodayKey, previousDayKey, SSC_SUBJECTS, getSyllabus, setCustomSyllabus, syllabusTopicId, getSubjectById, buildTopicId, getHeadingShortCode, getSubjects as getSubjectsFromUtils, registerStudySessionsProvider } from "./studyUtils.js";
import { setStorageItem, removeStorageItem } from "./offlineStorage.js";
const saveUserProgressToFirestore = () => {};
import { StorageManager, STORAGE_KEYS as SM_KEYS, notifyStorageChange, flushPendingLocalStorageMirrors } from "./StorageManager.js";
import {
  isQuizDiscarded,
  recordDiscardedQuizLocally,
  unmarkQuizAsDiscarded,
  saveQuizProgress,
  saveMinimalQuizSession,
  flushMinimalQuizSession,
  loadMinimalQuizSession,
  clearMinimalQuizSession,
} from "../utils/quizStorage.js";
import { compactQuizAttempt, buildCompactQuizId } from "../utils/quizLogHydrator.js";

export {
  saveQuizProgress,
  saveMinimalQuizSession,
  flushMinimalQuizSession,
  loadMinimalQuizSession,
  clearMinimalQuizSession,
};

const KEYS = {
  tasks: "ssc_tasks",
  sessions: "ssc_sessions",
  mocks: "ssc_mocks",
  upcoming: "ssc_upcoming_mocks",
  distractions: "ssc_distractions",
  groups: "ssc_groups",
  posts: "ssc_group_posts",
  syllabus: "ssc_syllabus",
  cpoSyllabus: "ssc_cpo_topic_completion",
  selectedExam: "ssc_selected_exam",
  quizDefaultToExam: "ssc_quiz_default_to_exam",
  mistakes: "ssc_mistakes",
  full_length: "ssc_full_length_mocks",
  usedQuestions: "ssc_used_questions",
  goals: "ssc_goals_v1",
  streakLog: "ssc_streak_log",
  drafts: "ssc_quiz_drafts",
  folders: "ssc_mock_folders_v1",
  trash: "ssc_deleted_items_v1",
};

export const ACTIVE_QUIZ_KEY = "activeQuizSession";
export const PAUSED_QUIZZES_KEY = "ssc_paused_quizzes_v2";
export const PAUSED_QUIZZES_BY_SUBJECT_KEY = "ssc_paused_quizzes_by_subject";

const _syllabusProgressCache = new Map();
const _dayActivityCache = new Map();
let _cachedRawSessions = null;
let _cachedRawMocksForSessions = null;
let _cachedNormalizedSessions = [];
let _cachedNormalizedStatsSessions = [];
let _sessionsCacheValid = false;

function invalidateReadCaches() {
  _syllabusProgressCache.clear();
  _dayActivityCache.clear();
  _cachedRawSessions = null;
  _cachedRawMocksForSessions = null;
  _cachedNormalizedSessions = [];
  _cachedNormalizedStatsSessions = [];
  _sessionsCacheValid = false;
}

if (typeof window !== "undefined" && !window.__APEX_STORAGE_CACHE_HOOKED__) {
  window.__APEX_STORAGE_CACHE_HOOKED__ = true;
  const clearOnExternalEvent = () => invalidateReadCaches();
  window.addEventListener("ssc-storage", clearOnExternalEvent);
  window.addEventListener("apex-study-time-updated", clearOnExternalEvent);
  window.addEventListener("apex-storage-hydrated", clearOnExternalEvent);
  window.addEventListener("cloud-sync-complete", clearOnExternalEvent);
  window.addEventListener("apex-surge-restore-completed", clearOnExternalEvent);
  window.addEventListener("quiz-completed", clearOnExternalEvent);
  window.addEventListener("quiz-paused", clearOnExternalEvent);
  window.addEventListener("focus-session-saved", clearOnExternalEvent);
  window.addEventListener("storage", clearOnExternalEvent);
}

function dispatchStorageChange(key = null) {
  invalidateReadCaches();
  notifyStorageChange(key);
}
export { dispatchStorageChange };

function read(key, fallback) {
  try {
    const v = StorageManager.getItem(key, null);
    if (v === null || v === undefined) return fallback;
    if (Array.isArray(fallback) && !Array.isArray(v)) return fallback;
    if (fallback && typeof fallback === "object" && !Array.isArray(fallback) && (typeof v !== "object" || Array.isArray(v))) return fallback;
    return v;
  } catch {
    return fallback;
  }
}

function write(key, value, silent = false) {
  try {
    invalidateReadCaches();
    StorageManager.setItem(key, value, { showToast: false, silent });
  } catch (e) {
    console.warn(`write error for key "${key}":`, e);
  }
}

function uid() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function getUserName() {
  try {
    const cached = StorageManager.getItem("ssc_user_name", null);
    if (typeof cached === "string" && cached.trim()) {
      return cached.trim();
    }
    if (typeof localStorage !== "undefined") {
      const val = localStorage.getItem("ssc_user_name");
      if (val && typeof val === "string" && val.trim()) {
        const clean = val.trim();
        StorageManager.setItem("ssc_user_name", clean, { silent: true });
        return clean;
      }
    }
  } catch {}
  return "";
}

export function setUserName(name) {
  const trimmed = typeof name === "string" ? name.trim() : "";
  const now = Date.now();
  try {
    if (typeof localStorage !== "undefined") {
      if (trimmed) {
        localStorage.setItem("ssc_user_name", trimmed);
        localStorage.setItem("ssc_user_name_updated_at", String(now));
        localStorage.setItem("ssc_is_custom_name", "true");
      } else {
        localStorage.removeItem("ssc_user_name");
      }
    }
  } catch {}
  setStorageItem("ssc_user_name", trimmed);
  setStorageItem("ssc_user_name_updated_at", now);
  setStorageItem("ssc_is_custom_name", true);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ssc-username-updated", { detail: { name: trimmed } }));
  }
  dispatchStorageChange();
}

/* ── Global Exam Mode (SSC CGL) ── */
export function getSelectedExam() {
  return "cgl";
}

export function setSelectedExam() {
  write(KEYS.selectedExam, "cgl");
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ssc-exam-changed", { detail: { exam: "cgl" } }));
  }
  dispatchStorageChange(KEYS.selectedExam);
  return "cgl";
}

export function getQuizDefaultToExam() {
  try {
    const v = StorageManager.getItem(KEYS.quizDefaultToExam, null);
    if (v !== null && v !== undefined) {
      if (v === true || v === "true" || v === "1") return true;
      if (v === false || v === "false" || v === "0") return false;
    }
    return false;
  } catch {
    return false;
  }
}

export function setQuizDefaultToExam(enabled) {
  const val = Boolean(enabled);
  write(KEYS.quizDefaultToExam, val);
  dispatchStorageChange(KEYS.quizDefaultToExam);
  return val;
}

export function inferQuestionExam() {
  return { exam: "SSC CGL", examId: "cgl" };
}

/* ── Goals (daily study plan ticks & per-day plain text notes, separate from sessions/tasks) ── */
const GOAL_DAILY_NOTES_KEY = "ssc_goal_daily_notes_v1";

export function getAllGoals() { return read(KEYS.goals, {}); }
export function getDayGoals(date) { return read(KEYS.goals, {})[date] || {}; }
export function toggleGoal(date, slotIndex) {
  const all = read(KEYS.goals, {});
  if (!all[date]) all[date] = {};
  const nextVal = !all[date][slotIndex];
  if (!nextVal) delete all[date][slotIndex];
  else all[date][slotIndex] = true;

  // Also sync sub-slot ticks if this slot has expandable subSlots
  const tpl = getGoalTemplateFor(date) || DEFAULT_GOAL_SLOTS;
  const slot = tpl[slotIndex];
  if (slot && Array.isArray(slot.subSlots) && slot.subSlots.length > 0) {
    slot.subSlots.forEach((_, sIdx) => {
      const subKey = `sub_${slotIndex}_${sIdx}`;
      if (nextVal) all[date][subKey] = true;
      else delete all[date][subKey];
    });
  }

  if (Object.keys(all[date]).length === 0) delete all[date];
  write(KEYS.goals, all);
  dispatchStorageChange(KEYS.goals);
  return nextVal;
}

export function toggleSubGoal(date, slotIndex, subIndex, totalSubSlots = 0) {
  const all = read(KEYS.goals, {});
  if (!all[date]) all[date] = {};
  const subKey = `sub_${slotIndex}_${subIndex}`;
  const nextVal = !all[date][subKey];
  if (!nextVal) delete all[date][subKey];
  else all[date][subKey] = true;

  if (totalSubSlots > 0) {
    let allSubsDone = true;
    for (let i = 0; i < totalSubSlots; i++) {
      if (!all[date][`sub_${slotIndex}_${i}`]) {
        allSubsDone = false;
        break;
      }
    }
    if (allSubsDone) all[date][slotIndex] = true;
    else delete all[date][slotIndex];
  }

  if (Object.keys(all[date]).length === 0) delete all[date];
  write(KEYS.goals, all);
  dispatchStorageChange(KEYS.goals);
  return nextVal;
}

export function getDayGoalNotes(date) {
  const allNotes = read(GOAL_DAILY_NOTES_KEY, {});
  const fromNotesKey = (allNotes && typeof allNotes[date] === "object" && allNotes[date]) || {};
  const dayGoals = read(KEYS.goals, {})[date] || {};
  const fromGoalsKey = (dayGoals && typeof dayGoals._notes === "object" && dayGoals._notes) || {};
  return { ...fromGoalsKey, ...fromNotesKey };
}

export function setDayGoalNote(date, noteKey, text, silent = true) {
  const allNotes = read(GOAL_DAILY_NOTES_KEY, {});
  if (!allNotes[date] || typeof allNotes[date] !== "object") allNotes[date] = {};
  if (text !== undefined && text !== null) {
    allNotes[date][noteKey] = String(text);
  } else {
    delete allNotes[date][noteKey];
  }
  if (Object.keys(allNotes[date]).length === 0) delete allNotes[date];
  write(GOAL_DAILY_NOTES_KEY, allNotes, silent);

  // Mirror inside ssc_goals_v1[date]._notes so Firestore cloudSync automatically syncs per-day text
  const allGoals = read(KEYS.goals, {});
  if (!allGoals[date] || typeof allGoals[date] !== "object") allGoals[date] = {};
  if (!allGoals[date]._notes || typeof allGoals[date]._notes !== "object") allGoals[date]._notes = {};
  if (text !== undefined && text !== null) {
    allGoals[date]._notes[noteKey] = String(text);
  } else {
    delete allGoals[date]._notes[noteKey];
  }
  if (Object.keys(allGoals[date]._notes).length === 0) delete allGoals[date]._notes;
  if (Object.keys(allGoals[date]).length === 0) delete allGoals[date];
  write(KEYS.goals, allGoals, silent);
}

export function clearDayGoalTemplateNotes(date) {
  const allNotes = read(GOAL_DAILY_NOTES_KEY, {});
  if (allNotes[date] && typeof allNotes[date] === "object") {
    for (const k of Object.keys(allNotes[date])) {
      if (k.startsWith("main_") || k.startsWith("sub_")) {
        delete allNotes[date][k];
      }
    }
    if (Object.keys(allNotes[date]).length === 0) delete allNotes[date];
    write(GOAL_DAILY_NOTES_KEY, allNotes, true);
  }
  const allGoals = read(KEYS.goals, {});
  if (allGoals[date] && typeof allGoals[date]._notes === "object") {
    for (const k of Object.keys(allGoals[date]._notes)) {
      if (k.startsWith("main_") || k.startsWith("sub_")) {
        delete allGoals[date]._notes[k];
      }
    }
    if (Object.keys(allGoals[date]._notes).length === 0) delete allGoals[date]._notes;
    if (Object.keys(allGoals[date]).length === 0) delete allGoals[date];
    write(KEYS.goals, allGoals, true);
  }
}

export const DEFAULT_GOAL_SLOTS = [
  {
    id: "calc_830_900",
    time: "8:30 – 9:00 AM",
    label: "Calculation",
    cat: "maths",
    expandable: false,
    subSlots: [],
  },
  {
    id: "maths_900_1200",
    time: "9:00 – 12:00 PM",
    label: "Maths",
    cat: "maths",
    expandable: true,
    subSlots: [
      { id: "maths_0", time: "9:00 – 9:30 AM" },
      { id: "maths_1", time: "9:30 – 10:00 AM" },
      { id: "maths_2", time: "10:00 – 10:30 AM" },
      { id: "maths_3", time: "10:30 – 11:00 AM" },
      { id: "maths_4", time: "11:00 – 11:30 AM" },
      { id: "maths_5", time: "11:30 – 12:00 PM" },
    ],
  },
  {
    id: "gs_1200_200",
    time: "12:00 – 2:00 PM",
    label: "G.S",
    cat: "gk",
    expandable: true,
    subSlots: [
      { id: "gs_0", time: "12:00 – 12:30 PM" },
      { id: "gs_1", time: "12:30 – 1:00 PM" },
      { id: "gs_2", time: "1:00 – 1:30 PM" },
      { id: "gs_3", time: "1:30 – 2:00 PM" },
    ],
  },
  {
    id: "eng_300_500",
    time: "3:00 – 5:00 PM",
    label: "English",
    cat: "english",
    expandable: true,
    subSlots: [
      { id: "eng_0", time: "3:00 – 3:30 PM" },
      { id: "eng_1", time: "3:30 – 4:00 PM" },
      { id: "eng_2", time: "4:00 – 4:30 PM" },
      { id: "eng_3", time: "4:30 – 5:00 PM" },
    ],
  },
  {
    id: "reas_600_800",
    time: "6:00 – 8:00 PM",
    label: "Reasoning",
    cat: "reasoning",
    expandable: true,
    subSlots: [
      { id: "reas_0", time: "6:00 – 6:30 PM" },
      { id: "reas_1", time: "6:30 – 7:00 PM" },
      { id: "reas_2", time: "7:00 – 7:30 PM" },
      { id: "reas_3", time: "7:30 – 8:00 PM" },
    ],
  },
  {
    id: "mock_830_1030",
    time: "8:30 – 10:30 PM",
    label: "Mock",
    cat: "mock",
    expandable: false,
    subSlots: [],
  },
];

export function isGoalBreakRow(row) {
  if (!row) return false;
  const label = (row.label || "").toLowerCase();
  const cat = row.cat || "";
  return cat === "break" || label.includes("break") || label.includes("lunch") || label.includes("dinner") || label.includes("tea");
}

export function isOldGoalTemplate(rows) {
  if (!rows || !Array.isArray(rows) || rows.length === 0) return true;
  if (rows.length === 19 || rows.length === 17) return true;
  if (rows[0]?.time === "7:30 – 8:30 AM" || rows[0]?.label === "Full Mock Test" || rows[0]?.label === "Calculation Practice") return true;
  if (!rows.some((r) => Array.isArray(r?.subSlots) && r.subSlots.length > 0)) return true;
  return false;
}

export function getGoalCompletion(date) {
  const doneTicks = read(KEYS.goals, {})[date] || {};
  const tpl = getGoalTemplateFor(date) || DEFAULT_GOAL_SLOTS;
  const actionable = tpl.filter((r) => !isGoalBreakRow(r));
  const done = tpl.reduce((acc, r, idx) => {
    if (isGoalBreakRow(r)) return acc;
    if (doneTicks[idx] === true) return acc + 1;
    return acc;
  }, 0);
  return { done, total: actionable.length || 6 };
}
const GOAL_TEMPLATE_KEY = KEYS.goals + "_template";
const GOAL_TEMPLATE_VERSIONS_KEY = KEYS.goals + "_template_versions";
export function getGoalTemplate() {
  const raw = read(GOAL_TEMPLATE_KEY, null);
  if (!raw) return DEFAULT_GOAL_SLOTS;
  const rows = Array.isArray(raw) ? raw : (raw.rows || null);
  if (!rows || isOldGoalTemplate(rows)) {
    write(GOAL_TEMPLATE_KEY, { effectiveFrom: "2000-01-01", rows: DEFAULT_GOAL_SLOTS });
    return DEFAULT_GOAL_SLOTS;
  }
  return rows;
}
export function saveGoalTemplate(arr) {
  const raw = read(GOAL_TEMPLATE_KEY, null);
  const effectiveFrom = (raw && !Array.isArray(raw)) ? raw.effectiveFrom : "2000-01-01";
  write(GOAL_TEMPLATE_KEY, { effectiveFrom, rows: arr });
  dispatchStorageChange(GOAL_TEMPLATE_KEY);
}
/** Plan rows effective for a given date: per-day override, else the template
 *  version whose effective-from is <= date (past days keep their old plan). */
export function getGoalTemplateFor(date) {
  const ov = read(GOAL_OVERRIDES_KEY, {})[date];
  if (ov && Array.isArray(ov) && !isOldGoalTemplate(ov)) return ov;
  const raw = read(GOAL_TEMPLATE_KEY, null);
  if (!raw) return DEFAULT_GOAL_SLOTS;
  const current = Array.isArray(raw) ? { effectiveFrom: "2000-01-01", rows: raw } : raw;
  if (isOldGoalTemplate(current.rows)) {
    write(GOAL_TEMPLATE_KEY, { effectiveFrom: "2000-01-01", rows: DEFAULT_GOAL_SLOTS });
    return DEFAULT_GOAL_SLOTS;
  }
  if (date >= current.effectiveFrom) return current.rows;
  const versions = read(GOAL_TEMPLATE_VERSIONS_KEY, []);
  let best = null;
  for (const v of versions) {
    if (v.effectiveFrom <= date && (!best || v.effectiveFrom > best.effectiveFrom)) best = v;
  }
  const result = best ? best.rows : current.rows;
  return isOldGoalTemplate(result) ? DEFAULT_GOAL_SLOTS : result;
}
/** Save a new template version effective from `from`: the previous template
 *  is archived for past dates, so they keep showing the old plan. */
export function pushGoalTemplateVersion(from, rows) {
  const raw = read(GOAL_TEMPLATE_KEY, null);
  const current = Array.isArray(raw) ? { effectiveFrom: "2000-01-01", rows: raw } : (raw || { effectiveFrom: "2000-01-01", rows });
  const versions = read(GOAL_TEMPLATE_VERSIONS_KEY, []);
  if (current.effectiveFrom < from) versions.push(current);
  write(GOAL_TEMPLATE_VERSIONS_KEY, versions);
  write(GOAL_TEMPLATE_KEY, { effectiveFrom: from, rows });
  dispatchStorageChange(GOAL_TEMPLATE_KEY);
}

/* ── Per-day custom goals (added for a single day, not carried forward) ── */
const CUSTOM_GOALS_KEY = "ssc_custom_goals_v1";
export function getAllCustomGoals() { return read(CUSTOM_GOALS_KEY, {}); }
export function getDayCustomGoals(date) { return read(CUSTOM_GOALS_KEY, {})[date] || []; }
export function addDayCustomGoal(date, goal) {
  const all = read(CUSTOM_GOALS_KEY, {});
  if (!all[date]) all[date] = [];
  all[date].push({ id: uid(), time: goal.time || "", label: goal.label || "New goal", done: false });
  write(CUSTOM_GOALS_KEY, all);
  dispatchStorageChange(CUSTOM_GOALS_KEY);
}
export function toggleCustomGoal(date, id) {
  const all = read(CUSTOM_GOALS_KEY, {});
  const g = (all[date] || []).find((x) => x.id === id);
  if (g) { g.done = !g.done; write(CUSTOM_GOALS_KEY, all); }
  dispatchStorageChange(CUSTOM_GOALS_KEY);
}
export function deleteCustomGoal(date, id) {
  const all = read(CUSTOM_GOALS_KEY, {});
  if (all[date]) { all[date] = all[date].filter((x) => x.id !== id); write(CUSTOM_GOALS_KEY, all); }
  dispatchStorageChange(CUSTOM_GOALS_KEY);
}

/* ── Per-day goal overrides (edit a day's time/topic without touching the template) ── */
const GOAL_OVERRIDES_KEY = "ssc_goal_overrides";
export function getAllOverrides() { return read(GOAL_OVERRIDES_KEY, {}); }
export function getDayOverrides(date) { return read(GOAL_OVERRIDES_KEY, {})[date] || null; }
export function setDayOverrides(date, arr) {
  const all = read(GOAL_OVERRIDES_KEY, {});
  if (arr && arr.length) all[date] = arr; else delete all[date];
  write(GOAL_OVERRIDES_KEY, all);
  dispatchStorageChange(GOAL_OVERRIDES_KEY);
}

/** Remove a template slot index and shift stored ticks down for every date
 *  that follows the template (override dates keep their own indices). */
export function deleteGoalSlot(idx, minDate) {
  const all = read(KEYS.goals, {});
  const overrides = read(GOAL_OVERRIDES_KEY, {});
  for (const date of Object.keys(all)) {
    if (overrides[date]) continue;
    if (minDate && date < minDate) continue;
    const old = all[date];
    const next = {};
    for (const k of Object.keys(old)) {
      const n = Number(k);
      if (n === idx) continue;
      if (n > idx) next[n - 1] = true; else next[n] = true;
    }
    if (Object.keys(next).length) all[date] = next; else delete all[date];
  }
  write(KEYS.goals, all);
  dispatchStorageChange(KEYS.goals);
}

/** Shift one date's ticks after deleting the given indices (descending-safe). */
export function shiftDayTicks(date, deletedIdxs) {
  const all = read(KEYS.goals, {});
  let next = { ...(all[date] || {}) };
  for (const idx of [...deletedIdxs].sort((a, b) => b - a)) {
    const tmp = {};
    for (const k of Object.keys(next)) {
      const n = Number(k);
      if (n === idx) continue;
      if (n > idx) tmp[n - 1] = true; else tmp[n] = true;
    }
    next = tmp;
  }
  if (Object.keys(next).length) all[date] = next; else delete all[date];
  write(KEYS.goals, all);
  dispatchStorageChange(KEYS.goals);
}

/** Subjects include standard SSC template and user-created custom subjects. */
export function getSubjects() {
  try {
    return getSubjectsFromUtils();
  } catch {
    return SSC_SUBJECTS;
  }
}

function normalizeTopicForMatch(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/^\[ssc\s+(?:cgl|cpo)\]\s*/i, "")
    .replace(/^[a-z0-9]{2,6}\s*-\s*/i, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function syncTopicAcrossSyllabi(subId, topicTitle, headingId = null, candidateTopicId = null, patch = {}, examOverride = null) {
  if (!subId || !patch || typeof patch !== "object") return;
  const today = getTodayKey();
  const now = Date.now();
  const enrichedPatch = { ...patch, updatedAt: now };
  if (patch.revised === true && !enrichedPatch.revised_date) enrichedPatch.revised_date = today;
  if (patch.mocked === true && !enrichedPatch.mocked_date) enrichedPatch.mocked_date = today;
  if (patch.covered === true && !enrichedPatch.covered_date) enrichedPatch.covered_date = today;

  const rawTarget = String(topicTitle || "").replace(/^\[SSC\s+(?:CGL|CPO)\]\s*/i, "").trim();
  const cleanTarget = normalizeTopicForMatch(rawTarget);
  const exams = examOverride ? [examOverride, examOverride === "cpo" ? "cgl" : "cpo"] : ["cgl", "cpo"];

  for (const ex of exams) {
    const targetKey = ex === "cpo" ? KEYS.cpoSyllabus : KEYS.syllabus;
    const data = read(targetKey, {}) || {};
    let changed = false;

    if (candidateTopicId && (ex === (examOverride || getSelectedExam()) || data[candidateTopicId])) {
      data[candidateTopicId] = {
        covered: false,
        revised: false,
        mockScore: null,
        notes: "",
        noteImages: [],
        ...(data[candidateTopicId] || {}),
        ...enrichedPatch,
      };
      changed = true;
    }

    if (cleanTarget) {
      const syl = getSyllabus(subId, ex) || [];
      let matched = false;
      for (const h of syl) {
        if (headingId && h.id && h.id !== headingId) continue;
        for (let i = 0; i < (h.topics || []).length; i++) {
          const tClean = normalizeTopicForMatch(h.topics[i]);
          if (tClean && tClean === cleanTarget) {
            const cid = syllabusTopicId(subId, h, i);
            data[cid] = {
              covered: false,
              revised: false,
              mockScore: null,
              notes: "",
              noteImages: [],
              ...(data[cid] || {}),
              ...enrichedPatch,
            };
            matched = true;
            changed = true;
          }
        }
      }
      if (!matched) {
        for (const h of syl) {
          for (let i = 0; i < (h.topics || []).length; i++) {
            const tClean = normalizeTopicForMatch(h.topics[i]);
            if (tClean && (tClean === cleanTarget || cleanTarget.includes(tClean) || tClean.includes(cleanTarget))) {
              const cid = syllabusTopicId(subId, h, i);
              data[cid] = {
                covered: false,
                revised: false,
                mockScore: null,
                notes: "",
                noteImages: [],
                ...(data[cid] || {}),
                ...enrichedPatch,
              };
              changed = true;
            }
          }
        }
      }
    }

    if (changed) {
      write(targetKey, data);
      dispatchStorageChange(targetKey);
    }
  }
}

/* ── Syllabus progress (per-topic covered / revised / mock score / notes / noteImages, reconciled with mocks & tasks) ── */
export function getSyllabusProgress(examOverride = null) {
  const exam = examOverride || getSelectedExam();
  const targetKey = exam === "cpo" ? KEYS.cpoSyllabus : KEYS.syllabus;
  const altKey = exam === "cpo" ? KEYS.syllabus : KEYS.cpoSyllabus;
  const syllabus = read(targetKey, {}) || {};
  const altSyllabus = read(altKey, {}) || {};
  const topicNotes = read("ssc_topic_notes", {}) || {};
  const rawMocksRef = read(KEYS.mocks, null);
  const rawTasksRef = read(KEYS.tasks, null);

  const cached = _syllabusProgressCache.get(exam);
  if (
    cached &&
    cached.syllabus === syllabus &&
    cached.altSyllabus === altSyllabus &&
    cached.topicNotes === topicNotes &&
    cached.rawMocks === rawMocksRef &&
    cached.rawTasks === rawTasksRef
  ) {
    return cached.result;
  }

  const merged = { ...altSyllabus, ...syllabus };

  // Merge rich notes & images
  if (topicNotes && typeof topicNotes === "object") {
    for (const [topicId, noteEntry] of Object.entries(topicNotes)) {
      if (!noteEntry || typeof noteEntry !== "object") continue;
      const existing = merged[topicId] || {};
      merged[topicId] = {
        ...existing,
        notes: existing.notes !== undefined && existing.notes !== "" ? existing.notes : (noteEntry.notes || ""),
        noteImages:
          Array.isArray(existing.noteImages) && existing.noteImages.length > 0
            ? existing.noteImages
            : Array.isArray(noteEntry.noteImages)
            ? noteEntry.noteImages
            : [],
      };
    }
  }

  // Reconcile canonical syllabusTopicId(sub.id, h, i) with buildTopicId entries, completed mocks, and completed tasks
  try {
    const rawMocks = read(KEYS.mocks, []);
    const mocks = Array.isArray(rawMocks) ? rawMocks.filter((m) => m && !isQuizDiscarded(m.id)) : [];
    const rawTasks = read(KEYS.tasks, []);
    const completedTasks = Array.isArray(rawTasks)
      ? rawTasks.filter((t) => t && !t.archived && t.status === "completed" && !isQuizDiscarded(t.id))
      : [];

    const subjects = getSubjects();
    for (const sub of subjects) {
      if (!sub?.id) continue;
      const syl = getSyllabus(sub.id, exam) || [];
      if (!syl.length) continue;

      const subMocks = mocks.filter(
        (m) => (m.subject_id || m.subjectId || "").toLowerCase() === sub.id.toLowerCase()
      );
      const subTasks = completedTasks.filter(
        (t) => (t.subject_id || t.subjectId || "").toLowerCase() === sub.id.toLowerCase()
      );

      for (const h of syl) {
        const topics = h.topics || [];
        for (let i = 0; i < topics.length; i++) {
          const tName = topics[i];
          const canonicalId = syllabusTopicId(sub.id, h, i);
          const altId = buildTopicId(sub.id, h.id, tName);
          const cleanSlug = String(tName || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
          const legacyId = `${sub.id}__${h.id || "general"}__${cleanSlug}`;
          const normT = normalizeTopicForMatch(tName);
          const rawCur = merged[canonicalId];
          let cur =
            rawCur === true
              ? { covered: true }
              : rawCur && typeof rawCur === "object"
              ? {
                  ...rawCur,
                  covered:
                    rawCur.covered === true || rawCur.completed === true || rawCur.status === "completed"
                      ? true
                      : rawCur.covered === "half" || rawCur.status === "half"
                      ? "half"
                      : Boolean(rawCur.covered),
                }
              : {};

          // 1. Reconcile from buildTopicId, legacy double-underscore ID, or alternate exam store if present
          const rawAltEntry =
            merged[altId] ||
            merged[legacyId] ||
            altSyllabus[canonicalId] ||
            altSyllabus[altId] ||
            altSyllabus[legacyId];
          const altEntry =
            rawAltEntry === true
              ? { covered: true }
              : rawAltEntry && typeof rawAltEntry === "object"
              ? {
                  ...rawAltEntry,
                  covered:
                    rawAltEntry.covered === true || rawAltEntry.completed === true || rawAltEntry.status === "completed"
                      ? true
                      : rawAltEntry.covered,
                }
              : null;
          if (altEntry && typeof altEntry === "object") {
            if (altEntry.covered && cur.covered !== false) {
              cur.covered = true;
              cur.covered_date = cur.covered_date || altEntry.covered_date;
            }
            if (altEntry.revised && cur.revised !== false) {
              cur.revised = true;
              cur.revised_date = cur.revised_date || altEntry.revised_date;
            }
            if (altEntry.mocked && cur.mocked !== false) {
              cur.mocked = true;
              cur.mocked_date = cur.mocked_date || altEntry.mocked_date;
              if (altEntry.mockScore != null) {
                cur.mockScore = Math.max(Number(cur.mockScore) || 0, Number(altEntry.mockScore) || 0);
              }
            }
            if (!cur.notes && altEntry.notes) cur.notes = altEntry.notes;
            if ((!cur.noteImages || !cur.noteImages.length) && Array.isArray(altEntry.noteImages) && altEntry.noteImages.length) {
              cur.noteImages = altEntry.noteImages;
            }
          }

          // 2. Reconcile from completed tasks (study -> covered, revision -> revised, quiz -> mocked)
          let hasActiveQuizTask = false;
          for (const t of subTasks) {
            if (t.stats_only_archived) continue;
            const taskTopicNorm = normalizeTopicForMatch(t.topic || t.title);
            if (!taskTopicNorm) continue;
            if (taskTopicNorm === normT || (normT.length >= 4 && (taskTopicNorm.includes(normT) || normT.includes(taskTopicNorm)))) {
              const tDate = t.completed_date || (t.completed_at ? String(t.completed_at).slice(0, 10) : null) || t.date;
              const tUpdatedTs = t.completed_at ? new Date(t.completed_at).getTime() : 0;
              if (t.type === "study" && !(cur.covered === false && (cur.updatedAt || 0) > tUpdatedTs)) {
                cur.covered = true;
                cur.covered_date = cur.covered_date || tDate;
              } else if (t.type === "revision" && !(cur.revised === false && (cur.updatedAt || 0) > tUpdatedTs)) {
                cur.revised = true;
                cur.revised_date = cur.revised_date || tDate;
              } else if ((t.type === "quiz" || t.type === "mock") && !(cur.mocked === false && (cur.updatedAt || 0) > tUpdatedTs)) {
                cur.mocked = true;
                cur.mocked_date = cur.mocked_date || tDate;
                hasActiveQuizTask = true;
              }
            }
          }

          // 3. Reconcile with active completed mocks in ssc_mocks
          const matchingMocks = subMocks.filter((m) => {
            const mTid = m.topic_id || m.topicId;
            if (mTid && (mTid === canonicalId || mTid === altId)) return true;
            const mNorm = normalizeTopicForMatch(m.topic);
            if (!mNorm || !normT) return false;
            const hMatch = !m.heading_id || !h.id || m.heading_id === h.id;
            return hMatch && mNorm === normT;
          });

          if (matchingMocks.length > 0) {
            if (!cur.mocked) {
              const bestAcc = matchingMocks.reduce((acc, m) => Math.max(acc, Number(m.accuracy) || 0), 0);
              const latestMock = matchingMocks[matchingMocks.length - 1];
              const latestMockTs = latestMock?.created_at ? new Date(latestMock.created_at).getTime() : 0;
              const explicitlyUntickedAfterMock =
                cur.mocked === false && (cur.updatedAt || 0) > latestMockTs && latestMockTs > 0;

              if (!explicitlyUntickedAfterMock) {
                cur.mocked = true;
                cur.mocked_date = latestMock?.date || cur.mocked_date || getTodayKey();
                cur.mockScore = Math.max(Number(cur.mockScore) || 0, bestAcc);
              }
            }
          } else if (!hasActiveQuizTask && !cur.manuallyTickedQuiz) {
            if (cur.mocked) {
              // Auto-heal: if all quiz logs for this topic were deleted from Quiz Log, clear the orphaned quiz tick & archive its active topic timing for Statistics only
              const prevMockedDate = cur.mocked_date || getTodayKey();
              cur.mocked = false;
              cur.mocked_date = null;
              cur.mockScore = null;
              cur.quizAttempts = 0;
              cur.mockAttempts = 0;

              try {
                let targetChanged = false;
                let altChanged = false;
                for (const kId of [canonicalId, altId, legacyId]) {
                  if (kId && syllabus[kId]?.mocked) {
                    syllabus[kId] = { ...syllabus[kId], mocked: false, mocked_date: null, mockScore: null, quizAttempts: 0, mockAttempts: 0 };
                    targetChanged = true;
                  }
                  if (kId && altSyllabus[kId]?.mocked) {
                    altSyllabus[kId] = { ...altSyllabus[kId], mocked: false, mocked_date: null, mockScore: null, quizAttempts: 0, mockAttempts: 0 };
                    altChanged = true;
                  }
                  if (kId && merged[kId]?.mocked) {
                    merged[kId] = { ...merged[kId], mocked: false, mocked_date: null, mockScore: null, quizAttempts: 0, mockAttempts: 0 };
                  }
                }
                if (targetChanged) write(targetKey, syllabus, true);
                if (altChanged) write(altKey, altSyllabus, true);
                archiveTopicSessionsForStatsOnly(sub.id, tName, canonicalId, altId, prevMockedDate);
              } catch {}
            } else if (!cur.covered && !cur.revised) {
              // Also ensure no orphaned unarchived quiz session remains on an uncovered topic with 0 active quiz logs
              try {
                const rawSess = read(KEYS.sessions, []);
                if (Array.isArray(rawSess) && rawSess.some((s) => s && !s.stats_only_archived && normalizeTopicForMatch(s.topic || s.task_title) === normT)) {
                  archiveTopicSessionsForStatsOnly(sub.id, tName, canonicalId, altId, getTodayKey());
                }
              } catch {}
            }
          }

          if (Object.keys(cur).length > 0) {
            merged[canonicalId] = cur;
          }
        }
      }
    }
  } catch (err) {
    console.warn("Syllabus reconciliation notice:", err);
  }

  _syllabusProgressCache.set(exam, {
    syllabus,
    altSyllabus,
    topicNotes,
    rawMocks: rawMocksRef,
    rawTasks: rawTasksRef,
    result: merged,
  });

  return merged;
}
export function setSyllabusTopic(id, patch, examOverride = null) {
  const t0 = performance.now();
  const exam = examOverride || getSelectedExam();
  const targetKey = exam === "cpo" ? KEYS.cpoSyllabus : KEYS.syllabus;
  const data = read(targetKey, {}) || {};
  const today = getTodayKey();
  const now = Date.now();
  const merged = { ...patch, updatedAt: now };
  if (patch.revised === true) merged.revised_date = today;
  if (patch.mocked === true) merged.mocked_date = today;
  if (patch.covered === true) merged.covered_date = today;
  data[id] = { covered: false, revised: false, mockScore: null, notes: "", noteImages: [], ...(data[id] || {}), ...merged };
  write(targetKey, data);

  // Also sync matching topic in the other exam store so switching CGL <-> CPO or viewing Dashboard stays in sync
  try {
    const otherExam = exam === "cpo" ? "cgl" : "cpo";
    const otherKey = otherExam === "cpo" ? KEYS.cpoSyllabus : KEYS.syllabus;
    const otherData = read(otherKey, {}) || {};
    let matchedSubId = null;
    let matchedTopicTitle = null;
    for (const sub of getSubjects()) {
      for (const h of getSyllabus(sub.id, exam) || []) {
        for (let i = 0; i < (h.topics || []).length; i++) {
          if (syllabusTopicId(sub.id, h, i) === id || buildTopicId(sub.id, h.id, h.topics[i]) === id) {
            matchedSubId = sub.id;
            matchedTopicTitle = h.topics[i];
            break;
          }
        }
        if (matchedTopicTitle) break;
      }
      if (matchedTopicTitle) break;
    }
    if (matchedSubId && matchedTopicTitle) {
      const normTarget = normalizeTopicForMatch(matchedTopicTitle);
      let otherChanged = false;
      for (const h of getSyllabus(matchedSubId, otherExam) || []) {
        for (let i = 0; i < (h.topics || []).length; i++) {
          if (normalizeTopicForMatch(h.topics[i]) === normTarget) {
            const otherId = syllabusTopicId(matchedSubId, h, i);
            otherData[otherId] = {
              covered: false,
              revised: false,
              mockScore: null,
              notes: "",
              noteImages: [],
              ...(otherData[otherId] || {}),
              ...merged,
            };
            otherChanged = true;
          }
        }
      }
      if (otherChanged) {
        write(otherKey, otherData);
      }
    }
  } catch {}

  if (patch.notes !== undefined || patch.noteImages !== undefined) {
    const topicNotes = read("ssc_topic_notes", {}) || {};
    topicNotes[id] = {
      ...(topicNotes[id] || {}),
      notes: data[id].notes || "",
      noteImages: Array.isArray(data[id].noteImages) ? data[id].noteImages : [],
      updatedAt: now,
    };
    write("ssc_topic_notes", topicNotes);
  }

  dispatchStorageChange(targetKey);
  const t1 = performance.now();
  if (t1 - t0 > 16) {
    console.info(`[Perf] syllabus topic update took ${(t1 - t0).toFixed(2)}ms (>16ms)`);
  }
  return data[id];
}

const STATS_ARCHIVED_ACTIVITY_KEY = "ssc_stats_archived_activity_v1";

function archiveTopicSessionsForStatsOnly(subId, topicTitle, canonicalId = null, altId = null, fallbackDate = null, deletedMock = null) {
  try {
    const normTarget = normalizeTopicForMatch(topicTitle);
    const resolvedSub = getSubjectById(subId);
    const targetSubId = (resolvedSub?.id || String(subId || "quant")).toLowerCase();
    const targetSubName = resolvedSub?.name || "Subject";

    // 1. Mark matching active sessions in ssc_sessions as stats_only_archived = true
    const rawSessions = read(KEYS.sessions, []);
    const sessions = Array.isArray(rawSessions) ? [...rawSessions] : [];
    let sessionsChanged = false;
    let foundSessionForTopic = false;
    let archivedDate = fallbackDate || deletedMock?.date || getTodayKey();

    for (let i = 0; i < sessions.length; i++) {
      const s = sessions[i];
      if (!s || typeof s !== "object") continue;
      const sSubId = (getSubjectById(s.subject_id || s.subjectId)?.id || String(s.subject_id || s.subjectId || "")).toLowerCase();
      if (targetSubId && sSubId && sSubId !== targetSubId) continue;

      const sTid = s.topic_id || s.topicId;
      const sNorm = normalizeTopicForMatch(s.topic || s.task_title);
      const idMatch = (canonicalId && sTid === canonicalId) || (altId && sTid === altId);
      const nameMatch = normTarget && sNorm && (sNorm === normTarget || sNorm === `quiz ${normTarget}`);

      if (idMatch || nameMatch) {
        foundSessionForTopic = true;
        if (s.date) archivedDate = String(s.date).slice(0, 10);
        if (!s.stats_only_archived) {
          sessions[i] = { ...s, stats_only_archived: true };
          sessionsChanged = true;
        }
      }
    }

    // If a deleted mock had duration but no session row existed in ssc_sessions, preserve a stats-only session
    if (!foundSessionForTopic && deletedMock) {
      const durSec =
        Number(deletedMock.duration_seconds) ||
        Number(deletedMock.duration) ||
        Number(deletedMock.time_taken) ||
        Math.max(60, (Number(deletedMock.attempted || deletedMock.total_questions) || 10) * 30);
      const mDate = deletedMock.date || (deletedMock.created_at ? String(deletedMock.created_at).slice(0, 10) : archivedDate);
      archivedDate = mDate;
      sessions.push({
        id: `stats-arch-sess-${deletedMock.id || uid()}`,
        task_id: `mock-${deletedMock.id || uid()}`,
        task_title: `Quiz: ${topicTitle}`,
        subject_id: targetSubId,
        subject_name: deletedMock.subject_name || targetSubName,
        topic: topicTitle,
        topic_id: canonicalId || altId || deletedMock.topic_id,
        heading_id: deletedMock.heading_id,
        duration_seconds: durSec,
        session_type: "quiz",
        date: mDate,
        started_at: deletedMock.created_at || new Date().toISOString(),
        stats_only_archived: true,
      });
      sessionsChanged = true;
    }

    if (sessionsChanged) {
      _cachedRawSessions = null;
      _cachedNormalizedSessions = [];
      _cachedNormalizedStatsSessions = [];
      write(KEYS.sessions, sessions, true);
    }

    // 2. Mark matching completed quiz tasks in ssc_tasks as stats_only_archived = true
    const rawTasks = read(KEYS.tasks, []);
    if (Array.isArray(rawTasks) && rawTasks.length > 0) {
      let tasksChanged = false;
      const nextTasks = rawTasks.map((t) => {
        if (!t || t.stats_only_archived) return t;
        const tSub = (getSubjectById(t.subject_id || t.subjectId)?.id || String(t.subject_id || t.subjectId || "")).toLowerCase();
        if (targetSubId && tSub && tSub !== targetSubId) return t;
        const tNorm = normalizeTopicForMatch(t.topic || t.title);
        if (normTarget && tNorm === normTarget && (t.type === "quiz" || t.type === "mock")) {
          tasksChanged = true;
          return { ...t, stats_only_archived: true };
        }
        return t;
      });
      if (tasksChanged) {
        write(KEYS.tasks, nextTasks, true);
      }
    }

    // 3. Record in ssc_stats_archived_activity_v1 so Statistics Daily Calendar retains the completed quiz log
    if (topicTitle) {
      const rawArch = read(STATS_ARCHIVED_ACTIVITY_KEY, []);
      const archList = Array.isArray(rawArch) ? [...rawArch] : [];
      const exists = archList.some(
        (a) =>
          a &&
          a.date === archivedDate &&
          String(a.subject_id).toLowerCase() === targetSubId &&
          normalizeTopicForMatch(a.topic) === normTarget
      );
      if (!exists) {
        archList.push({
          id: deletedMock?.id || uid(),
          date: archivedDate,
          subject_id: targetSubId,
          subject_name: targetSubName,
          topic: topicTitle,
          type: "quiz",
          accuracy: deletedMock?.accuracy ?? null,
          archived_at: new Date().toISOString(),
        });
        write(STATS_ARCHIVED_ACTIVITY_KEY, archList, true);
      }
    }
  } catch (err) {
    console.warn("archiveTopicSessionsForStatsOnly error:", err);
  }
}

export function archiveTopicQuizAndClearActiveState(subId, topicTitle, headingId = null, candidateTopicId = null, deletedMock = null) {
  if (!subId && !topicTitle && !candidateTopicId) return;
  const now = Date.now();
  const clearPatch = {
    mocked: false,
    mocked_date: null,
    mockScore: null,
    quizAttempts: 0,
    mockAttempts: 0,
    manuallyTickedQuiz: false,
    updatedAt: now,
  };

  let prevMockedDate = deletedMock?.date || null;
  const normTarget = normalizeTopicForMatch(topicTitle);

  for (const ex of ["cgl", "cpo"]) {
    const targetKey = ex === "cpo" ? KEYS.cpoSyllabus : KEYS.syllabus;
    const data = read(targetKey, {}) || {};
    let changed = false;

    for (const [k, val] of Object.entries(data)) {
      if (!val || typeof val !== "object") continue;
      if (candidateTopicId && k === candidateTopicId) {
        if (val.mocked_date && !prevMockedDate) prevMockedDate = val.mocked_date;
        data[k] = { ...val, ...clearPatch };
        changed = true;
      }
    }

    const syl = getSyllabus(subId, ex) || [];
    for (const h of syl) {
      if (headingId && h.id && h.id !== headingId) continue;
      for (let i = 0; i < (h.topics || []).length; i++) {
        const tClean = normalizeTopicForMatch(h.topics[i]);
        if (normTarget && tClean === normTarget) {
          const cid = syllabusTopicId(subId, h, i);
          const aid = buildTopicId(subId, h.id, h.topics[i]);
          if (data[cid]?.mocked_date && !prevMockedDate) prevMockedDate = data[cid].mocked_date;
          data[cid] = { ...(data[cid] || {}), ...clearPatch };
          if (data[aid]) {
            data[aid] = { ...data[aid], ...clearPatch };
          }
          changed = true;
        }
      }
    }

    if (changed) {
      write(targetKey, data);
      dispatchStorageChange(targetKey);
    }
  }

  archiveTopicSessionsForStatsOnly(subId, topicTitle, candidateTopicId, null, prevMockedDate || getTodayKey(), deletedMock);
  dispatchStorageChange();
}

export function untickTopicQuiz(subId, topicTitle, headingId = null, topicId = null) {
  // Protected: Attended quiz progress and Mock Log records must NEVER be unchecked or deleted by a tick click.
  // Users can view solutions or re-attend via the Attended Quiz Action Modal instead.
  return false;
}

/** Study + Revised + Mock-attended topics & tasks for a specific day (per-day activity log). */
export function getDayActivity(dateKey, options = {}) {
  const includeStatsArchived = Boolean(options && options.includeStatsArchived);
  const cglProgress = read(KEYS.syllabus, {}) || {};
  const cpoProgress = read(KEYS.cpoSyllabus, {}) || {};
  const allTasksRef = read(KEYS.tasks, null);
  const allMocksRef = read(KEYS.mocks, null);
  const allSessionsRef = read(KEYS.sessions, null);
  const cacheKey = `${dateKey}::${includeStatsArchived ? 1 : 0}`;
  const cached = _dayActivityCache.get(cacheKey);
  if (
    cached &&
    cached.cglProgress === cglProgress &&
    cached.cpoProgress === cpoProgress &&
    cached.allTasks === allTasksRef &&
    cached.allMocks === allMocksRef &&
    cached.allSessions === allSessionsRef &&
    !includeStatsArchived
  ) {
    return cached.result;
  }
  const study = [];
  const revised = [];
  const mocked = [];
  const seenStudy = new Set();
  const seenRevised = new Set();
  const seenMocked = new Set();

  const addStudyItem = (subId, subName, topicName) => {
    if (!topicName) return;
    const norm = normalizeTopicForMatch(topicName) || topicName.trim().toLowerCase();
    const key = `${subId}::${norm}`;
    if (!seenStudy.has(key)) {
      seenStudy.add(key);
      study.push({ subject_id: subId, subject_name: subName, topic: topicName });
    }
  };

  const addRevisedItem = (subId, subName, topicName) => {
    if (!topicName) return;
    const norm = normalizeTopicForMatch(topicName) || topicName.trim().toLowerCase();
    const key = `${subId}::${norm}`;
    if (!seenRevised.has(key)) {
      seenRevised.add(key);
      revised.push({ subject_id: subId, subject_name: subName, topic: topicName });
    }
  };

  const addMockedItem = (subId, subName, topicName) => {
    if (!topicName) return;
    const norm = normalizeTopicForMatch(topicName) || topicName.trim().toLowerCase();
    const key = `${subId}::${norm}`;
    if (!seenMocked.has(key)) {
      seenMocked.add(key);
      mocked.push({ subject_id: subId, subject_name: subName, topic: topicName });
    }
  };

  // 1. Scan syllabus progress across both CGL and CPO syllabi
  const subjects = getSubjects();
  for (const exam of ["cgl", "cpo"]) {
    const store = exam === "cpo" ? cpoProgress : cglProgress;
    for (const sub of subjects) {
      if (!sub?.id) continue;
      for (const h of getSyllabus(sub.id, exam) || []) {
        for (let i = 0; i < (h.topics || []).length; i++) {
          const tName = h.topics[i];
          const id = syllabusTopicId(sub.id, h, i);
          const altId = buildTopicId(sub.id, h.id, tName);
          const p = store[id] || store[altId] || {};
          if (p.covered === true && p.covered_date === dateKey) {
            addStudyItem(sub.id, sub.name, tName);
          }
          if (p.revised === true && p.revised_date === dateKey) {
            addRevisedItem(sub.id, sub.name, tName);
          }
          if (p.mocked === true && p.mocked_date === dateKey) {
            addMockedItem(sub.id, sub.name, tName);
          }
        }
      }
    }
  }

  // 2. Scan completed tasks on dateKey (study, revision, quiz)
  const allTasks = read(KEYS.tasks, []);
  if (Array.isArray(allTasks)) {
    for (const t of allTasks) {
      if (!t || t.archived || t.status !== "completed" || isQuizDiscarded(t.id)) continue;
      if (!includeStatsArchived && t.stats_only_archived) continue;
      const completedDate =
        t.completed_date ||
        (t.completed_at && typeof t.completed_at === "string" ? t.completed_at.slice(0, 10) : null) ||
        t.date;
      if (completedDate !== dateKey && t.date !== dateKey) continue;
      const rawSub = t.subject_id || t.subjectId || "quant";
      const resolvedSub = getSubjectById(rawSub);
      const sId = resolvedSub?.id || rawSub;
      const sName = resolvedSub?.name || "Subject";
      const label = t.topic || t.title || "Task";
      if (t.type === "study") {
        addStudyItem(sId, sName, label);
      } else if (t.type === "revision" || t.type === "revise") {
        addRevisedItem(sId, sName, label);
      } else if (t.type === "quiz" || t.type === "mock") {
        addMockedItem(sId, sName, label);
      }
    }
  }

  // 3. Include any topic mocks attempted on dateKey
  const allMocks = read(KEYS.mocks, []);
  if (Array.isArray(allMocks)) {
    for (const m of allMocks) {
      if (m && !isQuizDiscarded(m.id) && m.date === dateKey && m.topic) {
        const rawSub = m.subject_id || m.subjectId || m.subject || "quant";
        const resolvedSub = getSubjectById(rawSub) || getSubjectById(m.subject_name);
        const sId = resolvedSub?.id || rawSub;
        const sName = resolvedSub?.name || m.subject_name || "Subject";
        addMockedItem(sId, sName, m.topic);
      }
    }
  }

  // 4. Include any quiz focus sessions recorded on dateKey
  const allSessions = read(KEYS.sessions, []);
  if (Array.isArray(allSessions)) {
    for (const s of allSessions) {
      if (!s || isQuizDiscarded(s.id)) continue;
      if (!includeStatsArchived && s.stats_only_archived) continue;
      if (s.date === dateKey && s.session_type === "quiz" && s.topic) {
        const rawSub = s.subject_id || s.subjectId || s.subject || "quant";
        const resolvedSub = getSubjectById(rawSub) || getSubjectById(s.subject_name);
        const sId = resolvedSub?.id || rawSub;
        const sName = resolvedSub?.name || s.subject_name || "Subject";
        addMockedItem(sId, sName, s.topic);
      }
    }
  }

  // 5. When requested by Statistics / Calendar (includeStatsArchived = true), also include deleted/archived quiz logs
  if (includeStatsArchived) {
    const archivedActivities = read(STATS_ARCHIVED_ACTIVITY_KEY, []);
    if (Array.isArray(archivedActivities)) {
      for (const a of archivedActivities) {
        if (a && a.date === dateKey && a.topic) {
          const sId = a.subject_id || "quant";
          const sName = a.subject_name || getSubjectById(sId)?.name || "Subject";
          addMockedItem(sId, sName, a.topic);
        }
      }
    }
    const trashItems = read(KEYS.trash, []);
    if (Array.isArray(trashItems)) {
      for (const item of trashItems) {
        if (item && item.type === "topic_mock" && item.data) {
          const m = item.data;
          const mDate = m.date || (m.created_at ? String(m.created_at).slice(0, 10) : "");
          if (mDate === dateKey && (m.topic || item.topic)) {
            const sId = m.subject_id || item.subject_id || "quant";
            const sName = m.subject_name || item.subject_name || getSubjectById(sId)?.name || "Subject";
            addMockedItem(sId, sName, m.topic || item.topic);
          }
        }
      }
    }
  }

  const result = { study, revised, mocked };
  if (!includeStatsArchived) {
    _dayActivityCache.set(cacheKey, {
      cglProgress,
      cpoProgress,
      allTasks: allTasksRef,
      allMocks: allMocksRef,
      allSessions: allSessionsRef,
      result,
    });
  }
  return result;
}

/* ── Retroactive Topic Migration & Data Isolation ── */
let hasMigratedTopics =
  typeof localStorage !== "undefined" && localStorage.getItem("ssc_retroactive_migrated_v2") === "1";

export function runRetroactiveTopicMigration(force = false) {
  if (hasMigratedTopics && !force) return;
  hasMigratedTopics = true;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("ssc_retroactive_migrated_v2", "1");
    }
  } catch {}
  try {
    let hasChanges = false;

    // 1. Custom Syllabus Migration: Rename old "Miscellaneous" topics
    const customSyllabus = read("ssc_custom_syllabus_v1", null);
    if (customSyllabus && typeof customSyllabus === "object") {
      let customChanged = false;
      for (const [subId, headings] of Object.entries(customSyllabus)) {
        if (Array.isArray(headings)) {
          for (const h of headings) {
            if (h && Array.isArray(h.topics)) {
              for (let i = 0; i < h.topics.length; i++) {
                const raw = h.topics[i];
                if (raw === "Miscellaneous") {
                  h.topics[i] = `${getHeadingShortCode(h.id, h.title)} - Miscellaneous`;
                  customChanged = true;
                } else if (raw === "Sources of the Constitution & Miscellaneous") {
                  h.topics[i] = "Polity - Miscellaneous";
                  customChanged = true;
                } else if (raw === "Heredity, Evolution & Miscellaneous") {
                  h.topics[i] = "Bio - Miscellaneous";
                  customChanged = true;
                } else if (raw === "Important Bills & Miscellaneous") {
                  h.topics[i] = "CA - Miscellaneous";
                  customChanged = true;
                } else if (raw === "Miscellaneous Reasoning Problems") {
                  h.topics[i] = "VR - Miscellaneous";
                  customChanged = true;
                }
              }
            }
          }
        }
      }
      if (customChanged) {
        write("ssc_custom_syllabus_v1", customSyllabus);
        hasChanges = true;
      }
    }

    // 2. Mock Attempts Migration
    const mocks = read(KEYS.mocks, []);
    if (Array.isArray(mocks) && mocks.length > 0) {
      let mocksChanged = false;
      for (const m of mocks) {
        if (!m) continue;
        const subId = m.subject_id || m.subjectId || "quant";
        const syl = getSyllabus(subId);
        
        let hId = m.heading_id || m.headingId || "";
        let hTitle = m.heading || m.heading_title || "";
        
        // If heading_id missing, find it from syllabus
        if (!hId && syl.length) {
          if (hTitle) {
            const match = syl.find((h) => h.title.toLowerCase().includes(hTitle.toLowerCase()) || hTitle.toLowerCase().includes(h.title.toLowerCase()));
            if (match) {
              hId = match.id;
              hTitle = match.title;
            }
          }
          if (!hId && m.topic) {
            const match = syl.find((h) => (h.topics || []).some((t) => t.toLowerCase() === m.topic.toLowerCase() || (m.topic.toLowerCase() === "miscellaneous" && t.toLowerCase().includes("miscellaneous"))));
            if (match) {
              hId = match.id;
              hTitle = match.title;
            }
          }
          if (!hId && syl.length > 0) {
            hId = syl[0].id;
            hTitle = syl[0].title;
          }
        }

        // Rename old Miscellaneous topics
        let topicName = m.topic || "General";
        if (topicName === "Miscellaneous") {
          const shortCode = getHeadingShortCode(hId, hTitle);
          topicName = `${shortCode} - Miscellaneous`;
          mocksChanged = true;
        } else if (topicName === "Sources of the Constitution & Miscellaneous") {
          topicName = "Polity - Miscellaneous";
          mocksChanged = true;
        } else if (topicName === "Heredity, Evolution & Miscellaneous") {
          topicName = "Bio - Miscellaneous";
          mocksChanged = true;
        } else if (topicName === "Important Bills & Miscellaneous") {
          topicName = "CA - Miscellaneous";
          mocksChanged = true;
        } else if (topicName === "Miscellaneous Reasoning Problems") {
          topicName = "VR - Miscellaneous";
          mocksChanged = true;
        }

        const expectedTopicId = buildTopicId(subId, hId, topicName);
        if (m.subject_id !== subId || m.heading_id !== hId || m.heading !== hTitle || m.heading_title !== hTitle || m.topic !== topicName || m.topic_id !== expectedTopicId) {
          m.subject_id = subId;
          m.heading_id = hId;
          m.heading = hTitle;
          m.heading_title = hTitle;
          m.topic = topicName;
          m.topic_id = expectedTopicId;
          mocksChanged = true;
        }
      }
      if (mocksChanged) {
        write(KEYS.mocks, mocks);
        hasChanges = true;
      }
    }

    // 3. Drafts Migration
    const drafts = read(KEYS.drafts, []);
    if (Array.isArray(drafts) && drafts.length > 0) {
      let draftsChanged = false;
      for (const d of drafts) {
        if (!d) continue;
        const subId = d.subject_id || "quant";
        const syl = getSyllabus(subId);
        let hId = d.heading_id || d.headingId || "";
        let hTitle = d.heading || d.heading_title || "";
        if (!hId && syl.length) {
          if (hTitle) {
            const match = syl.find((h) => h.title.toLowerCase().includes(hTitle.toLowerCase()) || hTitle.toLowerCase().includes(h.title.toLowerCase()));
            if (match) { hId = match.id; hTitle = match.title; }
          }
          if (!hId && d.topic) {
            const match = syl.find((h) => (h.topics || []).some((t) => t.toLowerCase() === d.topic.toLowerCase() || (d.topic.toLowerCase() === "miscellaneous" && t.toLowerCase().includes("miscellaneous"))));
            if (match) { hId = match.id; hTitle = match.title; }
          }
        }
        let topicName = d.topic || "Custom Quiz";
        if (topicName === "Miscellaneous") {
          const shortCode = getHeadingShortCode(hId, hTitle);
          topicName = `${shortCode} - Miscellaneous`;
          draftsChanged = true;
        }
        const expectedTopicId = buildTopicId(subId, hId, topicName);
        if (d.heading_id !== hId || d.heading !== hTitle || d.heading_title !== hTitle || d.topic !== topicName || d.topic_id !== expectedTopicId) {
          d.heading_id = hId;
          d.heading = hTitle;
          d.heading_title = hTitle;
          d.topic = topicName;
          d.topic_id = expectedTopicId;
          draftsChanged = true;
        }
      }
      if (draftsChanged) {
        write(KEYS.drafts, drafts);
        hasChanges = true;
      }
    }

    // 4. Mistakes Migration
    const mistakes = read(KEYS.mistakes, []);
    if (Array.isArray(mistakes) && mistakes.length > 0) {
      let mistakesChanged = false;
      for (const mis of mistakes) {
        if (!mis) continue;
        const subId = mis.subject_id || "quant";
        const syl = getSyllabus(subId);
        let hId = mis.heading_id || mis.headingId || "";
        let hTitle = mis.heading || mis.heading_title || "";
        if (!hId && syl.length) {
          if (mis.topic) {
            const match = syl.find((h) => (h.topics || []).some((t) => t.toLowerCase() === mis.topic.toLowerCase() || (mis.topic.toLowerCase() === "miscellaneous" && t.toLowerCase().includes("miscellaneous"))));
            if (match) { hId = match.id; hTitle = match.title; }
          }
        }
        let topicName = mis.topic || "General";
        if (topicName === "Miscellaneous") {
          const shortCode = getHeadingShortCode(hId, hTitle);
          topicName = `${shortCode} - Miscellaneous`;
          mistakesChanged = true;
        }
        const expectedTopicId = buildTopicId(subId, hId, topicName);
        if (mis.heading_id !== hId || mis.topic !== topicName || mis.topic_id !== expectedTopicId) {
          mis.heading_id = hId;
          mis.heading = hTitle;
          mis.topic = topicName;
          mis.topic_id = expectedTopicId;
          mistakesChanged = true;
        }
      }
      if (mistakesChanged) {
        write(KEYS.mistakes, mistakes);
        hasChanges = true;
      }
    }

    // 5. Active & Paused Quizzes Migration
    const pausedBySub = read(PAUSED_QUIZZES_BY_SUBJECT_KEY, {});
    let pausedChanged = false;
    for (const [k, p] of Object.entries(pausedBySub)) {
      if (p && p.topic === "Miscellaneous") {
        const shortCode = getHeadingShortCode(p.heading_id || p.headingId, p.heading || p.heading_title);
        p.topic = `${shortCode} - Miscellaneous`;
        p.topic_id = buildTopicId(p.subjectId || p.subject_id, p.heading_id || p.headingId, p.topic);
        pausedChanged = true;
      }
    }
    if (pausedChanged) {
      write(PAUSED_QUIZZES_BY_SUBJECT_KEY, pausedBySub);
      hasChanges = true;
    }

    const activePrimary = read(ACTIVE_QUIZ_KEY, null);
    if (activePrimary && activePrimary.topic === "Miscellaneous") {
      const shortCode = getHeadingShortCode(activePrimary.heading_id || activePrimary.headingId, activePrimary.heading || activePrimary.heading_title);
      activePrimary.topic = `${shortCode} - Miscellaneous`;
      activePrimary.topic_id = buildTopicId(activePrimary.subjectId || activePrimary.subject_id, activePrimary.heading_id || activePrimary.headingId, activePrimary.topic);
      write(ACTIVE_QUIZ_KEY, activePrimary);
      hasChanges = true;
    }

    // 6. Used Questions re-key
    const used = read(KEYS.usedQuestions, {});
    let usedChanged = false;
    for (const [key, qList] of Object.entries(used)) {
      if (key.includes("||Miscellaneous")) {
        const parts = key.split("||");
        const sId = parts[0];
        const hId = parts.length === 3 ? parts[1] : "";
        const shortCode = getHeadingShortCode(hId);
        const newKey = hId ? `${sId}||${hId}||${shortCode} - Miscellaneous` : `${sId}||${shortCode} - Miscellaneous`;
        used[newKey] = qList;
        usedChanged = true;
      }
    }
    if (usedChanged) {
      write(KEYS.usedQuestions, used);
      hasChanges = true;
    }

    if (hasChanges) {
      saveUserProgressToFirestore();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("ssc-storage"));
      }
    }
  } catch (err) {
    console.warn("Retroactive topic migration error:", err);
  }
}

/** No fabricated seed data — tasks, mocks and upcoming items start empty
 *  and are created only by the user (fixes the made-up "0/20" task count). */
export function ensureDefaults() {
  if (hasMigratedTopics) return;
  if (typeof window !== "undefined") {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(() => runRetroactiveTopicMigration(), { timeout: 2000 });
    } else {
      setTimeout(runRetroactiveTopicMigration, 100);
    }
  }
}

// Defer retroactive topic migration until after initial paint to prevent main-thread lockup
if (typeof window !== "undefined") {
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(() => runRetroactiveTopicMigration(), { timeout: 2000 });
  } else {
    setTimeout(runRetroactiveTopicMigration, 200);
  }
}

/* ── Tasks ── */
export function getTasks() {
  return read(KEYS.tasks, []).filter((t) => t && !isQuizDiscarded(t.id));
}
export function getTodayTasks() {
  return read(KEYS.tasks, []).filter((t) => t && !t.archived && !isQuizDiscarded(t.id));
}
export function addTask(title, subject_id, type = "study", topic = null, reminderTime = null, repeat = false) {
  const tasks = read(KEYS.tasks, []);
  const task = {
    id: uid(),
    title,
    subject_id,
    topic,
    type,
    status: "pending",
    date: getTodayKey(),
    completed_at: null,
    time_spent: 0,
    archived: false,
    reminder_time: reminderTime,
    last_notified_date: null,
    repeat: !!repeat,
    created_at: new Date().toISOString(),
  };
  tasks.push(task);
  write(KEYS.tasks, tasks);
  if (reminderTime) {
    import("./notifications").then(({ scheduleTaskBackgroundNotification }) => {
      scheduleTaskBackgroundNotification(task);
    }).catch(() => {});
    import("../utils/localReminderEngine.js").then(({ syncLocalNotificationsWithSW }) => {
      syncLocalNotificationsWithSW();
    }).catch(() => {});
  }
  return task;
}
export function toggleTask(id) {
  const tasks = read(KEYS.tasks, []);
  const idx = tasks.findIndex((t) => t && t.id === id);
  if (idx < 0) {
    return null;
  }
  const prevTask = tasks[idx];
  const done = prevTask.status === "completed";
  const today = getTodayKey();
  const nowIso = new Date().toISOString();
  tasks[idx] = {
    ...prevTask,
    status: done ? "pending" : "completed",
    date: done ? prevTask.date : today,
    completed_date: done ? null : today,
    completed_at: done ? null : nowIso,
  };
  write(KEYS.tasks, tasks);

  // Sync task completion directly with Syllabus topics across CGL and CPO
  try {
    const subId = prevTask.subject_id || prevTask.subjectId;
    const topicStr = prevTask.topic || prevTask.title;
    if (subId && topicStr) {
      const tType = prevTask.type || "study";
      if (tType === "study") {
        syncTopicAcrossSyllabi(subId, topicStr, null, null, {
          covered: !done,
          covered_date: !done ? today : null,
        });
      } else if (tType === "revision" || tType === "revise") {
        syncTopicAcrossSyllabi(subId, topicStr, null, null, {
          revised: !done,
          revised_date: !done ? today : null,
        });
      } else if (tType === "quiz" || tType === "mock") {
        syncTopicAcrossSyllabi(subId, topicStr, null, null, {
          mocked: !done,
          mocked_date: !done ? today : null,
        });
      }
    }
  } catch (err) {
    console.warn("Task->Syllabus sync notice:", err);
  }

  dispatchStorageChange(KEYS.tasks);
  import("../utils/localReminderEngine.js").then(({ syncLocalNotificationsWithSW }) => {
    syncLocalNotificationsWithSW();
  }).catch(() => {});
  return tasks[idx];
}
export function deleteTask(id) {
  recordDiscardedQuizLocally(id, "task_deleted");
  const filtered = read(KEYS.tasks, []).filter((t) => t && t.id !== id && !isQuizDiscarded(t.id));
  write(KEYS.tasks, filtered);
  import("../utils/localReminderEngine.js").then(({ syncLocalNotificationsWithSW }) => {
    syncLocalNotificationsWithSW();
  }).catch(() => {});
}
export function updateTaskTime(id, seconds) {
  try {
    const raw = read(KEYS.tasks, []);
    const tasks = Array.isArray(raw) ? [...raw] : [];
    const idx = tasks.findIndex((t) => t && t.id === id);
    if (idx >= 0) {
      tasks[idx] = {
        ...tasks[idx],
        time_spent: (Number(tasks[idx].time_spent) || 0) + (Number(seconds) || 0),
      };
      write(KEYS.tasks, tasks);
    }
  } catch (err) {
    console.error("Error updating task time:", err);
  } finally {
    dispatchStorageChange();
  }
}

/* ── Sessions ── */
export function normalizeSession(s) {
  if (!s || typeof s !== "object") return null;

  let date = s.dateKey || s.date;
  if (!date || typeof date !== "string") {
    const ts = s.started_at || s.timestamp || s.created_at || s.time || s.date_time;
    if (ts) {
      date = getLocalDateKey(ts);
    }
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
    date = getLocalDateKey(date);
  } else {
    date = date.trim();
  }
  if (!date || typeof date !== "string") date = getLocalDateKey();

  let duration_seconds = 0;
  if (typeof s.duration_seconds === "number" && !isNaN(s.duration_seconds)) {
    duration_seconds = s.duration_seconds;
  } else if (typeof s.duration_seconds === "string" && !isNaN(Number(s.duration_seconds))) {
    duration_seconds = Number(s.duration_seconds);
  } else if (typeof s.duration_minutes === "number" && !isNaN(s.duration_minutes)) {
    duration_seconds = s.duration_minutes * 60;
  } else if (typeof s.duration_minutes === "string" && !isNaN(Number(s.duration_minutes))) {
    duration_seconds = Number(s.duration_minutes) * 60;
  } else if (typeof s.minutes === "number" && !isNaN(s.minutes)) {
    duration_seconds = s.minutes * 60;
  } else if (typeof s.minutes === "string" && !isNaN(Number(s.minutes))) {
    duration_seconds = Number(s.minutes) * 60;
  } else if (typeof s.hours === "number" && !isNaN(s.hours)) {
    duration_seconds = s.hours * 3600;
  } else if (typeof s.hours === "string" && !isNaN(Number(s.hours))) {
    duration_seconds = Number(s.hours) * 3600;
  } else if (typeof s.duration === "number" && !isNaN(s.duration)) {
    duration_seconds = s.duration > 500 ? s.duration : s.duration * 60;
  } else if (typeof s.duration === "string") {
    const val = parseFloat(s.duration);
    if (!isNaN(val)) {
      if (s.duration.includes("h")) duration_seconds = val * 3600;
      else if (s.duration.includes("m")) duration_seconds = val * 60;
      else if (s.duration.includes("s")) duration_seconds = val;
      else duration_seconds = val > 500 ? val : val * 60;
    }
  }

  const rawSubId = s.subject_id || s.subjectId || s.subject;
  const sub = getSubjectById(rawSubId);
  const resolvedSubId = sub?.id || (rawSubId && rawSubId !== "unknown" ? rawSubId : "quant");
  const resolvedSubName =
    (s.subject_name && s.subject_name !== "unknown" && s.subject_name !== "Subject" ? s.subject_name : null) ||
    (s.subjectName && s.subjectName !== "unknown" && s.subjectName !== "Subject" ? s.subjectName : null) ||
    sub?.name ||
    (rawSubId && rawSubId !== "unknown" && rawSubId !== "gen" ? rawSubId : "General");

  return {
    ...s,
    id: s.id || uid(),
    date,
    duration_seconds: Math.max(0, Math.round(duration_seconds)),
    subject_id: resolvedSubId,
    subject_name: resolvedSubName,
    topic: s.topic || s.task_title || s.title || "General",
    task_title: s.task_title || s.title || s.topic || "General",
    session_type: s.session_type || s.type || s.category || "study",
    started_at: s.started_at || s.timestamp || new Date().toISOString(),
  };
}

export function getSessions(options = {}) {
  try {
    const includeStatsArchived = Boolean(options && options.includeStatsArchived);
    const raw = read(KEYS.sessions, []);
    const rawMocks = read(KEYS.mocks, []);
    const safeRaw = Array.isArray(raw) ? raw : [];
    const safeMocks = Array.isArray(rawMocks) ? rawMocks : [];
    if (
      _sessionsCacheValid &&
      safeRaw === _cachedRawSessions &&
      safeMocks === _cachedRawMocksForSessions
    ) {
      return includeStatsArchived ? _cachedNormalizedStatsSessions : _cachedNormalizedSessions;
    }
    _cachedRawSessions = safeRaw;
    _cachedRawMocksForSessions = safeMocks;

    const allNormalized = safeRaw
      .filter((s) => s && !isQuizDiscarded(s.id))
      .map(normalizeSession)
      .filter((s) => Boolean(s && typeof s === "object"));

    // Track ACTIVE (non-archived) quiz keys separately from ALL quiz keys so a prior
    // stats_only_archived session can NEVER suppress an active completed mock on Dashboard!
    const activeQuizKeys = new Set();
    const allQuizKeys = new Set();
    const archivedByQuizKey = new Map();

    for (let i = 0; i < allNormalized.length; i++) {
      const s = allNormalized[i];
      if (s.session_type === "quiz") {
        const canonicalSubId = getSubjectById(s.subject_id || s.subject_name)?.id || s.subject_id || "quant";
        const normT = normalizeTopicForMatch(s.topic || s.task_title);
        const key = `${s.date}::${canonicalSubId}::${normT}`;
        allQuizKeys.add(key);
        if (s.stats_only_archived) {
          if (!archivedByQuizKey.has(key)) archivedByQuizKey.set(key, []);
          archivedByQuizKey.get(key).push(i);
        } else {
          activeQuizKeys.add(key);
        }
      }
    }

    // Ensure every active completed mock in ssc_mocks has a corresponding ACTIVE quiz session
    // so both Dashboard and Statistics always reflect the exact timing without double-counting.
    for (const m of safeMocks) {
      if (!m || isQuizDiscarded(m.id) || !m.topic) continue;
      const mDate = m.dateKey || m.date || (m.completedAt || m.created_at ? getLocalDateKey(m.completedAt || m.created_at) : getLocalDateKey());
      const resolvedSub = getSubjectById(m.subject_id || m.subjectId || m.subject) || getSubjectById(m.subject_name);
      const subId = resolvedSub?.id || m.subject_id || m.subjectId || "quant";
      const normT = normalizeTopicForMatch(m.topic);
      const key = `${mDate}::${subId}::${normT}`;

      if (!activeQuizKeys.has(key)) {
        // If an active mock exists for this (date, subject, topic) and only an archived session
        // existed (e.g. from deleting a prior attempt of the same topic), promote the archived
        // session back to active so Dashboard matches Statistics with zero double-counting!
        const archivedIndices = archivedByQuizKey.get(key);
        const durSec =
          Number(m.duration_seconds) ||
          Number(m.timeTaken) ||
          Number(m.duration) ||
          Number(m.time_taken) ||
          Math.max(60, (Number(m.attempted || m.total_questions) || 10) * 30);

        if (archivedIndices && archivedIndices.length > 0) {
          const firstIdx = archivedIndices[0];
          const existingArch = allNormalized[firstIdx];
          allNormalized[firstIdx] = {
            ...existingArch,
            stats_only_archived: false,
            quiz_status: "completed",
            duration_seconds: Math.max(Number(existingArch.duration_seconds) || 0, Math.round(durSec)),
          };
          activeQuizKeys.add(key);
        } else {
          const synth = normalizeSession({
            id: `mock-sess-${m.id}`,
            task_id: `mock-${m.id}`,
            task_title: `Quiz: ${m.topic}`,
            subject_id: subId,
            subject_name: resolvedSub?.name || m.subject_name || "Subject",
            topic: m.topic,
            topic_id: m.topic_id,
            heading_id: m.heading_id,
            duration_seconds: durSec,
            session_type: "quiz",
            quiz_status: "completed",
            stats_only_archived: false,
            date: mDate,
            started_at: m.created_at || new Date().toISOString(),
          });
          if (synth) {
            allNormalized.push(synth);
            activeQuizKeys.add(key);
            allQuizKeys.add(key);
          }
        }
      }
    }

    // Active sessions exclude stats_only_archived (used by Syllabus, Subjects, and Home Dashboard)
    _cachedNormalizedSessions = allNormalized.filter((s) => !s.stats_only_archived);

    // Statistics sessions include stats_only_archived AND any deleted topic_mock sessions in Trash
    const statsNormalized = [...allNormalized];
    try {
      const trashItems = read(KEYS.trash, []);
      if (Array.isArray(trashItems)) {
        for (const tItem of trashItems) {
          if (tItem && tItem.type === "topic_mock" && tItem.data) {
            const m = tItem.data;
            const mTopic = m.topic || tItem.topic;
            if (!mTopic) continue;
            const mDate = m.dateKey || m.date || (m.completedAt || m.created_at ? getLocalDateKey(m.completedAt || m.created_at) : getLocalDateKey());
            const subId = getSubjectById(m.subject_id || m.subjectId || tItem.subject_id)?.id || "quant";
            const normT = normalizeTopicForMatch(mTopic);
            const key = `${mDate}::${subId}::${normT}`;
            if (!allQuizKeys.has(key)) {
              const durSec =
                Number(m.duration_seconds) ||
                Number(m.duration) ||
                Number(m.time_taken) ||
                Math.max(60, (Number(m.attempted || m.total_questions) || 10) * 30);
              const synth = normalizeSession({
                id: `trash-mock-sess-${m.id || tItem.id}`,
                task_id: `mock-${m.id || tItem.id}`,
                task_title: `Quiz: ${mTopic}`,
                subject_id: subId,
                subject_name: m.subject_name || getSubjectById(subId)?.name || "Subject",
                topic: mTopic,
                topic_id: m.topic_id,
                heading_id: m.heading_id,
                duration_seconds: durSec,
                session_type: "quiz",
                date: mDate,
                started_at: m.created_at || tItem.deleted_at || new Date().toISOString(),
                stats_only_archived: true,
              });
              if (synth) {
                statsNormalized.push(synth);
                allQuizKeys.add(key);
              }
            }
          }
        }
      }
    } catch {}

    _cachedNormalizedStatsSessions = statsNormalized;
    _sessionsCacheValid = true;
    return includeStatsArchived ? _cachedNormalizedStatsSessions : _cachedNormalizedSessions;
  } catch (err) {
    console.error("Error getting sessions:", err);
    return [];
  }
}
registerStudySessionsProvider(getSessions);
export function getTodaySessions() {
  try {
    const today = getTodayKey();
    return getSessions().filter((s) => s && s.date === today);
  } catch (err) {
    console.error("Error getting today sessions:", err);
    return [];
  }
}
export function addSession(session, options = {}) {
  try {
    const raw = read(KEYS.sessions, []);
    const sessions = Array.isArray(raw) ? [...raw] : [];
    if (session && typeof session === "object") {
      const resolvedSub = getSubjectById(session.subject_id || session.subjectId || session.subject);
      const now = Date.now();
      const entry = {
        id: session.id || uid(),
        ...session,
        subject_id: resolvedSub?.id || session.subject_id || session.subjectId || "quant",
        subject_name:
          resolvedSub?.name ||
          (session.subject_name && session.subject_name !== "Subject" ? session.subject_name : null) ||
          "Subject",
        duration_seconds: Math.max(0, Math.round(Number(session.duration_seconds) || 0)),
        date: session.date || getTodayKey(),
        updated_at: now,
        updatedAt: now,
      };
      sessions.push(entry);
      write(KEYS.sessions, sessions, Boolean(options.silent));
      if (options.flushSync !== false) {
        try {
          flushPendingLocalStorageMirrors();
        } catch {}
      }
      if (!options.silent) {
        dispatchStorageChange(KEYS.sessions);
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("focus-session-saved", {
              detail: { session: entry, date: entry.date },
            })
          );
          window.dispatchEvent(
            new CustomEvent("apex-study-time-updated", {
              detail: { dateKey: entry.date, sessionId: entry.id, source: "focus-session" },
            })
          );
        }
      }
      return entry;
    }
  } catch (err) {
    console.error("Error adding session:", err);
  }
  return null;
}

/**
 * Idempotently creates or updates a study/quiz session record by stable `session.id`.
 * Used for paused & in-progress quizzes so active elapsed time is immediately credited to
 * that day's subject timings without ever double-counting on resume or completion.
 */
export function upsertSession(session, options = {}) {
  try {
    if (!session || typeof session !== "object") return null;
    const dur = Math.max(0, Math.round(Number(session.duration_seconds) || 0));
    if (dur < 1) return null;

    const raw = read(KEYS.sessions, []);
    const sessions = Array.isArray(raw) ? [...raw] : [];
    const resolvedSub = getSubjectById(session.subject_id || session.subjectId || session.subject);
    const now = Date.now();
    const targetId = session.id || uid();
    const idx = sessions.findIndex((s) => s && s.id === targetId);

    const basePayload = {
      ...session,
      id: targetId,
      subject_id: resolvedSub?.id || session.subject_id || session.subjectId || "quant",
      subject_name:
        resolvedSub?.name ||
        (session.subject_name && session.subject_name !== "Subject" ? session.subject_name : null) ||
        "Subject",
      stats_only_archived: false,
      date: session.date || getTodayKey(),
      updated_at: now,
      updatedAt: now,
    };

    let savedEntry;
    if (idx >= 0) {
      const prev = sessions[idx];
      const prevDur = Math.max(0, Math.round(Number(prev?.duration_seconds) || 0));
      const nextDur = options.replace ? dur : Math.max(prevDur, dur);
      savedEntry = {
        ...prev,
        ...basePayload,
        started_at: prev?.started_at || basePayload.started_at || new Date(now).toISOString(),
        duration_seconds: nextDur,
      };
      sessions[idx] = savedEntry;
    } else {
      savedEntry = {
        ...basePayload,
        started_at: basePayload.started_at || new Date(now).toISOString(),
        duration_seconds: dur,
      };
      sessions.push(savedEntry);
    }

    write(KEYS.sessions, sessions, Boolean(options.silent));
    if (options.flushSync !== false) {
      try {
        flushPendingLocalStorageMirrors();
      } catch {}
    }
    if (!options.silent) {
      dispatchStorageChange(KEYS.sessions);
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("focus-session-saved", {
            detail: { session: savedEntry, date: savedEntry.date },
          })
        );
        if (savedEntry.session_type === "quiz") {
          const quizEvt = savedEntry.quiz_status === "completed" ? "quiz-completed" : "quiz-paused";
          window.dispatchEvent(
            new CustomEvent(quizEvt, {
              detail: { session: savedEntry, date: savedEntry.date },
            })
          );
        }
        window.dispatchEvent(
          new CustomEvent("apex-study-time-updated", {
            detail: {
              dateKey: savedEntry.date,
              sessionId: savedEntry.id,
              quizSessionId: savedEntry.quizSessionId || savedEntry.quiz_session_id,
              source: "upsert-session",
            },
          })
        );
      }
    }
    return savedEntry;
  } catch (err) {
    console.error("Error upserting session:", err);
    return null;
  }
}
export function deleteSession(id) {
  try {
    recordDiscardedQuizLocally(id, "session_deleted");
    const raw = read(KEYS.sessions, []);
    const sessions = Array.isArray(raw) ? raw : [];
    write(KEYS.sessions, sessions.filter((s) => s && s.id !== id && !isQuizDiscarded(s.id)));
  } catch (err) {
    console.error("Error deleting session:", err);
  } finally {
    dispatchStorageChange();
  }
}

/* ── Mocks ── */
export function getMocks() {
  const rawAll = read(KEYS.mocks, []);
  if (!Array.isArray(rawAll)) return [];
  const all = rawAll.filter((m) => m && !isQuizDiscarded(m.id));
  try {
    const rawAliases = StorageManager.getItem("ssc_renamed_topic_aliases", null);
    if (rawAliases && typeof rawAliases === "object") {
      let changed = false;
      const mapped = all.map((m) => {
        if (!m) return m;
        const subId = m.subject_id || m.subjectId;
        const subAliases = subId ? (rawAliases[subId] || {}) : {};
        const mT = (m.topic || "").trim().toLowerCase();
        if (subAliases[mT]) {
          const newT = subAliases[mT];
          if (m.topic !== newT) {
            changed = true;
            return { ...m, topic: newT };
          }
        }
        return m;
      });
      if (changed) {
        write(KEYS.mocks, mapped, true);
        return mapped;
      }
    }
  } catch {}
  return all;
}
export function addMock(data) {
  const mocks = read(KEYS.mocks, []);
  const accuracy = data.attempted > 0 ? Math.round((data.correct / data.attempted) * 100) : 0;
  const entry = {
    id: uid(),
    mode: data.mode || "ai",
    ...data,
    status: data.status || "completed",
    accuracy,
    date: data.date || getTodayKey(),
    created_at: data.created_at || new Date().toISOString(),
  };
  mocks.push(entry);
  write(KEYS.mocks, mocks);
  dispatchStorageChange();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("quiz-completed", { detail: { mock: entry, date: entry.date } }));
  }
  return entry;
}
export function deleteMock(id) {
  recordDiscardedQuizLocally(id, "mock_deleted");
  const current = read(KEYS.mocks, []);
  const item = current.find((m) => m && m.id === id);
  if (item) {
    moveToTrash(item, "topic_mock", item.name || `Quiz ${item.attempt_number || ""}`, {
      subject_id: item.subject_id,
      topic: item.topic,
      question_count: item.total_questions || item.questions?.length || 0,
    });
  }
  const remaining = current.filter((m) => m && m.id !== id && !isQuizDiscarded(m.id));
  write(KEYS.mocks, remaining);

  if (item) {
    const subId = item.subject_id || item.subjectId || "quant";
    const topicTitle = item.topic || "";
    const headingId = item.heading_id || item.headingId || null;
    const topicId = item.topic_id || item.topicId || null;
    const normTopic = normalizeTopicForMatch(topicTitle);

    const remainingForTopic = remaining.filter((m) => {
      if (!m) return false;
      const mSub = (m.subject_id || m.subjectId || "").toLowerCase();
      if (subId && mSub && mSub !== subId.toLowerCase()) return false;
      if (topicId && (m.topic_id || m.topicId) === topicId) return true;
      const mNorm = normalizeTopicForMatch(m.topic);
      return normTopic && mNorm === normTopic;
    });

    if (remainingForTopic.length === 0) {
      // No active quiz logs remain for this topic -> clear topic quiz tick and active topic timing in Syllabus/Subjects/Home while keeping log in Statistics
      archiveTopicQuizAndClearActiveState(subId, topicTitle, headingId, topicId, item);
    } else {
      // Update mockScore to best accuracy among remaining mocks for this topic
      const bestAcc = remainingForTopic.reduce((acc, m) => Math.max(acc, Number(m.accuracy) || 0), 0);
      const latestMock = remainingForTopic[remainingForTopic.length - 1];
      syncTopicAcrossSyllabi(subId, topicTitle, headingId, topicId, {
        mocked: true,
        mocked_date: latestMock?.date || getTodayKey(),
        mockScore: bestAcc,
      });
    }
  }

  dispatchStorageChange();
}
export function updateMock(id, data) {
  const mocks = read(KEYS.mocks, []);
  const idx = mocks.findIndex((m) => m.id === id);
  if (idx >= 0) {
    mocks[idx] = { ...mocks[idx], ...data };
    if (data.attempted != null && data.attempted > 0) mocks[idx].accuracy = Math.round((mocks[idx].correct / data.attempted) * 100);
    write(KEYS.mocks, mocks);
  }
  dispatchStorageChange();
}
export function renameMock(id, name) {
  const mocks = read(KEYS.mocks, []);
  const idx = mocks.findIndex((m) => m.id === id);
  if (idx >= 0) {
    mocks[idx].name = name;
    write(KEYS.mocks, mocks);
  }
  dispatchStorageChange();
}
export function renameFullLengthMock(date, name) {
  const all = read(KEYS.full_length, []);
  const idx = all.findIndex((m) => m.date === date);
  if (idx >= 0) {
    all[idx].custom_name = name;
    write(KEYS.full_length, all);
  }
  dispatchStorageChange();
}

/* ── Full Mock V2 (builder + runner with per-subject questions) ── */
const FULL_MOCK_V2_KEY = "ssc_full_mock_v2";

export function getFullMockAttempts() {
  return read(FULL_MOCK_V2_KEY, []).filter((m) => m && !isQuizDiscarded(m.id));
}
export function getFullMockAttempt(id) {
  return getFullMockAttempts().find((m) => m.id === id) || null;
}
export function saveFullMockAttempt(data) {
  const all = read(FULL_MOCK_V2_KEY, []);
  const idx = all.findIndex((m) => m.id === data.id);
  if (idx >= 0) all[idx] = { ...all[idx], ...data };
  else all.unshift(data);
  write(FULL_MOCK_V2_KEY, all);
  dispatchStorageChange();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("quiz-completed", { detail: { fullMock: data, date: data?.date || getTodayKey() } }));
  }
  return data;
}
export function deleteFullMockAttemptV2(id) {
  recordDiscardedQuizLocally(id, "full_mock_deleted");
  const current = read(FULL_MOCK_V2_KEY, []);
  const item = current.find((m) => m.id === id);
  if (item) {
    moveToTrash(item, "full_mock", item.name || "Full Mock Test", {
      question_count: item.total_questions || 0,
    });
  }
  write(FULL_MOCK_V2_KEY, current.filter((m) => m && m.id !== id && !isQuizDiscarded(m.id)));
  dispatchStorageChange();
}
export function deleteFullMockSubjectAttempt(mockId, subjectId, attemptIndex) {
  const all = read(FULL_MOCK_V2_KEY, []);
  const idx = all.findIndex((m) => m.id === mockId);
  if (idx >= 0) {
    const subData = all[idx].subjects?.[subjectId];
    if (subData && Array.isArray(subData.attempts)) {
      subData.attempts.splice(attemptIndex, 1);
      if (subData.attempts.length > 0) {
        const last = subData.attempts[subData.attempts.length - 1];
        subData.correct = last.correct;
        subData.wrong = last.wrong;
        subData.score = last.score;
        subData.last_duration = last.duration;
      } else {
        delete subData.correct;
        delete subData.wrong;
        delete subData.score;
        delete subData.status;
        delete subData.last_duration;
      }
      write(FULL_MOCK_V2_KEY, all);
    }
  }
  dispatchStorageChange();
}
export function renameFullMockAttemptV2(id, name) {
  const all = read(FULL_MOCK_V2_KEY, []);
  const idx = all.findIndex((m) => m.id === id);
  if (idx >= 0) { all[idx].name = name; write(FULL_MOCK_V2_KEY, all); }
  dispatchStorageChange();
}
/** Edit the per-subject scores of an attended (V2) mock from the Mock Log. */
export function updateAttendedMockScores(id, scores) {
  const all = read(FULL_MOCK_V2_KEY, []);
  const idx = all.findIndex((m) => m.id === id);
  if (idx >= 0) {
    const subs = all[idx].subjects || {};
    for (const subId of Object.keys(scores)) {
      const s = scores[subId] || {};
      const correct = Math.max(0, Math.min(25, Number(s.correct) || 0));
      const wrong = s.wrong !== undefined && s.wrong !== "" ? Math.max(0, Math.min(25 - correct, Number(s.wrong) || 0)) : 0;
      const unattempt = s.unattempt !== undefined && s.unattempt !== "" ? Math.max(0, Math.min(25 - correct - wrong, Number(s.unattempt) || 0)) : Math.max(0, 25 - correct - wrong);
      const score = (correct * 2) - (wrong * 0.5);
      subs[subId] = { ...(subs[subId] || {}), correct, wrong, unattempt, score };
    }
    all[idx].subjects = subs;
    write(FULL_MOCK_V2_KEY, all);
  }
  dispatchStorageChange();
}
/** Mark an in-progress mock draft as finalized/ready for attending. */
export function finalizeFullMock(id) {
  const all = read(FULL_MOCK_V2_KEY, []);
  const idx = all.findIndex((m) => m.id === id);
  let res = null;
  if (idx >= 0) { all[idx].status = "ready"; write(FULL_MOCK_V2_KEY, all); res = all[idx]; }
  dispatchStorageChange();
  return res;
}
export function getCompletedFullMockCount() {
  const mocks = read(FULL_MOCK_V2_KEY, []);
  return mocks.filter((m) => {
    const ids = Object.keys(m.subjects || {});
    return ids.length > 0 && ids.every((id) => m.subjects[id]?.status === "completed");
  }).length;
}

/** List of full mocks completed today, each with its marks and max. Used by
 *  the share card to show per-mock scores (e.g. 1. 150/200, 2. 180/200). */
export function getTodayMockList() {
  const today = getTodayKey();
  const list = [];
  for (const m of getFullMockAttempts()) {
    const ids = Object.keys(m.subjects || {});
    if (ids.length === 0) continue;
    if (!ids.every((id) => m.subjects[id]?.status === "completed")) continue;
    const lastAtt = ids.map((id) => m.subjects[id]?.attempted_at).filter(Boolean).sort().pop();
    if (!lastAtt || !lastAtt.startsWith(today)) continue;
    const marks = ids.reduce((a, id) => a + (m.subjects[id]?.score || 0), 0);
    list.push({ marks: Math.round(marks), max: ids.length * 50 });
  }
  const fm = getFullLengthMocks().find((x) => x.date === today);
  if (fm) list.push({ marks: Math.round(fm.total || 0), max: 200 });
  return list;
}

export function toggleTaskRepeat(id) {
  const tasks = read(KEYS.tasks, []);
  const idx = tasks.findIndex((t) => t.id === id);
  let res = undefined;
  if (idx >= 0) {
    tasks[idx].repeat = !tasks[idx].repeat;
    write(KEYS.tasks, tasks);
    res = tasks[idx];
  }
  dispatchStorageChange();
  return res;
}

export function clearTaskReminder(id) {
  const tasks = read(KEYS.tasks, []);
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx >= 0) {
    tasks[idx].reminder_time = null;
    write(KEYS.tasks, tasks);
  }
  dispatchStorageChange();
}

/** A "full mock" is a logged mock test (no quiz mode) or one flagged full_mock. */
function isFullMock(m) { return m.full_mock === true || !m.mode; }
function isFirstAttempt(m) { return (m.attempt_number || 1) === 1; }
export function getMocksToday() {
  const today = getTodayKey();
  return read(KEYS.mocks, []).filter((m) => m.date === today);
}
export function getFullMocksTotal() {
  return read(KEYS.mocks, []).filter((m) => isFullMock(m) && isFirstAttempt(m)).length;
}
export function getTopicMocksToday() {
  return getMocksToday().filter((m) => !isFullMock(m) && isFirstAttempt(m)).length;
}
export function getFullMocksToday() {
  return getMocksToday().filter((m) => isFullMock(m) && isFirstAttempt(m)).length;
}

/* ── Full-length daily mock log (4 subjects × /25, carried forward) ── */
export function getFullLengthMocks() {
  return read(KEYS.full_length, []).sort((a, b) => (a.date || "").localeCompare(b.date || ""));
}
export function getFullLengthMockByDate(date) {
  const matches = read(KEYS.full_length, []).filter((m) => m.date === date);
  return matches.length > 0 ? matches[matches.length - 1] : null;
}
export function getFullLengthMocksByDate(date) {
  return read(KEYS.full_length, []).filter((m) => m.date === date);
}
export function saveFullLengthMock(date, scores, name, id = null) {
  const all = read(KEYS.full_length, []);
  const idx = id ? all.findIndex((m) => m.id === id) : -1;
  const normalizedScores = {};
  let totalMarks = 0;

  for (const sub of SSC_SUBJECTS) {
    const s = scores?.[sub.id] || {};
    const correct = s.correct !== "" && s.correct !== undefined ? Math.max(0, Math.min(25, Number(s.correct) || 0)) : 0;
    const wrong = s.wrong !== "" && s.wrong !== undefined ? Math.max(0, Math.min(25 - correct, Number(s.wrong) || 0)) : 0;
    const unattempt = s.unattempt !== "" && s.unattempt !== undefined ? Math.max(0, Math.min(25 - correct - wrong, Number(s.unattempt) || 0)) : Math.max(0, 25 - correct - wrong);
    const subScore = (correct * 2) - (wrong * 0.5);
    normalizedScores[sub.id] = {
      correct,
      wrong,
      unattempt,
      score: subScore,
    };
    totalMarks += subScore;
  }

  const entry = {
    id: idx >= 0 ? all[idx].id : (id || uid()),
    date: date || (idx >= 0 ? all[idx].date : getTodayKey()),
    scores: normalizedScores,
    total: Math.round(totalMarks * 10) / 10,
    custom_name: name !== undefined && name.trim() ? name.trim() : (idx >= 0 ? all[idx].custom_name : undefined),
    created_at: idx >= 0 ? (all[idx].created_at || new Date().toISOString()) : new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  if (idx >= 0) all[idx] = entry; else all.push(entry);
  write(KEYS.full_length, all);
  dispatchStorageChange();
  return entry;
}
export function deleteFullLengthMock(idOrDate) {
  const all = read(KEYS.full_length, []);
  const filtered = all.filter((m) => m.id !== idOrDate && m.date !== idOrDate);
  write(KEYS.full_length, filtered);
  dispatchStorageChange();
}

export function updateUnifiedMockLog({ id, source, name, date, scores }) {
  if (source === "attended") {
    const all = read(FULL_MOCK_V2_KEY, []);
    const idx = all.findIndex((m) => m.id === id);
    if (idx >= 0) {
      if (name) all[idx].name = name.trim();
      if (date) all[idx].date = date;
      const subs = all[idx].subjects || {};
      for (const subId of Object.keys(scores || {})) {
        const s = scores[subId] || {};
        const correct = Math.max(0, Math.min(25, Number(s.correct) || 0));
        const wrong = s.wrong !== undefined && s.wrong !== "" ? Math.max(0, Math.min(25 - correct, Number(s.wrong) || 0)) : 0;
        const unattempt = s.unattempt !== undefined && s.unattempt !== "" ? Math.max(0, Math.min(25 - correct - wrong, Number(s.unattempt) || 0)) : Math.max(0, 25 - correct - wrong);
        const score = (correct * 2) - (wrong * 0.5);
        subs[subId] = { ...(subs[subId] || {}), correct, wrong, unattempt, score };
        if (date && subs[subId].attempted_at) {
          subs[subId].attempted_at = `${date}T12:00:00.000Z`;
        }
      }
      all[idx].subjects = subs;
      write(FULL_MOCK_V2_KEY, all);
      dispatchStorageChange();
      return all[idx];
    }
  } else {
    const all = read(KEYS.full_length, []);
    const idx = all.findIndex((m) => m.id === id);
    const normalizedScores = {};
    let totalMarks = 0;

    for (const sub of SSC_SUBJECTS) {
      const s = scores?.[sub.id] || {};
      const correct = s.correct !== "" && s.correct !== undefined ? Math.max(0, Math.min(25, Number(s.correct) || 0)) : 0;
      const wrong = s.wrong !== "" && s.wrong !== undefined ? Math.max(0, Math.min(25 - correct, Number(s.wrong) || 0)) : 0;
      const unattempt = s.unattempt !== "" && s.unattempt !== undefined ? Math.max(0, Math.min(25 - correct - wrong, Number(s.unattempt) || 0)) : Math.max(0, 25 - correct - wrong);
      const subScore = (correct * 2) - (wrong * 0.5);
      normalizedScores[sub.id] = {
        correct,
        wrong,
        unattempt,
        score: subScore,
      };
      totalMarks += subScore;
    }

    const entry = {
      id: idx >= 0 ? all[idx].id : (id || uid()),
      date: date || (idx >= 0 ? all[idx].date : getTodayKey()),
      scores: normalizedScores,
      total: Math.round(totalMarks * 10) / 10,
      custom_name: name !== undefined && name.trim() ? name.trim() : (idx >= 0 ? all[idx].custom_name : undefined),
      created_at: idx >= 0 ? (all[idx].created_at || new Date().toISOString()) : new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    if (idx >= 0) all[idx] = entry; else all.push(entry);
    write(KEYS.full_length, all);
    dispatchStorageChange();
    return entry;
  }
  dispatchStorageChange();
  return null;
}

let _cachedFullMockAttempts = null;
let _cachedFullLengthMocks = null;
let _cachedUnifiedMocks = [];

/** Unified mock log — merges attended (V2 builder) full mocks and manually
 *  logged full mocks into one list, strictly sorted from oldest to newest. */
export function getUnifiedMockLogs() {
  const fma = getFullMockAttempts();
  const flm = getFullLengthMocks();
  if (fma === _cachedFullMockAttempts && flm === _cachedFullLengthMocks && _cachedUnifiedMocks.length > 0) {
    return _cachedUnifiedMocks;
  }
  _cachedFullMockAttempts = fma;
  _cachedFullLengthMocks = flm;

  const v2 = fma.filter((m) => {
    const ids = Object.keys(m.subjects || {});
    return ids.length > 0 && ids.every((id) => m.subjects[id]?.status === "completed");
  }).map((m) => {
    const ids = Object.keys(m.subjects || {});
    const lastAtt = ids.map((id) => m.subjects[id]?.attempted_at).filter(Boolean).sort().pop();
    const date = (lastAtt || m.date || getTodayKey()).slice(0, 10);
    const marks = Math.round(ids.reduce((a, id) => a + (m.subjects[id]?.score || 0), 0) * 10) / 10;
    const scores = {};
    for (const id of ids) {
      const subObj = m.subjects[id] || {};
      const c = Number(subObj.correct) || 0;
      const w = subObj.wrong !== undefined ? Number(subObj.wrong) || 0 : (subObj.incorrect !== undefined ? Number(subObj.incorrect) || 0 : 0);
      const u = subObj.unattempt !== undefined ? Number(subObj.unattempt) || 0 : Math.max(0, 25 - c - w);
      const sc = subObj.score !== undefined ? Number(subObj.score) : (c * 2 - w * 0.5);
      scores[id] = { correct: c, wrong: w, unattempt: u, score: sc };
    }
    return {
      id: m.id,
      date,
      name: m.name || "Mock",
      marks,
      total: marks,
      max: ids.length * 50,
      scores,
      source: "attended",
      created_at: m.created_at || (date ? `${date}T12:00:00.000Z` : new Date().toISOString()),
    };
  });
  const fl = flm.map((m) => {
    const scores = {};
    for (const sub of SSC_SUBJECTS) {
      const s = m.scores?.[sub.id] || {};
      const c = Number(s.correct ?? s.score) || 0;
      const w = s.wrong !== undefined ? Number(s.wrong) || 0 : 0;
      const u = s.unattempt !== undefined ? Number(s.unattempt) || 0 : Math.max(0, 25 - c - w);
      const sc = s.score !== undefined ? Number(s.score) : (c * 2 - w * 0.5);
      scores[sub.id] = { correct: c, wrong: w, unattempt: u, score: sc };
    }
    const marks = Math.round(Number(m.total ?? 0) * 10) / 10;
    return {
      id: m.id,
      date: m.date,
      name: m.custom_name || "Mock",
      marks,
      total: marks,
      max: 200,
      scores,
      source: "logged",
      created_at: m.created_at || (m.date ? `${m.date}T12:00:00.000Z` : new Date().toISOString()),
    };
  });

  // Strictly sort from oldest to newest
  _cachedUnifiedMocks = [...v2, ...fl].sort((a, b) => {
    const dComp = (a.date || "").localeCompare(b.date || "");
    if (dComp !== 0) return dComp;
    const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
    const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
    return aTime - bTime;
  });
  return _cachedUnifiedMocks;
}

/* ── Active quiz / mock session (robust multi-session dictionary & recovery) ── */

function getPausedQuizzesMap() {
  const raw = read(PAUSED_QUIZZES_KEY, null);
  let map = {};

  if (raw !== null) {
    if (typeof raw === "object" && !Array.isArray(raw)) {
      map = { ...raw };
    } else if (Array.isArray(raw)) {
      // If an array was stored, convert to Record<sessionId, QuizState>
      for (const sess of raw) {
        if (sess && Array.isArray(sess.prepared || sess.questions) && (sess.prepared || sess.questions).length > 0) {
          const id = sess.id || sess.sessionId || `pq_${sess.subjectId || "quiz"}_${uid()}`;
          map[id] = { ...sess, id, sessionId: id, paused: true };
        }
      }
    }
  } else {
    // ONLY on first migration when PAUSED_QUIZZES_KEY has never been initialized:
    const bySubject = read(PAUSED_QUIZZES_BY_SUBJECT_KEY, {});
    if (bySubject && typeof bySubject === "object") {
      for (const [k, sess] of Object.entries(bySubject)) {
        if (sess && Array.isArray(sess.prepared || sess.questions) && (sess.prepared || sess.questions).length > 0) {
          const id = sess.id || sess.sessionId || `pq_${sess.subjectId || k}_${uid()}`;
          if (!map[id]) {
            map[id] = { ...sess, id, sessionId: id, paused: true };
          }
        }
      }
    }

    const primary = read(ACTIVE_QUIZ_KEY, null);
    if (primary && Array.isArray(primary.prepared || primary.questions) && (primary.prepared || primary.questions).length > 0) {
      const pSub = primary.subjectId || primary.subject_id;
      const existing = Object.values(map).find(
        (m) => m && m.topic === primary.topic && (m.subjectId === pSub || m.subject_id === pSub)
      );
      if (!existing) {
        const id = primary.id || primary.sessionId || `pq_active_${uid()}`;
        map[id] = { ...primary, id, sessionId: id, paused: true };
      }
    }

    const legacy = read("ssc_quiz_session", null);
    if (legacy && Array.isArray(legacy.prepared || legacy.questions) && (legacy.prepared || legacy.questions).length > 0) {
      const lSub = legacy.subjectId || legacy.subject_id;
      const existing = Object.values(map).find(
        (m) => m && m.topic === legacy.topic && (m.subjectId === lSub || m.subject_id === lSub)
      );
      if (!existing) {
        const id = legacy.id || legacy.sessionId || `pq_legacy_${uid()}`;
        map[id] = { ...legacy, id, sessionId: id, paused: true };
      }
    }
  }

  // Deduplicate and sanitize: keep ONLY 1 latest non-tombstoned active session per unique topic + subject
  const dedupedMap = {};
  const topicToLatest = new Map();

  for (const [k, s] of Object.entries(map)) {
    if (!s || (!Array.isArray(s.prepared) && !Array.isArray(s.questions))) continue;
    const sId = s.id || s.sessionId || k;
    if (isQuizDiscarded(sId) || isQuizDiscarded(k)) continue;
    const questions = s.prepared || s.questions;
    if (questions.length === 0) continue;

    // Overlay synchronous step progress from `apex_active_quiz_<sId>` if newer
    let mergedSess = { ...s };
    try {
      const syncStep = loadMinimalQuizSession(sId);
      if (syncStep) {
        const syncUpdated = Number(syncStep.updatedAt) || 0;
        const sessUpdated =
          Number(mergedSess.updatedAt) ||
          (mergedSess.savedAt ? Date.parse(mergedSess.savedAt) || 0 : 0);
        if (syncUpdated >= sessUpdated) {
          const stepIdx =
            typeof syncStep.currentIndex === "number"
              ? syncStep.currentIndex
              : typeof syncStep.idx === "number"
              ? syncStep.idx
              : mergedSess.idx || 0;
          mergedSess = {
            ...mergedSess,
            idx: stepIdx,
            currentIndex: stepIdx,
            answers:
              Array.isArray(syncStep.answers) && syncStep.answers.length > 0
                ? syncStep.answers
                : mergedSess.answers || [],
            timeLeft: syncStep.timeLeft !== undefined ? syncStep.timeLeft : mergedSess.timeLeft,
            totalTimeLeft:
              syncStep.totalTimeLeft !== undefined
                ? syncStep.totalTimeLeft
                : mergedSess.totalTimeLeft,
            extraTimeSec:
              syncStep.extraTimeSec !== undefined
                ? syncStep.extraTimeSec
                : mergedSess.extraTimeSec || 0,
            isExtraTimeMode:
              syncStep.isExtraTimeMode !== undefined
                ? Boolean(syncStep.isExtraTimeMode)
                : Boolean(mergedSess.isExtraTimeMode),
            updatedAt: Math.max(syncUpdated, sessUpdated),
            savedAt: syncStep.savedAt || mergedSess.savedAt,
          };
        }
      }
    } catch {}

    const subId = getSubjectById(mergedSess.subjectId || mergedSess.subject_id)?.id || String(mergedSess.subjectId || mergedSess.subject_id || "quant").toLowerCase();
    const topicKey = (mergedSess.topic_id || mergedSess.topicId || mergedSess.topic || "general").trim().toLowerCase();
    const dedupKey = `${subId}:::${topicKey}`;

    const existing = topicToLatest.get(dedupKey);
    const sTimeMs =
      Number(mergedSess.updatedAt) ||
      (mergedSess.savedAt ? Date.parse(mergedSess.savedAt) || 0 : 0);
    const exTimeMs = existing
      ? Number(existing.sess.updatedAt) ||
        (existing.sess.savedAt ? Date.parse(existing.sess.savedAt) || 0 : 0)
      : -1;
    if (!existing || sTimeMs >= exTimeMs) {
      topicToLatest.set(dedupKey, { key: k, sess: { ...mergedSess, subjectId: subId, subject_id: subId } });
    }
  }

  for (const { key, sess } of topicToLatest.values()) {
    const id = sess.id || sess.sessionId || key;
    if (!isQuizDiscarded(id)) {
      dedupedMap[id] = { ...sess, id, sessionId: id, paused: true };
    }
  }

  // If map had duplicates or corrupt entries, persist the cleaned map back immediately
  if (Object.keys(map).length !== Object.keys(dedupedMap).length) {
    write(PAUSED_QUIZZES_KEY, dedupedMap, true);
  }

  return dedupedMap;
}

export function getAllPausedQuizzes() {
  const map = getPausedQuizzesMap();
  const sessions = Object.values(map).filter(
    (s) => s && Array.isArray(s.prepared || s.questions) && (s.prepared || s.questions).length > 0
  );
  return sessions.sort((a, b) => {
    const bTime = Number(b.updatedAt) || (b.savedAt ? Date.parse(b.savedAt) || 0 : 0);
    const aTime = Number(a.updatedAt) || (a.savedAt ? Date.parse(a.savedAt) || 0 : 0);
    return bTime - aTime;
  });
}

export function getPausedQuizByTopic(subjectId, topic, headingId = null, topicId = null) {
  if (!topic && !topicId) return null;
  const all = getAllPausedQuizzes();
  const cleanTopic = (topic || "").trim().toLowerCase();
  const cleanTarget = cleanTopic.replace(/[^a-z0-9]/g, "");
  const targetSubId = subjectId ? (getSubjectById(subjectId)?.id || String(subjectId).toLowerCase()) : null;

  return (
    all.find((s) => {
      if (!s) return false;
      const sTopicId = s.topic_id || s.topicId;
      const sSubId = getSubjectById(s.subjectId || s.subject_id)?.id || String(s.subjectId || s.subject_id || "").toLowerCase();

      if (topicId && sTopicId) {
        return String(sTopicId).trim() === String(topicId).trim();
      }
      if (topicId && !sTopicId) {
        if (targetSubId && sSubId && sSubId !== targetSubId) return false;
        const sTopic = (s.topic || "").trim().toLowerCase();
        if (!sTopic) return false;
        if (cleanTopic && sTopic === cleanTopic) return true;
        const cleanS = sTopic.replace(/[^a-z0-9]/g, "");
        if (cleanTarget && cleanS && cleanTarget === cleanS) return true;
        return false;
      }
      if (!topicId && sTopicId) {
        const sTopic = (s.topic || "").trim().toLowerCase();
        if (cleanTopic && sTopic === cleanTopic) return true;
        const cleanS = sTopic.replace(/[^a-z0-9]/g, "");
        if (cleanTarget && cleanS && cleanTarget === cleanS) return true;
        return false;
      }
      if (targetSubId && sSubId && sSubId !== targetSubId) return false;
      if (cleanTopic) {
        const sTopic = (s.topic || "").trim().toLowerCase();
        if (sTopic === cleanTopic) return true;
        const cleanS = sTopic.replace(/[^a-z0-9]/g, "");
        if (cleanTarget && cleanS && cleanTarget === cleanS) return true;
      }
      return false;
    }) || null
  );
}

export function getSubjectPausedQuizzes(subjectId) {
  const targetSubId = subjectId ? (getSubjectById(subjectId)?.id || String(subjectId).toLowerCase()) : null;
  if (!targetSubId) return getAllPausedQuizzes();
  return getAllPausedQuizzes().filter((s) => {
    const sSubId = getSubjectById(s.subjectId || s.subject_id)?.id || String(s.subjectId || s.subject_id || "").toLowerCase();
    return sSubId === targetSubId;
  });
}

export function getSubjectPausedQuiz(subjectId) {
  const quizzes = getSubjectPausedQuizzes(subjectId);
  return quizzes.length > 0 ? quizzes[0] : null;
}

export function getActiveQuizSession(subjectId = null, topic = null, sessionId = null) {
  const map = getPausedQuizzesMap();

  if (sessionId && map[sessionId]) {
    return map[sessionId];
  }

  if (subjectId && topic) {
    return getPausedQuizByTopic(subjectId, topic);
  }

  if (subjectId) {
    return getSubjectPausedQuiz(subjectId);
  }

  const all = getAllPausedQuizzes();
  return all.length > 0 ? all[0] : null;
}

export function saveActiveQuizSession(data, options = {}) {
  const { silent = true } = options;
  if (!data || !Array.isArray(data.prepared || data.questions) || !(data.prepared || data.questions).length) return null;
  const resolved = getSubjectById(data.subjectId || data.subject_id);
  const subId = resolved ? resolved.id : (data.subjectId || data.subject_id || "quant");
  const subName = resolved ? resolved.name : (data.subjectName || data.subject_name || "Subject");

  const map = getPausedQuizzesMap();

  // Determine unique session identifier (Record<sessionId, QuizState>) - always create a distinct entry
  let sessionId = data.sessionId || data.id;
  if (!sessionId) {
    const topicKey = (data.topic_id || data.topicId || data.topic || "quiz").replace(/[^a-zA-Z0-9_-]/g, "_");
    sessionId = `pq_${subId}_${topicKey}_${uid()}`;
  }

  const questionsList = data.prepared || data.questions || [];
  const exactIdx =
    typeof data.currentIndex === "number"
      ? data.currentIndex
      : typeof data.idx === "number"
      ? data.idx
      : 0;
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const dateKey = data.dateKey || getLocalDateKey(nowMs);
  const qTimesSum = Array.isArray(data.questionTimes)
    ? data.questionTimes.reduce((acc, v) => acc + (Number(v) || 0), 0)
    : 0;
  const elapsedSeconds = Math.max(
    0,
    Math.round(
      Math.max(
        Number(data.elapsedSeconds) || 0,
        Number(data.elapsedSec) || 0,
        Number(data.timeSpent) || 0,
        Number(data.timeElapsed) || 0,
        qTimesSum
      )
    )
  );

  const payload = {
    ...data,
    id: sessionId,
    sessionId: sessionId,
    quizSessionId: data.quizSessionId || data.quiz_session_id || sessionId,
    quiz_session_id: data.quiz_session_id || data.quizSessionId || sessionId,
    subject: subId,
    subjectId: subId,
    subject_id: subId,
    subjectName: subName,
    subject_name: subName,
    topic: data.topic,
    topicId: data.topicId || data.topic_id,
    topic_id: data.topic_id || data.topicId,
    heading: data.heading || data.heading_title || data.headingTitle,
    headingId: data.headingId || data.heading_id,
    heading_id: data.heading_id || data.headingId,
    headingTitle: data.headingTitle || data.heading_title || data.heading,
    heading_title: data.heading_title || data.headingTitle || data.heading,
    prepared: questionsList,
    questions: questionsList,
    idx: exactIdx,
    currentIndex: exactIdx,
    answers: data.answers || [],
    timeLeft: data.timeLeft,
    totalTimeLeft: data.totalTimeLeft,
    extraTimeSec: data.extraTimeSec || 0,
    elapsedSeconds,
    elapsedSec: elapsedSeconds,
    timeSpent: elapsedSeconds,
    pausedAt: data.pausedAt || nowMs,
    dateKey,
    date: dateKey,
    isExtraTimeMode: !!data.isExtraTimeMode,
    settings: data.settings || {},
    mode: data.mode || "ai",
    quizName: data.quizName || data.name || "",
    paused: data.paused !== undefined ? Boolean(data.paused) : true,
    updatedAt: nowMs,
    savedAt: nowIso,
  };

  map[sessionId] = payload;
  write(PAUSED_QUIZZES_KEY, map, silent);

  // Sync to normalized flat storage manager collection
  try {
    StorageManager.savePausedQuiz(payload, { showToast: false });
  } catch {}

  // Synchronously save exact question index & elapsed time to quiz_progress
  try {
    saveQuizProgress({
      quizId: sessionId,
      quizSessionId: payload.quizSessionId,
      sessionId,
      id: sessionId,
      subjectId: subId,
      topic: data.topic,
      topicId: data.topicId || data.topic_id,
      currentIndex: exactIdx,
      idx: exactIdx,
      answers: payload.answers,
      questionTimes: payload.questionTimes || [],
      elapsedSeconds,
      elapsedSec: elapsedSeconds,
      pausedAt: payload.pausedAt,
      dateKey,
      timeLeft: payload.timeLeft,
      totalTimeLeft: payload.totalTimeLeft,
      extraTimeSec: payload.extraTimeSec,
      isExtraTimeMode: payload.isExtraTimeMode,
    });
  } catch {}

  // Sync latest active pointer for backward compatibility
  write(ACTIVE_QUIZ_KEY, payload, true);

  if (!silent) {
    try {
      flushPendingLocalStorageMirrors();
    } catch {}
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quiz-paused", { detail: { session: payload, dateKey } }));
      window.dispatchEvent(
        new CustomEvent("apex-study-time-updated", {
          detail: { dateKey, quizSessionId: payload.quizSessionId, elapsedSeconds, source: "quiz-paused" },
        })
      );
    }
  }

  return payload;
}

export function deletePausedQuizSession(sessionIdOrTarget, dueToTrash = false) {
  if (!sessionIdOrTarget) return false;
  const map = getPausedQuizzesMap();
  const keysToDelete = new Set();
  let targetSubjectId = null;
  let targetTopic = null;
  let targetTopicId = null;

  if (typeof sessionIdOrTarget === "string") {
    if (map[sessionIdOrTarget]) {
      keysToDelete.add(sessionIdOrTarget);
      targetSubjectId = map[sessionIdOrTarget].subjectId || map[sessionIdOrTarget].subject_id;
      targetTopic = map[sessionIdOrTarget].topic;
      targetTopicId = map[sessionIdOrTarget].topic_id || map[sessionIdOrTarget].topicId;
    }
    for (const [k, s] of Object.entries(map)) {
      if (s && (s.id === sessionIdOrTarget || s.sessionId === sessionIdOrTarget)) {
        keysToDelete.add(k);
        if (!targetSubjectId) targetSubjectId = s.subjectId || s.subject_id;
        if (!targetTopic) targetTopic = s.topic;
        if (!targetTopicId) targetTopicId = s.topic_id || s.topicId;
      }
    }
  } else if (typeof sessionIdOrTarget === "object") {
    const sId = sessionIdOrTarget.sessionId || sessionIdOrTarget.id;
    targetSubjectId = sessionIdOrTarget.subjectId || sessionIdOrTarget.subject_id;
    targetTopic = sessionIdOrTarget.topic;
    targetTopicId = sessionIdOrTarget.topic_id || sessionIdOrTarget.topicId;

    if (sId && map[sId]) {
      keysToDelete.add(sId);
    }
    if (sId) {
      for (const [k, s] of Object.entries(map)) {
        if (s && (s.id === sId || s.sessionId === sId)) {
          keysToDelete.add(k);
        }
      }
    }
  }

  // Also remove any duplicate entries matching the subject + topic to completely purge stale sessions
  if (targetTopic || targetTopicId) {
    const cleanT = (targetTopic || "").trim().toLowerCase();
    const resolvedSub = targetSubjectId ? (getSubjectById(targetSubjectId)?.id || String(targetSubjectId).toLowerCase()) : null;

    for (const [k, s] of Object.entries(map)) {
      if (!s) continue;
      const sSub = getSubjectById(s.subjectId || s.subject_id)?.id || String(s.subjectId || s.subject_id || "").toLowerCase();
      if (resolvedSub && sSub && sSub !== resolvedSub) continue;

      if (targetTopicId && (s.topic_id === targetTopicId || s.topicId === targetTopicId)) {
        keysToDelete.add(k);
      } else if (cleanT && (s.topic || "").trim().toLowerCase() === cleanT) {
        keysToDelete.add(k);
      }
    }
  }

  if (typeof sessionIdOrTarget === "string") {
    keysToDelete.add(sessionIdOrTarget);
  } else if (sessionIdOrTarget && typeof sessionIdOrTarget === "object") {
    const explicitId = sessionIdOrTarget.sessionId || sessionIdOrTarget.id;
    if (explicitId) keysToDelete.add(explicitId);
  }

  // Also check StorageManager.getAllPausedQuizzes() so ssc_all_paused_quizzes is cleaned in lockstep
  const smPaused = StorageManager.getItem(SM_KEYS.ALL_PAUSED, []);
  if (Array.isArray(smPaused) && (targetTopic || targetTopicId)) {
    const cleanT = (targetTopic || "").trim().toLowerCase();
    const resolvedSub = targetSubjectId ? (getSubjectById(targetSubjectId)?.id || String(targetSubjectId).toLowerCase()) : null;
    for (const s of smPaused) {
      if (!s) continue;
      const sSub = getSubjectById(s.subjectId || s.subject_id)?.id || String(s.subjectId || s.subject_id || "").toLowerCase();
      if (resolvedSub && sSub && sSub !== resolvedSub) continue;
      const sid = s.id || s.sessionId;
      if (!sid) continue;
      if (targetTopicId && (s.topic_id === targetTopicId || s.topicId === targetTopicId)) {
        keysToDelete.add(sid);
      } else if (cleanT && (s.topic || s.topicName || "").trim().toLowerCase() === cleanT) {
        keysToDelete.add(sid);
      }
    }
  }

  if (keysToDelete.size > 0) {
    const now = Date.now();
    for (const k of keysToDelete) {
      recordDiscardedQuizLocally(k, "paused_quiz_deleted", now);
      clearMinimalQuizSession(k, "paused_quiz_deleted");
      const existing = map[k];
      if (existing && dueToTrash) {
        moveToTrash(existing, "paused_session", existing.quizName || existing.topic || "Paused Quiz Session", {
          subject_id: existing.subjectId || existing.subject_id,
          subject_name: existing.subjectName || "",
          topic: existing.topic,
          question_count: existing.prepared?.length || existing.questions?.length || 0,
        });
      }
      delete map[k];
    }

    write(PAUSED_QUIZZES_KEY, map);

    // Also filter and write SM_KEYS.ALL_PAUSED (`ssc_all_paused_quizzes`)
    if (Array.isArray(smPaused)) {
      const filteredSmPaused = smPaused.filter((s) => {
        if (!s) return false;
        const sid = s.id || s.sessionId;
        if (sid && (keysToDelete.has(sid) || isQuizDiscarded(sid))) return false;
        if (targetTopicId && (s.topic_id === targetTopicId || s.topicId === targetTopicId)) return false;
        if (targetTopic && (s.topic || s.topicName || "").trim().toLowerCase() === (targetTopic || "").trim().toLowerCase()) {
          const resolvedSub = targetSubjectId ? (getSubjectById(targetSubjectId)?.id || String(targetSubjectId).toLowerCase()) : null;
          const sSub = getSubjectById(s.subjectId || s.subject_id)?.id || String(s.subjectId || s.subject_id || "").toLowerCase();
          if (!resolvedSub || !sSub || resolvedSub === sSub) return false;
        }
        return true;
      });
      write(SM_KEYS.ALL_PAUSED, filteredSmPaused);
    }

    // Clean up single active pointer if it matched any deleted session
    const isDeletedSession = (sess) => {
      if (!sess) return false;
      if (keysToDelete.has(sess.id) || keysToDelete.has(sess.sessionId) || isQuizDiscarded(sess.id || sess.sessionId)) return true;
      if (targetTopic && (sess.topic || "").trim().toLowerCase() === (targetTopic || "").trim().toLowerCase()) return true;
      if (targetTopicId && (sess.topic_id === targetTopicId || sess.topicId === targetTopicId)) return true;
      return false;
    };

    const remaining = Object.values(map)
      .filter((s) => s && !isQuizDiscarded(s.id || s.sessionId) && Array.isArray(s.prepared || s.questions) && (s.prepared || s.questions).length > 0)
      .sort((a, b) => (b.savedAt || "").localeCompare(a.savedAt || ""));

    const activeCurrent = read(ACTIVE_QUIZ_KEY, null);
    const activeMock = read("ssc_active_mock", null);
    const legacyQuiz = read("ssc_quiz_session", null);

    if (remaining.length > 0) {
      if (isDeletedSession(activeCurrent)) write(ACTIVE_QUIZ_KEY, remaining[0]);
      if (isDeletedSession(activeMock)) write("ssc_active_mock", remaining[0]);
      if (isDeletedSession(legacyQuiz)) write("ssc_quiz_session", remaining[0]);
    } else {
      StorageManager.removeItem(ACTIVE_QUIZ_KEY);
      StorageManager.removeItem("ssc_quiz_session");
      StorageManager.removeItem("ssc_active_mock");
      StorageManager.removeItem(PAUSED_QUIZZES_BY_SUBJECT_KEY);
      removeStorageItem(ACTIVE_QUIZ_KEY);
      removeStorageItem("ssc_quiz_session");
      removeStorageItem("ssc_active_mock");
      removeStorageItem(PAUSED_QUIZZES_BY_SUBJECT_KEY);
    }

    // Clean legacy PAUSED_QUIZZES_BY_SUBJECT_KEY
    const bySub = read(PAUSED_QUIZZES_BY_SUBJECT_KEY, {});
    if (bySub && typeof bySub === "object") {
      let subChanged = false;
      for (const [subKey, s] of Object.entries(bySub)) {
        if (isDeletedSession(s)) {
          delete bySub[subKey];
          subChanged = true;
        }
      }
      if (subChanged) write(PAUSED_QUIZZES_BY_SUBJECT_KEY, bySub);
    }

    if (typeof window !== "undefined" && typeof window.__triggerCloudSync === "function") {
      try { window.__triggerCloudSync(true); } catch {}
    }

    notifyStorageChange(PAUSED_QUIZZES_KEY);
    return true;
  }
  return false;
}

export function clearActiveQuizSession(target = null, dueToTrash = false) {
  if (target) {
    return deletePausedQuizSession(target, dueToTrash);
  }

  // If target is null, clear all
  const now = Date.now();
  const map = getPausedQuizzesMap();
  for (const [k, existing] of Object.entries(map)) {
    recordDiscardedQuizLocally(k, "paused_quiz_cleared", now);
    if (existing && (existing.id || existing.sessionId)) {
      recordDiscardedQuizLocally(existing.id || existing.sessionId, "paused_quiz_cleared", now);
    }
    if (dueToTrash && existing) {
      moveToTrash(existing, "paused_session", existing.quizName || existing.topic || "Paused Quiz Session", {
        subject_id: existing.subjectId || existing.subject_id,
        subject_name: existing.subjectName || "",
        topic: existing.topic,
        question_count: existing.prepared?.length || existing.questions?.length || 0,
      });
    }
  }

  write(PAUSED_QUIZZES_KEY, {});
  write(SM_KEYS.ALL_PAUSED, []);
  StorageManager.removeItem(ACTIVE_QUIZ_KEY);
  StorageManager.removeItem("ssc_quiz_session");
  StorageManager.removeItem("ssc_active_mock");
  StorageManager.removeItem(PAUSED_QUIZZES_BY_SUBJECT_KEY);
  removeStorageItem(ACTIVE_QUIZ_KEY);
  removeStorageItem("ssc_quiz_session");
  removeStorageItem("ssc_active_mock");
  removeStorageItem(PAUSED_QUIZZES_BY_SUBJECT_KEY);

  if (typeof window !== "undefined" && typeof window.__triggerCloudSync === "function") {
    try { window.__triggerCloudSync(true); } catch {}
  }

  notifyStorageChange(PAUSED_QUIZZES_KEY);
  return true;
}

export function getActiveMock() {
  return read("ssc_active_mock", null);
}
export function setActiveMock(data) {
  write("ssc_active_mock", data);
}
export function clearActiveMock(subjectId = null) {
  clearActiveQuizSession(subjectId, false);
}

/* Full mock attempt with name (Mock 1, Mock 2…), settings, questions */
export function addMockAttempt(data) {
  const mocks = read(KEYS.mocks, []);
  const groupId = data.mock_group_id || uid();
  const attempt_number = data.mock_group_id ? (mocks.filter((m) => m.mock_group_id === groupId).length + 1) : 1;
  
  const rawSub = data.subject_id || data.subjectId || data.subject || "quant";
  const resolvedSubObj = getSubjectById(rawSub) || getSubjectById(data.subject_name);
  const subId = resolvedSubObj?.id || rawSub;
  const subName = resolvedSubObj?.name || data.subject_name || data.subject || "Subject";
  const hId = data.heading_id || data.headingId || "";
  const hTitle = data.heading || data.heading_title || data.headingTitle || "";
  let topicName = data.topic || "General";
  
  // Normalize if raw "Miscellaneous"
  if (topicName === "Miscellaneous" && (hId || hTitle)) {
    topicName = `${getHeadingShortCode(hId, hTitle)} - Miscellaneous`;
  }
  
  const topicId = data.topic_id || data.topicId || (subId && hId && topicName ? buildTopicId(subId, hId, topicName) : uid());

  const topicMocks = mocks.filter((m) => {
    const sMatch = !subId || m.subject_id === subId;
    if (!sMatch) return false;
    if (topicId && m.topic_id) {
      return m.topic_id === topicId;
    }
    const hMatch = !hId || !m.heading_id || m.heading_id === hId;
    const tMatch = !topicName || (m.topic && m.topic.trim().toLowerCase() === topicName.trim().toLowerCase());
    return hMatch && tMatch;
  });

  const name = data.name || `Quiz ${topicMocks.length + 1}`;
  const totalQs = Number(data.total_questions || data.questions?.length || 0);
  const attemptedCount = Number(data.attempted ?? totalQs);
  const accuracy =
    totalQs > 0
      ? Math.round(((Number(data.correct) || 0) / totalQs) * 100)
      : attemptedCount > 0
      ? Math.round(((Number(data.correct) || 0) / attemptedCount) * 100)
      : 0;
  const resolvedExam =
    data.examId ||
    data.exam ||
    data.settings?.examId ||
    data.settings?.exam ||
    (String(hId).startsWith("cpo_") || String(topicId).startsWith("cpo_") ? "cpo" : getSelectedExam());

  const resolvedExamId = String(resolvedExam || "cgl").toLowerCase().includes("cpo") ? "cpo" : "cgl";
  const resolvedExamLabel = resolvedExamId === "cpo" ? "SSC CPO" : "SSC CGL";
  const attemptId = uid();
  const completedAt = data.completedAt || data.created_at || new Date().toISOString();
  const quizId =
    data.quizId ||
    buildCompactQuizId({
      examId: resolvedExamId,
      subjectId: subId,
      headingId: hId,
      topicId,
      topic: topicName,
    });

  const qTimesSum = Array.isArray(data.questionTimes)
    ? data.questionTimes.reduce((acc, v) => acc + (Number(v) || 0), 0)
    : 0;
  const resolvedDurationSec = Math.max(
    1,
    Math.round(Number(data.duration_seconds ?? data.timeTaken ?? 0) || qTimesSum || 1)
  );

  const rawEntry = {
    id: attemptId,
    attemptId,
    quizId,
    mode: data.mode || "custom",
    ...data,
    examId: resolvedExamId,
    exam: resolvedExamLabel,
    subject: subName,
    subject_name: subName,
    subject_id: subId,
    heading_id: hId,
    heading: hTitle,
    heading_title: hTitle,
    topic: topicName,
    topic_id: topicId,
    status: data.status || "completed",
    mock_group_id: groupId,
    attempt_number,
    name,
    score: data.score !== undefined ? data.score : (data.marks !== undefined ? data.marks : Number(data.correct) || 0),
    total: totalQs,
    total_questions: totalQs,
    accuracy,
    timeTaken: resolvedDurationSec,
    duration_seconds: resolvedDurationSec,
    date: data.date || getTodayKey(),
    completedAt,
    created_at: completedAt,
  };

  // Compact bank-backed quizzes so localStorage stays <50KB even after 500+ attended quizzes
  const entry = compactQuizAttempt(rawEntry, { forceStripBankQuestions: true });
  mocks.push(entry);
  write(KEYS.mocks, mocks);

  // Also maintain lightweight compact summary log in ssc_quiz_results
  try {
    const compactResults = read("ssc_quiz_results", []);
    const { questions: _stripQ, prepared: _stripP, ...lightMeta } = entry;
    compactResults.push(lightMeta);
    write("ssc_quiz_results", compactResults, true);
  } catch {}

  // Guarantee an active (non-archived) focus session exists for this completed quiz
  // so Dashboard Focus, subject "today" badge, Tasks, and Statistics are ALWAYS in sync.
  try {
    const sessId = data.quiz_session_id || data.sessionId || null;
    const rawSessions = read(KEYS.sessions, []);
    const normTopic = normalizeTopicForMatch(topicName);
    const matchingActive = (Array.isArray(rawSessions) ? rawSessions : []).find((s) => {
      if (!s || s.stats_only_archived || isQuizDiscarded(s.id)) return false;
      if (sessId && s.id === `quiz_run_${sessId}_${entry.date}`) return true;
      if (s.date !== entry.date || s.session_type !== "quiz") return false;
      const sSid = getSubjectById(s.subject_id || s.subjectId || s.subject_name)?.id || s.subject_id;
      return sSid === subId && normalizeTopicForMatch(s.topic || s.task_title) === normTopic;
    });

    const targetSessionId =
      matchingActive?.id ||
      (sessId ? `quiz_run_${sessId}_${entry.date}` : `mock-sess-${attemptId}`);
    const existingDur = Number(matchingActive?.duration_seconds) || 0;
    const desiredDur = Math.max(existingDur, sessId ? (Number(data.today_logged_seconds) || resolvedDurationSec) : resolvedDurationSec);

    if (!matchingActive || matchingActive.quiz_status !== "completed" || existingDur < desiredDur) {
      upsertSession(
        {
          id: targetSessionId,
          task_id: `mock-${sessId || attemptId}`,
          task_title: `Quiz: ${topicName}`,
          subject_id: subId,
          subject_name: subName,
          topic: topicName,
          topic_id: topicId,
          heading_id: hId,
          duration_seconds: Math.max(1, Math.round(desiredDur)),
          session_type: "quiz",
          quiz_status: "completed",
          quiz_session_id: sessId || undefined,
          stats_only_archived: false,
          date: entry.date,
          started_at: matchingActive?.started_at || completedAt,
        },
        { silent: true, flushSync: true }
      );
    }
  } catch (err) {
    console.warn("Mock->Session sync notice:", err);
  }

  // Immediately synchronize syllabus topic completion across both CGL and CPO trackers
  try {
    syncTopicAcrossSyllabi(
      subId,
      topicName,
      hId,
      topicId,
      { mocked: true, mocked_date: entry.date, mockScore: accuracy },
      resolvedExamId
    );
  } catch (err) {
    console.warn("Mock->Syllabus sync notice:", err);
  }

  try {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quiz-completed", { detail: { mock: entry, date: entry.date } }));
      window.dispatchEvent(
        new CustomEvent("apex-study-time-updated", {
          detail: {
            dateKey: entry.date,
            attemptId: entry.id,
            quizSessionId: entry.quizSessionId || entry.quiz_session_id,
            source: "quiz-completed",
          },
        })
      );
    }
  } catch {}

  try {
    flushPendingLocalStorageMirrors();
  } catch {}
  dispatchStorageChange(KEYS.mocks);
  dispatchStorageChange(KEYS.sessions);
  return entry;
}

export function getMocksByTopic(subjectId, topic, headingId = null, topicId = null) {
  const all = read(KEYS.mocks, []);
  if (!Array.isArray(all)) return [];
  const cleanTopic = (topic || "").trim().toLowerCase();
  
  let aliases = {};
  try {
    const rawAliases = StorageManager.getItem("ssc_renamed_topic_aliases", null);
    if (rawAliases && typeof rawAliases === "object" && subjectId) {
      aliases = rawAliases[subjectId] || {};
    }
  } catch {}

  return all.filter((m) => {
    if (!m) return false;
    
    // 1. Match Subject
    if (subjectId) {
      const sId = m.subject_id || m.subjectId;
      if (sId !== subjectId && sId?.toLowerCase() !== subjectId.toLowerCase()) return false;
    }
    
    // 2. Direct topicId match or renamed topicId match
    if (topicId && m.topic_id) {
      if (m.topic_id === topicId || m.topic_id === aliases[topicId]) return true;
    }

    // 3. Strict heading match when headingId is provided
    if (headingId) {
      const mHId = m.heading_id || m.headingId;
      if (mHId && mHId !== headingId) return false;
    }

    // 4. Topic name matching (including aliases)
    if (cleanTopic) {
      const mT = (m.topic || "").trim().toLowerCase();
      const aliasTarget = (aliases[mT] || "").trim().toLowerCase();
      const reverseAliasTarget = (aliases[cleanTopic] || "").trim().toLowerCase();
      if (mT !== cleanTopic && aliasTarget !== cleanTopic && mT !== reverseAliasTarget) {
        // Support matching legacy "Miscellaneous" if heading matches
        const isMiscA = mT.includes("miscellaneous") || mT.endsWith("- misc");
        const isMiscB = cleanTopic.includes("miscellaneous") || cleanTopic.endsWith("- misc");
        if (!(isMiscA && isMiscB && headingId && (m.heading_id === headingId))) {
          return false;
        }
      }
    }

    // 5. Strict isolation for Miscellaneous topics across headings
    const isMisc = cleanTopic.includes("miscellaneous") || cleanTopic.endsWith("- misc");
    if (isMisc && headingId && m.heading_id && m.heading_id !== headingId) {
      return false;
    }

    return true;
  }).sort((a, b) => (a.created_at || "").localeCompare(b.created_at || ""));
}

/* ── Mistakes bank (persistent wrong-question log) ── */
export function getMistakes() {
  return read(KEYS.mistakes, []).filter((m) => m && !isQuizDiscarded(m.id));
}
export function getPendingMistakes() {
  return getMistakes().filter((m) => m.status !== "resolved");
}
export function addMistakes(items) {
  const all = read(KEYS.mistakes, []);
  for (const i of items) {
    const inferred = inferQuestionExam(i);
    all.push({
      id: uid(),
      status: "pending",
      added_at: new Date().toISOString(),
      exam: i?.exam || inferred.exam,
      examId: i?.examId || inferred.examId,
      ...i,
    });
  }
  write(KEYS.mistakes, all);
  dispatchStorageChange();
}
export function resolveMistake(id) {
  const all = read(KEYS.mistakes, []);
  const idx = all.findIndex((m) => m.id === id);
  if (idx >= 0) {
    all[idx].status = "resolved";
    all[idx].resolved_at = new Date().toISOString();
    write(KEYS.mistakes, all);
  }
  dispatchStorageChange();
}
export function resolveMistakes(ids) {
  const all = read(KEYS.mistakes, []);
  const set = new Set(ids);
  for (const m of all) if (set.has(m.id)) { m.status = "resolved"; m.resolved_at = new Date().toISOString(); }
  write(KEYS.mistakes, all);
  dispatchStorageChange();
}
export function getAllMistakes() {
  return getMistakes();
}
export function removeMistake(id) {
  recordDiscardedQuizLocally(id, "mistake_deleted");
  write(KEYS.mistakes, read(KEYS.mistakes, []).filter((m) => m && m.id !== id && !isQuizDiscarded(m.id)));
  dispatchStorageChange();
}
export function clearMistakes() {
  const current = read(KEYS.mistakes, []);
  for (const m of current) {
    if (m && m.id) recordDiscardedQuizLocally(m.id, "mistakes_cleared");
  }
  write(KEYS.mistakes, []);
  dispatchStorageChange();
}

/* ── Used questions (no-repeat per topic) ── */
export function getUsedQuestions(subjectId, topic, headingId = null) {
  const all = read(KEYS.usedQuestions, {});
  const hKey = headingId ? `${subjectId}||${headingId}||${topic}` : null;
  if (hKey && all[hKey] && all[hKey].length) return all[hKey];
  return all[`${subjectId}||${topic}`] || [];
}
export function addUsedQuestions(subjectId, topic, questions, headingId = null) {
  const all = read(KEYS.usedQuestions, {});
  const key = headingId ? `${subjectId}||${headingId}||${topic}` : `${subjectId}||${topic}`;
  const existing = new Set(all[key] || []);
  for (const q of questions) existing.add(typeof q === "string" ? q : q.question);
  all[key] = [...existing];
  // Also keep general topic key synced
  if (headingId) {
    const genKey = `${subjectId}||${topic}`;
    const genExisting = new Set(all[genKey] || []);
    for (const q of questions) genExisting.add(typeof q === "string" ? q : q.question);
    all[genKey] = [...genExisting];
  }
  write(KEYS.usedQuestions, all);
  dispatchStorageChange();
}
export function removeMistakes(ids) {
  const set = new Set(ids);
  for (const id of set) recordDiscardedQuizLocally(id, "mistake_deleted");
  write(KEYS.mistakes, read(KEYS.mistakes, []).filter((m) => m && !set.has(m.id) && !isQuizDiscarded(m.id)));
  dispatchStorageChange();
}
export function resolveMistakesByQuestions(subjectId, topic, questionTexts, headingId = null) {
  const all = read(KEYS.mistakes, []);
  const set = new Set(questionTexts);
  let changed = false;
  for (const m of all) {
    const hMatch = !headingId || !m.heading_id || m.heading_id === headingId;
    if (m.subject_id === subjectId && m.topic === topic && hMatch && set.has(m.question) && m.status !== "resolved") {
      m.status = "resolved";
      m.resolved_at = new Date().toISOString();
      changed = true;
    }
  }
  if (changed) write(KEYS.mistakes, all);
  dispatchStorageChange();
}
export function getTasksByDate(date) {
  return read(KEYS.tasks, []).filter((t) => t.date === date && !t.archived);
}
export function getDaySummary(dateKey) {
  const sessions = read(KEYS.sessions, []).filter((s) => s.date === dateKey && s.session_type !== "break");
  const focusSeconds = sessions.reduce((a, s) => a + s.duration_seconds, 0);
  const tasks = getTasksByDate(dateKey);
  const tasksCompleted = tasks.filter((t) => t.status === "completed").length;
  const mocks = read(KEYS.mocks, []).filter((m) => m.date === dateKey && (m.attempt_number || 1) === 1 && (m.mode === "ai" || m.mode === "custom"));
  const mockCount = mocks.length;
  const avgAccuracy = mockCount > 0 ? Math.round(mocks.reduce((a, m) => a + m.accuracy, 0) / mockCount) : null;
  return { dateKey, focusSeconds, tasksCompleted, tasksTotal: tasks.length, mockCount, avgAccuracy };
}

/* ── Upcoming Mocks ── */
export function getUpcomingMocks() {
  return read(KEYS.upcoming, []).filter((m) => !m.completed).sort((a, b) => a.date.localeCompare(b.date));
}
export function addUpcomingMock(data) {
  const upcoming = read(KEYS.upcoming, []);
  upcoming.push({ id: uid(), completed: false, ...data });
  write(KEYS.upcoming, upcoming);
  dispatchStorageChange();
}
export function completeUpcomingMock(id) {
  const upcoming = read(KEYS.upcoming, []);
  const idx = upcoming.findIndex((m) => m.id === id);
  if (idx >= 0) {
    upcoming[idx].completed = true;
    write(KEYS.upcoming, upcoming);
  }
  dispatchStorageChange();
}
export function deleteUpcomingMock(id) {
  write(KEYS.upcoming, read(KEYS.upcoming, []).filter((m) => m.id !== id));
  dispatchStorageChange();
}

/* ── Distractions ── */
export function getDistractions() {
  return read(KEYS.distractions, []);
}
export function getTodayDistractions() {
  const today = getTodayKey();
  return read(KEYS.distractions, []).filter((d) => (d.timestamp || "").startsWith(today));
}
export function logDistraction(d) {
  try {
    const raw = read(KEYS.distractions, []);
    const all = Array.isArray(raw) ? [...raw] : [];
    if (d && typeof d === "object") {
      all.push({ id: uid(), ...d });
      write(KEYS.distractions, all);
    }
  } catch (err) {
    console.error("Error logging distraction:", err);
  } finally {
    dispatchStorageChange();
  }
}

/* ── Daily Reset ── */
/* Only daily TASKS reset each day. Syllabus progress (covered/half/revised),
   mocks, notes & mistakes are PERMANENT — never cleared here, they carry
   over to every future day until the user changes them. */
export function runDailyReset() {
  const today = getTodayKey();
  const flag = "ssc_daily_reset_" + today;
  try { if (localStorage.getItem(flag)) return; } catch { return; }
  const tasks = read(KEYS.tasks, []);
  let changed = false;
  for (const t of tasks) {
    if (!t.archived && t.date !== today) {
      if (t.repeat) {
        t.date = today;
        t.status = "pending";
        t.completed_at = null;
        changed = true;
      } else if (t.status !== "completed") {
        t.date = today;
        changed = true;
      }
    }
  }
  if (changed) write(KEYS.tasks, tasks);
  try { localStorage.setItem(flag, "1"); } catch {}
  dispatchStorageChange();
}

/* ── Streak ── */
/* A day counts as "productive" only if the productivity score is >= 50%.
   Score = focus time (up to 50pts) + task completion (up to 25pts)
   + mocks attempted (up to 15pts) + topics ticked (up to 10pts). */
export function computeDayProductivity(dateKey) {
  const sessions = read(KEYS.sessions, []).filter((s) => s.date === dateKey && s.session_type !== "break");
  const focusMin = sessions.reduce((a, s) => a + (s.duration_seconds || 0), 0) / 60;
  const tasks = read(KEYS.tasks, []).filter((t) => t.date === dateKey);
  const taskDone = tasks.filter((t) => t.status === "completed").length;
  const taskTotal = tasks.length;
  const mocks = read(KEYS.mocks, []).filter((m) => m.date === dateKey && (m.attempt_number || 1) === 1 && (m.mode === "ai" || m.mode === "custom"));
  const fullMocks = read(KEYS.full_length, []).filter((m) => m.date === dateKey);
  const mockCount = mocks.length + fullMocks.length;
  const progress = read(KEYS.syllabus, {});
  let topicTicks = 0;
  for (const id in progress) {
    const p = progress[id];
    if (p.revised && p.revised_date === dateKey) topicTicks++;
    if (p.mocked && p.mocked_date === dateKey) topicTicks++;
  }
  let score = 0;
  score += Math.min(50, (focusMin / 60) * 50);
  if (taskTotal > 0) score += (taskDone / taskTotal) * 25;
  else if (taskDone > 0) score += 25;
  score += Math.min(15, mockCount * 8);
  score += Math.min(10, topicTicks * 3);
  return Math.round(score);
}

export const STREAK_THRESHOLD_SECONDS = 3 * 3600; // 3 hours (10,800s)

/**
 * Returns a Set of all dates (YYYY-MM-DD) that achieved >= 3 hours (10,800s) of focus study time.
 */
export function get3HrFocusDays() {
  const totalsByDate = {};
  const sessions = read(KEYS.sessions, []);
  if (Array.isArray(sessions)) {
    for (const s of sessions) {
      if (s && s.date && s.session_type !== "break") {
        const sec = Number(s.duration_seconds) || 0;
        const dStr = String(s.date).slice(0, 10);
        totalsByDate[dStr] = (totalsByDate[dStr] || 0) + sec;
      }
    }
  }

  const qualifyingDays = new Set();
  for (const [d, sec] of Object.entries(totalsByDate)) {
    if (sec >= STREAK_THRESHOLD_SECONDS) {
      qualifyingDays.add(d);
    }
  }

  // Also include explicitly saved 3hr days if any
  const raw3hrDays = read("ssc_3hr_focus_days", []);
  if (Array.isArray(raw3hrDays)) {
    for (const d of raw3hrDays) {
      if (d) qualifyingDays.add(String(d).slice(0, 10));
    }
  }

  return qualifyingDays;
}

/**
 * Checks whether a given date (YYYY-MM-DD) reached >= 3 hours of focus time.
 */
export function isDay3HrQualified(dateKey) {
  if (!dateKey) return false;
  const dStr = String(dateKey).slice(0, 10);
  const qualifying = get3HrFocusDays();
  return qualifying.has(dStr);
}

/* Compute streak strictly based on 3-hour daily focus threshold.
 * - A day only qualifies if total focus time >= 3 hours (10,800 seconds).
 * - If today has >= 3 hours, streak = 1 + consecutive 3h days leading into yesterday.
 * - If today has < 3 hours (e.g. in-progress today), the streak achieved through yesterday
 *   is maintained so the user can complete their 3 hours today.
 * - If neither today nor yesterday reached 3 hours, the streak is 0.
 */
let _cachedStreak = null;
let _cachedStreakTime = 0;

export function computeStreak() {
  const now = Date.now();
  if (_cachedStreak !== null && now - _cachedStreakTime < 4000) {
    return _cachedStreak;
  }

  const qualifyingDays = get3HrFocusDays();
  const today = getTodayKey();
  const yesterday = previousDayKey(today);

  let streak = 0;

  if (qualifyingDays.has(today)) {
    // Today already reached >= 3h! Count today and trace back consecutive days
    let cursor = today;
    while (qualifyingDays.has(cursor)) {
      streak++;
      cursor = previousDayKey(cursor);
    }
  } else if (qualifyingDays.has(yesterday)) {
    // Today is in progress (< 3h). Yesterday had >= 3h, so streak is maintained through yesterday!
    let cursor = yesterday;
    while (qualifyingDays.has(cursor)) {
      streak++;
      cursor = previousDayKey(cursor);
    }
  } else {
    // Neither today nor yesterday reached 3h -> streak is 0!
    streak = 0;
  }

  _cachedStreak = streak;
  _cachedStreakTime = now;
  return streak;
}

/* ── Today's aggregated stats (for sharing) ── */
export function getTodayStats() {
  const today = getTodayKey();
  const tasks = getTodayTasks();
  const sessions = getTodaySessions();
  const mocks = getMocks().filter((m) => m.date === today && (m.attempt_number || 1) === 1 && (m.mode === "ai" || m.mode === "custom"));
  const studySeconds = sessions.filter((s) => s.session_type !== "break").reduce((sum, s) => sum + s.duration_seconds, 0);
  const tasksCompleted = tasks.filter((t) => t.status === "completed").length;
  const tasksTotal = tasks.length;
  const avgAccuracy = mocks.length > 0 ? Math.round(mocks.reduce((a, m) => a + m.accuracy, 0) / mocks.length) : null;
  return { studySeconds, tasksCompleted, tasksTotal, avgAccuracy, mockCount: mocks.length, streak: computeStreak(), date: today };
}

/* ── Streak log (snapshot locked when the user shares) ── */
export function getStreakLog() { return read(KEYS.streakLog, []); }
export function addStreakLogEntry(date, streak) {
  const log = read(KEYS.streakLog, []).filter((e) => e.date !== date);
  const sessions = read(KEYS.sessions, []).filter((s) => s.date === date && s.session_type !== "break");
  const focusSeconds = sessions.reduce((a, s) => a + (s.duration_seconds || 0), 0);
  const tasks = read(KEYS.tasks, []).filter((t) => t.date === date && t.status === "completed").length;
  const mocks = read(KEYS.mocks, []).filter((m) => m.date === date && (m.attempt_number || 1) === 1 && (m.mode === "ai" || m.mode === "custom"));
  const quizAcc = mocks.length > 0 ? Math.round(mocks.reduce((a, m) => a + m.accuracy, 0) / mocks.length) : null;
  const fm = read(KEYS.full_length, []).find((m) => m.date === date);
  const mockScore = fm ? Math.round(fm.total || 0) : null;
  log.push({ id: uid(), date, streak, focusSeconds, tasks, quizAcc, mockScore, created_at: new Date().toISOString() });
  write(KEYS.streakLog, log);
  dispatchStorageChange();
}
export function deleteStreakLogEntry(id) {
  write(KEYS.streakLog, read(KEYS.streakLog, []).filter((e) => e.id !== id));
  dispatchStorageChange();
}

/* ── Quiz Drafts (paste questions & save for attend later) ── */
export function getQuizDrafts() {
  return StorageManager.getAllDrafts();
}

export function getQuizDraftsByTopic(subjectId, topic, headingId = null, topicId = null) {
  const all = StorageManager.getAllDrafts();
  if (!Array.isArray(all)) return [];
  const cleanTopic = (topic || "").trim().toLowerCase();
  const cleanTarget = cleanTopic.replace(/[^a-z0-9]/g, "");
  const targetSubId = subjectId ? (getSubjectById(subjectId)?.id || String(subjectId).toLowerCase()) : null;

  return all.filter((d) => {
    if (!d) return false;
    const dTopicId = d.topicId || d.topic_id;
    const dSubId = getSubjectById(d.subjectId || d.subject_id)?.id || String(d.subjectId || d.subject_id || "").toLowerCase();

    if (targetSubId && dSubId && dSubId !== targetSubId) return false;

    if (topicId && dTopicId && String(dTopicId).trim() === String(topicId).trim()) {
      return true;
    }

    const dTopic = (d.topic || d.topicName || "").trim().toLowerCase();
    if (cleanTopic && dTopic && dTopic === cleanTopic) return true;
    if (cleanTarget && dTopic) {
      const cleanD = dTopic.replace(/[^a-z0-9]/g, "");
      if (cleanTarget === cleanD) return true;
    }

    return false;
  });
}

export function saveQuizDraft(draft) {
  const res = StorageManager.saveDraft(draft, { showToast: false });
  dispatchStorageChange();
  return res;
}

export async function deleteQuizDraftAsync(id) {
  const current = StorageManager.getAllDrafts();
  const item = current.find((d) => String(d.id) === String(id));
  if (item) {
    moveToTrash(item, "draft", item.title || (item.topic || "Custom Quiz"), {
      subject_id: item.subject_id,
      subject_name: item.subject_name,
      topic: item.topic || item.topicName,
      question_count: item.questions?.length || 0,
    });
  }
  const res = await StorageManager.deleteDraftAsync(id, { showToast: false });
  dispatchStorageChange();
  return res;
}

export function deleteQuizDraft(id) {
  const current = StorageManager.getAllDrafts();
  const item = current.find((d) => String(d.id) === String(id));
  if (item) {
    moveToTrash(item, "draft", item.title || (item.topic || "Custom Quiz"), {
      subject_id: item.subject_id,
      subject_name: item.subject_name,
      topic: item.topic || item.topicName,
      question_count: item.questions?.length || 0,
    });
  }
  StorageManager.deleteDraft(id, { showToast: false });
  dispatchStorageChange();
}

export const discardDraft = deleteQuizDraft;
export const discardDraftAsync = deleteQuizDraftAsync;

/* ── Mock Folders Management ── */
export function getMockFolders() {
  return read(KEYS.folders, []);
}

export function saveMockFolder(folderName, color = "violet") {
  const folders = getMockFolders();
  const trimmed = (folderName || "").trim();
  if (!trimmed) return null;
  const existing = folders.find((f) => f.name.toLowerCase() === trimmed.toLowerCase());
  if (existing) return existing;
  const entry = {
    id: "fld_" + uid(),
    name: trimmed,
    color: color || "violet",
    created_at: new Date().toISOString(),
  };
  folders.push(entry);
  write(KEYS.folders, folders);
  dispatchStorageChange();
  return entry;
}

export function renameMockFolder(folderId, newName) {
  const folders = getMockFolders();
  const idx = folders.findIndex((f) => f.id === folderId);
  if (idx >= 0 && newName && newName.trim()) {
    folders[idx].name = newName.trim();
    write(KEYS.folders, folders);
  }
  dispatchStorageChange();
}

export function deleteMockFolder(folderId) {
  const folders = getMockFolders().filter((f) => f.id !== folderId);
  write(KEYS.folders, folders);

  // Unassign folder_id from all topic mocks, full mocks, and quiz drafts
  const mocks = read(KEYS.mocks, []);
  let updatedMocks = false;
  for (const m of mocks) {
    if (m.folder_id === folderId) {
      delete m.folder_id;
      updatedMocks = true;
    }
  }
  if (updatedMocks) write(KEYS.mocks, mocks);

  const fullMocks = read(FULL_MOCK_V2_KEY, []);
  let updatedFull = false;
  for (const fm of fullMocks) {
    if (fm.folder_id === folderId) {
      delete fm.folder_id;
      updatedFull = true;
    }
  }
  if (updatedFull) write(FULL_MOCK_V2_KEY, fullMocks);

  const drafts = read(KEYS.drafts, []);
  let updatedDrafts = false;
  for (const d of drafts) {
    if (d.folder_id === folderId) {
      delete d.folder_id;
      updatedDrafts = true;
    }
  }
  if (updatedDrafts) write(KEYS.drafts, drafts);
  dispatchStorageChange();
}

export function assignItemToFolder(itemId, folderId, itemType = "topic") {
  if (itemType === "full") {
    const fullMocks = read(FULL_MOCK_V2_KEY, []);
    const idx = fullMocks.findIndex((m) => m.id === itemId);
    if (idx >= 0) {
      fullMocks[idx].folder_id = folderId || null;
      write(FULL_MOCK_V2_KEY, fullMocks);
    }
  } else if (itemType === "draft") {
    const drafts = read(KEYS.drafts, []);
    const idx = drafts.findIndex((d) => d.id === itemId);
    if (idx >= 0) {
      drafts[idx].folder_id = folderId || null;
      write(KEYS.drafts, drafts);
    }
  } else {
    const mocks = read(KEYS.mocks, []);
    const idx = mocks.findIndex((m) => m.id === itemId);
    if (idx >= 0) {
      mocks[idx].folder_id = folderId || null;
      write(KEYS.mocks, mocks);
    }
  }
  dispatchStorageChange();
}

/* Export / Import Backup Functions */
export function exportAllMocksData() {
  const folders = getMockFolders();
  const topicMocks = read(KEYS.mocks, []);
  const fullMocks = read(FULL_MOCK_V2_KEY, []);
  const drafts = read(KEYS.drafts, []);
  return JSON.stringify({ version: "1.0", exportedAt: new Date().toISOString(), folders, topicMocks, fullMocks, drafts }, null, 2);
}

export function importAllMocksData(jsonString) {
  try {
    const parsed = JSON.parse(jsonString);
    if (Array.isArray(parsed.folders)) {
      const current = getMockFolders();
      const ids = new Set(current.map((f) => f.id));
      for (const f of parsed.folders) {
        if (f.id && !ids.has(f.id)) current.push(f);
      }
      write(KEYS.folders, current);
    }
    if (Array.isArray(parsed.topicMocks)) {
      const current = read(KEYS.mocks, []);
      const ids = new Set(current.map((m) => m.id));
      for (const m of parsed.topicMocks) {
        if (m.id && !ids.has(m.id)) current.push(m);
      }
      write(KEYS.mocks, current);
    }
    if (Array.isArray(parsed.fullMocks)) {
      const current = read(FULL_MOCK_V2_KEY, []);
      const ids = new Set(current.map((m) => m.id));
      for (const m of parsed.fullMocks) {
        if (m.id && !ids.has(m.id)) current.push(m);
      }
      write(FULL_MOCK_V2_KEY, current);
    }
    if (Array.isArray(parsed.drafts)) {
      const current = read(KEYS.drafts, []);
      const ids = new Set(current.map((d) => d.id));
      for (const d of parsed.drafts) {
        if (d.id && !ids.has(d.id)) current.push(d);
      }
      write(KEYS.drafts, current);
    }
    dispatchStorageChange();
    return true;
  } catch (err) {
    console.error("Failed to import mocks data:", err);
    dispatchStorageChange();
    return false;
  }
}

/* ── Trash & Deleted Items Recovery ── */
export function getDeletedItems() {
  return read(KEYS.trash, []).sort((a, b) => (b.deleted_at || "").localeCompare(a.deleted_at || ""));
}

export function moveToTrash(item, itemType = "quiz", title = "Deleted Item", meta = {}) {
  if (!item) return null;
  const current = read(KEYS.trash, []);
  const entry = {
    id: uid(),
    original_id: item.id || uid(),
    type: itemType, // 'topic_mock' | 'draft' | 'full_mock' | 'paused_session'
    title: title || item.title || item.name || item.topic || "Deleted Item",
    subject_id: meta.subject_id || item.subject_id || item.subjectId || "",
    subject_name: meta.subject_name || item.subject_name || item.subjectName || "",
    topic: meta.topic || item.topic || "",
    question_count: meta.question_count || item.questions?.length || item.prepared?.length || item.total_questions || 0,
    data: item,
    deleted_at: new Date().toISOString(),
  };
  current.unshift(entry);
  // Cap at 100 deleted items
  if (current.length > 100) current.length = 100;
  write(KEYS.trash, current);
  dispatchStorageChange();
  return entry;
}

export function restoreDeletedItem(deletedId) {
  const current = read(KEYS.trash, []);
  const idx = current.findIndex((i) => i.id === deletedId);
  if (idx < 0) {
    dispatchStorageChange();
    return false;
  }
  const item = current[idx];
  const origId = item.original_id || item.data?.id || item.data?.sessionId;
  if (origId) {
    unmarkQuizAsDiscarded(origId);
  }

  if (item.type === "topic_mock") {
    const mocks = read(KEYS.mocks, []);
    mocks.unshift(item.data);
    write(KEYS.mocks, mocks);
    if (item.data) {
      const m = item.data;
      const subId = m.subject_id || m.subjectId || item.subject_id || "quant";
      const topicTitle = m.topic || item.topic || "";
      const normTarget = normalizeTopicForMatch(topicTitle);
      syncTopicAcrossSyllabi(subId, topicTitle, m.heading_id || m.headingId, m.topic_id || m.topicId, {
        mocked: true,
        mocked_date: m.date || getTodayKey(),
        mockScore: Number(m.accuracy) || 0,
      });
      // Un-archive matching sessions so topic time shows again on Syllabus/Subjects/Home
      const rawSessions = read(KEYS.sessions, []);
      if (Array.isArray(rawSessions)) {
        let sessChanged = false;
        const nextSessions = rawSessions.map((s) => {
          if (s && s.stats_only_archived && normalizeTopicForMatch(s.topic || s.task_title) === normTarget) {
            sessChanged = true;
            return { ...s, stats_only_archived: false };
          }
          return s;
        });
        if (sessChanged) {
          _cachedRawSessions = null;
          _cachedNormalizedSessions = [];
          _cachedNormalizedStatsSessions = [];
          write(KEYS.sessions, nextSessions);
        }
      }
    }
  } else if (item.type === "draft") {
    StorageManager.saveDraft(item.data, { showToast: false });
  } else if (item.type === "full_mock") {
    const full = read(FULL_MOCK_V2_KEY, []);
    full.unshift(item.data);
    write(FULL_MOCK_V2_KEY, full);
  } else if (item.type === "syllabus_section") {
    if (item.subject_id && item.data) {
      const currentSyllabus = getSyllabus(item.subject_id);
      currentSyllabus.push(item.data);
      setCustomSyllabus(item.subject_id, currentSyllabus);
    }
  } else if (item.type === "paused_session") {
    saveActiveQuizSession(item.data);
  } else {
    // Generic fallback: check item shape
    if (item.data?.prepared || item.data?.timeLeft != null) {
      saveActiveQuizSession(item.data);
    } else if (item.data?.bulkText || Array.isArray(item.data?.questions)) {
      StorageManager.saveDraft(item.data, { showToast: false });
    } else {
      const mocks = read(KEYS.mocks, []);
      mocks.unshift(item.data);
      write(KEYS.mocks, mocks);
    }
  }

  // Remove from trash
  current.splice(idx, 1);
  write(KEYS.trash, current);
  dispatchStorageChange();
  return true;
}

export function deleteTrashItemPermanently(deletedId) {
  const current = read(KEYS.trash, []);
  const updated = current.filter((i) => i.id !== deletedId);
  write(KEYS.trash, updated);
  dispatchStorageChange();
}

export function clearAllTrash() {
  write(KEYS.trash, []);
  dispatchStorageChange();
}

/**
 * Permanently purges any outdated, non-fresh-batch English questions from storage
 * (Used questions, drafts, paused quizzes, active sessions) so the app strictly retains
 * ONLY the 46 shifts (14th Oct to 12th Sep - 1150 Qs) and prevents restoring older question sets.
 */
export function purgeUnwantedEnglishFromStorage(force = false) {
  if (!force && typeof localStorage !== "undefined" && localStorage.getItem("ssc_english_purged_v2") === "1") {
    return;
  }
  try {
    const VALID_SHIFT_PREFIXES = [
      "14OS2",
      "26S1", "26S2", "26S3",
      "25S1", "25S2", "25S3",
      "24S1", "24S2", "24S3",
      "23S1", "23S2", "23S3",
      "22S1", "22S2", "22S3",
      "21S1", "21S2", "21S3",
      "20S1", "20S2", "20S3",
      "19S1", "19S2", "19S3",
      "18S1", "18S2", "18S3",
      "17S1", "17S2", "17S3",
      "16S1", "16S2", "16S3",
      "15S1", "15S2", "15S3",
      "14S1", "14S2", "14S3",
      "13S1", "13S2", "13S3",
      "12S1", "12S2", "12S3",
    ];

    const isAllowedEnglishQuesId = (id) => {
      if (!id || typeof id !== "string") return false;
      return VALID_SHIFT_PREFIXES.some((pref) => id.startsWith(pref));
    };

    const isCorruptedQuestion = (q) => {
      if (!q) return false;
      if (Array.isArray(q.options) && q.options.some((opt) => typeof opt === "string" && opt.length > 250)) {
        return true;
      }
      return false;
    };

    // 1. Used questions
    const used = read(KEYS.usedQuestions, {});
    if (used && typeof used === "object" && used.english) {
      let changed = false;
      for (const topicKey of Object.keys(used.english)) {
        const list = used.english[topicKey];
        if (Array.isArray(list)) {
          const filtered = list.filter((item) => {
            if (typeof item === "string") {
              return isAllowedEnglishQuesId(item);
            }
            if (item && item.quesId) {
              return isAllowedEnglishQuesId(item.quesId) && !isCorruptedQuestion(item);
            }
            return true;
          });
          if (filtered.length !== list.length) {
            used.english[topicKey] = filtered;
            changed = true;
          }
        }
      }
      if (changed) {
        write(KEYS.usedQuestions, used, true);
      }
    }

    // 2. Quiz drafts
    const drafts = read(KEYS.drafts, []);
    if (Array.isArray(drafts)) {
      const filteredDrafts = drafts.filter((d) => {
        if (!d) return false;
        if (d.subjectId === "english" || d.subject_id === "english") {
          if (Array.isArray(d.questions)) {
            const hasInvalid = d.questions.some(
              (q) => q && ((q.quesId && !isAllowedEnglishQuesId(q.quesId)) || isCorruptedQuestion(q))
            );
            return !hasInvalid;
          }
        }
        return true;
      });
      if (filteredDrafts.length !== drafts.length) {
        write(KEYS.drafts, filteredDrafts, true);
      }
    }

    // 3. Paused quizzes
    const paused = read(PAUSED_QUIZZES_KEY, {});
    if (paused && typeof paused === "object") {
      let changed = false;
      for (const [pId, sess] of Object.entries(paused)) {
        if (sess && (sess.subjectId === "english" || sess.subject_id === "english")) {
          if (Array.isArray(sess.questions)) {
            const hasInvalid = sess.questions.some(
              (q) => q && ((q.quesId && !isAllowedEnglishQuesId(q.quesId)) || isCorruptedQuestion(q))
            );
            if (hasInvalid) {
              delete paused[pId];
              changed = true;
            }
          }
        }
      }
      if (changed) {
        write(PAUSED_QUIZZES_KEY, paused, true);
      }
    }

    // 4. Active quiz session
    const active = read(ACTIVE_QUIZ_KEY, null);
    if (active && (active.subjectId === "english" || active.subject_id === "english")) {
      if (Array.isArray(active.questions)) {
        const hasInvalid = active.questions.some(
          (q) => q && ((q.quesId && !isAllowedEnglishQuesId(q.quesId)) || isCorruptedQuestion(q))
        );
        if (hasInvalid) {
          write(ACTIVE_QUIZ_KEY, null, true);
        }
      }
    }
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("ssc_english_purged_v2", "1");
      }
    } catch {}
  } catch (err) {
    console.warn("purgeUnwantedEnglishFromStorage error:", err);
  }
}

// Defer storage cleanup to idle callback so initial module load is 0ms
if (typeof window !== "undefined") {
  if (typeof localStorage === "undefined" || localStorage.getItem("ssc_english_purged_v2") !== "1") {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(() => purgeUnwantedEnglishFromStorage(), { timeout: 3000 });
    } else {
      setTimeout(purgeUnwantedEnglishFromStorage, 500);
    }
  }
}

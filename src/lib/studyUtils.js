import { getStorageItem, getStorageItemSync, setStorageItem } from "./offlineStorage.js";
import { StorageManager, idbStore, memoryCache, safeParse, safeStringify, scheduleLocalStorageMirror } from "./StorageManager.js";
import { CGL_2026_SHIFTS } from "../data/cgl2026Shifts.ts";
import { isQuizDiscarded } from "../utils/quizStorage.js";
const saveUserProgressToFirestore = () => {};

let _studySessionsProvider = null;
export function registerStudySessionsProvider(fn) {
  if (typeof fn === "function") {
    _studySessionsProvider = fn;
  }
}

export const SUBJECT_COLORS = {
  violet: { label: "Violet", dot: "bg-violet-500", text: "text-violet-600 dark:text-violet-400", soft: "bg-violet-500/10", border: "border-violet-500/30", solid: "bg-violet-500", hex: "#8b5cf6" },
  blue: { label: "Blue", dot: "bg-blue-500", text: "text-blue-600 dark:text-blue-400", soft: "bg-blue-500/10", border: "border-blue-500/30", solid: "bg-blue-500", hex: "#3b82f6" },
  emerald: { label: "Emerald", dot: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400", soft: "bg-emerald-500/10", border: "border-emerald-500/30", solid: "bg-emerald-500", hex: "#10b981" },
  amber: { label: "Amber", dot: "bg-amber-500", text: "text-amber-600 dark:text-amber-400", soft: "bg-amber-500/10", border: "border-amber-500/30", solid: "bg-amber-500", hex: "#f59e0b" },
  rose: { label: "Rose", dot: "bg-rose-500", text: "text-rose-600 dark:text-rose-400", soft: "bg-rose-500/10", border: "border-rose-500/30", solid: "bg-rose-500", hex: "#f43f5e" },
  pink: { label: "Pink", dot: "bg-pink-400", text: "text-pink-600 dark:text-pink-400", soft: "bg-pink-500/10", border: "border-pink-500/30", solid: "bg-pink-400", hex: "#f472b6" },
  cyan: { label: "Cyan", dot: "bg-cyan-500", text: "text-cyan-600 dark:text-cyan-400", soft: "bg-cyan-500/10", border: "border-cyan-500/30", solid: "bg-cyan-500", hex: "#06b6d4" },
  orange: { label: "Orange", dot: "bg-orange-500", text: "text-orange-600 dark:text-orange-400", soft: "bg-orange-500/10", border: "border-orange-500/30", solid: "bg-orange-500", hex: "#f97316" },
  indigo: { label: "Indigo", dot: "bg-indigo-500", text: "text-indigo-600 dark:text-indigo-400", soft: "bg-indigo-500/10", border: "border-indigo-500/30", solid: "bg-indigo-500", hex: "#6366f1" },
  teal: { label: "Teal", dot: "bg-teal-500", text: "text-teal-600 dark:text-teal-400", soft: "bg-teal-500/10", border: "border-teal-500/30", solid: "bg-teal-500", hex: "#14b8a6" },
};

export function getColor(color) {
  return SUBJECT_COLORS[color] || SUBJECT_COLORS.violet;
}

/* ── SSC CGL 4-Subject Template ── */
export const SSC_SUBJECTS = [
  {
    id: "reasoning",
    name: "Reasoning",
    short: "Reas",
    color: "amber",
    topics: ["Logical Puzzles", "Coding-Decoding", "Pattern Recognition"],
    tasks: [
      "Solve logical puzzles (Series & Analogy)",
      "Coding-decoding practice set",
      "Pattern recognition drills",
    ],
    revisions: ["Revise puzzle shortcuts"],
  },
  {
    id: "ga",
    name: "GS",
    short: "GS",
    color: "emerald",
    topics: ["History", "Polity", "Geography", "Science", "Economics", "Current Affairs"],
    tasks: [
      "Read History notes",
      "Polity: Important articles",
      "Geography: Map pointing",
      "Current affairs: Last 6 months",
    ],
    revisions: ["Revise static GK one-pager"],
  },
  {
    id: "quant",
    name: "Maths",
    short: "Math",
    color: "blue",
    topics: ["Arithmetic", "Advanced Math", "Formulas", "Speed Drills"],
    tasks: [
      "Practice Arithmetic (Profit, SI, Time-Speed)",
      "Advanced Math: Geometry & Mensuration",
      "Memorize key formulas",
      "Speed drill: 50 questions in 20 min",
    ],
    revisions: ["Revise formula sheet", "Re-attempt last mock's wrong questions"],
  },
  {
    id: "english",
    name: "English",
    short: "Eng",
    color: "pink",
    topics: ["Grammar Rules", "Vocabulary", "Reading Comprehension"],
    tasks: [
      "Revise grammar rules",
      "Learn 30 new vocabulary words (flashcards)",
      "Practice 2 reading comprehensions",
    ],
    revisions: ["Revise idioms & phrasal verbs", "Re-read grammar rules"],
  },
];

/* ── Custom user-defined subjects ── */
const CUSTOM_SUBJECTS_KEY = "ssc_custom_subjects_v1";
const LEGACY_CUSTOM_SUBJECTS_KEY = "ssc_custom_subjects";

let _cachedCustomSubjects = null;
let _cachedSubjects = null;
let _cachedCustomSyllabus = null;
const _cachedSyllabi = new Map();

export function invalidateStudyUtilsCache() {
  _cachedCustomSubjects = null;
  _cachedSubjects = null;
  _cachedCustomSyllabus = null;
  _cachedSyllabi.clear();
}

if (typeof window !== "undefined") {
  const onStorageInvalidate = (e) => {
    const key = e?.detail?.key || e?.key;
    if (
      !key ||
      key.includes("subject") ||
      key.includes("syllabus") ||
      key.includes("renamed") ||
      key.includes("selected_exam")
    ) {
      invalidateStudyUtilsCache();
    }
  };
  window.addEventListener("storage", onStorageInvalidate);
  window.addEventListener("ssc-storage", onStorageInvalidate);
  window.addEventListener("ssc-exam-changed", invalidateStudyUtilsCache);
  window.addEventListener("cloud-sync-complete", invalidateStudyUtilsCache);
  window.addEventListener("apex-surge-restore-completed", invalidateStudyUtilsCache);
  window.addEventListener("apex-storage-hydrated", invalidateStudyUtilsCache);
}

export function getCustomSubjects() {
  if (_cachedCustomSubjects) return _cachedCustomSubjects;
  try {
    let raw = getStorageItemSync(CUSTOM_SUBJECTS_KEY, null);
    if (!raw) raw = getStorageItemSync(LEGACY_CUSTOM_SUBJECTS_KEY, []);
    let parsed = typeof raw === "string" ? JSON.parse(raw) : (Array.isArray(raw) ? [...raw] : []);
    if (!Array.isArray(parsed)) parsed = [];

    // Ensure "Full Mock" subject exists as default/custom subject
    const fullMockExists = parsed.some(s => s.id === "full_mock" || (s.name && s.name.toLowerCase().includes("full mock")));
    if (!fullMockExists) {
      const fullMockTopics = [];
      for (let day = 12; day <= 26; day++) {
        fullMockTopics.push(`${day} Sep - Shift 1`);
        fullMockTopics.push(`${day} Sep - Shift 2`);
        fullMockTopics.push(`${day} Sep - Shift 3`);
      }
      const newFullMockSub = {
        id: "full_mock",
        name: "Full Mock",
        short: "Mock",
        color: "indigo",
        topics: fullMockTopics.slice(0, 5),
        tasks: ["Attempt Shift paper", "Review mistakes"],
        revisions: ["Re-check incorrect answers"],
        custom: true
      };
      parsed.push(newFullMockSub);
      _cachedCustomSubjects = parsed;
      setTimeout(() => {
        try {
          setStorageItem(CUSTOM_SUBJECTS_KEY, parsed);
          setStorageItem(LEGACY_CUSTOM_SUBJECTS_KEY, parsed);
          const customSyl = readCustomSyllabus();
          if (!customSyl["full_mock"] || customSyl["full_mock"].length === 0) {
            customSyl["full_mock"] = [
              {
                id: "2026_pyq",
                sectionGroup: "2026 PYQ",
                title: "2026 SSC CGL Tier 1 PYQ Shifts",
                topics: CGL_2026_SHIFTS.map((s) => s.displayTitle)
              },
              {
                id: "2025_pyq",
                sectionGroup: "2025 PYQ",
                title: "2025 PYQ",
                topics: fullMockTopics
              }
            ];
            setCustomSyllabus("full_mock", customSyl["full_mock"]);
          }
        } catch {}
      }, 0);
      return parsed;
    }

    _cachedCustomSubjects = parsed;
    return parsed;
  } catch {
    return [];
  }
}

export function updateSubject(id, newName, color) {
  const custom = [...getCustomSubjects()];
  invalidateStudyUtilsCache();
  let found = false;
  let oldSubjectName = null;
  
  for (const sub of custom) {
    if (sub.id === id) {
      oldSubjectName = sub.name;
      if (newName !== undefined && newName.trim()) {
        sub.name = newName.trim();
        sub.short = newName.trim().slice(0, 8);
      }
      if (color !== undefined) {
        sub.color = SUBJECT_COLORS[color] ? color : "violet";
      }
      found = true;
      break;
    }
  }

  if (found) {
    setStorageItem(CUSTOM_SUBJECTS_KEY, custom);
    setStorageItem(LEGACY_CUSTOM_SUBJECTS_KEY, custom);
  } else {
    // If it's a default subject, get old name
    const existing = getSubjectById(id);
    oldSubjectName = existing ? existing.name : id;

    // update renames and/or colors
    if (newName !== undefined && newName.trim()) {
      const renamedRaw = getStorageItemSync("ssc_renamed_subjects", "{}");
      try {
        const renamedMap = typeof renamedRaw === "string" ? JSON.parse(renamedRaw) : (renamedRaw || {});
        renamedMap[id] = { ...(renamedMap[id] || {}), name: newName.trim(), short: newName.trim().slice(0, 8) };
        setStorageItem("ssc_renamed_subjects", renamedMap);
      } catch {}
    }
    if (color !== undefined) {
      const colorsRaw = getStorageItemSync("ssc_subject_colors", "{}");
      try {
        const colorsMap = typeof colorsRaw === "string" ? JSON.parse(colorsRaw) : (colorsRaw || {});
        colorsMap[id] = SUBJECT_COLORS[color] ? color : "violet";
        setStorageItem("ssc_subject_colors", colorsMap);
      } catch {}
    }
  }

  invalidateStudyUtilsCache();

  // Cascading data migration if subject was renamed
  if (newName !== undefined && newName.trim() && oldSubjectName && oldSubjectName.trim() !== newName.trim()) {
    cascadeRenameSubject(id, oldSubjectName.trim(), newName.trim());
  }
  
  try {
    window.dispatchEvent(new Event("ssc-storage"));
  } catch {}
}

export function renameSubject(id, newName) {
  updateSubject(id, newName, undefined);
}

export function renameTopic(subjectId, oldTopicName, newTopicName, headingId = null) {
  cascadeRenameTopic(subjectId, oldTopicName, newTopicName, headingId);
}

/* ── CASCADING DATA MIGRATION SCRIPTS ── */

/**
 * Cascading Subject Rename: Scans localStorage and updates all quiz logs,
 * mock logs, study sessions, tasks, mistakes, drafts, paused sessions, and custom keys.
 */
export function cascadeRenameSubject(subjectId, oldName, newName) {
  if (!oldName || !newName || oldName.trim() === newName.trim()) return;
  const oldStr = oldName.trim();
  const newStr = newName.trim();
  const subId = String(subjectId || "").trim();

  // 1. Mocks (KEYS.mocks = "ssc_mocks")
  try {
    const rawMocks = localStorage.getItem("ssc_mocks");
    if (rawMocks) {
      const mocks = JSON.parse(rawMocks);
      let changed = false;
      if (Array.isArray(mocks)) {
        for (const m of mocks) {
          if (!m) continue;
          if ((subId && (m.subject_id === subId || m.subjectId === subId)) || m.subject_name === oldStr || m.subjectName === oldStr) {
            m.subject_name = newStr;
            if (m.subjectName) m.subjectName = newStr;
            changed = true;
          }
        }
        if (changed) localStorage.setItem("ssc_mocks", JSON.stringify(mocks));
      }
    }
  } catch (e) { console.error("Error migrating mocks subject rename:", e); }

  // 2. Study & Quiz Sessions (KEYS.sessions = "ssc_sessions")
  try {
    const raw = localStorage.getItem("ssc_sessions");
    if (raw) {
      const sessions = JSON.parse(raw);
      let changed = false;
      if (Array.isArray(sessions)) {
        for (const s of sessions) {
          if (!s) continue;
          if ((subId && (s.subject_id === subId || s.subjectId === subId)) || s.subject_name === oldStr || s.subjectName === oldStr) {
            s.subject_name = newStr;
            if (s.subjectName) s.subjectName = newStr;
            changed = true;
          }
        }
        if (changed) localStorage.setItem("ssc_sessions", JSON.stringify(sessions));
      }
    }
  } catch (e) { console.error("Error migrating sessions subject rename:", e); }

  // 3. Tasks (KEYS.tasks = "ssc_tasks")
  try {
    const raw = localStorage.getItem("ssc_tasks");
    if (raw) {
      const tasks = JSON.parse(raw);
      let changed = false;
      if (Array.isArray(tasks)) {
        for (const t of tasks) {
          if (!t) continue;
          if ((subId && (t.subject_id === subId || t.subjectId === subId)) || t.subject_name === oldStr || t.subjectName === oldStr) {
            t.subject_name = newStr;
            if (t.subjectName) t.subjectName = newStr;
            changed = true;
          }
        }
        if (changed) localStorage.setItem("ssc_tasks", JSON.stringify(tasks));
      }
    }
  } catch (e) { console.error("Error migrating tasks subject rename:", e); }

  // 4. Mistakes Bank (KEYS.mistakes = "ssc_mistakes")
  try {
    const rawMistakes = localStorage.getItem("ssc_mistakes");
    if (rawMistakes) {
      const mistakes = JSON.parse(rawMistakes);
      let changed = false;
      if (Array.isArray(mistakes)) {
        for (const m of mistakes) {
          if (!m) continue;
          if ((subId && (m.subject_id === subId || m.subjectId === subId)) || m.subject_name === oldStr || m.subjectName === oldStr) {
            m.subject_name = newStr;
            if (m.subjectName) m.subjectName = newStr;
            changed = true;
          }
        }
        if (changed) localStorage.setItem("ssc_mistakes", JSON.stringify(mistakes));
      }
    }
  } catch (e) { console.error("Error migrating mistakes subject rename:", e); }

  // 5. Quiz Drafts (KEYS.drafts = "ssc_quiz_drafts")
  try {
    const raw = localStorage.getItem("ssc_quiz_drafts");
    if (raw) {
      const drafts = JSON.parse(raw);
      let changed = false;
      if (Array.isArray(drafts)) {
        for (const d of drafts) {
          if (!d) continue;
          if ((subId && (d.subject_id === subId || d.subjectId === subId)) || d.subject_name === oldStr || d.subjectName === oldStr) {
            d.subject_name = newStr;
            if (d.subjectName) d.subjectName = newStr;
            changed = true;
          }
        }
        if (changed) localStorage.setItem("ssc_quiz_drafts", JSON.stringify(drafts));
      }
    }
  } catch (e) { console.error("Error migrating drafts subject rename:", e); }

  // 6. Paused & Active Quizzes (PAUSED_QUIZZES_KEY = "ssc_active_quiz_sessions_v1", ACTIVE_QUIZ_KEY = "ssc_active_quiz_session")
  try {
    const raw = localStorage.getItem("ssc_active_quiz_sessions_v1");
    if (raw) {
      const map = JSON.parse(raw);
      let changed = false;
      if (map && typeof map === "object") {
        for (const [k, p] of Object.entries(map)) {
          if (!p) continue;
          if ((subId && (p.subjectId === subId || p.subject_id === subId)) || p.subjectName === oldStr || p.subject_name === oldStr) {
            p.subjectName = newStr;
            p.subject_name = newStr;
            changed = true;
          }
        }
        if (changed) localStorage.setItem("ssc_active_quiz_sessions_v1", JSON.stringify(map));
      }
    }
    const rawActive = localStorage.getItem("ssc_active_quiz_session");
    if (rawActive) {
      const active = JSON.parse(rawActive);
      if (active && ((subId && (active.subjectId === subId || active.subject_id === subId)) || active.subjectName === oldStr || active.subject_name === oldStr)) {
        active.subjectName = newStr;
        active.subject_name = newStr;
        localStorage.setItem("ssc_active_quiz_session", JSON.stringify(active));
      }
    }
  } catch (e) { console.error("Error migrating active sessions subject rename:", e); }

  // 7. Full Mock attempts & upcoming mocks
  try {
    const rawUpcoming = localStorage.getItem("ssc_upcoming_mocks");
    if (rawUpcoming) {
      const upcoming = JSON.parse(rawUpcoming);
      let changed = false;
      if (Array.isArray(upcoming)) {
        for (const u of upcoming) {
          if (!u) continue;
          if ((subId && (u.subject_id === subId || u.subjectId === subId)) || u.subject_name === oldStr || u.subjectName === oldStr) {
            u.subject_name = newStr;
            changed = true;
          }
        }
        if (changed) localStorage.setItem("ssc_upcoming_mocks", JSON.stringify(upcoming));
      }
    }
  } catch (e) {}

  // 8. Deleted items / Trash (KEYS.trash = "ssc_deleted_items_v1")
  try {
    const rawTrash = localStorage.getItem("ssc_deleted_items_v1");
    if (rawTrash) {
      const trash = JSON.parse(rawTrash);
      let changed = false;
      if (Array.isArray(trash)) {
        for (const item of trash) {
          if (!item) continue;
          if ((subId && (item.subject_id === subId || item.subjectId === subId)) || item.subject_name === oldStr || item.subjectName === oldStr) {
            item.subject_name = newStr;
            changed = true;
          }
        }
        if (changed) localStorage.setItem("ssc_deleted_items_v1", JSON.stringify(trash));
      }
    }
  } catch (e) {}

  // 9. Scan ALL localStorage keys for any name-based keys (e.g., quiz_logs_OldName, notes_OldName, etc.)
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) keys.push(k);
    }
    for (const k of keys) {
      if (k.includes(oldStr)) {
        const newKey = k.split(oldStr).join(newStr);
        const val = localStorage.getItem(k);
        localStorage.setItem(newKey, val);
        localStorage.removeItem(k);
      }
    }
  } catch (e) { console.error("Error migrating localStorage key names for subject:", e); }
}

/**
 * Helper to get data from multi-tier storage for cascade updates
 */
function getStoreData(key) {
  const cached = memoryCache.get(key);
  if (cached !== undefined && cached !== null) return cached;
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
    if (raw !== null && raw !== undefined) return safeParse(raw, null);
  } catch {}
  return null;
}

/**
 * Helper to write data synchronously to cache, localStorage, idbStore, and trigger Firebase sync
 */
function persistStoreData(key, value) {
  memoryCache.set(key, value);
  scheduleLocalStorageMirror(key, value);
  idbStore.setItem(key, value).catch(() => {});
  setStorageItem(key, value);
}

/**
 * Cascading Topic Rename: Scans memory cache, IndexedDB, and localStorage to update all quiz logs,
 * mock logs, study sessions, tasks, mistakes, drafts, paused sessions,
 * syllabus progress notes, used questions, and custom keys when a topic is renamed.
 */
export function cascadeRenameTopic(subjectId, oldTopicName, newTopicName, headingId = null, headingTitle = null) {
  if (!oldTopicName || !newTopicName || oldTopicName.trim() === newTopicName.trim()) return;
  const oldName = oldTopicName.trim();
  const newName = newTopicName.trim();
  const subId = String(subjectId || "").trim();
  const hId = headingId ? String(headingId).trim() : null;

  const oldTopicId = buildTopicId(subId, hId, oldName);
  const newTopicId = buildTopicId(subId, hId, newName);

  // Save topic rename alias for completed quizzes & logs
  try {
    const aliases = getStoreData("ssc_renamed_topic_aliases") || {};
    if (!aliases[subId]) aliases[subId] = {};
    aliases[subId][oldName.toLowerCase()] = newName;
    aliases[subId][oldTopicId] = newTopicId;
    persistStoreData("ssc_renamed_topic_aliases", aliases);
  } catch {}

  // 1. Custom Syllabus (ssc_custom_syllabus_v1 & ssc_custom_syllabus) & Topic Orders (ssc_topic_orders)
  try {
    for (const sylKey of ["ssc_custom_syllabus_v1", "ssc_custom_syllabus"]) {
      const customSyl = getStoreData(sylKey);
      if (customSyl && typeof customSyl === "object") {
        let changed = false;
        for (const [sId, sections] of Object.entries(customSyl)) {
          if (!subId || sId === subId) {
            if (Array.isArray(sections)) {
              for (const sec of sections) {
                if (Array.isArray(sec.topics)) {
                  sec.topics = sec.topics.map((t) => {
                    if (typeof t === "string" && t.trim() === oldName) {
                      changed = true;
                      return newName;
                    }
                    return t;
                  });
                }
              }
            }
          }
        }
        if (changed) {
          persistStoreData(sylKey, customSyl);
        }
      }
    }

    const orders = getStoreData("ssc_topic_orders");
    if (orders && typeof orders === "object") {
      let orderChanged = false;
      for (const [k, list] of Object.entries(orders)) {
        if (Array.isArray(list)) {
          orders[k] = list.map((item) => {
            if (item === oldName) {
              orderChanged = true;
              return newName;
            }
            return item;
          });
        }
      }
      if (orderChanged) {
        persistStoreData("ssc_topic_orders", orders);
      }
    }
  } catch (e) {
    console.error("Error updating custom syllabus / topic orders on rename:", e);
  }

  // 2. Syllabus Progress & Custom Notes (KEYS.syllabus = "ssc_syllabus")
  try {
    const progress = getStoreData("ssc_syllabus");
    if (progress && typeof progress === "object") {
      let changed = false;
      const entries = Object.entries(progress);
      for (const [k, v] of entries) {
        if (!v) continue;
        if (k === oldTopicId || k === `${subId}-${oldName}` || k === oldName || (k.startsWith(`${subId}-`) && k.endsWith(`-${oldName}`))) {
          progress[newTopicId] = { ...(progress[newTopicId] || {}), ...v };
          delete progress[k];
          changed = true;
        } else if (v.topic_name === oldName || v.topic === oldName) {
          v.topic_name = newName;
          v.topic = newName;
          changed = true;
        }
      }
      if (changed) {
        persistStoreData("ssc_syllabus", progress);
      }
    }
  } catch (e) { console.error("Error migrating syllabus progress for topic rename:", e); }

  // 3. Mocks (KEYS.mocks = "ssc_mocks")
  try {
    const mocks = getStoreData("ssc_mocks");
    if (Array.isArray(mocks)) {
      let changed = false;
      for (const m of mocks) {
        if (!m) continue;
        const sMatch = !subId || m.subject_id === subId || m.subjectId === subId;
        const hMatch = !hId || m.heading_id === hId || m.headingId === hId;
        const tMatch = (m.topic && m.topic.trim() === oldName) || (m.topic_id && m.topic_id === oldTopicId);

        if (sMatch && (tMatch || (hMatch && m.topic && m.topic.trim() === oldName))) {
          m.topic = newName;
          m.topic_id = buildTopicId(m.subject_id || subId, m.heading_id || hId, newName);
          // Preserve custom quiz titles and given mock log names exactly as originally created
          changed = true;
        }
      }
      if (changed) {
        persistStoreData("ssc_mocks", mocks);
      }
    }
  } catch (e) { console.error("Error migrating mocks for topic rename:", e); }

  // 4. Study / Quiz Sessions (KEYS.sessions = "ssc_sessions")
  try {
    const sessions = getStoreData("ssc_sessions");
    if (Array.isArray(sessions)) {
      let changed = false;
      for (const s of sessions) {
        if (!s) continue;
        const sMatch = !subId || s.subject_id === subId || s.subjectId === subId;
        if (sMatch && s.topic && s.topic.trim() === oldName) {
          s.topic = newName;
          if (s.task_id && (s.task_id === oldTopicId || s.task_id === oldName)) {
            s.task_id = newTopicId;
          }
          changed = true;
        }
      }
      if (changed) {
        persistStoreData("ssc_sessions", sessions);
      }
    }
  } catch (e) { console.error("Error migrating sessions for topic rename:", e); }

  // 5. Tasks (KEYS.tasks = "ssc_tasks")
  try {
    const tasks = getStoreData("ssc_tasks");
    if (Array.isArray(tasks)) {
      let changed = false;
      for (const t of tasks) {
        if (!t) continue;
        const sMatch = !subId || t.subject_id === subId || t.subjectId === subId;
        if (sMatch && t.topic && t.topic.trim() === oldName) {
          t.topic = newName;
          changed = true;
        }
      }
      if (changed) {
        persistStoreData("ssc_tasks", tasks);
      }
    }
  } catch (e) { console.error("Error migrating tasks for topic rename:", e); }

  // 6. Mistakes Bank (KEYS.mistakes = "ssc_mistakes")
  try {
    const mistakes = getStoreData("ssc_mistakes");
    if (Array.isArray(mistakes)) {
      let changed = false;
      for (const m of mistakes) {
        if (!m) continue;
        const sMatch = !subId || m.subject_id === subId || m.subjectId === subId;
        if (sMatch && ((m.topic && m.topic.trim() === oldName) || m.topic_id === oldTopicId)) {
          m.topic = newName;
          m.topic_id = buildTopicId(m.subject_id || subId, m.heading_id || hId, newName);
          changed = true;
        }
      }
      if (changed) {
        persistStoreData("ssc_mistakes", mistakes);
      }
    }
  } catch (e) { console.error("Error migrating mistakes for topic rename:", e); }

  // 7. QUIZ DRAFTS (Explicitly inside ssc_all_quiz_drafts and legacy ssc_quiz_drafts)
  try {
    const updateDraftList = (list) => {
      if (!Array.isArray(list)) return { list, changed: false };
      let changed = false;
      for (const d of list) {
        if (!d) continue;
        const sMatch = !subId || d.subjectId === subId || d.subject_id === subId;
        const tMatch = (d.topicName && d.topicName.trim() === oldName) ||
                      (d.topic && d.topic.trim() === oldName) ||
                      (d.topicId && d.topicId === oldTopicId) ||
                      (d.topic_id && d.topic_id === oldTopicId);

        if (sMatch && tMatch) {
          d.topicName = newName;
          d.topic = newName;
          d.topicId = newTopicId;
          d.topic_id = newTopicId;
          if (hId) {
            d.heading_id = hId;
            d.headingId = hId;
          }
          if (headingTitle) {
            d.heading = headingTitle;
            d.heading_title = headingTitle;
          }
          // Do NOT overwrite user-given draft titles (e.g. "Puzzle Draft")
          changed = true;
        }
      }
      return { list, changed };
    };

    for (const draftKey of ["ssc_all_quiz_drafts", "ssc_quiz_drafts"]) {
      const drafts = getStoreData(draftKey);
      if (Array.isArray(drafts)) {
        const { list, changed } = updateDraftList(drafts);
        if (changed) {
          persistStoreData(draftKey, list);
        }
      }
    }
  } catch (e) { console.error("Error migrating all quiz drafts for topic rename:", e); }

  // 8. PAUSED & ACTIVE QUIZZES (Explicitly inside ssc_all_paused_quizzes, ssc_paused_quizzes_v2, ssc_active_quiz_sessions_v1, ssc_active_quiz_session)
  try {
    const updatePausedList = (list) => {
      if (!Array.isArray(list)) return { list, changed: false };
      let changed = false;
      for (const p of list) {
        if (!p) continue;
        const sMatch = !subId || p.subjectId === subId || p.subject_id === subId;
        const tMatch = (p.topicName && p.topicName.trim() === oldName) ||
                      (p.topic && p.topic.trim() === oldName) ||
                      (p.topicId && p.topicId === oldTopicId) ||
                      (p.topic_id && p.topic_id === oldTopicId);

        if (sMatch && tMatch) {
          p.topicName = newName;
          p.topic = newName;
          p.topicId = newTopicId;
          p.topic_id = newTopicId;
          if (hId) {
            p.heading_id = hId;
            p.headingId = hId;
          }
          if (headingTitle) {
            p.heading = headingTitle;
            p.heading_title = headingTitle;
          }
          // Do NOT overwrite user-given quiz names (e.g. "Puzzle Draft")
          changed = true;
        }
      }
      return { list, changed };
    };

    for (const pausedKey of ["ssc_all_paused_quizzes", "ssc_paused_quizzes_v2"]) {
      const paused = getStoreData(pausedKey);
      if (Array.isArray(paused)) {
        const { list, changed } = updatePausedList(paused);
        if (changed) {
          persistStoreData(pausedKey, list);
        }
      }
    }

    const pausedMap = getStoreData("ssc_active_quiz_sessions_v1");
    if (pausedMap && typeof pausedMap === "object") {
      let changed = false;
      for (const [k, p] of Object.entries(pausedMap)) {
        if (!p) continue;
        const sMatch = !subId || p.subjectId === subId || p.subject_id === subId;
        if (sMatch && ((p.topic && p.topic.trim() === oldName) || (p.topicName && p.topicName.trim() === oldName) || p.topic_id === oldTopicId || p.topicId === oldTopicId)) {
          p.topic = newName;
          p.topicName = newName;
          p.topic_id = newTopicId;
          p.topicId = newTopicId;
          if (hId) {
            p.heading_id = hId;
            p.headingId = hId;
          }
          if (headingTitle) {
            p.heading = headingTitle;
            p.heading_title = headingTitle;
          }
          changed = true;
        }
      }
      if (changed) {
        persistStoreData("ssc_active_quiz_sessions_v1", pausedMap);
      }
    }

    for (const activeKey of ["ssc_active_quiz_session", "ssc_quiz_session", "activeQuizSession", "ssc_active_mock"]) {
      const active = getStoreData(activeKey);
      if (active && typeof active === "object" && (!subId || active.subjectId === subId || active.subject_id === subId)) {
        if ((active.topic && active.topic.trim() === oldName) || (active.topicName && active.topicName.trim() === oldName) || active.topic_id === oldTopicId || active.topicId === oldTopicId) {
          active.topic = newName;
          active.topicName = newName;
          active.topic_id = newTopicId;
          active.topicId = newTopicId;
          if (active.quizName && active.quizName.includes(oldName)) {
            active.quizName = active.quizName.split(oldName).join(newName);
          }
          persistStoreData(activeKey, active);
        }
      }
    }
  } catch (e) { console.error("Error migrating paused quiz sessions for topic rename:", e); }

  // 9. Notes (ssc_topic_notes)
  try {
    const notes = getStoreData("ssc_topic_notes");
    if (notes && typeof notes === "object") {
      let changed = false;
      if (notes[oldTopicId]) {
        notes[newTopicId] = notes[oldTopicId];
        delete notes[oldTopicId];
        changed = true;
      }
      for (const [k, val] of Object.entries(notes)) {
        if (val && (val.topicName === oldName || val.topic === oldName)) {
          val.topicName = newName;
          val.topic = newName;
          changed = true;
        }
      }
      if (changed) {
        persistStoreData("ssc_topic_notes", notes);
      }
    }
  } catch (e) {}

  // 10. Used questions key migration (KEYS.usedQuestions = "ssc_used_questions")
  try {
    const used = getStoreData("ssc_used_questions");
    if (used && typeof used === "object") {
      let changed = false;
      for (const [key, qList] of Object.entries(used)) {
        if (key.includes(`||${oldName}`) || key.endsWith(`||${oldName}`) || key === `${subId}||${oldName}`) {
          const newKey = key.split(`||${oldName}`).join(`||${newName}`);
          used[newKey] = qList;
          delete used[key];
          changed = true;
        }
      }
      if (changed) {
        persistStoreData("ssc_used_questions", used);
      }
    }
  } catch (e) {}

  // 11. Upcoming mocks & Trash
  try {
    const upcoming = getStoreData("ssc_upcoming_mocks");
    if (Array.isArray(upcoming)) {
      let changed = false;
      for (const u of upcoming) {
        if (!u) continue;
        if ((!subId || u.subject_id === subId) && u.topic && u.topic.trim() === oldName) {
          u.topic = newName;
          changed = true;
        }
      }
      if (changed) {
        persistStoreData("ssc_upcoming_mocks", upcoming);
      }
    }
    const trash = getStoreData("ssc_deleted_items_v1");
    if (Array.isArray(trash)) {
      let changed = false;
      for (const item of trash) {
        if (!item) continue;
        if ((!subId || item.subject_id === subId) && item.topic && item.topic.trim() === oldName) {
          item.topic = newName;
          if (item.title && item.title.includes(oldName)) {
            item.title = item.title.split(oldName).join(newName);
          }
          changed = true;
        }
      }
      if (changed) {
        persistStoreData("ssc_deleted_items_v1", trash);
      }
    }
  } catch (e) {}

  // 12. Scan ALL localStorage keys for any key ending with or including oldName
  try {
    if (typeof localStorage !== "undefined") {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k) keys.push(k);
      }
      for (const k of keys) {
        if (k.includes(oldName)) {
          const newKey = k.split(oldName).join(newName);
          const val = localStorage.getItem(k);
          localStorage.setItem(newKey, val);
          localStorage.removeItem(k);
        }
      }
    }
  } catch (e) { console.error("Error migrating localStorage key names for topic:", e); }

  // Trigger instantaneous background cloud sync and dispatch events
  try {
    saveUserProgressToFirestore();
  } catch {}

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ssc-storage", { detail: { renamedTopic: true, oldName, newName, timestamp: Date.now() } }));
  }
}

/**
 * Cascading Section Rename: updates section headers in mocks and drafts
 */
export function cascadeRenameSection(subjectId, headingId, oldHeadingTitle, newHeadingTitle) {
  if (!oldHeadingTitle || !newHeadingTitle || oldHeadingTitle.trim() === newHeadingTitle.trim()) return;
  const oldTitle = oldHeadingTitle.trim();
  const newTitle = newHeadingTitle.trim();
  const subId = String(subjectId || "").trim();
  const hId = String(headingId || "").trim();

  try {
    const mocks = getStoreData("ssc_mocks");
    if (Array.isArray(mocks)) {
      let changed = false;
      for (const m of mocks) {
        if (!m) continue;
        if ((!subId || m.subject_id === subId) && (m.heading_id === hId || m.heading === oldTitle || m.heading_title === oldTitle)) {
          m.heading = newTitle;
          m.heading_title = newTitle;
          if (hId) m.heading_id = hId;
          changed = true;
        }
      }
      if (changed) {
        persistStoreData("ssc_mocks", mocks);
      }
    }
  } catch (e) {}

  try {
    for (const draftKey of ["ssc_all_quiz_drafts", "ssc_quiz_drafts"]) {
      const drafts = getStoreData(draftKey);
      if (Array.isArray(drafts)) {
        let changed = false;
        for (const d of drafts) {
          if (!d) continue;
          if ((!subId || d.subject_id === subId || d.subjectId === subId) && (d.heading_id === hId || d.headingId === hId || d.heading === oldTitle || d.heading_title === oldTitle)) {
            d.heading = newTitle;
            d.heading_title = newTitle;
            if (hId) d.heading_id = hId;
            changed = true;
          }
        }
        if (changed) {
          persistStoreData(draftKey, drafts);
        }
      }
    }
  } catch (e) {}

  try {
    saveUserProgressToFirestore();
  } catch {}

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("ssc-storage"));
  }
}

export function updateSubjectColor(id, color) {
  updateSubject(id, undefined, color);
}

export function addCustomSubject(name, color) {
  const subs = [...getCustomSubjects()];
  const id = "custom-" + Date.now().toString(36);
  subs.push({ id, name: name.trim(), short: name.trim().slice(0, 8), color: SUBJECT_COLORS[color] ? color : "violet", topics: [], tasks: [], revisions: [], custom: true });
  invalidateStudyUtilsCache();
  setStorageItem(CUSTOM_SUBJECTS_KEY, subs);
  setStorageItem(LEGACY_CUSTOM_SUBJECTS_KEY, subs);
  try {
    window.dispatchEvent(new Event("ssc-storage"));
  } catch {}
  return id;
}
export function deleteCustomSubject(id) {
  const subs = getCustomSubjects().filter((s) => s.id !== id);
  invalidateStudyUtilsCache();
  setStorageItem(CUSTOM_SUBJECTS_KEY, subs);
  setStorageItem(LEGACY_CUSTOM_SUBJECTS_KEY, subs);
  try {
    window.dispatchEvent(new Event("ssc-storage"));
  } catch {}
}

export function getSubjects() {
  if (_cachedSubjects) return _cachedSubjects;

  let renamedMap = {};
  try {
    const raw = getStorageItemSync("ssc_renamed_subjects", "{}");
    renamedMap = typeof raw === "string" ? JSON.parse(raw) : (raw || {});
  } catch {}

  let colorsMap = {};
  try {
    const rawColors = getStorageItemSync("ssc_subject_colors", "{}");
    colorsMap = typeof rawColors === "string" ? JSON.parse(rawColors) : (rawColors || {});
  } catch {}

  const safeRenamed = renamedMap && typeof renamedMap === "object" ? renamedMap : {};
  const safeColors = colorsMap && typeof colorsMap === "object" ? colorsMap : {};
  const defaultsWithUpdates = (Array.isArray(SSC_SUBJECTS) ? SSC_SUBJECTS : []).map((sub) => {
    let updated = { ...sub };
    if (safeRenamed[sub.id]) {
      updated.name = safeRenamed[sub.id]?.name || updated.name;
      updated.short = safeRenamed[sub.id]?.short || updated.short;
    }
    if (safeColors[sub.id]) {
      updated.color = safeColors[sub.id];
    }
    return updated;
  });

  const customList = getCustomSubjects();
  _cachedSubjects = [...defaultsWithUpdates, ...(Array.isArray(customList) ? customList : [])];
  return _cachedSubjects;
}

export function getSubjectById(id) {
  if (!id) return null;
  const idStr = String(id).trim();
  const lower = idStr.toLowerCase();
  const all = getSubjects();
  return (
    all.find((s) => s.id === idStr || s.id.toLowerCase() === lower) ||
    all.find((s) => s.short && s.short.toLowerCase() === lower) ||
    all.find((s) => s.name && s.name.toLowerCase() === lower) ||
    null
  );
}

/* ── Detailed syllabi per subject ── */
export const HEADING_SHORT_CODES = {
  "arithmetic": "Arith",
  "mensuration": "Mensuration",
  "geometry": "Geom",
  "trigonometry": "Trig",
  "number-system": "NumSys",
  "algebra": "Algebra",
  "data-interpretation": "DI",
  "quant-miscellaneous": "Misc",
  "statistics": "StatsDI",
  "vocabulary": "Vocab",
  "grammar": "Grammar",
  "sentence-structure": "SentStruct",
  "voice-narration": "Voice",
  "reading-skills": "Reading",
  "series": "Series",
  "coding-decoding": "Coding",
  "arithmetic-numerical": "ArithOps",
  "arithmetic-operations": "ArithOps",
  "intelligence-social": "Intel",
  "logical-reasoning": "Logic",
  "classification": "Classif",
  "analogy": "Analogy",
  "problem-solving": "ProbSolve",
  "non-verbal": "Visual",
  "others": "Others",
  "miscellaneous": "VR",
  "static-gk": "StaticGK",
  "indian-economy": "Economy",
  "ancient-history": "Ancient",
  "medieval-history": "Medieval",
  "modern-history": "Modern",
  "geography": "Geo",
  "indian-polity": "Polity",
  "environment": "Enviro",
  "biology": "Bio",
  "chemistry": "Chem",
  "physics": "Physics",
  "current-affairs": "CA",
};

export function getHeadingShortCode(headingId, headingTitle = "") {
  if (headingId && HEADING_SHORT_CODES[headingId]) return HEADING_SHORT_CODES[headingId];
  if (!headingTitle) return "Misc";
  const clean = headingTitle.replace(/^[IVXLCDM]+\.\s*/i, "").trim();
  const words = clean.split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 8);
  return words.map((w) => w[0].toUpperCase()).join("");
}

export function buildTopicId(subjectId, headingId, topicName) {
  const s = String(subjectId || "general").trim().toLowerCase();
  const h = String(headingId || "general").trim().toLowerCase();
  const t = String(topicName || "topic").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
  return `${s}_${h}_${t}`;
}

export function normalizeTopicName(subjectId, headingId, topicName) {
  if (!topicName) return "Topic";
  return topicName.trim();
}

export const SYLLABUS = {
  quant: [
    { id: "arithmetic", title: "I. Arithmetic", topics: ["Percentage", "Ratio & Proportion", "Averages", "Profit & Loss", "Discount", "Simple Interest", "Compound Interest", "Partnership", "Mixture & Alligation", "Time & Work", "Time, Speed & Distance", "Pipes, Cistern, Race"] },
    { id: "mensuration", title: "II. Mensuration", topics: ["Square", "Rectangle", "Trapezium", "Circle", "Cube", "Cuboid", "Cylinder", "Right Prism", "Cone", "Hemisphere", "Sphere", "Right Regular Pyramid"] },
    { id: "geometry", title: "III. Geometry", topics: ["Triangle", "Congruence & Similarity", "Quadrilaterals", "Regular Polygons", "Circle & Chords", "Tangents"] },
    { id: "trigonometry", title: "IV. Trigonometry", topics: ["Trigonometric Ratios", "Complementary Angles", "Standard Identities", "Degree & Radian Measure", "Heights & Distances"] },
    { id: "number-system", title: "V. Number System", topics: ["Computation of Whole Numbers & Rationals", "Decimals", "Fraction", "Simplification", "HCF, LCM, Series & Proportionality", "Squares & Cubes"] },
    { id: "algebra", title: "VI. Algebra", topics: ["Algebraic Identities", "Surds", "Graph of Linear Equations", "Coordinate Geometry"] },
    { id: "data-interpretation", title: "VII. Data Interpretation", topics: ["Bar Graph", "Histogram", "Pie Chart", "Frequency Polygon & Line Graph"] },
    { id: "quant-miscellaneous", title: "VIII. Miscellaneous", topics: ["Set Theory & Cardinality", "Real Analysis & Topology", "Abstract Algebra & Field Theory"] },
  ],
  english: [
    { id: "vocabulary", title: "I. Vocabulary", topics: ["Synonyms", "Antonyms", "Homonyms & Confused Words", "Spelling & Common Errors", "One-Word Substitution", "Idioms & Phrases", "Phrasal Verbs"] },
    { id: "grammar", title: "II. Grammar", topics: ["Parts of Speech", "Articles & Determiners", "Prepositions", "Subject–Verb Agreement", "Tenses", "Adjectives & Adverbs", "Degrees of Comparison", "Conjunctions & Connectors", "Fill in the Blanks"] },
    { id: "sentence-structure", title: "III. Sentence Structure", topics: ["Error Detection", "Sentence Improvement", "Sentence Rearrangement"] },
    { id: "voice-narration", title: "IV. Voice & Narration", topics: ["Active & Passive Voice", "Direct & Indirect Speech"] },
    { id: "reading-skills", title: "V. Reading Skills", topics: ["Cloze Test", "Reading Comprehension"] },
  ],
  reasoning: [
    { id: "series", title: "I. Series", topics: ["Number Series", "Alphabet Series"] },
    { id: "coding-decoding", title: "II. Coding & Decoding", topics: ["Word Coding & Decoding", "Alphabet, Number & Symbol Coding", "Mixed Coding"] },
    { id: "arithmetic-numerical", title: "III. Arithmetic & Mathematical Operations", topics: ["Arithmetic Word Problems & Commercial Mathematics", "Mathematical Operations"] },
    { id: "intelligence-social", title: "IV. Intelligence & Social Ability", topics: ["Blood Relations", "Ranking & Ordering", "Seating Arrangement"] },
    { id: "logical-reasoning", title: "V. Logical Reasoning", topics: ["Syllogism Reasoning", "Statement & Conclusion", "Statement & Assumptions"] },
    { id: "classification", title: "VI. Classification / Odd One Out", topics: ["Word & General Knowledge Classification", "Number & Mathematical Classification", "Letter & Alphanumeric Classification"] },
    { id: "analogy", title: "VII. Analogy", topics: ["Semantic Analogy", "Symbolic / Number Analogy", "Alphabet / Word Analogy"] },
    { id: "others", title: "VIII. Others", topics: ["Address Matching", "Word Formation & Letter Operations", "Scheduling (Day / Date / Time)", "Indexing & Data Arrangement", "Problem Solving"] },
  ],
  ga: [
    { id: "static-gk", title: "I. Static GK", topics: ["Sports Facts", "Dances", "Indian Music, Instruments & Gharanas", "Festivals & Fairs", "Temples & Monuments", "Books & Authors", "International & National Organizations", "Awards & Honours"] },
    { id: "indian-economy", title: "II. Indian Economy", topics: ["Basics of Economy", "Demand & Supply", "National Income", "Budget & Taxation", "Monetary Policy", "Money & Banking", "Balance of Payments, Poverty & International Trade", "Five-Year Plans & Industrial Policy"] },
    { id: "ancient-history", title: "III. Ancient History", topics: ["Prehistoric Period & Indus Valley Civilization", "Vedic Culture", "Mahajanapadas, Mauryan & Post-Mauryan Empire", "Gupta Empire", "Ancient South India & Sangam Age", "Buddhism & Jainism"] },
    { id: "medieval-history", title: "IV. Medieval History", topics: ["Early Medieval Kingdoms", "Delhi Sultanate", "Mughal Empire & Sur Dynasty", "Vijayanagara & Bahmani Kingdom", "Maratha Empire", "Bhakti & Sufi Movement"] },
    { id: "modern-history", title: "V. Modern History", topics: ["Advent of Europeans & British Expansion", "British Administration & Economic Policy", "Revolt of 1857", "Social & Religious Reforms", "Freedom Struggle", "Tribal & Peasant Movements", "Post-Independence India"] },
    { id: "geography", title: "VI. Geography", topics: ["Solar System, Earth's Interior & World Geography", "Geomorphology & Landforms", "Atmosphere, Winds, Ocean, Monsoon & Climate", "India & Its Location, Himalayas", "Northern Plains, Peninsular Plateau, Dams & Waterfalls", "Forests, Grasslands & National Parks", "Soil, Agriculture & Mineral Resources", "Transport", "Demographics"] },
    { id: "indian-polity", title: "VII. Indian Polity", topics: ["Making, Features, Preamble & Sources of the Constitution", "Fundamental Rights, DPSPs & Fundamental Duties", "Union Territory & Citizenship", "President, Vice President & Council of Ministers", "Parliament", "State Legislature & Local Government", "Supreme Court & High Court", "Constitutional & Non-Constitutional Bodies", "Emergency & Constitutional Amendments", "Important Acts & New Laws"] },
    { id: "environment", title: "VIII. Environment & Ecology", topics: ["Basics of Environment", "Biodiversity & Conservation", "Government Schemes & International Initiatives"] },
    { id: "biology", title: "IX. Biology", topics: ["Cell", "Botany, Plant Physiology & Kingdom", "Human Anatomy & Physiology", "Diseases, Nutrients & Enzymes", "Genetics, Heredity & Evolution"] },
    { id: "chemistry", title: "X. Chemistry", topics: ["General & Applied Chemistry"] },
    { id: "physics", title: "XI. Physics", topics: ["Motion", "Force & Laws of Motion", "Gravitation, Work, Energy & Power", "Sound", "Reflection & Refraction", "Human Eye, Vision & Electricity", "Heat & Thermodynamics", "Modern & Nuclear Physics"] },
    { id: "current-affairs", title: "XII. Current Affairs", topics: ["Government Schemes", "Defence", "Appointments", "International News", "Sports CA", "National & State News", "Science & Technology", "Reports & Rankings", "Important Bills & Acts"] },
    { id: "ga-miscellaneous", title: "XIII. Miscellaneous", topics: ["Miscellaneous GK"] },
  ],
  full_mock: [
    {
      id: "2026_pyq",
      sectionGroup: "2026 PYQ",
      title: "2026 SSC CGL Tier 1 PYQ Shifts",
      topics: CGL_2026_SHIFTS.map((s) => s.displayTitle),
    },
    {
      id: "2025_pyq",
      sectionGroup: "2025 PYQ",
      title: "2025 PYQ",
      topics: (()=>{
        const t = [];
        for (let day = 12; day <= 26; day++) {
          t.push(`${day} Sep - Shift 1`);
          t.push(`${day} Sep - Shift 2`);
          t.push(`${day} Sep - Shift 3`);
        }
        return t;
      })()
    }
  ],
};

if (typeof window !== "undefined") {
  window.__APEX_SYLLABUS_MAP__ = { cgl: SYLLABUS };
}

const CUSTOM_SYLLABUS_KEY = "ssc_custom_syllabus_v1";

const AUTO_MISC_REGEX = /(?:^|\s)(?:Arith|Mensuration|Geom|Trig|NumSys|Algebra|Vocab|Grammar|SentStruct|Voice|Reading|Series|Coding|ArithNum|Intel|Logic|Classif|Analogy|ProbSolve|Others|VR|StaticGK|Economy|Ancient|Medieval|Modern|Geo|Polity|Enviro|Bio|Chem|Physics|CA)\s*-\s*Miscellaneous$/i;

function cleanAutoMiscFromSections(sections) {
  if (!Array.isArray(sections)) return sections;
  return sections
    .filter((sec) => sec && sec.id !== "miscellaneous")
    .map((sec) => {
      if (!sec || !Array.isArray(sec.topics)) return sec;
      const resultTopics = [];
      for (const t of sec.topics) {
        if (typeof t !== "string") continue;
        const trimmed = t.trim();
        if (sec.id !== "ga-miscellaneous" && sec.id !== "quant-miscellaneous" && (AUTO_MISC_REGEX.test(trimmed) || trimmed.toLowerCase() === "miscellaneous" || trimmed.endsWith("- misc"))) continue;

        // Auto-split legacy combined topic in Algebra
        if (sec.id === "algebra" && (trimmed.toLowerCase().includes("linear graphs & coordinate geometry") || trimmed.toLowerCase().includes("linear graphs and coordinate geometry"))) {
          if (!resultTopics.includes("Graph of Linear Equations")) resultTopics.push("Graph of Linear Equations");
          if (!resultTopics.includes("Coordinate Geometry")) resultTopics.push("Coordinate Geometry");
        } else if (sec.id === "mensuration") {
          const lower = trimmed.toLowerCase();
          if (lower === "cuboid") {
            if (!resultTopics.includes("Cube")) resultTopics.push("Cube");
            if (!resultTopics.includes("Cuboid")) resultTopics.push("Cuboid");
          } else if (lower === "cube") {
            if (!resultTopics.includes("Cube")) resultTopics.push("Cube");
          } else {
            resultTopics.push(trimmed);
          }
        } else if (sec.id === "number-system") {
          const lower = trimmed.toLowerCase();
          if (lower.includes("hcf") || lower.includes("lcm") || lower.includes("series & proportion") || lower.includes("series and proportion") || lower.includes("proportionality")) {
            if (!resultTopics.includes("HCF, LCM, Series & Proportionality")) {
              resultTopics.push("HCF, LCM, Series & Proportionality");
            }
          } else if (lower.includes("fraction") && lower.includes("simplif")) {
            if (!resultTopics.includes("Fraction")) resultTopics.push("Fraction");
            if (!resultTopics.includes("Simplification")) resultTopics.push("Simplification");
          } else if (lower === "fraction" || lower === "fractions") {
            if (!resultTopics.includes("Fraction")) resultTopics.push("Fraction");
          } else if (lower === "simplification") {
            if (!resultTopics.includes("Simplification")) resultTopics.push("Simplification");
          } else {
            resultTopics.push(trimmed);
          }
        } else if (sec.id === "set-theory-higher-math" || sec.id === "quant-miscellaneous") {
          const lower = trimmed.toLowerCase();
          if (lower.includes("real analysis")) {
            if (!resultTopics.includes("Real Analysis & Topology")) resultTopics.push("Real Analysis & Topology");
          } else if (lower.includes("set theory") || lower.includes("cardinality")) {
            if (!resultTopics.includes("Set Theory & Cardinality")) resultTopics.push("Set Theory & Cardinality");
          } else if (lower.includes("abstract algebra") || lower.includes("field theory")) {
            if (!resultTopics.includes("Abstract Algebra & Field Theory")) resultTopics.push("Abstract Algebra & Field Theory");
          } else if (!resultTopics.includes(trimmed)) {
            resultTopics.push(trimmed);
          }
        } else if (sec.id === "physics") {
          const lower = trimmed.toLowerCase();
          if (lower.includes("modern physics") || lower.includes("heat & space") || lower.includes("heat and space")) {
            if (!resultTopics.includes("Heat & Thermodynamics")) resultTopics.push("Heat & Thermodynamics");
            if (!resultTopics.includes("Modern & Nuclear Physics")) resultTopics.push("Modern & Nuclear Physics");
          } else {
            resultTopics.push(trimmed);
          }
        } else if (sec.id === "static-gk") {
          const lower = trimmed.toLowerCase();
          // Science & Technology belongs to CA
          if (lower.includes("science") || lower.includes("tech")) {
            continue;
          }
          if (lower === "sports" || lower.includes("sports fact") || lower.includes("sports")) {
            if (!resultTopics.includes("Sports Facts")) resultTopics.push("Sports Facts");
          } else if (lower.includes("award") || lower.includes("honour")) {
            if (!resultTopics.includes("Awards & Honours")) resultTopics.push("Awards & Honours");
          } else {
            resultTopics.push(trimmed);
          }
        } else if (sec.id === "current-affairs") {
          const lower = trimmed.toLowerCase();
          // Awards & Honours moved to Static GK
          if (lower.includes("award") || lower.includes("honour")) {
            continue;
          }
          if (lower === "sports" || lower.includes("sports ca") || lower.includes("tournament")) {
            if (!resultTopics.includes("Sports CA")) resultTopics.push("Sports CA");
          } else if (lower.includes("science") || lower.includes("tech")) {
            if (!resultTopics.includes("Science & Technology")) resultTopics.push("Science & Technology");
          } else {
            resultTopics.push(trimmed);
          }
        } else if (sec.id === "indian-polity") {
          const lower = trimmed.toLowerCase();
          if (lower.includes("making of the constitution") || lower.includes("salient features") || lower.includes("preamble")) {
            if (!resultTopics.includes("Making, Features, Preamble & Sources of the Constitution")) {
              resultTopics.push("Making, Features, Preamble & Sources of the Constitution");
            }
          } else {
            resultTopics.push(trimmed);
          }
        } else if (sec.id === "geography") {
          const lower = trimmed.toLowerCase();
          if (lower.includes("northern plain") || lower.includes("peninsular plateau") || lower.includes("dams") || lower.includes("waterfalls") || lower.includes("islands")) {
            if (!resultTopics.includes("Northern Plains, Peninsular Plateau, Dams & Waterfalls")) {
              resultTopics.push("Northern Plains, Peninsular Plateau, Dams & Waterfalls");
            }
          } else if (lower.includes("atmosphere") || lower.includes("winds") || lower.includes("ocean") || lower.includes("monsoon") || lower.includes("climate")) {
            if (!resultTopics.includes("Atmosphere, Winds, Ocean, Monsoon & Climate")) {
              resultTopics.push("Atmosphere, Winds, Ocean, Monsoon & Climate");
            }
          } else {
            resultTopics.push(trimmed);
          }
        } else if (sec.id === "logical-reasoning") {
          const lower = trimmed.toLowerCase();
          if (lower.includes("problem solving") || lower.includes("decision making") || lower.includes("problem-solving")) {
            continue;
          }
          resultTopics.push(trimmed);
        } else if (sec.id === "others" || sec.title?.toLowerCase().includes("others")) {
          const lower = trimmed.toLowerCase();
          if (lower.includes("problem solving") || lower.includes("decision making") || lower.includes("problem-solving")) {
            if (!resultTopics.includes("Problem Solving")) {
              resultTopics.push("Problem Solving");
            }
          } else {
            resultTopics.push(trimmed);
          }
        } else {
          resultTopics.push(trimmed);
        }
      }
      if (sec.id === "geography") {
        const canonical = ["Solar System, Earth's Interior & World Geography", "Geomorphology & Landforms", "Atmosphere, Winds, Ocean, Monsoon & Climate", "India & Its Location, Himalayas", "Northern Plains, Peninsular Plateau, Dams & Waterfalls", "Forests, Grasslands & National Parks", "Soil, Agriculture & Mineral Resources", "Transport", "Demographics"];
        resultTopics.sort((a, b) => {
          const idxA = canonical.indexOf(a);
          const idxB = canonical.indexOf(b);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return 0;
        });
      }
      if (sec.id === "mensuration") {
        const canonical = ["Square", "Rectangle", "Trapezium", "Circle", "Cube", "Cuboid", "Cylinder", "Right Prism", "Cone", "Hemisphere", "Sphere", "Right Regular Pyramid"];
        resultTopics.sort((a, b) => {
          const idxA = canonical.indexOf(a);
          const idxB = canonical.indexOf(b);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return 0;
        });
      }
      if (sec.id === "number-system") {
        const canonical = ["Computation of Whole Numbers & Rationals", "Decimals", "Fraction", "Simplification", "HCF, LCM, Series & Proportionality", "Squares & Cubes"];
        resultTopics.sort((a, b) => {
          const idxA = canonical.indexOf(a);
          const idxB = canonical.indexOf(b);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return 0;
        });
      }
      if (sec.id === "physics") {
        const canonical = ["Motion", "Force & Laws of Motion", "Gravitation, Work, Energy & Power", "Sound", "Reflection & Refraction", "Human Eye, Vision & Electricity", "Heat & Thermodynamics", "Modern & Nuclear Physics"];
        resultTopics.sort((a, b) => {
          const idxA = canonical.indexOf(a);
          const idxB = canonical.indexOf(b);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return 0;
        });
      }
      if (sec.id === "static-gk") {
        const canonical = ["Sports Facts", "Dances", "Indian Music, Instruments & Gharanas", "Festivals & Fairs", "Temples & Monuments", "Books & Authors", "International & National Organizations", "Awards & Honours"];
        resultTopics.sort((a, b) => {
          const idxA = canonical.indexOf(a);
          const idxB = canonical.indexOf(b);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return 0;
        });
      }
      if (sec.id === "indian-polity") {
        const canonical = ["Making, Features, Preamble & Sources of the Constitution", "Fundamental Rights, DPSPs & Fundamental Duties", "Union Territory & Citizenship", "President, Vice President & Council of Ministers", "Parliament", "State Legislature & Local Government", "Supreme Court & High Court", "Constitutional & Non-Constitutional Bodies", "Emergency & Constitutional Amendments", "Important Acts & New Laws"];
        resultTopics.sort((a, b) => {
          const idxA = canonical.indexOf(a);
          const idxB = canonical.indexOf(b);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return 0;
        });
      }
      if (sec.id === "current-affairs") {
        const canonical = ["Government Schemes", "Defence", "Appointments", "International News", "Sports CA", "National & State News", "Science & Technology", "Reports & Rankings", "Important Bills & Acts"];
        resultTopics.sort((a, b) => {
          const idxA = canonical.indexOf(a);
          const idxB = canonical.indexOf(b);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return 0;
        });
      }
      if (sec.id === "others" || sec.title?.toLowerCase().includes("others")) {
        if (!resultTopics.some((t) => t.toLowerCase().includes("problem solving"))) {
          resultTopics.push("Problem Solving");
        }
        const canonical = [
          "Address Matching",
          "Word Formation & Letter Operations",
          "Scheduling (Day / Date / Time)",
          "Indexing & Data Arrangement",
          "Problem Solving",
        ];
        resultTopics.sort((a, b) => {
          const idxA = canonical.indexOf(a);
          const idxB = canonical.indexOf(b);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return 0;
        });
      }
      const isCpo2025Sec = String(sec.id || "").startsWith("cpo_2025_") || sec.sectionGroup === "2025 CPO PYQ";
      const isCpo2024Sec = String(sec.id || "").startsWith("cpo_2024_") || sec.sectionGroup === "2024 CPO PYQ";
      const isCpoSec = isCpo2025Sec || isCpo2024Sec;
      const normalizedId = sec.id === "set-theory-higher-math" ? "quant-miscellaneous" : sec.id;
      const updatedTitle = !isCpoSec && (normalizedId === "september_shifts" || normalizedId === "2025_pyq")
        ? "2025 PYQ"
        : normalizedId === "2026_pyq"
          ? "2026 SSC CGL Tier 1 PYQ Shifts"
          : normalizedId === "quant-miscellaneous"
            ? "VIII. Miscellaneous"
            : normalizedId === "environment" && sec.title === "VIII. Environment"
              ? "VIII. Environment & Ecology"
              : sec.title;
      return {
        ...sec,
        id: normalizedId,
        sectionGroup: isCpo2025Sec
          ? "2025 CPO PYQ"
          : isCpo2024Sec
            ? "2024 CPO PYQ"
            : (sec.sectionGroup || (normalizedId === "2026_pyq" ? "2026 PYQ" : updatedTitle === "2025 PYQ" ? "2025 PYQ" : undefined)),
        title: updatedTitle,
        topics: resultTopics,
      };
    });
}

export function readCustomSyllabus() {
  if (_cachedCustomSyllabus) return _cachedCustomSyllabus;
  try {
    let parsed = memoryCache.get(CUSTOM_SYLLABUS_KEY) || memoryCache.get("ssc_custom_syllabus");
    if (!parsed || typeof parsed !== "object") {
      const raw = typeof localStorage !== "undefined" ? (localStorage.getItem(CUSTOM_SYLLABUS_KEY) || localStorage.getItem("ssc_custom_syllabus")) : null;
      if (raw) {
        parsed = safeParse(raw, null);
      }
    }
    if (!parsed || typeof parsed !== "object") {
      const fallbackRaw = getStorageItemSync(CUSTOM_SYLLABUS_KEY, null) || getStorageItemSync("ssc_custom_syllabus", null);
      if (fallbackRaw) {
        parsed = safeParse(fallbackRaw, null);
      }
    }
    if (!parsed || typeof parsed !== "object") {
      _cachedCustomSyllabus = {};
      return _cachedCustomSyllabus;
    }

    const cleaned = {};
    for (const [subId, secs] of Object.entries(parsed)) {
      if (Array.isArray(secs)) {
        cleaned[subId] = cleanAutoMiscFromSections(secs);
      }
    }
    _cachedCustomSyllabus = cleaned;
    return cleaned;
  } catch {
    return {};
  }
}

export async function loadCustomSyllabusFromStorage() {
  try {
    let idbData = null;
    try {
      const { idbStore: store, memoryCache: mem } = await import("./StorageManager.js");
      if (store && typeof store.getItem === "function") {
        idbData = await store.getItem(CUSTOM_SYLLABUS_KEY).catch(() => null);
        if (!idbData) {
          idbData = await store.getItem("ssc_custom_syllabus").catch(() => null);
        }
      }
      if (idbData && typeof idbData === "object" && Object.keys(idbData).length > 0) {
        const cleaned = {};
        for (const [subId, secs] of Object.entries(idbData)) {
          if (Array.isArray(secs)) {
            cleaned[subId] = cleanAutoMiscFromSections(secs);
          }
        }
        _cachedCustomSyllabus = cleaned;
        _cachedSyllabi.clear();
        if (mem && mem.set) {
          mem.set(CUSTOM_SYLLABUS_KEY, cleaned);
          mem.set("ssc_custom_syllabus", cleaned);
        }
        try {
          if (typeof localStorage !== "undefined") {
            localStorage.setItem(CUSTOM_SYLLABUS_KEY, JSON.stringify(cleaned));
            localStorage.setItem("ssc_custom_syllabus", JSON.stringify(cleaned));
          }
        } catch {}
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("ssc-storage", { detail: { key: CUSTOM_SYLLABUS_KEY, value: cleaned } }));
        }
        return cleaned;
      }
    } catch {}
  } catch (err) {
    console.debug("loadCustomSyllabusFromStorage status:", err);
  }
  return readCustomSyllabus();
}

if (typeof window !== "undefined") {
  setTimeout(() => {
    loadCustomSyllabusFromStorage().catch(() => {});
  }, 250);
}

function getCurrentSelectedExamSync() {
  return "cgl";
}

export function getSyllabus(subjectId) {
  const cacheKey = `cgl_${subjectId}`;
  if (_cachedSyllabi.has(cacheKey)) {
    return _cachedSyllabi.get(cacheKey);
  }

  const custom = readCustomSyllabus();
  const defaultSections = SYLLABUS[subjectId] || [];
  const rawSections = (custom[subjectId] && custom[subjectId].length > 0) ? custom[subjectId] : defaultSections;
  let result = rawSections;
  if (subjectId === "quant") {
    const cleaned = cleanAutoMiscFromSections(rawSections);
    const existingIds = new Set(cleaned.map((s) => s && s.id));
    const missingExtra = ["data-interpretation", "quant-miscellaneous"]
      .filter((id) => !existingIds.has(id))
      .map((id) => defaultSections.find((s) => s && s.id === id))
      .filter(Boolean);
    const merged = missingExtra.length > 0 ? [...cleaned, ...missingExtra] : cleaned;
    const miscDefault = defaultSections.find((s) => s && s.id === "quant-miscellaneous");
    result = merged.map((sec) => {
      if (sec && sec.id === "quant-miscellaneous" && miscDefault) {
        const cur = Array.isArray(sec.topics) ? sec.topics : [];
        const add = miscDefault.topics.filter((t) => !cur.includes(t));
        const nextTopics = add.length > 0 ? [...cur, ...add] : cur;
        return { ...sec, title: "VIII. Miscellaneous", topics: nextTopics };
      }
      return sec;
    });
  } else if (subjectId === "reasoning") {
    result = cleanAutoMiscFromSections(rawSections);
  } else if (subjectId === "ga") {
    const cleaned = cleanAutoMiscFromSections(rawSections);
    const hasGaMisc = cleaned.some((s) => s && s.id === "ga-miscellaneous");
    const defaultMisc = defaultSections.find((s) => s && s.id === "ga-miscellaneous");
    result = !hasGaMisc && defaultMisc ? [...cleaned, defaultMisc] : cleaned;
  } else if (subjectId === "full_mock") {
    const cleaned = cleanAutoMiscFromSections(rawSections);
    const existingIds = new Set(cleaned.map((s) => s.id));
    const missingDefaults = defaultSections.filter((d) => !existingIds.has(d.id));
    const merged = missingDefaults.length > 0 ? [...missingDefaults, ...cleaned] : cleaned;
    result = merged.filter((sec) => {
      const isCpoSec =
        String(sec?.id || "").startsWith("cpo_2025_") ||
        String(sec?.id || "").startsWith("cpo_2024_") ||
        sec?.sectionGroup === "2025 CPO PYQ" ||
        sec?.sectionGroup === "2024 CPO PYQ" ||
        String(sec?.exam || "").toLowerCase().includes("cpo") ||
        String(sec?.examId || "").toLowerCase() === "cpo";
      return !isCpoSec;
    });
  }
  _cachedSyllabi.set(cacheKey, result);
  return result;
}

export function setCustomSyllabus(subjectId, sections) {
  const custom = { ...readCustomSyllabus() };
  custom[subjectId] = cleanAutoMiscFromSections(sections);
  _cachedCustomSyllabus = custom;
  _cachedSyllabi.clear();

  // Synchronous multi-tier writes
  memoryCache.set(CUSTOM_SYLLABUS_KEY, custom);
  memoryCache.set("ssc_custom_syllabus", custom);

  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CUSTOM_SYLLABUS_KEY, JSON.stringify(custom));
      localStorage.setItem("ssc_custom_syllabus", JSON.stringify(custom));
    }
  } catch {}

  idbStore.setItem(CUSTOM_SYLLABUS_KEY, custom).catch(() => {});
  idbStore.setItem("ssc_custom_syllabus", custom).catch(() => {});

  setStorageItem(CUSTOM_SYLLABUS_KEY, custom);
  setStorageItem("ssc_custom_syllabus", custom);

  // Immediate Cloud Background Sync & Snapshot
  try {
    saveUserProgressToFirestore();
  } catch {}

  // Reactivity dispatch
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ssc-storage", { detail: { key: CUSTOM_SYLLABUS_KEY, value: custom } }));
  }

  return custom;
}

export function resetCustomSyllabus(subjectId) {
  const custom = { ...readCustomSyllabus() };
  delete custom[subjectId];
  _cachedCustomSyllabus = custom;
  _cachedSyllabi.clear();

  memoryCache.set(CUSTOM_SYLLABUS_KEY, custom);
  memoryCache.set("ssc_custom_syllabus", custom);

  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CUSTOM_SYLLABUS_KEY, JSON.stringify(custom));
      localStorage.setItem("ssc_custom_syllabus", JSON.stringify(custom));
    }
  } catch {}

  idbStore.setItem(CUSTOM_SYLLABUS_KEY, custom).catch(() => {});
  idbStore.setItem("ssc_custom_syllabus", custom).catch(() => {});

  setStorageItem(CUSTOM_SYLLABUS_KEY, custom);
  setStorageItem("ssc_custom_syllabus", custom);

  try {
    saveUserProgressToFirestore();
  } catch {}

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ssc-storage", { detail: { key: CUSTOM_SYLLABUS_KEY, value: custom } }));
  }
}

export function reorderTopics(subjectId, headingId, newTopics) {
  const custom = readCustomSyllabus();
  const current = custom[subjectId] ? [...custom[subjectId]] : JSON.parse(JSON.stringify(SYLLABUS[subjectId] || []));
  const heading = current.find((h) => h.id === headingId);
  if (heading) {
    heading.topics = newTopics;
    custom[subjectId] = current;
    setCustomSyllabus(subjectId, current);

    try {
      let orders = getStoreData("ssc_topic_orders") || {};
      orders = orders && typeof orders === "object" ? { ...orders } : {};
      orders[`${subjectId}_${headingId}`] = newTopics;
      persistStoreData("ssc_topic_orders", orders);
    } catch {}
  }
}

export function syllabusTopicId(subjectId, heading, index) {
  return `${subjectId}-${heading.id}-${index}`;
}

export function syllabusTopicCount(subjectId, examOverride = null) {
  return getSyllabus(subjectId, examOverride).reduce((n, h) => n + h.topics.length, 0);
}

/* ── Daily motivation quotes (31 quotes mapped to each day of the month) ── */
export const STUDY_QUOTES = [
  "Every new month brings a clean slate and fresh focus. Start strong today.",
  "Discipline today, distinction tomorrow. Consistency builds rank.",
  "Your future rank is built in the quiet hours others spend relaxing. Lock in.",
  "Read one more page. Solve one more problem. That's how toppers separate themselves.",
  "Push beyond comfort — real mastery begins right where hesitation ends.",
  "Focus is your superpower. Give this study session your undivided attention.",
  "Small daily study wins compound into exam-clearing momentum. Keep going.",
  "The exam rewards the steady and consistent, not the lucky. Show up today.",
  "Study hard today so the actual exam feels straightforward tomorrow.",
  "You don't need fleeting motivation every day — you need iron discipline.",
  "One more mock, one more concept revised — every deliberate rep gets you closer.",
  "Hard work beats raw talent when talent doesn't put in the hours. Out-work them.",
  "Master one topic at a time. True syllabus coverage is built brick by brick.",
  "Your only real benchmark is yesterday's version of you. Beat it today.",
  "Mid-month milestone: assess your weak spots, recalibrate, and push forward.",
  "The grind is quiet, but the merit list will speak for itself. Stay focused.",
  "Every tricky question you crack today is a bonus mark secured on exam day.",
  "Don't just count the study hours; make every single minute count with intent.",
  "Progress over perfection — one focused, high-retention session at a time.",
  "Trust your preparation, refine your revision, and study with complete belief.",
  "Mistakes in practice are tuition fees for perfection in the actual exam.",
  "Speed comes from accuracy, and accuracy comes from deep concept clarity.",
  "Stay patient in the process, but remain relentless in your daily execution.",
  "When energy feels low, let your study habit carry you through the session.",
  "Review your formula sheets and vocabulary roots today. Repetition creates recall.",
  "A difficult mock test is your best teacher. Analyze every error thoroughly.",
  "Eliminate distractions before they eliminate your chances. Guard your focus.",
  "The finish line gets closer with every single topic you check off as mastered.",
  "Pressure is a privilege that comes to those who dare to chase top ranks.",
  "Finish the month on a high note. Every hour invested now will pay dividends.",
  "Celebrate your monthly consistency, review your progress, and prepare for the next milestone.",
];

export function getDailyQuote() {
  const dayOfMonth = new Date().getDate(); // 1 to 31
  return STUDY_QUOTES[(dayOfMonth - 1) % STUDY_QUOTES.length];
}

/** Coverage of a subject based on ticked "covered" checkboxes, revisions, and quizzes. */
export function coverageFor(subjectId, progress, examOverride = null) {
  const safeProgress = progress && typeof progress === "object" ? progress : {};
  const syl = getSyllabus(subjectId, examOverride);
  const safeSyl = Array.isArray(syl) ? syl : [];
  let total = 0, covered = 0, half = 0, revised = 0, mocked = 0;
  let topicScoreSum = 0;

  for (const h of safeSyl) {
    const topics = Array.isArray(h?.topics) ? h.topics : [];
    for (let i = 0; i < topics.length; i++) {
      total++;
      const p = safeProgress[syllabusTopicId(subjectId, h, i)] || {};

      let covVal = 0;
      if (p?.covered === true) {
        covered++;
        covVal = 0.5;
      } else if (p?.covered === "half") {
        half++;
        covVal = 0.25;
      }

      let revVal = 0;
      if (p?.revised) {
        revised++;
        revVal = 0.35;
      }

      let mockVal = 0;
      if (p?.mocked) {
        mocked++;
        mockVal = 0.15;
      }

      // Max score per topic is 1.0 (100% mastery when covered, revised, and quizzed)
      const topicScore = Math.min(1, covVal + revVal + mockVal);
      topicScoreSum += topicScore;
    }
  }

  const pct = total ? Math.round((topicScoreSum / total) * 100) : 0;
  return { total, covered, half, revised, mocked, pct };
}

/* ── Local Calendar Date Helpers (Local IST YYYY-MM-DD, NEVER UTC slice) ── */
export function getLocalDateKey(input = new Date()) {
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    if (/^\d{10,13}$/.test(trimmed)) {
      const num = Number(trimmed);
      const d = new Date(num < 1e12 ? num * 1000 : num);
      if (!isNaN(d.getTime())) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      }
    }
    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) {
      return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
    }
  } else if (typeof input === "number" && Number.isFinite(input) && input > 0) {
    const d = new Date(input < 1e12 ? input * 1000 : input);
    if (!isNaN(d.getTime())) {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
  } else if (input instanceof Date && !isNaN(input.getTime())) {
    return `${input.getFullYear()}-${String(input.getMonth() + 1).padStart(2, "0")}-${String(input.getDate()).padStart(2, "0")}`;
  }
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function getTodayKey() {
  return getLocalDateKey(new Date());
}

export function previousDayKey(dateStr) {
  const d = new Date((dateStr || getLocalDateKey()) + "T12:00:00");
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

export function daysUntil(dateStr) {
  const today = new Date(getTodayKey() + "T12:00:00");
  const target = new Date(dateStr + "T12:00:00");
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

/* ── Formatting ── */
export function formatDuration(seconds) {
  const sec = typeof seconds === "number" && !isNaN(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function formatHours(seconds) {
  const sec = typeof seconds === "number" && !isNaN(seconds) ? Math.max(0, Math.round(seconds)) : 0;
  if (sec === 0) return "0m";
  if (sec < 60) return `${sec}s`;
  const h = sec / 3600;
  if (h < 1) return `${Math.round(sec / 60)}m`;
  return `${h.toFixed(1)}h`;
}

/** Unified human-readable study duration formatter shared by Dashboard & Statistics (e.g. "0m", "45s", "16m", "1h", "1h 12m"). */
export function formatStudyDuration(seconds) {
  const sec = typeof seconds === "number" && !isNaN(seconds) ? Math.max(0, Math.round(seconds)) : 0;
  if (sec <= 0) return "0m";
  if (sec < 60) return `${sec}s`;
  const totalMinutes = Math.round(sec / 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/** Build the canonical subject list (core subjects + Full Mock + any custom subjects referenced in logged sessions). */
export function getStatsSubjects(allSessions = []) {
  const subs = getSubjects();
  const list = Array.isArray(subs) && subs.length > 0 ? subs.map((s) => ({ ...s })) : SSC_SUBJECTS.map((s) => ({ ...s }));

  const hasFullMock = list.some((s) => s.id === "full_mock" || (s.name && s.name.toLowerCase().includes("full mock")));
  if (!hasFullMock) {
    list.push({
      id: "full_mock",
      name: "Full Mock",
      short: "Mock",
      color: "indigo",
      custom: false,
    });
  } else {
    list.forEach((s) => {
      if (s.id === "full_mock" || (s.name && s.name.toLowerCase().includes("full mock"))) {
        s.custom = false;
        if (!s.color) s.color = "indigo";
        if (!s.short) s.short = "Mock";
      }
    });
  }

  const existingIds = new Set(list.map((s) => String(s.id).toLowerCase()));
  const existingNames = new Set(list.map((s) => String(s.name || "").toLowerCase()));
  const safeSessions = Array.isArray(allSessions) ? allSessions : [];
  for (const s of safeSessions) {
    if (!s || s.session_type === "break") continue;
    const sSubId = String(s?.subject_id || "").toLowerCase();
    const sSubName = String(s?.subject_name || s?.subjectName || "").toLowerCase();
    if (sSubId && !existingIds.has(sSubId) && (!sSubName || !existingNames.has(sSubName))) {
      existingIds.add(sSubId);
      const name = s?.subject_name || s?.subjectName || s?.subject_id;
      list.push({
        id: s.subject_id,
        name,
        short: (name || "Subject").slice(0, 8),
        color: "violet",
        custom: true,
      });
    }
  }
  return list;
}

/** Deduplicate study sessions (Focus Timer + Quiz + Mock) by session id while excluding break entries. */
export function dedupeStudySessions(sessions = []) {
  const safeSessions = Array.isArray(sessions) ? sessions : [];
  const byId = new Map();
  const anonymous = [];
  for (let i = 0; i < safeSessions.length; i++) {
    const s = safeSessions[i];
    if (!s || typeof s !== "object" || s.session_type === "break") continue;
    const dur = Number(s.duration_seconds) || 0;
    if (dur <= 0) continue;
    if (s.id) {
      const prev = byId.get(s.id);
      if (prev) {
        if (dur > (Number(prev.duration_seconds) || 0)) {
          byId.set(s.id, s);
        }
        continue;
      }
      byId.set(s.id, s);
    } else {
      anonymous.push(s);
    }
  }
  return [...byId.values(), ...anonymous];
}

/** Resolve a session's canonical subject from the unified subjects list. */
export function matchSessionSubject(session, allSubjects) {
  if (!session || !Array.isArray(allSubjects)) return null;
  const sSubId = String(session.subject_id || "").toLowerCase();
  const sSubName = String(session.subject_name || session.subjectName || "").toLowerCase();
  let matched = allSubjects.find((sub) => String(sub.id).toLowerCase() === sSubId);
  if (!matched && (sSubId.includes("mock") || sSubName.includes("mock"))) {
    matched = allSubjects.find(
      (sub) => sub.id === "full_mock" || String(sub.name || "").toLowerCase().includes("full mock")
    );
  }
  if (!matched) {
    matched = allSubjects.find((sub) => {
      const subNameLower = String(sub.name || "").toLowerCase();
      const subShortLower = String(sub.short || "").toLowerCase();
      return (
        (subNameLower && sSubName === subNameLower) ||
        (subShortLower && sSubName === subShortLower) ||
        (subNameLower && sSubId === subNameLower) ||
        (subShortLower && sSubId === subShortLower)
      );
    });
  }
  return matched || null;
}

/* ── Unified Daily Focus / Study Time Aggregator (Single Source of Truth) ── */
function _readMultiTierKey(key) {
  const results = [];
  try {
    const smVal = StorageManager.getItem(key, null);
    if (smVal !== null && smVal !== undefined) results.push(smVal);
  } catch {}
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(key);
      if (raw !== null && raw !== undefined && raw !== "") {
        const parsed = safeParse(raw, null);
        if (parsed !== null && parsed !== undefined) results.push(parsed);
      }
    }
  } catch {}
  return results;
}

function _normTopicStr(str) {
  return String(str || "")
    .replace(/^Quiz:\s*/i, "")
    .replace(/^Full Mock:\s*/i, "")
    .trim()
    .toLowerCase();
}

function _sumQuestionTimes(qTimes) {
  if (!Array.isArray(qTimes) || qTimes.length === 0) return 0;
  let total = 0;
  for (let i = 0; i < qTimes.length; i++) {
    const v = Number(qTimes[i]);
    if (Number.isFinite(v) && v > 0) total += v;
  }
  return Math.round(total);
}

function _resolveRecordDateKey(rec) {
  if (!rec || typeof rec !== "object") return null;
  const candidates = [
    rec.dateKey,
    rec.date,
    rec.pausedAt,
    rec.completedAt,
    rec.completed_at,
    rec.started_at,
    rec.startedAt,
    rec.created_at,
    rec.createdAt,
    rec.savedAt,
    rec.updatedAt,
    rec.updated_at,
    rec.timestamp,
    rec.time,
  ];
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (c === null || c === undefined || c === "") continue;
    if (typeof c === "string" && /^\d{4}-\d{2}-\d{2}$/.test(c.trim())) {
      return c.trim();
    }
    const resolved = getLocalDateKey(c);
    if (resolved && /^\d{4}-\d{2}-\d{2}$/.test(resolved)) {
      return resolved;
    }
  }
  return null;
}

function _parseDurationField(val, assumeSecondsForNumbers = true) {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number" && Number.isFinite(val) && val > 0) {
    return assumeSecondsForNumbers ? Math.round(val) : Math.round(val > 500 ? val : val * 60);
  }
  if (typeof val === "string") {
    const s = val.trim().toLowerCase();
    if (!s) return 0;
    const num = parseFloat(s);
    if (!Number.isFinite(num) || num <= 0) return 0;
    if (s.includes("h") && !s.includes("m")) return Math.round(num * 3600);
    if (s.includes("m") && !s.includes("ms")) return Math.round(num * 60);
    if (s.includes("s")) return Math.round(num);
    return assumeSecondsForNumbers ? Math.round(num) : Math.round(num > 500 ? num : num * 60);
  }
  return 0;
}

function _extractDurationSeconds(rec, { isQuizOrMock = false, isPaused = false, targetDate = null } = {}) {
  if (!rec || typeof rec !== "object") return 0;

  // Strictly honor per-date split when present so multi-day paused/resumed quizzes
  // NEVER dump prior days' cumulative elapsedSeconds into today's focused time!
  if (targetDate && rec.loggedByDate && typeof rec.loggedByDate === "object") {
    if (Object.prototype.hasOwnProperty.call(rec.loggedByDate, targetDate)) {
      const byDateSec = Math.max(0, Math.round(Number(rec.loggedByDate[targetDate]) || 0));
      return byDateSec;
    }
  }

  // Completed quizzes written by MockFlow store `today_logged_seconds` (strictly that completion day's seconds).
  // Never let cumulative `duration_seconds` (which sums across yesterday + today) override `today_logged_seconds`.
  if (
    !isPaused &&
    targetDate &&
    rec.today_logged_seconds !== undefined &&
    rec.today_logged_seconds !== null &&
    Number.isFinite(Number(rec.today_logged_seconds))
  ) {
    const todaySec = Math.max(0, Math.round(Number(rec.today_logged_seconds)));
    if (todaySec > 0 || (rec.loggedByDate && Object.keys(rec.loggedByDate).length > 0)) {
      return todaySec;
    }
  }

  let best = 0;

  const secFields = [
    rec.duration_seconds,
    rec.durationSeconds,
    rec.timeTaken,
    rec.time_taken,
    rec.time_taken_seconds,
    rec.timeSpent,
    rec.time_spent,
    rec.elapsedSeconds,
    rec.elapsedSec,
    rec.timeElapsed,
    rec.duration_sec,
    rec.seconds,
  ];
  for (let i = 0; i < secFields.length; i++) {
    const v = _parseDurationField(secFields[i], true);
    if (v > best) best = v;
  }

  const minFields = [rec.duration_minutes, rec.durationMinutes, rec.minutes];
  for (let i = 0; i < minFields.length; i++) {
    const v = Number(minFields[i]);
    if (Number.isFinite(v) && v > 0) {
      best = Math.max(best, Math.round(v * 60));
    }
  }

  if (Number.isFinite(Number(rec.hours)) && Number(rec.hours) > 0) {
    best = Math.max(best, Math.round(Number(rec.hours) * 3600));
  }

  if (rec.duration !== undefined && rec.duration !== null && rec.duration !== "") {
    best = Math.max(best, _parseDurationField(rec.duration, isQuizOrMock || isPaused));
  }

  const qSum = _sumQuestionTimes(rec.questionTimes);
  if (qSum > best) best = qSum;

  // For paused quizzes that have totalTimeSec & totalTimeLeft (e.g. paused before elapsedSeconds was stamped)
  if (isPaused) {
    const totalCfg = Number(rec.settings?.totalTimeSec || rec.totalTimeSec || 0);
    if (totalCfg > 0 && typeof rec.totalTimeLeft === "number" && Number.isFinite(rec.totalTimeLeft)) {
      const spent = Math.max(0, Math.round(totalCfg - rec.totalTimeLeft)) + Math.max(0, Math.round(Number(rec.extraTimeSec) || 0));
      if (spent > best) best = spent;
    }
    const perQCfg = Number(rec.settings?.timePerQ || 0);
    if (best === 0 && perQCfg > 0 && typeof rec.timeLeft === "number" && Number.isFinite(rec.timeLeft)) {
      const answeredCount = Array.isArray(rec.answers) ? rec.answers.filter((a) => a !== null && a !== undefined).length : 0;
      const curSpent = Math.max(0, Math.round(perQCfg - rec.timeLeft));
      const approx = curSpent + (answeredCount > 0 && curSpent === 0 ? answeredCount * Math.min(20, perQCfg) : 0);
      if (approx > best) best = approx;
    }
  }

  // Fallback for legacy completed mocks that didn't store numeric duration
  if (best === 0 && isQuizOrMock && !isPaused) {
    const attemptedOrTotal = Number(rec.attempted || rec.total_questions || rec.total || 0);
    if (attemptedOrTotal > 0) {
      best = Math.max(60, attemptedOrTotal * 30);
    }
  }

  return Math.max(0, Math.round(best));
}

function _resolveCanonicalSubject(rec, defaultSubId = "quant") {
  const rawId = rec?.subject_id || rec?.subjectId || rec?.subject;
  const rawName = rec?.subject_name || rec?.subjectName;
  const sub =
    getSubjectById(rawId) ||
    (rawName ? getSubjectById(rawName) : null) ||
    (String(rawId || rawName || "").toLowerCase().includes("full mock")
      ? { id: "full_mock", name: "Full Mock" }
      : null);
  return {
    id: sub?.id || (rawId && rawId !== "unknown" ? String(rawId) : defaultSubId),
    name:
      sub?.name ||
      (rawName && rawName !== "unknown" && rawName !== "Subject" ? String(rawName) : null) ||
      (defaultSubId === "full_mock" ? "Full Mock" : "Subject"),
  };
}

function _extractActiveTimerRecord(activeTimerOption) {
  const todayKey = getLocalDateKey();
  if (activeTimerOption && typeof activeTimerOption === "object") {
    const sec = Math.max(0, Math.floor(Number(activeTimerOption.elapsedSeconds ?? activeTimerOption.elapsed) || 0));
    if (sec > 0) {
      const sub = _resolveCanonicalSubject(
        {
          subject_id: activeTimerOption.subjectId || activeTimerOption.subject_id || activeTimerOption.activeTask?.subject_id,
          subject_name: activeTimerOption.subjectName || activeTimerOption.subject_name || activeTimerOption.activeTask?.subject_name,
        },
        "quant"
      );
      return {
        primaryKey: `active_timer::${activeTimerOption.taskId || activeTimerOption.activeTask?.id || "live"}::${todayKey}`,
        aliasKeys: [],
        source: "live_timer",
        date: todayKey,
        duration_seconds: sec,
        subject_id: sub.id,
        subject_name: sub.name,
        topic: activeTimerOption.title || activeTimerOption.activeTask?.title || "Active Focus Session",
        task_title: activeTimerOption.title || activeTimerOption.activeTask?.title || "Active Focus Session",
        session_type: "study",
        quiz_status: null,
        id: `live-timer-${activeTimerOption.taskId || activeTimerOption.activeTask?.id || "current"}`,
        started_at: activeTimerOption.startedAt || new Date().toISOString(),
        isLiveTimer: true,
      };
    }
    return null;
  }

  // Fallback: inspect persisted active focus timer state so Stats.jsx also reflects a live timer
  try {
    const candidates = [
      ..._readMultiTierKey("ssc_active_timer"),
      ..._readMultiTierKey("ssc_focus_timer_state"),
    ];
    for (const st of candidates) {
      if (!st || typeof st !== "object" || !st.activeTask) continue;
      let sec = Number(st.elapsed) || 0;
      if (!st.paused && st.startedAt) {
        const baseElapsed = Number(st.accumulatedSec ?? st.elapsed ?? 0) || 0;
        const lastStart = Number(st.lastResumeAt || st.startedAt);
        if (Number.isFinite(lastStart) && lastStart > 0) {
          const wallDelta = Math.max(0, Math.floor((Date.now() - lastStart) / 1000));
          sec = Math.max(sec, baseElapsed + wallDelta);
        }
      }
      sec = Math.max(0, Math.floor(sec));
      if (sec > 0) {
        const sub = _resolveCanonicalSubject(st.activeTask, "quant");
        return {
          primaryKey: `active_timer::${st.activeTask?.id || "live"}::${todayKey}`,
          aliasKeys: [],
          source: "live_timer",
          date: todayKey,
          duration_seconds: sec,
          subject_id: sub.id,
          subject_name: sub.name,
          topic: st.activeTask?.title || "Active Focus Session",
          task_title: st.activeTask?.title || "Active Focus Session",
          session_type: "study",
          quiz_status: null,
          id: `live-timer-${st.activeTask?.id || "current"}`,
          started_at: new Date().toISOString(),
          isLiveTimer: true,
        };
      }
    }
  } catch {}
  return null;
}

/**
 * Collects and strictly deduplicates ALL study records across:
 *   1. Manual Focus Timer & logged study sessions (ssc_sessions, ssc_focus_sessions, day_logs)
 *   2. Completed Topic Quizzes & Full Mocks (ssc_mocks, ssc_quiz_results, ssc_mock_attempts, mockLogs, ssc_full_mock_v2, ssc_full_length_mocks, ssc_deleted_items_v1)
 *   3. Paused Quizzes & Paused Mocks (ssc_paused_quizzes_v2, ssc_all_paused_quizzes, ssc_paused_quizzes, ssc_paused_quizzes_by_subject, activeQuizSession, quiz_progress, paused_quiz_*, apex_active_quiz_*)
 *   4. Active Running Focus Timer (if active today)
 *
 * Anti-double-counting guarantee: records sharing any sessionId / quizSessionId / attemptId
 * collapse into ONE slot with Math.max(secondsA, secondsB) — NEVER summed twice.
 */
let _unifiedStudyRev = 0;
let _unifiedBaseCacheRev = -1;
let _unifiedBaseCacheSlots = null;
let _unifiedRevHooked = false;

function _ensureUnifiedCacheHooks() {
  if (_unifiedRevHooked || typeof window === "undefined") return;
  _unifiedRevHooked = true;
  const bump = () => {
    _unifiedStudyRev++;
    _unifiedBaseCacheSlots = null;
  };
  window.addEventListener("ssc-storage", bump);
  window.addEventListener("storage", bump);
  window.addEventListener("apex-study-time-updated", bump);
  window.addEventListener("quiz-paused", bump);
  window.addEventListener("quiz-completed", bump);
  window.addEventListener("focus-session-saved", bump);
  window.addEventListener("cloud-sync-complete", bump);
  window.addEventListener("apex-storage-hydrated", bump);
  window.addEventListener("apex-surge-restore-completed", bump);
}

function _buildUnifiedBaseStudyRecords(explicitSessions = null) {
  // Slot store + lookup index so any primaryKey or aliasKey resolves to the exact same slot
  const slots = [];
  const keyToSlot = new Map();

  // Per-qsid and per-(subject,topic) daily session maps built from SOURCE 1 (ssc_sessions)
  // so multi-day completed/paused quizzes NEVER double-count yesterday's paused time into today!
  const sessionSecByQsidAndDate = new Map();
  const sessionSecByQuizTopicAndDate = new Map();

  const recordSessionDaySec = (qsid, subId, topicStr, dKey, dur) => {
    if (!dKey || !(dur > 0)) return;
    if (qsid) {
      let byDate = sessionSecByQsidAndDate.get(qsid);
      if (!byDate) {
        byDate = new Map();
        sessionSecByQsidAndDate.set(qsid, byDate);
      }
      byDate.set(dKey, Math.max(byDate.get(dKey) || 0, dur));
    }
    const normT = _normTopicStr(topicStr);
    if (subId && normT) {
      const stKey = `${subId}::${normT}`;
      let byDate = sessionSecByQuizTopicAndDate.get(stKey);
      if (!byDate) {
        byDate = new Map();
        sessionSecByQuizTopicAndDate.set(stKey, byDate);
      }
      byDate.set(dKey, Math.max(byDate.get(dKey) || 0, dur));
    }
  };

  const getPriorDaysSecForQsid = (qsid, beforeDateKey) => {
    if (!qsid || !beforeDateKey) return 0;
    const byDate = sessionSecByQsidAndDate.get(qsid);
    if (!byDate) return 0;
    let sum = 0;
    for (const [d, s] of byDate.entries()) {
      if (d < beforeDateKey) sum += s;
    }
    return sum;
  };

  const registerRecord = (rec) => {
    if (!rec || !rec.date || !(rec.duration_seconds > 0)) return;

    const allKeys = [rec.primaryKey, ...(Array.isArray(rec.aliasKeys) ? rec.aliasKeys : [])].filter(Boolean);
    let existing = null;
    for (let i = 0; i < allKeys.length; i++) {
      const hit = keyToSlot.get(allKeys[i]);
      if (hit) {
        existing = hit;
        break;
      }
    }

    if (existing) {
      // If existing slot came from SOURCE 1 (per-day quiz_run session) and incoming record is a
      // multi-day cumulative fallback, prefer the exact per-day duration instead of inflating with cumulative total.
      if (rec.preferExistingSessionDuration && existing.source === "session") {
        // Keep exact per-day session duration
      } else if (rec.exactDayDuration) {
        existing.duration_seconds = Math.max(0, Math.round(Number(rec.duration_seconds) || 0));
      } else {
        existing.duration_seconds = Math.max(Number(existing.duration_seconds) || 0, Number(rec.duration_seconds) || 0);
      }
      if (rec.quiz_status === "completed") existing.quiz_status = "completed";
      if (!existing.quiz_session_id && rec.quiz_session_id) existing.quiz_session_id = rec.quiz_session_id;
      if ((!existing.topic || existing.topic === "General") && rec.topic) existing.topic = rec.topic;
      if (rec.source === "completed_mock") existing._linkedMock = true;
      for (let i = 0; i < allKeys.length; i++) {
        keyToSlot.set(allKeys[i], existing);
      }
      return;
    }

    // Legacy reconciliation: if an unlinked completed_mock (no quiz_session_id) matches an
    // existing unlinked quiz session on the same (date, subject_id, normalizedTopic), merge them
    if (rec.source === "completed_mock" && !rec.quiz_session_id) {
      const normT = _normTopicStr(rec.topic);
      if (normT) {
        const legacyPartner = slots.find(
          (sl) =>
            sl.date === rec.date &&
            sl.session_type === "quiz" &&
            sl.subject_id === rec.subject_id &&
            !sl._linkedMock &&
            _normTopicStr(sl.topic) === normT
        );
        if (legacyPartner) {
          if (!rec.preferExistingSessionDuration) {
            legacyPartner.duration_seconds = rec.exactDayDuration
              ? Math.max(0, Math.round(Number(rec.duration_seconds) || 0))
              : Math.max(Number(legacyPartner.duration_seconds) || 0, Number(rec.duration_seconds) || 0);
          }
          legacyPartner.quiz_status = "completed";
          legacyPartner._linkedMock = true;
          for (let i = 0; i < allKeys.length; i++) {
            keyToSlot.set(allKeys[i], legacyPartner);
          }
          return;
        }
      }
    }

    const slot = {
      id: rec.id || rec.primaryKey,
      date: rec.date,
      duration_seconds: Math.max(0, Math.round(Number(rec.duration_seconds) || 0)),
      subject_id: rec.subject_id || "quant",
      subject_name: rec.subject_name || "Subject",
      topic: rec.topic || rec.task_title || "General",
      task_title: rec.task_title || rec.topic || "General",
      session_type: rec.session_type || "study",
      quiz_status: rec.quiz_status || null,
      quiz_session_id: rec.quiz_session_id || null,
      started_at: rec.started_at || new Date().toISOString(),
      source: rec.source || "session",
      _linkedMock: rec.source === "completed_mock",
      isLiveTimer: Boolean(rec.isLiveTimer),
    };
    slots.push(slot);
    for (let i = 0; i < allKeys.length; i++) {
      keyToSlot.set(allKeys[i], slot);
    }
  };

  // ── SOURCE 1: Manual Focus Timer & Logged Study Sessions ──
  const ingestSessionItem = (s) => {
    if (!s || typeof s !== "object") return;
    if (s.session_type === "break" || s.type === "break") return;
    if (s.id && isQuizDiscarded(s.id)) return;
    const dKey = _resolveRecordDateKey(s);
    if (!dKey) return;
    const dur = _extractDurationSeconds(s, { isQuizOrMock: s.session_type === "quiz", targetDate: dKey });
    if (dur <= 0) return;

    const sub = _resolveCanonicalSubject(s, "quant");
    const sIdStr = String(s.id || "");
    const quizRunMatch = sIdStr.match(/^quiz_run_(.+)_(\d{4}-\d{2}-\d{2})$/);
    const mockSessMatch = sIdStr.match(/^(?:trash-)?mock-sess-(.+)$/);
    const qsid = s.quizSessionId || s.quiz_session_id || (quizRunMatch ? quizRunMatch[1] : null);
    const topicLabel = s.topic || s.task_title || s.title || "General";

    if (s.session_type === "quiz" || qsid) {
      recordSessionDaySec(qsid, sub.id, topicLabel, dKey, dur);
    }

    let primaryKey;
    const aliasKeys = [];
    if (qsid) {
      primaryKey = `qsid:${qsid}::${dKey}`;
      if (sIdStr) aliasKeys.push(`sess:${sIdStr}`);
    } else if (mockSessMatch) {
      primaryKey = `mock:${mockSessMatch[1]}`;
      aliasKeys.push(`sess:${sIdStr}`);
    } else if (sIdStr) {
      primaryKey = `sess:${sIdStr}`;
    } else {
      primaryKey = `anon:${dKey}:${sub.id}:${_normTopicStr(s.topic || s.task_title)}:${s.started_at || dur}`;
    }

    registerRecord({
      primaryKey,
      aliasKeys,
      source: "session",
      id: sIdStr || primaryKey,
      date: dKey,
      duration_seconds: dur,
      subject_id: sub.id,
      subject_name: sub.name,
      topic: topicLabel,
      task_title: s.task_title || s.title || s.topic || "General",
      session_type: s.session_type || s.type || "study",
      quiz_status: s.quiz_status || null,
      quiz_session_id: qsid || null,
      started_at: s.started_at || s.timestamp || s.created_at || new Date().toISOString(),
    });
  };

  try {
    const baseSessions = Array.isArray(explicitSessions)
      ? explicitSessions
      : typeof _studySessionsProvider === "function"
      ? _studySessionsProvider({ includeStatsArchived: true })
      : [];
    if (Array.isArray(baseSessions)) {
      for (let i = 0; i < baseSessions.length; i++) ingestSessionItem(baseSessions[i]);
    }
  } catch {}

  for (const key of ["ssc_sessions", "ssc_focus_sessions", "day_logs"]) {
    const copies = _readMultiTierKey(key);
    for (const val of copies) {
      if (Array.isArray(val)) {
        for (let i = 0; i < val.length; i++) ingestSessionItem(val[i]);
      } else if (val && typeof val === "object") {
        for (const [k, entry] of Object.entries(val)) {
          if (Array.isArray(entry)) {
            for (const item of entry) {
              if (item && typeof item === "object") {
                ingestSessionItem({ date: /^\d{4}-\d{2}-\d{2}$/.test(k) ? k : item.date, ...item });
              }
            }
          } else if (entry && typeof entry === "object") {
            ingestSessionItem({ date: /^\d{4}-\d{2}-\d{2}$/.test(k) ? k : entry.date, ...entry });
          }
        }
      }
    }
  }

  // ── SOURCE 2: Completed Topic Quizzes & Full Mocks ──
  const ingestCompletedMock = (m, { isFullMock = false, fromTrash = false } = {}) => {
    if (!m || typeof m !== "object") return;
    if (m.status === "discarded" || m.deleted === true) return;
    if (!fromTrash && m.id && isQuizDiscarded(m.id)) return;

    const dKey = _resolveRecordDateKey(m);
    if (!dKey) return;

    const sub = isFullMock
      ? { id: "full_mock", name: "Full Mock" }
      : _resolveCanonicalSubject(m, "quant");
    const qsid = m.quizSessionId || m.quiz_session_id || m.sessionId || null;
    const mid = m.attemptId || m.id || null;
    const topicLabel = m.topic || m.name || m.title || (isFullMock ? "Full Mock" : "Quiz");

    // If the completed mock carries an explicit per-date map (`loggedByDate`), credit each prior date to its own day
    const hasLoggedByDate = m.loggedByDate && typeof m.loggedByDate === "object" && Object.keys(m.loggedByDate).length > 0;
    if (hasLoggedByDate) {
      for (const [entryDateRaw, secVal] of Object.entries(m.loggedByDate)) {
        const entryDate = getLocalDateKey(entryDateRaw);
        const sec = Math.max(0, Math.round(Number(secVal) || 0));
        if (entryDate && entryDate !== dKey && sec > 0) {
          const priorKey = qsid ? `qsid:${qsid}::${entryDate}` : `mock:${mid || topicLabel}::${entryDate}`;
          registerRecord({
            primaryKey: priorKey,
            aliasKeys: [],
            source: "completed_mock",
            id: qsid ? `quiz_run_${qsid}_${entryDate}` : priorKey,
            date: entryDate,
            duration_seconds: sec,
            subject_id: sub.id,
            subject_name: sub.name,
            topic: topicLabel,
            task_title: isFullMock ? `Full Mock: ${topicLabel}` : `Quiz: ${topicLabel}`,
            session_type: "quiz",
            quiz_status: "paused",
            quiz_session_id: qsid,
            started_at: m.started_at || m.created_at || new Date().toISOString(),
            exactDayDuration: true,
          });
        }
      }
    }

    // Compute exact duration strictly for completion day `dKey` (NEVER include prior days' paused time!)
    const priorDaysSecById = getPriorDaysSecForQsid(qsid, dKey);
    const sameDaySessionSec = qsid ? (sessionSecByQsidAndDate.get(qsid)?.get(dKey) || 0) : 0;

    let dur = _extractDurationSeconds(m, { isQuizOrMock: true, isPaused: false, targetDate: dKey });
    let exactDayDuration = Boolean(hasLoggedByDate && Object.prototype.hasOwnProperty.call(m.loggedByDate, dKey));
    let preferExistingSessionDuration = false;

    const hasExplicitTodayLogged =
      m.today_logged_seconds !== undefined &&
      m.today_logged_seconds !== null &&
      Number.isFinite(Number(m.today_logged_seconds));

    if (exactDayDuration) {
      // Exact value already extracted from m.loggedByDate[dKey]
    } else if (hasExplicitTodayLogged) {
      dur = Math.max(0, Math.round(Number(m.today_logged_seconds)));
      exactDayDuration = true;
    } else if (priorDaysSecById > 0) {
      // Historical multi-day completed mock without loggedByDate/today_logged_seconds:
      // subtract prior days' already-logged session time so yesterday's paused time is NEVER added to today!
      if (sameDaySessionSec > 0) {
        dur = sameDaySessionSec;
        preferExistingSessionDuration = true;
      } else {
        dur = Math.max(0, dur - priorDaysSecById);
      }
      exactDayDuration = true;
    } else if (!qsid && !isFullMock) {
      // Legacy unlinked completed mock: check if there is an earlier-day paused quiz session for the exact same (subject, topic)
      const stKey = `${sub.id}::${_normTopicStr(topicLabel)}`;
      const byDate = sessionSecByQuizTopicAndDate.get(stKey);
      if (byDate) {
        let priorTopicSec = 0;
        const todayTopicSec = byDate.get(dKey) || 0;
        for (const [d, s] of byDate.entries()) {
          if (d < dKey) priorTopicSec += s;
        }
        if (priorTopicSec > 0 && todayTopicSec > 0 && dur >= priorTopicSec + todayTopicSec - 5) {
          dur = todayTopicSec;
          preferExistingSessionDuration = true;
          exactDayDuration = true;
        }
      }
    }

    if (dur <= 0) return;

    let primaryKey;
    const aliasKeys = [];
    if (qsid) {
      primaryKey = `qsid:${qsid}::${dKey}`;
      if (mid) aliasKeys.push(`mock:${mid}`);
    } else if (mid) {
      primaryKey = `mock:${mid}`;
    } else {
      primaryKey = `mock_anon:${dKey}:${sub.id}:${_normTopicStr(topicLabel)}:${m.completedAt || m.created_at || dur}`;
    }

    registerRecord({
      primaryKey,
      aliasKeys,
      source: "completed_mock",
      id: mid ? `mock-sess-${mid}` : primaryKey,
      date: dKey,
      duration_seconds: dur,
      subject_id: sub.id,
      subject_name: sub.name,
      topic: topicLabel,
      task_title: isFullMock ? `Full Mock: ${topicLabel}` : `Quiz: ${topicLabel}`,
      session_type: "quiz",
      quiz_status: "completed",
      quiz_session_id: qsid,
      started_at: m.completedAt || m.created_at || m.started_at || new Date().toISOString(),
      exactDayDuration,
      preferExistingSessionDuration,
    });
  };

  for (const key of ["ssc_mocks", "ssc_quiz_results", "ssc_mock_attempts", "mockLogs"]) {
    const copies = _readMultiTierKey(key);
    for (const val of copies) {
      if (Array.isArray(val)) {
        for (let i = 0; i < val.length; i++) ingestCompletedMock(val[i], { isFullMock: false });
      }
    }
  }

  for (const key of ["ssc_full_mock_v2", "ssc_full_length_mocks"]) {
    const copies = _readMultiTierKey(key);
    for (const val of copies) {
      if (Array.isArray(val)) {
        for (let i = 0; i < val.length; i++) {
          const fm = val[i];
          if (!fm || typeof fm !== "object") continue;
          const hasDur =
            _extractDurationSeconds(fm, { isQuizOrMock: false, isPaused: false }) > 0 ||
            Number(fm.duration_seconds || fm.durationSeconds || fm.timeTaken || fm.timeSpent || 0) > 0;
          if (hasDur) {
            ingestCompletedMock(fm, { isFullMock: true });
          }
        }
      }
    }
  }

  // Preserved trash topic_mock records (same as Statistics)
  for (const trashList of _readMultiTierKey("ssc_deleted_items_v1")) {
    if (!Array.isArray(trashList)) continue;
    for (let i = 0; i < trashList.length; i++) {
      const tItem = trashList[i];
      if (tItem && tItem.type === "topic_mock" && tItem.data) {
        ingestCompletedMock(
          {
            ...tItem.data,
            id: tItem.data.id || tItem.id,
            topic: tItem.data.topic || tItem.topic,
            subject_id: tItem.data.subject_id || tItem.data.subjectId || tItem.subject_id,
          },
          { isFullMock: false, fromTrash: true }
        );
      }
    }
  }

  // ── SOURCE 3: Paused Quizzes & Paused Mocks ──
  const ingestPausedQuiz = (p) => {
    if (!p || typeof p !== "object") return;
    if (p.deleted === true || p.status === "discarded" || p.discardedAt) return;
    const qsid = p.quizSessionId || p.quiz_session_id || p.sessionId || p.id || p.quizId || null;
    if (qsid && isQuizDiscarded(qsid)) return;

    const sub = _resolveCanonicalSubject(p, "quant");
    const topicLabel = p.topic || p.topicName || p.quizName || p.title || "Paused Quiz";

    // Credit explicit per-date loggedByDate entries strictly to their own respective days
    let hasAnyLoggedByDate = false;
    let sumLoggedByDate = 0;
    if (p.loggedByDate && typeof p.loggedByDate === "object") {
      for (const [dKeyRaw, secVal] of Object.entries(p.loggedByDate)) {
        const dKey = getLocalDateKey(dKeyRaw);
        const sec = Math.max(0, Math.round(Number(secVal) || 0));
        if (dKey && sec > 0) {
          hasAnyLoggedByDate = true;
          sumLoggedByDate += sec;
          const primaryKey = qsid
            ? `qsid:${qsid}::${dKey}`
            : `paused:${sub.id}:${_normTopicStr(topicLabel)}::${dKey}`;
          registerRecord({
            primaryKey,
            aliasKeys: [],
            source: "paused_quiz",
            id: qsid ? `quiz_run_${qsid}_${dKey}` : primaryKey,
            date: dKey,
            duration_seconds: sec,
            subject_id: sub.id,
            subject_name: sub.name,
            topic: topicLabel,
            task_title: `Quiz: ${topicLabel}`,
            session_type: "quiz",
            quiz_status: "paused",
            quiz_session_id: qsid,
            started_at: p.startedAt || p.savedAt || new Date().toISOString(),
            exactDayDuration: true,
          });
        }
      }
    }

    // Only credit the paused quiz's own `pDate` if NOT already covered by `loggedByDate`
    // (and NEVER overwrite `pDate` with the cumulative multi-day `elapsedSeconds`!)
    const pDate = _resolveRecordDateKey(p);
    if (pDate) {
      if (hasAnyLoggedByDate) {
        // Compute cumulative total without targetDate so we can check if there's any tiny unlogged remainder
        const cumulativeTotal = _extractDurationSeconds(p, { isQuizOrMock: true, isPaused: true, targetDate: null });
        const unattributed = Math.max(0, cumulativeTotal - sumLoggedByDate);
        if (unattributed > 0) {
          const pDateAlready = Math.max(0, Math.round(Number(p.loggedByDate?.[pDate]) || 0));
          const primaryKey = qsid
            ? `qsid:${qsid}::${pDate}`
            : `paused:${sub.id}:${_normTopicStr(topicLabel)}::${pDate}`;
          registerRecord({
            primaryKey,
            aliasKeys: [],
            source: "paused_quiz",
            id: qsid ? `quiz_run_${qsid}_${pDate}` : primaryKey,
            date: pDate,
            duration_seconds: pDateAlready + unattributed,
            subject_id: sub.id,
            subject_name: sub.name,
            topic: topicLabel,
            task_title: `Quiz: ${topicLabel}`,
            session_type: "quiz",
            quiz_status: "paused",
            quiz_session_id: qsid,
            started_at: p.startedAt || p.savedAt || new Date().toISOString(),
            exactDayDuration: true,
          });
        }
      } else {
        let pDur = _extractDurationSeconds(p, { isQuizOrMock: true, isPaused: true, targetDate: pDate });
        const priorDaysSec = getPriorDaysSecForQsid(qsid, pDate);
        const sameDaySessionSec = qsid ? (sessionSecByQsidAndDate.get(qsid)?.get(pDate) || 0) : 0;
        let preferExistingSessionDuration = false;
        if (priorDaysSec > 0) {
          if (sameDaySessionSec > 0) {
            pDur = sameDaySessionSec;
            preferExistingSessionDuration = true;
          } else {
            pDur = Math.max(0, pDur - priorDaysSec);
          }
        }
        if (pDur > 0) {
          const primaryKey = qsid
            ? `qsid:${qsid}::${pDate}`
            : `paused:${sub.id}:${_normTopicStr(topicLabel)}::${pDate}`;
          registerRecord({
            primaryKey,
            aliasKeys: [],
            source: "paused_quiz",
            id: qsid ? `quiz_run_${qsid}_${pDate}` : primaryKey,
            date: pDate,
            duration_seconds: pDur,
            subject_id: sub.id,
            subject_name: sub.name,
            topic: topicLabel,
            task_title: `Quiz: ${topicLabel}`,
            session_type: "quiz",
            quiz_status: "paused",
            quiz_session_id: qsid,
            started_at: p.startedAt || p.savedAt || new Date().toISOString(),
            preferExistingSessionDuration,
          });
        }
      }
    }
  };

  for (const key of ["ssc_paused_quizzes_v2", "ssc_paused_quizzes_by_subject", "ssc_paused_quizzes"]) {
    const copies = _readMultiTierKey(key);
    for (const val of copies) {
      if (Array.isArray(val)) {
        for (let i = 0; i < val.length; i++) ingestPausedQuiz(val[i]);
      } else if (val && typeof val === "object") {
        for (const item of Object.values(val)) ingestPausedQuiz(item);
      }
    }
  }

  for (const val of _readMultiTierKey("ssc_all_paused_quizzes")) {
    if (Array.isArray(val)) {
      for (let i = 0; i < val.length; i++) ingestPausedQuiz(val[i]);
    }
  }

  for (const key of ["activeQuizSession", "ssc_active_mock", "ssc_quiz_session", "quiz_progress"]) {
    for (const val of _readMultiTierKey(key)) {
      if (val && typeof val === "object" && !Array.isArray(val)) {
        ingestPausedQuiz(val);
      }
    }
  }

  // Also scan any paused_quiz_* or apex_active_quiz_* keys in localStorage
  try {
    if (typeof localStorage !== "undefined") {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (k.startsWith("paused_quiz_") || k.startsWith("apex_active_quiz_")) {
          const parsed = safeParse(localStorage.getItem(k), null);
          if (parsed && typeof parsed === "object") ingestPausedQuiz(parsed);
        }
      }
    }
  } catch {}

  return slots;
}

export function getUnifiedStudyRecords(options = {}) {
  _ensureUnifiedCacheHooks();
  const targetDate = options?.targetDate ? getLocalDateKey(options.targetDate) : null;
  const hasExplicitSessions = Array.isArray(options?.sessions);

  let baseSlots;
  if (hasExplicitSessions) {
    baseSlots = _buildUnifiedBaseStudyRecords(options.sessions);
  } else {
    if (!_unifiedBaseCacheSlots || _unifiedBaseCacheRev !== _unifiedStudyRev) {
      _unifiedBaseCacheSlots = _buildUnifiedBaseStudyRecords(null);
      _unifiedBaseCacheRev = _unifiedStudyRev;
    }
    baseSlots = _unifiedBaseCacheSlots;
  }

  const filtered = targetDate
    ? baseSlots.filter((s) => s && s.date === targetDate)
    : baseSlots.slice();

  // ── SOURCE 4: Currently Running Focus Timer (if active today) ──
  const liveRec = _extractActiveTimerRecord(options?.activeTimer);
  if (liveRec && (!targetDate || liveRec.date === targetDate)) {
    filtered.push({
      id: liveRec.id || liveRec.primaryKey,
      date: liveRec.date,
      duration_seconds: Math.max(0, Math.round(Number(liveRec.duration_seconds) || 0)),
      subject_id: liveRec.subject_id || "quant",
      subject_name: liveRec.subject_name || "Subject",
      topic: liveRec.topic || liveRec.task_title || "Active Focus Session",
      task_title: liveRec.task_title || liveRec.topic || "Active Focus Session",
      session_type: liveRec.session_type || "study",
      quiz_status: null,
      quiz_session_id: null,
      started_at: liveRec.started_at || new Date().toISOString(),
      source: "live_timer",
      _linkedMock: false,
      isLiveTimer: true,
    });
  }

  return filtered;
}

/** Map of local YYYY-MM-DD -> total deduplicated study seconds across Focus Timer + Completed Quizzes/Mocks + Paused Quizzes + Running Timer. */
export function getStudySecondsByDate(sessionsOrOptions = null) {
  const opts = Array.isArray(sessionsOrOptions)
    ? { sessions: sessionsOrOptions }
    : (sessionsOrOptions && typeof sessionsOrOptions === "object" ? sessionsOrOptions : {});
  const records = getUnifiedStudyRecords(opts);
  const map = new Map();
  for (let i = 0; i < records.length; i++) {
    const s = records[i];
    if (!s || !s.date) continue;
    map.set(s.date, (map.get(s.date) || 0) + (Number(s.duration_seconds) || 0));
  }
  return map;
}

/**
 * Single Canonical Daily Study Time Aggregator used identically by BOTH Dashboard.jsx and Stats.jsx.
 * Guarantees Dashboard FOCUS === Stats Today Total (Focus Timer + Completed Quizzes/Mocks + Paused Quizzes + Running Timer, deduplicated by sessionId).
 */
export function getUnifiedDayFocusSummary(dateKey = getLocalDateKey(), options = {}) {
  const targetDate = getLocalDateKey(dateKey || new Date());
  const rawDaySessions = getUnifiedStudyRecords({
    targetDate,
    sessions: Array.isArray(options?.sessions) ? options.sessions : undefined,
    activeTimer: options?.activeTimer,
  });
  const uniqueDaySessions = Array.isArray(rawDaySessions) ? rawDaySessions : [];

  const rawSubjects = Array.isArray(options?.subjects)
    ? options.subjects
    : getStatsSubjects(uniqueDaySessions);
  const allSubjects = Array.isArray(rawSubjects) ? rawSubjects : [];

  const times = {};
  let unmatchedSeconds = 0;
  for (let i = 0; i < uniqueDaySessions.length; i++) {
    const s = uniqueDaySessions[i];
    if (!s) continue;
    const dur = Number(s?.duration_seconds) || 0;
    const matched = matchSessionSubject(s, allSubjects);
    if (matched?.id) {
      times[matched.id] = (times[matched.id] || 0) + dur;
    } else {
      unmatchedSeconds += dur;
    }
  }

  const isCoreSubject = (s) =>
    !s.custom ||
    s.id === "full_mock" ||
    String(s.fullName || s.name || "").toLowerCase().includes("full mock");

  const bySubject = allSubjects
    .map((sub) => {
      const sec = times[sub.id] || 0;
      const minutes = Number((sec / 60).toFixed(2));
      const hours = Number((sec / 3600).toFixed(3));
      return {
        id: sub.id,
        name: sub.short || sub.name || "Subject",
        fullName: sub.name || sub.short || "Subject",
        color: sub.color || "violet",
        seconds: sec,
        minutes,
        hours,
        custom: sub.custom,
      };
    })
    .filter((s) => isCoreSubject(s) || s.seconds > 0)
    .sort((a, b) => b.seconds - a.seconds);

  const totalSeconds =
    bySubject.reduce((acc, s) => acc + (Number(s.seconds) || 0), 0) + unmatchedSeconds;
  const totalMinutes = totalSeconds > 0 ? Math.max(1, Math.round(totalSeconds / 60)) : 0;

  return {
    dateKey: targetDate,
    totalSeconds,
    totalMinutes,
    formattedTotal: formatStudyDuration(totalSeconds),
    sessionCount: uniqueDaySessions.length,
    sessions: uniqueDaySessions,
    subjectSeconds: times,
    bySubject,
  };
}

/** Backward-compatible alias pointing directly to getUnifiedDayFocusSummary. */
export function getDayStudySummary(dateKey = getLocalDateKey(), options = {}) {
  return getUnifiedDayFocusSummary(dateKey, options);
}

export function to12h(time24) {
  if (!time24) return "";
  const parts = time24.split(":");
  if (parts.length < 2) return time24;
  const h = parseInt(parts[0], 10);
  const m = parts[1];
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${m} ${period}`;
}

/* ── Weak Area Analysis ── */
export function analyzeWeakAreas(mocks) {
  const groups = {};
  for (const m of mocks) {
    const topic = m.topic || "General";
    const key = `${m.subject_id}||${topic}`;
    if (!groups[key]) groups[key] = { subject_id: m.subject_id, subject_name: m.subject_name, color: getSubjectById(m.subject_id)?.color || "violet", topic, accuracies: [], count: 0, latest: m.date };
    groups[key].accuracies.push(m.accuracy);
    groups[key].count++;
    if (m.date > groups[key].latest) groups[key].latest = m.date;
  }
  const results = Object.values(groups).map((g) => ({
    ...g,
    avgAccuracy: Math.round(g.accuracies.reduce((a, b) => a + b, 0) / g.accuracies.length),
  }));
  return results.sort((a, b) => a.avgAccuracy - b.avgAccuracy);
}

export function getWeakAreaBanners(mocks) {
  return analyzeWeakAreas(mocks).filter((w) => w.avgAccuracy < 70);
}

/** Clean and format explanations for Maths and Reasoning:
 *  - Supports authentic KaTeX mathematical typography (fractions, exponents, roots, operators).
 *  - Enforces proper whitespace padding between numbers, words, and units (e.g., 15 m/s, 10 sec, 54 km/h, 150 m).
 *  - Organizes solution into vertical, clean bullet points with line break / paragraph spacing between them. */
export function sanitizeExplanation(text, maxLines = 8) {
  if (!text) return "";
  let s = String(text);

  // 1. Strip Model, Topic, Type, Section, and Shift category headers / tags
  s = s.replace(/(?:^|\n)\s*[•\-–—*]?\s*(?:Model\s*\d+|Topic\s*\d+|Type\s*\d+|Pattern\s*\d+|Section\s*\d+|Sub-?Topic|Shift\s*\d+)\s*:[^\n]*/gi, "");
  s = s.replace(/;\s*(?:Model\s*\d+|Topic\s*\d+|Type\s*\d+|Pattern\s*\d+|Section\s*\d+|Sub-?Topic|Shift\s*\d+)\s*:[^;\n]*/gi, "");
  s = s.replace(/\bModel\s*\d+\s*:\s*[A-Za-z0-9\s&,–\-\/]+(?=(?:[•\n]|$))/gi, "");

  // 2. Strip boilerplate sentences & generic filler text
  s = s.replace(/^(?:the\s+)?answer\s+marked\s+(?:\(?(?:option\s*)?[A-D0-9]+\)?|\([A-D0-9]+\))\s+is\s+indicated\s+as\s+correct\.?$/gim, "");
  s = s.replace(/is\s+indicated\s+as\s+correct\.?$/gim, "");
  s = s.replace(/^(?:the\s+)?(?:correct\s+)?answer\s+is\s+(?:option\s*)?[A-D0-9]+[.)]?$/gim, "");
  s = s.replace(/^option\s+[A-D0-9]+\s+is\s+(?:the\s+)?correct(?:\s+answer)?\.?$/gim, "");
  s = s.replace(/^the\s+marked\s+option\s+.*?is\s+correct\.?$/gim, "");
  s = s.replace(/Reading the premises objectively without assuming extraneous facts\.?/gi, "");
  s = s.replace(/Representing the given statements through standard Venn diagrams \/ categorical logic rules\.?/gi, "");
  s = s.replace(/Evaluating the course of action \/ inference demonstrates that Option .*? is valid and logically sound\.?/gi, "");
  s = s.replace(/Examining each conclusion shows that Option .*? logically and definitely follows\.?/gi, "");
  s = s.replace(/Logical Evaluation:?/gi, "");
  s = s.replace(/Syllogism Deduction:?/gi, "");

  // 3. Remove heavy markdown headers & labels (while preserving **Formula:** and **Short Trick:**)
  s = s.replace(/\*\*(?:Step-by-Step(?:\s+(?:Breakdown|Calculation|Solution))?|Steps?|Derivation|Breakdown|Solution(?:\s+Breakdown)?)[^\*]*\*\*/gi, "");
  s = s.replace(/\*\*(?:Explanation|Summary|Takeaway)[^\*]*\*\*/gi, "");
  s = s.replace(/\*\*(?:Model\s*\d+|Topic\s*\d+|Type\s*\d+)[^\*]*\*\*/gi, "");

  // Convert or remove bare text headers / labels
  s = s.replace(/^(?:Step-by-Step(?:\s+(?:Breakdown|Calculation|Solution))?|Steps?|Derivation|Breakdown|Solution)\s*:\s*/gim, "");
  s = s.replace(/^(?:Explanation|Note)\s*:\s*/gim, "");
  s = s.replace(/^(?:Model\s*\d+|Topic\s*\d+|Type\s*\d+|Pattern\s*\d+|Section\s*\d+|Sub-?Topic)\s*:\s*[^\n]*/gim, "");

  // Merge standalone section labels followed by a newline so they never produce empty step lines
  s = s.replace(/(^|\n)[ \t]*(?:(\d+)\.\s*)?\*\*(Formula|Short\s+Trick|Concept(?:\s*\/\s*Formula)?|Shortcut(?:\s+Trick)?|Calculation|Given|Substitute|Final\s+Answer)\s*:?\*\*[ \t]*:?\s*\n+[ \t]*/gi, (_, lead, num, label) => {
    const prefix = num ? `${num}. ` : "";
    return `${lead}${prefix}**${label.trim()}:** `;
  });
  s = s.replace(/(^|\n)[ \t]*(?:(\d+)\.\s*)?(Concept\s*\/\s*Formula|Short\s+Trick|Shortcut\s+Trick|Final\s+Answer|Formula)\s*:\s*\n+[ \t]*/gi, (_, lead, num, label) => {
    const prefix = num ? `${num}. ` : "";
    const normLabel = /concept\s*\/\s*formula/i.test(label) ? "Formula" : label.trim();
    return `${lead}${prefix}**${normLabel}:** `;
  });

  // Self-heal any previously shattered \frac{A}×B}{C} or \frac{A}+B}{C} patterns from stale localStorage
  s = s.replace(/\\frac\{([^{}]+)\}\s*(×|\\times|÷|\\div|[+\-])\s*([^{}]+)\}\{([^{}]+)\}/g, (_, a, op, b, c) => {
    const texOp = op === "×" ? "\\times" : op === "÷" ? "\\div" : op;
    return `\\frac{${a.trim()} ${texOp} ${b.trim()}}{${c.trim()}}`;
  });

  // Convert $$ ... $$ display math blocks to single $ ... $ inline math blocks cleanly so step lines stay uniform
  s = s.replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, (_, inner) => `$${inner.trim()}$`);

  // 3b. Fix concatenated words from math strings / LaTeX formulas
  s = s.replace(/\bSpeedinm\/s\b/gi, "\\text{Speed (m/s)}");
  s = s.replace(/\bSpeedinkm\/h\b/gi, "\\text{Speed (km/h)}");
  s = s.replace(/\bLengthofTrain\b/gi, "\\text{Length of Train}");
  s = s.replace(/\bLengthof\b/gi, "Length of ");
  s = s.replace(/\bSpeedof\b/gi, "Speed of ");
  s = s.replace(/\bTimeof\b/gi, "Time of ");
  s = s.replace(/\bTotalDistance\b/gi, "\\text{Total Distance}");
  s = s.replace(/\bTotalTime\b/gi, "\\text{Total Time}");
  s = s.replace(/\bCostPrice\b/gi, "Cost Price");
  s = s.replace(/\bSellingPrice\b/gi, "Selling Price");

  // 4. Number and unit whitespace padding (15m/s -> 15 m/s, 10seconds -> 10 sec, etc.)
  s = s.replace(/(\d+)\s*(?:m\/s|mps)\b/gi, "$1 m/s");
  s = s.replace(/(\d+)\s*(?:km\/h|kmph|km\/hr)\b/gi, "$1 km/h");
  s = s.replace(/(\d+)\s*(?:seconds|second)\b/gi, "$1 sec");
  s = s.replace(/(\d+)\s*(?:minutes|minute)\b/gi, "$1 min");
  s = s.replace(/(\d+)\s*(?:hours|hour|hrs?)\b/gi, "$1 hr");
  s = s.replace(/(\d+)\s*(?:km)\b/gi, "$1 km");
  s = s.replace(/(\d+)\s*(?:meters|meter|metres|metre)\b/gi, "$1 m");
  s = s.replace(/(\d+)\s*(?:cm)\b/gi, "$1 cm");
  s = s.replace(/(\d+)\s*(?:mm)\b/gi, "$1 mm");
  s = s.replace(/(\d+)\s*(?:kg)\b/gi, "$1 kg");
  s = s.replace(/(\d+)\s*(?:gm?|grams?)\b/gi, "$1 g");
  s = s.replace(/(\d+)\s*(?:₹|rs\.?|rupees)\b/gi, "₹$1");
  s = s.replace(/(?:₹|rs\.?)\s*(\d+)/gi, "₹$1");

  // 5. Clean option index references
  const L = (n) => String.fromCharCode(65 + n);
  s = s.replace(/\boption\s*([0-3])\b/gi, (m, d) => `Option ${L(+d)}`);

  // 6. For logical reasoning & syllogism statements, convert any LaTeX set symbols to natural language
  s = s.replace(/\\text\{([^}]+)\}\s*\\subseteq\s*\\text\{([^}]+)\}\s*\\subseteq\s*\\text\{([^}]+)\}/g, "all $1 are inside $2, which is inside $3");
  s = s.replace(/\\text\{([^}]+)\}\s*\\cap\s*\\text\{([^}]+)\}\s*\\subseteq\s*\\text\{([^}]+)\}/g, "the overlapping part of $1 and $2 lies inside $3");
  s = s.replace(/\\text\{([^}]+)\}\s*\\cap\s*\\text\{([^}]+)\}\s*=\s*\\emptyset/g, "no overlap between $1 and $2");
  s = s.replace(/\\text\{([^}]+)\}\s*\\cap\s*\\text\{([^}]+)\}\s*\\neq\s*\\emptyset/g, "$1 and $2 have common overlap");
  s = s.replace(/\\text\{([^}]+)\}\s*\\subseteq\s*\\text\{([^}]+)\}/g, "all $1 are completely inside $2");
  s = s.replace(/\\text\{([^}]+)\}\s*\\setminus\s*\\text\{([^}]+)\}\s*\\neq\s*\\emptyset/g, "some $1 lie outside $2");
  s = s.replace(/\\cap/g, "and");
  s = s.replace(/\\emptyset/g, "no overlap");
  s = s.replace(/\\subseteq/g, "is inside");
  s = s.replace(/\\setminus/g, "excluding");
  s = s.replace(/\\cup/g, "or");

  const rawLines = s.split("\n");
  const processedLines = [];
  const seen = new Set();

  for (const rawLine of rawLines) {
    let line = rawLine.trim();
    if (!line) continue;

    // Protect coded reasoning operators like 'A $ B' or $A \$ B$ before counting math $ delimiters
    line = line.replace(/(['"])([A-Z0-9]+)\s*\$\s*([A-Z0-9]+)\1/g, "$1$2 \\$ $3$1");
    line = line.replace(/\$([A-Z0-9]+)\s+\$\s+([A-Z0-9]+)\$/g, "$$$1 \\$ $2$$");
    line = line.replace(/(?<!\$)\b([A-Z])\s+\$\s+([A-Z])\b(?!\$)/g, "$1 \\$ $2");

    // Check if line already has a structured label (e.g. 1:, 2:, Statement Fact:, Conclusion I:, Assumption I:)
    const isStructuredLabel = /^(?:\d+\s*:|Statement(?:\s+Fact|\s*[IVX\d]+)?\s*:|Conclusion\s*[IVX\d]+\s*:|Assumption\s*[IVX\d]+\s*:|Action(?:\s+Evaluation)?\s*[IVX\d]*\s*:|Course\s+of\s+Action\s*[IVX\d]*\s*:|Judgement\s*[IVX\d]*\s*:|Cause\s*[IVX\d]*\s*:|Effect\s*[IVX\d]*\s*:|Inference\s*[IVX\d]*\s*:|Premise\s*Evaluation\s*:|Evaluation\s*:|Conclusion\s*:)/i.test(line);

    // If the explanation is in critical reasoning / analytical vertical steps format, do not add stray bullets
    const isCriticalStep = rawLines.some((l) => /^(?:Statement\s+Fact\s*:|Conclusion\s*[IVX\d]+\s*:|Assumption\s*[IVX\d]+\s*:|Action(?:\s+Evaluation)?\s*[IVX\d]*\s*:)/i.test(l.trim()));
    const numberedPrefixMatch = line.match(/^(\d+)\.\s+/);

    if (!isStructuredLabel) {
      // Strip bullet markers: •, -, single *, 1., etc. WITHOUT stripping markdown **bold** or '$'
      line = line.replace(/^(?:(?:[-–—•]|\*(?!\*))\s*)+/g, "");
      line = line.replace(/^(?:Step\s*\d+\s*[:\-]?\s*)/i, "");
      line = line.replace(/^[\d]+[\.\)]\s*/, "");
      line = line.replace(/^\([a-zA-Z0-9]+\)\s*/, "");
      line = line.trim();
    }
    if (!line) continue;

    // Skip if line is a bare label with nothing after the colon
    if (/^(?:\*\*)?(?:Formula|Short\s+Trick|Concept(?:\s*\/\s*Formula)?|Shortcut(?:\s+Trick)?|Step-by-Step(?:\s+Calculation)?|Calculation|Final\s+Answer)\s*:?(?:\*\*)?\s*:?\s*$/i.test(line)) {
      continue;
    }

    // Clean up any stray dollar signs that were improperly wrapped around plain English prose
    if (line.startsWith("$") && line.endsWith("$") && line.length > 2) {
      const dollarMatches = line.match(/(?<!\\)\$/g) || [];
      if (dollarMatches.length === 2) {
        const inner = line.slice(1, -1).trim();
        if (!/\\(?:frac|sqrt|times|div|pm|text|alpha|beta|theta|pi|cdot|binom|left|right|triangle|angle|le|ge|neq|approx|implies|Rightarrow)\b|\^|_|\{|\}/.test(inner)) {
          if (/[a-zA-Z]{2,}/.test(inner) && !/^[xyzabc0-9+\-=*/\s]+$/.test(inner)) {
            line = inner;
          }
        }
      }
    }

    // Balance an odd number of unescaped $ signs on the line without destroying math expressions
    const lineDollars = (line.match(/(?<!\\)\$/g) || []).length;
    if (lineDollars % 2 === 1) {
      // Check if it's a standalone currency like "$52.50"
      if (lineDollars === 1 && /(?<!\\)\$\d+(?:\.\d+)?\b/.test(line) && !/\\[a-zA-Z]+|[_^{}]/.test(line)) {
        line = line.replace(/(?<!\\)\$(\d+(?:\.\d+)?\b)/g, "\\$$1");
      } else if (line.startsWith("$") && !/\\[a-zA-Z]+|[_^{}=]/.test(line)) {
        line = line.replace(/^\$\s*/, "");
      } else {
        const trailingOptMatch = line.match(/^(.*?)(\s*\((?:Option\s+)?[A-D1-4]\)\.?\s*)$/i);
        if (trailingOptMatch) {
          line = `${trailingOptMatch[1]}$${trailingOptMatch[2]}`;
        } else {
          line = `${line}$`;
        }
      }
    }

    // Strictly separate plain text labels from formulas
    line = line.replace(/^\s*\\text\{\s*(Formula|Speed|Time|Distance|Total\s+Profit|Profit(?:\s+per\s+unit)?|Cost\s+Price|Selling\s+Price)\s*(?:\([^)]*\))?\s*\}?\s*[:=]\s*/i, (m, label) => {
      const cleanLabel = label.replace(/\s*\([A-Z]\)/i, "");
      return `${cleanLabel}: `;
    });

    if (!isStructuredLabel) {
      // Remove any remaining leading bullet markers without stripping markdown **bold** or math
      line = line.replace(/^(?:[-–—•→]|\*(?!\*)|\s)+/, "");
    }
    // Repair any half-stripped bold prefix like "Formula:**" or "*Short Trick:**"
    line = line.replace(/^\*([A-Za-z][^*\n:]{0,45}:)\*\*/g, "**$1**");
    line = line.replace(/^([A-Za-z][A-Za-z0-9 ()/\-]{1,45}:)\*\*/g, "**$1**");
    line = line.replace(/[ \t]{2,}/g, " ").trim();
    if (!line) continue;

    // Separate glued section headers
    line = line.replace(/([0-9a-zA-Z_\}\)])\s*(Step-by-step Solution:)/gi, "$1\n$2");
    line = line.replace(/\\{2,}(sin|cos|tan|cot|sec|csc|sqrt|frac|times|div|pm|mp|circ|theta|alpha|beta|pi|dots|le|ge|neq|implies|Rightarrow|left|right)/g, "\\$1");

    // Skip empty or purely meta/category text
    if (/^(?:ratio substitution|direct value assignment|chain multiplication|formula|step|shortcut|derivation)$/i.test(line)) {
      continue;
    }
    if (/^(?:Model\s*\d+|Topic\s*\d+|Type\s*\d+|Pattern\s*\d+|Section\s*\d+|Sub-?Topic|Shift\s*\d+)\s*:/i.test(line)) {
      continue;
    }

    if (numberedPrefixMatch) {
      line = `${numberedPrefixMatch[1]}. ${line}`;
    }

    const key = line.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (seen.has(key) && key.length > 4) continue;
    seen.add(key);

    const isHeading = /^(?:Formula\s*\/\s*(?:Rule|Concept)|Step-by-step\s+Solution|Shortcut\s+Trick)\s*:?/i.test(line);
    const isNumberedStep = /^\d+\.\s+/.test(line);
    const isDisplayMath = line.startsWith("$$") || line.endsWith("$$");

    if (isStructuredLabel || isCriticalStep || isHeading || isNumberedStep || isDisplayMath) {
      processedLines.push(line);
    } else {
      processedLines.push(`• ${line}`);
    }
  }

  // 6. Limit strictly to maxLines
  if (processedLines.length > maxLines) {
    const first = processedLines.slice(0, maxLines - 1);
    const remaining = processedLines.slice(maxLines - 1).map((l) => l.replace(/^[•\-]\s*/, "")).join("; ");
    return [...first, isStructuredLabelLine(processedLines[maxLines - 1]) ? processedLines[maxLines - 1] : `• ${remaining}`].slice(0, maxLines).join("\n");
  }

  return processedLines.join("\n").trim();
}

function isStructuredLabelLine(l) {
  return /^(?:\d+\s*:|Statement(?:\s+Fact|\s*[IVX\d]+)?\s*:|Conclusion\s*[IVX\d]+\s*:|Assumption\s*[IVX\d]+\s*:|Action\s*[IVX\d]*\s*:)/i.test(l);
}

const _sanitizeMathTextCache = new Map();
const _sanitizedQuestionWeakMap = new WeakMap();

/** Clean mathematical text, reasoning solutions, and formatting for competitive exam solutions */
export function sanitizeMathText(text) {
  if (text == null) return "";
  const sOrig = String(text);
  if (!sOrig.trim()) return sOrig;
  if (_sanitizeMathTextCache.has(sOrig)) {
    return _sanitizeMathTextCache.get(sOrig);
  }
  let s = sOrig;

  // Self-heal any previously shattered \frac{A}×B}{C} or \frac{A}+B}{C} patterns
  s = s.replace(/\\frac\{([^{}]+)\}\s*(×|\\times|÷|\\div|[+\-])\s*([^{}]+)\}\{([^{}]+)\}/g, (_, a, op, b, c) => {
    const texOp = op === "×" ? "\\times" : op === "÷" ? "\\div" : op;
    return `\\frac{${a.trim()} ${texOp} ${b.trim()}}{${c.trim()}}`;
  });

  // Strip any accidental nested $ inside \frac{ ... }{ ... } arguments (supporting inner braces like \text{...})
  s = s.replace(
    /\\frac\s*\{\s*\$?((?:[^{}$]|\{[^{}]*\})+)\$?\s*\}\s*\{\s*\$?((?:[^{}$]|\{[^{}]*\})+)\$?\s*\}/g,
    (_, num, den) => `\\frac{${num.trim()}}{${den.trim()}}`
  );

  // Escape literal $ inside \text{ $ } or "$ = addition"
  s = s.replace(/\\text\{\s*\$\s*\}/g, "\\text{ \\$ }");
  s = s.replace(/(?<!\\)\$\s*=\s*(?=addition|subtraction|multiplication|division)/gi, "\\$ = ");

  // Fix literal $ operator collisions (e.g. "a $ b $= a^2 + b^2$" -> "a \$ b = $a^2 + b^2$")
  // Require whitespace on BOTH sides of the first $ so "$1$ orange $= ...$" is never matched!
  s = s.replace(/\b([a-zA-Z0-9]+)\s+\$\s+([a-zA-Z0-9]+)\s+\$=\s*([^$]+)\$/g, "$1 \\$ $2 = $$$3$$");

  // Unwrap English prose phrases mistakenly wrapped inside $...$ like "$Profit of 25\%$" -> "Profit of $25\%$"
  s = s.replace(/\$(Profit|Loss|Discount|Increase|Decrease)\s+of\s+([0-9.]+\\?%)\$/gi, "$1 of $$$2$$");

  // Clean stray dollar bullet artifacts ONLY at the start of a line when unbalanced
  s = s.replace(/^\$\s*•\s*/gm, "• ");

  // Fix broken control character artifacts from unescaped string literals
  s = s.replace(/[\x0c\f]\s*rac\b/g, "\\frac");
  s = s.replace(/(?<![a-zA-Z\\])rac\{/g, "\\frac{");
  s = s.replace(/\t\s*ext\b/g, "\\text");
  s = s.replace(/(?<![a-zA-Z\\])ext\{([^{}]+)\}/g, "\\text{$1}");
  s = s.replace(/\t\s*imes\b/g, "\\times");
  s = s.replace(/\t\s*heta\b/g, "\\theta");
  s = s.replace(/\t\s*an\b/g, "\\tan");
  s = s.replace(/\t\s*o\b/g, "\\to");
  s = s.replace(/[\x08]\s*eta\b/g, "\\beta");

  // Fix glued \pi and unit artifacts: e.g. 288\picm³ -> 288\pi\text{ cm}^3
  s = s.replace(/\\picm[³3]\.?/gi, "\\pi\\text{ cm}^3");
  s = s.replace(/\\picm[²2]\.?/gi, "\\pi\\text{ cm}^2");
  s = s.replace(/\\picm\b\.?/gi, "\\pi\\text{ cm}");
  s = s.replace(/\\pi(?=[a-zA-Z])/g, "\\pi ");
  s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}\s*\$\s*\\pi/g, "\\frac{$1}{$2}\\pi");
  s = s.replace(/\$\s*\\pi\s*r\^3\s*\$/g, "\\pi r^3");
  s = s.replace(/\\impliesradius\b/g, "\\implies \\text{radius }");
  s = s.replace(/diameter12\\text\{\s*cm\s*\}/g, "diameter 12\\text{ cm}");
  s = s.replace(/V_\{\\text\{space\}\}\s*=\s*V_\{\\text\{tank\}\}\s*-\s*V_\{\\text\{sphere\}\}\}/g, "V_{\\text{space}} = V_{\\text{tank}} - V_{\\text{sphere}}");

  // Ensure units inside \text{ ... } have proper leading whitespace
  s = s.replace(/\\text\{\s*(m\/s|mps)\s*\}/gi, "\\text{ m/s}");
  s = s.replace(/\\text\{\s*(km\/h|kmph|km\/hr)\s*\}/gi, "\\text{ km/h}");
  s = s.replace(/\\text\{\s*(seconds|second|sec|s)\s*\}/gi, "\\text{ sec}");
  s = s.replace(/\\text\{\s*(minutes|minute|min)\s*\}/gi, "\\text{ min}");
  s = s.replace(/\\text\{\s*(hours|hour|hrs?)\s*\}/gi, "\\text{ hr}");
  s = s.replace(/\\text\{\s*(meters|meter|metres|metre|m)\s*\}/gi, "\\text{ m}");

  // Clean arrows and transitions outside math blocks, while keeping $\implies inside math blocks intact
  s = s.replace(/\\→/g, " → ");
  s = s.replace(/\\⇒/g, " ⇒ ");
  s = s.replace(/(?<!\$)\\(?:to|rightarrow)\b/g, " → ");
  s = s.replace(/(?<!\$)\\leftarrow\b/g, " ← ");
  s = s.replace(/(?<!\$)\\leftrightarrow\b/g, " ↔ ");
  s = s.replace(/(?<!\$)\\(?:implies|Rightarrow)\b/gi, " ⇒ ");
  s = s.replace(/\$\s*⇒\s*(?=\\|[A-Za-z0-9])/g, "$\\implies ");

  // Fix broken tab + o artifact where "\to TGCF" became "\t" + "o TGCF"
  s = s.replace(/(?<=[0-9a-zA-Z\}\)\]])\s+o\s+([A-Z]{2,})/g, " → $1");

  // Arithmetic symbols (including malformed escape \÷)
  s = s.replace(/\\÷/g, "÷");

  // Clean letter shifts formatting: e.g. "R+2=T" or "R +2 = T" -> "R + 2 = T"
  s = s.replace(/\b([A-Z])\s*([+\-])\s*(\d+)\s*=\s*([A-Z])\b/g, "$1 $2 $3 = $4");

  // 1. Degree symbol cleanup (e.g. 105ºirc, 105^\circ, 105^{\circ}, 105\circ, 105º -> 105°)
  s = s.replace(/\^\s*\{\s*\\circ\s*\}/gi, "°");
  s = s.replace(/\^\s*\\circ/gi, "°");
  s = s.replace(/\\circ\b/gi, "°");
  s = s.replace(/ºirc/gi, "°");
  s = s.replace(/°irc/gi, "°");
  s = s.replace(/(\\degree|\\deg)\b/gi, "°");
  s = s.replace(/(\d+)\s*º\b/g, "$1°");

  // 2. Clean stray spacing commands like \quad, \qquad (keep \left and \right so KaTeX scales tall parentheses!)
  s = s.replace(/\\quad\b|\\qquad\b/gi, " ");

  // 3. Multiplication & division symbols cleanup for plain arithmetic text
  s = s.replace(/(\b\d+|\b[a-zA-Z])\s*\*\s*(\d+\b|[a-zA-Z]\b)/g, "$1 × $2");

  // 4. Step transition cleanup: Convert \implies / \Rightarrow into clean transitions when not opening a math block
  s = s.replace(/(?<!\$)\\(?:implies|Rightarrow|iff)\b/gi, " ⇒ ");
  s = s.replace(/\s+(?:implies|\\implies)\s+/gi, " ⇒ ");
  s = s.replace(/\s*=>\s*/g, " ⇒ ");
  s = s.replace(/\$\s*⇒\s*(?=\\|[A-Za-z0-9])/g, "$\\implies ");

  // 4a. Ensure any unescaped % inside $...$ math blocks is properly escaped as \% so KaTeX never comments out formulas
  s = s.replace(/((?<!\\)\$(?:\\.|[^$\\\n])+?\$)/g, (m) => m.replace(/(?<!\\)%/g, "\\%"));

  // 4b. Physics / Electrical symbols & units normalization in plain-text
  s = s.replace(/\bOmega\^-?1\b|\bOmega\s*\^-?1\b/g, "Ω⁻¹");
  s = s.replace(/(?<=\d|\s)(?:Omega|\\Omega)\b/g, "Ω");
  s = s.replace(/\b([RVI])_([a-zA-Z0-9]+)\b/g, "$1_{$2}");

  // 4c. Deduplicate repeated (Option X) tags
  s = s.replace(
    /(?:\(\s*\*\*Option\s+([A-D])\*\*\s*\)|\(\s*Option\s+([A-D])\s*\))(?:\s*\.?\s*(?:\(\s*\*\*Option\s+[A-D]\*\*\s*\)|\(\s*Option\s+[A-D]\s*\)))+/gi,
    (_, g1, g2) => `(Option ${(g1 || g2).toUpperCase()})`
  );
  s = s.replace(/(\(Option\s+[A-D]\))(\s*\1)+/gi, "$1");

  // 5. Clean up excessive whitespace while preserving newlines
  s = s.replace(/[ \t]{2,}/g, " ");

  const trimmed = s.trim();
  if (_sanitizeMathTextCache.size > 5000) _sanitizeMathTextCache.clear();
  _sanitizeMathTextCache.set(sOrig, trimmed);
  return trimmed;
}

/**
 * Remove legacy question numbering (Q1., Question 12:, etc.) and internal database IDs
 * from user-facing question text to guarantee pristine, expert presentation.
 */
export function stripQuestionIdPrefix(text) {
  if (typeof text !== "string") return text;
  return text
    .replace(/^\[?\b(?:Q|Question|Que|Item)\s*#?\s*\d+[\.:\-\)]\s*/i, "")
    .replace(/^\[?\b(?:ID|QID):\s*[\w\-]+\]?\s*[:-]?\s*/i, "")
    .replace(/^\(\d+\)\s*/, "")
    .trim();
}

/** Universal Question Sanitizer: runs on single question objects */
export function sanitizeQuestionObj(q) {
  if (!q || typeof q !== "object") return q;
  if (_sanitizedQuestionWeakMap.has(q)) {
    return _sanitizedQuestionWeakMap.get(q);
  }

  const sanitizedQ = { ...q };

  if (typeof sanitizedQ.question === "string") {
    sanitizedQ.question = stripQuestionIdPrefix(sanitizeMathText(sanitizedQ.question));
  }

  if (Array.isArray(sanitizedQ.options)) {
    sanitizedQ.options = sanitizedQ.options.map((opt) => sanitizeMathText(opt));
  }

  if (typeof sanitizedQ.explanation === "string") {
    sanitizedQ.explanation = sanitizeMathText(sanitizeExplanation(sanitizedQ.explanation));
  }

  if (Array.isArray(sanitizedQ.optionExplanations)) {
    sanitizedQ.optionExplanations = sanitizedQ.optionExplanations.map((oe) => sanitizeMathText(oe));
  }

  // Preserve diagrams if present on question object
  if (q.diagram) sanitizedQ.diagram = q.diagram;
  if (q.solutionDiagram) sanitizedQ.solutionDiagram = q.solutionDiagram;
  if (q.explanationDiagram) sanitizedQ.explanationDiagram = q.explanationDiagram;

  // Preserve answer choice index cleanly
  let ansIndex = 0;
  if (typeof sanitizedQ.correct_option === "number" && Number.isFinite(sanitizedQ.correct_option)) {
    ansIndex = Math.floor(sanitizedQ.correct_option);
  } else if (typeof sanitizedQ.answer === "number" && Number.isFinite(sanitizedQ.answer)) {
    ansIndex = Math.floor(sanitizedQ.answer);
  } else if (typeof sanitizedQ.answer === "string") {
    const rawAns = sanitizedQ.answer.trim();
    if (Array.isArray(sanitizedQ.options)) {
      const matchIdx = sanitizedQ.options.findIndex(
        (opt) => typeof opt === "string" && opt.trim().toLowerCase() === rawAns.toLowerCase()
      );
      if (matchIdx !== -1) {
        ansIndex = matchIdx;
      } else {
        const parsedInt = parseInt(rawAns, 10);
        if (!isNaN(parsedInt)) ansIndex = parsedInt;
        else {
          const charCode = rawAns.toUpperCase().charCodeAt(0);
          if (charCode >= 65 && charCode <= 68) ansIndex = charCode - 65;
        }
      }
    }
  }
  if (Array.isArray(sanitizedQ.options) && (ansIndex < 0 || ansIndex >= sanitizedQ.options.length)) {
    ansIndex = 0;
  }
  sanitizedQ.answer = ansIndex;

  _sanitizedQuestionWeakMap.set(q, sanitizedQ);
  _sanitizedQuestionWeakMap.set(sanitizedQ, sanitizedQ);
  return sanitizedQ;
}

/** Universal Question Sanitizer for array of questions */
export function sanitizeQuestions(questions) {
  if (!Array.isArray(questions)) return [];
  return questions.map(sanitizeQuestionObj);
}

/** Universal Bulk Question Parser with strict format recognition for Q1/Question headers, options a/b/c/d, and answer keys */
export function parseBulkQuestions(text) {
  if (!text || typeof text !== "string") return [];
  const out = [];
  const chunks = text.split(/\r?\n\s*\r?\n/);

  for (const chunk of chunks) {
    const trimmedChunk = chunk.trim();
    if (!trimmedChunk) continue;

    const lines = trimmedChunk.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (!lines.length) continue;

    let cur = null;

    const finishCur = () => {
      if (cur && cur.question.trim()) {
        while (cur.options.length < 4) {
          cur.options.push(`Option ${String.fromCharCode(65 + cur.options.length)}`);
        }
        if (cur.options.length > 4) cur.options = cur.options.slice(0, 4);
        if (cur.answer < 0 || cur.answer >= cur.options.length) cur.answer = 0;
        if (!cur.optionExplanations || cur.optionExplanations.length !== 4) cur.optionExplanations = ["", "", "", ""];

        out.push(sanitizeQuestionObj({
          question: cur.question.trim(),
          options: cur.options.map((o) => String(o).trim()),
          answer: cur.answer,
          explanation: cur.explanation.trim(),
          optionExplanations: cur.optionExplanations,
        }));
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // 1. Strict Question header check (e.g. "Q1.", "Q 1:", "Question 1:", "1.")
      const qHeaderMatch = line.match(/^(?:Q\.?\s*\d+|Question\s*\d+|\d+)[\.\)]?\s*(.*)$/i);
      const isExplicitQ = /^Q\.?\s*\d+|Question\s*\d+/i.test(line) || /^\d+[\.\)]\s+/.test(line);

      if (isExplicitQ && (!cur || cur.options.length > 0 || qHeaderMatch)) {
        if (cur) finishCur();
        const content = qHeaderMatch ? (qHeaderMatch[1] || "").trim() : line.replace(/^(?:Q\.?\s*\d+|Question\s*\d+|\d+)[\.\)]?\s*/i, "").trim();
        cur = {
          question: content || line,
          options: [],
          answer: 0,
          hasAnswer: false,
          explanation: "",
          optionExplanations: ["", "", "", ""],
          inExplanation: false,
        };
        continue;
      }

      if (!cur) {
        cur = {
          question: line,
          options: [],
          answer: 0,
          hasAnswer: false,
          explanation: "",
          optionExplanations: ["", "", "", ""],
          inExplanation: false,
        };
        continue;
      }

      // 2. Explanation prefix check (e.g. "Explanation:", "Sol:", "Solution:")
      const em = line.match(/^(?:expl(?:anation)?|sol(?:ution)?|exp|ans(?:wer)?\s*expl(?:anation)?)\s*[:\-]\s*(.*)$/i);
      if (em) {
        cur.inExplanation = true;
        if (em[1]?.trim()) {
          cur.explanation = (cur.explanation ? cur.explanation + "\n" : "") + em[1].trim();
        }
        continue;
      }

      if (cur.inExplanation) {
        const amInExp = line.match(/^(?:ans(?:wer)?|correct(?:\s*option)?|key)\s*[:\-=]?\s*(?:option\s*)?(?:\(?([A-D1-4a-d0-3])\)?|([A-D1-4a-d0-3]))\b/i);
        if (amInExp) {
          const rawVal = (amInExp[1] || amInExp[2] || "").trim().toUpperCase();
          if (/[A-D]/.test(rawVal)) cur.answer = rawVal.charCodeAt(0) - 65;
          else if (/[1-4]/.test(rawVal)) cur.answer = parseInt(rawVal, 10) - 1;
          else if (/[0-3]/.test(rawVal)) cur.answer = parseInt(rawVal, 10);
          cur.hasAnswer = true;
          continue;
        }
        cur.explanation = (cur.explanation ? cur.explanation + "\n" : "") + line;
        continue;
      }

      // 3. Answer key line (e.g. "Answer: B", "Ans: A", "Key: C")
      const am = line.match(/^(?:ans(?:wer)?|correct(?:\s*option)?|key)\s*[:\-=]?\s*(?:option\s*)?(?:\(?([A-D1-4a-d0-3])\)?|([A-D1-4a-d0-3]))\b/i);
      if (am) {
        const rawVal = (am[1] || am[2] || "").trim().toUpperCase();
        if (/[A-D]/.test(rawVal)) {
          cur.answer = rawVal.charCodeAt(0) - 65;
        } else if (/[1-4]/.test(rawVal)) {
          cur.answer = parseInt(rawVal, 10) - 1;
        } else if (/[0-3]/.test(rawVal)) {
          cur.answer = parseInt(rawVal, 10);
        }
        cur.hasAnswer = true;
        continue;
      }

      // 4. Lettered Option line: e.g. "A)", "B.", "(C)", "a)"
      const letterOptMatch = line.match(/^(?:[*•-]\s*)?(?:\(?([A-Da-d])\)?|[A-Da-d])[.)]\s*(.*)$/);
      if (letterOptMatch && cur.options.length < 4) {
        let optTxt = letterOptMatch[2].trim();
        if (/(?:\(correct\)|\[correct\]|\(ans\)|\bcorrect\b|✓|✔)/i.test(optTxt)) {
          cur.answer = cur.options.length;
          cur.hasAnswer = true;
          optTxt = optTxt.replace(/(?:\(correct\)|\[correct\]|\(ans\)|\bcorrect\b|✓|✔)/gi, "").trim();
        }
        cur.options.push(optTxt);
        continue;
      }

      // 5. Continuation of question or explanation:
      if (cur.options.length === 0) {
        cur.question += "\n" + line;
      } else {
        cur.explanation = (cur.explanation ? cur.explanation + "\n" : "") + line;
      }
    }
    finishCur();
  }
  return out;
}
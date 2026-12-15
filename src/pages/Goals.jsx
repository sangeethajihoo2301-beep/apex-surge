import { useState, useMemo, useEffect, useRef, useCallback, memo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Clock,
  BookOpen,
  ClipboardList,
  Coffee,
  Calculator,
  Sigma,
  Triangle,
  Hash,
  Globe,
  Landmark,
  Brain,
  Library,
  Moon,
  Check,
  Plus,
  Pencil,
  Trash2,
  Bell,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  ExternalLink,
  AlertTriangle,
  CalendarPlus,
} from "lucide-react";
import {
  getDayGoals,
  toggleGoal,
  toggleSubGoal,
  getDayGoalNotes,
  setDayGoalNote,
  clearDayGoalTemplateNotes,
  getGoalTemplate,
  getGoalTemplateFor,
  pushGoalTemplateVersion,
  setDayOverrides,
  deleteGoalSlot,
  shiftDayTicks,
  getAllCustomGoals,
  toggleCustomGoal,
  deleteCustomGoal,
  DEFAULT_GOAL_SLOTS,
  dispatchStorageChange,
} from "@/lib/storage";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { getTodayKey } from "@/lib/studyUtils";
import { PullToRefresh } from "@/components/PullToRefresh";
import { toast } from "@/components/ui/use-toast";
import {
  isGoalRemindersEnabled,
  setGoalRemindersEnabled,
  setAppNotificationsEnabled,
  requestNotificationPermission,
  registerServiceWorker,
  subscribeToWebPushAndSyncWithServer,
  getFCMToken,
  isRunningInIframe,
} from "@/lib/notifications";
import {
  syncLocalNotificationsWithSW,
  pollLocalRemindersNow,
  getTodayGoalTriggerSchedule,
  exportDailyGoalsToCalendarICS,
} from "@/utils/localReminderEngine";
import { unlockAlertAudio } from "@/utils/audioSingleton";

/* Fixed daily SSC plan — 6 core template blocks with expandable 30-min sub-slots.
   Subjects & timings act as a persistent template across days, while the plain text boxes
   inside each day are fresh/blank for every new day and saved per-date. */
const SLOTS = DEFAULT_GOAL_SLOTS;

const AutoResizeTextarea = memo(function AutoResizeTextarea({
  noteKey,
  modeKey = "",
  value,
  onNoteChange,
  onNoteBlur,
  placeholder = "",
  className = "",
  isDone = false,
  minHeight = 32,
}) {
  const textareaRef = useRef(null);
  const [localVal, setLocalVal] = useState(() => value || "");
  const isFocusedRef = useRef(false);
  const isComposingRef = useRef(false);
  const prevLenRef = useRef((value || "").length);
  const prevModeKeyRef = useRef(modeKey);

  // Sync external value when switching dates/modes or when not actively typing in this box
  useEffect(() => {
    const modeChanged = prevModeKeyRef.current !== modeKey;
    prevModeKeyRef.current = modeKey;
    if (modeChanged || (!isFocusedRef.current && !isComposingRef.current)) {
      if (modeChanged) {
        isFocusedRef.current = false;
        isComposingRef.current = false;
      }
      const next = value || "";
      setLocalVal(next);
      prevLenRef.current = next.length;
    }
  }, [value, modeKey]);

  const adjustHeight = useCallback(
    (forceShrink = false) => {
      const el = textareaRef.current;
      if (!el) return;
      const val = el.value || "";
      // Fast path for single-line short text: never collapse to 'auto' to prevent layout jitter
      if (!val.includes("\n") && val.length < 42 && !forceShrink) {
        if (el.scrollHeight <= minHeight + 4) {
          if (el.style.height !== `${minHeight}px`) {
            el.style.height = `${minHeight}px`;
          }
          return;
        }
      }
      if (forceShrink) {
        el.style.height = `${minHeight}px`;
      }
      const nextH = Math.max(minHeight, el.scrollHeight);
      if (el.style.height !== `${nextH}px`) {
        el.style.height = `${nextH}px`;
      }
    },
    [minHeight]
  );

  useEffect(() => {
    adjustHeight(true);
  }, [localVal === "", adjustHeight]);

  return (
    <textarea
      ref={textareaRef}
      rows={1}
      data-no-ptr="true"
      value={localVal}
      onFocus={() => {
        isFocusedRef.current = true;
      }}
      onCompositionStart={() => {
        isComposingRef.current = true;
      }}
      onCompositionEnd={(e) => {
        isComposingRef.current = false;
        const nextVal = e.currentTarget.value;
        setLocalVal(nextVal);
        prevLenRef.current = nextVal.length;
        if (onNoteChange) onNoteChange(noteKey, nextVal);
        adjustHeight(false);
      }}
      onChange={(e) => {
        const nextVal = e.target.value;
        const shrunk = nextVal.length < prevLenRef.current;
        prevLenRef.current = nextVal.length;
        setLocalVal(nextVal);
        if (onNoteChange) onNoteChange(noteKey, nextVal);
        adjustHeight(shrunk);
      }}
      onBlur={(e) => {
        isFocusedRef.current = false;
        isComposingRef.current = false;
        const finalVal = e.target.value;
        setLocalVal(finalVal);
        if (onNoteBlur) onNoteBlur(noteKey, finalVal);
      }}
      placeholder={placeholder}
      spellCheck={false}
      autoComplete="off"
      className={`w-full bg-white hover:bg-white focus:bg-white rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-800 border border-slate-300/80 focus:border-blue-600 focus:ring-1 focus:ring-blue-600/30 outline-none transition-colors resize-none leading-snug overflow-hidden block ${
        isDone ? "line-through text-slate-400 bg-slate-50" : ""
      } ${className}`}
      style={{ minHeight: `${minHeight}px`, touchAction: "manipulation" }}
    />
  );
});

const CAT_STYLE = {
  maths: {
    bg: "#dbeafe",
    subBg: "#eff6ff",
    border: "#bfdbfe",
    badge: "bg-blue-600/15 text-blue-800 border-blue-400/30",
    accent: "text-blue-700",
  },
  gk: {
    bg: "#dcfce7",
    subBg: "#f0fdf4",
    border: "#bbf7d0",
    badge: "bg-emerald-600/15 text-emerald-800 border-emerald-400/30",
    accent: "text-emerald-700",
  },
  english: {
    bg: "#fce7f3",
    subBg: "#fdf2f8",
    border: "#fbcfe8",
    badge: "bg-pink-600/15 text-pink-800 border-pink-400/30",
    accent: "text-pink-700",
  },
  reasoning: {
    bg: "#fef3c7",
    subBg: "#fffbeb",
    border: "#fde68a",
    badge: "bg-amber-600/15 text-amber-900 border-amber-400/30",
    accent: "text-amber-800",
  },
  mock: {
    bg: "#ede9fe",
    subBg: "#f5f3ff",
    border: "#ddd6fe",
    badge: "bg-violet-600/15 text-violet-800 border-violet-400/30",
    accent: "text-violet-700",
  },
  break: {
    bg: "#f3f4f6",
    subBg: "#f9fafb",
    border: "#e5e7eb",
    badge: "bg-slate-500/15 text-slate-700 border-slate-400/30",
    accent: "text-slate-600",
  },
  revision: {
    bg: "#e0e7ff",
    subBg: "#eef2ff",
    border: "#c7d2fe",
    badge: "bg-indigo-600/15 text-indigo-800 border-indigo-400/30",
    accent: "text-indigo-700",
  },
};

const CAT_ICON = {
  mock: ClipboardList,
  maths: Calculator,
  english: BookOpen,
  reasoning: Brain,
  gk: Globe,
  break: Coffee,
  revision: Moon,
};

function getCategoryForLabel(label = "") {
  const l = label.toLowerCase();
  if (
    l.includes("calc") ||
    l.includes("math") ||
    l.includes("arith") ||
    l.includes("num sys") ||
    l.includes("mensuration") ||
    l.includes("trig") ||
    l.includes("geom") ||
    l.includes("algebra")
  )
    return "maths";
  if (l.includes("mock")) return "mock";
  if (l.includes("break") || l.includes("lunch") || l.includes("dinner") || l.includes("tea")) return "break";
  if (
    l.includes("g.s") ||
    l.includes("gs") ||
    l.includes("gk") ||
    l.includes("static") ||
    l.includes("history") ||
    l.includes("eco") ||
    l.includes("polity") ||
    l.includes("geo") ||
    l.includes("awareness") ||
    l.includes("science")
  )
    return "gk";
  if (
    l.includes("reasoning") ||
    l.includes("logic") ||
    l.includes("series") ||
    l.includes("analogy") ||
    l.includes("coding") ||
    l.includes("intelligence")
  )
    return "reasoning";
  if (l.includes("english") || l.includes("vocab") || l.includes("grammar") || l.includes("comprehension"))
    return "english";
  if (l.includes("revision") || l.includes("review") || l.includes("night")) return "revision";
  return "maths";
}

function getIconForLabel(label = "", cat = "") {
  const l = label.toLowerCase();
  if (l.includes("calc")) return Calculator;
  if (l.includes("math")) return Sigma;
  if (l.includes("num sys") || l.includes("arithmetic")) return Hash;
  if (l.includes("mensuration") || l.includes("trigonometry")) return Triangle;
  if (l.includes("geometry") || l.includes("algebra")) return Sigma;
  if (l.includes("mock") || l.includes("test")) return ClipboardList;
  if (l.includes("break") || l.includes("lunch") || l.includes("dinner")) return Coffee;
  if (l.includes("g.s") || l.includes("static") || l.includes("history") || l.includes("geo") || l.includes("gs"))
    return Globe;
  if (l.includes("economics") || l.includes("polity") || l.includes("eco") || l.includes("pol")) return Landmark;
  if (l.includes("reasoning") || l.includes("intelligence") || l.includes("logic")) return Brain;
  if (l.includes("english") || l.includes("grammar")) return BookOpen;
  if (l.includes("vocab")) return Library;
  if (l.includes("revision") || l.includes("night")) return Moon;

  if (cat && CAT_ICON[cat]) return CAT_ICON[cat];
  return BookOpen;
}

const TOTAL = SLOTS.length;

function isBreakRow(row) {
  if (!row) return false;
  const label = (row.label || "").toLowerCase();
  const cat = row.cat || "";
  return (
    cat === "break" ||
    label.includes("break") ||
    label.includes("lunch") ||
    label.includes("dinner") ||
    label.includes("tea")
  );
}

function rowStyle(row) {
  const cat = row.cat || getCategoryForLabel(row.label);
  const style = CAT_STYLE[cat] || CAT_STYLE.maths;
  const Icon = getIconForLabel(row.label, cat);
  return { ...style, Icon, cat };
}

function isOldDefaultTemplate(saved) {
  if (!saved || !Array.isArray(saved) || saved.length === 0) return true;
  if (saved.length === 19 || saved.length === 17) return true;
  if (
    saved[0]?.label === "Full Mock Test" ||
    saved[0]?.time === "7:30 – 8:30 AM" ||
    saved[0]?.label === "Calculation Practice"
  ) {
    return true;
  }
  if (!saved.some((r) => Array.isArray(r?.subSlots) && r.subSlots.length > 0)) return true;
  return false;
}

function normalizeTemplateRows(rows) {
  if (!rows || !Array.isArray(rows) || isOldDefaultTemplate(rows)) {
    return SLOTS.map((s) => ({
      ...s,
      note: typeof s.note === "string" ? s.note : "",
      subSlots: Array.isArray(s.subSlots)
        ? s.subSlots.map((sub) => ({ ...sub, note: typeof sub.note === "string" ? sub.note : "" }))
        : [],
    }));
  }
  return rows.map((r, i) => {
    const fallback = i < TOTAL ? SLOTS[i] : null;
    const subSlots = Array.isArray(r.subSlots)
      ? r.subSlots.map((sub, sIdx) => ({
          id: sub.id || `sub_${i}_${sIdx}`,
          time: sub.time || "",
          note: typeof sub.note === "string" ? sub.note : "",
        }))
      : Array.isArray(fallback?.subSlots)
      ? fallback.subSlots.map((sub) => ({ ...sub, note: typeof sub.note === "string" ? sub.note : "" }))
      : [];
    return {
      ...r,
      id: r.id || fallback?.id || `slot_${i}`,
      time: r.time || fallback?.time || "",
      label: r.label || fallback?.label || "Goal",
      cat: r.cat != null ? r.cat : fallback?.cat || getCategoryForLabel(r.label),
      note: typeof r.note === "string" ? r.note : "",
      expandable: r.expandable !== undefined ? Boolean(r.expandable) : subSlots.length > 0,
      subSlots,
    };
  });
}

export default function Goals() {
  const today = getTodayKey();
  const [selected, setSelected] = useState(today);
  const [tick, setTick] = useState(0);

  const [template, setTemplate] = useState(() => normalizeTemplateRows(getGoalTemplate()));
  const [expandedRows, setExpandedRows] = useState(() => {
    // Keep all timing slots expanded always by default so user can manually minimize
    const init = {};
    for (let i = 0; i < 30; i++) {
      init[i] = true;
    }
    return init;
  });
  const [dayNotes, setDayNotes] = useState(() => getDayGoalNotes(today));
  const dayNotesRef = useRef(dayNotes);
  const selectedRef = useRef(selected);
  const pendingNoteWritesRef = useRef({});
  const noteSaveTimerRef = useRef(null);

  const flushPendingNotes = useCallback((targetDate) => {
    if (noteSaveTimerRef.current) {
      clearTimeout(noteSaveTimerRef.current);
      noteSaveTimerRef.current = null;
    }
    const pending = pendingNoteWritesRef.current;
    const keys = Object.keys(pending);
    if (keys.length === 0) return;
    pendingNoteWritesRef.current = {};
    for (const k of keys) {
      setDayGoalNote(targetDate, k, pending[k], true);
    }
    dispatchStorageChange("ssc_goal_daily_notes_v1");
    syncLocalNotificationsWithSW({ force: true });
  }, []);

  const refresh = useCallback(() => {
    setTick((t) => t + 1);
    setTemplate(normalizeTemplateRows(getGoalTemplate()));
    // Never overwrite note boxes from background storage events while the user is actively typing
    const activeEl = typeof document !== "undefined" ? document.activeElement : null;
    const isTypingInInput =
      activeEl && (activeEl.tagName === "TEXTAREA" || activeEl.tagName === "INPUT");
    if (!isTypingInInput && Object.keys(pendingNoteWritesRef.current).length === 0) {
      const freshNotes = getDayGoalNotes(selected);
      dayNotesRef.current = freshNotes;
      setDayNotes(freshNotes);
    }
  }, [selected]);

  // Sync fresh dayNotes whenever the selected date changes
  useEffect(() => {
    if (selectedRef.current !== selected) {
      flushPendingNotes(selectedRef.current);
      selectedRef.current = selected;
    }
    const freshNotes = getDayGoalNotes(selected);
    dayNotesRef.current = freshNotes;
    setDayNotes(freshNotes);
  }, [selected, flushPendingNotes]);

  const [draft, setDraft] = useState(null); // edit mode: array with optional _deleted
  const draftRef = useRef(null);
  const [savePrompt, setSavePrompt] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [clap, setClap] = useState(null);
  const [celebrate, setCelebrate] = useState(false);

  const [remindersEnabled, setRemindersEnabled] = useState(() => isGoalRemindersEnabled());
  const [permStatus, setPermStatus] = useState(() =>
    typeof Notification !== "undefined" ? Notification.permission : "default"
  );
  const [inIframe] = useState(() => isRunningInIframe());

  const activateGoalNotifications = async () => {
    unlockAlertAudio();
    setRemindersEnabled(true);
    setGoalRemindersEnabled(true);
    setAppNotificationsEnabled(true);
    const perm = await requestNotificationPermission().catch(() => permStatus);
    setPermStatus(perm);
    await registerServiceWorker().catch(() => null);
    if (perm === "granted") {
      await subscribeToWebPushAndSyncWithServer().catch(() => null);
      getFCMToken().catch(() => null);
      toast({
        title: "🔔 Goal Reminders & Background Push On",
        description: inIframe
          ? "Open Apex Surge in a full browser tab or install as an app to receive lock-screen alerts."
          : "You will get notifications for all daily goal slots, morning plan & evening check-in.",
      });
    } else if (perm === "denied") {
      toast({
        title: "⚠️ Browser Permission Blocked",
        description: "Allow Notifications in browser Site Settings so lock-screen reminders can arrive.",
      });
    } else {
      toast({
        title: "🔔 Goal Reminders On",
        description: "Allow the browser notification prompt to enable lock-screen alerts.",
      });
    }
    syncLocalNotificationsWithSW({ force: true, immediate: true });
    pollLocalRemindersNow();
  };

  const toggleReminders = async () => {
    const next = !remindersEnabled;
    if (next) {
      await activateGoalNotifications();
    } else {
      setRemindersEnabled(false);
      setGoalRemindersEnabled(false);
      syncLocalNotificationsWithSW({ force: true, immediate: true });
      toast({
        title: "🔕 Goal Reminders Off",
        description: "Reminders paused for daily goal start times.",
      });
    }
  };

  const nextUpcomingTrigger = useMemo(() => {
    if (!remindersEnabled) return null;
    try {
      const list = getTodayGoalTriggerSchedule();
      return list.find((item) => item && (item.state === "due" || item.state === "upcoming")) || null;
    } catch {
      return null;
    }
  }, [remindersEnabled, tick, template]);

  const handleExportPhoneAlarms = () => {
    const res = exportDailyGoalsToCalendarICS();
    if (res?.success) {
      toast({
        title: `📅 ${res.count} Daily Phone Alarms Exported`,
        description:
          "Open the downloaded .ics file to add recurring daily alerts to your phone Calendar — works even when the app is closed or mobile data is off.",
      });
    } else {
      toast({
        title: "No timed goals found",
        description: "Add start times to your daily goals before exporting phone alarms.",
      });
    }
  };

  useEffect(() => {
    const syncReminderToggle = () => {
      setRemindersEnabled(isGoalRemindersEnabled());
      if (typeof Notification !== "undefined") {
        setPermStatus(Notification.permission);
      }
    };
    window.addEventListener("ssc-storage", syncReminderToggle);
    window.addEventListener("focus", syncReminderToggle);
    return () => {
      window.removeEventListener("ssc-storage", syncReminderToggle);
      window.removeEventListener("focus", syncReminderToggle);
    };
  }, []);

  const dayState = useMemo(() => getDayGoals(selected), [selected, tick]);
  const customAll = useMemo(() => getAllCustomGoals(), [tick]);

  useEffect(() => {
    let debounceTimer;
    const handleStorageChange = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(refresh, 120);
    };
    window.addEventListener("ssc-storage", handleStorageChange);
    window.addEventListener("apex-storage-hydrated", refresh);
    window.addEventListener("apex-surge-restore-completed", refresh);
    return () => {
      clearTimeout(debounceTimer);
      flushPendingNotes(selectedRef.current);
      window.removeEventListener("ssc-storage", handleStorageChange);
      window.removeEventListener("apex-storage-hydrated", refresh);
      window.removeEventListener("apex-surge-restore-completed", refresh);
    };
  }, [refresh, flushPendingNotes]);

  const baseFor = useCallback(
    (date) => {
      const t = getGoalTemplateFor(date);
      if (!t || isOldDefaultTemplate(t)) return template;
      return normalizeTemplateRows(t);
    },
    [template]
  );

  const baseRows = useMemo(() => baseFor(selected), [baseFor, selected]);
  const customDay = customAll[selected] || [];

  const actionableBaseRows = baseRows.filter((r) => !isBreakRow(r));
  const actionableCustomRows = customDay.filter((g) => !isBreakRow(g));
  const selectedTotal = actionableBaseRows.length + actionableCustomRows.length;
  const selectedDone =
    baseRows.reduce((acc, r, i) => {
      if (!isBreakRow(r) && dayState[i] === true) return acc + 1;
      return acc;
    }, 0) + customDay.filter((g) => !isBreakRow(g) && g.done).length;

  function toggleExpandRow(idx) {
    setExpandedRows((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  }

  const anyExpandable = baseRows.some((r) => r.expandable && Array.isArray(r.subSlots) && r.subSlots.length > 0);
  const allExpanded = useMemo(() => {
    const expandableIndices = baseRows
      .map((r, i) => (r.expandable && Array.isArray(r.subSlots) && r.subSlots.length > 0 ? i : -1))
      .filter((i) => i >= 0);
    return expandableIndices.length > 0 && expandableIndices.every((i) => !!expandedRows[i]);
  }, [baseRows, expandedRows]);

  function toggleExpandAll() {
    const nextState = !allExpanded;
    const nextMap = {};
    baseRows.forEach((r, i) => {
      if (r.expandable && Array.isArray(r.subSlots) && r.subSlots.length > 0) {
        nextMap[i] = nextState;
      }
    });
    setExpandedRows(nextMap);
  }

  // Zero parent re-render while typing: AutoResizeTextarea manages its own keystroke state
  // while we persist changes in a ref and debounce storage writes.
  const handleDailyNoteChange = useCallback((noteKey, value) => {
    dayNotesRef.current = {
      ...dayNotesRef.current,
      [noteKey]: value,
    };
    pendingNoteWritesRef.current[noteKey] = value;
    const targetDate = selectedRef.current;
    if (noteSaveTimerRef.current) clearTimeout(noteSaveTimerRef.current);
    noteSaveTimerRef.current = setTimeout(() => {
      flushPendingNotes(targetDate);
    }, 220);
  }, [flushPendingNotes]);

  const handleDailyNoteBlur = useCallback((noteKey, value) => {
    dayNotesRef.current = {
      ...dayNotesRef.current,
      [noteKey]: value,
    };
    delete pendingNoteWritesRef.current[noteKey];
    flushPendingNotes(selectedRef.current);
    setDayGoalNote(selectedRef.current, noteKey, value, true);
    setDayNotes({ ...dayNotesRef.current });
    dispatchStorageChange("ssc_goal_daily_notes_v1");
    syncLocalNotificationsWithSW({ force: true });
  }, [flushPendingNotes]);

  const applyDraftNoteMutation = useCallback((noteKey, value) => {
    if (!draftRef.current) return;
    if (noteKey.startsWith("main_")) {
      const idx = Number(noteKey.slice(5));
      if (!Number.isNaN(idx) && draftRef.current[idx]) {
        draftRef.current[idx] = { ...draftRef.current[idx], note: value };
      }
    } else if (noteKey.startsWith("sub_")) {
      const parts = noteKey.split("_");
      const idx = Number(parts[1]);
      const sIdx = Number(parts[2]);
      if (!Number.isNaN(idx) && !Number.isNaN(sIdx) && draftRef.current[idx]) {
        const nextSubs = [...(draftRef.current[idx].subSlots || [])];
        if (nextSubs[sIdx]) {
          nextSubs[sIdx] = { ...nextSubs[sIdx], note: value };
          draftRef.current[idx] = { ...draftRef.current[idx], subSlots: nextSubs };
        }
      }
    }
  }, []);

  // Zero parent re-render while typing in Edit Template mode
  const handleTemplateNoteChange = useCallback(
    (noteKey, value) => {
      applyDraftNoteMutation(noteKey, value);
    },
    [applyDraftNoteMutation]
  );

  const handleTemplateNoteBlur = useCallback(
    (noteKey, value) => {
      applyDraftNoteMutation(noteKey, value);
    },
    [applyDraftNoteMutation]
  );

  function startEdit() {
    flushPendingNotes(selectedRef.current);
    const currentNotes = dayNotesRef.current || {};
    const initialDraft = baseRows.map((r, i) => {
      const mainKey = `main_${i}`;
      const effectiveMainNote = Object.prototype.hasOwnProperty.call(currentNotes, mainKey)
        ? currentNotes[mainKey]
        : r.note || "";
      return {
        ...r,
        note: effectiveMainNote,
        subSlots: Array.isArray(r.subSlots)
          ? r.subSlots.map((s, sIdx) => {
              const subKey = `sub_${i}_${sIdx}`;
              const effectiveSubNote = Object.prototype.hasOwnProperty.call(currentNotes, subKey)
                ? currentNotes[subKey]
                : s.note || "";
              return {
                ...s,
                note: effectiveSubNote,
              };
            })
          : [],
      };
    });
    draftRef.current = initialDraft;
    setDraft(initialDraft);
  }
  function cancelEdit() {
    draftRef.current = null;
    setDraft(null);
  }
  function updateDraft(i, field, value) {
    const base = draftRef.current || draft || [];
    const next = base.map((r, idx) => (idx === i ? { ...r, [field]: value } : r));
    draftRef.current = next;
    setDraft(next);
  }
  function updateDraftSubSlot(i, sIdx, value) {
    const base = draftRef.current || draft || [];
    const next = base.map((r, idx) => {
      if (idx !== i) return r;
      const nextSubs = [...(r.subSlots || [])];
      nextSubs[sIdx] = { ...nextSubs[sIdx], time: value };
      return { ...r, subSlots: nextSubs };
    });
    draftRef.current = next;
    setDraft(next);
  }
  function addDraftSubSlot(i) {
    const base = draftRef.current || draft || [];
    const next = base.map((r, idx) => {
      if (idx !== i) return r;
      const nextSubs = [
        ...(r.subSlots || []),
        { id: `sub_${i}_${Date.now()}`, time: "New 30m slot", note: "" },
      ];
      return { ...r, expandable: true, subSlots: nextSubs };
    });
    draftRef.current = next;
    setDraft(next);
    setExpandedRows((prev) => ({ ...prev, [i]: true }));
  }
  function deleteDraftSubSlot(i, sIdx) {
    const base = draftRef.current || draft || [];
    const next = base.map((r, idx) => {
      if (idx !== i) return r;
      const nextSubs = (r.subSlots || []).filter((_, j) => j !== sIdx);
      return { ...r, expandable: nextSubs.length > 0, subSlots: nextSubs };
    });
    draftRef.current = next;
    setDraft(next);
  }
  function deleteDraft(i) {
    const base = draftRef.current || draft || [];
    const next = base.map((r, idx) => (idx === i ? { ...r, _deleted: true } : r));
    draftRef.current = next;
    setDraft(next);
  }
  function insertDraftAfter(i) {
    const base = draftRef.current || draft || [];
    const arr = [...base];
    arr.splice(i + 1, 0, {
      id: `custom_${Date.now()}`,
      time: "—",
      label: "New goal",
      cat: null,
      custom: true,
      note: "",
      expandable: false,
      subSlots: [],
    });
    draftRef.current = arr;
    setDraft(arr);
  }
  function addDraftRow() {
    const base = draftRef.current || draft || [];
    const next = [
      ...base,
      {
        id: `custom_${Date.now()}`,
        time: "—",
        label: "New goal",
        cat: null,
        custom: true,
        note: "",
        expandable: false,
        subSlots: [],
      },
    ];
    draftRef.current = next;
    setDraft(next);
    toast.success("✓ Goal row added");
  }
  function resetDefaultTemplate() {
    const cleanDefault = SLOTS.map((s) => ({
      ...s,
      note: "",
      subSlots: Array.isArray(s.subSlots) ? s.subSlots.map((sub) => ({ ...sub, note: "" })) : [],
    }));
    pushGoalTemplateVersion(selected, cleanDefault);
    setTemplate(cleanDefault);
    setDayOverrides(selected, null);
    clearDayGoalTemplateNotes(selected);
    const freshNotes = getDayGoalNotes(selected);
    dayNotesRef.current = freshNotes;
    setDayNotes(freshNotes);
    draftRef.current = null;
    setDraft(null);
    setSavePrompt(false);
    toast.success("✓ Reset to default SSC schedule");
    syncLocalNotificationsWithSW({ force: true, immediate: true });
    pollLocalRemindersNow();
    refresh();
  }
  function deleteCustomDay(id) {
    setConfirmDelete({
      title: "Delete Goal",
      message: "Are you sure you want to delete this goal?",
      action: () => {
        deleteCustomGoal(selected, id);
        toast.success("✓ Goal deleted");
        syncLocalNotificationsWithSW({ force: true, immediate: true });
        refresh();
      },
    });
  }

  function handleToggleRow(r, e) {
    if (isBreakRow(r.row)) return;
    const wasDone = r.kind === "custom-day" ? !!r.done : !!dayState[r.idx];
    if (r.kind === "custom-day") toggleCustomGoal(selected, r.id);
    else toggleGoal(selected, r.idx);
    syncLocalNotificationsWithSW({ force: true });
    refresh();
    if (!wasDone) {
      const rect = e.currentTarget.getBoundingClientRect();
      setClap({ x: rect.left + rect.width / 2, y: rect.top, key: Date.now() });
      setTimeout(() => setClap(null), 1000);
      const nextDone = selectedDone + 1;
      if (nextDone >= selectedTotal && selectedTotal > 0) setCelebrate(true);
    }
  }

  function handleToggleSubSlot(slotIdx, subIdx, totalSubs, e) {
    const subKey = `sub_${slotIdx}_${subIdx}`;
    const wasSubDone = !!dayState[subKey];
    const wasParentDone = !!dayState[slotIdx];
    toggleSubGoal(selected, slotIdx, subIdx, totalSubs);
    syncLocalNotificationsWithSW({ force: true });
    refresh();
    if (!wasSubDone) {
      const rect = e.currentTarget.getBoundingClientRect();
      setClap({ x: rect.left + rect.width / 2, y: rect.top, key: Date.now() });
      setTimeout(() => setClap(null), 900);
      if (!wasParentDone) {
        // Check if this completed the parent slot
        let completedSubs = 0;
        for (let i = 0; i < totalSubs; i++) {
          if (i === subIdx || dayState[`sub_${slotIdx}_${i}`]) completedSubs++;
        }
        if (completedSubs === totalSubs) {
          const nextDone = selectedDone + 1;
          if (nextDone >= selectedTotal && selectedTotal > 0) setCelebrate(true);
        }
      }
    }
  }

  function commitSave(mode) {
    const sourceDraft = draftRef.current || draft || [];
    const deletedIdxs = sourceDraft.map((r, i) => (r._deleted ? i : -1)).filter((i) => i >= 0);
    const cleaned = sourceDraft
      .filter((r) => !r._deleted)
      .map(({ id, time, label, cat, custom, note, expandable, subSlots }) => {
        const cleanedSubs = Array.isArray(subSlots)
          ? subSlots.map((sub, sIdx) => ({
              id: sub.id || `sub_${sIdx}`,
              time: sub.time || "",
              note: typeof sub.note === "string" ? sub.note : "",
            }))
          : [];
        return {
          id,
          time,
          label,
          cat,
          custom,
          note: typeof note === "string" ? note : "",
          expandable: Boolean(expandable && cleanedSubs.length > 0),
          subSlots: cleanedSubs,
        };
      });
    clearDayGoalTemplateNotes(selected);
    if (mode === "today") {
      shiftDayTicks(selected, deletedIdxs);
      setDayOverrides(selected, cleaned);
    } else {
      for (const idx of [...deletedIdxs].sort((a, b) => b - a)) deleteGoalSlot(idx, selected);
      pushGoalTemplateVersion(selected, cleaned);
      setTemplate(cleaned);
      setDayOverrides(selected, null);
    }
    const freshNotes = getDayGoalNotes(selected);
    dayNotesRef.current = freshNotes;
    setDayNotes(freshNotes);
    dispatchStorageChange("ssc_goal_daily_notes_v1");
    syncLocalNotificationsWithSW({ force: true, immediate: true });
    pollLocalRemindersNow();
    toast.success("✓ Goals template saved");
    refresh();
    draftRef.current = null;
    setDraft(null);
    setSavePrompt(false);
  }

  // Rows to render
  const editMode = draft !== null;
  const tplRows = editMode
    ? draft
        .map((r, i) => (r._deleted ? null : { kind: "tpl", idx: i, row: r, editable: true, deletable: true }))
        .filter(Boolean)
    : baseRows.map((r, i) => ({ kind: "tpl", idx: i, row: r, editable: false, deletable: false }));
  const customRows = customDay.map((g) =>
    editMode
      ? { kind: "custom-day", id: g.id, row: { time: g.time, label: g.label }, editable: false, deletable: true }
      : {
          kind: "custom-day",
          id: g.id,
          row: { time: g.time, label: g.label },
          done: g.done,
          editable: false,
          deletable: false,
        }
  );

  return (
    <PullToRefresh onRefresh={refresh}>
      <div className="max-w-2xl mx-auto px-4 sm:px-5 py-3 md:py-6 space-y-4">
        {/* Schedule for selected day */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const d = new Date(selected + "T12:00:00");
                  d.setDate(d.getDate() - 1);
                  setSelected(d.toISOString().slice(0, 10));
                }}
                className="p-1.5 rounded-lg hover:bg-accent text-foreground transition-colors cursor-pointer border border-border/60 bg-card shadow-2xs"
                title="Previous Day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="px-2 py-0.5">
                <p className="text-sm font-bold tracking-tight text-foreground">
                  {new Date(selected + "T12:00:00").toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const d = new Date(selected + "T12:00:00");
                  d.setDate(d.getDate() + 1);
                  setSelected(d.toISOString().slice(0, 10));
                }}
                className="p-1.5 rounded-lg hover:bg-accent text-foreground transition-colors cursor-pointer border border-border/60 bg-card shadow-2xs"
                title="Next Day"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              {selected !== today && (
                <button
                  type="button"
                  onClick={() => setSelected(today)}
                  className="text-[11px] font-bold text-primary hover:underline px-2 py-1 rounded-md bg-primary/10 cursor-pointer ml-1"
                >
                  Today
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {anyExpandable && !editMode && (
                <button
                  type="button"
                  onClick={toggleExpandAll}
                  className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground px-2 py-1 rounded-md border border-border bg-card transition-colors cursor-pointer"
                  title={allExpanded ? "Collapse all 30-min rows" : "Expand all 30-min rows"}
                >
                  {allExpanded ? (
                    <>
                      <Minimize2 className="w-3 h-3" />
                      <span>Collapse All</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3 h-3" />
                      <span>Expand All</span>
                    </>
                  )}
                </button>
              )}
              <span className="text-xs font-bold tabular-nums px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                {selectedDone}/{selectedTotal} done
              </span>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-300 dark:border-border shadow-md bg-card">
            {/* Top Header Banner */}
            <div className="relative bg-gradient-to-r from-[#163269] via-[#1d4187] to-[#163269] text-white font-bold py-2.5 text-xs tracking-wide flex items-center justify-between px-3.5">
              <div className="flex items-center gap-2">
                <span className="tracking-wider text-[11px] sm:text-xs font-extrabold">★ DAILY GOAL SCHEDULE ★</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleReminders}
                  className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                    remindersEnabled
                      ? "bg-emerald-500/25 text-emerald-100 border border-emerald-400/40"
                      : "bg-white/10 text-white/65 hover:bg-white/15"
                  }`}
                  title={remindersEnabled ? "Click to turn off goal reminders" : "Click to turn on goal reminders"}
                >
                  <Bell className={`w-3 h-3 ${remindersEnabled ? "text-emerald-300" : "text-white/50"}`} />
                  <span>{remindersEnabled ? "Reminders On" : "Reminders Off"}</span>
                </button>

                {editMode ? (
                  <>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 px-2 py-1 text-[10px] font-semibold cursor-pointer"
                      title="Cancel editing"
                    >
                      <X className="w-3 h-3" /> Cancel
                    </button>
                    <button
                      type="button"
                      onClick={resetDefaultTemplate}
                      className="flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 px-2 py-1 text-[10px] font-semibold cursor-pointer"
                      title="Reset to default SSC template"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setSavePrompt(true)}
                      className="flex items-center gap-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white px-2.5 py-1 text-[10px] font-bold shadow-xs cursor-pointer"
                    >
                      <Check className="w-3 h-3" /> Save
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={startEdit}
                    className="flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 px-2.5 py-1 text-[10px] font-semibold cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> Edit Template
                  </button>
                )}
              </div>
            </div>

            {remindersEnabled && (permStatus !== "granted" || inIframe) && (
              <div className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800/60 px-3 py-2 flex items-center justify-between gap-2 text-[11px] text-amber-900 dark:text-amber-100">
                <div className="flex items-center gap-1.5 min-w-0">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="truncate font-medium">
                    {inIframe
                      ? "Open in full browser tab or Install App for lock-screen goal notifications."
                      : permStatus === "denied"
                      ? "Notifications blocked in browser settings — allow Notifications in address bar icon."
                      : "Grant notification permission so daily goal alerts ring outside the app."}
                  </span>
                </div>
                {inIframe && typeof window !== "undefined" ? (
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground px-2.5 py-1 text-[10px] font-bold shrink-0"
                  >
                    Open Full Tab
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  permStatus !== "denied" && (
                    <button
                      type="button"
                      onClick={activateGoalNotifications}
                      className="rounded-md bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1 text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      Allow Now
                    </button>
                  )
                )}
              </div>
            )}

            {remindersEnabled && (
              <div className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-border px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-700 dark:text-slate-200">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Bell className="w-3.5 h-3.5 text-blue-700 dark:text-blue-300 shrink-0" />
                  <span className="truncate font-medium">
                    {nextUpcomingTrigger
                      ? `Next alert: ${nextUpcomingTrigger.time12} · ${nextUpcomingTrigger.label}`
                      : "All today's goal alerts scheduled — resets daily"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleExportPhoneAlarms}
                  className="inline-flex items-center gap-1 rounded-md bg-[#1d4187]/10 dark:bg-blue-400/20 hover:bg-[#1d4187]/20 dark:hover:bg-blue-400/30 text-[#163269] dark:text-blue-100 border border-[#1d4187]/20 dark:border-blue-400/30 px-2 py-1 text-[10px] font-bold shrink-0 cursor-pointer transition-colors"
                  title="Download recurring daily calendar alarms (.ics) so your phone alerts you even when closed or offline"
                >
                  <CalendarPlus className="w-3 h-3" />
                  <span>Phone Alarms (.ics)</span>
                </button>
              </div>
            )}

            {/* Table Column Headers */}
            <div className="grid grid-cols-[34%_66%] sm:grid-cols-[30%_70%] bg-[#254b96] text-white text-[11px] font-bold tracking-wide uppercase">
              <div className="px-3 py-2 flex items-center gap-1.5 border-r border-white/25">
                <Clock className="w-3.5 h-3.5 opacity-90" /> TIME SLOT
              </div>
              <div className="px-3 py-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 opacity-90" /> SUBJECT &amp; DAILY PLAN
                </span>
              </div>
            </div>

            {/* Rows */}
            <div className="divide-y divide-slate-200/80">
              {[...tplRows, ...customRows].map((r, i) => {
                const { bg, subBg, border, badge, Icon } = rowStyle(r.row);
                const isBreak = isBreakRow(r.row);
                const subSlots = Array.isArray(r.row.subSlots) ? r.row.subSlots : [];
                const isExpandable = Boolean(r.kind === "tpl" && (r.row.expandable || subSlots.length > 0));
                const isExpanded = Boolean(isExpandable && expandedRows[r.idx]);
                const done = !isBreak && (r.kind === "custom-day" ? !!r.done : !!dayState[r.idx]);

                // Count completed sub-slots and filled daily text notes for this block
                const subDoneCount = isExpandable
                  ? subSlots.reduce((acc, _, sIdx) => (dayState[`sub_${r.idx}_${sIdx}`] ? acc + 1 : acc), 0)
                  : 0;
                const mainNoteKey = r.kind === "custom-day" ? `custom_${r.id}` : `main_${r.idx}`;
                const mainNoteVal = editMode
                  ? r.row.note || ""
                  : Object.prototype.hasOwnProperty.call(dayNotes, mainNoteKey)
                  ? dayNotes[mainNoteKey]
                  : r.row.note || "";

                return (
                  <div key={r.kind === "custom-day" ? `c_${r.id}` : `t_${r.idx}_${i}`} style={{ backgroundColor: bg }}>
                    {/* Main Subject Row */}
                    <div className="grid grid-cols-[34%_66%] sm:grid-cols-[30%_70%] text-xs items-stretch">
                      {/* Time Column */}
                      <div className="px-2.5 sm:px-3 py-2.5 flex items-center font-semibold text-slate-800 border-r border-black/10">
                        {editMode && r.editable ? (
                          <input
                            value={r.row.time}
                            onChange={(e) => updateDraft(r.idx, "time", e.target.value)}
                            className="w-full bg-white/90 rounded-md px-2 py-1 outline-none text-[11px] font-semibold text-slate-900 border border-slate-300 focus:border-blue-600"
                            placeholder="e.g. 9:00 – 12:00 PM"
                          />
                        ) : (
                          <div className="flex flex-col min-w-0">
                            <span className="text-[11px] sm:text-xs font-bold text-slate-800 leading-snug">
                              {r.row.time}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Subject & Action Column */}
                      <div className="px-2.5 sm:px-3 py-2 flex items-center gap-2 text-slate-900 min-w-0">
                        <div className="w-6 h-6 rounded-lg bg-white/75 border border-black/5 flex items-center justify-center flex-shrink-0 shadow-2xs">
                          <Icon className="w-3.5 h-3.5 text-slate-800" />
                        </div>

                        {editMode && r.editable ? (
                          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <input
                                value={r.row.label}
                                onChange={(e) => updateDraft(r.idx, "label", e.target.value)}
                                className="flex-1 min-w-0 bg-white/90 rounded-md px-2 py-1 outline-none text-[11px] font-bold text-slate-900 border border-slate-300 focus:border-blue-600"
                                placeholder="Subject name"
                              />
                              <button
                                type="button"
                                onClick={() => addDraftSubSlot(r.idx)}
                                className="px-1.5 py-1 rounded-md bg-blue-600/10 hover:bg-blue-600/20 text-blue-800 text-[10px] font-semibold flex-shrink-0 cursor-pointer"
                                title="Add 30-min sub-row"
                              >
                                +30m
                              </button>
                            </div>
                            {!isExpandable && !isBreak && (
                              <div className="w-full min-w-0">
                                <AutoResizeTextarea
                                  noteKey={mainNoteKey}
                                  modeKey="tpl"
                                  value={mainNoteVal}
                                  onNoteChange={handleTemplateNoteChange}
                                  onNoteBlur={handleTemplateNoteBlur}
                                  placeholder="Template plan text (repeats daily, editable each day)..."
                                  isDone={false}
                                  className="w-full shadow-2xs"
                                />
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <span
                                onClick={() => isExpandable && toggleExpandRow(r.idx)}
                                className={`font-extrabold text-xs sm:text-[13px] tracking-tight ${
                                  isExpandable ? "cursor-pointer hover:underline" : ""
                                } ${done ? "line-through text-slate-500" : "text-slate-900"}`}
                              >
                                {r.row.label}
                              </span>
                              {isExpandable && (
                                <span
                                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border tabular-nums ${badge}`}
                                >
                                  {subDoneCount}/{subSlots.length}
                                </span>
                              )}
                            </div>

                            {/* For non-expandable rows (Calculation 8:30-9:00 & Mock 8:30-10:30), provide vertical multiline pointwise textarea */}
                            {!isExpandable && !isBreak && (
                              <div className="flex-1 min-w-0">
                                <AutoResizeTextarea
                                  noteKey={mainNoteKey}
                                  modeKey={selected}
                                  value={mainNoteVal}
                                  onNoteChange={handleDailyNoteChange}
                                  onNoteBlur={handleDailyNoteBlur}
                                  placeholder=""
                                  isDone={done}
                                  className="w-full shadow-2xs"
                                />
                              </div>
                            )}
                          </div>
                        )}

                        {/* Maximize / Expand Arrow Button for 30-min Sub-Rows */}
                        {isExpandable && (
                          <button
                            type="button"
                            onClick={() => toggleExpandRow(r.idx)}
                            className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-bold transition-all flex-shrink-0 cursor-pointer shadow-2xs ${
                              isExpanded
                                ? "bg-slate-800 text-white border-slate-800"
                                : "bg-white/85 hover:bg-white text-slate-800 border-black/15"
                            }`}
                            title={isExpanded ? "Minimize 30-minute rows" : "Maximize 30-minute rows"}
                            aria-expanded={isExpanded}
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="w-3.5 h-3.5 stroke-[2.5]" />
                                <span className="hidden sm:inline">Minimize</span>
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3.5 h-3.5 stroke-[2.5]" />
                                <span className="hidden sm:inline">30m Slots</span>
                              </>
                            )}
                          </button>
                        )}

                        {/* Edit / Delete or Completion Checkbox */}
                        {editMode ? (
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {r.kind === "tpl" && (
                              <button
                                type="button"
                                onClick={() => insertDraftAfter(r.idx)}
                                className="p-1 rounded-md hover:bg-black/10 flex-shrink-0 cursor-pointer"
                                title="Add row below"
                              >
                                <Plus className="w-3.5 h-3.5 text-slate-700" />
                              </button>
                            )}
                            {r.deletable ? (
                              <button
                                type="button"
                                onClick={() => (r.kind === "custom-day" ? deleteCustomDay(r.id) : deleteDraft(r.idx))}
                                className="p-1 rounded-md hover:bg-rose-500/15 flex-shrink-0 cursor-pointer"
                                title="Delete row"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                              </button>
                            ) : (
                              <span className="w-5 flex-shrink-0" />
                            )}
                          </div>
                        ) : isBreak ? (
                          <span className="w-5 flex-shrink-0" />
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => handleToggleRow(r, e)}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 transition-all cursor-pointer ${
                              done
                                ? "bg-emerald-500 border-emerald-600 text-white shadow-2xs"
                                : "border-slate-400 bg-white/85 hover:border-emerald-500"
                            }`}
                            title={done ? "Completed" : "Mark completed"}
                          >
                            {done && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Expandable 30-Minute Sub-Rows */}
                    {isExpandable && (isExpanded || editMode) && (
                      <div className="overflow-hidden">
                        <div
                          className="border-t divide-y divide-black/5"
                          style={{ backgroundColor: subBg, borderColor: border }}
                        >
                            {subSlots.map((sub, sIdx) => {
                              const subNoteKey = `sub_${r.idx}_${sIdx}`;
                              const subNoteVal = editMode
                                ? sub.note || ""
                                : Object.prototype.hasOwnProperty.call(dayNotes, subNoteKey)
                                ? dayNotes[subNoteKey]
                                : sub.note || "";
                              const isSubDone = Boolean(dayState[subNoteKey]);

                              return (
                                <div
                                  key={sub.id || sIdx}
                                  className="grid grid-cols-[34%_66%] sm:grid-cols-[30%_70%] text-[11px] items-center"
                                >
                                  {/* Half-hour Time Slot (Template) - Neat, no bullet dots */}
                                  <div className="px-2.5 sm:px-3 py-2 pl-3 sm:pl-4 flex items-center font-semibold text-slate-700 border-r border-black/10">
                                    {editMode && r.editable ? (
                                      <input
                                        value={sub.time}
                                        onChange={(e) => updateDraftSubSlot(r.idx, sIdx, e.target.value)}
                                        className="w-full bg-white rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-800 border border-slate-300 outline-none focus:border-blue-600"
                                      />
                                    ) : (
                                      <span className="truncate font-semibold text-slate-700">{sub.time}</span>
                                    )}
                                  </div>

                                  {/* Daily Editable Plain Text Box (Template default + editable per day) + Sub-row Check */}
                                  <div className="px-2.5 sm:px-3 py-1.5 flex items-start gap-2">
                                    <div className="flex-1 min-w-0">
                                      <AutoResizeTextarea
                                        noteKey={subNoteKey}
                                        modeKey={editMode ? "tpl" : selected}
                                        value={subNoteVal}
                                        onNoteChange={editMode ? handleTemplateNoteChange : handleDailyNoteChange}
                                        onNoteBlur={editMode ? handleTemplateNoteBlur : handleDailyNoteBlur}
                                        placeholder={editMode ? "Template text (repeats daily, editable each day)..." : ""}
                                        isDone={!editMode && isSubDone}
                                        className="w-full"
                                      />
                                    </div>

                                    {editMode ? (
                                      <button
                                        type="button"
                                        onClick={() => deleteDraftSubSlot(r.idx, sIdx)}
                                        className="p-1 rounded hover:bg-rose-500/15 text-rose-500 flex-shrink-0 cursor-pointer mt-1"
                                        title="Remove 30m slot"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={(e) => handleToggleSubSlot(r.idx, sIdx, subSlots.length, e)}
                                        className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-all cursor-pointer mt-1.5 ${
                                          isSubDone
                                            ? "bg-emerald-500 border-emerald-600 text-white"
                                            : "border-slate-400 bg-white hover:border-emerald-500"
                                        }`}
                                        title={isSubDone ? "30m slot done" : "Mark 30m slot done"}
                                      >
                                        {isSubDone && <Check className="w-3 h-3" strokeWidth={3} />}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer - only shown in edit mode */}
            {editMode && (
              <div className="bg-slate-50 px-3 py-2 border-t border-slate-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={addDraftRow}
                  className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add subject row
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Save-options prompt when finishing template edit */}
      {savePrompt && (
        <div
          className="fixed inset-0 z-[160] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSavePrompt(false)}
        >
          <div
            className="bg-card rounded-2xl border border-border w-full max-w-sm p-4 space-y-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm font-semibold">Apply template changes to…</p>
            <p className="text-[11px] text-muted-foreground">
              &ldquo;This day only&rdquo; changes just{" "}
              {new Date(selected + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}.
              &ldquo;All days&rdquo; updates the template from today onward.
            </p>
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => commitSave("today")}
                className="h-10 rounded-lg border border-primary/40 bg-primary/10 text-primary text-sm font-medium cursor-pointer"
              >
                This day only
              </button>
              <button
                onClick={() => commitSave("all")}
                className="h-10 rounded-lg bg-primary text-primary-foreground text-sm font-medium cursor-pointer"
              >
                All days (template)
              </button>
              <button
                onClick={() => setSavePrompt(false)}
                className="h-10 rounded-lg border border-border text-sm font-medium hover:bg-accent cursor-pointer"
              >
                Keep editing
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="bg-card rounded-2xl border border-border p-5 max-w-sm w-full space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <h3 className="font-semibold text-base text-foreground">{confirmDelete.title || "Confirm Delete"}</h3>
              <p className="text-xs text-muted-foreground">
                {confirmDelete.message || "Are you sure you want to delete this goal?"}
              </p>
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

      {clap &&
        ["🎉", "✨", "🌟", "💫"].map((emo, i) => (
          <span
            key={`${clap.key}-${i}`}
            className="fixed z-[150] pointer-events-none text-xl animate-bounce"
            style={{ left: clap.x - 10 + (i - 1.5) * 18, top: clap.y - 36 }}
          >
            {emo}
          </span>
        ))}
      <CelebrationOverlay
        show={celebrate}
        message="All goals done! 🎯"
        subtitle="Every daily goal complete 🎉"
        onDone={() => setCelebrate(false)}
      />
    </PullToRefresh>
  );
}
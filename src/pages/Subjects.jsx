import { useState, useEffect, useRef, useMemo, useCallback, memo, Suspense } from "react";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { Plus, ChevronRight, BookOpen, List, Check, Pencil, Trash2, Repeat } from "lucide-react";
import { Link } from "react-router-dom";
import { SSC_SUBJECTS, SUBJECT_COLORS, getColor, formatHours, getSyllabus, syllabusTopicCount, getSubjects, updateSubject, deleteCustomSubject, loadCustomSyllabusFromStorage } from "@/lib/studyUtils";
import {
  ensureDefaults,
  getTodayTasks,
  addTask,
  toggleTask,
  deleteTask,
  toggleTaskRepeat,
  getSessions,
  runDailyReset,
  getSyllabusProgress,
} from "@/lib/storage";
import { TaskRow } from "@/components/TaskRow";
import { PullToRefresh } from "@/components/PullToRefresh";
import { SubjectQuestionSearch } from "@/components/SubjectQuestionSearch";
import { scheduleTaskBackgroundNotification, requestNotificationPermission } from "@/lib/notifications";
import { syncLocalNotificationsWithSW, pollLocalRemindersNow } from "@/utils/localReminderEngine";

const AddSubjectModal = lazyWithRetry(() => import("@/components/AddSubjectModal").then((m) => ({ default: m.AddSubjectModal })));

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTimer } from "@/lib/TimerContext";
import { toast } from "@/components/ui/use-toast";

export default function Subjects() {
  const [activeSubject, setActiveSubject] = useState(SSC_SUBJECTS?.[0]?.id || "maths");
  const [tasks, setTasks] = useState([]);
  const [, setProgress] = useState(() => getSyllabusProgress("cgl") || {});
  const [subjectTimes, setSubjectTimes] = useState({});
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState("study");
  const [newReminder, setNewReminder] = useState("");
  const [newRepeat, setNewRepeat] = useState(false);
  const [newTopic, setNewTopic] = useState("");
  const [showTopicPicker, setShowTopicPicker] = useState(false);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [selectedHeading, setSelectedHeading] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [renameId, setRenameId] = useState(null);
  const [renameText, setRenameText] = useState("");
  const [renameColor, setRenameColor] = useState("violet");
  const longPressTimer = useRef(null);
  const { activeTask = null } = useTimer() || {};
  const [topicContext, setTopicContext] = useState(null);

  const refresh = useCallback(() => {
    const rawTasks = getTodayTasks();
    setTasks(Array.isArray(rawTasks) ? rawTasks : []);
    setProgress(getSyllabusProgress("cgl") || {});
    const rawSessions = getSessions();
    const sessions = Array.isArray(rawSessions) ? rawSessions : [];
    const rawSubjects = getSubjects();
    const allSubjectsList = Array.isArray(rawSubjects) ? rawSubjects : [];
    const times = {};
    for (const s of sessions) {
      if (!s || s.session_type === "break") continue;
      const sSubId = String(s?.subject_id || "").toLowerCase();
      const sSubName = String(s?.subject_name || s?.subjectName || "").toLowerCase();
      let matched = allSubjectsList.find((sub) => String(sub?.id || "").toLowerCase() === sSubId);
      if (!matched) {
        matched = allSubjectsList.find((sub) => {
          const subNameLower = String(sub?.name || "").toLowerCase();
          const subShortLower = String(sub?.short || "").toLowerCase();
          return (subNameLower && sSubName === subNameLower) || (subShortLower && sSubName === subShortLower) || (subNameLower && sSubId === subNameLower);
        });
      }
      if (matched?.id) {
        times[matched.id] = (times[matched.id] || 0) + (Number(s?.duration_seconds) || 0);
      } else if (s?.subject_id) {
        times[s.subject_id] = (times[s.subject_id] || 0) + (Number(s?.duration_seconds) || 0);
      }
    }
    setSubjectTimes(times);
  }, []);

  function handleSaveRename() {
    if (renameText.trim() && renameId) {
      updateSubject(renameId, renameText.trim(), renameColor);
      setRenameId(null);
      refresh();
      toast.success("✓ Subject updated");
    }
  }

  function handleDeleteSubject(id) {
    setConfirmDelete({
      title: "Delete Subject",
      message: "Are you sure you want to delete this custom subject? This action cannot be undone.",
      action: () => {
        deleteCustomSubject(id);
        setActiveSubject(SSC_SUBJECTS[0].id);
        toast.success("✓ Subject deleted");
        refresh();
      },
    });
  }

  // Resolve the parent syllabus heading for a task's topic so the contextual
  // path "[Parent Heading] - Topics" can be rendered at the top.
  const resolveParentHeading = useCallback((subjectId, topicStr) => {
    if (!topicStr) return null;
    const syl = getSyllabus(subjectId);
    const parts = topicStr.split(" - ");
    const topicName = (parts.length > 1 ? parts[parts.length - 1] : topicStr).trim();
    for (const h of syl) {
      if (h.topics.some((t) => t.toLowerCase() === topicName.toLowerCase())) return h.title;
    }
    for (const h of syl) {
      if (h.topics.some((t) => topicName.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(topicName.toLowerCase()))) return h.title;
    }
    return parts.length > 1 ? parts[0] : null;
  }, []);

  const handleTopicClick = useCallback((task) => {
    const heading = resolveParentHeading(task.subject_id, task.topic || task.title);
    if (heading) setTopicContext(heading);
  }, [resolveParentHeading]);

  useEffect(() => {
    ensureDefaults();
    runDailyReset();
    refresh();
    loadCustomSyllabusFromStorage().then(refresh).catch(() => {});
    
    let debounceTimer;
    const handleStorage = (e) => {
      const key = e?.detail?.key;
      const keys = e?.detail?.keys;
      if (
        key &&
        !key.includes("session") &&
        !key.includes("task") &&
        !key.includes("syllabus") &&
        !key.includes("cpo_topic") &&
        !key.includes("selected_exam") &&
        !keys?.some(k => k.includes("session") || k.includes("task") || k.includes("syllabus") || k.includes("cpo_topic") || k.includes("selected_exam"))
      ) {
        return;
      }
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(refresh, 80);
    };

    window.addEventListener("ssc-storage", handleStorage);
    window.addEventListener("apex-storage-hydrated", refresh);
    window.addEventListener("apex-surge-restore-completed", refresh);
    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener("ssc-storage", handleStorage);
      window.removeEventListener("apex-storage-hydrated", refresh);
      window.removeEventListener("apex-surge-restore-completed", refresh);
    };
  }, [refresh]);

  // refresh when a timer ends (activeTask becomes null)
  useEffect(() => {
    if (!activeTask) refresh();
  }, [activeTask, refresh]);

  const rawAllSubjects = getSubjects();
  const allSubjects = Array.isArray(rawAllSubjects) ? rawAllSubjects : [];
  const subject =
    allSubjects.find((s) => s?.id === activeSubject) ||
    allSubjects[0] || { id: activeSubject || "maths", name: "Subject", short: "Subject", color: "violet" };
  const subjectTasks = useMemo(
    () =>
      (Array.isArray(tasks) ? tasks : [])
        .filter((t) => t?.subject_id === activeSubject)
        .sort((a, b) => {
          if (a?.reminder_time && b?.reminder_time) return String(a.reminder_time).localeCompare(String(b.reminder_time));
          if (a?.reminder_time) return -1;
          if (b?.reminder_time) return 1;
          return 0;
        }),
    [tasks, activeSubject]
  );

  function startLongPress() {
    longPressTimer.current = setTimeout(() => setShowTopicPicker(true), 500);
  }
  function cancelLongPress() {
    if (longPressTimer.current) { clearTimeout(longPressTimer.current); longPressTimer.current = null; }
  }
  function pickTopic(heading, topic) {
    const cleanHeading = heading.replace(/^[IVXLCDM]+\.\s*/, "").trim();
    const shortHeading = cleanHeading.slice(0, 4);
    const shortTopic = topic.trim().split(/\s+/).slice(0, 3).join(" ");
    setNewTitle(`${shortHeading} - ${shortTopic}`);
    setNewTopic(topic);
    setTopicContext(heading);
    setShowTopicPicker(false);
    setSelectedHeading(null);
  }
  function handleAdd() {
    if (!newTitle.trim()) return;
    const topic = newTopic || newTitle.trim();
    const task = addTask(newTitle.trim(), activeSubject, newType, topic, newReminder || null, newRepeat);
    if (newReminder) {
      requestNotificationPermission();
      scheduleTaskBackgroundNotification(task);
      syncLocalNotificationsWithSW({ syncFirestore: true, force: true, immediate: true });
      pollLocalRemindersNow();
    }
    toast.success("✓ Saved successfully");
    setNewTitle("");
    setNewTopic("");
    setNewReminder("");
    setNewRepeat(false);
    refresh();
  }

  const handleAddQuickTask = useCallback(({ title, type, topic, subject_id }) => {
    addTask(title, subject_id || activeSubject, type || "quiz", topic);
    toast.success("✓ Task added to today");
    refresh();
  }, [activeSubject, refresh]);

  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const handleToggle = useCallback((id) => {
    toggleTask(id);
    refresh();
  }, [refresh]);

  const handleDelete = useCallback((id) => {
    setConfirmDelete({
      title: "Delete Task",
      message: "Are you sure you want to delete this task?",
      action: () => {
        deleteTask(id);
        toast.success("✓ Task deleted");
        refresh();
      },
    });
  }, [refresh]);

  const handleToggleRepeat = useCallback((id) => {
    toggleTaskRepeat(id);
    refresh();
  }, [refresh]);

  return (
    <PullToRefresh onRefresh={refresh}>
    <div className="max-w-2xl mx-auto px-5 py-3 md:py-6 space-y-3">
      {/* Subject selector - dynamic grid accommodating all subjects + tiny Add Subject icon button */}
      <div className={`grid gap-1.5 w-full ${allSubjects.length + 1 <= 5 ? "grid-cols-5" : "grid-cols-4 sm:grid-cols-5 md:grid-cols-6"}`}>
        {allSubjects.map((s) => {
          const c = getColor(s.color);
          const active = activeSubject === s.id;
          const time = subjectTimes[s.id] || 0;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveSubject(s.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-2 border transition-transform duration-150 min-w-0 w-full text-center cursor-pointer active:scale-95 ${
                active ? `${c.soft} ${c.border} ring-1 ring-primary/30 shadow-xs` : "border-border bg-card hover:border-foreground/20"
              }`}
            >
              <div className="flex items-center justify-center gap-1 min-w-0 w-full px-0.5">
                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${c.dot}`} />
                <span className="text-xs font-bold truncate text-foreground leading-tight">{s.short}</span>
              </div>
              <span className="text-[10px] text-muted-foreground tabular-nums font-medium truncate w-full">{formatHours(time)}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setShowAddSubject(true)}
          title="Add custom subject"
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-2 border border-dashed border-border bg-card/60 hover:bg-accent hover:border-primary/40 text-muted-foreground hover:text-foreground transition-transform duration-150 min-w-0 w-full text-center cursor-pointer active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="text-[10px] font-semibold truncate w-full">Add</span>
        </button>
      </div>

      {/* Subject header */}
      <div className="rounded-xl border border-border bg-card p-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            {renameId === subject.id ? (
              <div className="flex flex-col gap-2 w-full py-1">
                <div className="flex items-center gap-1.5 w-full">
                  <Input
                    autoFocus
                    value={renameText}
                    onChange={(e) => setRenameText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveRename();
                      if (e.key === "Escape") setRenameId(null);
                    }}
                    className="h-8 text-base font-semibold flex-1"
                  />
                  <Button size="sm" className="h-8 bg-primary text-primary-foreground font-semibold px-3" onClick={handleSaveRename}>
                    <Check className="w-4 h-4 mr-1" /> Save
                  </Button>
                </div>
                {/* Color Preset Palette */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[11px] font-medium text-muted-foreground mr-1">Color:</span>
                  {Object.entries(SUBJECT_COLORS).map(([cKey, cObj]) => {
                    const isSelected = renameColor === cKey;
                    return (
                      <button
                        key={cKey}
                        type="button"
                        onClick={() => setRenameColor(cKey)}
                        className={`w-5 h-5 rounded-full ${cObj.dot} transition-transform ${isSelected ? "ring-2 ring-offset-2 ring-primary scale-110" : "hover:scale-105 opacity-80 hover:opacity-100"}`}
                        title={cObj.label}
                      />
                    );
                  })}
                </div>
              </div>
            ) : (
              <>
                <h2 className="font-semibold text-base truncate flex items-center gap-1.5">
                  {subject.name} 
                  <span className="text-xs font-normal text-muted-foreground whitespace-nowrap">
                    ({formatHours(subjectTimes[subject.id] || 0)})
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setRenameText(subject.name);
                    setRenameColor(subject.color || "violet");
                    setRenameId(subject.id);
                  }}
                  className="p-1.5 rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground shrink-0 transition-colors cursor-pointer"
                  title="Edit Subject"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
          {subject.custom && (
            <button
              type="button"
              onClick={() => handleDeleteSubject(subject.id)}
              className="p-1.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive shrink-0 transition-colors cursor-pointer"
              title="Delete Subject"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
        {getSyllabus(subject.id, "cgl").length > 0 && (
          <Link to={`/syllabus/${subject.id}`} className="flex items-center justify-between rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium text-primary hover:bg-primary/15 transition-colors">
            <span className="flex items-center gap-2"><BookOpen className="w-4 h-4" /> Syllabus tracker ({syllabusTopicCount(subject.id, "cgl")} topics)</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Quiz Questions Search Bar */}
      <SubjectQuestionSearch
        subjectId={subject.id}
        subjectName={subject.name}
        onAddTask={handleAddQuickTask}
      />

      {/* Add task */}
      <div className="rounded-xl border border-border bg-card p-3 space-y-2">
        <div className="flex gap-1.5 items-center">
          <Input
            data-no-ptr="true"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add task..."
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            className="flex-1 min-w-0"
            onTouchStart={startLongPress}
            onTouchEnd={cancelLongPress}
            onTouchMove={cancelLongPress}
          />
          <Button type="button" onClick={() => setShowTopicPicker(true)} size="icon" variant="outline" className="flex-shrink-0 h-9 w-9 cursor-pointer" title="Pick from syllabus">
            <List className="w-4 h-4" />
          </Button>
          <Button type="button" onClick={handleAdd} disabled={!newTitle.trim()} size="icon" className="flex-shrink-0 h-9 w-9 cursor-pointer" title="Add task">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex gap-0.5 p-0.5 rounded-lg bg-muted/50 flex-1">
            {[
              { key: "study", label: "Study" },
              { key: "revision", label: "Revise" },
              { key: "quiz", label: "Quiz" },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setNewType(t.key)}
                className={`flex-1 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  newType === t.key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setNewRepeat((r) => !r)}
            title={newRepeat ? "Repeats daily (On)" : "Repeat daily (Off)"}
            className={`h-8 px-2 rounded-lg border text-[11px] font-medium flex items-center gap-1 transition-colors flex-shrink-0 cursor-pointer ${
              newRepeat
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-input bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Daily</span>
          </button>
          <div className="flex items-center gap-1 flex-shrink-0">
            <input type="time" value={newReminder} onChange={(e) => setNewReminder(e.target.value)} className="h-8 w-[78px] rounded-lg border border-input bg-background px-1.5 text-xs outline-none focus:ring-1 focus:ring-primary" />
            {newReminder && <button type="button" onClick={() => setNewReminder("")} className="text-[10px] text-muted-foreground hover:text-foreground cursor-pointer">✕</button>}
          </div>
        </div>
      </div>

      {/* Topic context banner — parent heading resolved on topic click */}
      {topicContext && (
        <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-primary/5 px-3 py-2">
          <span className="text-sm font-semibold text-primary">{topicContext} - Topics</span>
          <button onClick={() => setTopicContext(null)} className="text-xs text-muted-foreground hover:text-foreground">Clear</button>
        </div>
      )}

      {/* Tasks */}
      <TaskSection title="Tasks" tasks={subjectTasks} subject={subject} onToggle={handleToggle} onDelete={handleDelete} onToggleRepeat={handleToggleRepeat} onTopicClick={handleTopicClick} />

      {showTopicPicker && (
        <div className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4" onClick={() => setShowTopicPicker(false)}>
          <div className="w-full max-w-sm max-h-[60vh] flex flex-col rounded-t-2xl md:rounded-2xl border border-border bg-card shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-3 border-b border-border">
              <h3 className="font-semibold text-sm">Pick a topic</h3>
              <button onClick={() => setShowTopicPicker(false)} className="text-xs text-muted-foreground">Close</button>
            </div>
            <div className="overflow-y-auto p-2 space-y-1">
              {getSyllabus(activeSubject, "cgl").map((h, hi) => {
                const isExpanded = selectedHeading === hi;
                return (
                  <div key={hi}>
                    <button
                      onClick={() => setSelectedHeading(isExpanded ? null : hi)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/15 transition-colors"
                    >
                      <span className="text-sm font-bold text-primary">{h.title}</span>
                      <ChevronRight className={`w-4 h-4 text-primary flex-shrink-0 transition-transform duration-150 ${isExpanded ? "rotate-90" : ""}`} />
                    </button>
                    {isExpanded && h.topics.map((topic, ti) => (
                      <button
                        key={`${hi}-${ti}`}
                        onClick={() => pickTopic(h.title, topic)}
                        className="w-full text-left px-6 py-2 rounded-lg hover:bg-accent text-sm transition-colors"
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {showAddSubject && (
        <Suspense fallback={null}>
          <AddSubjectModal onClose={() => setShowAddSubject(false)} onAdded={(id) => { setActiveSubject(id); setShowAddSubject(false); refresh(); }} />
        </Suspense>
      )}
      {confirmDelete && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setConfirmDelete(null)}>
          <div className="bg-card rounded-2xl border border-border p-5 max-w-sm w-full space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="space-y-1">
              <h3 className="font-semibold text-base text-foreground">{confirmDelete.title || "Confirm Delete"}</h3>
              <p className="text-xs text-muted-foreground">{confirmDelete.message || "Are you sure you want to delete this task?"}</p>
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
    </div>
    </PullToRefresh>
  );
}

const TaskSection = memo(function TaskSection({ title, tasks, subject, onToggle, onDelete, onToggleRepeat, onTopicClick }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
          {title}
        </h3>
        <span className="text-xs text-muted-foreground tabular-nums">
          {tasks.filter((t) => t.status === "completed").length}/{tasks.length}
        </span>
      </div>
      {tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center">
          <p className="text-sm text-muted-foreground">No tasks yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} subject={subject} onToggle={onToggle} onDelete={onDelete} onToggleRepeat={onToggleRepeat} onTopicClick={onTopicClick} />
          ))}
        </div>
      )}
    </div>
  );
});
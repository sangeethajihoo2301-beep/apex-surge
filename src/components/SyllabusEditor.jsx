import { useState, useEffect, useRef, useCallback } from "react";
import { Plus, Trash2, GripVertical, Cloud, RefreshCw } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getSyllabus, setCustomSyllabus, resetCustomSyllabus, cascadeRenameTopic, cascadeRenameSection, getSubjectById } from "@/lib/studyUtils";
import { moveToTrash } from "@/lib/storage";
import { TopicReorderModal } from "@/components/TopicReorderModal";
import { toast } from "@/components/ui/use-toast";

/** Dialog to add / rename / delete a syllabus section and its topics with Google Docs auto-save. */
export function SyllabusEditor({ subjectId, heading, open, onClose, onSaved }) {
  const [title, setTitle] = useState("");
  const [topics, setTopics] = useState([]);
  const [reordering, setReordering] = useState(false);
  const [saveStatus, setSaveStatus] = useState("idle"); // "idle" | "saving" | "saved"
  const originalTopicsRef = useRef([]);
  const originalTitleRef = useRef("");
  const autoSaveTimerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const initialTitle = heading?.title || "";
    const initialTopics = heading?.topics?.length ? [...heading.topics] : [""];
    setTitle(initialTitle);
    setTopics(initialTopics);
    originalTitleRef.current = initialTitle;
    originalTopicsRef.current = heading?.topics ? [...heading.topics] : [];
    setSaveStatus("saved");
  }, [open, heading]);

  // Synchronously auto-save current state to local storage, IndexedDB, and trigger Firebase snapshot
  const performAutoSave = useCallback((currentTitle, currentTopics) => {
    const cleanTitle = (currentTitle || "").trim() || "Untitled section";
    const cleanTopics = (currentTopics || []).map((t) => (typeof t === "string" ? t.trim() : "")).filter(Boolean);
    if (!cleanTopics.length && !heading) return;

    setSaveStatus("saving");
    const sections = getSyllabus(subjectId).map((s) => ({ ...s }));

    if (heading) {
      const idx = sections.findIndex((s) => s.id === heading.id);
      if (idx >= 0) {
        // Cascade topic rename for any modified topics
        const prevTopics = originalTopicsRef.current || [];
        for (let i = 0; i < Math.min(prevTopics.length, cleanTopics.length); i++) {
          if (prevTopics[i] && cleanTopics[i] && prevTopics[i].trim() !== cleanTopics[i].trim()) {
            cascadeRenameTopic(subjectId, prevTopics[i].trim(), cleanTopics[i].trim(), heading.id, cleanTitle);
            prevTopics[i] = cleanTopics[i].trim();
          }
        }
        // Cascade section rename if title changed
        if (originalTitleRef.current && originalTitleRef.current.trim() !== cleanTitle) {
          cascadeRenameSection(subjectId, heading.id, originalTitleRef.current.trim(), cleanTitle);
          originalTitleRef.current = cleanTitle;
        }

        sections[idx] = { ...sections[idx], title: cleanTitle, topics: cleanTopics };
      }
    } else {
      const id = "sec-" + Date.now().toString(36);
      sections.push({ id, title: cleanTitle, topics: cleanTopics });
    }

    setCustomSyllabus(subjectId, sections);
    setSaveStatus("saved");
    onSaved?.();
  }, [subjectId, heading, onSaved]);

  function scheduleAutoSave(newTitle, newTopics) {
    setSaveStatus("saving");
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = setTimeout(() => {
      performAutoSave(newTitle, newTopics);
    }, 350);
  }

  function handleTitleChange(val) {
    setTitle(val);
    scheduleAutoSave(val, topics);
  }

  function setTopic(i, val) {
    const updated = topics.map((x, j) => (j === i ? val : x));
    setTopics(updated);
    scheduleAutoSave(title, updated);
  }

  function handleTopicBlur(i) {
    const prevTopic = originalTopicsRef.current[i];
    const curTopic = topics[i]?.trim();
    if (prevTopic && curTopic && prevTopic !== curTopic && heading) {
      cascadeRenameTopic(subjectId, prevTopic, curTopic, heading.id, title.trim());
      originalTopicsRef.current[i] = curTopic;
    }
    performAutoSave(title, topics);
  }

  function addTopic() {
    const updated = [...topics, ""];
    setTopics(updated);
    scheduleAutoSave(title, updated);
  }

  function removeTopic(i) {
    const updated = topics.length === 1 ? [""] : topics.filter((_, j) => j !== i);
    setTopics(updated);
    performAutoSave(title, updated);
  }

  function del() {
    if (!heading) return;
    
    // Save to Trash before deleting
    moveToTrash(heading, "syllabus_section", `Syllabus Section: ${heading.title || "Untitled"}`, { 
      subject_id: subjectId, 
      subject_name: getSubjectById(subjectId)?.name || "Subject" 
    });

    setCustomSyllabus(subjectId, getSyllabus(subjectId).filter((s) => s.id !== heading.id));
    toast.success("✓ Section deleted. You can restore it from the Trash.", { icon: "🗑️" });
    onSaved?.();
    onClose?.();
  }

  function resetDefault() {
    resetCustomSyllabus(subjectId);
    toast.success("✓ Reset to default syllabus");
    onSaved?.();
    onClose?.();
  }

  function handleDone() {
    performAutoSave(title, topics);
    toast.success("✓ All syllabus changes saved");
    onSaved?.();
    onClose?.();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => {
      if (!o) {
        performAutoSave(title, topics);
        onClose?.();
      }
    }}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between pr-6">
            <DialogTitle>{heading ? "Edit Section" : "Add Section"}</DialogTitle>
            <div className="flex items-center gap-1.5 text-xs">
              {saveStatus === "saving" ? (
                <span className="flex items-center gap-1 text-muted-foreground animate-pulse">
                  <RefreshCw className="w-3 h-3 animate-spin text-primary" /> Saving...
                </span>
              ) : (
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                  <Cloud className="w-3.5 h-3.5" /> Auto-saved
                </span>
              )}
            </div>
          </div>
        </DialogHeader>
        <div className="space-y-3 py-1 max-h-[55vh] overflow-y-auto pr-1">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Section Heading</label>
            <Input
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              onBlur={() => performAutoSave(title, topics)}
              className="mt-1"
              placeholder="e.g. I. Arithmetic"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-muted-foreground">Topics</label>
              <button onClick={addTopic} className="text-xs text-primary font-medium flex items-center gap-1 cursor-pointer hover:underline">
                <Plus className="w-3 h-3" /> Add topic
              </button>
            </div>
            <div className="space-y-2 max-h-[35vh] overflow-y-auto pr-1">
              {topics.map((t, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input
                    value={t}
                    onChange={(e) => setTopic(i, e.target.value)}
                    onBlur={() => handleTopicBlur(i)}
                    placeholder={`Topic ${i + 1}`}
                  />
                  <button
                    onClick={() => removeTopic(i)}
                    className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                    title="Remove topic"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between pt-2 border-t border-border/50">
          <div className="flex gap-2 flex-wrap">
            {heading && (
              <Button variant="destructive" size="sm" onClick={del}>
                <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete section
              </Button>
            )}
            {heading && (
              <Button variant="outline" size="sm" onClick={() => setReordering(true)}>
                <GripVertical className="w-3.5 h-3.5 mr-1" /> Reorder
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={resetDefault}>
              Reset subject
            </Button>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={handleDone} className="min-w-[80px]">
              Done
            </Button>
          </div>
        </DialogFooter>
        {reordering && heading && (
          <TopicReorderModal
            subjectId={subjectId}
            heading={heading}
            onClose={() => setReordering(false)}
            onSaved={() => {
              const fresh = getSyllabus(subjectId);
              const freshHeading = fresh.find((h) => h.id === heading.id);
              if (freshHeading) setTopics([...freshHeading.topics]);
              onSaved?.();
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
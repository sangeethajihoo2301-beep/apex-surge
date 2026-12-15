import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { X, GripVertical, CheckCircle2, Cloud } from "lucide-react";
import { reorderTopics } from "@/lib/studyUtils";

export function TopicReorderModal({ subjectId, heading, onClose, onSaved }) {
  const [topics, setTopics] = useState(() => [...(heading?.topics || [])]);
  const [justSaved, setJustSaved] = useState(false);

  function onDragEnd(result) {
    if (!result.destination) return;
    const newTopics = [...topics];
    const [moved] = newTopics.splice(result.source.index, 1);
    newTopics.splice(result.destination.index, 0, moved);
    setTopics(newTopics);

    // Instant Google Docs auto-save on drag end
    reorderTopics(subjectId, heading.id, newTopics);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
    onSaved?.();
  }

  function handleClose() {
    reorderTopics(subjectId, heading.id, topics);
    onSaved?.();
    onClose?.();
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[120] bg-background/70 backdrop-blur-sm flex items-end md:items-center justify-center p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          className="w-full max-w-md max-h-[80vh] flex flex-col rounded-t-2xl md:rounded-2xl border border-border bg-card shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm">Reorder Topics</h3>
                {justSaved ? (
                  <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                    <CheckCircle2 className="w-3 h-3" /> Saved
                  </span>
                ) : (
                  <span className="text-[11px] text-muted-foreground flex items-center gap-0.5">
                    <Cloud className="w-3 h-3 text-primary" /> Auto-saved
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">{heading?.title}</p>
            </div>
            <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="topics">
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-1.5">
                    {topics.map((topic, index) => (
                      <Draggable key={topic} draggableId={topic} index={index}>
                        {(prov, snapshot) => (
                          <div
                            ref={prov.innerRef}
                            {...prov.draggableProps}
                            {...prov.dragHandleProps}
                            className={`flex items-center gap-2 rounded-lg border border-border bg-background p-3 select-none transition-shadow ${snapshot.isDragging ? "shadow-lg border-primary/40 bg-accent/30" : "hover:border-primary/30"}`}
                          >
                            <GripVertical className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            <span className="text-sm font-medium flex-1">{topic}</span>
                            <span className="text-xs text-muted-foreground tabular-nums font-mono">{index + 1}</span>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>
          <div className="p-3 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Drag to rearrange</span>
            <button onClick={handleClose} className="px-4 h-9 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90">
              Done
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
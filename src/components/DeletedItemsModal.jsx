import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, RotateCcw, X, FileQuestion, Clock } from "lucide-react";
import { getDeletedItems, restoreDeletedItem, deleteTrashItemPermanently, clearAllTrash } from "@/lib/storage";
import { toast } from "@/components/ui/use-toast";
import { getSubjectById } from "@/lib/studyUtils";

export function DeletedItemsModal({ isOpen, onClose, onRestored }) {
  const [deletedList, setDeletedList] = useState([]);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadItems = () => {
    setDeletedList(getDeletedItems());
  };

  useEffect(() => {
    if (isOpen) {
      loadItems();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleStorage = () => {
      if (isOpen) loadItems();
    };
    window.addEventListener("ssc-storage", handleStorage);
    return () => window.removeEventListener("ssc-storage", handleStorage);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRestore = (item) => {
    const res = restoreDeletedItem(item.id);
    if (res) {
      toast.success(`✓ "${item.title || "Quiz"}" restored! You can find and attend it in the Quiz tab.`);
      loadItems();
      onRestored?.(res);
    } else {
      toast({ title: "Restore Failed", description: "Could not restore item.", variant: "destructive" });
    }
  };

  const handleDeletePermanent = (itemId) => {
    deleteTrashItemPermanently(itemId);
    toast.success("✓ File permanently deleted.");
    loadItems();
    setConfirmDeleteId(null);
  };

  const handleClearAll = () => {
    clearAllTrash();
    toast.success("✓ Trash emptied completely.");
    loadItems();
    setConfirmClearAll(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card shadow-2xl p-5 overflow-hidden max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-500/20">
              <Trash2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-bold text-foreground flex items-center gap-2">
                Deleted Quizzes &amp; Files
                <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 font-semibold">
                  {deletedList.length}
                </span>
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Accidentally deleted or paused items can be recovered here anytime.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto py-3 space-y-2.5 min-h-[160px]">
          {deletedList.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-muted/60 flex items-center justify-center mb-2">
                <Trash2 className="w-6 h-6 opacity-40" />
              </div>
              <p className="text-sm font-semibold text-foreground">Trash is empty</p>
              <p className="text-xs text-muted-foreground max-w-xs mt-1">
                Any accidentally removed quizzes, drafts, or exited sessions will automatically show up here.
              </p>
            </div>
          ) : (
            <AnimatePresence>
              {deletedList.map((item) => {
                const sub = getSubjectById(item.subject_id);
                const qCount = item.question_count || item.data?.prepared?.length || item.data?.questions?.length || 0;
                const isConfirming = confirmDeleteId === item.id;

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-3 rounded-xl border border-border bg-card/80 hover:border-primary/30 transition-all space-y-2 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-foreground truncate max-w-[220px]">
                            {item.title || item.topic || "Untitled Quiz"}
                          </span>
                          <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                            {item.type === "paused_session" ? "Paused Session" : item.type === "draft" ? "Draft" : item.type === "full_mock" ? "Full Mock" : "Quiz"}
                          </span>
                          {sub && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                              {sub.name}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                          {qCount > 0 && (
                            <span className="flex items-center gap-1">
                              <FileQuestion className="w-3 h-3 text-primary" />
                              {qCount} Questions
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {item.deleted_at ? new Date(item.deleted_at).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "Recently"}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => handleRestore(item)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20 transition-all shadow-xs"
                          title="Restore quiz"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Restore</span>
                        </button>

                        {isConfirming ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDeletePermanent(item.id)}
                              className="px-2 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 transition-all"
                            >
                              Delete
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-1.5 py-1.5 rounded-lg border border-border text-muted-foreground text-[11px] hover:bg-accent"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-rose-500 hover:border-rose-500/30 hover:bg-rose-500/10 transition-colors"
                            title="Delete file permanently"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        {/* Footer */}
        {deletedList.length > 0 && (
          <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
            {confirmClearAll ? (
              <div className="flex items-center gap-2 w-full justify-between">
                <span className="text-xs text-rose-500 font-semibold">Permanently empty all items?</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={handleClearAll}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-all"
                  >
                    Yes, Empty Trash
                  </button>
                  <button
                    onClick={() => setConfirmClearAll(false)}
                    className="px-2.5 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-accent"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button
                  onClick={() => setConfirmClearAll(true)}
                  className="text-xs text-rose-500/80 hover:text-rose-600 hover:underline flex items-center gap-1 font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Empty Trash
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-all shadow-xs"
                >
                  Done
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

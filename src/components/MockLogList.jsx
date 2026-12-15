import { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Pencil, Trash2, Check, CheckCircle2, Sparkles, ChevronDown, ChevronUp, ChevronsUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { SSC_SUBJECTS, getColor } from "@/lib/studyUtils";
import { getUnifiedMockLogs, deleteFullLengthMock, deleteFullMockAttemptV2, updateUnifiedMockLog } from "@/lib/storage";
import { Input } from "@/components/ui/input";
import { MockAIReport } from "@/components/MockAIReport";
import { AttendedQuizActionModal } from "@/components/AttendedQuizActionModal";

const PAGE_SIZE = 20;

/** Unified mock log.
 *  - Displays mocks strictly in old-to-new chronological order.
 *  - Paginated at 20 logs per page for 60 FPS scrolling even with hundreds of logged mocks.
 *  - MINIMIZED (collapsed) by default.
 *  - Expanding reveals the detailed 4-subject breakdown and action tools.
 */
export function MockLogList({ compact = false }) {
  const [logs, setLogs] = useState(() => getUnifiedMockLogs());
  const [page, setPage] = useState(1);
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [editModalMock, setEditModalMock] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editScores, setEditScores] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [aiId, setAiId] = useState(null);
  const [attendedLogModal, setAttendedLogModal] = useState(null);

  function reload() {
    const fresh = getUnifiedMockLogs();
    setLogs(fresh);
  }

  useEffect(() => {
    let debounceTimer;
    function onStorage() {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(reload, 80);
    }
    window.addEventListener("ssc-storage", onStorage);
    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener("ssc-storage", onStorage);
    };
  }, []);

  // Sort logs strictly from Oldest to Newest
  const sortedLogs = useMemo(() => {
    return [...logs].sort((a, b) => {
      const dComp = (a.date || "").localeCompare(b.date || "");
      if (dComp !== 0) return dComp;
      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
      return aTime - bTime;
    });
  }, [logs]);

  const totalPages = Math.max(1, Math.ceil(sortedLogs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedLogs = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return sortedLogs.slice(start, start + PAGE_SIZE);
  }, [sortedLogs, safePage]);

  function toggleExpand(id) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function expandAll() {
    setExpandedIds(new Set(pagedLogs.map((m) => m.id)));
  }

  function minimizeAll() {
    setExpandedIds(new Set());
  }

  function startEdit(m) {
    const init = {};
    for (const sub of SSC_SUBJECTS) {
      const sc = m.scores?.[sub.id] || {};
      init[sub.id] = {
        correct: sc.correct !== undefined && sc.correct !== "" ? sc.correct : (sc.score !== undefined ? Math.round(sc.score / 2) : 0),
        wrong: sc.wrong !== undefined && sc.wrong !== "" ? sc.wrong : 0,
      };
    }
    setEditScores(init);
    setEditName(m.name || "Mock");
    setEditDate(m.date || new Date().toISOString().slice(0, 10));
    setEditModalMock(m);
  }

  function handleSaveEdit() {
    if (!editModalMock) return;
    const scores = {};
    for (const sub of SSC_SUBJECTS) {
      const cVal = editScores[sub.id]?.correct;
      const wVal = editScores[sub.id]?.wrong;
      const c = cVal === "" || cVal === undefined ? 0 : Math.max(0, Math.min(25, parseInt(cVal) || 0));
      const w = wVal === "" || wVal === undefined ? 0 : Math.max(0, Math.min(25 - c, parseInt(wVal) || 0));
      const u = Math.max(0, 25 - c - w);
      scores[sub.id] = { correct: c, wrong: w, unattempt: u };
    }
    updateUnifiedMockLog({
      id: editModalMock.id,
      source: editModalMock.source,
      name: editName,
      date: editDate,
      scores,
    });
    setEditModalMock(null);
    reload();
  }

  function removeLog(m) {
    if (m.source === "attended") deleteFullMockAttemptV2(m.id);
    else deleteFullLengthMock(m.id);
    reload();
  }

  const modalTotalScore = Object.values(editScores).reduce((acc, curr) => {
    const c = curr?.correct !== "" && curr?.correct !== undefined ? parseInt(curr.correct) || 0 : 0;
    const w = curr?.wrong !== "" && curr?.wrong !== undefined ? parseInt(curr.wrong) || 0 : 0;
    return acc + (c * 2 - w * 0.5);
  }, 0);

  return (
    <div className="space-y-3">
      {!compact && sortedLogs.length > 0 && (
        <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
          <span className="font-semibold flex items-center gap-1">
            <ChevronsUpDown className="w-3.5 h-3.5" />
            {sortedLogs.length} Mock{sortedLogs.length !== 1 ? "s" : ""} (Oldest to Newest)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={expandAll}
              className="text-[11px] font-medium text-primary hover:underline hover:opacity-80 transition-opacity cursor-pointer"
            >
              Expand All
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={minimizeAll}
              className="text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              Minimize All
            </button>
          </div>
        </div>
      )}

      {/* FULL MOCKS LIST (Oldest to Newest, Paginated at 20 logs/page) */}
      <div className="space-y-2.5">
        {sortedLogs.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">No mock logs yet.</p>
        ) : (
          <>
            {pagedLogs.map((m) => {
              const date = new Date(m.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
              const isExpanded = expandedIds.has(m.id);

              const flTotals = SSC_SUBJECTS.map((sub) => {
                const sc = m.scores?.[sub.id] || {};
                const hasInput = sc.correct !== undefined || sc.score !== undefined || sc.wrong !== undefined;
                const correct = Number(sc.correct ?? sc.score) || 0;
                const wrong = sc.wrong !== undefined ? Number(sc.wrong) || 0 : 0;
                const unattempt = hasInput ? Math.max(0, 25 - correct - wrong) : "—";
                const rightMarks = correct * 2;
                const wrongMarks = wrong * 0.5;
                const final = hasInput ? Math.round((rightMarks - wrongMarks) * 10) / 10 : 0;
                return { sub, hasInput, correct, wrong, unattempt, rightMarks, wrongMarks, final };
              });

              const totalCorrect = flTotals.reduce((acc, f) => acc + f.correct, 0);
              const totalWrong = flTotals.reduce((acc, f) => acc + f.wrong, 0);
              const maxScore = m.max || 200;
              const approxAccuracy =
                totalCorrect + totalWrong > 0
                  ? Math.round((totalCorrect / (totalCorrect + totalWrong)) * 100)
                  : maxScore > 0
                  ? Math.max(0, Math.round((Number(m.marks || 0) / maxScore) * 100))
                  : 0;

              return (
                <div key={m.id} className="rounded-xl border border-border bg-card overflow-hidden shadow-xs transition-all">
                  {/* Minimized Header Row (Click to toggle expansion) */}
                  <div
                    onClick={() => !compact && toggleExpand(m.id)}
                    className={`p-3 ${!compact ? "cursor-pointer hover:bg-muted/30 transition-colors" : ""} flex flex-col gap-1.5 select-none`}
                  >
                    {/* Top row: Attended green tick + Name & Date on left, Total Marks & Chevron on right */}
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setAttendedLogModal({
                              log: m,
                              attemptSummary: {
                                id: m.id,
                                name: m.name,
                                topic: m.name,
                                subject_name: m.source === "attended" ? "Full Mock (Attended)" : "Full Mock Log",
                                date: m.date,
                                correct: totalCorrect || Number(m.marks || 0),
                                wrong: totalWrong,
                                total_questions: totalCorrect + totalWrong > 0 ? 100 : maxScore,
                                accuracy: approxAccuracy,
                              },
                            });
                          }}
                          className="w-5 h-5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs transition-transform active:scale-95 cursor-pointer"
                          title="Attended mock — click to View Analysis or Breakdown"
                          aria-label={`Attended mock actions for ${m.name}`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs sm:text-sm font-bold text-foreground truncate">{m.name}</span>
                        <span className="text-[11px] sm:text-xs font-normal text-muted-foreground whitespace-nowrap">({date})</span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <div className="text-right whitespace-nowrap">
                          <span className="text-xs sm:text-sm font-bold text-foreground tabular-nums">{m.marks}</span>
                          <span className="text-[10px] sm:text-xs font-normal text-muted-foreground tabular-nums">/{maxScore}</span>
                        </div>

                        {!compact && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpand(m.id);
                            }}
                            className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                            title={isExpanded ? "Minimize details" : "Expand to view detailed marks"}
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Compact 4-subject scores strictly in ONE single row */}
                    {!isExpanded && (
                      <div className="flex items-center gap-1 w-full pt-0.5">
                        {flTotals.map((f) => (
                          <div
                            key={f.sub.id}
                            className="flex-1 min-w-0 text-[10px] sm:text-[11px] rounded-md bg-muted/60 px-1 py-0.5 tabular-nums text-muted-foreground text-center font-medium truncate"
                            title={`${f.sub.short}: ${f.final}`}
                          >
                            <span className="font-semibold text-foreground/90">{f.sub.short}:</span> {f.final}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Expanded Detailed Breakdown & Actions */}
                  <AnimatePresence initial={false}>
                    {isExpanded && !compact && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden border-t border-border bg-muted/15"
                      >
                        <div className="p-3 space-y-3">
                          {/* Subject Marks Table Breakdown */}
                          <div className="rounded-lg border border-border overflow-hidden bg-card">
                            <div className="grid grid-cols-[minmax(64px,1fr)_40px_40px_32px_44px] gap-0.5 px-2 py-1 bg-muted/50 text-[10px] font-bold text-muted-foreground uppercase items-center">
                              <span>Subject</span>
                              <span className="text-center">Crct</span>
                              <span className="text-center">Wrg</span>
                              <span className="text-center">UA</span>
                              <span className="text-right pr-1">Marks</span>
                            </div>
                            {flTotals.map((f) => (
                              <div key={f.sub.id} className="grid grid-cols-[minmax(64px,1fr)_40px_40px_32px_44px] gap-0.5 px-2 py-1.5 items-center border-t border-border text-xs">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className={`w-2 h-2 rounded-full ${getColor(f.sub.color).dot} flex-shrink-0`} />
                                  <span className="font-semibold text-foreground truncate">{f.sub.short}</span>
                                </div>
                                <div className="flex flex-col items-center">
                                  <span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">{f.correct}</span>
                                  <span className="text-[9px] text-muted-foreground tabular-nums">(+{f.rightMarks})</span>
                                </div>
                                <div className="flex flex-col items-center">
                                  <span className="font-semibold tabular-nums text-rose-600 dark:text-rose-400">{f.wrong}</span>
                                  <span className="text-[9px] text-muted-foreground tabular-nums">(−{f.wrongMarks})</span>
                                </div>
                                <div className="flex flex-col items-center">
                                  <span className="font-semibold tabular-nums text-muted-foreground">{f.unattempt}</span>
                                </div>
                                <span className="text-right pr-1 tabular-nums font-bold text-foreground">{f.final}</span>
                              </div>
                            ))}
                          </div>

                          {/* Action Buttons (Icon only, highly compact) */}
                          <div className="flex items-center justify-end gap-1.5 pt-0.5">
                            <button
                              type="button"
                              onClick={() => startEdit(m)}
                              className="p-1.5 rounded-lg bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                              title="Edit Marks"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setAiId(aiId === m.id ? null : m.id)}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                aiId === m.id
                                  ? "bg-violet-500/15 border-violet-500/30 text-violet-600 dark:text-violet-400 font-semibold"
                                  : "bg-card border-border text-violet-600 dark:text-violet-400 hover:bg-violet-500/10"
                              }`}
                              title="AI Analysis"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  title: "Delete Mock Log",
                                  message: `Are you sure you want to delete "${m.name}"?`,
                                  action: () => removeLog(m),
                                })
                              }
                              className="p-1.5 rounded-lg bg-card border border-border text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* AI Report Dropdown within card */}
                          <AnimatePresence initial={false}>
                            {aiId === m.id && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden pt-2"
                              >
                                <MockAIReport mock={m} onClose={() => setAiId(null)} />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 px-1 text-xs">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-card hover:bg-accent disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed font-medium transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <span className="text-muted-foreground font-medium tabular-nums">
                  Page {safePage} of {totalPages} ({sortedLogs.length} logs)
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-card hover:bg-accent disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed font-medium transition-colors"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Attended Mock Log Action Modal */}
      {attendedLogModal && (
        <AttendedQuizActionModal
          isOpen={!!attendedLogModal}
          title={attendedLogModal.log.name}
          subjectName={attendedLogModal.log.source === "attended" ? "Full Mock (Attended)" : "Full Mock Log"}
          selectedAttempt={attendedLogModal.attemptSummary}
          attempts={[attendedLogModal.attemptSummary]}
          onClose={() => setAttendedLogModal(null)}
          onViewSolutions={() => {
            const targetId = attendedLogModal.log.id;
            setAttendedLogModal(null);
            setExpandedIds((prev) => {
              const next = new Set(prev);
              next.add(targetId);
              return next;
            });
          }}
          onReattend={() => {
            const targetLog = attendedLogModal.log;
            setAttendedLogModal(null);
            startEdit(targetLog);
          }}
        />
      )}

      {/* Edit Mock Log Modal */}
      {editModalMock && (
        <div
          className="fixed inset-0 z-[160] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-4"
          onClick={() => setEditModalMock(null)}
        >
          <div
            className="w-full max-w-lg rounded-t-2xl sm:rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div>
                <h3 className="font-bold text-base text-foreground">Edit Mock Log</h3>
                <p className="text-xs text-muted-foreground">Update mock name, date, and subject scores</p>
              </div>
              <button
                onClick={() => setEditModalMock(null)}
                className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Mock Name</label>
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="e.g. Mock 1"
                  className="h-9 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Date</label>
                <Input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>
            </div>

            <div className="rounded-lg border border-border overflow-hidden">
              <div className="grid grid-cols-[minmax(78px,1fr)_48px_48px_46px_36px] gap-1 px-2 py-2 bg-muted/50 text-[11px] font-semibold text-muted-foreground items-center">
                <span>Subject</span>
                <span className="text-center">Crct</span>
                <span className="text-center">Wrg</span>
                <span className="text-center">Unattend</span>
                <span className="text-right">T</span>
              </div>
              {SSC_SUBJECTS.map((sub) => {
                const c = getColor(sub.color);
                const subScore = editScores[sub.id] || { correct: "", wrong: "" };
                const hasInput = (subScore.correct !== "" && subScore.correct !== undefined) || (subScore.wrong !== "" && subScore.wrong !== undefined);
                const correct = subScore.correct !== "" && subScore.correct !== undefined ? (parseInt(subScore.correct) || 0) : 0;
                const wrong = subScore.wrong !== "" && subScore.wrong !== undefined ? (parseInt(subScore.wrong) || 0) : 0;
                const unattempt = hasInput ? Math.max(0, 25 - correct - wrong) : "—";
                const rightMarks = correct * 2;
                const wrongMarks = wrong * 0.5;
                const final = hasInput ? Math.round((rightMarks - wrongMarks) * 10) / 10 : "—";
                return (
                  <div key={sub.id} className="grid grid-cols-[minmax(78px,1fr)_48px_48px_46px_36px] gap-1 px-2 py-1.5 items-center border-t border-border">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className={`w-2 h-2 rounded-full ${c.dot} flex-shrink-0`} />
                      <span className="text-xs font-semibold text-foreground whitespace-nowrap">{sub.short}</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5">
                      <Input
                        type="number"
                        min="0"
                        max="25"
                        placeholder="0"
                        value={subScore.correct}
                        onChange={(e) => {
                          const v = e.target.value;
                          const n = v === "" ? "" : Math.max(0, Math.min(25, parseInt(v) || 0));
                          setEditScores((s) => ({ ...s, [sub.id]: { ...(s[sub.id] || {}), correct: n } }));
                        }}
                        className="h-7 w-full text-center text-xs tabular-nums px-1"
                      />
                      {subScore.correct !== "" && subScore.correct !== undefined && (
                        <span className="text-[9px] text-emerald-600 dark:text-emerald-400 tabular-nums">(+{rightMarks})</span>
                      )}
                    </div>
                    <div className="flex flex-col items-center gap-0.5">
                      <Input
                        type="number"
                        min="0"
                        max="25"
                        placeholder="0"
                        value={subScore.wrong}
                        onChange={(e) => {
                          const v = e.target.value;
                          const n = v === "" ? "" : Math.max(0, Math.min(25, parseInt(v) || 0));
                          setEditScores((s) => ({ ...s, [sub.id]: { ...(s[sub.id] || {}), wrong: n } }));
                        }}
                        className="h-7 w-full text-center text-xs tabular-nums px-1"
                      />
                      {subScore.wrong !== "" && subScore.wrong !== undefined && (
                        <span className="text-[9px] text-rose-600 dark:text-rose-400 tabular-nums">(−{wrongMarks})</span>
                      )}
                    </div>
                    <div className="flex flex-col items-center justify-center">
                      <span className="text-xs font-semibold tabular-nums text-muted-foreground">{unattempt}</span>
                    </div>
                    <span className="text-xs tabular-nums text-right font-bold text-foreground">{final}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2.5">
              <span className="text-sm font-medium">Total Marks</span>
              <span className="text-sm font-bold tabular-nums">{modalTotalScore}/200</span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setEditModalMock(null)}
                className="px-4 py-2 rounded-xl border border-border text-xs font-medium hover:bg-accent transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[170] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setConfirmDelete(null)}>
          <div className="bg-card rounded-2xl border border-border p-5 max-w-sm w-full space-y-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div>
              <h3 className="font-semibold text-base text-foreground">{confirmDelete.title || "Confirm Delete"}</h3>
              <p className="text-xs text-muted-foreground mt-1">{confirmDelete.message || "Are you sure you want to delete this? [Yes] / [Cancel]"}</p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl border border-border text-xs font-medium hover:bg-accent transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  confirmDelete.action?.();
                  setConfirmDelete(null);
                }}
                className="px-4 py-2 rounded-xl bg-destructive text-destructive-foreground text-xs font-medium hover:opacity-90 transition-opacity"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function MockLogModal({ onClose }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[120] bg-background/70 backdrop-blur-sm flex items-end md:items-center justify-center p-3 md:p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          className="w-full max-w-lg max-h-[85vh] flex flex-col rounded-t-2xl md:rounded-2xl border border-border bg-card shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div>
              <h3 className="font-semibold text-base">Mock Log</h3>
              <p className="text-xs text-muted-foreground">Attended &amp; logged full mocks</p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent"><X className="w-4 h-4" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 sm:p-4">
            <MockLogList />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

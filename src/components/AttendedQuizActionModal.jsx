import { useState, useMemo } from "react";
import { CheckCircle2, Eye, RotateCw, X, Clock, Target, Award, BookOpen, Calendar, ChevronDown } from "lucide-react";
import { formatDuration } from "@/lib/studyUtils";

/**
 * AttendedQuizActionModal
 * Safe, non-destructive action modal displayed whenever a user clicks on an attended quiz row,
 * quiz icon, or green tick badge across Quiz/Mock, Syllabus, Subjects, and Mock Log.
 *
 * Guarantees attended progress is NEVER unchecked, reset, or deleted on click, and offers:
 *  1. View Solutions & Analysis (Review Mode from saved Quiz Log)
 *  2. Re-attend Quiz (starts a fresh attempt while preserving all past attempts in history)
 */
export function AttendedQuizActionModal({
  isOpen = true,
  title,
  subjectName,
  examLabel,
  attempts = [],
  selectedAttempt = null,
  onClose,
  onViewSolutions,
  onReattend,
  onOpenBankPreview,
}) {
  const sortedAttempts = useMemo(() => {
    const list = Array.isArray(attempts) && attempts.length > 0 ? [...attempts] : selectedAttempt ? [selectedAttempt] : [];
    return list.sort((a, b) => {
      const aTs = a?.completedAt || a?.created_at || a?.date || "";
      const bTs = b?.completedAt || b?.created_at || b?.date || "";
      return String(bTs).localeCompare(String(aTs));
    });
  }, [attempts, selectedAttempt]);

  const [pickedId, setPickedId] = useState(() => selectedAttempt?.id || sortedAttempts[0]?.id || null);

  const activeAttempt = useMemo(() => {
    if (pickedId) {
      const found = sortedAttempts.find((a) => a && (a.id === pickedId || a.attemptId === pickedId));
      if (found) return found;
    }
    return selectedAttempt || sortedAttempts[0] || null;
  }, [pickedId, sortedAttempts, selectedAttempt]);

  if (!isOpen) return null;

  const displayTitle =
    title ||
    activeAttempt?.name ||
    activeAttempt?.topic ||
    "Completed Quiz";
  const displaySubject = subjectName || activeAttempt?.subject_name || activeAttempt?.subject || "";
  const displayExam = examLabel || activeAttempt?.exam || "SSC CGL";

  const correct = Number(activeAttempt?.correct ?? 0);
  const total = Number(activeAttempt?.total_questions ?? activeAttempt?.total ?? activeAttempt?.questions?.length ?? 0);
  const accuracy =
    activeAttempt?.accuracy != null
      ? Number(activeAttempt.accuracy)
      : total > 0
      ? Math.round((correct / total) * 100)
      : 0;
  const durationSec = Number(activeAttempt?.duration_seconds ?? activeAttempt?.timeTaken ?? 0);
  const dateLabel = activeAttempt?.date
    ? new Date(`${activeAttempt.date}T12:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const hasSavedAttempt = Boolean(activeAttempt);

  return (
    <div
      className="fixed inset-0 z-[130] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-card text-card-foreground shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-border bg-emerald-500/[0.06] flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap mb-1">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-emerald-500 text-white">
                <CheckCircle2 className="w-3 h-3" /> Attended
              </span>
              {displayExam && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border bg-primary/10 text-primary border-primary/25">
                  {displayExam}
                </span>
              )}
              {displaySubject && (
                <span className="text-[11px] font-medium text-muted-foreground truncate">
                  • {displaySubject}
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-bold text-foreground leading-snug break-words">
              {displayTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3.5">
          {/* Saved Attempt Switcher if multiple attempts exist */}
          {sortedAttempts.length > 1 && (
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground flex items-center justify-between">
                <span>Saved Attempt History ({sortedAttempts.length} attempts preserved)</span>
              </label>
              <div className="relative">
                <select
                  value={activeAttempt?.id || ""}
                  onChange={(e) => setPickedId(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-border bg-background pl-3 pr-8 py-2 text-xs font-medium text-foreground outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  {sortedAttempts.map((att, idx) => {
                    const attDate = att.date
                      ? new Date(`${att.date}T12:00:00`).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      : "";
                    const attTotal = att.total_questions ?? att.total ?? att.questions?.length ?? 0;
                    const attLabel = `Attempt #${sortedAttempts.length - idx}${idx === 0 ? " (Latest)" : ""} · ${att.correct ?? 0}/${attTotal} (${att.accuracy ?? 0}%)${attDate ? ` · ${attDate}` : ""}`;
                    return (
                      <option key={att.id || idx} value={att.id || ""}>
                        {attLabel}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          )}

          {/* Score / Accuracy Summary Strip */}
          {hasSavedAttempt ? (
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-border bg-muted/30 p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-0.5">
                  <Award className="w-3 h-3 text-emerald-500" /> Score
                </div>
                <p className="text-sm font-bold text-foreground tabular-nums">
                  {correct}/{total || "—"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-0.5">
                  <Target className="w-3 h-3 text-primary" /> Accuracy
                </div>
                <p
                  className={`text-sm font-bold tabular-nums ${
                    accuracy >= 75
                      ? "text-emerald-600 dark:text-emerald-400"
                      : accuracy >= 50
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {accuracy}%
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-0.5">
                  <Clock className="w-3 h-3 text-amber-500" /> Time
                </div>
                <p className="text-sm font-bold text-foreground tabular-nums">
                  {durationSec > 0 ? formatDuration(durationSec) : "—"}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-3 py-2.5 text-xs text-muted-foreground">
              This topic is marked as completed. Review solutions or start a fresh attempt below — your progress is safely preserved.
            </div>
          )}

          {dateLabel && (
            <div className="flex items-center justify-between text-[11px] text-muted-foreground px-0.5">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Completed on {dateLabel}
              </span>
              {activeAttempt?.wrong != null && (
                <span className="tabular-nums">
                  {correct} right · {activeAttempt.wrong} wrong
                  {activeAttempt.skipped > 0 ? ` · ${activeAttempt.skipped} skipped` : ""}
                </span>
              )}
            </div>
          )}

          {/* Primary Action Buttons */}
          <div className="space-y-2 pt-1">
            {typeof onViewSolutions === "function" && hasSavedAttempt && (
              <button
                type="button"
                onClick={() => onViewSolutions(activeAttempt)}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-4 text-xs sm:text-sm font-bold shadow-sm transition-all active:scale-[0.99] cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                View Solutions &amp; Analysis
              </button>
            )}

            {typeof onReattend === "function" && (
              <button
                type="button"
                onClick={() => onReattend(activeAttempt)}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 hover:bg-primary/15 text-primary py-2.5 px-4 text-xs sm:text-sm font-bold transition-all active:scale-[0.99] cursor-pointer"
              >
                <RotateCw className="w-4 h-4" />
                Re-attend Quiz
              </button>
            )}

            {typeof onOpenBankPreview === "function" && (
              <button
                type="button"
                onClick={onOpenBankPreview}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background hover:bg-accent text-muted-foreground hover:text-foreground py-2 px-3 text-xs font-medium transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Browse Question Bank &amp; Quiz Settings
              </button>
            )}
          </div>

          <p className="text-[10px] text-center text-muted-foreground">
            Re-attending saves a new attempt while keeping all past scores in your Mock Log.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AttendedQuizActionModal;

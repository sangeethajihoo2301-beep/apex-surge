import { useState, useEffect, useMemo } from "react";
import { X, RotateCw, Plus, Pencil, Trash2, Loader2, CheckCircle2, XCircle, MinusCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDuration } from "@/lib/studyUtils";
import { QuestionDisplay } from "./QuestionDisplay";
import { AnswerExplanation } from "./AnswerExplanation";
import { MathRenderer } from "./MathRenderer";
import { hydrateQuizAttempt } from "@/utils/quizLogHydrator";

const REVIEW_PAGE_SIZE = 20;

/**
 * QuizSolutionReviewModal
 * Opens any completed quiz attempt in Review Mode:
 *  - Dynamically hydrates compact quiz logs from the question bank module by quizId + overlays userAnswersMap
 *  - Paginates 20 questions per page for smooth 60 FPS scrolling
 *  - Supports filtering by All / Wrong / Correct / Skipped
 *  - Shows selected answer, correct answer, per-question time, and step-by-step AnswerExplanation
 */
export function QuizSolutionReviewModal({
  attempt,
  allGroupAttempts = [],
  onClose,
  onReattend,
  onAddQuestions,
  onEditQuestion,
  onDeleteAttempt,
}) {
  const [hydratedAttempt, setHydratedAttempt] = useState(attempt);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all"); // "all" | "wrong" | "correct" | "skipped"
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    if (!attempt) return;
    setFilter("all");
    setPage(1);

    const hasInlineQs = Array.isArray(attempt.questions) && attempt.questions.length > 0;
    if (!hasInlineQs) setLoading(true);
    setHydratedAttempt(attempt);

    hydrateQuizAttempt(attempt)
      .then((res) => {
        if (!active) return;
        setHydratedAttempt(res);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  const questions = useMemo(() => {
    return Array.isArray(hydratedAttempt?.questions) ? hydratedAttempt.questions : [];
  }, [hydratedAttempt]);

  const indexedQuestions = useMemo(() => {
    return questions.map((q, idx) => ({ q, originalIndex: idx }));
  }, [questions]);

  const counts = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    for (const { q } of indexedQuestions) {
      if (q.userAnswer === undefined || q.userAnswer === null) skipped++;
      else if (q.userAnswer === q.answer) correct++;
      else wrong++;
    }
    return { all: indexedQuestions.length, correct, wrong, skipped };
  }, [indexedQuestions]);

  const filteredQuestions = useMemo(() => {
    if (filter === "all") return indexedQuestions;
    if (filter === "correct") {
      return indexedQuestions.filter(({ q }) => q.userAnswer != null && q.userAnswer === q.answer);
    }
    if (filter === "wrong") {
      return indexedQuestions.filter(({ q }) => q.userAnswer != null && q.userAnswer !== q.answer);
    }
    return indexedQuestions.filter(({ q }) => q.userAnswer === undefined || q.userAnswer === null);
  }, [indexedQuestions, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / REVIEW_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedQuestions = useMemo(() => {
    const start = (safePage - 1) * REVIEW_PAGE_SIZE;
    return filteredQuestions.slice(start, start + REVIEW_PAGE_SIZE);
  }, [filteredQuestions, safePage]);

  if (!attempt) return null;

  const displayMock = hydratedAttempt || attempt;
  const totalQCount = displayMock.total_questions ?? displayMock.total ?? questions.length;
  const correctCount = displayMock.correct ?? counts.correct;
  const accuracy =
    displayMock.accuracy != null
      ? displayMock.accuracy
      : totalQCount > 0
      ? Math.round((correctCount / totalQCount) * 100)
      : 0;
  const durationSec = Number(displayMock.duration_seconds ?? displayMock.timeTaken ?? 0);

  return (
    <div
      className="fixed inset-0 z-[140] bg-black/60 backdrop-blur-xs flex items-end md:items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-card rounded-2xl border border-border w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-start justify-between gap-2 shrink-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" /> Solutions &amp; Analysis
              </span>
              {displayMock.exam && (
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                  {displayMock.exam}
                </span>
              )}
            </div>
            <p className="font-bold text-sm sm:text-base text-foreground truncate">
              {displayMock.name || displayMock.topic}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {displayMock.subject_name || displayMock.subject} · {displayMock.topic}
              {displayMock.date
                ? ` · ${new Date(`${displayMock.date}T12:00:00`).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}`
                : ""}
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {typeof onReattend === "function" && (
              <button
                type="button"
                onClick={() => onReattend(displayMock)}
                className="px-2.5 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                title="Re-attend this quiz (preserves past attempts)"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Re-attend</span>
              </button>
            )}
            {typeof onAddQuestions === "function" && (
              <button
                type="button"
                onClick={() => onAddQuestions(displayMock)}
                className="px-2.5 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 flex items-center gap-1 shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Add Qs</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Summary & Filter Bar */}
        <div className="px-4 py-2.5 border-b border-border/70 bg-background/60 space-y-2 shrink-0">
          <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
            <span className="font-semibold text-foreground tabular-nums">
              Score: {correctCount}/{totalQCount} · {accuracy}%
              {durationSec > 0 && ` · ⏱ ${formatDuration(durationSec)}`}
            </span>
            <div className="flex items-center gap-1">
              {[
                { id: "all", label: `All (${counts.all})` },
                { id: "wrong", label: `Wrong (${counts.wrong})`, activeCls: "bg-rose-500 text-white" },
                { id: "correct", label: `Right (${counts.correct})`, activeCls: "bg-emerald-600 text-white" },
                { id: "skipped", label: `Skip (${counts.skipped})`, activeCls: "bg-amber-500 text-white" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFilter(tab.id);
                    setPage(1);
                  }}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                    filter === tab.id
                      ? tab.activeCls || "bg-primary text-primary-foreground"
                      : "bg-muted/70 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {Array.isArray(allGroupAttempts) && allGroupAttempts.length > 1 && (
            <div className="rounded-lg border border-border p-2 bg-card/80">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-1">
                All Attempts ({allGroupAttempts.length})
              </p>
              <div className="space-y-0.5 max-h-24 overflow-y-auto">
                {allGroupAttempts.map((a, i) => (
                  <div key={a.id || i} className="flex items-center justify-between text-[11px] py-0.5">
                    <span>
                      {i + 1}.{" "}
                      {a.date
                        ? new Date(`${a.date}T12:00:00`).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })
                        : "Attempt"}
                    </span>
                    <span className="tabular-nums">
                      {a.correct}/{a.total_questions ?? a.total} · {a.accuracy}%
                    </span>
                    {(a.duration_seconds || a.timeTaken) > 0 && (
                      <span className="text-muted-foreground tabular-nums">
                        ⏱{formatDuration(a.duration_seconds || a.timeTaken)}
                      </span>
                    )}
                    {typeof onDeleteAttempt === "function" && (
                      <button
                        type="button"
                        onClick={() => onDeleteAttempt(a, i)}
                        className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive ml-1 cursor-pointer"
                        title="Delete attempt"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Questions Scroll Area */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <p className="text-xs font-medium">Loading solutions from question bank…</p>
            </div>
          ) : pagedQuestions.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              {questions.length === 0
                ? "No question data found for this attempt."
                : `No questions in the "${filter}" filter.`}
            </div>
          ) : (
            pagedQuestions.map(({ q, originalIndex }) => {
              const rawQTime =
                q.timeTaken ??
                q.time_taken_seconds ??
                displayMock.questionTimes?.[originalIndex] ??
                (durationSec > 0 && questions.length > 0
                  ? Math.max(1, Math.round(durationSec / questions.length))
                  : null);
              const qTimeSec = rawQTime != null ? Math.max(1, Math.round(Number(rawQTime) || 1)) : null;
              const isSlowQ = qTimeSec != null && qTimeSec > 30;
              const qTimeFormatted =
                qTimeSec != null
                  ? qTimeSec < 60
                    ? `${qTimeSec}s`
                    : `${Math.floor(qTimeSec / 60)}m${qTimeSec % 60 > 0 ? ` ${qTimeSec % 60}s` : ""}`
                  : null;
              const isCorrect = q.userAnswer != null && q.userAnswer === q.answer;
              const isSkipped = q.userAnswer === undefined || q.userAnswer === null;

              return (
                <div key={originalIndex} className="rounded-xl border border-border p-3 bg-background/40">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-start gap-1.5 flex-1 min-w-0">
                      <QuestionDisplay question={q} questionNumber={originalIndex + 1} size="compact" className="flex-1 min-w-0 text-xs" />
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" title="Correct" />
                      ) : isSkipped ? (
                        <MinusCircle className="w-4 h-4 text-amber-500 shrink-0" title="Skipped" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0" title="Incorrect" />
                      )}
                      {qTimeFormatted && (
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] tabular-nums border ${
                            isSlowQ
                              ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/40 font-bold"
                              : "bg-muted/60 text-muted-foreground border-border font-medium"
                          }`}
                        >
                          ⏱ {qTimeFormatted}
                        </span>
                      )}
                      {typeof onEditQuestion === "function" && (
                        <button
                          type="button"
                          onClick={() => onEditQuestion(q, originalIndex)}
                          className="p-1 rounded hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors flex-shrink-0 cursor-pointer"
                          title="Edit question"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1 pl-4">
                    {(q.options || []).map((o, oi) => {
                      const isAnswer = oi === q.answer;
                      const picked = q.userAnswer === oi;
                      return (
                        <div
                          key={oi}
                          className={`text-xs rounded-lg px-2 py-1 leading-relaxed font-medium ${
                            isAnswer
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-semibold"
                              : picked
                              ? "bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/30 font-semibold"
                              : "text-muted-foreground"
                          }`}
                        >
                          <span className="font-bold mr-1">{String.fromCharCode(65 + oi)}.</span>
                          <MathRenderer text={String(o ?? "")} inline={true} />
                          {isAnswer && <span className="ml-1 font-bold">✓</span>}
                          {picked && !isAnswer && <span className="ml-1 font-bold">✗ (Your pick)</span>}
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-muted-foreground mt-1.5 pl-4 flex items-center flex-wrap gap-x-1.5 gap-y-0.5">
                    <span>
                      Your answer:{" "}
                      <span
                        className={
                          isCorrect
                            ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                            : isSkipped
                            ? "text-amber-600 dark:text-amber-400 font-semibold"
                            : "text-rose-600 dark:text-rose-400 font-semibold"
                        }
                      >
                        {!isSkipped ? String.fromCharCode(65 + q.userAnswer) : "Skipped"}
                      </span>
                    </span>
                    <span>·</span>
                    <span>
                      Correct:{" "}
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {typeof q.answer === "number" ? String.fromCharCode(65 + q.answer) : "—"}
                      </span>
                    </span>
                  </p>

                  <div className="mt-1.5">
                    <AnswerExplanation
                      q={q}
                      showAnswer={false}
                      fallbackTopic={displayMock?.topic || ""}
                      fallbackSubject={displayMock?.subject_id || displayMock?.subject || ""}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="px-4 py-2.5 border-t border-border bg-muted/20 flex items-center justify-between text-xs shrink-0">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-card hover:bg-accent disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed font-medium"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <span className="text-muted-foreground font-medium tabular-nums">
              Page {safePage} of {totalPages} ({filteredQuestions.length} Qs)
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-card hover:bg-accent disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed font-medium"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default QuizSolutionReviewModal;

import { useState, useMemo, memo } from "react";
import confetti from "canvas-confetti";
import { Check, CheckCircle2, Play, Clock, Trash2, Repeat } from "lucide-react";
import { formatDuration, to12h, getSubjectById } from "@/lib/studyUtils";
import { getMocksByTopic } from "@/lib/storage";
import { useTimer } from "@/lib/TimerContext";
import { TimerPicker } from "./TimerPicker";
import { AttendedQuizActionModal } from "./AttendedQuizActionModal";
import { QuizSolutionReviewModal } from "./QuizSolutionReviewModal";
import { MockFlow } from "./MockFlow";

const TYPE_LABELS = {
  study: { label: "Study", cls: "text-blue-600 dark:text-blue-400 bg-blue-500/10" },
  revision: { label: "Revise", cls: "text-amber-600 dark:text-amber-400 bg-amber-500/10" },
  quiz: { label: "Quiz", cls: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10" },
};

function TaskRowComponent({ task, subject, onToggle, onDelete, onTopicClick, onToggleRepeat }) {
  const completed = task.status === "completed";
  const { activeTask, startTimer } = useTimer();
  const isActive = activeTask?.id === task.id;
  const typeLabel = TYPE_LABELS[task.type] || TYPE_LABELS.study;
  const [pop, setPop] = useState(null);
  const [showTimerPicker, setShowTimerPicker] = useState(false);
  const [showAttendedModal, setShowAttendedModal] = useState(false);
  const [reviewAttempt, setReviewAttempt] = useState(null);
  const [replayAttempt, setReplayAttempt] = useState(null);

  const quizAttempts = useMemo(() => {
    if (task.type !== "quiz") return [];
    return getMocksByTopic(task.subject_id, task.topic || task.title) || [];
  }, [task.type, task.subject_id, task.topic, task.title, reviewAttempt, replayAttempt]);

  const isAttendedQuiz = task.type === "quiz" && quizAttempts.length > 0;
  const latestQuiz = isAttendedQuiz ? quizAttempts[quizAttempts.length - 1] : null;
  const quizMarks = latestQuiz
    ? `${latestQuiz.correct}/${latestQuiz.total_questions ?? latestQuiz.total ?? 0}`
    : null;

  function handleToggle() {
    // Protect attended quiz tasks: clicking the green tick opens Solutions / Re-attend instead of unchecking
    if (isAttendedQuiz && completed) {
      setShowAttendedModal(true);
      return;
    }
    if (!completed) {
      confetti({ particleCount: 12, spread: 40, startVelocity: 20, origin: { y: 0.6 }, colors: ["#34d399", "#a78bfa"] });
      const cheers = ["Yes! 🎉", "Done! ✨", "Crushed it! 💪", "On fire! 🔥", "Brilliant! 🌟", "Great job! 🌟"];
      setPop(cheers[Math.floor(Math.random() * cheers.length)]);
      setTimeout(() => setPop(null), 1400);
    }
    onToggle(task.id);
  }

  function handleStartWithTarget(secs) {
    setShowTimerPicker(false);
    startTimer({
      id: task.id,
      title: task.title,
      subject_id: task.subject_id,
      subject_name: subject?.name,
      color: subject?.color,
      topic: task.topic || task.title,
      type: task.type || "study",
      target: secs,
    });
  }

  const resolvedSubject = subject || getSubjectById(task.subject_id);

  return (
    <>
      <div className="group relative rounded-xl border border-border bg-card p-2 transition-colors duration-150">
        {pop && (
          <span className="absolute left-8 -top-4 text-sm font-bold text-emerald-500 pointer-events-none z-10 whitespace-nowrap transition-transform duration-150">
            {pop}
          </span>
        )}
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggle}
            className="relative flex-shrink-0 w-7 h-7 flex items-center justify-center transition-transform duration-150 active:scale-90 cursor-pointer"
            aria-label={isAttendedQuiz && completed ? "View quiz solutions or re-attend" : "Toggle complete"}
            title={isAttendedQuiz && completed ? "Attended quiz — click to View Solutions or Re-attend" : "Toggle complete"}
          >
            <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors duration-150 ${completed || isAttendedQuiz ? "bg-emerald-500 border-transparent" : "border-border hover:border-emerald-500"}`}>
              {(completed || isAttendedQuiz) && (
                <span>
                  <Check className="w-3 h-3 text-white" strokeWidth={3} />
                </span>
              )}
            </span>
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (isAttendedQuiz) {
                    setShowAttendedModal(true);
                  } else {
                    onTopicClick?.(task);
                  }
                }}
                className={`text-sm font-medium truncate text-left flex-1 min-w-0 cursor-pointer ${completed ? "line-through text-muted-foreground" : "text-foreground hover:text-primary"}`}
              >
                {task.title}
              </button>
              <button
                onClick={() => {
                  if (isActive) return;
                  setShowTimerPicker(true);
                }}
                disabled={completed || isActive}
                className={`flex-shrink-0 flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium tabular-nums transition-colors duration-150 ${isActive ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" : "bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20"} ${completed ? "opacity-40 cursor-not-allowed" : ""}`}
                title="Set focus duration & start timer"
              >
                {isActive ? <><span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" /> On</> : <><Play className="w-2.5 h-2.5" /> Timer</>}
                {task.time_spent > 0 ? ` · ${formatDuration(task.time_spent)}` : null}
              </button>
            </div>
            <div className="flex items-center justify-between gap-1.5 mt-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className={`text-[10px] font-bold ${typeLabel.cls} px-1.5 py-0.5 rounded`}>{typeLabel.label}</span>
                {quizMarks && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowAttendedModal(true);
                    }}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums transition-colors cursor-pointer"
                    title="View Solutions & Analysis or Re-attend Quiz"
                  >
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    {quizMarks}
                  </button>
                )}
                {task.reminder_time && (
                  <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                    <Clock className="w-2.5 h-2.5" /> {to12h(task.reminder_time)}
                  </span>
                )}
              </div>
              <button onClick={() => onToggleRepeat?.(task.id)} title="Repeat daily" className={`flex items-center justify-center rounded-md p-1 transition-colors ${task.repeat ? "text-primary bg-primary/10" : "text-muted-foreground/40 hover:text-muted-foreground"}`}>
                <Repeat className="w-4 h-4" />
              </button>
            </div>
          </div>

          <button
            onClick={() => onDelete(task.id)}
            className="flex-shrink-0 p-1.5 rounded-lg text-muted-foreground/40 hover:text-destructive hover:bg-destructive/10 transition-colors duration-150"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {showTimerPicker && (
        <TimerPicker
          onPick={handleStartWithTarget}
          onClose={() => setShowTimerPicker(false)}
        />
      )}

      {showAttendedModal && (
        <AttendedQuizActionModal
          isOpen={showAttendedModal}
          title={task.topic || task.title}
          subjectName={resolvedSubject?.name}
          attempts={quizAttempts}
          onClose={() => setShowAttendedModal(false)}
          onViewSolutions={(att) => {
            setShowAttendedModal(false);
            setReviewAttempt(att);
          }}
          onReattend={(att) => {
            setShowAttendedModal(false);
            setReplayAttempt(att || latestQuiz);
          }}
        />
      )}

      {reviewAttempt && (
        <QuizSolutionReviewModal
          attempt={reviewAttempt}
          allGroupAttempts={quizAttempts}
          onClose={() => setReviewAttempt(null)}
          onReattend={(att) => {
            setReviewAttempt(null);
            setReplayAttempt(att || latestQuiz);
          }}
        />
      )}

      {replayAttempt && resolvedSubject && (
        <MockFlow
          subject={resolvedSubject}
          topic={replayAttempt.topic || task.topic || task.title}
          heading={replayAttempt.heading || replayAttempt.heading_title}
          headingId={replayAttempt.heading_id || replayAttempt.headingId}
          topicId={replayAttempt.topic_id || replayAttempt.topicId}
          replay={replayAttempt}
          onClose={() => setReplayAttempt(null)}
          onDone={() => setReplayAttempt(null)}
        />
      )}
    </>
  );
}

export const TaskRow = memo(TaskRowComponent);
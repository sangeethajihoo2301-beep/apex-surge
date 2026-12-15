import { useState, useEffect, memo, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { formatDuration } from "@/lib/studyUtils";

/** Original circular focus timer — full-screen black background, celebration
 *  only after the target is reached. No mascot/runner animation. */
export const FocusTimerScene = memo(function FocusTimerScene({ elapsed = 0, target, paused }) {
  const safeElapsed = typeof elapsed === "number" && !isNaN(elapsed) ? Math.max(0, elapsed) : 0;
  const goal = typeof target === "number" && !isNaN(target) && target > 0 ? target : 25 * 60;
  const progress = useMemo(() => Math.max(0, Math.min(1, safeElapsed / goal)), [safeElapsed, goal]);
  const reached = progress >= 1;
  const [celebrated, setCelebrated] = useState(false);

  useEffect(() => {
    if (reached && !celebrated) {
      setCelebrated(true);
      const fire = (opts) => confetti({ particleCount: 80, spread: 70, origin: { y: 0.4 }, ...opts });
      fire();
      setTimeout(() => fire({ angle: 60 }), 200);
      setTimeout(() => fire({ angle: 120 }), 400);
      setTimeout(() => confetti({ particleCount: 140, spread: 110, startVelocity: 45, origin: { y: 0.5 } }), 600);
    }
    if (!reached) setCelebrated(false);
  }, [reached, celebrated]);

  const radius = 90;
  const circumference = useMemo(() => 2 * Math.PI * radius, [radius]);
  const dashOffset = useMemo(() => circumference * (1 - progress), [circumference, progress]);
  const ringColor = useMemo(() => reached ? "#10b981" : paused ? "#f43f5e" : "hsl(var(--primary))", [reached, paused]);

  const formattedElapsed = useMemo(() => formatDuration(safeElapsed), [safeElapsed]);
  const formattedLeft = useMemo(() => (goal && !reached ? formatDuration(Math.max(0, goal - safeElapsed)) : null), [goal, reached, safeElapsed]);

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center">
      <div className="relative w-56 h-56">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
          <motion.circle
            cx="100" cy="100" r={radius} fill="none"
            stroke={ringColor}
            strokeWidth="8" strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl md:text-5xl font-bold tabular-nums tracking-tight text-white">{formattedElapsed}</span>
          <div className={`mt-2 text-xs font-semibold uppercase tracking-widest ${paused ? "text-rose-500" : reached ? "text-emerald-500" : "text-primary"}`}>
            {reached ? "Done!" : paused ? "Paused" : "Focusing"}
          </div>
          {formattedLeft && <span className="mt-1 text-[11px] text-white/40 tabular-nums">{formattedLeft} left</span>}
        </div>
      </div>

      <AnimatePresence>
        {reached && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-center"
          >
            <p className="text-2xl mb-1">🎉🏆</p>
            <p className="text-sm font-semibold text-emerald-400">Session complete!</p>
            <p className="text-xs text-white/60 mt-0.5">Amazing focus — you hit your target!</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
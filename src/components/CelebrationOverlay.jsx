import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

const COLORS = ["#8b5cf6", "#ec4899", "#10b981", "#f59e0b", "#3b82f6"];

export function CelebrationOverlay({ show = false, message = "", subtitle = "", onDone = () => {} }) {
  useEffect(() => {
    if (!show) return;

    // Single light confetti burst on trigger
    try {
      confetti({
        particleCount: 28,
        spread: 55,
        origin: { y: 0.6 },
        colors: COLORS,
        ticks: 120,
        scalar: 0.9,
      });
    } catch {}

    // Auto-close cleanly in exactly 2.0 seconds
    const t = setTimeout(() => onDone?.(), 2000);
    return () => clearTimeout(t);
  }, [show, onDone]);

  if (!show) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] pointer-events-none flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: -10 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="relative text-center bg-card/95 backdrop-blur-md rounded-2xl px-6 py-4 border border-primary/30 shadow-xl max-w-xs pointer-events-auto"
        >
          <div className="text-3xl mb-1">🎯</div>
          <p className="text-sm md:text-base font-bold text-foreground">{message || "80%+ Accuracy!"}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle || "Great job! Topic mastered."}</p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

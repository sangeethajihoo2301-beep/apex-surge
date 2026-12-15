import { motion } from "framer-motion";
import { currentVibe } from "@/lib/themes";

/** Floating animated mascot that reflects the active theme vibe. */
export function ThemeMascot() {
  const vibe = currentVibe();
  return (
    <div className="fixed bottom-6 right-6 z-0 pointer-events-none select-none hidden md:flex flex-col items-center gap-1 opacity-80">
      <motion.div
        animate={{ y: [0, -12, 0], rotate: [0, 8, -8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="text-7xl drop-shadow-[0_0_20px_hsl(var(--primary)/0.4)]"
      >
        {vibe.emoji}
      </motion.div>
      <motion.span
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        className="text-[10px] uppercase tracking-widest font-semibold text-primary/70"
      >
        {vibe.name} vibe
      </motion.span>
    </div>
  );
}
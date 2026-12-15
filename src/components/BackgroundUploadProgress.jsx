import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertCircle, Loader2, X } from "lucide-react";

export function BackgroundUploadProgress() {
  const [progressState, setProgressState] = useState({
    active: false,
    fileName: "",
    fileSize: "",
    percentage: 0,
    stage: "idle",
    statusMessage: "",
    currentItem: "",
    totalItems: 0,
    restoredItems: 0,
    errorMessage: "",
  });

  useEffect(() => {
    let hideTimer = null;
    const handleProgress = (event) => {
      const detail = event.detail;
      if (detail) {
        if (hideTimer) clearTimeout(hideTimer);
        setProgressState((prev) => ({
          ...prev,
          ...detail,
        }));
        if (detail.stage === "completed" || detail.percentage >= 100) {
          hideTimer = setTimeout(() => {
            setProgressState((prev) => ({ ...prev, active: false }));
          }, 2200);
        }
      }
    };

    window.addEventListener("apex-backup-upload-progress", handleProgress);
    return () => {
      if (hideTimer) clearTimeout(hideTimer);
      window.removeEventListener("apex-backup-upload-progress", handleProgress);
    };
  }, []);

  if (!progressState.active) {
    return null;
  }

  const isCompleted = progressState.stage === "completed" || progressState.percentage >= 100;
  const isError = progressState.stage === "error";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="fixed top-3 inset-x-0 mx-auto z-[99999] w-[94%] max-w-lg pointer-events-auto"
        id="background-upload-progress-card"
      >
        <div
          className={`p-3.5 rounded-2xl border shadow-2xl backdrop-blur-xl transition-all duration-300 ${
            isError
              ? "bg-red-950/90 border-red-500/40 text-red-100 shadow-red-950/40"
              : isCompleted
              ? "bg-emerald-950/90 border-emerald-500/40 text-emerald-100 shadow-emerald-950/40"
              : "bg-slate-900/95 border-violet-500/40 text-slate-100 shadow-violet-950/50"
          }`}
        >
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                  isError
                    ? "bg-red-500/20 text-red-400"
                    : isCompleted
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-violet-500/20 text-violet-400"
                }`}
              >
                {isError ? (
                  <AlertCircle className="w-4 h-4" />
                ) : isCompleted ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
                )}
              </div>
              <div className="min-w-0 flex flex-col">
                <div className="flex items-center gap-1.5 truncate">
                  <span className="text-xs font-bold truncate">
                    {isCompleted
                      ? "✓ Backup Restored!"
                      : isError
                      ? "Restore Failed"
                      : "Restoring in Background..."}
                  </span>
                  {progressState.fileSize && (
                    <span className="text-[10px] font-mono px-1.5 py-0.2 bg-white/10 rounded text-white/80 shrink-0">
                      {progressState.fileSize}
                    </span>
                  )}
                </div>
                <span className="text-[11px] opacity-75 truncate max-w-[280px]">
                  {progressState.fileName || "JSON Backup File"}
                </span>
              </div>
            </div>

            {/* Percentage Badge */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-baseline gap-0.5">
                <span className="text-lg font-black font-mono tracking-tight text-white">
                  {isError ? "0" : progressState.percentage}
                </span>
                <span className="text-xs font-bold text-violet-400">%</span>
              </div>
              {isError && (
                <button
                  onClick={() => setProgressState((prev) => ({ ...prev, active: false }))}
                  className="p-1 hover:bg-white/10 rounded-lg text-white/70 hover:text-white transition-colors"
                  title="Dismiss"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Animated Progress Bar */}
          <div className="relative w-full h-2 bg-black/40 rounded-full overflow-hidden p-0.5 border border-white/10 mb-1.5">
            <motion.div
              className={`h-full rounded-full transition-all duration-200 ${
                isError
                  ? "bg-red-500"
                  : isCompleted
                  ? "bg-gradient-to-r from-emerald-400 to-teal-300 shadow-[0_0_10px_rgba(52,211,153,0.6)]"
                  : "bg-gradient-to-r from-violet-500 via-indigo-400 to-cyan-400 shadow-[0_0_10px_rgba(139,92,246,0.6)]"
              }`}
              style={{ width: `${Math.min(100, progressState.percentage)}%` }}
            />
          </div>

          {/* Subtext and details */}
          <div className="flex items-center justify-between text-[10.5px] opacity-80">
            <span className="truncate pr-2">
              {isError
                ? progressState.errorMessage || "Failed to parse JSON file"
                : progressState.statusMessage || "Writing to IndexedDB and local storage..."}
            </span>
            {progressState.totalItems > 0 && !isError && (
              <span className="shrink-0 font-mono text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-white/90">
                {progressState.totalItems} keys
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

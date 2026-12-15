import { useState, useEffect, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, Play, Square, AlertTriangle, ChevronDown, Maximize2, X, Pause, Bell } from "lucide-react";
import { useTimer, useTimerElapsed, updateSWTimerNotification } from "@/lib/TimerContext";
import { formatDuration, getColor } from "@/lib/studyUtils";
import { Button } from "@/components/ui/button";
import { FocusTimerScene } from "./FocusTimerScene";

const MIN_KEY = "ssc_strict_min";

export const StrictStudyMode = memo(function StrictStudyMode() {
  const {
    activeTask,
    paused,
    pauseReason,
    distractions,
    warning,
    resume,
    pause,
    endTimer,
    cancelTimer,
    setWarning,
    strictMode,
    setStrictMode,
    targetSeconds = 0,
  } = useTimer() || {};

  const elapsed = useTimerElapsed();

  const [confirmEnd, setConfirmEnd] = useState(false);
  const [minimized, setMinimized] = useState(() => localStorage.getItem(MIN_KEY) === "1");
  const [notifPerm, setNotifPerm] = useState(() =>
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );

  useEffect(() => {
    if (typeof Notification !== "undefined") {
      setNotifPerm(Notification.permission);
    }
  }, [activeTask]);

  const handleEnableNotification = useCallback(async () => {
    if (typeof Notification !== "undefined") {
      try {
        const p = await Notification.requestPermission();
        setNotifPerm(p);
        if (p === "granted" && activeTask) {
          updateSWTimerNotification(activeTask, elapsed, paused, true, "", targetSeconds);
        }
      } catch (err) {
        console.warn("Permission error:", err);
      }
    }
  }, [activeTask, elapsed, paused, targetSeconds]);

  // Reset minimized when a session ends
  useEffect(() => {
    if (!activeTask) {
      setMinimized(false);
      localStorage.removeItem(MIN_KEY);
      setConfirmEnd(false);
    }
  }, [activeTask]);

  const minimize = useCallback(() => {
    setMinimized(true);
    localStorage.setItem(MIN_KEY, "1");
  }, []);

  const unMinimize = useCallback(() => {
    setMinimized(false);
    localStorage.removeItem(MIN_KEY);
  }, []);

  const handleTogglePause = useCallback(() => {
    if (paused) resume?.();
    else pause?.("Manually Paused");
    setConfirmEnd(false);
  }, [paused, resume, pause]);

  const handleEndAndSave = useCallback(() => {
    endTimer?.();
    setConfirmEnd(false);
  }, [endTimer]);

  const handleDiscard = useCallback(() => {
    cancelTimer?.();
    setConfirmEnd(false);
  }, [cancelTimer]);

  const showFull = activeTask && !minimized;

  return (
    <>
      <AnimatePresence>
        {showFull && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black flex flex-col"
          >
            <div className="flex items-center justify-between px-4" style={{ paddingTop: "calc(env(safe-area-inset-top) + 1rem)" }}>
              <div className="flex items-center gap-2">
                {notifPerm === "granted" ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-medium border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Notification Active
                  </span>
                ) : (
                  <button
                    onClick={handleEnableNotification}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] font-semibold border border-amber-500/40 animate-pulse transition-colors"
                    title="Click to allow notifications on Android"
                  >
                    <Bell className="w-3.5 h-3.5" /> Tap to Allow Notification
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setStrictMode(!strictMode)}
                  className={`flex items-center gap-1 text-xs rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
                    strictMode ? "text-amber-400 bg-amber-500/15 border border-amber-500/30" : "text-muted-foreground hover:bg-accent border border-border"
                  }`}
                  title="Strict mode: auto-pauses timer when you leave the app screen"
                >
                  <ShieldAlert className="w-3.5 h-3.5" /> Strict {strictMode ? "On" : "Off"}
                </button>
                <button
                  onClick={() => setConfirmEnd(true)}
                  className="flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-accent transition-colors"
                  title="End session"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  onClick={minimize}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground rounded-lg px-2.5 py-1.5 hover:bg-accent"
                >
                  Minimize <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {confirmEnd && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="flex flex-wrap items-center justify-center gap-2 px-4 pt-3">
                  <button onClick={handleTogglePause} className="flex items-center gap-1.5 rounded-full bg-amber-500/15 text-amber-400 px-4 py-2 text-xs font-medium hover:bg-amber-500/25">
                    {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />} {paused ? "Resume" : "Pause"}
                  </button>
                  <button onClick={handleEndAndSave} className="flex items-center gap-1.5 rounded-full bg-rose-600 text-white px-4 py-2 text-xs font-medium hover:bg-rose-700">
                    <Square className="w-3.5 h-3.5" /> End & Save
                  </button>
                  <button onClick={handleDiscard} className="flex items-center gap-1.5 rounded-full bg-slate-800 text-rose-300 border border-rose-500/30 px-4 py-2 text-xs font-medium hover:bg-rose-950/40">
                    <X className="w-3.5 h-3.5" /> Discard
                  </button>
                  <button onClick={() => setConfirmEnd(false)} className="flex items-center justify-center rounded-full border border-border text-muted-foreground px-3 py-2 text-xs hover:bg-accent">
                    Keep Focusing
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-col items-center gap-1.5 pt-3">
              <span className={`inline-flex items-center gap-2 rounded-full ${getColor(activeTask?.color).soft} ${getColor(activeTask?.color).text} px-4 py-1.5 text-sm font-medium`}>
                <span className={`w-2 h-2 rounded-full ${getColor(activeTask?.color).dot}`} />
                {activeTask?.subject_name || "Focus Session"}
              </span>
              <span className="text-xs font-light text-primary/80">🎯 {activeTask?.topic || activeTask?.title || "General"}</span>
              {activeTask?.target > 0 && (
                <span className="text-[11px] text-muted-foreground">
                  Target: {Math.round(activeTask.target / 60)} mins
                </span>
              )}
            </div>

            <div className="flex-1 flex flex-col items-center justify-center px-6">
              <div className="w-full max-w-md mx-auto mb-6">
                <FocusTimerScene elapsed={elapsed} target={activeTask?.target} paused={paused} />
              </div>

              <AnimatePresence>
                {warning && paused && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                    drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(e, info) => { if (Math.abs(info.offset.x) > 70) setWarning(false); }}
                    className="flex items-start gap-3 max-w-md rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 mb-4 cursor-grab active:cursor-grabbing shadow-lg">
                    <AlertTriangle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-rose-400">Strict Focus Mode Alert</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {pauseReason || "You left the app screen — study timer was automatically paused."} Swipe or tap to dismiss.
                      </p>
                    </div>
                    <button onClick={() => setWarning(false)} className="p-1 rounded hover:bg-rose-500/20 flex-shrink-0"><X className="w-3.5 h-3.5 text-rose-500" /></button>
                  </motion.div>
                )}
              </AnimatePresence>

              {distractions > 0 && (
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                  Distractions (app switches): <span className="font-bold text-rose-500">{distractions}</span>
                </div>
              )}
            </div>

            <div className="p-6 pb-10 flex flex-col items-center gap-3">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button
                  onClick={handleTogglePause}
                  size="lg"
                  variant={paused ? "default" : "outline"}
                  className={`rounded-full px-6 h-12 text-sm font-semibold ${
                    paused ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
                  }`}
                >
                  {paused ? <><Play className="w-4 h-4 mr-2" /> Resume</> : <><Pause className="w-4 h-4 mr-2" /> Pause</>}
                </Button>
                <Button
                  onClick={handleEndAndSave}
                  size="lg"
                  className="rounded-full px-6 h-12 text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-500/20"
                >
                  <Square className="w-4 h-4 mr-2" /> End & Save
                </Button>
                <Button
                  onClick={handleDiscard}
                  size="lg"
                  variant="ghost"
                  className="rounded-full px-4 h-12 text-sm text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                >
                  Discard
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimized floating pill */}
      <AnimatePresence>
        {activeTask && minimized && (
          <motion.button
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            onClick={unMinimize}
            className="fixed bottom-20 md:bottom-6 right-4 z-[95] flex items-center gap-2.5 rounded-full bg-card border border-amber-500/40 shadow-lg shadow-amber-500/10 pl-2.5 pr-4 py-2"
          >
            <span className={`w-8 h-8 rounded-full flex items-center justify-center ${paused ? "bg-rose-500/15" : "bg-amber-500/15"}`}>
              {paused ? <Play className="w-4 h-4 text-rose-500" /> : <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />}
            </span>
            <div className="text-left">
              <p className="text-[10px] text-muted-foreground leading-none mb-0.5">{paused ? "Paused" : "Focusing"} · {activeTask?.subject_name || "Focus Session"}</p>
              <p className="text-sm font-bold tabular-nums leading-none">{formatDuration(elapsed)}</p>
            </div>
            <Maximize2 className="w-3.5 h-3.5 text-muted-foreground ml-1" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
});
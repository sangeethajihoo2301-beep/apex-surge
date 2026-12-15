import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Clock, Timer, Bell, Shield } from "lucide-react";
import { requestTimerNotificationPermission } from "@/lib/TimerContext";

const PRESETS = [
  { label: "15m", secs: 900 },
  { label: "25m", secs: 1500 },
  { label: "30m", secs: 1800 },
  { label: "45m", secs: 2700 },
  { label: "1 hr", secs: 3600 },
  { label: "2 hrs", secs: 7200 },
];

export function TimerPicker({ onPick, onClose, taskTitle, subjectName }) {
  const [custom, setCustom] = useState("");
  const [selected, setSelected] = useState(1800);

  async function handleConfirm(secs) {
    // Request notification permission during the click gesture
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "default") {
        await requestTimerNotificationPermission();
      }
    } catch {}

    const chosenSecs = secs || selected;
    onPick(chosenSecs);
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
      >
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full md:max-w-md rounded-t-3xl md:rounded-2xl border border-border bg-card shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                <Timer className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-foreground">Set Focus Duration</h3>
                {(taskTitle || subjectName) && (
                  <p className="text-xs text-muted-foreground truncate max-w-[240px]">
                    {subjectName ? `${subjectName} • ` : ""}{taskTitle || "Focus Session"}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Presets */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Select Preset Target</label>
            <div className="grid grid-cols-3 gap-2">
              {PRESETS.map((p) => {
                const isSelected = selected === p.secs && !custom;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setSelected(p.secs);
                      setCustom("");
                    }}
                    className={`h-11 rounded-xl border text-sm font-semibold transition-all flex items-center justify-center ${
                      isSelected
                        ? "border-amber-500 bg-amber-500/15 text-amber-500 shadow-xs"
                        : "border-border bg-card/50 text-foreground hover:border-foreground/20 hover:bg-muted/40"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom duration */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Custom Target (minutes)</label>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                max="600"
                value={custom}
                onChange={(e) => {
                  setCustom(e.target.value);
                  if (e.target.value) {
                    setSelected(Math.max(1, parseInt(e.target.value, 10)) * 60);
                  }
                }}
                placeholder="e.g. 50"
                className="flex-1 h-11 rounded-xl border border-input bg-background px-3.5 text-sm outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500"
              />
            </div>
          </div>

          {/* Feature Badges */}
          <div className="rounded-xl bg-muted/40 p-3 space-y-2 text-xs border border-border/50">
            <div className="flex items-center gap-2 text-foreground font-medium">
              <Bell className="w-3.5 h-3.5 text-violet-500 shrink-0" />
              <span>Runs in background: lock screen & notification shade controls</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Shield className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Screen wake lock active • Optional strict mode in session</span>
            </div>
          </div>

          {/* Action button */}
          <button
            type="button"
            onClick={() => handleConfirm(custom ? Math.max(1, parseInt(custom, 10)) * 60 : selected)}
            className="w-full h-12 rounded-xl bg-amber-500 text-white font-bold flex items-center justify-center gap-2 hover:bg-amber-600 active:scale-[0.99] transition-all shadow-lg shadow-amber-500/20"
          >
            <Clock className="w-4 h-4" /> Start Focus Session
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
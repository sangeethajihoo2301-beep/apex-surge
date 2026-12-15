import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Play,
  Settings2,
  BookOpen,
} from "lucide-react";
import { SPEED_MATH_MODULES } from "@/lib/calcEngine";
import { saveSpeedMathConfig } from "@/lib/calcStorage";

export function SpeedMathConfigModal({
  module,
  initialConfig,
  isOpen,
  onClose,
  onStart,
  onOpenNotes,
}) {
  const [config, setConfig] = useState(() => ({
    range: initialConfig?.range || "1-30",
    customMin: initialConfig?.customMin || 1,
    customMax: initialConfig?.customMax || 30,
    mode: initialConfig?.mode || "standard",
    rootType: initialConfig?.rootType || "both",
    sqMax: initialConfig?.sqMax || 400,
    cubeMax: initialConfig?.cubeMax || 8000,
    denominatorSet: initialConfig?.denominatorSet || "standard",
    direction: initialConfig?.direction || "fraction_to_percent",
    maxDigit: initialConfig?.maxDigit || 10,
    format: initialConfig?.format || "2x1",
    decimalPlaces: initialConfig?.decimalPlaces || "1_or_2",
    count: initialConfig?.count || 20,
  }));

  if (!isOpen || !module) return null;

  function update(fields) {
    setConfig((prev) => ({ ...prev, ...fields }));
  }

  function handleStart() {
    // Persist configuration in localStorage permanently
    saveSpeedMathConfig(module.id, config);
    onStart(module.id, config);
  }

  const moduleInfo = SPEED_MATH_MODULES.find((m) => m.id === module.id) || module;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-border/80 bg-muted/20">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                {moduleInfo.symbol || <Settings2 className="w-4 h-4" />}
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground leading-none">
                  {moduleInfo.title}
                </h3>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-none">
                  Configure speed math parameters
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Body: Topic Specific Configuration */}
          <div className="p-4 overflow-y-auto space-y-4 text-xs">
            {/* 1. SQUARES CONFIG */}
            {module.id === "squares" && (
              <div className="space-y-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">
                    Range of Numbers
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "1-20", label: "1 to 20", desc: "1² – 400" },
                      { id: "1-30", label: "1 to 30", desc: "1² – 900" },
                      { id: "1-50", label: "1 to 50", desc: "1² – 2500" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update({ range: opt.id })}
                        className={`p-2 rounded-xl border text-center transition-all ${
                          config.range === opt.id
                            ? "border-primary bg-primary/10 text-primary font-bold shadow-2xs ring-1 ring-primary/30"
                            : "border-border bg-background hover:bg-accent text-foreground"
                        }`}
                      >
                        <p className="font-bold text-xs">{opt.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-foreground block mb-1.5">
                    Question Mode
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => update({ mode: "standard" })}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        config.mode === "standard"
                          ? "border-primary bg-primary/10 text-primary font-bold ring-1 ring-primary/30"
                          : "border-border bg-background hover:bg-accent text-foreground"
                      }`}
                    >
                      <p className="font-bold text-xs">Standard (n² = ?)</p>
                      <p className="text-[10px] text-muted-foreground">e.g. 24² = 576</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => update({ mode: "mixed" })}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        config.mode === "mixed"
                          ? "border-primary bg-primary/10 text-primary font-bold ring-1 ring-primary/30"
                          : "border-border bg-background hover:bg-accent text-foreground"
                      }`}
                    >
                      <p className="font-bold text-xs">Mixed (n² & √n²)</p>
                      <p className="text-[10px] text-muted-foreground">e.g. 24² & √576</p>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 2. CUBES CONFIG */}
            {module.id === "cubes" && (
              <div className="space-y-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">
                    Range of Numbers
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "1-15", label: "1 to 15", desc: "1³ – 3,375" },
                      { id: "1-20", label: "1 to 20", desc: "1³ – 8,000" },
                      { id: "1-30", label: "1 to 30", desc: "1³ – 27,000" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update({ range: opt.id })}
                        className={`p-2 rounded-xl border text-center transition-all ${
                          config.range === opt.id
                            ? "border-primary bg-primary/10 text-primary font-bold shadow-2xs ring-1 ring-primary/30"
                            : "border-border bg-background hover:bg-accent text-foreground"
                        }`}
                      >
                        <p className="font-bold text-xs">{opt.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-foreground block mb-1.5">
                    Question Mode
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => update({ mode: "standard" })}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        config.mode === "standard"
                          ? "border-primary bg-primary/10 text-primary font-bold ring-1 ring-primary/30"
                          : "border-border bg-background hover:bg-accent text-foreground"
                      }`}
                    >
                      <p className="font-bold text-xs">Standard (n³ = ?)</p>
                      <p className="text-[10px] text-muted-foreground">e.g. 14³ = 2,744</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => update({ mode: "mixed" })}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        config.mode === "mixed"
                          ? "border-primary bg-primary/10 text-primary font-bold ring-1 ring-primary/30"
                          : "border-border bg-background hover:bg-accent text-foreground"
                      }`}
                    >
                      <p className="font-bold text-xs">Mixed (n³ & ∛n³)</p>
                      <p className="text-[10px] text-muted-foreground">e.g. 14³ & ∛2744</p>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 3. ROOTS CONFIG */}
            {module.id === "roots" && (
              <div className="space-y-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">
                    Root Type
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "both", label: "Mixed", desc: "√x & ∛x" },
                      { id: "square", label: "Square Roots", desc: "√x only" },
                      { id: "cube", label: "Cube Roots", desc: "∛x only" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update({ rootType: opt.id })}
                        className={`p-2 rounded-xl border text-center transition-all ${
                          config.rootType === opt.id
                            ? "border-primary bg-primary/10 text-primary font-bold shadow-2xs ring-1 ring-primary/30"
                            : "border-border bg-background hover:bg-accent text-foreground"
                        }`}
                      >
                        <p className="font-bold text-xs">{opt.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-foreground block mb-1">
                      Perfect Square Limit
                    </label>
                    <select
                      value={config.sqMax}
                      onChange={(e) => update({ sqMax: parseInt(e.target.value, 10) })}
                      className="w-full px-2.5 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="400">Up to 400 (√1 – √400 [20])</option>
                      <option value="900">Up to 900 (√1 – √900 [30])</option>
                      <option value="2500">Up to 2500 (√1 – √2500 [50])</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-foreground block mb-1">
                      Cube Root Limit
                    </label>
                    <select
                      value={config.cubeMax}
                      onChange={(e) => update({ cubeMax: parseInt(e.target.value, 10) })}
                      className="w-full px-2.5 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="1000">Up to 1,000 (∛1 – ∛1000 [10])</option>
                      <option value="8000">Up to 8,000 (∛1 – ∛8000 [20])</option>
                      <option value="27000">Up to 27,000 (∛1 – ∛27000 [30])</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* 4. FRACTIONS TO PERCENTAGES CONFIG */}
            {module.id === "fractions" && (
              <div className="space-y-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">
                    Fraction Set / Denominators
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      {
                        id: "standard",
                        label: "Standard (1/2 to 1/20)",
                        desc: "Unit fractions: 1/2, 1/3, 1/4... 1/20",
                      },
                      {
                        id: "essential",
                        label: "Standard + Multiples",
                        desc: "Includes 2/3, 3/4, 3/8, 5/8, 7/8, 4/7, 5/6",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update({ denominatorSet: opt.id })}
                        className={`p-2 rounded-xl border text-left transition-all ${
                          config.denominatorSet === opt.id
                            ? "border-primary bg-primary/10 text-primary font-bold shadow-2xs ring-1 ring-primary/30"
                            : "border-border bg-background hover:bg-accent text-foreground"
                        }`}
                      >
                        <p className="font-bold text-xs">{opt.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-foreground block mb-1.5">
                    Conversion Direction
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => update({ direction: "fraction_to_percent" })}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        config.direction === "fraction_to_percent"
                          ? "border-primary bg-primary/10 text-primary font-bold ring-1 ring-primary/30"
                          : "border-border bg-background hover:bg-accent text-foreground"
                      }`}
                    >
                      <p className="font-bold text-xs">Fraction → %</p>
                      <p className="text-[10px] text-muted-foreground">e.g. 1/8 = 12.5%</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => update({ direction: "percent_to_fraction" })}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        config.direction === "percent_to_fraction"
                          ? "border-primary bg-primary/10 text-primary font-bold ring-1 ring-primary/30"
                          : "border-border bg-background hover:bg-accent text-foreground"
                      }`}
                    >
                      <p className="font-bold text-xs">% → Fraction</p>
                      <p className="text-[10px] text-muted-foreground">e.g. 37.5% = 3/8</p>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 5. FACTORIALS CONFIG */}
            {module.id === "factorials" && (
              <div className="space-y-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">
                    Maximum Factorial Number (n!)
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { val: 7, label: "Up to 7!", desc: "7! = 5,040" },
                      { val: 8, label: "Up to 8!", desc: "8! = 40,320" },
                      { val: 10, label: "Up to 10!", desc: "10! = 3.6M" },
                      { val: 12, label: "Up to 12!", desc: "12! = 479M" },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => update({ maxDigit: opt.val })}
                        className={`p-2 rounded-xl border text-center transition-all ${
                          config.maxDigit === opt.val
                            ? "border-primary bg-primary/10 text-primary font-bold shadow-2xs ring-1 ring-primary/30"
                            : "border-border bg-background hover:bg-accent text-foreground"
                        }`}
                      >
                        <p className="font-bold text-xs">{opt.label}</p>
                        <p className="text-[9px] text-muted-foreground mt-0.5">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-border/80 bg-background/60 p-2.5 space-y-1">
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                    Core Reference Values
                  </span>
                  <p className="text-[11px] text-muted-foreground font-mono">
                    0! = 1, 1! = 1, 2! = 2, 3! = 6, 4! = 24, 5! = 120, 6! = 720, 7! = 5040, 8! = 40320, 9! = 362880, 10! = 3628800
                  </p>
                </div>
              </div>
            )}

            {/* 6. DECIMAL MULTIPLICATION CONFIG */}
            {module.id === "decimals" && (
              <div className="space-y-3">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">
                    Digit Format
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { id: "1x1", label: "1×1", desc: "0.4 × 0.7" },
                      { id: "2x1", label: "2×1", desc: "1.4 × 0.6" },
                      { id: "2x2", label: "2×2", desc: "1.5 × 2.4" },
                      { id: "mixed", label: "Mixed", desc: "Random" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update({ format: opt.id })}
                        className={`p-2 rounded-xl border text-center transition-all ${
                          config.format === opt.id
                            ? "border-primary bg-primary/10 text-primary font-bold shadow-2xs ring-1 ring-primary/30"
                            : "border-border bg-background hover:bg-accent text-foreground"
                        }`}
                      >
                        <p className="font-bold text-xs">{opt.label}</p>
                        <p className="text-[9px] text-muted-foreground mt-0.5">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-border/80 bg-background/60 p-2.5">
                  <p className="text-[11px] text-muted-foreground">
                    <span className="font-bold text-foreground">Pro-Tip:</span> Multiply the base integers in your head, then count the total decimal places from both numbers to place the decimal point.
                  </p>
                </div>
              </div>
            )}

            {/* UNIVERSAL: Number of Questions Input */}
            <div className="pt-1 border-t border-border/70">
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-semibold text-foreground">
                  Number of Questions
                </label>
                <span className="text-[11px] font-bold text-primary tabular-nums">
                  {config.count} Questions
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[10, 20, 30, 50].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => update({ count: cnt })}
                    className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                      config.count === cnt
                        ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                        : "border-border bg-background hover:bg-accent text-foreground"
                    }`}
                  >
                    {cnt} Qs
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="p-3 sm:p-4 border-t border-border/80 bg-muted/10 flex items-center justify-between gap-2">
            <div>
              {onOpenNotes && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenNotes(module.id);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  title="Read Study Notes & Reference Tables"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Read Notes</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-border text-foreground hover:bg-accent text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStart}
                className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 active:scale-98 transition-all flex items-center gap-1.5 shadow-md shadow-primary/20 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" /> Start Practice
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

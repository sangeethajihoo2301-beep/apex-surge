import React, { useState } from "react";
import { motion } from "framer-motion";
import { X, Play, BookOpen, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { FRACTION_TABLE, FACTORIAL_TABLE } from "@/lib/calcEngine";

// Tables data: 5 Pages, 2 columns per page (6 & 7, 8 & 9, 11 & 12, 13 & 14, 15 & 16)
const TABLE_PAGES = [
  { id: 1, tables: [6, 7], label: "6 & 7" },
  { id: 2, tables: [8, 9], label: "8 & 9" },
  { id: 3, tables: [11, 12], label: "11 & 12" },
  { id: 4, tables: [13, 14], label: "13 & 14" },
  { id: 5, tables: [15, 16], label: "15 & 16" },
];
const MULTIPLIERS = Array.from({ length: 16 }, (_, i) => i + 1);

// Squares 1 to 50
const SQUARES_DATA = Array.from({ length: 50 }, (_, i) => {
  const n = i + 1;
  return { n, val: n * n };
});

// Cubes 1 to 50
const CUBES_DATA = Array.from({ length: 50 }, (_, i) => {
  const n = i + 1;
  return { n, val: n * n * n };
});

// Root values 1 to 20 only
const ROOTS_DATA = Array.from({ length: 20 }, (_, i) => {
  const n = i + 1;
  const sqrtVal = Math.sqrt(n);
  const isPerfect = Number.isInteger(sqrtVal);
  const valStr = isPerfect ? String(sqrtVal) : sqrtVal.toFixed(3);
  let simplified = null;
  if (n === 8) simplified = "2√2";
  else if (n === 12) simplified = "2√3";
  else if (n === 18) simplified = "3√2";
  else if (n === 20) simplified = "2√5";
  return { n, val: sqrtVal, valStr, isPerfect, simplified };
});

// Helper to split an array into sequential vertical columns (fills column 1 completely, then column 2)
function splitIntoColumns(items, cols = 2) {
  const perCol = Math.ceil(items.length / cols);
  const result = [];
  for (let i = 0; i < cols; i++) {
    result.push(items.slice(i * perCol, (i + 1) * perCol));
  }
  return result;
}

export function CalculationNotesModal({ topicId = "tables", onClose, onAttend }) {
  const [activePageIndex, setActivePageIndex] = useState(0); // 0 to 4 (5 pages total)

  function handlePrevPage() {
    setActivePageIndex((prev) => (prev > 0 ? prev - 1 : TABLE_PAGES.length - 1));
  }

  function handleNextPage() {
    setActivePageIndex((prev) => (prev < TABLE_PAGES.length - 1 ? prev + 1 : 0));
  }

  const currentPage = TABLE_PAGES[activePageIndex] || TABLE_PAGES[0];

  const titles = {
    tables: {
      title: "Multiplication Tables",
      subtitle: "6th to 16th Tables (excl. 10) in 5 Pages",
      badge: "5 Pages • 2 Columns",
    },
    squares: { title: "Squares Reference (1² – 50²)", subtitle: "Values from 1² up to 50² (Column-wise 1–25, 26–50)", badge: "1² – 50²" },
    cubes: { title: "Cubes Reference (1³ – 50³)", subtitle: "Values from 1³ up to 50³ (Column-wise 1–25, 26–50)", badge: "1³ – 50³" },
    roots: { title: "Square Roots (√1 – √20)", subtitle: "Values from √1 to √20 only (Column-wise √1–√10, √11–√20)", badge: "√1 – √20" },
    fractions: { title: "Fractions to Percentages", subtitle: "Standard SSC percentage table (Sequential Columns)", badge: "1/2 – 1/50" },
    factorials: { title: "Factorials (0! – 10!)", subtitle: "Instant core factorials reference (Column-wise 0!–5!, 6!–10!)", badge: "0! – 10!" },
  };

  const currentMeta = titles[topicId] || titles.tables;

  return (
    <div
      className="fixed inset-0 z-[150] bg-black/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-card text-card-foreground border border-border rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-border bg-muted/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-foreground truncate">
                  {currentMeta.title}
                </h3>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-primary/10 text-primary border border-primary/20">
                  {currentMeta.badge}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground truncate">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => {
                onClose();
                onAttend(topicId, topicId === "tables" ? { table: currentPage.tables[0] } : undefined);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs active:scale-95 transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Attend</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors cursor-pointer"
              title="Close notes"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto min-h-0 p-3 sm:p-5 space-y-4">
          {/* 1. TABLES VIEWER (5 Pages, 2 Columns: [6,7], [8,9], [11,12], [13,14], [15,16]) */}
          {topicId === "tables" && (
            <div className="space-y-3.5">
              {/* Page Selector Tabs */}
              <div className="flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={handlePrevPage}
                  className="p-2 rounded-lg border border-border bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer flex items-center gap-1 text-xs font-medium"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Prev</span>
                </button>

                <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 px-1 scrollbar-none flex-1 justify-center">
                  {TABLE_PAGES.map((page, idx) => (
                    <button
                      key={page.id}
                      type="button"
                      onClick={() => setActivePageIndex(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                        activePageIndex === idx
                          ? "bg-primary text-primary-foreground shadow-xs scale-105"
                          : "bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {page.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleNextPage}
                  className="p-2 rounded-lg border border-border bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer flex items-center gap-1 text-xs font-medium"
                  title="Next Page"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Page Indicator */}
              <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
                <span className="font-bold text-foreground">
                  Page {activePageIndex + 1} of {TABLE_PAGES.length} : Tables {currentPage.label}
                </span>
                <span className="text-[11px]">1 to 16 Multiplications</span>
              </div>

              {/* 2-Column Side-by-Side Tables Display */}
              <div className="grid grid-cols-2 gap-2 sm:gap-4 select-none">
                {currentPage.tables.map((tblNum) => (
                  <div
                    key={tblNum}
                    className="rounded-xl border border-primary/20 bg-card p-2.5 sm:p-4 shadow-sm flex flex-col"
                  >
                    <div className="flex items-center justify-between mb-2 pb-1.5 sm:pb-2 border-b border-border/80">
                      <span className="text-xs sm:text-sm font-bold text-primary flex items-center gap-1 sm:gap-1.5 truncate">
                        <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" /> Table of {tblNum}
                      </span>
                      <span className="text-[9px] sm:text-[10px] font-semibold text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded shrink-0">
                        1 to 16
                      </span>
                    </div>

                    <div className="flex flex-col gap-1 sm:gap-1.5 flex-1">
                      {MULTIPLIERS.map((m) => {
                        const ans = m * tblNum;
                        return (
                          <div
                            key={m}
                            className="flex items-center justify-between px-2 sm:px-3 py-1 sm:py-1.5 rounded-md sm:rounded-lg bg-muted/30 border border-border/50 hover:border-primary/40 transition-colors font-mono text-[11px] sm:text-xs"
                          >
                            <span className="text-muted-foreground font-semibold">
                              {m} × {tblNum}
                            </span>
                            <span className="text-muted-foreground/40 font-bold px-1">=</span>
                            <span className="text-foreground font-extrabold text-right">
                              {ans}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. SQUARES (1 to 50) - Column 1 (1–25), Column 2 (26–50) */}
          {topicId === "squares" && (
            <div className="space-y-3">
              <div className="p-2.5 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">50 Squares Master Table</span>
                <span className="text-[11px] text-muted-foreground">Column 1: 1²–25² • Column 2: 26²–50²</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:gap-4 select-none">
                {splitIntoColumns(SQUARES_DATA, 2).map((colItems, colIdx) => (
                  <div
                    key={colIdx}
                    className="rounded-xl border border-primary/20 bg-card p-2 sm:p-3 shadow-sm flex flex-col gap-1 sm:gap-1.5"
                  >
                    <div className="flex items-center justify-between mb-1 pb-1 border-b border-border/80 text-[10px] sm:text-xs font-bold text-primary">
                      <span>{colIdx === 0 ? "1² to 25²" : "26² to 50²"}</span>
                      <span className="text-muted-foreground font-normal">25 Values</span>
                    </div>
                    {colItems.map(({ n, val }) => {
                      const isLandmark = n % 10 === 0 || n === 25;
                      return (
                        <div
                          key={n}
                          className={`flex items-center justify-between px-2 sm:px-3 py-1 sm:py-1.5 rounded-md sm:rounded-lg border text-[11px] sm:text-xs font-mono transition-colors ${
                            isLandmark
                              ? "bg-primary/10 border-primary/40 font-bold text-primary"
                              : "bg-muted/30 border-border/60 text-foreground"
                          }`}
                        >
                          <span className="text-muted-foreground font-semibold">{n}²</span>
                          <span className="text-muted-foreground/40 font-bold px-1">=</span>
                          <span className="font-extrabold text-foreground text-right">{val}</span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. CUBES (1 to 50) - Column 1 (1–25), Column 2 (26–50) */}
          {topicId === "cubes" && (
            <div className="space-y-3">
              <div className="p-2.5 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">50 Cubes Master Table</span>
                <span className="text-[11px] text-muted-foreground">Column 1: 1³–25³ • Column 2: 26³–50³</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:gap-4 select-none">
                {splitIntoColumns(CUBES_DATA, 2).map((colItems, colIdx) => (
                  <div
                    key={colIdx}
                    className="rounded-xl border border-primary/20 bg-card p-2 sm:p-3 shadow-sm flex flex-col gap-1 sm:gap-1.5"
                  >
                    <div className="flex items-center justify-between mb-1 pb-1 border-b border-border/80 text-[10px] sm:text-xs font-bold text-amber-600 dark:text-amber-400">
                      <span>{colIdx === 0 ? "1³ to 25³" : "26³ to 50³"}</span>
                      <span className="text-muted-foreground font-normal">25 Values</span>
                    </div>
                    {colItems.map(({ n, val }) => {
                      const isLandmark = n % 10 === 0 || n === 5 || n === 25;
                      return (
                        <div
                          key={n}
                          className={`flex items-center justify-between px-2 sm:px-3 py-1 sm:py-1.5 rounded-md sm:rounded-lg border text-[11px] sm:text-xs font-mono transition-colors ${
                            isLandmark
                              ? "bg-amber-500/10 border-amber-500/30 font-bold text-amber-700 dark:text-amber-300"
                              : "bg-muted/30 border-border/60 text-foreground"
                          }`}
                        >
                          <span className="text-muted-foreground font-semibold">{n}³</span>
                          <span className="text-muted-foreground/40 font-bold px-1">=</span>
                          <span className="font-extrabold text-foreground text-right">
                            {val.toLocaleString()}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. ROOT VALUES (1 to 20 ONLY) - Column 1 (√1–√10), Column 2 (√11–√20) */}
          {topicId === "roots" && (
            <div className="space-y-3">
              <div className="p-2.5 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">Square Roots (√1 to √20 only)</span>
                <span className="text-[11px] text-muted-foreground">Column 1: √1–√10 • Column 2: √11–√20</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:gap-4 select-none">
                {splitIntoColumns(ROOTS_DATA, 2).map((colItems, colIdx) => (
                  <div
                    key={colIdx}
                    className="rounded-xl border border-primary/20 bg-card p-2 sm:p-3 shadow-sm flex flex-col gap-1 sm:gap-1.5"
                  >
                    <div className="flex items-center justify-between mb-1 pb-1 border-b border-border/80 text-[10px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <span>{colIdx === 0 ? "√1 to √10" : "√11 to √20"}</span>
                      <span className="text-muted-foreground font-normal">10 Values</span>
                    </div>
                    {colItems.map(({ n, valStr, isPerfect, simplified }) => (
                      <div
                        key={n}
                        className={`flex items-center justify-between px-2 sm:px-3 py-1 sm:py-1.5 rounded-md sm:rounded-lg border font-mono text-[11px] sm:text-xs ${
                          isPerfect
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold"
                            : "bg-muted/30 border-border/60 text-foreground"
                        }`}
                      >
                        <span className="font-bold text-muted-foreground">√{n}</span>
                        <div className="flex items-center gap-1.5">
                          {simplified && (
                            <span className="text-[9px] px-1 py-0.2 rounded bg-muted text-muted-foreground">
                              {simplified}
                            </span>
                          )}
                          <span className="text-muted-foreground/40 font-bold">=</span>
                          <span className="font-extrabold text-foreground text-right">
                            {isPerfect ? `${valStr}.0` : valStr}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. FRACTIONS TO PERCENTAGES - Column 1 (first half), Column 2 (second half) */}
          {topicId === "fractions" && (
            <div className="space-y-3">
              <div className="p-2.5 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">Fractions to Percentage Equivalents</span>
                <span className="text-[11px] text-muted-foreground">Sequential 2-Column Master Table</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:gap-4 select-none">
                {splitIntoColumns(FRACTION_TABLE, 2).map((colItems, colIdx) => (
                  <div
                    key={colIdx}
                    className="rounded-xl border border-primary/20 bg-card p-2 sm:p-3 shadow-sm flex flex-col gap-1 sm:gap-1.5"
                  >
                    <div className="flex items-center justify-between mb-1 pb-1 border-b border-border/80 text-[10px] sm:text-xs font-bold text-primary">
                      <span>{colIdx === 0 ? "Part 1" : "Part 2"}</span>
                      <span className="text-muted-foreground font-normal">{colItems.length} Values</span>
                    </div>
                    {colItems.map((item) => (
                      <div
                        key={item.fraction}
                        className="flex items-center justify-between px-2 sm:px-3 py-1 sm:py-1.5 rounded-md sm:rounded-lg border border-border/60 bg-muted/30 text-[11px] sm:text-xs font-mono"
                      >
                        <span className="font-bold text-muted-foreground">{item.fraction}</span>
                        <span className="text-muted-foreground/40 font-bold px-1">=</span>
                        <span className="font-extrabold text-foreground text-right">{item.str}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. FACTORIALS - Column 1 (0!–5!), Column 2 (6!–10!) */}
          {topicId === "factorials" && (
            <div className="space-y-3">
              <div className="p-2.5 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">Factorials (0! to 10!)</span>
                <span className="text-[11px] text-muted-foreground">Column 1: 0!–5! • Column 2: 6!–10!</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:gap-4 select-none">
                {splitIntoColumns(FACTORIAL_TABLE, 2).map((colItems, colIdx) => (
                  <div
                    key={colIdx}
                    className="rounded-xl border border-primary/20 bg-card p-2 sm:p-3 shadow-sm flex flex-col gap-1 sm:gap-1.5"
                  >
                    <div className="flex items-center justify-between mb-1 pb-1 border-b border-border/80 text-[10px] sm:text-xs font-bold text-primary">
                      <span>{colIdx === 0 ? "0! to 5!" : "6! to 10!"}</span>
                      <span className="text-muted-foreground font-normal">{colItems.length} Values</span>
                    </div>
                    {colItems.map((item) => (
                      <div
                        key={item.n}
                        className="flex items-center justify-between px-2 sm:px-3 py-1 sm:py-1.5 rounded-md sm:rounded-lg border border-border/60 bg-muted/30 text-[11px] sm:text-xs font-mono"
                      >
                        <span className="font-bold text-muted-foreground">{item.n}!</span>
                        <span className="text-muted-foreground/40 font-bold px-1">=</span>
                        <span className="font-extrabold text-foreground text-right">
                          {item.val.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-border bg-muted/15 flex items-center justify-between gap-3">
          <span className="text-[11px] text-muted-foreground">
            Review notes, then attend practice anytime.
          </span>
          <button
            onClick={() => {
              onClose();
              onAttend(topicId, topicId === "tables" ? { table: currentPage.tables[0] } : undefined);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-md active:scale-95 transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Attend Practice</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}

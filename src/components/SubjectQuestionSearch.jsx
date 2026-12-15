import { useState, useMemo, useEffect, useDeferredValue } from "react";
import { Search, X, Check, Copy, ChevronDown, ChevronUp, BookOpen, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import { QuestionEditModal } from "@/components/QuestionEditModal";
import { QuestionYearBadge } from "@/components/QuestionYearBadge";
import { resolveQuestionTopicLocation } from "@/utils/syllabusTopicResolver.js";
import { MathRenderer } from "./MathRenderer.jsx";
import {
  getDisplayQuestionId,
  getQuestionShiftCode,
  getQuestionShiftLabel,
  getQuestionYear,
  sortQuestionsByYearDesc,
} from "@/types/question";
import { CGL_2026_SHIFT_MAP } from "@/data/cgl2026Shifts";

let _cachedGetAllQuestionsForSubject = null;

export function SubjectQuestionSearch({ subjectId, subjectName, onAddTask }) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [copiedId, setCopiedId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [searchScope, setSearchScope] = useState("subject"); // 'subject' | 'all'
  const [selectedYear, setSelectedYear] = useState("all"); // 'all' | '2026' | '2025'
  const [selectedShift, setSelectedShift] = useState("all");
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [overridesVersion, setOverridesVersion] = useState(0);
  const [isSearchActivated, setIsSearchActivated] = useState(false);
  const [isIndexReady, setIsIndexReady] = useState(() => Boolean(_cachedGetAllQuestionsForSubject));

  useEffect(() => {
    const handleUpdate = () => setOverridesVersion((v) => v + 1);
    const handleBankLoaded = () => setOverridesVersion((v) => v + 1);
    window.addEventListener("ssc-question-overrides-updated", handleUpdate);
    window.addEventListener("ssc-question-bank-loaded", handleBankLoaded);
    return () => {
      window.removeEventListener("ssc-question-overrides-updated", handleUpdate);
      window.removeEventListener("ssc-question-bank-loaded", handleBankLoaded);
    };
  }, []);

  useEffect(() => {
    if (!isSearchActivated && !query.trim() && selectedShift === "all" && selectedYear === "all") return;
    let cancelled = false;
    if (_cachedGetAllQuestionsForSubject) {
      setIsIndexReady(true);
      return;
    }
    import("@/data/defaultTopicQuizzes")
      .then((mod) => {
        _cachedGetAllQuestionsForSubject = mod.getAllQuestionsForSubject;
        if (!cancelled) setIsIndexReady(true);
      })
      .catch((err) => console.warn("Failed to load question bank:", err));
    return () => {
      cancelled = true;
    };
  }, [isSearchActivated, query, selectedShift, selectedYear]);

  // Load question set ONLY once search is activated or user types/filters, and NEVER re-clone on keystrokes
  const shouldLoadQuestions =
    isSearchActivated || Boolean(query.trim()) || selectedShift !== "all" || selectedYear !== "all";
  const rawQuestions = useMemo(() => {
    if (!shouldLoadQuestions || !isIndexReady || !_cachedGetAllQuestionsForSubject) return [];
    const list = _cachedGetAllQuestionsForSubject(searchScope === "subject" ? subjectId : null, "cgl");
    return sortQuestionsByYearDesc(list);
  }, [shouldLoadQuestions, isIndexReady, subjectId, searchScope, overridesVersion]);

  // Extract unique shifts available in this set (2026 shifts first, then 2025 shifts)
  const availableShifts = useMemo(() => {
    const sMap = new Map();
    for (let i = 0; i < rawQuestions.length; i++) {
      const q = rawQuestions[i];
      const code = getQuestionShiftCode(q);
      const qYear = getQuestionYear(q);
      if (code) {
        if (!sMap.has(code)) {
          const shiftMeta2026 = CGL_2026_SHIFT_MAP[code];
          const label = shiftMeta2026
            ? `2026 · ${shiftMeta2026.shiftLabel} (${code})`
            : `${qYear} · Shift ${code}`;
          sMap.set(code, { id: code, label, year: qYear });
        }
      } else if (q.shift && !sMap.has(q.shift)) {
        sMap.set(q.shift, { id: q.shift, label: `${qYear} · ${q.shift}`, year: qYear });
      }
    }
    return Array.from(sMap.values()).sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      const parseShift = (s) => {
        const m2026 = s.match(/^(\d{1,2})([SO])S(\d)$/i);
        if (m2026) {
          const monthOrder = m2026[2].toUpperCase() === "S" ? 9 : 10;
          return monthOrder * 1000 + parseInt(m2026[1], 10) * 10 + parseInt(m2026[3], 10);
        }
        if (s.startsWith("14OS")) return 1000 + parseInt(s.slice(4) || "0", 10);
        const m = s.match(/^(\d+)S(\d+)$/);
        if (m) return parseInt(m[1], 10) * 10 + parseInt(m[2], 10);
        return s;
      };
      const va = parseShift(a.id);
      const vb = parseShift(b.id);
      if (typeof va === "number" && typeof vb === "number") return va - vb;
      return String(a.id).localeCompare(String(b.id));
    });
  }, [rawQuestions]);

  // Filter questions based on deferredQuery, year, and shift
  const filteredQuestions = useMemo(() => {
    const trimmed = deferredQuery.trim().toLowerCase();
    if (!trimmed && selectedShift === "all" && selectedYear === "all") return [];

    return rawQuestions.filter((q) => {
      const qYear = getQuestionYear(q);
      if (selectedYear !== "all" && qYear !== Number(selectedYear)) {
        return false;
      }

      // Shift filter
      if (selectedShift !== "all") {
        const qShiftCode = getQuestionShiftCode(q);
        const qShift = qShiftCode || q.shift;
        if (qShift !== selectedShift) return false;
      }

      if (!trimmed) return true;

      // Search across year, shift code/label, ID, question text, topic, options, and explanation
      const yearMatch = String(qYear).includes(trimmed);
      const displayId = getDisplayQuestionId(q).toLowerCase();
      const shiftCode = getQuestionShiftCode(q).toLowerCase();
      const shiftLabel = getQuestionShiftLabel(q).toLowerCase();
      const idMatch =
        displayId.includes(trimmed) ||
        shiftCode.includes(trimmed) ||
        shiftLabel.includes(trimmed) ||
        (q.quesId || q.id || "").toLowerCase().includes(trimmed);
      const textMatch = (q.question || "").toLowerCase().includes(trimmed);
      const topicMatch = (q.topic || q.topicName || "").toLowerCase().includes(trimmed);
      const explanationMatch = (q.explanation || "").toLowerCase().includes(trimmed);
      const optionsMatch = Array.isArray(q.options)
        ? q.options.some((opt) => String(opt).toLowerCase().includes(trimmed))
        : false;

      return yearMatch || idMatch || textMatch || topicMatch || explanationMatch || optionsMatch;
    });
  }, [rawQuestions, deferredQuery, selectedShift, selectedYear]);

  function handleCopy(text, id) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast({ title: "Copied to clipboard", description: text });
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="rounded-xl border border-border bg-card p-3.5 space-y-3 shadow-xs">
      {/* Search Header Bar */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <Search className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-xs font-semibold text-foreground flex items-center gap-1.5 flex-wrap">
                Quiz Questions Finder
                {rawQuestions.length > 0 && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/15 text-primary">
                    {rawQuestions.length.toLocaleString()} Questions
                  </span>
                )}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Compact Year Filter Toggle (All | 2026 | 2025) */}
            <div className="flex items-center gap-0.5 bg-muted/60 p-0.5 rounded-lg text-[11px] border border-border/60">
              {["all", "2026", "2025"].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setIsSearchActivated(true);
                    setSelectedYear(yr);
                  }}
                  className={`px-2 py-0.5 rounded-md font-medium transition-all cursor-pointer ${
                    selectedYear === yr
                      ? yr === "2026"
                        ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold shadow-xs"
                        : yr === "2025"
                        ? "bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold shadow-xs"
                        : "bg-card text-foreground shadow-xs font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {yr === "all" ? "All" : yr}
                </button>
              ))}
            </div>

            {/* Shift Selector */}
            {availableShifts.length > 0 && (
              <select
                id="search-shift-selector"
                value={selectedShift}
                onFocus={() => setIsSearchActivated(true)}
                onChange={(e) => {
                  setIsSearchActivated(true);
                  setSelectedShift(e.target.value);
                }}
                className="h-7 text-[11px] font-medium bg-muted/60 hover:bg-muted border border-border/70 rounded-lg px-2 py-0.5 text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary transition-colors cursor-pointer"
                title="Filter by Exam Shift"
              >
                <option value="all">All Shifts ({availableShifts.length})</option>
                {availableShifts.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            )}

            {/* Scope Selector: Current Subject vs All Subjects */}
            <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-lg text-[11px]">
              <button
                type="button"
                id="search-scope-subject-btn"
                onClick={() => setSearchScope("subject")}
                className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                  searchScope === "subject" ? "bg-card text-foreground shadow-xs font-semibold" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {subjectName || "Subject"}
              </button>
              <button
                type="button"
                id="search-scope-all-btn"
                onClick={() => setSearchScope("all")}
                className={`px-2 py-0.5 rounded-md font-medium transition-all ${
                  searchScope === "all" ? "bg-card text-foreground shadow-xs font-semibold" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                All Subjects
              </button>
            </div>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative flex items-center">
          <Search className="absolute left-3 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            value={query}
            onFocus={() => setIsSearchActivated(true)}
            onChange={(e) => {
              setIsSearchActivated(true);
              setQuery(e.target.value);
            }}
            placeholder={`Search CGL ${searchScope === "subject" ? (subjectName || "subject") : "all"} by year (2026/2025), shift (1OS1), ID (1OS1.Q1), or keyword...`}
            className="pl-9 pr-8 h-9 text-xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2.5 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results View */}
      {(query.trim() || selectedShift !== "all" || selectedYear !== "all") && (
        <div className="space-y-2 pt-1 border-t border-border/60">
          {/* Summary status row */}
          <div className="flex items-center justify-between text-xs text-muted-foreground px-0.5">
            <span className="font-medium">
              Found <strong className="text-foreground">{filteredQuestions.length}</strong> {filteredQuestions.length === 1 ? "question" : "questions"}
              {selectedYear !== "all" && (
                <> from <span className="text-primary font-semibold">{selectedYear}</span></>
              )}
              {query.trim() && (
                <> for &ldquo;<span className="text-primary font-semibold">{query}</span>&rdquo;</>
              )}
              {selectedShift !== "all" && (
                <> in <span className="text-primary font-semibold">{availableShifts.find((s) => s.id === selectedShift)?.label || `Shift ${selectedShift}`}</span></>
              )}
            </span>
            <div className="flex items-center gap-2">
              {selectedYear !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedYear("all")}
                  className="text-[11px] text-muted-foreground hover:text-foreground underline transition-colors"
                >
                  Clear year
                </button>
              )}
              {selectedShift !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedShift("all")}
                  className="text-[11px] text-muted-foreground hover:text-foreground underline transition-colors"
                >
                  Clear shift
                </button>
              )}
              {filteredQuestions.length > 0 && (
                <span className="text-[11px]">
                  Showing {Math.min(filteredQuestions.length, 50)} {filteredQuestions.length > 50 ? `of ${filteredQuestions.length}` : ""}
                </span>
              )}
            </div>
          </div>

          {/* No results */}
          {filteredQuestions.length === 0 && (
            <div className="rounded-lg bg-muted/40 p-4 text-center space-y-1.5">
              <p className="text-xs font-medium text-foreground">
                No questions found{query.trim() ? <> matching &ldquo;{query}&rdquo;</> : " for this filter"}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Try searching with a year (<code>2026</code> / <code>2025</code>), shift (<code>1OS1</code>), or question ID (<code>1OS1.Q1</code> / <code>24S1.Q16</code>).
              </p>
              {searchScope === "subject" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchScope("all")}
                  className="mt-2 text-xs h-7"
                >
                  Search Across All Subjects
                </Button>
              )}
            </div>
          )}

          {/* List of Questions */}
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {filteredQuestions.slice(0, 50).map((q, idx) => {
              const displayId = getDisplayQuestionId(q);
              const qYear = getQuestionYear(q);
              const qShiftLabel = getQuestionShiftLabel(q);
              const qKey = q.id || displayId || `q-${idx}`;
              const isExpanded = expandedId === qKey;
              const location = resolveQuestionTopicLocation(q, searchScope === "subject" ? subjectId : null);
              const rawQ = String(q.question || "").trim();
              const cleanQ = displayId
                ? rawQ.replace(new RegExp(`^\\*?\\[?${displayId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\]?[.:)]?\\s*`, "i"), "").trim()
                : rawQ;

              return (
                <div
                  key={qKey}
                  className="rounded-lg border border-border bg-card hover:border-primary/40 transition-colors p-3 space-y-2"
                >
                  {/* Question Header: [1] [SSC CGL] [2026/2025] QuestionID + Location & Shift */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
                      <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded bg-muted text-[10px] font-bold text-muted-foreground tabular-nums shrink-0">
                        {idx + 1}
                      </span>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide border bg-primary/10 text-primary border-primary/25">
                        {q.exam || "SSC CGL"}
                      </span>
                      <QuestionYearBadge question={q} />

                      {/* Ques ID badge with click-to-copy */}
                      {displayId && (
                        <button
                          type="button"
                          onClick={() => handleCopy(displayId, qKey)}
                          title="Click to copy Question ID"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-muted hover:bg-muted/80 text-foreground transition-colors border border-border"
                        >
                          {displayId}
                          {copiedId === qKey ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3 opacity-60" />
                          )}
                        </button>
                      )}

                      {/* Subject Name badge */}
                      {location?.subjectName && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                          {location.subjectName}
                        </span>
                      )}

                      {/* Topic Location tag - strictly shows actual location in syllabus tracker */}
                      {location?.topic && (
                        <span
                          title={`${location.subjectName} • ${location.sectionTitle ? `${location.sectionTitle} • ` : ""}${location.topic}`}
                          className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-secondary text-secondary-foreground truncate max-w-[280px]"
                        >
                          {location.topic}
                        </span>
                      )}

                      {/* Shift tag */}
                      {qShiftLabel && qShiftLabel !== location?.topic && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-muted/60 text-muted-foreground">
                          {qShiftLabel}
                        </span>
                      )}
                    </div>

                    {/* Toggle expand options & explanation */}
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : qKey)}
                      className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors shrink-0"
                      title={isExpanded ? "Collapse details" : "Expand options & explanation"}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Question Text with Year • QuestionID header */}
                  <div className="text-xs font-semibold text-foreground leading-relaxed whitespace-pre-line">
                    {displayId && (
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 mr-1.5">
                        {qYear} • {displayId}.
                      </span>
                    )}
                    <MathRenderer text={cleanQ} inline={true} />
                  </div>

                  {/* Options (visible when expanded or if only 1 match) */}
                  {(isExpanded || filteredQuestions.length === 1) && (
                    <div className="space-y-2 pt-1 border-t border-border/40 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {Array.isArray(q.options) &&
                          q.options.map((opt, oIdx) => {
                            const isCorrect = q.answer === oIdx;
                            return (
                              <div
                                key={oIdx}
                                className={`flex items-start gap-1.5 p-1.5 rounded-md border text-[11px] font-semibold ${
                                  isCorrect
                                    ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200"
                                    : "border-border/60 bg-muted/30 text-muted-foreground"
                                }`}
                              >
                                <span className={`font-bold shrink-0 ${isCorrect ? "text-emerald-700 dark:text-emerald-400" : ""}`}>
                                  {String.fromCharCode(65 + oIdx)}.
                                </span>
                                <div className="flex-1 min-w-0 font-semibold">
                                  <MathRenderer text={typeof opt === "string" ? opt : String(opt ?? "")} inline={true} />
                                </div>
                                {isCorrect && (
                                  <span className="text-[9px] font-bold uppercase tracking-wider px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                                    Correct
                                  </span>
                                )}
                              </div>
                            );
                          })}
                      </div>

                      {/* Explanation */}
                      {q.explanation && (
                        <div className="rounded-md bg-muted/50 p-2.5 text-[11px] text-muted-foreground leading-normal space-y-1.5 border border-border/40">
                          <span className="font-semibold text-foreground flex items-center gap-1.5 text-xs">
                            <BookOpen className="w-3.5 h-3.5 text-primary" /> Explanation:
                          </span>
                          <div className="text-foreground/90 whitespace-pre-line leading-relaxed">
                            <MathRenderer text={q.explanation} />
                          </div>
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingQuestion({ ...q, subjectId: q.subject_id || subjectId })}
                          className="h-7 text-[11px] gap-1 border-primary/30 text-primary hover:bg-primary/10"
                          title="Validate question against Testbook content, auto-correct typos and verify answer key"
                        >
                          <ShieldCheck className="w-3 h-3 text-primary" /> Testbook Audit &amp; Edit
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(`${q.quesId ? `[${q.quesId}] ` : ""}${q.question}\nOptions:\n${q.options?.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join("\n")}\nCorrect Answer: ${String.fromCharCode(65 + q.answer)}\nExplanation: ${q.explanation}`, qKey)}
                          className="h-7 text-[11px] gap-1 text-muted-foreground hover:text-foreground"
                        >
                          <Copy className="w-3 h-3" /> Copy Full Question
                        </Button>

                        {onAddTask && q.topic && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              onAddTask({
                                title: `Quiz: ${q.topic}`,
                                type: "quiz",
                                topic: q.topic,
                                subject_id: q.subject_id || subjectId,
                              });
                            }}
                            className="h-7 text-[11px] gap-1"
                          >
                            <Sparkles className="w-3 h-3 text-primary" /> Add Task for this Topic
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Question Edit & Testbook Source Validator Modal */}
      {editingQuestion && (
        <QuestionEditModal
          isOpen={Boolean(editingQuestion)}
          onClose={() => setEditingQuestion(null)}
          question={editingQuestion}
          onSave={() => {
            setEditingQuestion(null);
          }}
        />
      )}
    </div>
  );
}

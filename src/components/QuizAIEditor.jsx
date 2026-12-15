import { useState, useRef, useEffect } from "react";
import { Send, Loader2, Check, X, MessageSquare, Plus } from "lucide-react";
import { generateQuestions } from "@/lib/aiClient";
import { sanitizeQuestions } from "@/lib/studyUtils";
import { ManualAddQuestionModal } from "./ManualAddQuestionModal";

/** Inline AI chat editor & manual question adder for parsed/generated quiz questions.
 *  Lets the user ask the AI to edit, remake, or recheck the current set
 *  or manually add questions without altering existing ones. */
export function QuizAIEditor({ questions = [], onUpdate, contextLabel }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(null);
  const [log, setLog] = useState([]);
  const [error, setError] = useState(null);
  const [showManualModal, setShowManualModal] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [log, open]);

  async function ask() {
    if (!input.trim() || loading || !questions?.length) return;
    const instruction = input.trim();
    setLoading(true);
    setError(null);
    setPending(null);
    try {
      const groqPrompt = `You are a quiz editor${contextLabel ? ` for ${contextLabel}` : ""}. Below is a JSON array of multiple-choice questions. Apply the user's instruction (edit, remake, recheck, fix answers, replace, add, or remove) and return the FULL updated array in the SAME shape: each item has "question" (string), "options" (array of 4 strings, strictly English), "answer" (0-3), "explanation" (string), "optionExplanations" (array of 4 strings).
Rules for explanations:
- CRITICAL FOR EXPLANATIONS: NEVER provide vague, textbook filler like 'Evaluating according to standard BODMAS' or 'Mathematical Solution'. You MUST show the EXACT direct calculations line-by-line:
  Example:
  Step 1: Sum of numbers = (28 + 22) = 50
  Step 2: Multiply by 8 = 50 × 8 = 400
  Result: 400 (Option B)
- When generating question explanations, keep them extremely brief and clean without heavy headers or long descriptions.
- Use simple, short, vertical bullet steps (• ...) and plain text only. If fraction means use maths typography (e.g. \\frac{a}{b}).
- Keep options strictly in English. For English vocabulary (synonyms/antonyms):
  * in "explanation": ALWAYS provide "Question Word: [WORD] - [Tamil meaning] - [Clear English definition / distinct synonyms]".
  * in "optionExplanations": for EACH option provide "<Tamil meaning in Tamil script> - <concise clear English definition/synonyms>". Never repeat the option word itself as the English definition.
- Do not drop questions unless asked. Return ONLY { "questions": [...] }.

CURRENT QUESTIONS:
${JSON.stringify(questions, null, 2)}

USER INSTRUCTION:
${instruction}`;
      const res = await generateQuestions(groqPrompt);
      const qs = Array.isArray(res?.questions) ? res.questions.filter((q) => q.question && q.options?.length >= 2) : [];
      if (!qs.length) throw new Error("empty");
      setPending(qs);
      setLog((l) => [...l, { role: "user", content: instruction }, { role: "assistant", content: `AI revised the set — ${qs.length} questions ready. Review and apply?` }]);
      setInput("");
    } catch {
      setError("AI is currently overloaded. Please use the Manual Add button instead.");
    } finally {
      setLoading(false);
    }
  }

  function apply() {
    if (!pending) return;
    const sanitized = sanitizeQuestions(pending);
    onUpdate(sanitized);
    setLog((l) => [...l, { role: "assistant", content: `✓ Applied ${sanitized.length} questions.` }]);
    setPending(null);
  }

  function handleManualAdd(newQs) {
    const addedArr = Array.isArray(newQs) ? newQs : [newQs];
    if (!addedArr.length) return;
    const updated = [...(questions || []), ...addedArr];
    onUpdate(updated);
    setLog((l) => [...l, { role: "assistant", content: `✓ Manually added ${addedArr.length} question(s) (Total: ${updated.length}).` }]);
  }

  return (
    <div className="rounded-xl border border-primary/30 bg-primary/5 overflow-hidden">
      <div className="flex items-center justify-between p-2.5 gap-2 border-b border-primary/20 bg-primary/10">
        <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 flex-1 text-left">
          <MessageSquare className="w-4 h-4 text-primary" />
          <span className="text-xs font-semibold text-primary">AI Chat Editor</span>
          <span className="text-[10px] text-muted-foreground hidden sm:inline">edit · remake · recheck</span>
        </button>
        <button
          type="button"
          onClick={() => setShowManualModal(true)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" /> Add Question Manually
        </button>
      </div>

      {open && (
        <div className="p-3 space-y-2">
          {log.length > 0 && (
            <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
              {log.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <span className={`max-w-[90%] rounded-lg px-2.5 py-1 text-[11px] whitespace-pre-line ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{m.content}</span>
                </div>
              ))}
              <div ref={endRef} />
            </div>
          )}

          {pending && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-2 space-y-1.5">
              <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">Should I apply these changes? [Yes / No]</p>
              <div className="flex gap-2">
                <button onClick={apply} className="flex-1 flex items-center justify-center gap-1 rounded-md bg-emerald-600 text-white text-[11px] font-medium py-1.5"><Check className="w-3 h-3" /> Yes, Apply</button>
                <button onClick={() => setPending(null)} className="flex items-center justify-center gap-1 rounded-md border border-border text-[11px] font-medium px-3 py-1.5 hover:bg-accent"><X className="w-3 h-3" /> No</button>
              </div>
            </div>
          )}

          {error && <p className="text-[11px] text-rose-500 font-medium">{error}</p>}

          <div className="flex gap-1.5">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && ask()}
              placeholder="e.g. make Q3 harder, recheck answers, replace Q5..."
              className="flex-1 h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none focus:ring-1 focus:ring-primary"
            />
            <button onClick={ask} disabled={loading || !input.trim()} className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40">
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}

      <ManualAddQuestionModal
        isOpen={showManualModal}
        onClose={() => setShowManualModal(false)}
        onAdd={handleManualAdd}
        title="Add Question Manually"
      />
    </div>
  );
}

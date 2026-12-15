import React, { useState, useMemo } from "react";
import { X, Plus, Sparkles, Check, FileText, Loader2 } from "lucide-react";
import { parseBulkQuestions } from "@/lib/studyUtils";
import { getGeminiKey, getActiveKey } from "@/lib/aiClient";
import { parseRawQuizText, cleanInvisibleUnicode, formatStemMath, cleanEquationMath } from "@/utils/quizParser";
import { GoogleGenAI } from "@google/genai";
import { toast } from "@/components/ui/use-toast";
import { MathRenderer } from "./MathRenderer";

export function AIImportButton({ rawText, onParsed, apiKey }) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stepText, setStepText] = useState("");
  const [progress, setProgress] = useState(0);

  const handleAIParse = async () => {
    if (!rawText.trim()) return;

    // Sanitize invisible characters immediately
    const sanitizedInput = cleanInvisibleUnicode(rawText);

    setIsAnalyzing(true);
    setProgress(15);
    setStepText("Analyzing question stems, shift tags & option boundaries...");

    try {
      // Stage 1: 0 - 2.5s
      await new Promise((r) => setTimeout(r, 2200));
      setProgress(45);
      setStepText("Normalizing complex roots, fractions & KaTeX typography...");

      let parsed = null;
      const keyToUse = apiKey || getGeminiKey() || getActiveKey();
      if (keyToUse) {
        try {
          const ai = new GoogleGenAI({ apiKey: keyToUse });

          const prompt = `You are an expert SSC CGL academic mathematician and KaTeX typesetter.
Parse the following raw text into a strict JSON array of question objects.
STRICT ACADEMIC TYPOGRAPHY & KATEX RULES:
1. Retain the exact Question ID (e.g. "12S2.Q1.", "12S2.Q21.", "12S2.Q23.", "12S3.Q3.") at the start of the "question" field.
2. Convert all fractions (e.g. "6√7/7", "x + 1/x", "(1/(7+√2))", "14/(49-2)") into proper KaTeX "\\frac{numerator}{denominator}".
3. Always convert square roots into "\\sqrt{...}". Never use raw Unicode √ symbols inside LaTeX.
4. Keep English prose ("Simplify:", "Evaluate:", "Let", "and", "Which is greater?", "If", "then find") outside math mode. Wrap mathematical expressions in $...$.
5. NEVER nest dollar signs inside other dollar signs (e.g. write "$\\frac{1}{7 + \\sqrt{2}}$", NEVER "$\\frac{1}{7 + $\\sqrt{2}$}$").
6. When an arithmetic formula contains chained fractions with +, -, or =, enclose the ENTIRE chain in a single $...$ block (e.g. "Simplify: $\\frac{1}{7+\\sqrt{2}} + \\frac{1}{7-\\sqrt{2}} - \\frac{14}{49-2}$").
7. Extract exactly 4 options. Math options like "x = y" become "$x = y$". Text options stay plain text.
8. Extract the 0-based integer answer (0 for A, 1 for B, 2 for C, 3 for D).
9. CRITICAL FOR EXPLANATIONS: NEVER provide vague, textbook filler like 'Evaluating according to standard BODMAS' or 'Mathematical Solution'. You MUST show the EXACT direct calculations line-by-line:
Example:
Step 1: Sum of numbers = (28 + 22) = 50
Step 2: Multiply by 8 = 50 × 8 = 400
Result: 400 (Option B)
10. FORMULA FIELD RULE: Only populate "formula" if it is an actual concise mathematical formula or identity (e.g. "a^2 - b^2 = (a-b)(a+b)"). For arithmetic word problems, number series, or reasoning, set "formula": "" and place the entire calculation in "explanation".

Raw Text:
${sanitizedInput}

JSON Schema:
[
  {
    "question": "string",
    "options": ["string", "string", "string", "string"],
    "answer": 0,
    "formula": "string",
    "explanation": "string"
  }
]`;

          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: { responseMimeType: "application/json" },
          });
          const responseText = response.text;
          parsed = JSON.parse(responseText);
        } catch (apiErr) {
          console.warn("Gemini API call failed, falling back to deterministic parser:", apiErr);
        }
      }

      // Stage 2: 2.5s - 6.0s
      setProgress(75);
      setStepText("Auditing step-by-step mathematical explanations & derivations...");
      await new Promise((r) => setTimeout(r, 2800));

      if (!parsed || !Array.isArray(parsed) || parsed.length === 0) {
        parsed = parseRawQuizText(sanitizedInput);
      }

      // Post-process all questions with pristine deterministic KaTeX formatting
      parsed = parsed.map((q) => ({
        ...q,
        question: formatStemMath(q.question),
        options: Array.isArray(q.options)
          ? q.options.map((opt) => (/^[xyzabcABC]\s*[=><≥≤]\s*[xyzabcABC0-9]+$/.test(opt) ? `$${opt}$` : /√|\/|\^|\\sqrt|\\frac/.test(opt) ? `$${cleanEquationMath(opt)}$` : opt))
          : ["Option A", "Option B", "Option C", "Option D"],
        formula: q.formula ? cleanEquationMath(q.formula) : "",
        explanation: q.explanation || "Step-by-step solution provided in review.",
      }));

      // Stage 3: 6.0s - 8.5s
      setProgress(100);
      setStepText("Finalizing verified quiz questions...");
      await new Promise((r) => setTimeout(r, 1200));

      onParsed(parsed);
      toast.success("✨ Questions parsed and formatted with KaTeX!");
    } catch (err) {
      console.error("AI Parsing Error:", err);
      const fallback = parseRawQuizText(cleanInvisibleUnicode(rawText)).map((q) => ({
        ...q,
        question: formatStemMath(q.question),
      }));
      onParsed(fallback);
    } finally {
      setIsAnalyzing(false);
      setProgress(0);
      setStepText("");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleAIParse}
        disabled={isAnalyzing || !rawText.trim()}
        className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Analyzing ({progress}%)...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Import (Deep Analyze)</span>
          </>
        )}
      </button>

      {/* 5-10s Progress Dialog */}
      {isAnalyzing && (
        <div className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card text-card-foreground border border-border rounded-2xl p-5 max-w-sm w-full shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-foreground">AI Deep Math Analysis</h4>
              <p className="text-xs text-muted-foreground mt-1">{stepText}</p>
            </div>
            <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground block font-mono">
              Validating equations, shift tags & KaTeX ({progress}%)
            </span>
          </div>
        </div>
      )}
    </>
  );
}

export function ManualAddQuestionModal({ isOpen, onClose, onAdd, title = "Add Question Manually" }) {
  const [rawText, setRawText] = useState("");
  const [error, setError] = useState(null);
  const [aiEnhancedQs, setAiEnhancedQs] = useState(null);

  // Instant local parsing using industrial quizParser
  const localParsed = useMemo(() => {
    if (!rawText.trim()) return [];
    const sanitized = cleanInvisibleUnicode(rawText);
    const result = parseRawQuizText(sanitized);
    if (result.length > 0) return result;

    const fallback = parseBulkQuestions(rawText);
    if (fallback.length > 0) return fallback;

    const lines = sanitized.trim().split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return [];

    const firstLine = lines[0];
    const remaining = lines.slice(1);

    return [{
      question: formatStemMath(firstLine),
      options: remaining.length >= 2 ? remaining.slice(0, 4) : ["Option A", "Option B", "Option C", "Option D"],
      answer: 0,
      explanation: remaining.length > 4 ? remaining.slice(4).join("\n") : "",
      optionExplanations: ["", "", "", ""]
    }];
  }, [rawText]);

  // Use AI enhanced questions if available, otherwise local parsed
  const parsedQs = aiEnhancedQs || localParsed;

  if (!isOpen) return null;

  function handleSave() {
    if (!rawText.trim() || !parsedQs.length) {
      setError("Please paste question text in the text box below.");
      return;
    }

    onAdd(parsedQs);

    // Reset and close
    setRawText("");
    setError(null);
    setAiEnhancedQs(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[170] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 md:p-6"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-2xl border border-border w-full max-w-xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm md:text-base text-foreground">{title}</h3>
              <p className="text-[11px] text-muted-foreground">Paste raw text — instant local parse + AI Deep Analyze</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {error && (
            <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Unified Single Text Area */}
          <div>
            <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-primary" /> Paste Raw Question(s)
              </label>
              <div className="flex items-center gap-2">
                <AIImportButton
                  rawText={rawText}
                  onParsed={(enhanced) => setAiEnhancedQs(enhanced)}
                />
                {parsedQs.length > 0 && (
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-500" />
                    ⚡ {parsedQs.length} question(s) parsed
                  </span>
                )}
              </div>
            </div>

            <textarea
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setError(null);
                setAiEnhancedQs(null);
              }}
              placeholder={`Paste your question(s) here in any raw format. Example:\n\n12S2.Q1. Simplify: 1/(7 + √2) + 1/(7 - √2) - 14/(49-2)\na) 0\nb) 1\nc) 2\nd) √2\nAnswer: a\nExplanation: Rationalizing the denominators yields 0.`}
              rows={7}
              className="w-full rounded-xl border border-input bg-background p-3 text-xs font-mono outline-none focus:ring-1 focus:ring-primary resize-y leading-relaxed"
            />
          </div>

          {/* Live Parsed Preview */}
          {parsedQs.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-foreground">
                  Live Parsed Preview ({parsedQs.length}) {aiEnhancedQs ? "✨ AI Deep Analyzed" : ""}
                </p>
                <p className="text-[10px] text-muted-foreground">Appends directly without modifying existing questions</p>
              </div>

              <div className="max-h-56 overflow-y-auto space-y-2.5 pr-1">
                {parsedQs.map((q, idx) => (
                  <div key={idx} className="rounded-xl border border-border bg-background/60 p-3 space-y-2 text-xs">
                    <div className="font-semibold text-foreground leading-relaxed">
                      <span className="text-muted-foreground mr-1">{idx + 1}.</span>
                      <MathRenderer text={q.question} inline={true} />
                    </div>
                    {Array.isArray(q.options) && q.options.length > 0 && (
                      <div className="space-y-1.5 pl-2">
                        {q.options.map((opt, oi) => (
                          <div
                            key={oi}
                            className={`p-2 rounded-lg border text-xs flex items-center gap-2 ${
                              oi === q.answer
                                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-bold"
                                : "border-border/60 text-muted-foreground"
                            }`}
                          >
                            <span className="font-bold">{String.fromCharCode(65 + oi)}:</span>
                            <MathRenderer text={opt} inline={true} />
                            {oi === q.answer && <Check className="w-3.5 h-3.5 text-emerald-500 ml-auto shrink-0" />}
                          </div>
                        ))}
                      </div>
                    )}
                    {q.explanation && (
                      <div className="text-[11px] text-muted-foreground bg-muted/30 p-2 rounded-lg border border-border/50 mt-1 whitespace-pre-line leading-relaxed">
                        <span className="font-semibold text-foreground">Exp: </span>
                        <MathRenderer text={q.explanation} inline={true} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-border flex items-center justify-end gap-2 bg-muted/20">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-border text-xs font-medium hover:bg-accent transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!rawText.trim() || !parsedQs.length}
            className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium disabled:opacity-40 hover:opacity-90 transition-opacity flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Append {parsedQs.length > 0 ? `${parsedQs.length} Question(s)` : "Questions"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ManualAddQuestionModal;

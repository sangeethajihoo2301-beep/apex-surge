import React, { useMemo } from "react";
import { CheckCircle2 } from "lucide-react";
import { MathRenderer } from "./MathRenderer";
import ExplanationDiagram from "./ExplanationDiagram";
import { generateMathAnswerDiagram } from "../utils/mathDiagramEngine";

/**
 * Checks if a question strictly belongs to a visual category that warrants an explanation diagram
 * (either an explicit solutionDiagram/explanationImage OR an auto-generated 3D Mensuration /
 * Heights & Distances / Geometry / Coordinate Geometry SVG).
 */
function shouldRenderExplanationDiagram(q, fallbackTopic = "", fallbackSubject = "") {
  if (!q) return false;

  const explicitVisual = q.solutionDiagram || q.explanationDiagram || q.explanationImage;
  if (explicitVisual) return true;

  return Boolean(generateMathAnswerDiagram(q, fallbackTopic, fallbackSubject));
}



/**
 * Sanitizes a single explanation step while strictly preserving $...$ blocks, **bold**, and *italic* markdown,
 * and removing redundant option repetition or step prefixes.
 */
function sanitizeStepText(str) {
  if (!str || typeof str !== "string") return "";
  let s = str
    .replace(/\r\n/g, "\n")
    // Self-heal any previously shattered \frac{a}×b}{c} patterns
    .replace(/\\frac\{([^{}]+)\}\s*(×|\\times|÷|\\div|[+\-])\s*([^{}]+)\}\{([^{}]+)\}/g, (_, a, op, b, c) => {
      const texOp = op === "×" ? "\\times" : op === "÷" ? "\\div" : op;
      return `\\frac{${a.trim()} ${texOp} ${b.trim()}}{${c.trim()}}`;
    })
    .replace(/\\\[([\s\S]*?)\\\]/g, "$$$1$$")
    .replace(/\\\(([\s\S]*?)\\\)/g, "$$$1$$")
    .replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, (_, inner) => `$${inner.trim()}$`)
    .replace(/\$\$+/g, "$")
    .replace(/[ \t]+/g, " ")
    .trim();

  // Remove leading step numbers or single-character bullets WITHOUT stripping opening ** of bold text!
  s = s
    .replace(/^(?:\*\*\s*(?:Step\s*\d+|\d+[.)])\s*:?\s*\*\*|(?:Step\s*\d+|\d+[.)]))\s*[:.\-]?\s*/i, "")
    .replace(/^(?:[•\-]\s+|\*\s+(?!\*))+/, "")
    .trim();

  // Remove any residual boilerplate prefixes or redundant "The correct answer is Option X" sentences
  s = s
    .replace(/^(?:\*\*)?(?:Concept\s*\/\s*Official\s*Key|Key\s*Takeaway|Step-by-Step\s*Calculation|Step-by-Step\s*Solution)(?:\*\*)?\s*:\s*/i, "")
    .replace(/^Per\s+official\s+SSC[^.]*\.\s*/i, "")
    .replace(/^(?:Therefore,\s*|Hence,\s*|Thus,\s*)?the\s+correct\s+(?:answer|option)\s+is\s+(?:Option\s+)?[A-D1-4](?:\s*\([^)]*\))?\.?\s*/i, "")
    .trim();

  // Drop residual lazy boilerplate filler lines if any cached/legacy record still carries them
  if (
    /based on the surrounding discourse, tone, and grammatical structure/i.test(s) ||
    /provides the exact semantic fit required in context/i.test(s) ||
    /break the logical flow, collocation, or factual statement/i.test(s) ||
    /is verified authentic/i.test(s) ||
    /is logically incorrect\b/i.test(s)
  ) {
    return "";
  }

  // Skip if the step is ONLY a standalone label with no content after it
  if (/^(?:\*\*)?(?:Formula|Short\s+Trick|Concept(?:\s*\/\s*Formula)?|Shortcut(?:\s+Trick)?|Step-by-Step(?:\s+Calculation)?|Calculation|Final\s+Answer)\s*:?(?:\*\*)?\s*:?\s*$/i.test(s)) {
    return "";
  }

  // Balance unmatched ** markers if a line had a stray **
  const boldMatches = s.match(/\*\*/g);
  if (boldMatches && boldMatches.length % 2 !== 0) {
    if (s.startsWith("**")) {
      s = s.slice(2).trim();
    } else if (s.endsWith("**")) {
      s = s.slice(0, -2).trim();
    } else {
      // Repair missing opening ** before the first closing **
      s = `**${s}`;
    }
  }

  // Balance unmatched $ delimiters without ever stripping valid math $
  const dollarMatches = s.match(/(?<!\\)\$/g);
  if (dollarMatches && dollarMatches.length % 2 !== 0) {
    if (dollarMatches.length === 1 && /(?<!\\)\$\d+(?:\.\d+)?\b/.test(s) && !/\\[a-zA-Z]+|[_^{}]/.test(s)) {
      s = s.replace(/(?<!\\)\$(\d+(?:\.\d+)?\b)/g, "\\$$1");
    } else {
      const trailingOptMatch = s.match(/^(.*?)(\s*\((?:Option\s+)?[A-D1-4]\)\.?\s*)$/i);
      if (trailingOptMatch) {
        s = `${trailingOptMatch[1]}$${trailingOptMatch[2]}`;
      } else {
        s = `${s}$`;
      }
    }
  }
  return s;
}

/**
 * Splits a single-paragraph explanation into 2-4 logical steps ONLY at sentence boundaries
 * that are strictly OUTSIDE $...$ math blocks, { ... } braces, (...) parentheses, and **...** / *...* markdown.
 */
function splitSentencesOutsideMath(str) {
  if (!str) return [];
  const results = [];
  let current = "";
  let inMath = false;
  let inBold = false;
  let braceDepth = 0;
  let parenDepth = 0;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const next = i + 1 < str.length ? str[i + 1] : "";
    const prev = i > 0 ? str[i - 1] : "";

    if (!inMath && ch === "*" && next === "*") {
      inBold = !inBold;
      current += "**";
      i++;
      continue;
    }

    if (ch === "$" && prev !== "\\") {
      inMath = !inMath;
      current += ch;
      continue;
    }
    if (ch === "{" && prev !== "\\") {
      braceDepth++;
      current += ch;
      continue;
    }
    if (ch === "}" && prev !== "\\") {
      if (braceDepth > 0) braceDepth--;
      current += ch;
      continue;
    }
    if (!inMath && ch === "(") {
      parenDepth++;
      current += ch;
      continue;
    }
    if (!inMath && ch === ")") {
      if (parenDepth > 0) parenDepth--;
      current += ch;
      continue;
    }

    // Check for sentence boundary (". " followed by capital letter, digit, $, (, *, or \) when outside math, bold, braces & parens
    if (!inMath && !inBold && braceDepth === 0 && parenDepth === 0 && ch === ".") {
      // Avoid splitting on abbreviations like "Rs.", "i.e.", "e.g.", "approx.", "cr.", "no.", "fig.", "Art.", "Dr.", "St."
      const beforeWordMatch = current.match(/\b([A-Za-z]{1,6})$/);
      const beforeWord = beforeWordMatch ? beforeWordMatch[1].toLowerCase() : "";
      const isAbbrev = ["rs", "cr", "no", "fig", "approx", "eg", "ie", "dr", "mr", "ms", "st", "hr", "min", "sec", "art", "vs", "etc", "prof", "gov", "inc", "ltd"].includes(beforeWord);

      const rest = str.slice(i + 1);
      const nextMatch = rest.match(/^\s+(?=[A-Z0-9$(\\*"])/);
      if (!isAbbrev && nextMatch && current.trim().length >= 16) {
        current += ".";
        results.push(sanitizeStepText(current));
        current = "";
        i += nextMatch[0].length;
        continue;
      }
    }

    current += ch;
  }

  if (current.trim()) {
    results.push(sanitizeStepText(current));
  }
  return results.filter(Boolean);
}

/**
 * Checks whether a trimmed line is ONLY a section header/label (like "2. **Short Trick:**" or "Concept / Formula:")
 * that should be merged with the following content line rather than rendered as a blank step.
 */
function isStandaloneLabelOnlyLine(line) {
  const cleaned = line
    .replace(/^(?:[•\-]\s+|\*\s+(?!\*))+/g, "")
    .replace(/^(?:Step\s*\d+|\d+[.)])\s*/i, "")
    .trim();
  return /^(?:\*\*)?(?:Formula|Short\s+Trick|Concept(?:\s*\/\s*Formula)?|Shortcut(?:\s+Trick)?|Given|Substitute|Calculation|Final\s+Answer)\s*:?(?:\*\*)?\s*:?\s*$/i.test(cleaned);
}

function isWrapperHeaderToSkip(line) {
  const cleaned = line
    .replace(/^(?:[•\-]\s+|\*\s+(?!\*))+/g, "")
    .replace(/^(?:Step\s*\d+|\d+[.)])\s*/i, "")
    .trim();
  return /^(?:\*\*)?(?:Step-by-Step(?:\s+(?:Calculation|Solution|Breakdown))?|Steps|Solution)\s*:?(?:\*\*)?\s*:?\s*$/i.test(cleaned);
}

/**
 * Splits raw explanation text into a clean 2 to 4 step array without ever splitting inside $...$, **...**, or \frac{...}{...}.
 */
function parseCleanSteps(rawExplanation) {
  if (!rawExplanation) return [];

  if (Array.isArray(rawExplanation)) {
    return rawExplanation
      .map((item) => sanitizeStepText(typeof item === "string" ? item : String(item || "")))
      .filter(Boolean)
      .slice(0, 4);
  }

  let text = String(rawExplanation)
    .replace(/\r\n/g, "\n")
    // Pre-merge standalone labels followed by a newline so they always stay attached to their formula/content
    .replace(/(^|\n)[ \t]*(?:(\d+)\.\s*)?\*\*(Formula|Short\s+Trick|Concept(?:\s*\/\s*Formula)?|Shortcut(?:\s+Trick)?|Calculation|Given|Substitute|Final\s+Answer)\s*:?\*\*[ \t]*:?\s*\n+[ \t]*/gi, (_, lead, num, label) => {
      const prefix = num ? `${num}. ` : "";
      return `${lead}${prefix}**${label.trim()}:** `;
    })
    .replace(/(^|\n)[ \t]*(?:(\d+)\.\s*)?(Concept\s*\/\s*Formula|Short\s+Trick|Shortcut\s+Trick|Final\s+Answer|Formula)\s*:\s*\n+[ \t]*/gi, (_, lead, num, label) => {
      const prefix = num ? `${num}. ` : "";
      const normLabel = /concept\s*\/\s*formula/i.test(label) ? "Formula" : label.trim();
      return `${lead}${prefix}**${normLabel}:** `;
    })
    .replace(/\n{2,}/g, "\n")
    .trim();

  if (!text) return [];

  // Split by lines first, respecting multi-line math or numbered steps
  const rawLines = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l && !isWrapperHeaderToSkip(l));

  if (rawLines.length >= 2) {
    // Merge any standalone label-only line OR any line with unclosed $ / ** with the next line before sanitizing
    const mergedLines = [];
    let buffer = "";
    for (const line of rawLines) {
      if (!buffer && isStandaloneLabelOnlyLine(line)) {
        const normLabel = line
          .replace(/^(?:[•\-]\s+|\*\s+(?!\*))+/g, "")
          .replace(/^(?:Step\s*\d+|\d+[.)])\s*/i, "")
          .replace(/^\*\*|\*\*$/g, "")
          .replace(/:$/, "")
          .trim();
        buffer = `**${normLabel}:**`;
        continue;
      }
      const nextPart = buffer ? line.replace(/^[•\-]\s+/, "") : line;
      buffer = buffer ? `${buffer} ${nextPart}` : nextPart;
      const dollars = (buffer.match(/(?<!\\)\$/g) || []).length;
      const bolds = (buffer.match(/\*\*/g) || []).length;
      if (dollars % 2 === 0 && bolds % 2 === 0 && !isStandaloneLabelOnlyLine(buffer)) {
        mergedLines.push(buffer);
        buffer = "";
      }
    }
    if (buffer && !isStandaloneLabelOnlyLine(buffer)) mergedLines.push(buffer);

    const steps = mergedLines.map((s) => sanitizeStepText(s)).filter(Boolean);
    if (steps.length >= 2 && steps.length <= 4) {
      return steps;
    }
    if (steps.length > 4) {
      const firstThree = steps.slice(0, 3);
      const fourthMerged = steps.slice(3).join(" ");
      return [...firstThree, fourthMerged];
    }
  }

  // Single block: check for inline numbered steps like "1. Formula... 2. Calculation... 3. Shortcut..." outside math
  const inlineStepRegex = /(?:^|\s+)(?=(?:\*\*)?(?:Step\s*[1-4]|[1-4][.)])(?:\*\*)?\s+(?:Formula|Concept|Given|Calculation|Substitute|Shortcut|Final|Step|\*\*[A-Z]|[A-Z]))/g;
  const inlineParts = text.split(inlineStepRegex).map((s) => s.trim()).filter(Boolean);
  if (inlineParts.length >= 2) {
    const cleaned = inlineParts.map((s) => sanitizeStepText(s)).filter(Boolean);
    return cleaned.slice(0, 4);
  }

  const single = sanitizeStepText(text);
  const sentenceParts = splitSentencesOutsideMath(single);

  if (sentenceParts.length <= 1) {
    return [single];
  }
  if (sentenceParts.length <= 4) {
    return sentenceParts;
  }

  // Group into 3 balanced steps
  const chunkSize = Math.ceil(sentenceParts.length / 3);
  const grouped = [];
  for (let i = 0; i < sentenceParts.length; i += chunkSize) {
    grouped.push(sentenceParts.slice(i, i + chunkSize).join(" "));
  }
  return grouped.slice(0, 4);
}

/**
 * Resolves the correct option index (0-3) and text from the question object.
 */
function resolveCorrectOption(q) {
  if (!q) return { letter: null, text: null };
  const options = Array.isArray(q.options) ? q.options : [];
  let ansIdx = -1;

  if (typeof q.answer === "number" && q.answer >= 0 && q.answer < options.length) {
    ansIdx = q.answer;
  } else if (typeof q.correctAnswer === "number" && q.correctAnswer >= 0 && q.correctAnswer < options.length) {
    ansIdx = q.correctAnswer;
  } else if (typeof q.answer === "string") {
    const trimmed = q.answer.trim().toUpperCase();
    if (["A", "B", "C", "D"].includes(trimmed)) {
      ansIdx = trimmed.charCodeAt(0) - 65;
    } else {
      const idx = options.findIndex((o) => String(o).trim() === q.answer.trim());
      if (idx !== -1) ansIdx = idx;
    }
  }

  if (ansIdx >= 0 && ansIdx < options.length) {
    return {
      letter: String.fromCharCode(65 + ansIdx),
      text: String(options[ansIdx] ?? "").trim(),
    };
  }
  return { letter: null, text: null };
}

/**
 * AnswerExplanation Component
 */
export const AnswerExplanation = React.memo(function AnswerExplanation({
  q,
  showAnswer = true,
  fallbackTopic = "",
  fallbackSubject = "",
}) {
  const rawExp = q?.explanation || q?.solution || "";

  const steps = useMemo(() => parseCleanSteps(rawExp), [rawExp]);
  const showDiagram = useMemo(
    () => shouldRenderExplanationDiagram(q, fallbackTopic, fallbackSubject),
    [q, fallbackTopic, fallbackSubject]
  );
  const correctOpt = useMemo(() => resolveCorrectOption(q), [q]);

  const diagramSource = q?.solutionDiagram || q?.explanationDiagram || q?.explanationImage || "";

  if (!steps.length && !showDiagram && !correctOpt.letter) return null;

  return (
    <div className="mt-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.03] dark:bg-emerald-500/[0.05] p-3.5 sm:p-4 text-left transition-all overflow-hidden">
      {/* Header + Highlighted Correct Answer */}
      <div className="flex flex-col gap-2.5 mb-3 pb-3 border-b border-emerald-500/15">
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Step-by-Step Solution
          </span>
        </div>

        {showAnswer && correctOpt.letter && (
          <div className="w-full max-w-full flex flex-wrap items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs sm:text-[13px] font-semibold text-emerald-800 dark:text-emerald-200 break-words overflow-hidden text-left">
            <span className="shrink-0 font-bold">Answer ({correctOpt.letter}):</span>
            {correctOpt.text && (
              <span className="min-w-0 flex-1 break-words">
                <MathRenderer text={correctOpt.text} inline={true} />
              </span>
            )}
          </div>
        )}
      </div>

      {/* Pointwise 2-4 Step Solution Hierarchy */}
      {steps.length > 0 && (
        <ol className="space-y-2.5 list-none m-0 p-0">
          {steps.map((stepText, idx) => {
            const labelMatch = stepText.match(
              /^(?:\*\*)?(Formula\s*\/?\s*Concept|Core\s*Concept|Concept|Formula|Given|Calculation|Step-by-Step\s*Calculation|Shortcut\s*\/?\s*Final\s*Answer|Shortcut|Final\s*Answer|Other\s*Options|Option\s*Elimination|Grammar\s*Rule|Contextual\s*Meaning|Pattern|Logical\s*Rule|Trick|Short\s*Trick|Conclusion|Note|Result)(?:\*\*)?\s*:\s*([\s\S]*)$/i
            );

            return (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-[13px] sm:text-sm leading-relaxed text-foreground/90"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-[11px] font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  {labelMatch ? (
                    <>
                      <span className="font-bold text-emerald-700 dark:text-emerald-300 mr-1.5">
                        {labelMatch[1].replace(/\*\*/g, "")}:
                      </span>
                      <MathRenderer text={labelMatch[2]} inline={true} />
                    </>
                  ) : (
                    <MathRenderer text={stepText} />
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {/* Visual Diagram in Answer Card (3D Reformation, Water Displacement, Heights & Distances, Geometry, Coordinate Geometry) */}
      {showDiagram && (
        <div className="mt-3.5 pt-3 border-t border-emerald-500/15">
          <ExplanationDiagram
            q={q}
            diagram={diagramSource}
            fallbackTopic={fallbackTopic}
            fallbackSubject={fallbackSubject}
            title="Solution Figure"
          />
        </div>
      )}
    </div>
  );
});

export function prewarmAnswerExplanation(q) {
  if (!q) return;
  parseCleanSteps(q.explanation || q.solution || "");
}

export default AnswerExplanation;

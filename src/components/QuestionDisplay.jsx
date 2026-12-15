import React from "react";
import { MathRenderer } from "./MathRenderer";
import { DiagramViewer } from "./DiagramViewer";
import { BookOpen } from "lucide-react";
import {
  getDisplayQuestionId,
  getQuestionYear,
} from "@/types/question";

/**
 * QuestionDisplay:
 * Renders the question stem with clean, zero-pill editorial metadata hierarchy
 * and crisp KaTeX math typography.
 */
export const QuestionDisplay = React.memo(function QuestionDisplay({
  question,
  text,
  className = "",
  size = "normal",
  showExamBadge = true,
  questionNumber = null,
}) {
  const textContent = typeof question === "string" ? question : question?.question || question?.text || text || "";
  const passage = typeof question === "object" && question?.passage ? question.passage : "";
  const passageTitle = typeof question === "object" && question?.passageTitle ? question.passageTitle : "Passage (Read carefully to answer):";
  const diagram = typeof question === "object" && question ? question.diagram || question.questionImage || "" : "";
  const qYear = typeof question === "object" && question ? getQuestionYear(question) : 2025;
  const sid = typeof question === "object" && question ? getDisplayQuestionId(question) : "";

  const { cleanQText, displayPrefix } = React.useMemo(() => {
    if (!textContent) return { cleanQText: "", displayPrefix: "" };
    let qTxt = textContent;
    let pfx = "";
    if (sid) {
      const cleanSid = String(sid).replace(/\.+$/, "").trim();
      const sidRegex = new RegExp(`^\\*?\\[?\\s*${cleanSid.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\]?[.:)]?\\s*`, "i");
      qTxt = qTxt.replace(sidRegex, "").trim();
      pfx = cleanSid + ".";
    } else {
      const prefixMatch = qTxt.match(/^(\*?\[\s*[\w\.\-]+\s*\]|\b\d{1,2}[A-Za-z]\d{1,2}[\._\-][Qq]\d{1,3}[\.:\)]?)\s*/);
      if (prefixMatch) {
        pfx = prefixMatch[1].endsWith(".") ? prefixMatch[1] : `${prefixMatch[1]}.`;
        qTxt = qTxt.slice(prefixMatch[0].length).trim();
      }
    }
    return { cleanQText: qTxt, displayPrefix: pfx };
  }, [textContent, sid]);

  if (!textContent && !passage) return null;

  const modelText = typeof question === "object" ? question?.model : "";
  const methodText = typeof question === "object" ? question?.methodLabel || question?.methodSignature : "";
  const compactModelText = modelText || methodText || "";
  const difficultyText = typeof question === "object" ? question?.difficulty : "";
  const hasHeaderMeta = Boolean(questionNumber != null || sid || difficultyText || compactModelText);

  const difficultyTone =
    difficultyText === "Easy"
      ? "text-emerald-600 dark:text-emerald-400"
      : difficultyText === "Moderate"
        ? "text-amber-600 dark:text-amber-400"
        : "text-rose-600 dark:text-rose-400";

  const stemSizeCls =
    size === "compact"
      ? "text-[14px] sm:text-[15px] leading-[1.52]"
      : size === "sm"
      ? "text-[13px] sm:text-sm leading-[1.55]"
      : "text-[15px] sm:text-base leading-[1.6]";

  return (
    <div className={`w-full text-foreground ${className}`}>
      {/* Strict Single-Line Mobile Metadata Header: Q# · Question ID · Difficulty · Model Name */}
      {showExamBadge && hasHeaderMeta && (
        <div className="mb-2 pb-1.5 border-b border-border/60 flex items-center gap-1.5 min-w-0 flex-nowrap overflow-hidden whitespace-nowrap text-[10.5px] sm:text-[11px] leading-none">
          {questionNumber != null && (
            <span className="font-bold text-foreground tabular-nums shrink-0">
              Q{questionNumber}
            </span>
          )}
          {sid && (
            <>
              {questionNumber != null && <span className="text-border shrink-0">·</span>}
              <span className="font-mono font-semibold text-foreground/80 shrink-0">
                {sid}
              </span>
            </>
          )}
          {difficultyText && (
            <>
              {(questionNumber != null || sid) && <span className="text-border shrink-0">·</span>}
              <span className={`font-bold uppercase tracking-tight shrink-0 ${difficultyTone}`}>
                {difficultyText}
              </span>
            </>
          )}
          {compactModelText && (
            <>
              {(questionNumber != null || sid || difficultyText) && <span className="text-border shrink-0">·</span>}
              <span className="font-medium text-muted-foreground truncate min-w-0">
                {compactModelText}
              </span>
            </>
          )}
        </div>
      )}

      {/* Passage if present */}
      {passage && !textContent.includes(passage.slice(0, 30)) && (
        <div className="p-3.5 rounded-xl bg-muted/35 border border-border/70 text-xs sm:text-sm leading-relaxed text-foreground space-y-1.5 mb-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-primary uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>{passageTitle}</span>
          </div>
          <div className="text-foreground/90 font-normal leading-relaxed whitespace-pre-line">
            <MathRenderer text={passage} />
          </div>
        </div>
      )}

      {/* Unified Question Stem Block */}
      <div className={`w-full text-left font-medium text-foreground whitespace-pre-line ${stemSizeCls}`}>
        {!showExamBadge && displayPrefix && (
          <span className="font-bold text-primary mr-1.5 font-mono text-[0.92em]">
            {qYear} · {displayPrefix.endsWith(".") ? displayPrefix : `${displayPrefix}.`}
          </span>
        )}
        <MathRenderer text={cleanQText} />
      </div>

      {diagram && <DiagramViewer diagram={diagram} title="Question Figure" />}
    </div>
  );
});

export default QuestionDisplay;

import { getDisplayQuestionId, getQuestionYear } from "@/types/question";

/**
 * Clean, distinct year pill badge shown right beside the `SSC CGL` badge and Question ID.
 * - `2026`: emerald/teal styling
 * - `2025`: soft amber/slate styling
 */
export function QuestionYearBadge({ question, year: explicitYear, className = "" }) {
  const year = explicitYear !== undefined ? (Number(explicitYear) === 2026 ? 2026 : 2025) : getQuestionYear(question);
  const is2026 = year === 2026;

  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold tracking-wide leading-none border shrink-0 ${
        is2026
          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35"
          : "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30"
      } ${className}`}
    >
      {year}
    </span>
  );
}

/**
 * Formats the compact Question ID header prefix displayed directly above/before the question text:
 * e.g. `2026 • 1OS1.Q1.` or `2025 • 13S3.Q3.`
 */
export function formatQuestionStemPrefix(question) {
  if (!question || typeof question !== "object") return "";
  const year = getQuestionYear(question);
  const qId = getDisplayQuestionId(question);
  if (!qId) return `${year} •`;
  return `${year} • ${qId}.`;
}

export type QuestionYear = 2025 | 2026;

export type ShiftSubjectSlot = "reasoning" | "gk" | "maths" | "english";

export interface Question {
  /** Globally unique internal storage key (e.g., `cgl_2026_gk_1OS1.Q1` for 2026, legacy key for 2025) */
  id: string;
  /** Exam year (2025 or 2026). Legacy questions default safely to 2025 via `getQuestionYear`. */
  year: QuestionYear;
  /** Display question ID (e.g., `13S3.Q3` for 2025, `1OS1.Q1` for 2026) */
  questionId: string;
  /** Legacy compatibility alias for display question ID */
  quesId?: string;
  /** Legacy compatibility alias for shift/question ID */
  shift_id?: string;
  /** Compact shift code (e.g., `30SS2`, `1OS1`, `28OS3`) */
  shiftCode?: string;
  /** Human-readable shift label (e.g., `30 Sep Shift 2`, `1 Oct Shift 1`, `28 Oct Shift 3`) */
  shiftLabel?: string;
  /** Legacy shift string used by search/display components */
  shift?: string;
  question: string;
  options: string[];
  answer: number;
  explanation?: string;
  optionExplanations?: string[];
  topic?: string;
  subTopic?: string;
  heading_id?: string;
  subject_id?: string;
  exam?: string;
  examId?: string;
  diagram?: string;
  questionImage?: string;
  passage?: string;
  passageTitle?: string;
  model?: string;
  modelOrder?: number;
  methodSignature?: string;
  methodLabel?: string;
  methodOrder?: number;
  stemType?: 0 | 1;
  stemTypeLabel?: "Symbolic" | "Word Problem";
  difficulty?: "Easy" | "Moderate" | "Hard";
  difficultyScore?: number;
  complexityScore?: number;
  /** Optional raw source date/shift string preserved for reference */
  examDateLabel?: string;
}

/**
 * English-only input schema for 2026 batch files (`src/data/gk2026/gk2026_batch*.ts`).
 * Provide either `shiftCode` (e.g., `"1OS1"`) or `shiftLabel` (e.g., `"01 Oct Shift 1"` / `"1 Oct 2026 Shift 1"`).
 * `questionId` is optional — when omitted, `assignSequential2026QuestionIds` auto-assigns `.Q1`..`.Q25` sequentially per shift.
 */
export interface Raw2026QuestionInput {
  shiftCode?: string;
  shiftLabel?: string;
  examDateLabel?: string;
  /** Optional explicit display ID (e.g., `1OS1.Q1`); auto-assigned sequentially per shift if omitted */
  questionId?: string;
  /** Primary G.K. category or topic name (e.g., `"Ancient History"`, `"Polity"`, `"Static GK"`, `"Miscellaneous"`) */
  topic: string;
  /** Optional specific subtopic within the G.K. category */
  subTopic?: string;
  /** Optional explicit syllabus heading ID (e.g., `"ancient-history"`, `"indian-polity"`, `"ga-miscellaneous"`) */
  headingId?: string;
  /** Optional explicit default quiz ID (e.g., `"default_ga_hist_ancient"`) */
  targetQuizId?: string;
  question: string;
  options: [string, string, string, string] | string[];
  /** Zero-based index of the correct option (0..3) */
  answer: number;
  explanation?: string;
  optionExplanations?: string[];
  diagram?: string;
  questionImage?: string;
  model?: string;
}

export function getQuestionYear(q: Partial<Question> | null | undefined): QuestionYear {
  if (!q) return 2025;
  if (q.year === 2026 || Number(q.year) === 2026) return 2026;
  const rawId = String(q.id || "");
  if (rawId.startsWith("cgl_2026_")) return 2026;
  return 2025;
}

export function getDisplayQuestionId(q: Partial<Question> | null | undefined): string {
  if (!q) return "";
  const candidate = q.questionId || q.quesId || q.shift_id || "";
  if (candidate) return String(candidate).trim();
  const rawId = String(q.id || "").trim();
  if (rawId.startsWith("cgl_2026_")) {
    const parts = rawId.split("_");
    return parts.slice(3).join("_") || rawId;
  }
  return rawId;
}

export function getQuestionShiftLabel(q: Partial<Question> | null | undefined): string {
  if (!q) return "";
  return String(q.shiftLabel || q.shift || "").trim();
}

export function getQuestionShiftCode(q: Partial<Question> | null | undefined): string {
  if (!q) return "";
  if (q.shiftCode) return String(q.shiftCode).trim().toUpperCase();
  const displayId = getDisplayQuestionId(q);
  const dotIdx = displayId.indexOf(".");
  if (dotIdx > 0) return displayId.slice(0, dotIdx).trim().toUpperCase();
  return "";
}

/**
 * Sorts questions with 2026 ALWAYS first, followed by 2025,
 * preserving the original sequential order within each year.
 */
export function sortQuestionsByYearDesc<T extends Partial<Question>>(questions: T[]): T[] {
  if (!Array.isArray(questions) || questions.length <= 1) return Array.isArray(questions) ? [...questions] : [];
  const q2026: T[] = [];
  const q2025: T[] = [];
  for (const item of questions) {
    if (getQuestionYear(item) === 2026) {
      q2026.push(item);
    } else {
      q2025.push(item);
    }
  }
  return [...q2026, ...q2025];
}

import type { Question, Raw2026QuestionInput, ShiftSubjectSlot } from "../types/question";

export interface Cgl2026ShiftMeta {
  /** Compact shift code with no leading zero on single-digit days, e.g., `30SS2`, `1OS1`, `28OS3` */
  shiftCode: string;
  /** Human-readable label, e.g., `30 Sep Shift 2`, `1 Oct Shift 1` */
  shiftLabel: string;
  /** Display title used in PYQ Shifts UI, e.g., `1 Oct Shift 1 (1OS1)` */
  displayTitle: string;
  /** Calendar day without leading zero */
  day: number;
  /** Month name */
  month: "Sep" | "Oct";
  /** Month initial used in shift code */
  monthInitial: "S" | "O";
  /** Shift number (1, 2, or 3) */
  shiftNumber: 1 | 2 | 3;
  /** Chronological index (0..52) */
  order: number;
}

export interface ShiftSubjectSlotConfig {
  key: ShiftSubjectSlot;
  shortCode: "reasoning" | "gk" | "maths" | "english";
  label: string;
  subjectId: "reasoning" | "ga" | "maths" | "english";
  targetCount: number;
}

export const SHIFT_SUBJECT_SLOTS: ShiftSubjectSlotConfig[] = [
  { key: "reasoning", shortCode: "reasoning", label: "Reasoning", subjectId: "reasoning", targetCount: 25 },
  { key: "gk", shortCode: "gk", label: "G.K", subjectId: "ga", targetCount: 25 },
  { key: "maths", shortCode: "maths", label: "Maths", subjectId: "maths", targetCount: 25 },
  { key: "english", shortCode: "english", label: "English", subjectId: "english", targetCount: 25 },
];

const OCT_2026_EXAM_DAYS: number[] = [
  1, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 22, 23, 24, 27, 28,
];

function build2026Shifts(): Cgl2026ShiftMeta[] {
  const shifts: Cgl2026ShiftMeta[] = [];
  let order = 0;

  // Sep 2026: 2 shifts (30 Sep Shift 2 & Shift 3)
  for (const shiftNumber of [2, 3] as const) {
    const shiftCode = `30SS${shiftNumber}`;
    const shiftLabel = `30 Sep Shift ${shiftNumber}`;
    shifts.push({
      shiftCode,
      shiftLabel,
      displayTitle: `${shiftLabel} (${shiftCode})`,
      day: 30,
      month: "Sep",
      monthInitial: "S",
      shiftNumber,
      order: order++,
    });
  }

  // Oct 2026: 17 dates × 3 shifts = 51 shifts (Total: 53 exact shifts)
  for (const day of OCT_2026_EXAM_DAYS) {
    for (const shiftNumber of [1, 2, 3] as const) {
      const shiftCode = `${day}OS${shiftNumber}`;
      const shiftLabel = `${day} Oct Shift ${shiftNumber}`;
      shifts.push({
        shiftCode,
        shiftLabel,
        displayTitle: `${shiftLabel} (${shiftCode})`,
        day,
        month: "Oct",
        monthInitial: "O",
        shiftNumber,
        order: order++,
      });
    }
  }

  return shifts;
}

/** Exact 53 SSC CGL Tier 1 2026 shifts (2 in Sep + 51 in Oct) */
export const CGL_2026_SHIFTS: Cgl2026ShiftMeta[] = build2026Shifts();

export const CGL_2026_SHIFT_MAP: Record<string, Cgl2026ShiftMeta> = Object.fromEntries(
  CGL_2026_SHIFTS.map((s) => [s.shiftCode, s])
);

const MONTH_ALIAS_TO_INITIAL: Record<string, { initial: "S" | "O"; name: "Sep" | "Oct" }> = {
  s: { initial: "S", name: "Sep" },
  sep: { initial: "S", name: "Sep" },
  sept: { initial: "S", name: "Sep" },
  september: { initial: "S", name: "Sep" },
  o: { initial: "O", name: "Oct" },
  oct: { initial: "O", name: "Oct" },
  october: { initial: "O", name: "Oct" },
};

/**
 * Parses any 2026 shift string or code into its canonical `Cgl2026ShiftMeta`.
 * Accepts formats such as:
 * - `"1OS1"`, `"01OS1"`, `"30SS2"`, `"28OS3"`
 * - `"1 Oct Shift 1 (1OS1)"`, `"01 Oct Shift 1"`, `"09 Oct 2026 Shift 3"`, `"30 September 2026 - Shift 2"`
 * - `"01/10/2026 Shift 1"` or `"30-09-2026 Shift 2"`
 */
export function parse2026ShiftMeta(input: string | null | undefined): Cgl2026ShiftMeta | null {
  if (!input) return null;
  const raw = String(input).trim();
  if (!raw) return null;

  // 1. Direct code or parenthesized code e.g. "(1OS1)" or "1OS1" or "01OS1.Q3"
  const codeMatch = raw.match(/\b0?(\d{1,2})\s*([SO])S([1-3])(?:\.Q\d+)?\b/i);
  if (codeMatch) {
    const day = Number(codeMatch[1]);
    const monthInitial = codeMatch[2].toUpperCase() as "S" | "O";
    const shiftNumber = Number(codeMatch[3]) as 1 | 2 | 3;
    const canonicalCode = `${day}${monthInitial}S${shiftNumber}`;
    if (CGL_2026_SHIFT_MAP[canonicalCode]) {
      return CGL_2026_SHIFT_MAP[canonicalCode];
    }
    const month = monthInitial === "S" ? "Sep" : "Oct";
    const shiftLabel = `${day} ${month} Shift ${shiftNumber}`;
    return {
      shiftCode: canonicalCode,
      shiftLabel,
      displayTitle: `${shiftLabel} (${canonicalCode})`,
      day,
      month,
      monthInitial,
      shiftNumber,
      order: 999,
    };
  }

  // 2. Date with month name e.g. "01 Oct 2026 Shift 1" / "30 Sep Shift 2"
  const textMatch = raw.match(
    /\b0?(\d{1,2})[\s/-]*(sep(?:t(?:ember)?)?|oct(?:ober)?)\b(?:[\s,/-]*2026)?[\s,\-–—|()]*(?:shift|s)[\s:\-#]*([1-3])\b/i
  );
  if (textMatch) {
    const day = Number(textMatch[1]);
    const monthInfo = MONTH_ALIAS_TO_INITIAL[textMatch[2].toLowerCase()];
    const shiftNumber = Number(textMatch[3]) as 1 | 2 | 3;
    if (monthInfo) {
      const canonicalCode = `${day}${monthInfo.initial}S${shiftNumber}`;
      if (CGL_2026_SHIFT_MAP[canonicalCode]) {
        return CGL_2026_SHIFT_MAP[canonicalCode];
      }
      const shiftLabel = `${day} ${monthInfo.name} Shift ${shiftNumber}`;
      return {
        shiftCode: canonicalCode,
        shiftLabel,
        displayTitle: `${shiftLabel} (${canonicalCode})`,
        day,
        month: monthInfo.name,
        monthInitial: monthInfo.initial,
        shiftNumber,
        order: 999,
      };
    }
  }

  // 3. Numeric date format e.g. "01/10/2026 Shift 1" or "30-09-2026 Shift 2"
  const numericMatch = raw.match(
    /\b0?(\d{1,2})[/-]0?(9|10)[/-](?:20)?26\b[\s,\-–—|()]*(?:shift|s)[\s:\-#]*([1-3])\b/i
  );
  if (numericMatch) {
    const day = Number(numericMatch[1]);
    const monthNum = Number(numericMatch[2]);
    const monthInitial: "S" | "O" = monthNum === 9 ? "S" : "O";
    const month: "Sep" | "Oct" = monthNum === 9 ? "Sep" : "Oct";
    const shiftNumber = Number(numericMatch[3]) as 1 | 2 | 3;
    const canonicalCode = `${day}${monthInitial}S${shiftNumber}`;
    if (CGL_2026_SHIFT_MAP[canonicalCode]) {
      return CGL_2026_SHIFT_MAP[canonicalCode];
    }
    const shiftLabel = `${day} ${month} Shift ${shiftNumber}`;
    return {
      shiftCode: canonicalCode,
      shiftLabel,
      displayTitle: `${shiftLabel} (${canonicalCode})`,
      day,
      month,
      monthInitial,
      shiftNumber,
      order: 999,
    };
  }

  return null;
}

/**
 * Globally unique internal storage key for 2026 questions so 2026 never collides
 * with 2025 or across different subjects in progress tracking, bookmarks, overrides, or mistake logs.
 * Example: `cgl_2026_gk_1OS1.Q1`
 */
export function build2026StorageKey(
  subjectShort: "gk" | "reasoning" | "maths" | "english",
  questionId: string
): string {
  const cleanId = String(questionId || "").trim().replace(/\s+/g, "");
  return `cgl_2026_${subjectShort}_${cleanId}`;
}

/**
 * Normalizes raw 2026 English-only batch entries into full `Question` objects.
 * Auto-assigns strict sequential `{Day}{MonthInitial}S{Shift}.Q{1-25}` IDs per shift
 * across all batches when `questionId` is not explicitly provided.
 */
export function assignSequential2026QuestionIds(
  rawList: Raw2026QuestionInput[],
  subjectShort: "gk" | "reasoning" | "maths" | "english",
  subjectId: "ga" | "reasoning" | "maths" | "quant" | "english"
): Question[] {
  const usedNumbersPerShift = new Map<string, Set<number>>();
  const nextCounterPerShift = new Map<string, number>();

  const reserveExplicitNumber = (shiftCode: string, explicitId: string) => {
    const m = explicitId.match(/\.Q(\d+)$/i);
    if (!m) return;
    const num = Number(m[1]);
    if (!usedNumbersPerShift.has(shiftCode)) {
      usedNumbersPerShift.set(shiftCode, new Set());
    }
    usedNumbersPerShift.get(shiftCode)!.add(num);
  };

  // Pass 1: register any explicitly assigned `.Q{n}` numbers per shift to avoid collisions
  for (const raw of rawList) {
    if (!raw || !raw.questionId) continue;
    const meta = parse2026ShiftMeta(raw.shiftCode || raw.shiftLabel || raw.examDateLabel || raw.questionId);
    if (meta) {
      reserveExplicitNumber(meta.shiftCode, raw.questionId);
    }
  }

  const takeNextNumber = (shiftCode: string): number => {
    if (!usedNumbersPerShift.has(shiftCode)) {
      usedNumbersPerShift.set(shiftCode, new Set());
    }
    const used = usedNumbersPerShift.get(shiftCode)!;
    let cursor = nextCounterPerShift.get(shiftCode) || 1;
    while (used.has(cursor)) {
      cursor += 1;
    }
    used.add(cursor);
    nextCounterPerShift.set(shiftCode, cursor + 1);
    return cursor;
  };

  return rawList.map((raw, index) => {
    const meta = parse2026ShiftMeta(raw.shiftCode || raw.shiftLabel || raw.examDateLabel || raw.questionId);
    const shiftCode = meta?.shiftCode || String(raw.shiftCode || "").trim().toUpperCase() || "UNK26";
    const shiftLabel = meta?.shiftLabel || String(raw.shiftLabel || raw.examDateLabel || shiftCode).trim();

    let questionId = String(raw.questionId || "").trim();
    if (questionId) {
      // Normalize leading zero on single-digit day if present e.g. 01OS1.Q1 -> 1OS1.Q1
      const explicitMatch = questionId.match(/^0?(\d{1,2})([SO])S([1-3])\.Q0?(\d+)$/i);
      if (explicitMatch) {
        questionId = `${Number(explicitMatch[1])}${explicitMatch[2].toUpperCase()}S${explicitMatch[3]}.Q${Number(explicitMatch[4])}`;
      }
    } else {
      const qNum = takeNextNumber(shiftCode);
      questionId = `${shiftCode}.Q${qNum}`;
    }

    const storageKey = build2026StorageKey(subjectShort, questionId || `IDX${index + 1}`);

    return {
      id: storageKey,
      year: 2026,
      questionId,
      quesId: questionId,
      shift_id: questionId,
      shiftCode,
      shiftLabel,
      shift: shiftLabel,
      exam: "SSC CGL",
      examId: "cgl",
      subject_id: subjectId,
      heading_id: raw.headingId,
      topic: raw.topic,
      subTopic: raw.subTopic,
      question: raw.question,
      options: Array.isArray(raw.options) ? [...raw.options] : [],
      answer: typeof raw.answer === "number" ? raw.answer : 0,
      explanation: raw.explanation || "",
      optionExplanations: Array.isArray(raw.optionExplanations) ? [...raw.optionExplanations] : undefined,
      diagram: raw.diagram,
      questionImage: raw.questionImage,
      model: raw.model,
      examDateLabel: raw.examDateLabel,
    };
  });
}

/**
 * Extracts the `.Q{n}` ordinal for clean `.Q1`..`.Q25` sorting within a shift.
 */
export function extractShiftQuestionOrdinal(questionId: string | undefined): number {
  if (!questionId) return 9999;
  const m = String(questionId).match(/\.Q(\d+)$/i);
  return m ? Number(m[1]) : 9999;
}

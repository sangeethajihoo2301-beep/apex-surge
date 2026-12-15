import { getDailyUsedCalculations, addDailyUsedCalculations } from "./calcStorage";
import { getTodayKey } from "./studyUtils";

export const DIGIT_OPTIONS = [
  { id: "1", label: "1 Digit", description: "1 – 9", min: 1, max: 9 },
  { id: "2", label: "2 Digits", description: "10 – 99", min: 10, max: 99 },
  { id: "3", label: "3 Digits", description: "100 – 999", min: 100, max: 999 },
];

export const OPERATION_OPTIONS = [
  { id: "addition", label: "Addition", symbol: "+", sign: "+" },
  { id: "subtraction", label: "Subtraction", symbol: "−", sign: "-" },
  { id: "multiplication", label: "Multiplication", symbol: "×", sign: "×" },
  { id: "division", label: "Division", symbol: "÷", sign: "÷" },
];

export const SPEED_MATH_MODULES = [
  {
    id: "tables",
    title: "Multiplication Tables (6 to 12)",
    shortTitle: "Tables 6–12",
    symbol: "×T",
    category: "arithmetic",
    description: "Tables 6th to 12th with 1 to 16 multipliers (6×1 up to 12×16)",
    defaultRange: "Tables 6–12 (1–16)",
    badge: "6–12 × 16",
    hasNotes: true,
  },
  {
    id: "squares",
    title: "Squares (1² to 50²)",
    shortTitle: "Squares",
    symbol: "x²",
    category: "powers",
    description: "Rapid recall for squares from 1² up to 50²",
    defaultRange: "1–50",
    badge: "1² – 50²",
    hasNotes: true,
  },
  {
    id: "cubes",
    title: "Cubes (1³ to 50³)",
    shortTitle: "Cubes",
    symbol: "x³",
    category: "powers",
    description: "Master high-yield cubes from 1³ up to 50³",
    defaultRange: "1–50",
    badge: "1³ – 50³",
    hasNotes: true,
  },
  {
    id: "roots",
    title: "Square Roots (√1 to √20)",
    shortTitle: "Roots 1–20",
    symbol: "√x",
    category: "roots",
    description: "Root values from √1 to √20 only",
    defaultRange: "√1 to √20",
    badge: "√1 – √20",
    hasNotes: true,
  },
  {
    id: "fractions",
    title: "Fractions to Percentages",
    shortTitle: "Fractions & %",
    symbol: "%",
    category: "conversions",
    description: "Standard SSC fraction table values (1/2 to 1/50)",
    defaultRange: "1/2 to 1/50",
    badge: "1/2 – 1/50",
    hasNotes: true,
  },
  {
    id: "factorials",
    title: "Factorials (n!)",
    shortTitle: "Factorials",
    symbol: "n!",
    category: "combinatorics",
    description: "Instant core factorials from 0! to 10!",
    defaultRange: "0! to 10!",
    badge: "0! – 10!",
    hasNotes: true,
  },
  {
    id: "decimals",
    title: "Decimal Multiplication",
    shortTitle: "Decimal Math",
    symbol: "0.x",
    category: "arithmetic",
    description: "Fast decimal multiplication (1×1, 2×1, 2×2 digits)",
    defaultRange: "2×1 & 2×2",
    badge: "1×1 to 2×2",
    hasNotes: false,
  },
];

/**
 * Standard fraction to percentage conversion reference
 */
export const FRACTION_TABLE = [
  { fraction: "1/2", num: 1, den: 2, percent: 50, str: "50%", alternates: ["50", "50%"] },
  { fraction: "1/3", num: 1, den: 3, percent: 33.33, str: "33.33%", alternates: ["33.33", "33.33%", "33.3", "33.3%", "33.34"] },
  { fraction: "2/3", num: 2, den: 3, percent: 66.67, str: "66.67%", alternates: ["66.67", "66.67%", "66.66", "66.6%", "66.6"] },
  { fraction: "1/4", num: 1, den: 4, percent: 25, str: "25%", alternates: ["25", "25%"] },
  { fraction: "3/4", num: 3, den: 4, percent: 75, str: "75%", alternates: ["75", "75%"] },
  { fraction: "1/5", num: 1, den: 5, percent: 20, str: "20%", alternates: ["20", "20%"] },
  { fraction: "2/5", num: 2, den: 5, percent: 40, str: "40%", alternates: ["40", "40%"] },
  { fraction: "3/5", num: 3, den: 5, percent: 60, str: "60%", alternates: ["60", "60%"] },
  { fraction: "4/5", num: 4, den: 5, percent: 80, str: "80%", alternates: ["80", "80%"] },
  { fraction: "1/6", num: 1, den: 6, percent: 16.67, str: "16.67%", alternates: ["16.67", "16.67%", "16.66", "16.6", "16.6%"] },
  { fraction: "5/6", num: 5, den: 6, percent: 83.33, str: "83.33%", alternates: ["83.33", "83.33%", "83.3", "83.3%"] },
  { fraction: "1/7", num: 1, den: 7, percent: 14.28, str: "14.28%", alternates: ["14.28", "14.28%", "14.29", "14.285", "14.3%"] },
  { fraction: "2/7", num: 2, den: 7, percent: 28.57, str: "28.57%", alternates: ["28.57", "28.57%", "28.56"] },
  { fraction: "3/7", num: 3, den: 7, percent: 42.85, str: "42.85%", alternates: ["42.85", "42.85%", "42.86"] },
  { fraction: "4/7", num: 4, den: 7, percent: 57.14, str: "57.14%", alternates: ["57.14", "57.14%", "57.15"] },
  { fraction: "5/7", num: 5, den: 7, percent: 71.42, str: "71.42%", alternates: ["71.42", "71.42%", "71.43"] },
  { fraction: "6/7", num: 6, den: 7, percent: 85.71, str: "85.71%", alternates: ["85.71", "85.71%", "85.72"] },
  { fraction: "1/8", num: 1, den: 8, percent: 12.5, str: "12.5%", alternates: ["12.5", "12.5%", "12.50"] },
  { fraction: "3/8", num: 3, den: 8, percent: 37.5, str: "37.5%", alternates: ["37.5", "37.5%", "37.50"] },
  { fraction: "5/8", num: 5, den: 8, percent: 62.5, str: "62.5%", alternates: ["62.5", "62.5%", "62.50"] },
  { fraction: "7/8", num: 7, den: 8, percent: 87.5, str: "87.5%", alternates: ["87.5", "87.5%", "87.50"] },
  { fraction: "1/9", num: 1, den: 9, percent: 11.11, str: "11.11%", alternates: ["11.11", "11.11%", "11.1", "11.1%"] },
  { fraction: "2/9", num: 2, den: 9, percent: 22.22, str: "22.22%", alternates: ["22.22", "22.22%", "22.2"] },
  { fraction: "4/9", num: 4, den: 9, percent: 44.44, str: "44.44%", alternates: ["44.44", "44.44%", "44.4"] },
  { fraction: "5/9", num: 5, den: 9, percent: 55.55, str: "55.55%", alternates: ["55.55", "55.55%", "55.5"] },
  { fraction: "7/9", num: 7, den: 9, percent: 77.77, str: "77.77%", alternates: ["77.77", "77.77%", "77.8"] },
  { fraction: "8/9", num: 8, den: 9, percent: 88.88, str: "88.88%", alternates: ["88.88", "88.88%", "88.9"] },
  { fraction: "1/10", num: 1, den: 10, percent: 10, str: "10%", alternates: ["10", "10%"] },
  { fraction: "1/11", num: 1, den: 11, percent: 9.09, str: "9.09%", alternates: ["9.09", "9.09%", "9.1", "9.1%"] },
  { fraction: "2/11", num: 2, den: 11, percent: 18.18, str: "18.18%", alternates: ["18.18", "18.18%", "18.2"] },
  { fraction: "3/11", num: 3, den: 11, percent: 27.27, str: "27.27%", alternates: ["27.27", "27.27%", "27.3"] },
  { fraction: "1/12", num: 1, den: 12, percent: 8.33, str: "8.33%", alternates: ["8.33", "8.33%", "8.3", "8.3%"] },
  { fraction: "5/12", num: 5, den: 12, percent: 41.67, str: "41.67%", alternates: ["41.67", "41.67%", "41.66"] },
  { fraction: "7/12", num: 7, den: 12, percent: 58.33, str: "58.33%", alternates: ["58.33", "58.33%", "58.3"] },
  { fraction: "1/13", num: 1, den: 13, percent: 7.69, str: "7.69%", alternates: ["7.69", "7.69%", "7.7", "7.7%"] },
  { fraction: "1/14", num: 1, den: 14, percent: 7.14, str: "7.14%", alternates: ["7.14", "7.14%", "7.1", "7.1%"] },
  { fraction: "1/15", num: 1, den: 15, percent: 6.67, str: "6.67%", alternates: ["6.67", "6.67%", "6.66", "6.6"] },
  { fraction: "1/16", num: 1, den: 16, percent: 6.25, str: "6.25%", alternates: ["6.25", "6.25%", "6.250"] },
  { fraction: "3/16", num: 3, den: 16, percent: 18.75, str: "18.75%", alternates: ["18.75", "18.75%"] },
  { fraction: "5/16", num: 5, den: 16, percent: 31.25, str: "31.25%", alternates: ["31.25", "31.25%"] },
  { fraction: "1/17", num: 1, den: 17, percent: 5.88, str: "5.88%", alternates: ["5.88", "5.88%", "5.9"] },
  { fraction: "1/18", num: 1, den: 18, percent: 5.55, str: "5.55%", alternates: ["5.55", "5.55%", "5.56", "5.6"] },
  { fraction: "1/19", num: 1, den: 19, percent: 5.26, str: "5.26%", alternates: ["5.26", "5.26%", "5.3"] },
  { fraction: "1/20", num: 1, den: 20, percent: 5, str: "5%", alternates: ["5", "5%"] },
  { fraction: "1/24", num: 1, den: 24, percent: 4.17, str: "4.17%", alternates: ["4.17", "4.17%", "4.16"] },
  { fraction: "1/25", num: 1, den: 25, percent: 4, str: "4%", alternates: ["4", "4%"] },
  { fraction: "1/30", num: 1, den: 30, percent: 3.33, str: "3.33%", alternates: ["3.33", "3.33%", "3.3"] },
  { fraction: "1/40", num: 1, den: 40, percent: 2.5, str: "2.5%", alternates: ["2.5", "2.5%"] },
  { fraction: "1/50", num: 1, den: 50, percent: 2, str: "2%", alternates: ["2", "2%"] },
];

/**
 * Precalculated factorials for fast lookup
 */
export const FACTORIAL_TABLE = [
  { n: 0, val: 1 },
  { n: 1, val: 1 },
  { n: 2, val: 2 },
  { n: 3, val: 6 },
  { n: 4, val: 24 },
  { n: 5, val: 120 },
  { n: 6, val: 720 },
  { n: 7, val: 5040 },
  { n: 8, val: 40320 },
  { n: 9, val: 362880 },
  { n: 10, val: 3628800 },
  { n: 11, val: 39916800 },
  { n: 12, val: 479001600 },
];

/**
 * Random integer between min and max (inclusive)
 */
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Shuffle helper
 */
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ─────────────────────────────────────────────────────────────
   STANDARD ARITHMETIC SINGLE PROBLEM GENERATOR
───────────────────────────────────────────────────────────── */
export function generateSingleProblem(digitId, operationId) {
  let num1 = 0;
  let num2 = 0;
  let answer = 0;
  let operatorSymbol = "+";
  let explanation = "";

  const digitConfig = DIGIT_OPTIONS.find((d) => d.id === digitId) || DIGIT_OPTIONS[1];
  const { min, max } = digitConfig;

  switch (operationId) {
    case "addition": {
      operatorSymbol = "+";
      num1 = randomInt(min, max);
      num2 = randomInt(min, max);
      answer = num1 + num2;
      explanation = `${num1} + ${num2} = ${answer}`;
      break;
    }

    case "subtraction": {
      operatorSymbol = "−";
      let a = randomInt(min, max);
      let b = randomInt(min, max);
      if (a === b && max > min) {
        if (a < max) a = a + 1;
        else b = b - 1;
      }
      num1 = Math.max(a, b);
      num2 = Math.min(a, b);
      answer = num1 - num2;
      explanation = `${num1} − ${num2} = ${answer}`;
      break;
    }

    case "multiplication": {
      operatorSymbol = "×";
      if (digitId === "1") {
        num1 = randomInt(2, 9);
        num2 = randomInt(2, 9);
      } else if (digitId === "2") {
        num1 = randomInt(11, 99);
        num2 = Math.random() > 0.35 ? randomInt(11, 99) : randomInt(3, 19);
      } else {
        num1 = randomInt(100, 999);
        num2 = Math.random() > 0.5 ? randomInt(11, 99) : randomInt(4, 19);
      }
      answer = num1 * num2;
      explanation = `${num1} × ${num2} = ${answer}`;
      break;
    }

    case "division": {
      operatorSymbol = "÷";
      if (digitId === "1") {
        const divisor = randomInt(2, 9);
        const quotient = randomInt(1, 9);
        num2 = divisor;
        num1 = divisor * quotient;
        answer = quotient;
      } else if (digitId === "2") {
        const divisor = Math.random() > 0.35 ? randomInt(3, 20) : randomInt(2, 9);
        const quotient = randomInt(10, 99);
        num2 = divisor;
        num1 = divisor * quotient;
        answer = quotient;
      } else {
        const divisor = randomInt(3, 30);
        const quotient = randomInt(20, 150);
        num2 = divisor;
        num1 = divisor * quotient;
        answer = quotient;
      }
      explanation = `${num1} ÷ ${num2} = ${answer} (since ${num2} × ${answer} = ${num1})`;
      break;
    }

    default: {
      operatorSymbol = "+";
      num1 = randomInt(min, max);
      num2 = randomInt(min, max);
      answer = num1 + num2;
      explanation = `${num1} + ${num2} = ${answer}`;
    }
  }

  const key = `${num1}_${operationId}_${num2}`;
  return {
    key,
    num1,
    num2,
    operator: operationId,
    operatorSymbol,
    displayPrompt: `${num1} ${operatorSymbol} ${num2}`,
    correctAnswer: answer,
    correctAnswerStr: String(answer),
    digitType: `${digitId}-digit`,
    operationType: operationId,
    explanation,
    moduleType: "arithmetic",
  };
}

export function generateCalculationSet({
  digitId = "2",
  selectedOperations = ["addition", "subtraction", "multiplication", "division"],
  count = 20,
  ensureNonRepeatDaily = true,
}) {
  const operations = selectedOperations.length > 0
    ? selectedOperations
    : ["addition", "subtraction", "multiplication", "division"];

  const dailyUsedKeys = ensureNonRepeatDaily ? new Set(getDailyUsedCalculations(getTodayKey())) : new Set();
  const sessionKeys = new Set();
  const problems = [];

  let attempts = 0;
  const maxAttempts = count * 20;

  while (problems.length < count && attempts < maxAttempts) {
    attempts++;
    const op = operations[Math.floor(Math.random() * operations.length)];
    const prob = generateSingleProblem(digitId, op);

    if (sessionKeys.has(prob.key)) continue;
    if (dailyUsedKeys.has(prob.key) && attempts < maxAttempts * 0.75) continue;

    sessionKeys.add(prob.key);
    problems.push({
      id: `calc_${Date.now()}_${problems.length}_${Math.random().toString(36).slice(2, 6)}`,
      ...prob,
    });
  }

  if (ensureNonRepeatDaily) {
    addDailyUsedCalculations(Array.from(sessionKeys), getTodayKey());
  }

  return problems;
}

/* ─────────────────────────────────────────────────────────────
   SPEED MATH MODULES GENERATORS
───────────────────────────────────────────────────────────── */

/**
 * 0. TABLES (6th to 12th table, multipliers 1 to 16)
 */
export function generateTableProblem(config) {
  const allowedTables = [6, 7, 8, 9, 10, 11, 12];
  const table = config?.table && allowedTables.includes(Number(config.table))
    ? Number(config.table)
    : allowedTables[randomInt(0, allowedTables.length - 1)];
  const multiplier = randomInt(1, 16);
  const ans = multiplier * table;

  return {
    key: `table_${multiplier}_${table}`,
    displayPrompt: `${multiplier} × ${table}`,
    largeDisplay: { prefix: `${multiplier} × `, val: table, suffix: "" },
    correctAnswer: ans,
    correctAnswerStr: String(ans),
    explanation: `${multiplier} × ${table} = ${ans}`,
    moduleType: "tables",
    subType: `Table of ${table}`,
  };
}

/**
 * 1. SQUARES (1 to 50)
 */
export function generateSquareProblem(config) {
  let min = 1;
  let max = 50;
  if (config?.range === "1-20") { min = 1; max = 20; }
  else if (config?.range === "1-30") { min = 1; max = 30; }
  else if (config?.range === "1-50") { min = 1; max = 50; }
  else if (config?.range === "custom") {
    min = Math.max(1, parseInt(config.customMin, 10) || 1);
    max = Math.max(min, parseInt(config.customMax, 10) || 50);
  }

  const n = randomInt(min, max);
  const sq = n * n;
  const isSqrt = config?.mode === "mixed" && Math.random() > 0.5;

  if (isSqrt) {
    return {
      key: `sqrt_${sq}`,
      displayPrompt: `√${sq}`,
      largeDisplay: { prefix: "√", val: sq, suffix: "" },
      correctAnswer: n,
      correctAnswerStr: String(n),
      explanation: `√${sq} = ${n} (since ${n}² = ${sq})`,
      moduleType: "squares",
      subType: "Square Root",
    };
  }

  return {
    key: `sq_${n}`,
    displayPrompt: `${n}²`,
    largeDisplay: { prefix: "", val: n, suffix: "²" },
    correctAnswer: sq,
    correctAnswerStr: String(sq),
    explanation: `${n}² = ${n} × ${n} = ${sq}`,
    moduleType: "squares",
    subType: "Square",
  };
}

/**
 * 2. CUBES (1 to 50)
 */
export function generateCubeProblem(config) {
  let min = 1;
  let max = 50;
  if (config?.range === "1-15") { min = 1; max = 15; }
  else if (config?.range === "1-20") { min = 1; max = 20; }
  else if (config?.range === "1-30") { min = 1; max = 30; }
  else if (config?.range === "1-50") { min = 1; max = 50; }
  else if (config?.range === "custom") {
    min = Math.max(1, parseInt(config.customMin, 10) || 1);
    max = Math.max(min, parseInt(config.customMax, 10) || 50);
  }

  const n = randomInt(min, max);
  const cube = n * n * n;
  const isCbrt = config?.mode === "mixed" && Math.random() > 0.5;

  if (isCbrt) {
    return {
      key: `cbrt_${cube}`,
      displayPrompt: `∛${cube}`,
      largeDisplay: { prefix: "∛", val: cube, suffix: "" },
      correctAnswer: n,
      correctAnswerStr: String(n),
      explanation: `∛${cube} = ${n} (since ${n}³ = ${cube})`,
      moduleType: "cubes",
      subType: "Cube Root",
    };
  }

  return {
    key: `cube_${n}`,
    displayPrompt: `${n}³`,
    largeDisplay: { prefix: "", val: n, suffix: "³" },
    correctAnswer: cube,
    correctAnswerStr: String(cube),
    explanation: `${n}³ = ${n} × ${n} × ${n} = ${cube}`,
    moduleType: "cubes",
    subType: "Cube",
  };
}

/**
 * 3. ROOTS (Values from √1 to √20 only)
 */
export function generateRootProblem(config) {
  const n = randomInt(1, 20);
  const sqrtVal = Math.sqrt(n);
  const isPerfect = Number.isInteger(sqrtVal);
  const rounded3 = Number(sqrtVal.toFixed(3));
  const rounded2 = Number(sqrtVal.toFixed(2));
  const ansStr = isPerfect ? String(sqrtVal) : String(rounded3);
  const alternates = isPerfect ? [String(sqrtVal)] : [String(rounded3), String(rounded2)];

  return {
    key: `root_sq_${n}`,
    displayPrompt: `√${n}`,
    largeDisplay: { prefix: "√", val: n, suffix: "" },
    correctAnswer: isPerfect ? sqrtVal : rounded3,
    correctAnswerStr: ansStr,
    alternates,
    explanation: isPerfect ? `√${n} = ${sqrtVal}` : `√${n} ≈ ${rounded3} (or ${rounded2})`,
    moduleType: "roots",
    subType: "Square Root (1–20)",
  };
}

/**
 * 4. FRACTIONS TO PERCENTAGES (1/2 to 1/20 standard and multiples)
 */
export function generateFractionProblem(config) {
  let pool = FRACTION_TABLE;
  if (config?.denominatorSet === "standard") {
    // Only standard 1/n fractions from 1/2 to 1/20
    pool = FRACTION_TABLE.filter((f) => f.num === 1 && f.den <= 20);
  } else if (config?.denominatorSet === "essential") {
    // Standard plus popular non-unit fractions (2/3, 3/4, 2/5, 3/8, 5/8, etc.)
    pool = FRACTION_TABLE.filter((f) => f.den <= 16);
  }

  const item = pool[randomInt(0, pool.length - 1)];
  const direction = config?.direction || "fraction_to_percent"; // "fraction_to_percent" | "percent_to_fraction" | "mixed"
  const isFractionToPercent = direction === "percent_to_fraction" ? false : direction === "mixed" ? Math.random() > 0.3 : true;

  if (isFractionToPercent) {
    return {
      key: `frac_p_${item.fraction}`,
      displayPrompt: `${item.fraction} = ? %`,
      largeDisplay: { prefix: "", val: item.fraction, suffix: " = ? %" },
      correctAnswer: item.percent,
      correctAnswerStr: item.str,
      alternates: item.alternates,
      explanation: `${item.fraction} × 100% = ${item.str}`,
      moduleType: "fractions",
      subType: "Fraction to %",
    };
  } else {
    return {
      key: `p_frac_${item.str}`,
      displayPrompt: `${item.str} = ? (fraction)`,
      largeDisplay: { prefix: "", val: item.str, suffix: " = ? fraction" },
      correctAnswer: item.fraction,
      correctAnswerStr: item.fraction,
      alternates: [item.fraction, `${item.num}/${item.den}`],
      explanation: `${item.str} = ${item.fraction}`,
      moduleType: "fractions",
      subType: "% to Fraction",
    };
  }
}

/**
 * 5. FACTORIALS (up to 10!)
 */
export function generateFactorialProblem(config) {
  const maxDigit = Math.min(12, Math.max(4, parseInt(config?.maxDigit, 10) || 10));
  const pool = FACTORIAL_TABLE.filter((f) => f.n <= maxDigit);
  const item = pool[randomInt(0, pool.length - 1)];

  return {
    key: `fact_${item.n}`,
    displayPrompt: `${item.n}!`,
    largeDisplay: { prefix: "", val: `${item.n}!`, suffix: "" },
    correctAnswer: item.val,
    correctAnswerStr: String(item.val),
    explanation:
      item.n <= 1
        ? `${item.n}! = ${item.val}`
        : `${item.n}! = ${Array.from({ length: item.n }, (_, i) => item.n - i).join(" × ")} = ${item.val}`,
    moduleType: "factorials",
    subType: "Factorial",
  };
}

/**
 * 6. DECIMAL MULTIPLICATION (1x1, 2x1, 2x2, precision)
 */
export function generateDecimalProblem(config) {
  const format = config?.format || "2x1"; // "1x1" | "2x1" | "2x2" | "mixed"
  const chosenFormat = format === "mixed"
    ? ["1x1", "2x1", "2x2"][randomInt(0, 2)]
    : format;

  let n1 = 1;
  let n2 = 1;
  let dec1 = 1;
  let dec2 = 1;

  if (chosenFormat === "1x1") {
    n1 = randomInt(2, 9);
    n2 = randomInt(2, 9);
    dec1 = 1;
    dec2 = 1;
  } else if (chosenFormat === "2x1") {
    n1 = randomInt(11, 99);
    n2 = randomInt(2, 9);
    dec1 = 1;
    dec2 = 1;
  } else if (chosenFormat === "2x2") {
    n1 = randomInt(11, 45);
    n2 = randomInt(11, 25);
    dec1 = 1;
    dec2 = 1;
  } else {
    n1 = randomInt(11, 99);
    n2 = randomInt(2, 19);
    dec1 = 1;
    dec2 = 1;
  }

  // Adjust decimal placement
  const val1 = (n1 / Math.pow(10, dec1));
  const val2 = (n2 / Math.pow(10, dec2));
  const product = (n1 * n2) / Math.pow(10, dec1 + dec2);
  // Clean decimal string representation
  const cleanAns = parseFloat(product.toFixed(4));

  const val1Str = val1.toString();
  const val2Str = val2.toString();

  return {
    key: `dec_${val1Str}_x_${val2Str}`,
    displayPrompt: `${val1Str} × ${val2Str}`,
    largeDisplay: { prefix: "", val: `${val1Str} × ${val2Str}`, suffix: "" },
    num1: val1Str,
    num2: val2Str,
    operatorSymbol: "×",
    correctAnswer: cleanAns,
    correctAnswerStr: String(cleanAns),
    explanation: `${val1Str} × ${val2Str} = ${cleanAns} (Multiply ${n1} × ${n2} = ${n1 * n2}, shift ${dec1 + dec2} decimal places)`,
    moduleType: "decimals",
    subType: `Decimal ${chosenFormat}`,
  };
}

/**
 * Universal Speed Math set generator
 */
export function generateSpeedMathSet({ moduleId, config, count = 20 }) {
  const totalCount = Math.max(5, parseInt(config?.count || count, 10) || 20);
  const problems = [];
  const usedKeys = new Set();
  let attempts = 0;
  const maxAttempts = totalCount * 30;

  while (problems.length < totalCount && attempts < maxAttempts) {
    attempts++;
    let prob = null;

    switch (moduleId) {
      case "tables":
        prob = generateTableProblem(config);
        break;
      case "squares":
        prob = generateSquareProblem(config);
        break;
      case "cubes":
        prob = generateCubeProblem(config);
        break;
      case "roots":
        prob = generateRootProblem(config);
        break;
      case "fractions":
        prob = generateFractionProblem(config);
        break;
      case "factorials":
        prob = generateFactorialProblem(config);
        break;
      case "decimals":
        prob = generateDecimalProblem(config);
        break;
      default:
        prob = generateSquareProblem(config);
    }

    if (prob && !usedKeys.has(prob.key)) {
      usedKeys.add(prob.key);
      problems.push({
        id: `sm_${moduleId}_${Date.now()}_${problems.length}_${Math.random().toString(36).slice(2, 6)}`,
        ...prob,
      });
    }
  }

  return problems;
}

/**
 * Robust, resilient user answer validation.
 * Correctly accepts decimal points (e.g. 12.5, 0.54), percentages, fractions, and integers.
 */
export function validateCalcAnswer(rawUserInput, problem) {
  if (rawUserInput == null) return { isCorrect: false, normalizedUser: "" };
  const str = String(rawUserInput).trim();
  if (!str) return { isCorrect: false, normalizedUser: "" };

  const rawCorrect = problem.correctAnswer;
  const rawCorrectStr = String(problem.correctAnswerStr || rawCorrect).trim();

  // 1. Direct exact string match
  if (str.toLowerCase() === rawCorrectStr.toLowerCase()) {
    return { isCorrect: true, normalizedUser: str };
  }

  // 2. Check predefined alternate formats (e.g. ["12.5", "12.5%", "12.50"])
  if (problem.alternates && Array.isArray(problem.alternates)) {
    const cleanStr = str.toLowerCase().replace(/%/g, "").trim();
    for (const alt of problem.alternates) {
      const cleanAlt = alt.toLowerCase().replace(/%/g, "").trim();
      if (cleanStr === cleanAlt || str.toLowerCase() === alt.toLowerCase()) {
        return { isCorrect: true, normalizedUser: str };
      }
    }
  }

  // 3. Numeric floating point check (handles decimals like 0.54 vs .54, 12.5 vs 12.5%, 33.33 vs 33.333)
  const cleanInputNumber = parseFloat(str.replace(/%/g, "").trim());
  const cleanCorrectNumber = typeof rawCorrect === "number"
    ? rawCorrect
    : parseFloat(rawCorrectStr.replace(/%/g, "").trim());

  if (!isNaN(cleanInputNumber) && !isNaN(cleanCorrectNumber)) {
    const diff = Math.abs(cleanInputNumber - cleanCorrectNumber);
    // If exact or very small rounding difference (e.g. 33.33 vs 33.333333333333336 or 16.66 vs 16.67)
    if (diff < 0.05) {
      return { isCorrect: true, normalizedUser: str };
    }
  }

  return { isCorrect: false, normalizedUser: str };
}

import { getStorageItem, setStorageItem } from "./offlineStorage";
import { getTodayKey } from "./studyUtils";

const KEYS = {
  mistakes: "ssc_calc_mistakes_v1",
  history: "ssc_calc_history_v1",
  dailyUsed: "ssc_calc_daily_used_v1",
  speedMathConfigs: "ssc_speedmath_configs_v1",
  speedMathHistory: "ssc_speedmath_history_v1",
};

function read(key, fallback) {
  try {
    const v = getStorageItem(key, null);
    if (v === null || v === undefined) return fallback;
    const parsed = typeof v === "string" ? JSON.parse(v) : v;
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
    if (fallback && typeof fallback === "object" && !Array.isArray(fallback) && (parsed === null || typeof parsed !== "object" || Array.isArray(parsed))) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  setStorageItem(key, value);
}

function uid() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/* ── Calculation Mistakes Log (100% offline & local, zero AI dependency) ── */
export function getCalcMistakes() {
  return read(KEYS.mistakes, []);
}

export function getPendingCalcMistakes() {
  return read(KEYS.mistakes, []).filter((m) => m.status !== "resolved");
}

export function addCalcMistakes(items) {
  if (!items || !items.length) return;
  const all = read(KEYS.mistakes, []);
  for (const item of items) {
    // Check if an unresolved duplicate already exists to avoid clutter
    const exists = all.some(
      (m) =>
        m.status !== "resolved" &&
        m.num1 === item.num1 &&
        m.num2 === item.num2 &&
        m.operator === item.operator
    );
    if (!exists) {
      all.unshift({
        id: uid(),
        equation: item.equation || `${item.num1} ${item.operatorSymbol || item.operator} ${item.num2}`,
        num1: item.num1,
        num2: item.num2,
        operator: item.operator,
        operatorSymbol: item.operatorSymbol || item.operator,
        correctAnswer: item.correctAnswer,
        userAnswer: item.userAnswer,
        digitType: item.digitType || "2-digit",
        operationType: item.operationType || "addition",
        date: getTodayKey(),
        created_at: new Date().toISOString(),
        status: "pending",
        attempts: 1,
      });
    }
  }
  write(KEYS.mistakes, all);
}

export function resolveCalcMistake(id) {
  const all = read(KEYS.mistakes, []);
  const idx = all.findIndex((m) => m.id === id);
  if (idx >= 0) {
    all[idx].status = "resolved";
    all[idx].resolved_at = new Date().toISOString();
    write(KEYS.mistakes, all);
  }
}

export function resolveCalcMistakesByEquations(equationKeys) {
  if (!equationKeys || !equationKeys.length) return;
  const all = read(KEYS.mistakes, []);
  const set = new Set(equationKeys);
  let changed = false;
  for (const m of all) {
    const key = `${m.num1}_${m.operator}_${m.num2}`;
    if (set.has(key) && m.status !== "resolved") {
      m.status = "resolved";
      m.resolved_at = new Date().toISOString();
      changed = true;
    }
  }
  if (changed) {
    write(KEYS.mistakes, all);
  }
}

export function removeCalcMistake(id) {
  const all = read(KEYS.mistakes, []);
  write(KEYS.mistakes, all.filter((m) => m.id !== id));
}

export function clearResolvedCalcMistakes() {
  const all = read(KEYS.mistakes, []);
  write(KEYS.mistakes, all.filter((m) => m.status !== "resolved"));
}

export function clearAllCalcMistakes() {
  write(KEYS.mistakes, []);
}

/* ── Calculation Practice Sessions & History ── */
export function getCalcHistory() {
  return read(KEYS.history, []);
}

export function saveCalcSession(session) {
  const all = read(KEYS.history, []);
  const entry = {
    id: uid(),
    date: getTodayKey(),
    created_at: new Date().toISOString(),
    ...session,
  };
  all.unshift(entry);
  // Keep last 100 sessions
  write(KEYS.history, all.slice(0, 100));
  return entry;
}

/* ── Daily Used Calculation Tracker (guarantees daily questions don't repeat) ── */
export function getDailyUsedCalculations(dateKey = getTodayKey()) {
  const all = read(KEYS.dailyUsed, {});
  return all[dateKey] || [];
}

export function addDailyUsedCalculations(equationKeys, dateKey = getTodayKey()) {
  if (!equationKeys || !equationKeys.length) return;
  const all = read(KEYS.dailyUsed, {});
  const current = new Set(all[dateKey] || []);
  for (const k of equationKeys) current.add(k);
  all[dateKey] = Array.from(current);
  
  // Clean up old days older than 7 days
  const keys = Object.keys(all);
  if (keys.length > 7) {
    keys.sort();
    while (keys.length > 7) {
      delete all[keys.shift()];
    }
  }
  write(KEYS.dailyUsed, all);
}

/* ── Speed Math Configurations & History (Permanent Local Storage) ── */
export const DEFAULT_SPEED_MATH_CONFIGS = {
  squares: {
    range: "1-30", // "1-20" | "1-30" | "1-50" | "custom"
    customMin: 1,
    customMax: 30,
    mode: "standard", // "standard" (n^2 = ?) | "mixed" (n^2 & sqrt)
    count: 20,
  },
  cubes: {
    range: "1-20", // "1-15" | "1-20" | "1-30"
    customMin: 1,
    customMax: 20,
    mode: "standard",
    count: 20,
  },
  roots: {
    rootType: "both", // "square" | "cube" | "both"
    sqMax: 400, // 400 (up to 20^2) | 900 (up to 30^2) | 2500 (up to 50^2)
    cubeMax: 8000, // 1000 (up to 10^3) | 8000 (up to 20^3) | 27000 (up to 30^3)
    count: 20,
  },
  fractions: {
    denominatorSet: "standard", // "standard" (1/2 to 1/20) | "essential" (multiples e.g. 3/8, 5/8, 2/3) | "all"
    direction: "fraction_to_percent", // "fraction_to_percent" | "percent_to_fraction" | "mixed"
    count: 20,
  },
  factorials: {
    maxDigit: 10, // 7, 8, 10, 12
    count: 15,
  },
  decimals: {
    format: "2x1", // "1x1" | "2x1" | "2x2" | "mixed"
    decimalPlaces: "1_or_2", // "1" | "2" | "1_or_2"
    operation: "multiplication", // "multiplication" | "mixed"
    count: 20,
  },
};

export function getSpeedMathConfigs() {
  const saved = read(KEYS.speedMathConfigs, {});
  return { ...DEFAULT_SPEED_MATH_CONFIGS, ...saved };
}

export function getSpeedMathConfig(moduleId) {
  const configs = getSpeedMathConfigs();
  return configs[moduleId] || DEFAULT_SPEED_MATH_CONFIGS[moduleId] || { count: 20 };
}

export function saveSpeedMathConfig(moduleId, newConfig) {
  const all = getSpeedMathConfigs();
  all[moduleId] = {
    ...(all[moduleId] || DEFAULT_SPEED_MATH_CONFIGS[moduleId] || {}),
    ...newConfig,
  };
  write(KEYS.speedMathConfigs, all);
  return all[moduleId];
}

export function getSpeedMathHistory(moduleId = null) {
  const all = read(KEYS.speedMathHistory, []);
  if (!moduleId) return all;
  return all.filter((s) => s.moduleId === moduleId);
}

export function saveSpeedMathSession(session) {
  const all = read(KEYS.speedMathHistory, []);
  const entry = {
    id: uid(),
    date: getTodayKey(),
    created_at: new Date().toISOString(),
    ...session,
  };
  all.unshift(entry);
  write(KEYS.speedMathHistory, all.slice(0, 150));
  return entry;
}

export function getSpeedMathModuleStats(moduleId) {
  const history = getSpeedMathHistory(moduleId);
  if (!history.length) {
    return {
      totalAttempts: 0,
      bestAccuracy: 0,
      lastAccuracy: 0,
      avgSpeedSeconds: 0,
    };
  }
  const totalAttempts = history.length;
  const bestAccuracy = history.reduce((max, h) => Math.max(max, h.accuracy || 0), 0);
  const lastAccuracy = history[0]?.accuracy || 0;
  const avgSpeedSeconds = (
    history.reduce((acc, h) => acc + (parseFloat(h.avgSpeedSeconds) || 0), 0) /
    totalAttempts
  ).toFixed(1);

  return {
    totalAttempts,
    bestAccuracy,
    lastAccuracy,
    avgSpeedSeconds: parseFloat(avgSpeedSeconds),
  };
}


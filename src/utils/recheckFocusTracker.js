import { addSession } from "@/lib/storage";
import { getSubjectById, getTodayKey, formatDuration } from "@/lib/studyUtils";
import { toast } from "@/components/ui/use-toast";

const STORAGE_KEY = "apex_active_recheck_study_v1";
const MAX_SINGLE_RECHECK_SECONDS = 30 * 60; // Cap single unattended away trip at 30 minutes
const MIN_WEB_LOG_SECONDS = 2;
const MIN_MODAL_LOG_SECONDS = 3;

let lifecycleInstalled = false;

function inferSubjectFromMeta({ subjectId, subjectName, topic, title } = {}) {
  const direct = getSubjectById(subjectId || subjectName);
  if (direct) return direct;

  const haystack = `${subjectId || ""} ${subjectName || ""} ${topic || ""} ${title || ""}`.toLowerCase();
  if (/(quant|math|arithmetic|algebra|geometry|trigonometry|mensuration|percentage|ratio|average|profit|interest|calculation|number\s*system|speed\s*math)/.test(haystack)) {
    return getSubjectById("quant") || { id: "quant", name: "Quantitative Aptitude" };
  }
  if (/(english|grammar|vocab|idiom|synonym|antonym|comprehension|cloze|one\s*word|narration|voice|spelling)/.test(haystack)) {
    return getSubjectById("english") || { id: "english", name: "English Comprehension" };
  }
  if (/(reason|analogy|syllogism|coding|decoding|series|blood\s*relation|dice|mirror|puzzle|seating|venn|direction)/.test(haystack)) {
    return getSubjectById("reasoning") || { id: "reasoning", name: "General Intelligence & Reasoning" };
  }
  if (/(polity|history|geography|economy|economics|biology|physics|chemistry|static\s*gk|current\s*affairs|awareness|science|constitution|\bgs\b|\bgk\b)/.test(haystack)) {
    return getSubjectById("gk") || { id: "gk", name: "General Awareness" };
  }
  return getSubjectById("quant") || { id: "quant", name: "Quantitative Aptitude" };
}

function readStoredActiveSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      window.sessionStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !Number.isFinite(Number(parsed.startedAt))) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredActiveSession(payload) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(payload);
    window.sessionStorage.setItem(STORAGE_KEY, serialized);
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {}
}

function clearStoredActiveSession() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

/**
 * Returns true when the user is actively studying a question via Google/Testbook recheck
 * (or within the 30-minute safety window). Used by Strict Mode in TimerContext so leaving
 * the tab to verify a PYQ on Google/Testbook NEVER counts as a distraction.
 */
export function isRecheckStudyActive() {
  if (typeof window === "undefined") return false;
  if (window.__APEX_RECHECK_STUDY_ACTIVE__) {
    const ts = Number(window.__APEX_EXTERNAL_SEARCH_TS__) || 0;
    if (ts > 0 && Date.now() - ts < MAX_SINGLE_RECHECK_SECONDS * 1000) {
      return true;
    }
  }
  const stored = readStoredActiveSession();
  if (!stored) return false;
  const ageMs = Date.now() - Number(stored.startedAt);
  return ageMs >= 0 && ageMs < MAX_SINGLE_RECHECK_SECONDS * 1000;
}

/**
 * Call immediately before opening Google PYQ or Testbook in a new tab.
 * Starts a persistent Focus Study tracker that survives mobile background tab reloads.
 */
export function startRecheckWebStudy({
  subjectId = "",
  subjectName = "",
  topic = "",
  title = "",
  source = "Google PYQ",
  questionSnippet = "",
} = {}) {
  const now = Date.now();
  const resolvedSub = inferSubjectFromMeta({ subjectId, subjectName, topic, title });
  const existing = readStoredActiveSession();

  // If a trip is already open and very recent (< 3s), update metadata without resetting start time
  const startedAt =
    existing && now - Number(existing.startedAt) < 3000
      ? Number(existing.startedAt)
      : now;

  const payload = {
    id: `recheck_web_${startedAt}`,
    startedAt,
    subjectId: resolvedSub.id,
    subjectName: resolvedSub.name,
    topic: (topic || title || "Recheck Study").trim(),
    source,
    questionSnippet: String(questionSnippet || "").slice(0, 120),
  };

  writeStoredActiveSession(payload);

  if (typeof window !== "undefined") {
    window.__APEX_EXTERNAL_SEARCH_TS__ = startedAt;
    window.__APEX_RECHECK_STUDY_ACTIVE__ = true;
  }

  return payload;
}

/**
 * Finalizes an active Google / Testbook recheck trip and credits the exact elapsed
 * seconds as a Focus Study session (without adding to the respective quiz's attempt speed).
 */
export function finalizeRecheckWebStudy({
  reason = "returned",
  minSeconds = MIN_WEB_LOG_SECONDS,
  showToast = true,
} = {}) {
  const active = readStoredActiveSession();
  // Atomically clear first so simultaneous visibilitychange + focus events can never double-log
  clearStoredActiveSession();

  if (typeof window !== "undefined") {
    window.__APEX_RECHECK_STUDY_ACTIVE__ = false;
  }

  if (!active || !active.startedAt) {
    return { loggedSeconds: 0, session: null };
  }

  const now = Date.now();
  const rawElapsedSec = Math.round((now - Number(active.startedAt)) / 1000);
  if (!Number.isFinite(rawElapsedSec) || rawElapsedSec < minSeconds) {
    return { loggedSeconds: 0, session: null };
  }

  const elapsedSec = Math.min(rawElapsedSec, MAX_SINGLE_RECHECK_SECONDS);
  const resolvedSub = inferSubjectFromMeta({
    subjectId: active.subjectId,
    subjectName: active.subjectName,
    topic: active.topic,
  });
  const topicLabel = active.topic || "Recheck Study";
  const sourceLabel = active.source || "Google PYQ";
  const todayKey = getTodayKey();

  const savedSession = addSession({
    id: active.id || `recheck_web_${active.startedAt}`,
    subject_id: resolvedSub.id,
    subject_name: resolvedSub.name,
    topic: topicLabel,
    task_title: `Recheck Study · ${topicLabel} (${sourceLabel})`,
    duration_seconds: elapsedSec,
    durationSeconds: elapsedSec,
    date: todayKey,
    dateKey: todayKey,
    session_type: "recheck_study",
    source: "recheck_web_study",
    recheck_source: sourceLabel,
    started_at: new Date(Number(active.startedAt)).toISOString(),
    completed_at: new Date(now).toISOString(),
  });

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("apex-recheck-study-logged", {
        detail: {
          reason,
          elapsedSec,
          startedAt: Number(active.startedAt),
          completedAt: now,
          subjectId: resolvedSub.id,
          subjectName: resolvedSub.name,
          topic: topicLabel,
          source: sourceLabel,
          session: savedSession,
        },
      })
    );
  }

  if (showToast && elapsedSec >= minSeconds) {
    toast({
      title: `✓ +${formatDuration(elapsedSec)} ${sourceLabel} study added to Focus Time`,
      description: `Counted in ${resolvedSub.name} Focus Time (quiz speed unaffected).`,
    });
  }

  return { loggedSeconds: elapsedSec, session: savedSession };
}

/**
 * Logs study time spent reading explanations inside the Recheck modal itself
 * (excluding any external Google/Testbook seconds already logged during the same modal visit).
 */
export function logRecheckModalStudyTime({
  startedAt,
  alreadyLoggedExternalSec = 0,
  subjectId = "",
  subjectName = "",
  topic = "",
  title = "",
} = {}) {
  if (!Number.isFinite(Number(startedAt))) {
    return { loggedSeconds: 0, session: null };
  }

  const now = Date.now();
  const totalModalSec = Math.round((now - Number(startedAt)) / 1000);
  const netModalSec = Math.min(
    Math.max(0, totalModalSec - Math.max(0, Math.round(Number(alreadyLoggedExternalSec) || 0))),
    MAX_SINGLE_RECHECK_SECONDS
  );

  if (netModalSec < MIN_MODAL_LOG_SECONDS) {
    return { loggedSeconds: 0, session: null };
  }

  const resolvedSub = inferSubjectFromMeta({ subjectId, subjectName, topic, title });
  const topicLabel = (topic || title || "Recheck Study").trim();
  const todayKey = getTodayKey();

  const savedSession = addSession({
    id: `recheck_modal_${startedAt}_${now}`,
    subject_id: resolvedSub.id,
    subject_name: resolvedSub.name,
    topic: topicLabel,
    task_title: `Recheck Explanation · ${topicLabel}`,
    duration_seconds: netModalSec,
    durationSeconds: netModalSec,
    date: todayKey,
    dateKey: todayKey,
    session_type: "recheck_study",
    source: "recheck_modal_study",
    started_at: new Date(Number(startedAt)).toISOString(),
    completed_at: new Date(now).toISOString(),
  });

  return { loggedSeconds: netModalSec, session: savedSession };
}

/**
 * Installs singleton global lifecycle listeners so returning from a Google/Testbook tab
 * (even after mobile browser tab reload) immediately credits the study time to Focus Time.
 */
export function installRecheckFocusLifecycleListeners() {
  if (typeof window === "undefined" || lifecycleInstalled) return () => {};
  lifecycleInstalled = true;

  // Startup recovery: if mobile Chrome unloaded the app while user was on Google, credit it now
  if (readStoredActiveSession()) {
    finalizeRecheckWebStudy({ reason: "app_boot_recovery", showToast: true });
  }

  const handleReturn = (reason) => {
    if (document.visibilityState === "hidden") return;
    if (!readStoredActiveSession()) return;
    finalizeRecheckWebStudy({ reason, showToast: true });
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      handleReturn("visibility_visible");
    }
  };
  const onFocus = () => handleReturn("window_focus");
  const onPageShow = () => handleReturn("pageshow");

  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("focus", onFocus);
  window.addEventListener("pageshow", onPageShow);

  return () => {
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("focus", onFocus);
    window.removeEventListener("pageshow", onPageShow);
    lifecycleInstalled = false;
  };
}

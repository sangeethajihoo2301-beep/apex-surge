import { useState, useEffect } from "react";
import { X, Loader2, Sparkles } from "lucide-react";
import { generateText } from "@/lib/aiClient";
import { SSC_SUBJECTS, coverageFor } from "@/lib/studyUtils";
import { getUnifiedMockLogs, getSessions, getSyllabusProgress, getMocks, getUserName } from "@/lib/storage";

function buildOfflineOverallSummary(studentName, logs, progress, mocks) {
  const n = logs.length;
  const avgTotal = n ? Math.round(logs.reduce((a, m) => a + (m.marks || 0), 0) / n) : 0;
  const best = n ? logs.reduce((a, m) => Math.max(a, m.marks || 0), 0) : 0;
  const worst = n ? logs.reduce((a, m) => Math.min(a, m.marks || 0), 9999) : 0;

  const subjectStats = SSC_SUBJECTS.map((sub) => {
    const vals = logs.map((m) => Number(m.scores?.[sub.id]?.correct ?? m.scores?.[sub.id]?.score) || 0).filter((c) => c > 0);
    const avgCorrect = vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : 0;
    const cov = coverageFor(sub.id, progress);
    const subMocks = mocks.filter((m) => m.subject_id === sub.id);
    const avgAcc = subMocks.length ? Math.round(subMocks.reduce((a, m) => a + (m.accuracy || 0), 0) / subMocks.length) : 0;
    return { name: sub.name, avgCorrect, cov, avgAcc };
  });

  const ranked = [...subjectStats].sort((a, b) => b.avgCorrect - a.avgCorrect);
  const bestSub = ranked[0];
  const weakSub = ranked[ranked.length - 1];

  return [
    `Offline Mock Trend Report for ${studentName} (${n} Total Mock${n === 1 ? "" : "s"}):`,
    `1. Overall Score Range: Average ${avgTotal}/200 • Best ${best}/200 • Lowest ${n ? worst : 0}/200.`,
    `2. Subject Balance: ${bestSub.name} leads (avg ${bestSub.avgCorrect}/25 correct), while ${weakSub.name} needs priority work (avg ${weakSub.avgCorrect}/25 correct, ${weakSub.cov.covered}/${weakSub.cov.total} syllabus topics done).`,
    `3. Recommended Focus: Finish the remaining ${weakSub.cov.total - weakSub.cov.covered} topics in ${weakSub.name} and take timed topic quizzes offline to stabilize accuracy (${weakSub.avgAcc}%). Connect online anytime for deep AI trend insights.`,
  ].join("\n\n");
}

/** AI report over the ENTIRE mock log (all attended + logged full mocks),
 *  giving an overall trend/weakness/plan analysis. Shown at the top of the
 *  Mock Log tab alongside the per-mock AI option. */
export function MockLogAIReport({ onClose }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const myName = getUserName();
    const cacheKey = `ssc_mocklog_whole_report_${myName || "user"}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) { setReport(cached); setLoading(false); return; }
    } catch {}

    async function fetchReport() {
      const studentName = getUserName() || "Student";
      const logs = getUnifiedMockLogs();
      const progress = getSyllabusProgress("cgl");
      const sessions = getSessions();
      const mocks = getMocks();

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        if (!cancelled) {
          setReport(buildOfflineOverallSummary(studentName, logs, progress, mocks));
          setLoading(false);
        }
        return;
      }

      try {
        const n = logs.length;
        const avgTotal = n ? Math.round(logs.reduce((a, m) => a + (m.marks || 0), 0) / n) : 0;
        const best = n ? logs.reduce((a, m) => Math.max(a, m.marks || 0), 0) : 0;
        const worst = n ? logs.reduce((a, m) => Math.min(a, m.marks || 0), 9999) : 0;

        const subjectData = SSC_SUBJECTS.map((sub) => {
          const vals = logs.map((m) => Number(m.scores?.[sub.id]?.correct ?? m.scores?.[sub.id]?.score) || 0).filter((c) => c > 0);
          const avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : "0";
          const max = vals.length ? Math.max(...vals) : 0;
          const min = vals.length ? Math.min(...vals) : 0;
          const cov = coverageFor(sub.id, progress);
          const subFocus = sessions.filter((s) => s.subject_id === sub.id && s.session_type !== "break").reduce((a, s) => a + s.duration_seconds, 0);
          const subMocks = mocks.filter((m) => m.subject_id === sub.id);
          const avgAcc = subMocks.length ? Math.round(subMocks.reduce((a, m) => a + (m.accuracy || 0), 0) / subMocks.length) : 0;
          return `${sub.name}: avg ${avg}/25 (best ${max}, worst ${min}) across ${vals.length} mocks. Topics: ${cov.covered}/${cov.total} covered, ${cov.revised} revised, ${cov.total - cov.covered} pending. Quiz accuracy: ${avgAcc}%. Focus: ${Math.round(subFocus / 60)} min.`;
        }).join("\n");

        const res = await generateText(`You are an SSC exam coach. The student's name is "${studentName}". Address them directly by their name in the report greeting and advice. Analyze the student's FULL mock log (all full mocks attempted/logged so far) and give a SHORT, NEAT overall report (max 5 short paragraphs).

Total mocks: ${n}
Average total score: ${avgTotal}/200
Best: ${best}, Worst: ${worst}

Per-subject trends across all mocks:
${subjectData}

Provide:
1. Overall progress summary (1-2 lines)
2. Strongest and weakest subject across all mocks with reasoning (2-3 lines)
3. Consistency: is the student improving, fluctuating, or declining? (1-2 lines)
4. Negative marking patterns across mocks (1-2 lines)
5. Concrete next plan: which subjects/topics to prioritise and what to do (2-3 lines)

Keep it concise, motivating, and data-driven. No fluff.`,
        );
        if (!cancelled) {
          const text = res?.text || "";
          setReport(text);
          setLoading(false);
          try { localStorage.setItem(cacheKey, text); } catch {}
        }
      } catch (err) {
        if (!cancelled) {
          const isMissingKey = err?.isMissingKey || String(err?.message || "").includes("No Groq API Key") || String(err?.message || "").includes("No API Key");
          if (isMissingKey) {
            setReport("No AI API Key found. Add a Gemini or Groq key in Settings for AI coaching, or review your local summary below:\n\n" + buildOfflineOverallSummary(studentName, logs, progress, mocks));
          } else {
            setReport(buildOfflineOverallSummary(studentName, logs, progress, mocks));
          }
          setLoading(false);
        }
      }
    }
    fetchReport();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
          <Sparkles className="w-3.5 h-3.5" /> Analysis — All Mocks
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-primary/10"><X className="w-3.5 h-3.5" /></button>
      </div>
      {loading ? (
        <div className="flex items-center gap-2 py-3">
          <Loader2 className="w-4 h-4 text-primary animate-spin" />
          <span className="text-xs text-muted-foreground">Analyzing all mocks…</span>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground whitespace-pre-line leading-relaxed">{report}</p>
      )}
    </div>
  );
}
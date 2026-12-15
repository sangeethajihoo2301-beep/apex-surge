import { useState, useEffect } from "react";
import { X, Loader2, Sparkles } from "lucide-react";
import { generateText } from "@/lib/aiClient";
import { SSC_SUBJECTS, coverageFor } from "@/lib/studyUtils";
import { getSessions, getSyllabusProgress, getMocks, getUserName } from "@/lib/storage";

function buildOfflineMockSummary(studentName, mock, progress, mocks) {
  const breakdown = SSC_SUBJECTS.map((sub) => {
    const sc = mock.scores?.[sub.id] || {};
    const correct = Number(sc.correct ?? sc.score) || 0;
    const wrong = Math.max(0, 25 - correct);
    const netMarks = +(correct * 2 - wrong * 0.5).toFixed(1);
    const negLoss = +(wrong * 0.5).toFixed(1);
    const cov = coverageFor(sub.id, progress);
    const subMocks = mocks.filter((m) => m.subject_id === sub.id);
    const avgAcc = subMocks.length ? Math.round(subMocks.reduce((a, m) => a + (m.accuracy || 0), 0) / subMocks.length) : 0;
    return { name: sub.name, correct, wrong, netMarks, negLoss, cov, avgAcc };
  });

  const sortedByScore = [...breakdown].sort((a, b) => b.netMarks - a.netMarks);
  const strongest = sortedByScore[0];
  const weakest = sortedByScore[sortedByScore.length - 1];
  const totalNegLoss = breakdown.reduce((a, b) => a + b.negLoss, 0);
  const worstNeg = [...breakdown].sort((a, b) => b.negLoss - a.negLoss)[0];

  return [
    `Offline Statistical Summary for ${studentName} (${mock.date || "Recent Mock"} • Total ${mock.total ?? 0}/200):`,
    `1. Strongest & Weakest: ${strongest.name} led with ${strongest.netMarks} marks (${strongest.correct}/25 correct), while ${weakest.name} scored ${weakest.netMarks} marks (${weakest.correct}/25 correct).`,
    `2. Negative Marks Impact: You lost ${totalNegLoss} marks overall to negative marking, with ${worstNeg.name} losing the most (−${worstNeg.negLoss} marks from ${worstNeg.wrong} wrong answers).`,
    `3. Syllabus & Accuracy Link: In ${weakest.name}, you have completed ${weakest.cov.covered} of ${weakest.cov.total} topics (${weakest.cov.total - weakest.cov.covered} remaining) with ${weakest.avgAcc}% topic quiz accuracy.`,
    `4. Offline Action Plan: Prioritize pending ${weakest.name} topics in Subjects, revise mistakes in your Mistake Notebook, and reduce guesswork in ${worstNeg.name}. (Connect to the internet anytime to unlock deeper AI coaching.)`,
  ].join("\n\n");
}

export function MockAIReport({ mock, onClose }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const myName = getUserName();
    const cacheKey = `ssc_fl_report_${mock.id}_${myName || "user"}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        setReport(cached);
        setLoading(false);
        return;
      }
    } catch {}

    async function fetchReport() {
      const studentName = getUserName() || "Student";
      const progress = getSyllabusProgress("cgl");
      const sessions = getSessions();
      const mocks = getMocks();

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        if (!cancelled) {
          setReport(buildOfflineMockSummary(studentName, mock, progress, mocks));
          setLoading(false);
        }
        return;
      }

      try {
        const subjectData = SSC_SUBJECTS.map((sub) => {
          const sc = mock.scores?.[sub.id] || {};
          const correct = Number(sc.correct ?? sc.score) || 0;
          const wrong = Math.max(0, 25 - correct);
          const final = correct * 2 - wrong * 0.5;
          const negLoss = wrong * 0.5;
          const cov = coverageFor(sub.id, progress);
          const subFocus = sessions.filter((s) => s.subject_id === sub.id && s.session_type !== "break").reduce((a, s) => a + s.duration_seconds, 0);
          const subMocks = mocks.filter((m) => m.subject_id === sub.id);
          const avgAcc = subMocks.length ? Math.round(subMocks.reduce((a, m) => a + (m.accuracy || 0), 0) / subMocks.length) : 0;
          return `${sub.name}: ${correct}/25 correct, ${wrong} wrong, ${final} marks (−${negLoss} negative loss). Topics: ${cov.covered}/${cov.total} covered, ${cov.revised} revised, ${cov.mocked} quizzed, ${cov.total - cov.covered} pending. Quiz accuracy: ${avgAcc}%. Total focus: ${Math.round(subFocus / 60)} min.`;
        }).join("\n");

        const res = await generateText(`You are an SSC exam coach. The student's name is "${studentName}". Address them directly by their name in the report greeting and advice. Analyze this mock test and give a SHORT, NEAT report (max 4 short paragraphs).

Mock Date: ${mock.date}
Total Score: ${mock.total}/200

Per-subject data:
${subjectData}

Provide:
1. Weakest subject & strongest subject (1-2 lines)
2. Negative marks analysis: how many marks lost to negative marking and which subject lost most (1-2 lines)
3. For the weakest subject, explain WHY: "You scored less in [subject] because you haven't completed [X] of [Y] topics and quiz accuracy is [Z]%. Focus on [specific pending topics]." (2-3 lines)
4. Overall next steps: what to focus on (1-2 lines)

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
            setReport("No AI API Key found. Add a Gemini or Groq key in Settings for AI coaching, or review your local summary below:\n\n" + buildOfflineMockSummary(studentName, mock, progress, mocks));
          } else {
            setReport(buildOfflineMockSummary(studentName, mock, progress, mocks));
          }
          setLoading(false);
        }
      }
    }
    fetchReport();
    return () => { cancelled = true; };
  }, [mock.id]);

  return (
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 mt-2">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
          <Sparkles className="w-3.5 h-3.5" /> Performance Report
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-primary/10"><X className="w-3.5 h-3.5" /></button>
      </div>
      {loading ? (
        <div className="flex items-center gap-2 py-3">
          <Loader2 className="w-4 h-4 text-primary animate-spin" />
          <span className="text-xs text-muted-foreground">Generating report…</span>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground whitespace-pre-line leading-relaxed">{report}</p>
      )}
    </div>
  );
}
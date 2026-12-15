import { useState, useEffect, useRef, memo } from "react";
import { Clock, CheckCircle2, Target, Trophy, MessageCircle, Send, Download, Flame, Loader2 } from "lucide-react";
import { getSessions, getTasks, getMocks, getUnifiedMockLogs, getDayActivity, computeStreak } from "@/lib/storage";
import { formatDuration } from "@/lib/studyUtils";

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

/** @type {React.FC<{ dayKey?: string }>} */
export const DayStreakCard = memo(function DayStreakCard({ dayKey = "" }) {
  const [, setTick] = useState(0);
  const cardRef = useRef(null);
  const [busy, setBusy] = useState(null); // "whatsapp" | "telegram" | "download" | null

  useEffect(() => {
    let debounceTimer;
    const refresh = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => setTick((t) => t + 1), 100);
    };
    window.addEventListener("ssc-storage", refresh);
    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener("ssc-storage", refresh);
    };
  }, []);

  const allSessions = getSessions({ includeStatsArchived: true }) || [];
  const allTasks = getTasks() || [];

  // Streak matches the computed streak shown in dashboard fire icon
  const streak = computeStreak();

  const sessions = allSessions.filter((s) => s && s.date === dayKey && s.session_type !== "break");
  const focusSeconds = sessions.reduce((a, s) => a + (s?.duration_seconds || 0), 0);
  const activity = getDayActivity(dayKey, { includeStatsArchived: true }) || { study: [], revised: [], mocked: [] };
  const studyDone = Array.isArray(activity?.study)
    ? activity.study.length
    : allTasks.filter((t) => t && t.date === dayKey && t.status === "completed" && t.type === "study").length;
  const revisedCount = (activity?.revised || []).length;
  const mockedCount = (activity?.mocked || []).length;
  const tasks = studyDone + revisedCount + mockedCount;
  const mocks = (getMocks() || []).filter((m) => m && m.date === dayKey);
  const quizAcc = mocks.length > 0 ? Math.round(mocks.reduce((a, m) => a + (Number(m.accuracy) || 0), 0) / mocks.length) : null;
  const dayMocks = (getUnifiedMockLogs() || []).filter((m) => m && m.date === dayKey);
  const mockScore = dayMocks.length ? dayMocks[0]?.marks : null;

  const dObj = new Date(dayKey + "T12:00:00");
  const label = !isNaN(dObj.getTime())
    ? dObj.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
    : dayKey || "Today";

  async function makeBlob() {
    if (!cardRef.current) return null;
    const { default: html2canvas } = await import("html2canvas");
    const canvas = await html2canvas(cardRef.current, { backgroundColor: null, scale: 2, logging: false, useCORS: true });
    return await new Promise((res) => canvas.toBlob(res, "image/png"));
  }

  function downloadBlob(blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `apex-surge-${dayKey}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function shareToApp(app) {
    if (busy) return;
    setBusy(app);
    try {
      const blob = await makeBlob();
      await delay(300);

      const shareTitle = "Apex Surge Streak";
      const shareText = `🔥 Apex Surge Study Card — ${label}\nStreak: ${streak} Days | Focus: ${formatDuration(focusSeconds) || "0m"} | Tasks: ${tasks}\nKeep surging towards SSC CGL!`;

      // 1. If mobile native sharing with image file is available, use it
      if (blob && typeof navigator !== "undefined" && navigator.canShare) {
        const file = new File([blob], `apex-surge-streak-${dayKey}.png`, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: shareTitle,
              text: shareText,
            });
            return;
          } catch (e) {
            if (e && e.name === "AbortError") return;
          }
        }
      }

      // 2. Download the card image to the device
      if (blob) downloadBlob(blob);

      // 3. Direct mobile phone deep link schemes (whatsapp:// and tg://)
      const encodedText = encodeURIComponent(shareText);
      if (app === "whatsapp") {
        const phoneUrl = `whatsapp://send?text=${encodedText}`;
        const webFallback = `https://api.whatsapp.com/send?text=${encodedText}`;

        window.location.href = phoneUrl;
        setTimeout(() => {
          if (document.hasFocus()) {
            window.open(webFallback, "_blank");
          }
        }, 1200);
      } else if (app === "telegram") {
        const phoneUrl = `tg://msg?text=${encodedText}`;
        const webFallback = `https://t.me/share/url?url=${encodeURIComponent(window.location.origin)}&text=${encodedText}`;

        window.location.href = phoneUrl;
        setTimeout(() => {
          if (document.hasFocus()) {
            window.open(webFallback, "_blank");
          }
        }, 1200);
      }
    } catch (err) {
      console.error("Error sharing streak card:", err);
    } finally {
      setBusy(null);
    }
  }

  async function handleDownload() {
    if (busy) return;
    setBusy("download");
    try {
      const blob = await makeBlob();
      if (blob) downloadBlob(blob);
    } catch {} finally { setBusy(null); }
  }

  const tiles = [
    { icon: Clock, label: "Focus", value: formatDuration(focusSeconds) || "0m" },
    { icon: CheckCircle2, label: "Tasks", value: String(tasks) },
    { icon: Target, label: "Quiz", value: quizAcc == null ? "—" : `${quizAcc}%` },
    { icon: Trophy, label: "Mock", value: mockScore == null ? "—" : `${mockScore}` },
  ];

  return (
    <div>
      <div style={{ position: "relative" }}>
        <div ref={cardRef} style={{ background: "linear-gradient(135deg, #6A11CB 0%, #2575FC 100%)", borderRadius: "14px", padding: "10px", color: "#fff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px" }}>APEX SURGE</span>
            <span style={{ fontSize: "11px", fontWeight: 600, display: "flex", alignItems: "center", gap: "4px" }}>
              <Flame style={{ width: 12, height: 12 }} /> {streak} · {label}
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "5px" }}>
            {tiles.map((t) => (
              <div key={t.label} style={{ background: "rgba(255,255,255,0.12)", borderRadius: "9px", padding: "6px 4px", textAlign: "center" }}>
                <t.icon style={{ width: 13, height: 13, color: "#fff", margin: "0 auto 3px auto", display: "block" }} />
                <p style={{ fontSize: "8px", opacity: 0.85, margin: "0 0 1px 0" }}>{t.label}</p>
                <p style={{ fontSize: "13px", fontWeight: 700, margin: 0 }}>{t.value}</p>
              </div>
            ))}
          </div>
        </div>
        {busy && (
          <div style={{ position: "absolute", inset: 0, borderRadius: "14px", background: "rgba(0,0,0,0.45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "6px", color: "#fff" }}>
            <Loader2 style={{ width: 18, height: 18, animation: "spin 1s linear infinite" }} />
            <span style={{ fontSize: "11px", fontWeight: 600 }}>Generating image…</span>
          </div>
        )}
      </div>
      <div style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "8px" }}>
        <button onClick={() => shareToApp("whatsapp")} disabled={!!busy} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", background: "#25D366", color: "#fff", borderRadius: "999px", padding: "7px", fontSize: "11px", fontWeight: 600, border: "none", cursor: busy ? "default" : "pointer", opacity: busy ? 0.6 : 1 }}>
          <MessageCircle style={{ width: 14, height: 14 }} /> WhatsApp
        </button>
        <button onClick={() => shareToApp("telegram")} disabled={!!busy} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", background: "#229ED9", color: "#fff", borderRadius: "999px", padding: "7px", fontSize: "11px", fontWeight: 600, border: "none", cursor: busy ? "default" : "pointer", opacity: busy ? 0.6 : 1 }}>
          <Send style={{ width: 14, height: 14 }} /> Telegram
        </button>
        <button onClick={handleDownload} disabled={!!busy} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "34px", height: "34px", borderRadius: "11px", background: "rgba(124,58,237,0.12)", color: "#7C3AED", border: "none", cursor: busy ? "default" : "pointer", flexShrink: 0, opacity: busy ? 0.6 : 1 }} title="Download image">
          <Download style={{ width: 16, height: 16 }} />
        </button>
      </div>
    </div>
  );
});
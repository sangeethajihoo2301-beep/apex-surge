import React, { useMemo } from "react";
import { generateMathAnswerDiagram } from "../utils/mathDiagramEngine";

/**
 * ExplanationDiagram Component
 * Renders either an explicit solution diagram (inline SVG or image URL) or a
 * dynamically generated, dimension-labeled geometric / coordinate / 3D comparison SVG
 * diagram inside the Answer Card (100% offline, theme-aware light & dark mode).
 */
export function ExplanationDiagram({
  q = null,
  diagram = "",
  title = "Visual Reference",
  fallbackTopic = "",
  fallbackSubject = "",
  className = "",
}) {
  const resolved = useMemo(() => {
    const raw = typeof diagram === "string" ? diagram.trim() : "";
    if (raw) {
      if (raw.includes("<svg")) {
        let svg = raw.replace(/\bclassName=/g, "class=");
        if (!svg.includes("preserveAspectRatio")) {
          svg = svg.replace(/<svg\b/i, '<svg preserveAspectRatio="xMidYMid meet"');
        }
        return {
          kind: "svg",
          svg,
          category: title || "Solution Figure",
          badge: "Diagram",
          wide: false,
        };
      }
      if (/^(https?:\/\/|data:image\/|\/)/i.test(raw)) {
        return {
          kind: "img",
          src: raw,
          category: title || "Solution Figure",
          badge: "Figure",
          wide: false,
        };
      }
    }

    const generated = generateMathAnswerDiagram(q, fallbackTopic, fallbackSubject);
    if (generated && generated.svg) {
      return {
        kind: "svg",
        svg: generated.svg,
        category: generated.category || "Geometric Reference",
        badge: generated.badge || "Figure",
        wide: Boolean(generated.wide),
      };
    }

    return null;
  }, [q, diagram, title, fallbackTopic, fallbackSubject]);

  if (!resolved) return null;

  return (
    <div
      className={`my-3 p-3.5 sm:p-4 rounded-2xl border border-border/80 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col items-center justify-center [--diag-bg:#ffffff] dark:[--diag-bg:#0f172a] [--diag-ink:#0f172a] dark:[--diag-ink:#e2e8f0] [--diag-muted:#64748b] dark:[--diag-muted:#94a3b8] [--diag-grid:#e2e8f0] dark:[--diag-grid:#1e293b] [--diag-accent:#4f46e5] dark:[--diag-accent:#818cf8] [--diag-accent-fill:rgba(99,102,241,0.12)] dark:[--diag-accent-fill:rgba(129,140,248,0.16)] [--diag-accent-fill2:rgba(99,102,241,0.22)] dark:[--diag-accent-fill2:rgba(129,140,248,0.26)] [--diag-emerald:#059669] dark:[--diag-emerald:#34d399] [--diag-emerald-fill:rgba(16,185,129,0.13)] dark:[--diag-emerald-fill:rgba(52,211,153,0.16)] [--diag-amber:#d97706] dark:[--diag-amber:#fbbf24] [--diag-rose:#e11d48] dark:[--diag-rose:#fb7185] [--diag-sky:#0284c7] dark:[--diag-sky:#38bdf8] [--diag-sky-fill:rgba(14,165,233,0.18)] dark:[--diag-sky-fill:rgba(56,189,248,0.22)] ${className}`}
    >
      <div className="w-full flex items-baseline justify-between gap-2 mb-2.5 pb-2 border-b border-border/60">
        <span className="text-[11px] font-bold text-primary tracking-wider uppercase">
          {resolved.category}
        </span>
        <span className="text-[11px] font-semibold text-muted-foreground tracking-wide">
          {resolved.badge}
        </span>
      </div>

      <div className={`w-full ${resolved.wide ? "max-w-[468px]" : "max-w-[340px]"} flex items-center justify-center py-0.5`}>
        {resolved.kind === "svg" ? (
          <div
            className={`w-full flex items-center justify-center [&_svg]:w-full [&_svg]:h-auto ${resolved.wide ? "[&_svg]:max-h-[260px]" : "[&_svg]:max-h-[225px]"} [&_svg]:block [&_svg]:mx-auto [&_svg]:overflow-visible`}
            dangerouslySetInnerHTML={{ __html: resolved.svg }}
          />
        ) : (
          <img
            src={resolved.src}
            alt={resolved.category}
            className="max-w-full max-h-[240px] h-auto rounded-xl object-contain"
            loading="lazy"
          />
        )}
      </div>
    </div>
  );
}

export default ExplanationDiagram;

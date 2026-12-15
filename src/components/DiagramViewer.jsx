import React, { memo, useMemo } from "react";

export const DiagramViewer = memo(function DiagramViewer({
  diagram,
  diagramSvg,
  diagramUrl,
  className = "",
  title = "Figure / Diagram",
}) {
  const rawInput = diagram || diagramSvg || diagramUrl || "";
  const trimmed = typeof rawInput === "string" ? rawInput.trim() : "";
  const isSvg = trimmed.startsWith("<svg") || trimmed.includes("<svg");
  const isImageUrl =
    trimmed.startsWith("http") ||
    trimmed.startsWith("data:image") ||
    trimmed.startsWith("/");

  const processedSvg = useMemo(() => {
    if (!trimmed || !isSvg) return trimmed;
    let svg = trimmed;

    const geometricElements =
      svg.match(/<(circle|polygon|path|line|polyline|rect|ellipse)\b/gi) || [];
    if (geometricElements.length === 0) {
      return null;
    }
    if (
      geometricElements.length === 1 &&
      /<circle\b/i.test(svg) &&
      (svg.match(/<text\b/gi) || []).length >= 2
    ) {
      return null;
    }

    svg = svg.replace(/\bclassName=/g, "class=");

    if (!svg.includes("preserveAspectRatio")) {
      svg = svg.replace(/<svg\b/i, '<svg preserveAspectRatio="xMidYMid meet"');
    }

    return svg;
  }, [trimmed, isSvg]);

  if (!trimmed || (isSvg && !processedSvg)) return null;

  return (
    <div
      className={`my-3 p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-xs flex flex-col items-center justify-center overflow-x-auto diagram-card ${className}`}
    >
      <div className="w-full flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-slate-100 dark:border-slate-800/80">
        <span className="text-[11px] font-bold text-primary tracking-wide uppercase flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20">
          📐 {title}
        </span>
        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
          Visual Aid
        </span>
      </div>

      {isSvg ? (
        <div className="w-full max-w-[540px] flex items-center justify-center p-1 sm:p-2 bg-white dark:bg-slate-950/40 rounded-lg border border-slate-100 dark:border-slate-800/60 overflow-visible diagram-svg-container">
          <div
            className="w-full flex items-center justify-center [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[310px] [&_svg]:block [&_svg]:mx-auto [&_svg]:overflow-visible"
            dangerouslySetInnerHTML={{ __html: processedSvg }}
          />
        </div>
      ) : isImageUrl ? (
        <img
          src={trimmed}
          alt={title}
          loading="lazy"
          decoding="async"
          className="max-h-64 max-w-full rounded-lg object-contain border border-slate-200 dark:border-slate-800 shadow-xs"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div
          className="w-full max-w-[540px] flex items-center justify-center"
          dangerouslySetInnerHTML={{ __html: trimmed }}
        />
      )}
    </div>
  );
});

export default DiagramViewer;

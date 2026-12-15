/**
 * Clean, watermark-free, responsive SVG generators for SSC CGL 2026 Tier 1
 * Mathematics Data Interpretation (DI) charts.
 * Every label, axis, title, and data value matches the official exam PDF verbatim.
 */

function escXml(str: string | number): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export interface FrequencyPolygonConfig {
  title: string;
  xLabel: string;
  yLabel: string;
  points: { label: string; value: number }[];
  yMax?: number;
  yStep?: number;
  hideValues?: boolean;
}

export function buildFrequencyPolygonSvg(cfg: FrequencyPolygonConfig): string {
  const W = 520;
  const H = 290;
  const padL = 56;
  const padR = 24;
  const padT = 36;
  const padB = 64;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = cfg.yMax ?? Math.max(...cfg.points.map((p) => p.value), 10);
  const step = cfg.yStep ?? Math.max(1, Math.ceil(maxVal / 6));
  const topVal = Math.ceil(maxVal / step) * step;

  const n = cfg.points.length;
  const xAt = (i: number) => padL + (plotW * (i + 0.5)) / n;
  const yAt = (v: number) => padT + plotH - (v / topVal) * plotH;

  let grid = "";
  for (let v = 0; v <= topVal; v += step) {
    const y = yAt(v);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
    grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#475569">${v}</text>`;
  }

  const polyPts = cfg.points.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.value).toFixed(1)}`).join(" ");
  let markers = "";
  let xTicks = "";
  cfg.points.forEach((p, i) => {
    const x = xAt(i);
    const y = yAt(p.value);
    markers += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="#1e293b" stroke="#ffffff" stroke-width="1.2"/>`;
    if (!cfg.hideValues) {
      markers += `<text x="${x.toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">${p.value}</text>`;
    }
    xTicks += `<text x="${x.toFixed(1)}" y="${H - padB + 16}" text-anchor="middle" font-size="9.5" fill="#334155">${escXml(p.label)}</text>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escXml(cfg.title)}"><rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="#ffffff"/><text x="${W / 2}" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${escXml(cfg.title)}</text>${grid}<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.4"/><line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.4"/><polyline fill="none" stroke="#2563eb" stroke-width="2.4" points="${polyPts}"/>${markers}${xTicks}<text x="${padL + plotW / 2}" y="${H - 12}" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b">${escXml(cfg.xLabel)}</text><text x="16" y="${padT + plotH / 2}" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b" transform="rotate(-90 16 ${padT + plotH / 2})">${escXml(cfg.yLabel)}</text></svg>`;
}

export interface DualFrequencyPolygonConfig {
  title: string;
  xLabel: string;
  yLabel: string;
  labels: string[];
  seriesA: { name: string; values: number[]; color?: string };
  seriesB: { name: string; values: number[]; color?: string };
  yMax?: number;
  yStep?: number;
}

export function buildDualFrequencyPolygonSvg(cfg: DualFrequencyPolygonConfig): string {
  const W = 520;
  const H = 305;
  const padL = 52;
  const padR = 24;
  const padT = 48;
  const padB = 58;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = cfg.yMax ?? Math.max(...cfg.seriesA.values, ...cfg.seriesB.values, 10);
  const step = cfg.yStep ?? Math.max(1, Math.ceil(maxVal / 6));
  const topVal = Math.ceil(maxVal / step) * step;

  const n = cfg.labels.length;
  const xAt = (i: number) => padL + (plotW * (i + 0.5)) / n;
  const yAt = (v: number) => padT + plotH - (v / topVal) * plotH;
  const colA = cfg.seriesA.color ?? "#2563eb";
  const colB = cfg.seriesB.color ?? "#dc2626";

  let grid = "";
  for (let v = 0; v <= topVal; v += step) {
    const y = yAt(v);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
    grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#475569">${v}</text>`;
  }

  const ptsA = cfg.seriesA.values.map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`).join(" ");
  const ptsB = cfg.seriesB.values.map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`).join(" ");
  let markers = "";
  let xTicks = "";
  cfg.labels.forEach((lbl, i) => {
    const x = xAt(i);
    const yA = yAt(cfg.seriesA.values[i]);
    const yB = yAt(cfg.seriesB.values[i]);
    markers += `<circle cx="${x.toFixed(1)}" cy="${yA.toFixed(1)}" r="3.6" fill="${colA}" stroke="#ffffff" stroke-width="1.1"/>`;
    markers += `<text x="${x.toFixed(1)}" y="${(yA - 7).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${colA}">${cfg.seriesA.values[i]}</text>`;
    markers += `<circle cx="${x.toFixed(1)}" cy="${yB.toFixed(1)}" r="3.6" fill="${colB}" stroke="#ffffff" stroke-width="1.1"/>`;
    const offsetB = Math.abs(yB - yA) < 16 ? (yB >= yA ? 14 : -10) : -7;
    markers += `<text x="${x.toFixed(1)}" y="${(yB + offsetB).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${colB}">${cfg.seriesB.values[i]}</text>`;
    xTicks += `<text x="${x.toFixed(1)}" y="${H - padB + 16}" text-anchor="middle" font-size="10" fill="#334155">${escXml(lbl)}</text>`;
  });

  const legend = `<line x1="130" y1="34" x2="154" y2="34" stroke="${colA}" stroke-width="2.6"/><circle cx="142" cy="34" r="3" fill="${colA}"/><text x="160" y="38" font-size="10" font-weight="600" fill="#1e293b">${escXml(cfg.seriesA.name)}</text><line x1="290" y1="34" x2="314" y2="34" stroke="${colB}" stroke-width="2.6" stroke-dasharray="5,3"/><circle cx="302" cy="34" r="3" fill="${colB}"/><text x="320" y="38" font-size="10" font-weight="600" fill="#1e293b">${escXml(cfg.seriesB.name)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escXml(cfg.title)}"><rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="#ffffff"/><text x="${W / 2}" y="19" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${escXml(cfg.title)}</text>${legend}${grid}<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.4"/><line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.4"/><polyline fill="none" stroke="${colA}" stroke-width="2.4" points="${ptsA}"/><polyline fill="none" stroke="${colB}" stroke-width="2.4" stroke-dasharray="6,4" points="${ptsB}"/>${markers}${xTicks}<text x="${padL + plotW / 2}" y="${H - 12}" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b">${escXml(cfg.xLabel)}</text><text x="15" y="${padT + plotH / 2}" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b" transform="rotate(-90 15 ${padT + plotH / 2})">${escXml(cfg.yLabel)}</text></svg>`;
}

export interface HistogramConfig {
  title: string;
  xLabel: string;
  yLabel: string;
  bars: { label: string; value: number }[];
  yMax?: number;
  yStep?: number;
  barColor?: string;
  hideValues?: boolean;
  ySuffix?: string;
}

export function buildHistogramSvg(cfg: HistogramConfig): string {
  const W = 520;
  const H = 290;
  const padL = 56;
  const padR = 20;
  const padT = 36;
  const padB = 62;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = cfg.yMax ?? Math.max(...cfg.bars.map((b) => b.value), 10);
  const step = cfg.yStep ?? Math.max(1, Math.ceil(maxVal / 6));
  const topVal = Math.ceil(maxVal / step) * step;
  const color = cfg.barColor ?? "#334155";
  const suffix = cfg.ySuffix ?? "";

  const n = cfg.bars.length;
  const barW = plotW / n;
  const yAt = (v: number) => padT + plotH - (v / topVal) * plotH;

  let grid = "";
  for (let v = 0; v <= topVal; v += step) {
    const y = yAt(v);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
    grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#475569">${v}${escXml(suffix)}</text>`;
  }

  let rects = "";
  cfg.bars.forEach((b, i) => {
    const x = padL + i * barW;
    const y = yAt(b.value);
    const bh = H - padB - y;
    rects += `<rect x="${(x + 0.8).toFixed(1)}" y="${y.toFixed(1)}" width="${(barW - 1.6).toFixed(1)}" height="${Math.max(0, bh).toFixed(1)}" fill="${color}" stroke="#ffffff" stroke-width="1.2"/>`;
    if (!cfg.hideValues) {
      rects += `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">${b.value}${escXml(suffix)}</text>`;
    }
    rects += `<text x="${(x + barW / 2).toFixed(1)}" y="${H - padB + 16}" text-anchor="middle" font-size="9.5" fill="#334155">${escXml(b.label)}</text>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escXml(cfg.title)}"><rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="#ffffff"/><text x="${W / 2}" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${escXml(cfg.title)}</text>${grid}${rects}<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.4"/><line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.4"/><text x="${padL + plotW / 2}" y="${H - 12}" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b">${escXml(cfg.xLabel)}</text><text x="16" y="${padT + plotH / 2}" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b" transform="rotate(-90 16 ${padT + plotH / 2})">${escXml(cfg.yLabel)}</text></svg>`;
}

export interface BarGraphConfig {
  title: string;
  xLabel: string;
  yLabel: string;
  bars: { label: string; value: number }[];
  yMax?: number;
  yStep?: number;
  barColor?: string;
}

export function buildBarGraphSvg(cfg: BarGraphConfig): string {
  const W = 520;
  const H = 290;
  const padL = 58;
  const padR = 20;
  const padT = 36;
  const padB = 62;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = cfg.yMax ?? Math.max(...cfg.bars.map((b) => b.value), 10);
  const step = cfg.yStep ?? Math.max(1, Math.ceil(maxVal / 6));
  const topVal = Math.ceil(maxVal / step) * step;
  const color = cfg.barColor ?? "#2563eb";

  const n = cfg.bars.length;
  const slotW = plotW / n;
  const barW = Math.min(54, slotW * 0.58);
  const yAt = (v: number) => padT + plotH - (v / topVal) * plotH;

  let grid = "";
  for (let v = 0; v <= topVal; v += step) {
    const y = yAt(v);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
    grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#475569">${v}</text>`;
  }

  let rects = "";
  cfg.bars.forEach((b, i) => {
    const cx = padL + (i + 0.5) * slotW;
    const x = cx - barW / 2;
    const y = yAt(b.value);
    const bh = H - padB - y;
    rects += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, bh).toFixed(1)}" rx="2" fill="${color}"/>`;
    rects += `<text x="${cx.toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">${b.value}</text>`;
    rects += `<text x="${cx.toFixed(1)}" y="${H - padB + 16}" text-anchor="middle" font-size="9.5" fill="#334155">${escXml(b.label)}</text>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escXml(cfg.title)}"><rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="#ffffff"/><text x="${W / 2}" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${escXml(cfg.title)}</text>${grid}${rects}<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.4"/><line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.4"/><text x="${padL + plotW / 2}" y="${H - 12}" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b">${escXml(cfg.xLabel)}</text><text x="16" y="${padT + plotH / 2}" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b" transform="rotate(-90 16 ${padT + plotH / 2})">${escXml(cfg.yLabel)}</text></svg>`;
}

export interface GroupedBarConfig {
  title: string;
  xLabel: string;
  yLabel: string;
  series: { name: string; color: string }[];
  groups: { label: string; values: number[] }[];
  yMin?: number;
  yMax?: number;
  yStep?: number;
  hideValues?: boolean;
}

export function buildGroupedBarSvg(cfg: GroupedBarConfig): string {
  const W = 520;
  const H = 305;
  const padL = 56;
  const padR = 20;
  const padT = 48;
  const padB = 58;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const allVals = cfg.groups.flatMap((g) => g.values);
  const minVal = cfg.yMin ?? 0;
  const maxVal = cfg.yMax ?? Math.max(...allVals, 10);
  const step = cfg.yStep ?? Math.max(1, Math.ceil((maxVal - minVal) / 6));
  const topVal = minVal + Math.ceil((maxVal - minVal) / step) * step;

  const yAt = (v: number) => padT + plotH - ((v - minVal) / (topVal - minVal)) * plotH;
  const gCount = cfg.groups.length;
  const sCount = cfg.series.length;
  const slotW = plotW / gCount;
  const groupW = slotW * 0.72;
  const barW = groupW / sCount;

  let grid = "";
  for (let v = minVal; v <= topVal; v += step) {
    const y = yAt(v);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
    grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#475569">${v}</text>`;
  }

  let legend = "";
  const legSpacing = sCount >= 3 ? 96 : 126;
  const legStart = Math.max(padL, W / 2 - (sCount * legSpacing) / 2);
  cfg.series.forEach((s, si) => {
    const lx = legStart + si * legSpacing;
    legend += `<rect x="${lx}" y="28" width="11" height="11" rx="2" fill="${s.color}" stroke="#334155" stroke-width="0.6"/>`;
    legend += `<text x="${lx + 15}" y="37" font-size="10" font-weight="600" fill="#1e293b">${escXml(s.name)}</text>`;
  });

  let bars = "";
  cfg.groups.forEach((g, gi) => {
    const gx = padL + gi * slotW + (slotW - groupW) / 2;
    g.values.forEach((val, si) => {
      const bx = gx + si * barW;
      const by = yAt(val);
      const bh = H - padB - by;
      const col = cfg.series[si]?.color ?? "#334155";
      bars += `<rect x="${(bx + 1.5).toFixed(1)}" y="${by.toFixed(1)}" width="${(barW - 3).toFixed(1)}" height="${Math.max(0, bh).toFixed(1)}" fill="${col}" stroke="#1e293b" stroke-width="0.7"/>`;
      if (!cfg.hideValues) {
        bars += `<text x="${(bx + barW / 2).toFixed(1)}" y="${(by - 5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f172a">${val}</text>`;
      }
    });
    bars += `<text x="${(gx + groupW / 2).toFixed(1)}" y="${H - padB + 16}" text-anchor="middle" font-size="10" font-weight="600" fill="#334155">${escXml(g.label)}</text>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escXml(cfg.title)}"><rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="#ffffff"/><text x="${W / 2}" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${escXml(cfg.title)}</text>${legend}${grid}${bars}<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.4"/><line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.4"/><text x="${padL + plotW / 2}" y="${H - 12}" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b">${escXml(cfg.xLabel)}</text><text x="16" y="${padT + plotH / 2}" text-anchor="middle" font-size="11" font-weight="600" fill="#1e293b" transform="rotate(-90 16 ${padT + plotH / 2})">${escXml(cfg.yLabel)}</text></svg>`;
}

export interface PieChartConfig {
  title: string;
  slices: { label: string; value: number; display?: string }[];
}

const PIE_PALETTE = [
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#64748b",
];

export function buildPieChartSvg(cfg: PieChartConfig): string {
  const W = 520;
  const H = 290;
  const cx = 175;
  const cy = 158;
  const r = 98;
  const total = cfg.slices.reduce((acc, s) => acc + s.value, 0) || 100;

  let startAngle = -Math.PI / 2;
  let paths = "";
  let legend = "";
  const legX = 305;
  const legStartY = Math.max(46, 155 - (cfg.slices.length * 24) / 2);

  cfg.slices.forEach((s, idx) => {
    const frac = s.value / total;
    const sweep = frac * Math.PI * 2;
    const endAngle = startAngle + sweep;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = sweep > Math.PI ? 1 : 0;
    const col = PIE_PALETTE[idx % PIE_PALETTE.length];

    paths += `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${col}" stroke="#ffffff" stroke-width="1.6"/>`;

    const mid = startAngle + sweep / 2;
    const tx = cx + r * 0.64 * Math.cos(mid);
    const ty = cy + r * 0.64 * Math.sin(mid);
    const disp = s.display ?? `${s.value}%`;
    if (frac >= 0.055) {
      paths += `<text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">${escXml(disp)}</text>`;
    }

    const ly = legStartY + idx * 24;
    legend += `<rect x="${legX}" y="${ly - 9}" width="12" height="12" rx="2" fill="${col}"/>`;
    legend += `<text x="${legX + 18}" y="${ly + 1}" font-size="11" font-weight="600" fill="#1e293b">${escXml(s.label)}: ${escXml(disp)}</text>`;

    startAngle = endAngle;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escXml(cfg.title)}"><rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="#ffffff"/><text x="${W / 2}" y="24" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0f172a">${escXml(cfg.title)}</text>${paths}${legend}</svg>`;
}

export interface DualBarPanelConfig {
  left: BarGraphConfig;
  right: BarGraphConfig;
}

export function buildDualBarPanelSvg(cfg: DualBarPanelConfig): string {
  const W = 620;
  const H = 275;
  const renderPanel = (panel: BarGraphConfig, offsetX: number, panelW: number): string => {
    const padL = offsetX + 46;
    const padR = offsetX + panelW - 12;
    const padT = 34;
    const padB = 46;
    const plotW = padR - padL;
    const plotH = H - padT - padB;
    const maxVal = panel.yMax ?? Math.max(...panel.bars.map((b) => b.value), 10);
    const step = panel.yStep ?? Math.max(1, Math.ceil(maxVal / 6));
    const topVal = Math.ceil(maxVal / step) * step;
    const color = panel.barColor ?? "#2563eb";

    const n = panel.bars.length;
    const slotW = plotW / n;
    const barW = Math.min(34, slotW * 0.56);
    const yAt = (v: number) => padT + plotH - (v / topVal) * plotH;

    let grid = "";
    for (let v = 0; v <= topVal; v += step) {
      const y = yAt(v);
      grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
      grid += `<text x="${padL - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="9" fill="#475569">${v}</text>`;
    }

    let rects = "";
    panel.bars.forEach((b, i) => {
      const cx = padL + (i + 0.5) * slotW;
      const x = cx - barW / 2;
      const y = yAt(b.value);
      const bh = H - padB - y;
      rects += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, bh).toFixed(1)}" rx="2" fill="${color}" stroke="#1e293b" stroke-width="0.6"/>`;
      rects += `<text x="${cx.toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f172a">${b.value}</text>`;
      rects += `<text x="${cx.toFixed(1)}" y="${H - padB + 14}" text-anchor="middle" font-size="9.5" fill="#334155">${escXml(b.label)}</text>`;
    });

    return `<text x="${offsetX + panelW / 2}" y="19" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">${escXml(panel.title)}</text>${grid}${rects}<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" stroke-width="1.2"/><line x1="${padL}" y1="${H - padB}" x2="${padR}" y2="${H - padB}" stroke="#334155" stroke-width="1.2"/><text x="${padL + plotW / 2}" y="${H - 10}" text-anchor="middle" font-size="10" font-weight="600" fill="#1e293b">${escXml(panel.xLabel)}</text><text x="${offsetX + 13}" y="${padT + plotH / 2}" text-anchor="middle" font-size="10" font-weight="600" fill="#1e293b" transform="rotate(-90 ${offsetX + 13} ${padT + plotH / 2})">${escXml(panel.yLabel)}</text>`;
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escXml(cfg.left.title)} and ${escXml(cfg.right.title)}"><rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="#ffffff"/>${renderPanel(cfg.left, 4, 298)}${renderPanel(cfg.right, 314, 302)}</svg>`;
}

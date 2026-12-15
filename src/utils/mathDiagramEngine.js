/**
 * src/utils/mathDiagramEngine.js
 *
 * Mathematical Answer-Card SVG Diagram Engine for SSC CGL Quantitative Aptitude.
 * Dynamically parses real dimensions, angles, coordinates, and linear equations
 * from each question and generates crisp, theme-aware, zero-dependency SVGs for:
 *  - All 3D Mensuration topics (Cuboid, Cube, Cylinder, Cone, Sphere, Hemisphere,
 *    Right Prism, Right Regular Pyramid, Frustum, Hollow & Composite Solids)
 *  - All Trigonometry – Heights & Distances scenarios (Single/Double Elevation,
 *    Opposite Sides, Two Towers, Flagstaff, Depression, Ladder/Wall, Eye Height)
 *  - Geometry & 2D Mensuration (Triangles, BPT/Similarity, Quadrilaterals,
 *    Regular Polygons, Circle & Chords, Tangents, Square, Rectangle, Trapezium, Circle)
 *  - Coordinate Geometry & Graph of Linear Equations (Live to-scale point/triangle
 *    plotter, live linear equation intersection plotter, circles & slope concepts)
 */

import { generate3DTransformationDiagram } from "./mathDiagram3DTransforms";

const C = {
  ink: "var(--diag-ink, #1e293b)",
  muted: "var(--diag-muted, #64748b)",
  grid: "var(--diag-grid, #e2e8f0)",
  accent: "var(--diag-accent, #4f46e5)",
  accentFill: "var(--diag-accent-fill, rgba(99, 102, 241, 0.14))",
  accentFill2: "var(--diag-accent-fill2, rgba(99, 102, 241, 0.24))",
  emerald: "var(--diag-emerald, #059669)",
  emeraldFill: "var(--diag-emerald-fill, rgba(16, 185, 129, 0.14))",
  amber: "var(--diag-amber, #d97706)",
  rose: "var(--diag-rose, #e11d48)",
};

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stripLatex(raw) {
  return String(raw || "")
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\circ/g, "°")
    .replace(/\\times/g, "×")
    .replace(/\\sqrt\{([^}]+)\}/g, "√$1")
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "$1/$2")
    .replace(/\\pi/g, "π")
    .replace(/\\angle/g, "∠")
    .replace(/\$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function fmtNum(v) {
  if (!Number.isFinite(v)) return "";
  const r = Math.round(v * 100) / 100;
  return String(r);
}

/**
 * Extracts numeric measurements from a cleaned question string.
 */
function extractMeasurements(cleanText) {
  const s = cleanText;

  // Dimensions pattern: 150 cm × 60 cm × 30 cm  OR  80 × 64 × 48
  const dim3 = s.match(
    /(\d+(?:\.\d+)?)\s*(?:cm|m|mm|units?)?\s*[×x]\s*(\d+(?:\.\d+)?)\s*(?:cm|m|mm|units?)?\s*[×x]\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i
  );
  const dim2 = !dim3
    ? s.match(/(\d+(?:\.\d+)?)\s*(?:cm|m|mm|units?)?\s*[×x]\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i)
    : null;

  const pickVal = (regex) => {
    const m = s.match(regex);
    if (!m) return null;
    const val = m[1];
    const unit = m[2] ? ` ${m[2]}` : "";
    return `${val}${unit}`.trim();
  };

  const radius =
    pickVal(/(?:base\s+)?radius\s*(?:of\s+[^0-9]{0,20})?(?:is|=|of)?\s*(\d+(?:\.\d+)?(?:√\d+)?)\s*(cm|m|mm)?/i) ||
    pickVal(/r\s*=\s*(\d+(?:\.\d+)?(?:√\d+)?)\s*(cm|m|mm)?/i);

  const diameter = pickVal(/diameter\s*(?:of\s+[^0-9]{0,20})?(?:is|=|of)?\s*(\d+(?:\.\d+)?(?:√\d+)?)\s*(cm|m|mm)?/i);

  const outerR = pickVal(/(?:outer|external|larger|bigger)\s+radius\s*(?:is|=|of)?\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i);
  const innerR = pickVal(/(?:inner|internal|smaller|top)\s+radius\s*(?:is|=|of)?\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i);

  const height =
    pickVal(/(?:vertical\s+|perpendicular\s+)?height\s*(?:of\s+[^0-9]{0,20})?(?:is|=|of)?\s*(\d+(?:\.\d+)?(?:√\d+)?)\s*(cm|m|mm)?/i) ||
    pickVal(/\b(\d+(?:\.\d+)?)\s*(m|cm)\s+(?:high|tall)\b/i) ||
    pickVal(/\bh\s*=\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i);

  const slant = pickVal(/slant\s+height\s*(?:is|=|of)?\s*(\d+(?:\.\d+)?(?:√\d+)?)\s*(cm|m|mm)?/i);

  const length =
    (dim3 && `${dim3[1]}${dim3[4] ? ` ${dim3[4]}` : ""}`) ||
    (dim2 && `${dim2[1]}${dim2[3] ? ` ${dim2[3]}` : ""}`) ||
    pickVal(/\blength\s*(?:is|=|of)?\s*(\d+(?:\.\d+)?(?:√\d+)?)\s*(cm|m|mm)?/i);

  const breadth =
    (dim3 && `${dim3[2]}${dim3[4] ? ` ${dim3[4]}` : ""}`) ||
    (dim2 && `${dim2[2]}${dim2[3] ? ` ${dim2[3]}` : ""}`) ||
    pickVal(/\b(?:breadth|width)\s*(?:is|=|of)?\s*(\d+(?:\.\d+)?(?:√\d+)?)\s*(cm|m|mm)?/i);

  const heightDim = (dim3 && `${dim3[3]}${dim3[4] ? ` ${dim3[4]}` : ""}`) || height;

  const side =
    pickVal(/(?:side|edge|base\s+edge)\s*(?:length\s*)?(?:is|=|of)?\s*(\d+(?:\.\d+)?(?:√\d+)?)\s*(cm|m|mm)?/i);

  const chord = pickVal(/chord\s*(?:of\s+length\s*|length\s*)?(?:is|=|of)?\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i);

  const distance =
    pickVal(/(?:distance|away|apart|walks?|walking|moving|moved|shadow)\s*(?:of\s+|is\s+|by\s+)?(\d+(?:\.\d+)?)\s*(m|meters?|metres?|cm|km)?/i);

  const observerH =
    pickVal(/(?:observer|man|boy|person|girl)\s*(?:is\s+)?(\d+(?:\.\d+)?)\s*(m|cm)\s*tall/i) ||
    pickVal(/(\d+(?:\.\d+)?)\s*(m|cm)\s*tall\s+(?:observer|man|boy|person|girl)/i);

  // Angles in degrees
  const angleMatches = [...s.matchAll(/(\d+(?:\.\d+)?)\s*(?:°|degrees?\b)/gi)]
    .map((m) => Number(m[1]))
    .filter((a) => a > 0 && a < 180);
  const angles = [...new Set(angleMatches)];

  // Radii pair for frustum / hollow / two circles: "radii 8 cm and 5 cm"
  const radiiPair = s.match(
    /radii\s*(?:of\s+|are\s+)?(\d+(?:\.\d+)?)\s*(?:cm|m)?\s*(?:and|,)\s*(\d+(?:\.\d+)?)\s*(cm|m)?/i
  );

  // Parallel sides pair for trapezium: "parallel sides ... 12 cm and 18 cm"
  const parallelPair = s.match(
    /parallel\s+sides[^0-9]{0,25}(\d+(?:\.\d+)?)\s*(?:cm|m)?\s*(?:and|,)\s*(\d+(?:\.\d+)?)\s*(cm|m)?/i
  );

  // Diagonals pair for rhombus
  const diagPair = s.match(
    /diagonals[^0-9]{0,25}(\d+(?:\.\d+)?)\s*(?:cm|m)?\s*(?:and|,)\s*(\d+(?:\.\d+)?)\s*(cm|m)?/i
  );

  return {
    radius: radius || (diameter ? `d=${diameter}` : null),
    outerR: outerR || (radiiPair ? `${Math.max(+radiiPair[1], +radiiPair[2])}${radiiPair[3] ? ` ${radiiPair[3]}` : ""}` : null),
    innerR: innerR || (radiiPair ? `${Math.min(+radiiPair[1], +radiiPair[2])}${radiiPair[3] ? ` ${radiiPair[3]}` : ""}` : null),
    height: heightDim,
    slant,
    length,
    breadth,
    side,
    chord,
    distance,
    observerH,
    angles,
    parallelPair: parallelPair
      ? [
          `${parallelPair[1]}${parallelPair[3] ? ` ${parallelPair[3]}` : ""}`,
          `${parallelPair[2]}${parallelPair[3] ? ` ${parallelPair[3]}` : ""}`,
        ]
      : null,
    diagPair: diagPair
      ? [
          `${diagPair[1]}${diagPair[3] ? ` ${diagPair[3]}` : ""}`,
          `${diagPair[2]}${diagPair[3] ? ` ${diagPair[3]}` : ""}`,
        ]
      : null,
  };
}

function wrapSvg(inner, width = 320, height = 205) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="auto" preserveAspectRatio="xMidYMid meet" style="display:block;overflow:visible;font-family:system-ui,-apple-system,sans-serif;">${inner}</svg>`;
}

/* ============================================================================
 * 1. 3D MENSURATION SVG BUILDERS
 * ========================================================================== */

function svgCuboid(m) {
  const l = m.length ? `l = ${m.length}` : "l";
  const b = m.breadth ? `b = ${m.breadth}` : "b";
  const h = m.height ? `h = ${m.height}` : "h";
  return wrapSvg(`
    <!-- Hidden back edges -->
    <path d="M 72 152 L 118 118 M 118 118 L 246 118 M 118 118 L 118 46" stroke="${C.muted}" stroke-opacity="0.45" stroke-width="1.3" stroke-dasharray="4 3" fill="none"/>
    <!-- Front, top, right faces -->
    <rect x="72" y="80" width="128" height="72" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.8"/>
    <polygon points="72,80 118,46 246,46 200,80" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.8"/>
    <polygon points="200,80 246,46 246,118 200,152" fill="${C.emeraldFill}" stroke="${C.ink}" stroke-width="1.8"/>
    <!-- Space diagonal -->
    <line x1="72" y1="152" x2="246" y2="46" stroke="${C.rose}" stroke-width="1.4" stroke-dasharray="4 3"/>
    <text x="158" y="96" text-anchor="middle" fill="${C.rose}" font-size="10.5" font-weight="700">d = √(l²+b²+h²)</text>
    <!-- Labels -->
    <text x="136" y="170" text-anchor="middle" fill="${C.ink}" font-size="12" font-weight="700">${esc(l)}</text>
    <text x="62" y="120" text-anchor="end" fill="${C.accent}" font-size="12" font-weight="700">${esc(h)}</text>
    <text x="234" y="148" text-anchor="start" fill="${C.emerald}" font-size="12" font-weight="700">${esc(b)}</text>
  `);
}

function svgCube(m) {
  const a = m.side ? `a = ${m.side}` : "edge a";
  return wrapSvg(`
    <path d="M 96 154 L 138 122 M 138 122 L 228 122 M 138 122 L 138 36" stroke="${C.muted}" stroke-opacity="0.45" stroke-width="1.3" stroke-dasharray="4 3" fill="none"/>
    <rect x="96" y="68" width="90" height="86" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.8"/>
    <polygon points="96,68 138,36 228,36 186,68" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.8"/>
    <polygon points="186,68 228,36 228,122 186,154" fill="${C.emeraldFill}" stroke="${C.ink}" stroke-width="1.8"/>
    <line x1="96" y1="154" x2="228" y2="36" stroke="${C.rose}" stroke-width="1.4" stroke-dasharray="4 3"/>
    <text x="166" y="92" text-anchor="middle" fill="${C.rose}" font-size="10.5" font-weight="700">a√3</text>
    <text x="141" y="173" text-anchor="middle" fill="${C.ink}" font-size="12" font-weight="700">${esc(a)}</text>
    <text x="238" y="84" text-anchor="start" fill="${C.accent}" font-size="12" font-weight="700">${esc(a)}</text>
    <text x="160" y="194" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Vol = a³  •  TSA = 6a²</text>
  `);
}

function svgCubeInscribedSphere(m) {
  const a = m.side ? `a = ${m.side}` : "edge a";
  const r = m.radius ? `r = ${m.radius}` : "r = a/2";
  return wrapSvg(`
    <path d="M 92 152 L 134 120 M 134 120 L 224 120 M 134 120 L 134 36" stroke="${C.muted}" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="4 3" fill="none"/>
    <circle cx="160" cy="96" r="44" fill="${C.accentFill2}" stroke="${C.accent}" stroke-width="1.9"/>
    <ellipse cx="160" cy="96" rx="44" ry="13" fill="none" stroke="${C.accent}" stroke-width="1.2" stroke-dasharray="3 3"/>
    <rect x="92" y="68" width="90" height="84" fill="none" stroke="${C.ink}" stroke-width="1.7"/>
    <polygon points="92,68 134,36 224,36 182,68" fill="none" stroke="${C.ink}" stroke-width="1.7"/>
    <polygon points="182,68 224,36 224,120 182,152" fill="none" stroke="${C.ink}" stroke-width="1.7"/>
    <circle cx="160" cy="96" r="2.8" fill="${C.accent}"/>
    <line x1="160" y1="96" x2="204" y2="96" stroke="${C.rose}" stroke-width="1.8"/>
    <text x="182" y="90" text-anchor="middle" fill="${C.rose}" font-size="11" font-weight="700">${esc(r)}</text>
    <text x="234" y="82" text-anchor="start" fill="${C.ink}" font-size="11.5" font-weight="700">${esc(a)}</text>
    <text x="160" y="182" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Inscribed Sphere: d = a ⇒ r = a/2</text>
  `);
}

function svgCylinder(m) {
  const r = m.radius ? `r = ${m.radius}` : "r";
  const h = m.height ? `h = ${m.height}` : "h";
  return wrapSvg(`
    <!-- Cylinder body -->
    <path d="M 96 48 L 96 148 A 64 18 0 0 0 224 148 L 224 48 Z" fill="${C.accentFill}" stroke="none"/>
    <ellipse cx="160" cy="48" rx="64" ry="18" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.8"/>
    <line x1="96" y1="48" x2="96" y2="148" stroke="${C.ink}" stroke-width="1.8"/>
    <line x1="224" y1="48" x2="224" y2="148" stroke="${C.ink}" stroke-width="1.8"/>
    <path d="M 96 148 A 64 18 0 0 1 224 148" stroke="${C.muted}" stroke-opacity="0.55" stroke-width="1.3" stroke-dasharray="4 3" fill="none"/>
    <path d="M 96 148 A 64 18 0 0 0 224 148" stroke="${C.ink}" stroke-width="1.8" fill="none"/>
    <!-- Axis -->
    <line x1="160" y1="48" x2="160" y2="148" stroke="${C.muted}" stroke-opacity="0.5" stroke-width="1.1" stroke-dasharray="3 3"/>
    <!-- Radius -->
    <circle cx="160" cy="48" r="2.8" fill="${C.accent}"/>
    <line x1="160" y1="48" x2="224" y2="48" stroke="${C.accent}" stroke-width="1.8"/>
    <text x="192" y="42" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(r)}</text>
    <!-- Height bracket -->
    <line x1="242" y1="48" x2="242" y2="148" stroke="${C.emerald}" stroke-width="1.5"/>
    <line x1="236" y1="48" x2="248" y2="48" stroke="${C.emerald}" stroke-width="1.5"/>
    <line x1="236" y1="148" x2="248" y2="148" stroke="${C.emerald}" stroke-width="1.5"/>
    <text x="254" y="102" text-anchor="start" fill="${C.emerald}" font-size="12" font-weight="700">${esc(h)}</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Vol = πr²h  •  CSA = 2πrh  •  TSA = 2πr(h+r)</text>
  `);
}

function svgHollowCylinder(m) {
  const R = m.outerR ? `R = ${m.outerR}` : "R";
  const r = m.innerR ? `r = ${m.innerR}` : "r";
  const h = m.height ? `h = ${m.height}` : "h";
  return wrapSvg(`
    <ellipse cx="160" cy="48" rx="66" ry="19" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.8"/>
    <ellipse cx="160" cy="48" rx="36" ry="10" fill="var(--diag-bg, #ffffff)" stroke="${C.accent}" stroke-width="1.6"/>
    <line x1="94" y1="48" x2="94" y2="148" stroke="${C.ink}" stroke-width="1.8"/>
    <line x1="226" y1="48" x2="226" y2="148" stroke="${C.ink}" stroke-width="1.8"/>
    <line x1="124" y1="48" x2="124" y2="148" stroke="${C.accent}" stroke-width="1.2" stroke-dasharray="4 3"/>
    <line x1="196" y1="48" x2="196" y2="148" stroke="${C.accent}" stroke-width="1.2" stroke-dasharray="4 3"/>
    <path d="M 94 148 A 66 19 0 0 1 226 148" stroke="${C.muted}" stroke-opacity="0.5" stroke-width="1.2" stroke-dasharray="4 3" fill="none"/>
    <path d="M 94 148 A 66 19 0 0 0 226 148" stroke="${C.ink}" stroke-width="1.8" fill="none"/>
    <ellipse cx="160" cy="148" rx="36" ry="10" fill="none" stroke="${C.accent}" stroke-width="1.2" stroke-dasharray="3 3"/>
    <circle cx="160" cy="48" r="2.5" fill="${C.ink}"/>
    <line x1="160" y1="48" x2="196" y2="48" stroke="${C.accent}" stroke-width="1.6"/>
    <text x="178" y="42" text-anchor="middle" fill="${C.accent}" font-size="10.5" font-weight="700">${esc(r)}</text>
    <line x1="160" y1="48" x2="94" y2="48" stroke="${C.rose}" stroke-width="1.6"/>
    <text x="125" y="42" text-anchor="middle" fill="${C.rose}" font-size="10.5" font-weight="700">${esc(R)}</text>
    <line x1="242" y1="48" x2="242" y2="148" stroke="${C.emerald}" stroke-width="1.5"/>
    <text x="252" y="102" text-anchor="start" fill="${C.emerald}" font-size="12" font-weight="700">${esc(h)}</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Hollow Cylinder: Vol = π(R² − r²)h</text>
  `);
}

function svgCone(m) {
  const r = m.radius ? `r = ${m.radius}` : "r";
  const h = m.height ? `h = ${m.height}` : "h";
  const l = m.slant ? `l = ${m.slant}` : "l = √(r²+h²)";
  return wrapSvg(`
    <polygon points="160,26 90,148 230,148" fill="${C.accentFill}" stroke="none"/>
    <line x1="160" y1="26" x2="90" y2="148" stroke="${C.ink}" stroke-width="1.9"/>
    <line x1="160" y1="26" x2="230" y2="148" stroke="${C.ink}" stroke-width="1.9"/>
    <path d="M 90 148 A 70 19 0 0 1 230 148" stroke="${C.muted}" stroke-opacity="0.55" stroke-width="1.3" stroke-dasharray="4 3" fill="none"/>
    <path d="M 90 148 A 70 19 0 0 0 230 148" stroke="${C.ink}" stroke-width="1.9" fill="${C.accentFill2}"/>
    <!-- Altitude h -->
    <line x1="160" y1="26" x2="160" y2="148" stroke="${C.emerald}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <polyline points="160,138 170,138 170,148" fill="none" stroke="${C.emerald}" stroke-width="1.3"/>
    <text x="150" y="96" text-anchor="end" fill="${C.emerald}" font-size="12" font-weight="700">${esc(h)}</text>
    <!-- Radius r -->
    <circle cx="160" cy="148" r="2.8" fill="${C.accent}"/>
    <line x1="160" y1="148" x2="230" y2="148" stroke="${C.accent}" stroke-width="1.9"/>
    <text x="195" y="164" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(r)}</text>
    <!-- Slant height l -->
    <text x="206" y="84" text-anchor="start" fill="${C.rose}" font-size="11.5" font-weight="700">${esc(l)}</text>
    <text x="160" y="192" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Vol = ⅓πr²h  •  CSA = πrl  •  l² = r² + h²</text>
  `);
}

function svgFrustumCone(m) {
  const R = m.outerR ? `R = ${m.outerR}` : "R";
  const r = m.innerR ? `r = ${m.innerR}` : "r";
  const h = m.height ? `h = ${m.height}` : "h";
  return wrapSvg(`
    <polygon points="122,46 198,46 232,148 88,148" fill="${C.accentFill}" stroke="none"/>
    <ellipse cx="160" cy="46" rx="38" ry="12" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.8"/>
    <line x1="122" y1="46" x2="88" y2="148" stroke="${C.ink}" stroke-width="1.9"/>
    <line x1="198" y1="46" x2="232" y2="148" stroke="${C.ink}" stroke-width="1.9"/>
    <path d="M 88 148 A 72 20 0 0 1 232 148" stroke="${C.muted}" stroke-opacity="0.55" stroke-width="1.3" stroke-dasharray="4 3" fill="none"/>
    <path d="M 88 148 A 72 20 0 0 0 232 148" stroke="${C.ink}" stroke-width="1.9" fill="none"/>
    <!-- Height -->
    <line x1="160" y1="46" x2="160" y2="148" stroke="${C.emerald}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <text x="152" y="102" text-anchor="end" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(h)}</text>
    <!-- Radii -->
    <line x1="160" y1="46" x2="198" y2="46" stroke="${C.accent}" stroke-width="1.7"/>
    <text x="179" y="40" text-anchor="middle" fill="${C.accent}" font-size="11" font-weight="700">${esc(r)}</text>
    <line x1="160" y1="148" x2="232" y2="148" stroke="${C.rose}" stroke-width="1.7"/>
    <text x="196" y="164" text-anchor="middle" fill="${C.rose}" font-size="11" font-weight="700">${esc(R)}</text>
    <text x="224" y="96" text-anchor="start" fill="${C.amber}" font-size="11" font-weight="700">l</text>
    <text x="160" y="192" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Vol = ⅓πh(R²+r²+Rr)  •  l = √(h²+(R−r)²)</text>
  `);
}

function svgSphere(m) {
  const r = m.radius ? `r = ${m.radius}` : "r";
  return wrapSvg(`
    <circle cx="160" cy="96" r="64" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <path d="M 96 96 A 64 20 0 0 1 224 96" stroke="${C.muted}" stroke-opacity="0.55" stroke-width="1.3" stroke-dasharray="4 3" fill="none"/>
    <path d="M 96 96 A 64 20 0 0 0 224 96" stroke="${C.accent}" stroke-width="1.4" fill="none"/>
    <circle cx="160" cy="96" r="3.2" fill="${C.ink}"/>
    <line x1="160" y1="96" x2="224" y2="96" stroke="${C.rose}" stroke-width="2"/>
    <text x="192" y="88" text-anchor="middle" fill="${C.rose}" font-size="12" font-weight="700">${esc(r)}</text>
    <text x="150" y="92" text-anchor="end" fill="${C.ink}" font-size="11" font-weight="700">O</text>
    <text x="160" y="186" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Vol = ⁴⁄₃πr³  •  Surface Area = 4πr²</text>
  `);
}

function svgHollowSphere(m) {
  const R = m.outerR ? `R = ${m.outerR}` : "R";
  const r = m.innerR ? `r = ${m.innerR}` : "r";
  return wrapSvg(`
    <circle cx="160" cy="96" r="64" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <circle cx="160" cy="96" r="38" fill="var(--diag-bg, #ffffff)" stroke="${C.accent}" stroke-width="1.7" stroke-dasharray="4 3"/>
    <circle cx="160" cy="96" r="3" fill="${C.ink}"/>
    <line x1="160" y1="96" x2="198" y2="96" stroke="${C.accent}" stroke-width="1.8"/>
    <text x="179" y="89" text-anchor="middle" fill="${C.accent}" font-size="11" font-weight="700">${esc(r)}</text>
    <line x1="160" y1="96" x2="115" y2="51" stroke="${C.rose}" stroke-width="1.8"/>
    <text x="128" y="68" text-anchor="end" fill="${C.rose}" font-size="11" font-weight="700">${esc(R)}</text>
    <text x="160" y="186" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Spherical Shell: Vol = ⁴⁄₃π(R³ − r³)</text>
  `);
}

function svgHemisphere(m) {
  const r = m.radius ? `r = ${m.radius}` : "r";
  return wrapSvg(`
    <path d="M 88 76 A 72 72 0 0 0 232 76 Z" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <ellipse cx="160" cy="76" rx="72" ry="20" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.9"/>
    <circle cx="160" cy="76" r="3" fill="${C.ink}"/>
    <line x1="160" y1="76" x2="232" y2="76" stroke="${C.accent}" stroke-width="1.9"/>
    <text x="196" y="69" text-anchor="middle" fill="${C.accent}" font-size="12" font-weight="700">${esc(r)}</text>
    <line x1="160" y1="76" x2="160" y2="148" stroke="${C.emerald}" stroke-width="1.5" stroke-dasharray="4 3"/>
    <text x="170" y="118" text-anchor="start" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(r)}</text>
    <text x="160" y="184" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Vol = ⅔πr³  •  CSA = 2πr²  •  TSA = 3πr²</text>
  `);
}

function svgConeOnHemisphere(m) {
  const r = m.radius ? `r = ${m.radius}` : "r";
  const h = m.height ? `h = ${m.height}` : "h";
  return wrapSvg(`
    <!-- Lower hemisphere -->
    <path d="M 104 110 A 56 56 0 0 0 216 110" fill="${C.emeraldFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <!-- Upper cone -->
    <polygon points="160,24 104,110 216,110" fill="${C.accentFill}" stroke="none"/>
    <line x1="160" y1="24" x2="104" y2="110" stroke="${C.ink}" stroke-width="1.9"/>
    <line x1="160" y1="24" x2="216" y2="110" stroke="${C.ink}" stroke-width="1.9"/>
    <ellipse cx="160" cy="110" rx="56" ry="14" fill="none" stroke="${C.muted}" stroke-width="1.3" stroke-dasharray="4 3"/>
    <!-- Cone height -->
    <line x1="160" y1="24" x2="160" y2="110" stroke="${C.emerald}" stroke-width="1.5" stroke-dasharray="3 3"/>
    <text x="152" y="72" text-anchor="end" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(h)}</text>
    <!-- Radius -->
    <line x1="160" y1="110" x2="216" y2="110" stroke="${C.accent}" stroke-width="1.8"/>
    <text x="188" y="104" text-anchor="middle" fill="${C.accent}" font-size="11" font-weight="700">${esc(r)}</text>
    <!-- Hemisphere vertical radius -->
    <line x1="160" y1="110" x2="160" y2="166" stroke="${C.rose}" stroke-width="1.4" stroke-dasharray="3 3"/>
    <text x="168" y="144" text-anchor="start" fill="${C.rose}" font-size="11" font-weight="700">r</text>
    <text x="160" y="192" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">TSA = πrl + 2πr²  •  Vol = ⅓πr²h + ⅔πr³</text>
  `);
}

function svgCylinderWithCone(m) {
  const r = m.radius ? `r = ${m.radius}` : "r";
  const h = m.height ? `h = ${m.height}` : "h";
  return wrapSvg(`
    <polygon points="160,18 104,74 216,74" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.8"/>
    <rect x="104" y="74" width="112" height="78" fill="${C.accentFill}" stroke="none"/>
    <line x1="104" y1="74" x2="104" y2="152" stroke="${C.ink}" stroke-width="1.8"/>
    <line x1="216" y1="74" x2="216" y2="152" stroke="${C.ink}" stroke-width="1.8"/>
    <ellipse cx="160" cy="74" rx="56" ry="13" fill="none" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="4 3"/>
    <path d="M 104 152 A 56 14 0 0 1 216 152" stroke="${C.muted}" stroke-opacity="0.5" stroke-width="1.2" stroke-dasharray="4 3" fill="none"/>
    <path d="M 104 152 A 56 14 0 0 0 216 152" stroke="${C.ink}" stroke-width="1.8" fill="none"/>
    <line x1="160" y1="18" x2="160" y2="152" stroke="${C.emerald}" stroke-width="1.3" stroke-dasharray="3 3"/>
    <line x1="160" y1="152" x2="216" y2="152" stroke="${C.accent}" stroke-width="1.8"/>
    <text x="188" y="146" text-anchor="middle" fill="${C.accent}" font-size="11" font-weight="700">${esc(r)}</text>
    <text x="230" y="118" text-anchor="start" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(h)}</text>
    <text x="198" y="46" text-anchor="start" fill="${C.rose}" font-size="11" font-weight="700">l</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Composite Solid: Cylinder + Cone</text>
  `);
}

function svgCylinderWithHemisphere(m) {
  const r = m.radius ? `r = ${m.radius}` : "r";
  const h = m.height ? `h = ${m.height}` : "h";
  return wrapSvg(`
    <path d="M 110 68 A 50 42 0 0 1 210 68" fill="${C.emeraldFill}" stroke="${C.ink}" stroke-width="1.8"/>
    <rect x="110" y="68" width="100" height="72" fill="${C.accentFill}" stroke="none"/>
    <line x1="110" y1="68" x2="110" y2="140" stroke="${C.ink}" stroke-width="1.8"/>
    <line x1="210" y1="68" x2="210" y2="140" stroke="${C.ink}" stroke-width="1.8"/>
    <ellipse cx="160" cy="68" rx="50" ry="12" fill="none" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="3 3"/>
    <path d="M 110 140 A 50 38 0 0 0 210 140" fill="${C.emeraldFill}" stroke="${C.ink}" stroke-width="1.8"/>
    <ellipse cx="160" cy="140" rx="50" ry="12" fill="none" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="3 3"/>
    <line x1="160" y1="68" x2="210" y2="68" stroke="${C.accent}" stroke-width="1.7"/>
    <text x="185" y="62" text-anchor="middle" fill="${C.accent}" font-size="11" font-weight="700">${esc(r)}</text>
    <text x="224" y="108" text-anchor="start" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(h)}</text>
    <text x="160" y="194" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Cylinder + Hemispherical Dome(s)</text>
  `);
}

function svgRightPrism(m, cleanText) {
  const h = m.height ? `h = ${m.height}` : "height h";
  const a = m.side ? `a = ${m.side}` : "base edge a";
  if (/hexag/i.test(cleanText)) {
    return wrapSvg(`
      <polygon points="122,36 198,36 226,54 198,72 122,72 94,54" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.8"/>
      <path d="M 122 128 L 198 128 M 122 128 L 94 146 M 198 128 L 226 146 M 122 36 L 122 128 M 198 36 L 198 128" stroke="${C.muted}" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="4 3" fill="none"/>
      <polygon points="94,54 122,72 122,164 94,146" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.7"/>
      <polygon points="122,72 198,72 198,164 122,164" fill="${C.emeraldFill}" stroke="${C.ink}" stroke-width="1.7"/>
      <polygon points="198,72 226,54 226,146 198,164" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.7"/>
      <text x="240" y="110" text-anchor="start" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(h)}</text>
      <text x="160" y="180" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(a)}</text>
      <text x="160" y="198" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Hexagonal Prism: Vol = Base Area × h</text>
    `);
  }
  return wrapSvg(`
    <!-- Triangular Right Prism -->
    <path d="M 150 32 L 150 124 M 84 152 L 150 124 L 228 152" stroke="${C.muted}" stroke-opacity="0.5" stroke-width="1.3" stroke-dasharray="4 3" fill="none"/>
    <polygon points="84,60 228,60 228,152 84,152" fill="${C.accentFill}" stroke="none"/>
    <polygon points="84,60 150,32 228,60" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.9"/>
    <line x1="84" y1="60" x2="84" y2="152" stroke="${C.ink}" stroke-width="1.9"/>
    <line x1="228" y1="60" x2="228" y2="152" stroke="${C.ink}" stroke-width="1.9"/>
    <line x1="84" y1="152" x2="228" y2="152" stroke="${C.ink}" stroke-width="1.9"/>
    <!-- Height bracket -->
    <line x1="244" y1="60" x2="244" y2="152" stroke="${C.emerald}" stroke-width="1.5"/>
    <line x1="238" y1="60" x2="250" y2="60" stroke="${C.emerald}" stroke-width="1.5"/>
    <line x1="238" y1="152" x2="250" y2="152" stroke="${C.emerald}" stroke-width="1.5"/>
    <text x="254" y="110" text-anchor="start" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(h)}</text>
    <text x="156" y="170" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(a)}</text>
    <text x="160" y="193" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Vol = Base Area × h  •  LSA = Perimeter × h</text>
  `);
}

function svgPyramid(m, cleanText) {
  const h = m.height ? `h = ${m.height}` : "h";
  const a = m.side ? `a = ${m.side}` : "base a";
  const l = m.slant ? `l = ${m.slant}` : "l";
  if (/triangul|tetrahedron/i.test(cleanText)) {
    return wrapSvg(`
      <line x1="90" y1="150" x2="228" y2="122" stroke="${C.muted}" stroke-opacity="0.5" stroke-width="1.3" stroke-dasharray="4 3"/>
      <polygon points="160,26 90,150 182,162" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.8"/>
      <polygon points="160,26 182,162 228,122" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.8"/>
      <line x1="160" y1="26" x2="160" y2="136" stroke="${C.emerald}" stroke-width="1.5" stroke-dasharray="4 3"/>
      <text x="152" y="92" text-anchor="end" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(h)}</text>
      <text x="132" y="175" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(a)}</text>
      <text x="160" y="195" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Vol = ⅓ × Base Area × h</text>
    `);
  }
  return wrapSvg(`
    <!-- Square Right Regular Pyramid -->
    <line x1="86" y1="152" x2="134" y2="118" stroke="${C.muted}" stroke-opacity="0.5" stroke-width="1.3" stroke-dasharray="4 3"/>
    <line x1="134" y1="118" x2="234" y2="118" stroke="${C.muted}" stroke-opacity="0.5" stroke-width="1.3" stroke-dasharray="4 3"/>
    <line x1="160" y1="26" x2="134" y2="118" stroke="${C.muted}" stroke-opacity="0.5" stroke-width="1.3" stroke-dasharray="4 3"/>
    <polygon points="160,26 86,152 186,152" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.8"/>
    <polygon points="160,26 186,152 234,118" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.8"/>
    <!-- Vertical altitude h -->
    <line x1="160" y1="26" x2="160" y2="135" stroke="${C.emerald}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <polyline points="160,126 169,126 169,135" fill="none" stroke="${C.emerald}" stroke-width="1.2"/>
    <text x="152" y="92" text-anchor="end" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(h)}</text>
    <!-- Slant height l on right face -->
    <line x1="160" y1="26" x2="210" y2="135" stroke="${C.rose}" stroke-width="1.6"/>
    <line x1="160" y1="135" x2="210" y2="135" stroke="${C.accent}" stroke-width="1.4" stroke-dasharray="3 2"/>
    <text x="196" y="84" text-anchor="start" fill="${C.rose}" font-size="11.5" font-weight="700">${esc(l)}</text>
    <text x="136" y="170" text-anchor="middle" fill="${C.ink}" font-size="11.5" font-weight="700">${esc(a)}</text>
    <text x="160" y="193" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Vol = ⅓(Base Area)h  •  LSA = ½(Perimeter)l</text>
  `);
}

/* ============================================================================
 * 2. TRIGONOMETRY – HEIGHTS & DISTANCES SVG BUILDERS
 * ========================================================================== */

function svgHdSingleElevation(m, cleanText) {
  const ang = m.angles[0] ? `${m.angles[0]}°` : "θ";
  const h = m.height ? `h = ${m.height}` : "h";
  const d = m.distance ? `d = ${m.distance}` : /shadow/i.test(cleanText) ? "Shadow (d)" : "Distance (d)";
  const isKite = /kite|string|wire/i.test(cleanText);
  return wrapSvg(`
    <!-- Ground -->
    <line x1="36" y1="158" x2="284" y2="158" stroke="${C.muted}" stroke-width="1.8"/>
    <!-- Vertical Tower / Kite height -->
    <line x1="244" y1="158" x2="244" y2="34" stroke="${C.ink}" stroke-width="${isKite ? "1.6" : "2.8"}" ${isKite ? 'stroke-dasharray="4 3"' : ""}/>
    <!-- Sightline / String -->
    <line x1="68" y1="158" x2="244" y2="34" stroke="${C.accent}" stroke-width="2.1"/>
    <!-- Right angle -->
    <polyline points="231,158 231,145 244,145" fill="none" stroke="${C.ink}" stroke-width="1.4"/>
    <!-- Angle arc -->
    <path d="M 106 158 A 38 38 0 0 0 99 136" fill="none" stroke="${C.amber}" stroke-width="2"/>
    <text x="114" y="148" fill="${C.amber}" font-size="12" font-weight="800">${esc(ang)}</text>
    <!-- Vertices -->
    <circle cx="68" cy="158" r="3" fill="${C.accent}"/>
    <circle cx="244" cy="34" r="3" fill="${C.ink}"/>
    <text x="58" y="172" text-anchor="middle" fill="${C.muted}" font-size="11" font-weight="700">A</text>
    <text x="248" y="172" text-anchor="start" fill="${C.muted}" font-size="11" font-weight="700">B</text>
    <text x="248" y="30" text-anchor="start" fill="${C.muted}" font-size="11" font-weight="700">C</text>
    <!-- Dimension Labels -->
    <text x="254" y="100" text-anchor="start" fill="${C.emerald}" font-size="12" font-weight="700">${esc(h)}</text>
    <text x="156" y="175" text-anchor="middle" fill="${C.ink}" font-size="11.5" font-weight="700">${esc(d)}</text>
    ${isKite ? `<text x="142" y="86" text-anchor="end" fill="${C.accent}" font-size="11.5" font-weight="700">String (L)</text>` : ""}
    <text x="160" y="196" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">tan ${esc(ang)} = Perpendicular / Base = h / d</text>
  `);
}

function svgHdDoubleSameSide(m) {
  const sorted = [...m.angles].sort((a, b) => a - b);
  const a1 = sorted[0] ? `${sorted[0]}°` : "α";
  const a2 = sorted[1] ? `${sorted[1]}°` : "β";
  const h = m.height ? `h = ${m.height}` : "h";
  const d = m.distance ? `d = ${m.distance}` : "d";
  return wrapSvg(`
    <!-- Ground -->
    <line x1="28" y1="154" x2="290" y2="154" stroke="${C.muted}" stroke-width="1.8"/>
    <!-- Vertical Tower -->
    <line x1="254" y1="154" x2="254" y2="30" stroke="${C.ink}" stroke-width="2.8"/>
    <polyline points="242,154 242,142 254,142" fill="none" stroke="${C.ink}" stroke-width="1.3"/>
    <!-- Outer sightline from A -->
    <line x1="48" y1="154" x2="254" y2="30" stroke="${C.accent}" stroke-width="1.9"/>
    <!-- Inner sightline from B -->
    <line x1="146" y1="154" x2="254" y2="30" stroke="${C.emerald}" stroke-width="1.9"/>
    <!-- Angle arcs -->
    <path d="M 84 154 A 36 36 0 0 0 79 135" fill="none" stroke="${C.amber}" stroke-width="1.8"/>
    <text x="90" y="146" fill="${C.amber}" font-size="11.5" font-weight="800">${esc(a1)}</text>
    <path d="M 176 154 A 30 30 0 0 0 166 131" fill="none" stroke="${C.rose}" stroke-width="1.8"/>
    <text x="180" y="144" fill="${C.rose}" font-size="11.5" font-weight="800">${esc(a2)}</text>
    <!-- Points -->
    <circle cx="48" cy="154" r="3" fill="${C.accent}"/>
    <circle cx="146" cy="154" r="3" fill="${C.emerald}"/>
    <text x="48" y="168" text-anchor="middle" fill="${C.ink}" font-size="10.5" font-weight="700">A</text>
    <text x="146" y="168" text-anchor="middle" fill="${C.ink}" font-size="10.5" font-weight="700">B</text>
    <text x="254" y="168" text-anchor="middle" fill="${C.ink}" font-size="10.5" font-weight="700">C</text>
    <!-- Distance AB -->
    <text x="97" y="172" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(d)}</text>
    <text x="200" y="172" text-anchor="middle" fill="${C.muted}" font-size="11" font-weight="600">x</text>
    <text x="263" y="96" text-anchor="start" fill="${C.emerald}" font-size="12" font-weight="700">${esc(h)}</text>
    <text x="160" y="195" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Shortcut: d = h (cot ${esc(a1)} − cot ${esc(a2)})</text>
  `);
}

function svgHdOppositeSides(m) {
  const a1 = m.angles[0] ? `${m.angles[0]}°` : "α";
  const a2 = m.angles[1] ? `${m.angles[1]}°` : m.angles[0] ? `${m.angles[0]}°` : "β";
  const h = m.height ? `h = ${m.height}` : "h";
  return wrapSvg(`
    <line x1="26" y1="154" x2="294" y2="154" stroke="${C.muted}" stroke-width="1.8"/>
    <line x1="164" y1="154" x2="164" y2="34" stroke="${C.ink}" stroke-width="2.8"/>
    <polyline points="154,154 154,144 164,144" fill="none" stroke="${C.ink}" stroke-width="1.2"/>
    <line x1="44" y1="154" x2="164" y2="34" stroke="${C.accent}" stroke-width="1.9"/>
    <line x1="278" y1="154" x2="164" y2="34" stroke="${C.emerald}" stroke-width="1.9"/>
    <path d="M 74 154 A 30 30 0 0 0 65 133" fill="none" stroke="${C.amber}" stroke-width="1.8"/>
    <text x="79" y="145" fill="${C.amber}" font-size="11.5" font-weight="800">${esc(a1)}</text>
    <path d="M 248 154 A 30 30 0 0 1 257 133" fill="none" stroke="${C.rose}" stroke-width="1.8"/>
    <text x="236" y="145" text-anchor="end" fill="${C.rose}" font-size="11.5" font-weight="800">${esc(a2)}</text>
    <text x="172" y="96" text-anchor="start" fill="${C.ink}" font-size="12" font-weight="700">${esc(h)}</text>
    <text x="104" y="170" text-anchor="middle" fill="${C.accent}" font-size="11" font-weight="700">x₁ = h cot ${esc(a1)}</text>
    <text x="222" y="170" text-anchor="middle" fill="${C.emerald}" font-size="11" font-weight="700">x₂ = h cot ${esc(a2)}</text>
    <text x="160" y="194" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Opposite Sides: Total Distance = h (cot ${esc(a1)} + cot ${esc(a2)})</text>
  `);
}

function svgHdDepression(m) {
  const sorted = [...m.angles].sort((a, b) => a - b);
  const a1 = sorted[0] ? `${sorted[0]}°` : "θ";
  const a2 = sorted[1] ? `${sorted[1]}°` : null;
  const h = m.height ? `h = ${m.height}` : "Height (h)";
  return wrapSvg(`
    <!-- Ground -->
    <line x1="30" y1="158" x2="290" y2="158" stroke="${C.muted}" stroke-width="1.8"/>
    <!-- Left Cliff / Tower -->
    <line x1="66" y1="158" x2="66" y2="38" stroke="${C.ink}" stroke-width="2.8"/>
    <polyline points="66,146 78,146 78,158" fill="none" stroke="${C.ink}" stroke-width="1.3"/>
    <!-- Dashed horizontal line of sight at top -->
    <line x1="66" y1="38" x2="280" y2="38" stroke="${C.muted}" stroke-width="1.3" stroke-dasharray="5 3"/>
    <!-- Sightline(s) downward -->
    <line x1="66" y1="38" x2="262" y2="158" stroke="${C.accent}" stroke-width="1.9"/>
    ${a2 ? `<line x1="66" y1="38" x2="164" y2="158" stroke="${C.emerald}" stroke-width="1.9"/>` : ""}
    <!-- Depression arc at top -->
    <path d="M 112 38 A 46 46 0 0 1 105 62" fill="none" stroke="${C.amber}" stroke-width="1.9"/>
    <text x="120" y="55" fill="${C.amber}" font-size="11.5" font-weight="800">${esc(a1)}</text>
    <!-- Alternate interior angle at ground -->
    <path d="M 226 158 A 36 36 0 0 1 232 139" fill="none" stroke="${C.amber}" stroke-width="1.8"/>
    <text x="218" y="149" text-anchor="end" fill="${C.amber}" font-size="11" font-weight="800">${esc(a1)}</text>
    ${
      a2
        ? `<path d="M 138 158 A 26 26 0 0 1 147 137" fill="none" stroke="${C.rose}" stroke-width="1.8"/>
           <text x="134" y="148" text-anchor="end" fill="${C.rose}" font-size="11" font-weight="800">${esc(a2)}</text>`
        : ""
    }
    <text x="58" y="102" text-anchor="end" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(h)}</text>
    <text x="164" y="174" text-anchor="middle" fill="${C.ink}" font-size="11" font-weight="700">Horizontal Distance (d)</text>
    <text x="160" y="195" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Angle of Depression = Alternate Interior Angle of Elevation</text>
  `);
}

function svgHdFlagstaff(m) {
  const sorted = [...m.angles].sort((a, b) => a - b);
  const a1 = sorted[0] ? `${sorted[0]}°` : "α";
  const a2 = sorted[1] ? `${sorted[1]}°` : "β";
  const h = m.height ? m.height : "Flagstaff (f)";
  return wrapSvg(`
    <line x1="36" y1="158" x2="284" y2="158" stroke="${C.muted}" stroke-width="1.8"/>
    <!-- Building / Tower -->
    <line x1="240" y1="158" x2="240" y2="82" stroke="${C.ink}" stroke-width="3.2"/>
    <!-- Flagstaff on top -->
    <line x1="240" y1="82" x2="240" y2="26" stroke="${C.rose}" stroke-width="2.4"/>
    <polygon points="240,26 262,33 240,40" fill="${C.rose}" fill-opacity="0.8"/>
    <polyline points="228,158 228,146 240,146" fill="none" stroke="${C.ink}" stroke-width="1.3"/>
    <!-- Two lines of sight from P -->
    <line x1="66" y1="158" x2="240" y2="82" stroke="${C.emerald}" stroke-width="1.8"/>
    <line x1="66" y1="158" x2="240" y2="26" stroke="${C.accent}" stroke-width="1.9"/>
    <path d="M 106 158 A 40 40 0 0 0 102 142" fill="none" stroke="${C.emerald}" stroke-width="1.8"/>
    <text x="116" y="152" fill="${C.emerald}" font-size="11" font-weight="800">${esc(a1)}</text>
    <path d="M 124 158 A 58 58 0 0 0 112 123" fill="none" stroke="${C.amber}" stroke-width="1.8"/>
    <text x="132" y="135" fill="${C.amber}" font-size="11" font-weight="800">${esc(a2)}</text>
    <text x="250" y="60" text-anchor="start" fill="${C.rose}" font-size="11" font-weight="700">${esc(h)}</text>
    <text x="250" y="124" text-anchor="start" fill="${C.ink}" font-size="11" font-weight="700">Tower (h)</text>
    <text x="152" y="174" text-anchor="middle" fill="${C.ink}" font-size="11" font-weight="700">d</text>
    <text x="160" y="195" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Flagstaff = d (tan ${esc(a2)} − tan ${esc(a1)})</text>
  `);
}

function svgHdTwoTowers(m) {
  const a1 = m.angles[0] ? `${m.angles[0]}°` : "α";
  const a2 = m.angles[1] ? `${m.angles[1]}°` : "β";
  return wrapSvg(`
    <line x1="30" y1="158" x2="290" y2="158" stroke="${C.muted}" stroke-width="1.8"/>
    <!-- Shorter tower left -->
    <line x1="78" y1="158" x2="78" y2="92" stroke="${C.ink}" stroke-width="2.8"/>
    <!-- Taller tower right -->
    <line x1="242" y1="158" x2="242" y2="32" stroke="${C.ink}" stroke-width="2.8"/>
    <!-- Horizontal dashed bridge from shorter top -->
    <line x1="78" y1="92" x2="242" y2="92" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="4 3"/>
    <!-- Sightlines -->
    <line x1="78" y1="92" x2="242" y2="32" stroke="${C.accent}" stroke-width="1.9"/>
    <line x1="78" y1="158" x2="242" y2="32" stroke="${C.emerald}" stroke-width="1.6" stroke-dasharray="4 2"/>
    <path d="M 114 92 A 36 36 0 0 0 112 79" fill="none" stroke="${C.amber}" stroke-width="1.8"/>
    <text x="122" y="86" fill="${C.amber}" font-size="11" font-weight="800">${esc(a1)}</text>
    <text x="68" y="128" text-anchor="end" fill="${C.ink}" font-size="11.5" font-weight="700">h</text>
    <text x="252" y="66" text-anchor="start" fill="${C.rose}" font-size="11" font-weight="700">H − h</text>
    <text x="252" y="128" text-anchor="start" fill="${C.ink}" font-size="11" font-weight="700">h</text>
    <text x="160" y="174" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">Distance / Road Width (d)</text>
    <text x="160" y="195" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Two-Tower Setup: H − h = d tan ${esc(a1)}</text>
  `);
}

function svgHdLadderWall(m) {
  const ang = m.angles[0] ? `${m.angles[0]}°` : "θ";
  const l = m.length ? `L = ${m.length}` : "Ladder (L)";
  const h = m.height ? `h = ${m.height}` : "Wall (h)";
  return wrapSvg(`
    <line x1="36" y1="158" x2="276" y2="158" stroke="${C.muted}" stroke-width="1.8"/>
    <!-- Vertical Wall -->
    <line x1="234" y1="158" x2="234" y2="30" stroke="${C.ink}" stroke-width="3.2"/>
    <polyline points="222,158 222,146 234,146" fill="none" stroke="${C.ink}" stroke-width="1.3"/>
    <!-- Ladder -->
    <line x1="88" y1="158" x2="234" y2="42" stroke="${C.amber}" stroke-width="3"/>
    <path d="M 122 158 A 34 34 0 0 0 115 137" fill="none" stroke="${C.accent}" stroke-width="1.8"/>
    <text x="130" y="149" fill="${C.accent}" font-size="11.5" font-weight="800">${esc(ang)}</text>
    <text x="144" y="88" text-anchor="end" fill="${C.amber}" font-size="11.5" font-weight="700">${esc(l)}</text>
    <text x="244" y="98" text-anchor="start" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(h)}</text>
    <text x="160" y="174" text-anchor="middle" fill="${C.ink}" font-size="11.5" font-weight="700">Foot Distance (d)</text>
    <text x="160" y="195" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">sin ${esc(ang)} = h/L  •  cos ${esc(ang)} = d/L</text>
  `);
}

function svgHdObserverHeight(m) {
  const ang = m.angles[0] ? `${m.angles[0]}°` : "θ";
  const obs = m.observerH || "e";
  const d = m.distance || "d";
  return wrapSvg(`
    <line x1="30" y1="158" x2="286" y2="158" stroke="${C.muted}" stroke-width="1.8"/>
    <!-- Observer -->
    <line x1="68" y1="158" x2="68" y2="122" stroke="${C.accent}" stroke-width="2.4"/>
    <circle cx="68" cy="117" r="4.5" fill="${C.accent}"/>
    <!-- Eye-level horizontal dashed line -->
    <line x1="68" y1="122" x2="244" y2="122" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="4 3"/>
    <!-- Tower / Chimney -->
    <line x1="244" y1="158" x2="244" y2="32" stroke="${C.ink}" stroke-width="2.8"/>
    <polyline points="232,122 232,110 244,110" fill="none" stroke="${C.ink}" stroke-width="1.2"/>
    <!-- Sightline -->
    <line x1="68" y1="122" x2="244" y2="32" stroke="${C.emerald}" stroke-width="1.9"/>
    <path d="M 106 122 A 38 38 0 0 0 101 105" fill="none" stroke="${C.amber}" stroke-width="1.8"/>
    <text x="115" y="114" fill="${C.amber}" font-size="11.5" font-weight="800">${esc(ang)}</text>
    <text x="58" y="144" text-anchor="end" fill="${C.accent}" font-size="11" font-weight="700">${esc(obs)}</text>
    <text x="252" y="80" text-anchor="start" fill="${C.emerald}" font-size="11" font-weight="700">H − e</text>
    <text x="252" y="144" text-anchor="start" fill="${C.accent}" font-size="11" font-weight="700">${esc(obs)}</text>
    <text x="156" y="174" text-anchor="middle" fill="${C.ink}" font-size="11.5" font-weight="700">${esc(d)}</text>
    <text x="160" y="195" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Total Height H = d tan ${esc(ang)} + observer height</text>
  `);
}

/* ============================================================================
 * 3. GEOMETRY & 2D MENSURATION SVG BUILDERS
 * ========================================================================== */

function svgTangentExternalPair(m) {
  const ang = m.angles[0] ? `${m.angles[0]}°` : "θ";
  return wrapSvg(`
    <circle cx="116" cy="98" r="54" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <circle cx="116" cy="98" r="3" fill="${C.ink}"/>
    <text x="104" y="102" text-anchor="end" fill="${C.ink}" font-size="11.5" font-weight="700">O</text>
    <!-- External point P(264, 98); tangent touch points (143, 51) & (143, 145) -->
    <line x1="264" y1="98" x2="143" y2="51" stroke="${C.accent}" stroke-width="2"/>
    <line x1="264" y1="98" x2="143" y2="145" stroke="${C.accent}" stroke-width="2"/>
    <line x1="116" y1="98" x2="143" y2="51" stroke="${C.emerald}" stroke-width="1.6"/>
    <line x1="116" y1="98" x2="143" y2="145" stroke="${C.emerald}" stroke-width="1.6"/>
    <line x1="116" y1="98" x2="264" y2="98" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="4 3"/>
    <circle cx="264" cy="98" r="3.2" fill="${C.rose}"/>
    <circle cx="143" cy="51" r="2.8" fill="${C.accent}"/>
    <circle cx="143" cy="145" r="2.8" fill="${C.accent}"/>
    <text x="145" y="42" fill="${C.ink}" font-size="11.5" font-weight="700">A</text>
    <text x="145" y="162" fill="${C.ink}" font-size="11.5" font-weight="700">B</text>
    <text x="272" y="102" fill="${C.rose}" font-size="12" font-weight="700">P</text>
    <text x="122" y="74" fill="${C.emerald}" font-size="10.5" font-weight="700">r</text>
    <text x="228" y="94" text-anchor="end" fill="${C.amber}" font-size="11" font-weight="800">${esc(ang)}</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">PA = PB  •  OA ⊥ PA  •  ∠AOB + ∠APB = 180°</text>
  `);
}

function svgTangentSingleRadius(m) {
  const r = m.radius ? `r = ${m.radius}` : "r";
  return wrapSvg(`
    <circle cx="118" cy="96" r="54" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <circle cx="118" cy="96" r="3" fill="${C.ink}"/>
    <line x1="118" y1="96" x2="118" y2="150" stroke="${C.emerald}" stroke-width="2"/>
    <line x1="68" y1="150" x2="266" y2="150" stroke="${C.accent}" stroke-width="2.1"/>
    <line x1="118" y1="96" x2="248" y2="150" stroke="${C.rose}" stroke-width="1.8" stroke-dasharray="4 3"/>
    <polyline points="118,139 129,139 129,150" fill="none" stroke="${C.ink}" stroke-width="1.3"/>
    <circle cx="118" cy="150" r="3" fill="${C.accent}"/>
    <circle cx="248" cy="150" r="3" fill="${C.rose}"/>
    <text x="110" y="92" text-anchor="end" fill="${C.ink}" font-size="11.5" font-weight="700">O</text>
    <text x="112" y="128" text-anchor="end" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(r)}</text>
    <text x="118" y="166" text-anchor="middle" fill="${C.ink}" font-size="11" font-weight="700">T</text>
    <text x="252" y="166" text-anchor="middle" fill="${C.rose}" font-size="11" font-weight="700">P</text>
    <text x="186" y="116" fill="${C.rose}" font-size="11" font-weight="700">OP (d)</text>
    <text x="184" y="165" text-anchor="middle" fill="${C.accent}" font-size="11" font-weight="700">Tangent PT</text>
    <text x="160" y="192" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Radius ⊥ Tangent ⇒ OP² = r² + PT²</text>
  `);
}

function svgSecantTangent() {
  return wrapSvg(`
    <circle cx="196" cy="96" r="56" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <!-- External P(46, 124), Tangent PT to (172, 46), Secant PAB through (144, 118) & (252, 108) -->
    <line x1="46" y1="124" x2="178" y2="43" stroke="${C.rose}" stroke-width="2"/>
    <line x1="46" y1="124" x2="251" y2="108" stroke="${C.accent}" stroke-width="2"/>
    <circle cx="46" cy="124" r="3.2" fill="${C.ink}"/>
    <circle cx="176" cy="44" r="3" fill="${C.rose}"/>
    <circle cx="141" cy="117" r="3" fill="${C.accent}"/>
    <circle cx="251" cy="108" r="3" fill="${C.accent}"/>
    <text x="38" y="128" text-anchor="end" fill="${C.ink}" font-size="12" font-weight="700">P</text>
    <text x="178" y="36" fill="${C.rose}" font-size="11.5" font-weight="700">T</text>
    <text x="136" y="135" fill="${C.accent}" font-size="11.5" font-weight="700">A</text>
    <text x="258" y="112" fill="${C.accent}" font-size="11.5" font-weight="700">B</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Tangent–Secant Theorem: PT² = PA × PB</text>
  `);
}

function svgCommonTangent(m, cleanText) {
  const isTrans = /transverse/i.test(cleanText);
  const R = m.outerR ? `R=${m.outerR}` : "R";
  const r = m.innerR ? `r=${m.innerR}` : "r";
  return wrapSvg(`
    <circle cx="96" cy="100" r="48" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.8"/>
    <circle cx="232" cy="100" r="30" fill="${C.emeraldFill}" stroke="${C.ink}" stroke-width="1.8"/>
    <circle cx="96" cy="100" r="2.8" fill="${C.ink}"/>
    <circle cx="232" cy="100" r="2.8" fill="${C.ink}"/>
    <line x1="96" y1="100" x2="232" y2="100" stroke="${C.muted}" stroke-width="1.4" stroke-dasharray="4 3"/>
    ${
      isTrans
        ? `<line x1="122" y1="59" x2="215" y2="125" stroke="${C.rose}" stroke-width="2.1"/>`
        : `<line x1="102" y1="52" x2="236" y2="70" stroke="${C.rose}" stroke-width="2.1"/>`
    }
    <line x1="96" y1="100" x2="62" y2="134" stroke="${C.accent}" stroke-width="1.6"/>
    <text x="72" y="114" fill="${C.accent}" font-size="10.5" font-weight="700">${esc(R)}</text>
    <line x1="232" y1="100" x2="254" y2="120" stroke="${C.emerald}" stroke-width="1.6"/>
    <text x="248" y="106" fill="${C.emerald}" font-size="10.5" font-weight="700">${esc(r)}</text>
    <text x="166" y="114" text-anchor="middle" fill="${C.ink}" font-size="11" font-weight="700">d</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">${
      isTrans ? "Transverse Common Tangent = √(d² − (R + r)²)" : "Direct Common Tangent = √(d² − (R − r)²)"
    }</text>
  `);
}

function svgAlternateSegment() {
  return wrapSvg(`
    <circle cx="160" cy="86" r="56" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.8"/>
    <!-- Tangent at bottom A(160, 142) -->
    <line x1="66" y1="142" x2="254" y2="142" stroke="${C.rose}" stroke-width="2"/>
    <!-- Inscribed triangle ABC: A(160,142), B(210,60), C(110,60) -->
    <polygon points="160,142 212,66 116,52" fill="${C.emeraldFill}" stroke="${C.accent}" stroke-width="1.9"/>
    <path d="M 192 142 A 32 32 0 0 0 178 115" fill="none" stroke="${C.amber}" stroke-width="2"/>
    <text x="196" y="132" fill="${C.amber}" font-size="11.5" font-weight="800">θ</text>
    <path d="M 134 55 A 22 22 0 0 1 124 72" fill="none" stroke="${C.amber}" stroke-width="2"/>
    <text x="136" y="75" fill="${C.amber}" font-size="11.5" font-weight="800">θ</text>
    <text x="160" y="158" text-anchor="middle" fill="${C.ink}" font-size="11" font-weight="700">A</text>
    <text x="218" y="66" fill="${C.ink}" font-size="11" font-weight="700">B</text>
    <text x="104" y="52" fill="${C.ink}" font-size="11" font-weight="700">C</text>
    <text x="246" y="156" fill="${C.rose}" font-size="11" font-weight="700">T</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Alternate Segment Theorem: ∠BAT = ∠ACB</text>
  `);
}

function svgCircleChordPerp(m) {
  const r = m.radius ? `r = ${m.radius}` : "r";
  const c = m.chord ? `c = ${m.chord}` : "Chord AB";
  return wrapSvg(`
    <circle cx="160" cy="92" r="62" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <circle cx="160" cy="92" r="3" fill="${C.ink}"/>
    <text x="150" y="88" text-anchor="end" fill="${C.ink}" font-size="11.5" font-weight="700">O</text>
    <!-- Chord AB at y = 128 -->
    <line x1="110" y1="128" x2="210" y2="128" stroke="${C.accent}" stroke-width="2.2"/>
    <!-- Perpendicular OM -->
    <line x1="160" y1="92" x2="160" y2="128" stroke="${C.emerald}" stroke-width="1.8" stroke-dasharray="3 2"/>
    <polyline points="160,119 169,119 169,128" fill="none" stroke="${C.emerald}" stroke-width="1.2"/>
    <!-- Radius OA -->
    <line x1="160" y1="92" x2="210" y2="128" stroke="${C.rose}" stroke-width="1.8"/>
    <text x="152" y="114" text-anchor="end" fill="${C.emerald}" font-size="11" font-weight="700">d</text>
    <text x="192" y="106" fill="${C.rose}" font-size="11" font-weight="700">${esc(r)}</text>
    <text x="100" y="133" text-anchor="end" fill="${C.ink}" font-size="11" font-weight="700">A</text>
    <text x="218" y="133" fill="${C.ink}" font-size="11" font-weight="700">B</text>
    <text x="160" y="144" text-anchor="middle" fill="${C.accent}" font-size="10.5" font-weight="700">M (${esc(c)})</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Perpendicular bisects chord: r² = d² + (c/2)²</text>
  `);
}

function svgCircleIntersectingChords() {
  return wrapSvg(`
    <circle cx="160" cy="92" r="60" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <line x1="104" y1="72" x2="216" y2="112" stroke="${C.accent}" stroke-width="2"/>
    <line x1="132" y1="145" x2="196" y2="44" stroke="${C.emerald}" stroke-width="2"/>
    <circle cx="163" cy="93" r="3.2" fill="${C.rose}"/>
    <text x="95" y="72" text-anchor="end" fill="${C.ink}" font-size="11" font-weight="700">A</text>
    <text x="224" y="116" fill="${C.ink}" font-size="11" font-weight="700">B</text>
    <text x="124" y="158" fill="${C.ink}" font-size="11" font-weight="700">C</text>
    <text x="202" y="40" fill="${C.ink}" font-size="11" font-weight="700">D</text>
    <text x="172" y="88" fill="${C.rose}" font-size="11" font-weight="700">P</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Intersecting Chords: PA × PB = PC × PD</text>
  `);
}

function svgCircleCentralInscribed(m) {
  const rawAng = m.angles[0];
  const inscribedLabel = rawAng ? `${rawAng <= 90 ? rawAng : rawAng / 2}°` : "θ";
  const centralLabel = rawAng ? `${rawAng <= 90 ? rawAng * 2 : rawAng}°` : "2θ";
  return wrapSvg(`
    <circle cx="160" cy="94" r="60" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <circle cx="160" cy="94" r="3" fill="${C.ink}"/>
    <!-- Points A(112, 130), B(208, 130), C(160, 34) -->
    <line x1="160" y1="34" x2="112" y2="130" stroke="${C.accent}" stroke-width="1.9"/>
    <line x1="160" y1="34" x2="208" y2="130" stroke="${C.accent}" stroke-width="1.9"/>
    <line x1="160" y1="94" x2="112" y2="130" stroke="${C.emerald}" stroke-width="1.8"/>
    <line x1="160" y1="94" x2="208" y2="130" stroke="${C.emerald}" stroke-width="1.8"/>
    <text x="160" y="66" text-anchor="middle" fill="${C.amber}" font-size="11.5" font-weight="800">${esc(inscribedLabel)}</text>
    <text x="160" y="122" text-anchor="middle" fill="${C.rose}" font-size="11.5" font-weight="800">${esc(centralLabel)}</text>
    <text x="160" y="26" text-anchor="middle" fill="${C.ink}" font-size="11" font-weight="700">C</text>
    <text x="150" y="92" text-anchor="end" fill="${C.ink}" font-size="11" font-weight="700">O</text>
    <text x="102" y="138" text-anchor="end" fill="${C.ink}" font-size="11" font-weight="700">A</text>
    <text x="216" y="138" fill="${C.ink}" font-size="11" font-weight="700">B</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Central Angle = 2 × Inscribed Angle (∠AOB = 2∠ACB)</text>
  `);
}

function svgCyclicQuad() {
  return wrapSvg(`
    <circle cx="160" cy="92" r="60" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.8"/>
    <polygon points="122,46 210,58 206,132 108,122" fill="${C.emeraldFill}" stroke="${C.accent}" stroke-width="2"/>
    <text x="112" y="42" fill="${C.ink}" font-size="11.5" font-weight="700">A</text>
    <text x="218" y="56" fill="${C.ink}" font-size="11.5" font-weight="700">B</text>
    <text x="214" y="142" fill="${C.ink}" font-size="11.5" font-weight="700">C</text>
    <text x="96" y="130" fill="${C.ink}" font-size="11.5" font-weight="700">D</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Cyclic Quadrilateral: ∠A + ∠C = 180°  •  ∠B + ∠D = 180°</text>
  `);
}

function svgTriangleBPT() {
  return wrapSvg(`
    <polygon points="160,26 70,156 250,156" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <line x1="115" y1="91" x2="205" y2="91" stroke="${C.rose}" stroke-width="2"/>
    <polygon points="160,26 115,91 205,91" fill="${C.emeraldFill}" stroke="none"/>
    <text x="160" y="20" text-anchor="middle" fill="${C.ink}" font-size="11.5" font-weight="700">A</text>
    <text x="60" y="162" text-anchor="end" fill="${C.ink}" font-size="11.5" font-weight="700">B</text>
    <text x="260" y="162" fill="${C.ink}" font-size="11.5" font-weight="700">C</text>
    <text x="104" y="94" text-anchor="end" fill="${C.rose}" font-size="11.5" font-weight="700">D</text>
    <text x="214" y="94" fill="${C.rose}" font-size="11.5" font-weight="700">E</text>
    <text x="160" y="106" text-anchor="middle" fill="${C.rose}" font-size="10.5" font-weight="700">DE ∥ BC</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">BPT / Similarity: AD/AB = AE/AC = DE/BC</text>
  `);
}

function svgTwoSimilarTriangles() {
  return wrapSvg(`
    <polygon points="94,38 42,148 148,148" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <polygon points="234,64 196,148 274,148" fill="${C.emeraldFill}" stroke="${C.accent}" stroke-width="1.9"/>
    <text x="94" y="30" text-anchor="middle" fill="${C.ink}" font-size="11" font-weight="700">A</text>
    <text x="34" y="156" fill="${C.ink}" font-size="11" font-weight="700">B</text>
    <text x="152" y="156" fill="${C.ink}" font-size="11" font-weight="700">C</text>
    <text x="234" y="56" text-anchor="middle" fill="${C.accent}" font-size="11" font-weight="700">D</text>
    <text x="188" y="156" fill="${C.accent}" font-size="11" font-weight="700">E</text>
    <text x="278" y="156" fill="${C.accent}" font-size="11" font-weight="700">F</text>
    <text x="172" y="108" text-anchor="middle" fill="${C.rose}" font-size="16" font-weight="800">~</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Area(△ABC)/Area(△DEF) = (Side₁ / Side₂)²</text>
  `);
}

function svgRightTriangle(m) {
  const a = m.height || "p";
  const b = m.side || m.length || "b";
  return wrapSvg(`
    <polygon points="84,154 236,154 84,38" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="2"/>
    <polyline points="84,140 98,140 98,154" fill="none" stroke="${C.ink}" stroke-width="1.4"/>
    <text x="74" y="36" text-anchor="end" fill="${C.ink}" font-size="11.5" font-weight="700">A</text>
    <text x="74" y="162" text-anchor="end" fill="${C.ink}" font-size="11.5" font-weight="700">B (90°)</text>
    <text x="244" y="162" fill="${C.ink}" font-size="11.5" font-weight="700">C</text>
    <text x="74" y="100" text-anchor="end" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(a)}</text>
    <text x="160" y="170" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(b)}</text>
    <text x="176" y="88" fill="${C.rose}" font-size="11.5" font-weight="700">Hypotenuse (h)</text>
    <text x="160" y="194" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Pythagoras: p² + b² = h²  •  Area = ½ × b × p</text>
  `);
}

function svgEquilateralTriangle(m) {
  const a = m.side ? `a = ${m.side}` : "a";
  return wrapSvg(`
    <polygon points="160,28 84,154 236,154" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="2"/>
    <line x1="160" y1="28" x2="160" y2="154" stroke="${C.emerald}" stroke-width="1.5" stroke-dasharray="4 3"/>
    <polyline points="160,143 171,143 171,154" fill="none" stroke="${C.emerald}" stroke-width="1.2"/>
    <text x="160" y="21" text-anchor="middle" fill="${C.ink}" font-size="11.5" font-weight="700">A (60°)</text>
    <text x="72" y="162" text-anchor="end" fill="${C.ink}" font-size="11" font-weight="700">B</text>
    <text x="246" y="162" fill="${C.ink}" font-size="11" font-weight="700">C</text>
    <text x="112" y="92" text-anchor="end" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(a)}</text>
    <text x="208" y="92" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(a)}</text>
    <text x="168" y="108" fill="${C.emerald}" font-size="11" font-weight="700">h = (√3/2)a</text>
    <text x="160" y="170" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(a)}</text>
    <text x="160" y="194" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Area = (√3/4)a²  •  r = a/(2√3)  •  R = a/√3</text>
  `);
}

function svgTriangleCenters(cleanText) {
  const showIncircle = /incent|inrad/i.test(cleanText);
  const showCircum = /circum/i.test(cleanText);
  return wrapSvg(`
    ${showCircum ? `<circle cx="160" cy="100" r="68" fill="none" stroke="${C.rose}" stroke-width="1.5" stroke-dasharray="4 3"/>` : ""}
    <polygon points="160,32 82,148 238,148" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    ${showIncircle ? `<circle cx="160" cy="113" r="35" fill="${C.emeraldFill}" stroke="${C.emerald}" stroke-width="1.6"/>` : ""}
    <line x1="160" y1="32" x2="160" y2="148" stroke="${C.muted}" stroke-width="1.3" stroke-dasharray="3 3"/>
    <line x1="82" y1="148" x2="199" y2="90" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="3 3"/>
    <line x1="238" y1="148" x2="121" y2="90" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="3 3"/>
    <circle cx="160" cy="109" r="3.5" fill="${C.rose}"/>
    <text x="170" y="106" fill="${C.rose}" font-size="11" font-weight="700">${showIncircle ? "I" : showCircum ? "O" : "G (2:1)"}</text>
    <text x="160" y="24" text-anchor="middle" fill="${C.ink}" font-size="11" font-weight="700">A</text>
    <text x="72" y="156" text-anchor="end" fill="${C.ink}" font-size="11" font-weight="700">B</text>
    <text x="246" y="156" fill="${C.ink}" font-size="11" font-weight="700">C</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">${
      showIncircle
        ? "Incenter I: Equidistant from all 3 sides (r = Area / s)"
        : showCircum
          ? "Circumcenter O: Equidistant from vertices A, B, C (R = abc/4Δ)"
          : "Centroid G divides each median in ratio 2 : 1"
    }</text>
  `);
}

function svgTriangleAngleBisector() {
  return wrapSvg(`
    <polygon points="146,30 68,154 252,154" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.9"/>
    <line x1="146" y1="30" x2="150" y2="154" stroke="${C.rose}" stroke-width="2"/>
    <text x="146" y="22" text-anchor="middle" fill="${C.ink}" font-size="11.5" font-weight="700">A</text>
    <text x="58" y="160" text-anchor="end" fill="${C.ink}" font-size="11.5" font-weight="700">B</text>
    <text x="260" y="160" fill="${C.ink}" font-size="11.5" font-weight="700">C</text>
    <text x="150" y="170" text-anchor="middle" fill="${C.rose}" font-size="11.5" font-weight="700">D</text>
    <text x="134" y="64" fill="${C.amber}" font-size="10.5" font-weight="700">θ</text>
    <text x="156" y="64" fill="${C.amber}" font-size="10.5" font-weight="700">θ</text>
    <text x="160" y="193" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Internal Angle Bisector Theorem: AB / AC = BD / DC</text>
  `);
}

function svgTriangleGeneral(m) {
  return wrapSvg(`
    <polygon points="154,32 72,152 248,152" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="2"/>
    <line x1="154" y1="32" x2="154" y2="152" stroke="${C.emerald}" stroke-width="1.4" stroke-dasharray="4 3"/>
    <polyline points="154,142 164,142 164,152" fill="none" stroke="${C.emerald}" stroke-width="1.2"/>
    <text x="154" y="24" text-anchor="middle" fill="${C.ink}" font-size="11.5" font-weight="700">A</text>
    <text x="62" y="158" text-anchor="end" fill="${C.ink}" font-size="11.5" font-weight="700">B</text>
    <text x="256" y="158" fill="${C.ink}" font-size="11.5" font-weight="700">C</text>
    <text x="104" y="92" text-anchor="end" fill="${C.accent}" font-size="11" font-weight="700">c</text>
    <text x="210" y="92" fill="${C.accent}" font-size="11" font-weight="700">b</text>
    <text x="160" y="168" text-anchor="middle" fill="${C.accent}" font-size="11" font-weight="700">${esc(m.side || "a")}</text>
    <text x="162" y="106" fill="${C.emerald}" font-size="11" font-weight="700">${esc(m.height || "h")}</text>
    <text x="160" y="192" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">∠A + ∠B + ∠C = 180°  •  Area = ½ah = √(s(s−a)(s−b)(s−c))</text>
  `);
}

function svgSquare2D(m) {
  const a = m.side ? `a = ${m.side}` : "a";
  return wrapSvg(`
    <rect x="105" y="38" width="110" height="110" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="2"/>
    <line x1="105" y1="148" x2="215" y2="38" stroke="${C.rose}" stroke-width="1.7" stroke-dasharray="4 3"/>
    <polyline points="105,136 117,136 117,148" fill="none" stroke="${C.ink}" stroke-width="1.3"/>
    <text x="160" y="166" text-anchor="middle" fill="${C.accent}" font-size="12" font-weight="700">${esc(a)}</text>
    <text x="224" y="98" text-anchor="start" fill="${C.accent}" font-size="12" font-weight="700">${esc(a)}</text>
    <text x="166" y="88" fill="${C.rose}" font-size="11.5" font-weight="700">d = a√2</text>
    <text x="160" y="192" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Area = a² = d²/2  •  Perimeter = 4a</text>
  `);
}

function svgRectangle2D(m) {
  const l = m.length ? `l = ${m.length}` : "length (l)";
  const b = m.breadth ? `b = ${m.breadth}` : "b";
  return wrapSvg(`
    <rect x="74" y="48" width="172" height="96" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="2"/>
    <line x1="74" y1="144" x2="246" y2="48" stroke="${C.rose}" stroke-width="1.7" stroke-dasharray="4 3"/>
    <polyline points="74,132 86,132 86,144" fill="none" stroke="${C.ink}" stroke-width="1.3"/>
    <text x="160" y="163" text-anchor="middle" fill="${C.accent}" font-size="12" font-weight="700">${esc(l)}</text>
    <text x="256" y="100" text-anchor="start" fill="${C.emerald}" font-size="12" font-weight="700">${esc(b)}</text>
    <text x="168" y="90" fill="${C.rose}" font-size="11" font-weight="700">d = √(l²+b²)</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Area = l × b  •  Perimeter = 2(l + b)</text>
  `);
}

function svgRhombus2D(m) {
  const d1 = m.diagPair ? m.diagPair[0] : "d₁";
  const d2 = m.diagPair ? m.diagPair[1] : "d₂";
  return wrapSvg(`
    <polygon points="160,32 246,96 160,160 74,96" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="2"/>
    <line x1="74" y1="96" x2="246" y2="96" stroke="${C.accent}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <line x1="160" y1="32" x2="160" y2="160" stroke="${C.emerald}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <polyline points="160,86 170,86 170,96" fill="none" stroke="${C.ink}" stroke-width="1.2"/>
    <text x="208" y="90" text-anchor="middle" fill="${C.accent}" font-size="11" font-weight="700">${esc(d1)}</text>
    <text x="152" y="68" text-anchor="end" fill="${C.emerald}" font-size="11" font-weight="700">${esc(d2)}</text>
    <text x="210" y="58" fill="${C.ink}" font-size="11.5" font-weight="700">${esc(m.side || "a")}</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Area = ½ × d₁ × d₂  •  a² = (d₁/2)² + (d₂/2)²</text>
  `);
}

function svgParallelogram2D(m) {
  return wrapSvg(`
    <polygon points="98,46 248,46 218,146 68,146" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="2"/>
    <line x1="98" y1="46" x2="98" y2="146" stroke="${C.emerald}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <polyline points="98,136 108,136 108,146" fill="none" stroke="${C.emerald}" stroke-width="1.2"/>
    <text x="148" y="164" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(m.side || m.length || "base b")}</text>
    <text x="106" y="102" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(m.height || "h")}</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Area = base × height  •  Opposite sides & angles equal</text>
  `);
}

function svgTrapezium2D(m) {
  const a = m.parallelPair ? `a = ${m.parallelPair[0]}` : "a";
  const b = m.parallelPair ? `b = ${m.parallelPair[1]}` : "b";
  const h = m.height ? `h = ${m.height}` : "h";
  return wrapSvg(`
    <polygon points="108,46 212,46 248,146 72,146" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="2"/>
    <line x1="108" y1="46" x2="108" y2="146" stroke="${C.emerald}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <polyline points="108,136 118,136 118,146" fill="none" stroke="${C.emerald}" stroke-width="1.2"/>
    <text x="160" y="38" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(a)}</text>
    <text x="160" y="164" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(b)}</text>
    <text x="116" y="102" fill="${C.emerald}" font-size="11.5" font-weight="700">${esc(h)}</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Area of Trapezium = ½ (a + b) × h</text>
  `);
}

function svgRegularPolygon(cleanText) {
  let n = 6;
  if (/pentagon|\b5\b/i.test(cleanText)) n = 5;
  else if (/octagon|\b8\b/i.test(cleanText)) n = 8;
  else if (/heptagon|\b7\b/i.test(cleanText)) n = 7;
  const cx = 152;
  const cy = 92;
  const R = 58;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
    pts.push([cx + R * Math.cos(ang), cy + R * Math.sin(ang)]);
  }
  const polyPts = pts.map((p) => `${fmtNum(p[0])},${fmtNum(p[1])}`).join(" ");
  // Extend last bottom edge for exterior angle visual
  const pLast = pts[Math.floor(n / 2)];
  const pNext = pts[(Math.floor(n / 2) + 1) % n];
  const dx = pNext[0] - pLast[0];
  const dy = pNext[1] - pLast[1];
  const len = Math.hypot(dx, dy) || 1;
  const extX = pNext[0] + (dx / len) * 34;
  const extY = pNext[1] + (dy / len) * 34;

  return wrapSvg(`
    <polygon points="${polyPts}" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="2"/>
    <line x1="${fmtNum(pNext[0])}" y1="${fmtNum(pNext[1])}" x2="${fmtNum(extX)}" y2="${fmtNum(extY)}" stroke="${C.rose}" stroke-width="1.8" stroke-dasharray="4 3"/>
    <circle cx="${cx}" cy="${cy}" r="2.5" fill="${C.muted}"/>
    <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">n-gon</text>
    <text x="242" y="138" fill="${C.rose}" font-size="10.5" font-weight="700">Ext = 360°/n</text>
    <text x="160" y="186" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Interior Sum = (n−2)×180°  •  Diagonals = n(n−3)/2</text>
  `);
}

function svgCircleSector(m) {
  const r = m.radius ? `r = ${m.radius}` : "r";
  const ang = m.angles[0] ? `${m.angles[0]}°` : "θ";
  return wrapSvg(`
    <circle cx="160" cy="94" r="60" fill="${C.accentFill}" stroke="${C.muted}" stroke-opacity="0.55" stroke-width="1.4" stroke-dasharray="4 3"/>
    <path d="M 160 94 L 220 94 A 60 60 0 0 0 190 42 Z" fill="${C.emeraldFill}" stroke="${C.ink}" stroke-width="2"/>
    <circle cx="160" cy="94" r="3" fill="${C.ink}"/>
    <path d="M 184 94 A 24 24 0 0 0 172 73" fill="none" stroke="${C.amber}" stroke-width="1.8"/>
    <text x="188" y="84" fill="${C.amber}" font-size="11.5" font-weight="800">${esc(ang)}</text>
    <text x="192" y="110" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="700">${esc(r)}</text>
    <text x="220" y="56" fill="${C.emerald}" font-size="11" font-weight="700">Arc l</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Sector Area = (θ/360°)πr²  •  Arc = (θ/360°)2πr</text>
  `);
}

function svgConcentricCircles(m) {
  const R = m.outerR ? `R = ${m.outerR}` : "R";
  const r = m.innerR ? `r = ${m.innerR}` : "r";
  return wrapSvg(`
    <circle cx="160" cy="94" r="62" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.9"/>
    <circle cx="160" cy="94" r="36" fill="var(--diag-bg, #ffffff)" stroke="${C.accent}" stroke-width="1.8"/>
    <circle cx="160" cy="94" r="2.8" fill="${C.ink}"/>
    <line x1="160" y1="94" x2="196" y2="94" stroke="${C.accent}" stroke-width="1.8"/>
    <text x="178" y="88" text-anchor="middle" fill="${C.accent}" font-size="11" font-weight="700">${esc(r)}</text>
    <line x1="160" y1="94" x2="116" y2="50" stroke="${C.rose}" stroke-width="1.8"/>
    <text x="128" y="66" text-anchor="end" fill="${C.rose}" font-size="11" font-weight="700">${esc(R)}</text>
    <text x="160" y="190" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Ring / Annulus Area = π(R² − r²)</text>
  `);
}

function svgCircle2D(m) {
  const r = m.radius ? `r = ${m.radius}` : "r";
  return wrapSvg(`
    <circle cx="160" cy="92" r="60" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="2"/>
    <circle cx="160" cy="92" r="3" fill="${C.ink}"/>
    <line x1="160" y1="92" x2="220" y2="92" stroke="${C.rose}" stroke-width="2"/>
    <text x="190" y="84" text-anchor="middle" fill="${C.rose}" font-size="12" font-weight="700">${esc(r)}</text>
    <text x="150" y="96" text-anchor="end" fill="${C.ink}" font-size="11" font-weight="700">O</text>
    <text x="160" y="188" text-anchor="middle" fill="${C.muted}" font-size="10.5" font-weight="600">Area = πr²  •  Circumference = 2πr</text>
  `);
}

/* ============================================================================
 * 4. LIVE CARTESIAN COORDINATE & LINEAR GRAPH PLOTTERS
 * ========================================================================== */

function parseCoordinatePoints(cleanText) {
  const pts = [];
  const regex = /(?:([A-Z])\s*)?\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)/g;
  let m;
  let autoIdx = 0;
  const labels = ["A", "B", "C", "D"];
  while ((m = regex.exec(cleanText)) !== null) {
    const x = Number(m[2]);
    const y = Number(m[3]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    if (Math.abs(x) > 50 || Math.abs(y) > 50) continue;
    const label = m[1] || labels[autoIdx] || `P${autoIdx + 1}`;
    // Avoid exact duplicate coordinates
    if (!pts.some((p) => p.x === x && p.y === y)) {
      pts.push({ label, x, y });
      autoIdx++;
    }
    if (pts.length >= 4) break;
  }
  return pts;
}

function parseLinearEquations(cleanText) {
  const lines = [];
  // Normalize unicode minus
  const s = cleanText.replace(/[−–]/g, "-");

  // 1) y = mx + c  or  L_1 = 2x + 1
  const slopeIntRe = /\b(?:y|L_?\d)\s*=\s*([+-]?\s*\d*(?:\.\d+)?)?\s*x(?:\s*([+-])\s*(\d+(?:\.\d+)?))?/gi;
  let m;
  while ((m = slopeIntRe.exec(s)) !== null) {
    const rawM = (m[1] || "").replace(/\s+/g, "");
    const slope = rawM === "" || rawM === "+" ? 1 : rawM === "-" ? -1 : Number(rawM);
    const c = m[3] ? Number(m[3]) * (m[2] === "-" ? -1 : 1) : 0;
    if (Number.isFinite(slope) && Number.isFinite(c)) {
      lines.push({ a: slope, b: -1, c: -c, label: `y=${fmtNum(slope)}x${c >= 0 ? `+${fmtNum(c)}` : fmtNum(c)}` });
    }
  }

  // 2) ax + by = c  or  ax + by + d = 0
  const stdRe = /([+-]?\s*\d*(?:\.\d+)?)?\s*x\s*([+-])\s*(\d*(?:\.\d+)?)?\s*y\s*(?:=\s*([+-]?\s*\d+(?:\.\d+)?)|([+-]\s*\d+(?:\.\d+)?)\s*=\s*0)/gi;
  while ((m = stdRe.exec(s)) !== null) {
    const rawA = (m[1] || "").replace(/\s+/g, "");
    const a = rawA === "" || rawA === "+" ? 1 : rawA === "-" ? -1 : Number(rawA);
    const rawB = (m[3] || "").replace(/\s+/g, "");
    const bAbs = rawB === "" ? 1 : Number(rawB);
    const b = m[2] === "-" ? -bAbs : bAbs;
    const c = m[4] != null ? Number(m[4].replace(/\s+/g, "")) : -Number(m[5].replace(/\s+/g, ""));
    if (Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) && (a !== 0 || b !== 0)) {
      const dup = lines.some((l) => Math.abs(l.a * b - a * l.b) < 1e-6 && Math.abs(l.a * c - a * l.c) < 1e-6);
      if (!dup) {
        lines.push({ a, b, c, label: `${fmtNum(a)}x${b >= 0 ? `+${fmtNum(b)}` : fmtNum(b)}y=${fmtNum(c)}` });
      }
    }
  }

  // 3) Axis-aligned lines: x = k or y = k
  const vertRe = /\bx\s*=\s*(-?\d+(?:\.\d+)?)\b/gi;
  while ((m = vertRe.exec(s)) !== null) {
    const k = Number(m[1]);
    if (Number.isFinite(k) && Math.abs(k) <= 25 && !lines.some((l) => l.b === 0 && l.c / l.a === k)) {
      lines.push({ a: 1, b: 0, c: k, label: `x=${fmtNum(k)}` });
    }
  }
  const horzRe = /\by\s*=\s*(-?\d+(?:\.\d+)?)\b(?![\s]*[x|])/gi;
  while ((m = horzRe.exec(s)) !== null) {
    const k = Number(m[1]);
    if (Number.isFinite(k) && Math.abs(k) <= 25 && !lines.some((l) => l.a === 0 && l.c / l.b === k)) {
      lines.push({ a: 0, b: 1, c: k, label: `y=${fmtNum(k)}` });
    }
  }

  return lines.slice(0, 4);
}

function buildCartesianCanvas(xMin, xMax, yMin, yMax) {
  const padL = 34;
  const padR = 24;
  const padT = 20;
  const padB = 34;
  const W = 320;
  const H = 205;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const spanX = Math.max(2, xMax - xMin);
  const spanY = Math.max(2, yMax - yMin);

  const sx = (x) => padL + ((x - xMin) / spanX) * plotW;
  const sy = (y) => padT + ((yMax - y) / spanY) * plotH;

  let gridSvg = "";
  const ox = sx(0);
  const oy = sy(0);

  // Light subtle gridlines
  const stepX = spanX <= 10 ? 2 : Math.ceil(spanX / 5);
  for (let gx = Math.ceil(xMin / stepX) * stepX; gx <= xMax; gx += stepX) {
    const px = sx(gx);
    gridSvg += `<line x1="${fmtNum(px)}" y1="${padT}" x2="${fmtNum(px)}" y2="${H - padB}" stroke="${C.grid}" stroke-width="0.8"/>`;
  }
  const stepY = spanY <= 10 ? 2 : Math.ceil(spanY / 5);
  for (let gy = Math.ceil(yMin / stepY) * stepY; gy <= yMax; gy += stepY) {
    const py = sy(gy);
    gridSvg += `<line x1="${padL}" y1="${fmtNum(py)}" x2="${W - padR}" y2="${fmtNum(py)}" stroke="${C.grid}" stroke-width="0.8"/>`;
  }

  // X and Y axes
  gridSvg += `<line x1="${padL - 4}" y1="${fmtNum(oy)}" x2="${W - padR + 8}" y2="${fmtNum(oy)}" stroke="${C.ink}" stroke-width="1.4"/>`;
  gridSvg += `<line x1="${fmtNum(ox)}" y1="${H - padB + 4}" x2="${fmtNum(ox)}" y2="${padT - 8}" stroke="${C.ink}" stroke-width="1.4"/>`;
  gridSvg += `<text x="${W - padR + 11}" y="${fmtNum(oy + 4)}" fill="${C.ink}" font-size="10.5" font-weight="700">X</text>`;
  gridSvg += `<text x="${fmtNum(ox - 4)}" y="${padT - 10}" text-anchor="end" fill="${C.ink}" font-size="10.5" font-weight="700">Y</text>`;
  gridSvg += `<text x="${fmtNum(ox - 5)}" y="${fmtNum(oy + 12)}" text-anchor="end" fill="${C.muted}" font-size="9.5" font-weight="600">O</text>`;

  return { sx, sy, gridSvg, padL, padR, padT, padB, W, H };
}

function svgCoordExactPoints(pts, cleanText) {
  const xs = [0, ...pts.map((p) => p.x)];
  const ys = [0, ...pts.map((p) => p.y)];
  const xMin = Math.min(...xs) - 1.5;
  const xMax = Math.max(...xs) + 1.8;
  const yMin = Math.min(...ys) - 1.5;
  const yMax = Math.max(...ys) + 1.8;

  const { sx, sy, gridSvg } = buildCartesianCanvas(xMin, xMax, yMin, yMax);
  let inner = gridSvg;

  if (pts.length === 2) {
    const [p1, p2] = pts;
    const x1 = sx(p1.x), y1 = sy(p1.y), x2 = sx(p2.x), y2 = sy(p2.y);
    // Dashed right triangle legs for distance / slope
    inner += `<line x1="${fmtNum(x1)}" y1="${fmtNum(y1)}" x2="${fmtNum(x2)}" y2="${fmtNum(y1)}" stroke="${C.emerald}" stroke-width="1.3" stroke-dasharray="3 3"/>`;
    inner += `<line x1="${fmtNum(x2)}" y1="${fmtNum(y1)}" x2="${fmtNum(x2)}" y2="${fmtNum(y2)}" stroke="${C.emerald}" stroke-width="1.3" stroke-dasharray="3 3"/>`;
    inner += `<line x1="${fmtNum(x1)}" y1="${fmtNum(y1)}" x2="${fmtNum(x2)}" y2="${fmtNum(y2)}" stroke="${C.accent}" stroke-width="2.2"/>`;
  } else if (pts.length >= 3) {
    const poly = pts.slice(0, 3).map((p) => `${fmtNum(sx(p.x))},${fmtNum(sy(p.y))}`).join(" ");
    inner += `<polygon points="${poly}" fill="${C.accentFill}" stroke="${C.accent}" stroke-width="2"/>`;
    if (/centroid|center|centre|orthocenter|incenter/i.test(cleanText)) {
      const gx = (pts[0].x + pts[1].x + pts[2].x) / 3;
      const gy = (pts[0].y + pts[1].y + pts[2].y) / 3;
      inner += `<circle cx="${fmtNum(sx(gx))}" cy="${fmtNum(sy(gy))}" r="3.4" fill="${C.rose}"/>`;
      inner += `<text x="${fmtNum(sx(gx) + 6)}" y="${fmtNum(sy(gy) - 5)}" fill="${C.rose}" font-size="10" font-weight="700">G(${fmtNum(gx)},${fmtNum(gy)})</text>`;
    }
  }

  for (const p of pts) {
    const px = sx(p.x), py = sy(p.y);
    inner += `<circle cx="${fmtNum(px)}" cy="${fmtNum(py)}" r="3.6" fill="${C.accent}" stroke="var(--diag-bg, #ffffff)" stroke-width="1.2"/>`;
    const labelY = py < 36 ? py + 14 : py - 7;
    const anchor = px > 250 ? "end" : px < 65 ? "start" : "middle";
    inner += `<text x="${fmtNum(px)}" y="${fmtNum(labelY)}" text-anchor="${anchor}" fill="${C.ink}" font-size="10.2" font-weight="700">${esc(p.label)}(${fmtNum(p.x)},${fmtNum(p.y)})</text>`;
  }

  const caption =
    pts.length === 2
      ? "d = √((x₂−x₁)² + (y₂−y₁)²)  •  m = (y₂−y₁)/(x₂−x₁)"
      : "Centroid G = ((x₁+x₂+x₃)/3, (y₁+y₂+y₃)/3)";
  inner += `<text x="160" y="196" text-anchor="middle" fill="${C.muted}" font-size="10" font-weight="600">${caption}</text>`;
  return wrapSvg(inner);
}

function svgCoordLines(lines) {
  // Collect key points (intercepts & intersections) to determine a crisp viewport
  const keyX = [0];
  const keyY = [0];
  const intersections = [];

  for (const l of lines) {
    if (Math.abs(l.a) > 1e-6) {
      const xi = l.c / l.a;
      if (Math.abs(xi) <= 18) keyX.push(xi);
    }
    if (Math.abs(l.b) > 1e-6) {
      const yi = l.c / l.b;
      if (Math.abs(yi) <= 18) keyY.push(yi);
    }
  }

  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const det = lines[i].a * lines[j].b - lines[j].a * lines[i].b;
      if (Math.abs(det) > 1e-6) {
        const ix = (lines[i].c * lines[j].b - lines[j].c * lines[i].b) / det;
        const iy = (lines[i].a * lines[j].c - lines[j].a * lines[i].c) / det;
        if (Math.abs(ix) <= 18 && Math.abs(iy) <= 18) {
          keyX.push(ix);
          keyY.push(iy);
          intersections.push({ x: ix, y: iy });
        }
      }
    }
  }

  const xMin = Math.min(-2, Math.min(...keyX) - 1.5);
  const xMax = Math.max(4, Math.max(...keyX) + 1.8);
  const yMin = Math.min(-2, Math.min(...keyY) - 1.5);
  const yMax = Math.max(4, Math.max(...keyY) + 1.8);

  const { sx, sy, gridSvg, padL, padR, padT, padB, W, H } = buildCartesianCanvas(xMin, xMax, yMin, yMax);
  const colors = [C.accent, C.emerald, C.rose, C.amber];
  const clipId = `coordClip_${Math.abs(
    lines.reduce((acc, l, i) => ((acc * 31 + Math.round((l.a * 7 + l.b * 13 + l.c * 17) * (i + 1))) | 0), 17)
  )}`;
  let inner = gridSvg;

  // Clip lines neatly to plot box
  inner += `<defs><clipPath id="${clipId}"><rect x="${padL}" y="${padT}" width="${W - padL - padR}" height="${H - padT - padB}"/></clipPath></defs>`;
  inner += `<g clip-path="url(#${clipId})">`;

  lines.forEach((l, idx) => {
    const col = colors[idx % colors.length];
    let p1, p2;
    if (Math.abs(l.b) < 1e-6) {
      const xv = l.c / l.a;
      p1 = [sx(xv), padT];
      p2 = [sx(xv), H - padB];
    } else if (Math.abs(l.a) < 1e-6) {
      const yv = l.c / l.b;
      p1 = [padL, sy(yv)];
      p2 = [W - padR, sy(yv)];
    } else {
      const yAtMin = (l.c - l.a * xMin) / l.b;
      const yAtMax = (l.c - l.a * xMax) / l.b;
      p1 = [sx(xMin), sy(yAtMin)];
      p2 = [sx(xMax), sy(yAtMax)];
    }
    inner += `<line x1="${fmtNum(p1[0])}" y1="${fmtNum(p1[1])}" x2="${fmtNum(p2[0])}" y2="${fmtNum(p2[1])}" stroke="${col}" stroke-width="2.1"/>`;
  });
  inner += `</g>`;

  // Highlight intersection point if 2+ lines intersect
  if (intersections.length > 0 && intersections.length <= 2) {
    const pt = intersections[0];
    const px = sx(pt.x);
    const py = sy(pt.y);
    inner += `<circle cx="${fmtNum(px)}" cy="${fmtNum(py)}" r="4" fill="${C.rose}" stroke="var(--diag-bg, #ffffff)" stroke-width="1.3"/>`;
    inner += `<text x="${fmtNum(Math.min(258, px + 7))}" y="${fmtNum(Math.max(26, py - 6))}" fill="${C.rose}" font-size="10.2" font-weight="700">P(${fmtNum(pt.x)}, ${fmtNum(pt.y)})</text>`;
  }

  // Compact legend at bottom
  const legend = lines.slice(0, 2).map((l) => l.label).join("   |   ");
  inner += `<text x="160" y="196" text-anchor="middle" fill="${C.muted}" font-size="10" font-weight="600">${esc(legend || "Linear Graph on Cartesian Plane")}</text>`;
  return wrapSvg(inner);
}

function svgCoordAbsV() {
  const { sx, sy, gridSvg } = buildCartesianCanvas(-3, 5, -0.5, 4.5);
  let inner = gridSvg;
  // y = |x - 1| and y = 3 -> vertices (-2,3), (1,0), (4,3)
  inner += `<polygon points="${fmtNum(sx(-2))},${fmtNum(sy(3))} ${fmtNum(sx(1))},${fmtNum(sy(0))} ${fmtNum(sx(4))},${fmtNum(sy(3))}" fill="${C.accentFill}" stroke="none"/>`;
  inner += `<polyline points="${fmtNum(sx(-2.5))},${fmtNum(sy(3.5))} ${fmtNum(sx(1))},${fmtNum(sy(0))} ${fmtNum(sx(4.5))},${fmtNum(sy(3.5))}" fill="none" stroke="${C.accent}" stroke-width="2.1"/>`;
  inner += `<line x1="${fmtNum(sx(-3))}" y1="${fmtNum(sy(3))}" x2="${fmtNum(sx(5))}" y2="${fmtNum(sy(3))}" stroke="${C.emerald}" stroke-width="2"/>`;
  inner += `<circle cx="${fmtNum(sx(1))}" cy="${fmtNum(sy(0))}" r="3.2" fill="${C.rose}"/>`;
  inner += `<text x="${fmtNum(sx(1))}" y="${fmtNum(sy(0) + 14)}" text-anchor="middle" fill="${C.rose}" font-size="10" font-weight="700">(1, 0)</text>`;
  inner += `<text x="160" y="196" text-anchor="middle" fill="${C.muted}" font-size="10" font-weight="600">Bounded Triangle: Base = 6, Height = 3 ⇒ Area = 9</text>`;
  return wrapSvg(inner);
}

function svgCoordCircles() {
  const { sx, sy, gridSvg } = buildCartesianCanvas(-2.5, 3.5, -2.2, 2.2);
  const rPx = sx(1.2) - sx(0);
  let inner = gridSvg;
  inner += `<circle cx="${fmtNum(sx(0))}" cy="${fmtNum(sy(0))}" r="${fmtNum(rPx)}" fill="${C.accentFill}" stroke="${C.accent}" stroke-width="2"/>`;
  inner += `<circle cx="${fmtNum(sx(1.2))}" cy="${fmtNum(sy(0))}" r="${fmtNum(rPx)}" fill="${C.emeraldFill}" stroke="${C.emerald}" stroke-width="2"/>`;
  inner += `<circle cx="${fmtNum(sx(0))}" cy="${fmtNum(sy(0))}" r="2.8" fill="${C.ink}"/>`;
  inner += `<circle cx="${fmtNum(sx(1.2))}" cy="${fmtNum(sy(0))}" r="2.8" fill="${C.emerald}"/>`;
  inner += `<text x="160" y="196" text-anchor="middle" fill="${C.muted}" font-size="10" font-weight="600">x² + y² = a²  &  (x − a)² + y² = a²  (Centers distance = a)</text>`;
  return wrapSvg(inner);
}

function svgCoordConcept(cleanText) {
  const { sx, sy, gridSvg } = buildCartesianCanvas(-3, 5, -2.5, 4.5);
  let inner = gridSvg;
  if (/perpendicular/i.test(cleanText)) {
    inner += `<line x1="${fmtNum(sx(-2))}" y1="${fmtNum(sy(-1))}" x2="${fmtNum(sx(4))}" y2="${fmtNum(sy(3.5))}" stroke="${C.accent}" stroke-width="2.1"/>`;
    inner += `<line x1="${fmtNum(sx(-1))}" y1="${fmtNum(sy(4))}" x2="${fmtNum(sx(3.5))}" y2="${fmtNum(sy(-2))}" stroke="${C.rose}" stroke-width="2.1"/>`;
    inner += `<text x="160" y="196" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Perpendicular Lines: m₁ × m₂ = −1</text>`;
  } else if (/parallel/i.test(cleanText)) {
    inner += `<line x1="${fmtNum(sx(-2))}" y1="${fmtNum(sy(-1))}" x2="${fmtNum(sx(4))}" y2="${fmtNum(sy(3.5))}" stroke="${C.accent}" stroke-width="2.1"/>`;
    inner += `<line x1="${fmtNum(sx(-2))}" y1="${fmtNum(sy(0.8))}" x2="${fmtNum(sx(3))}" y2="${fmtNum(sy(4.5))}" stroke="${C.emerald}" stroke-width="2.1"/>`;
    inner += `<text x="160" y="196" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Parallel Lines: m₁ = m₂ (a₁/a₂ = b₁/b₂ ≠ c₁/c₂)</text>`;
  } else if (/slope\s+equal\s+to\s+zero|horizontal/i.test(cleanText)) {
    inner += `<line x1="${fmtNum(sx(-2.5))}" y1="${fmtNum(sy(2.4))}" x2="${fmtNum(sx(4.5))}" y2="${fmtNum(sy(2.4))}" stroke="${C.accent}" stroke-width="2.3"/>`;
    inner += `<text x="${fmtNum(sx(2.5))}" y="${fmtNum(sy(2.4) - 8)}" fill="${C.accent}" font-size="11" font-weight="700">y = c (slope m = 0)</text>`;
    inner += `<text x="160" y="196" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Horizontal line parallel to X-axis has slope m = 0</text>`;
  } else if (/origin/i.test(cleanText)) {
    inner += `<line x1="${fmtNum(sx(-2))}" y1="${fmtNum(sy(-1.6))}" x2="${fmtNum(sx(4))}" y2="${fmtNum(sy(3.2))}" stroke="${C.accent}" stroke-width="2.2"/>`;
    inner += `<circle cx="${fmtNum(sx(0))}" cy="${fmtNum(sy(0))}" r="4" fill="${C.rose}"/>`;
    inner += `<text x="${fmtNum(sx(0) + 8)}" y="${fmtNum(sy(0) + 14)}" fill="${C.rose}" font-size="10.5" font-weight="700">Origin (0, 0)</text>`;
    inner += `<text x="160" y="196" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Line through origin: y = mx (c = 0)</text>`;
  } else {
    inner += `<line x1="${fmtNum(sx(-1))}" y1="${fmtNum(sy(0))}" x2="${fmtNum(sx(4))}" y2="${fmtNum(sy(3.8))}" stroke="${C.accent}" stroke-width="2.1"/>`;
    inner += `<circle cx="${fmtNum(sx(0))}" cy="${fmtNum(sy(0.76))}" r="3.4" fill="${C.emerald}"/>`;
    inner += `<circle cx="${fmtNum(sx(-1))}" cy="${fmtNum(sy(0))}" r="3.4" fill="${C.rose}"/>`;
    inner += `<text x="${fmtNum(sx(0) + 7)}" y="${fmtNum(sy(0.76) - 6)}" fill="${C.emerald}" font-size="10" font-weight="700">(0, c)</text>`;
    inner += `<text x="160" y="196" text-anchor="middle" fill="${C.muted}" font-size="10.2" font-weight="600">Slope-Intercept: y = mx + c  •  Intercept: x/a + y/b = 1</text>`;
  }
  return wrapSvg(inner);
}

/* ============================================================================
 * 5. MASTER CLASSIFIER & DISPATCHER
 * ========================================================================== */

const NON_MATH_SUBJECTS = new Set(["ga", "gk", "general awareness", "english", "reasoning", "general intelligence"]);

const NON_DIAGRAM_QUANT_HEADINGS = new Set([
  "arithmetic",
  "number-system",
  "data-interpretation",
  "set-theory-higher-math",
]);

const ELIGIBLE_QUANT_TOPICS = new Set([
  // 3D Mensuration (100% coverage)
  "cuboid",
  "cube",
  "cylinder",
  "right prism",
  "prism",
  "cone",
  "hemisphere",
  "sphere",
  "right regular pyramid",
  "pyramid",
  // Heights & Distances (100% coverage)
  "heights & distances",
  "heights and distances",
  "height & distance",
  "height and distance",
  // 2D Mensuration
  "square",
  "rectangle",
  "trapezium",
  "circle",
  // Geometry
  "triangle",
  "triangles",
  "congruence & similarity",
  "congruence and similarity",
  "quadrilaterals",
  "quadrilateral",
  "regular polygons",
  "polygon",
  "polygons",
  "circle & chords",
  "circle and chords",
  "circles & chords",
  "tangents",
  "tangent",
  // Coordinate Geometry & Linear Graphs
  "coordinate geometry",
  "graph of linear equations",
]);

/**
 * Generates an answer-card SVG diagram descriptor for any eligible Quant question.
 * Returns `{ svg, category, badge }` or `null` if the question is non-visual / non-math.
 */
export function generateMathAnswerDiagram(q, fallbackTopic = "", fallbackSubject = "") {
  if (!q) return null;

  const subjectRaw = String(q.subject_id || q.subjectId || q.subject || fallbackSubject || "").toLowerCase().trim();
  if (subjectRaw && NON_MATH_SUBJECTS.has(subjectRaw)) {
    return null;
  }

  const quizId = String(q.quizId || "").toLowerCase();
  if (quizId && !quizId.includes("quant") && (quizId.includes("_ga_") || quizId.includes("_eng_") || quizId.includes("_reas_"))) {
    return null;
  }

  const heading = String(q.heading_id || q.headingId || "").toLowerCase().trim();
  if (NON_DIAGRAM_QUANT_HEADINGS.has(heading)) {
    return null;
  }

  // If question already has a DI chart / embedded question diagram, skip auto-generating a duplicate figure
  if (q.diagram && heading === "data-interpretation") {
    return null;
  }

  const rawTopic = String(q.topic || q.subTopic || q.chapter || fallbackTopic || "").trim();
  const t = rawTopic.toLowerCase();
  const cleanText = stripLatex(q.question || "");
  const ql = cleanText.toLowerCase();

  // Guard against non-math topics leaking without subject_id
  if (/syllogism|analogy|coding|blood relation|seating|direction|mirror|water image|grammar|idiom|synonym|antonym|polity|history|economy|geography|biology|physics|chemistry|current affairs|static gk|percentage|profit|discount|simple interest|compound interest|partnership|mixture|time & work|time and work|pipes|averages|ratio|surds|algebraic identities|decimals|whole numbers|hcf|lcm|squares & cubes|set theory|real analysis|abstract algebra|bar graph|histogram|pie chart|frequency polygon/i.test(t)) {
    return null;
  }

  const isEligibleTopic =
    ELIGIBLE_QUANT_TOPICS.has(t) ||
    heading === "mensuration" ||
    heading === "geometry" ||
    t.includes("mensuration") ||
    t.includes("geometry") ||
    t.includes("height") ||
    t.includes("coordinate") ||
    t.includes("linear equation") ||
    t.includes("cuboid") ||
    t.includes("cylinder") ||
    t.includes("cone") ||
    t.includes("sphere") ||
    t.includes("prism") ||
    t.includes("pyramid") ||
    t.includes("triangle") ||
    t.includes("tangent") ||
    t.includes("chord") ||
    t.includes("polygon") ||
    t.includes("quadrilateral") ||
    t.includes("trapezium");

  // Fallback inference for legacy 2025 Quant questions that might not carry topic metadata
  const looksLike3DOrHD =
    !t &&
    (subjectRaw === "quant" || subjectRaw === "maths" || subjectRaw === "") &&
    (/\b(frustum|hemisphere|right circular cone|right circular cylinder|regular pyramid|right prism|cuboid)\b/i.test(ql) ||
      /\bangle of (elevation|depression)\b/i.test(ql));

  if (!isEligibleTopic && !looksLike3DOrHD) {
    return null;
  }

  const m = extractMeasurements(cleanText);

  /* ---- PRIORITY 1: HEIGHTS & DISTANCES ---- */
  if (
    t.includes("height") ||
    t.includes("distance") ||
    /\bangle of (elevation|depression)\b/i.test(ql) ||
    (/\b(tower|lighthouse|cliff|flagstaff|ladder|chimney|shadow)\b/i.test(ql) && m.angles.length > 0)
  ) {
    if (/\b(flagstaff|flagpole|statue|mast)\b/i.test(ql) && /\bsurmounted|top of\b/i.test(ql)) {
      return { svg: svgHdFlagstaff(m), category: "Heights & Distances", badge: "Tower & Flagstaff" };
    }
    if (/\bdepression\b/i.test(ql)) {
      return { svg: svgHdDepression(m), category: "Heights & Distances", badge: "Angle of Depression" };
    }
    if (/\bladder\b/i.test(ql) || (/\bwall\b/i.test(ql) && /\bleaning|rests\b/i.test(ql))) {
      return { svg: svgHdLadderWall(m), category: "Heights & Distances", badge: "Ladder & Wall" };
    }
    if (m.observerH || /\b\d+(?:\.\d+)?\s*(?:m|cm)\s*tall\b/i.test(ql)) {
      return { svg: svgHdObserverHeight(m), category: "Heights & Distances", badge: "Observer Eye-Level" };
    }
    if (/\bopposite sides?\b/i.test(ql)) {
      return { svg: svgHdOppositeSides(m), category: "Heights & Distances", badge: "Opposite Sides" };
    }
    if (/\btwo\s+(?:towers|buildings|poles|pillars)\b/i.test(ql)) {
      return { svg: svgHdTwoTowers(m), category: "Heights & Distances", badge: "Two Towers" };
    }
    if (
      m.angles.length >= 2 ||
      /\b(two points|two ships|two cars|after walking|after moving|moves?\s+\d+|walks?\s+\d+|changes from)\b/i.test(ql)
    ) {
      return { svg: svgHdDoubleSameSide(m), category: "Heights & Distances", badge: "Two-Angle Elevation" };
    }
    return { svg: svgHdSingleElevation(m, cleanText), category: "Heights & Distances", badge: "Angle of Elevation" };
  }

  /* ---- PRIORITY 2: COORDINATE GEOMETRY & LINEAR GRAPHS ---- */
  if (t.includes("coordinate") || t.includes("linear equation")) {
    if (/\|x\s*[-+]\s*\d+\|/i.test(cleanText)) {
      return { svg: svgCoordAbsV(), category: "Graph of Linear Equations", badge: "Modulus Graph" };
    }
    if (/x²\s*\+\s*y²|x\^2\s*\+\s*y\^2/i.test(cleanText)) {
      return { svg: svgCoordCircles(), category: "Coordinate Geometry", badge: "Circles on Plane" };
    }
    const pts = parseCoordinatePoints(cleanText);
    const lines = parseLinearEquations(cleanText);
    if (pts.length >= 2 && lines.length === 0) {
      return { svg: svgCoordExactPoints(pts, cleanText), category: "Coordinate Geometry", badge: "Cartesian Plot" };
    }
    if (lines.length >= 1) {
      return { svg: svgCoordLines(lines), category: "Graph of Linear Equations", badge: "Linear Graph" };
    }
    if (pts.length >= 2) {
      return { svg: svgCoordExactPoints(pts, cleanText), category: "Coordinate Geometry", badge: "Cartesian Plot" };
    }
    return { svg: svgCoordConcept(cleanText), category: "Coordinate Geometry", badge: "Slope & Line Concept" };
  }

  /* ---- PRIORITY 3: ALL 3D MENSURATION ---- */
  // Check creative multi-solid 3D transformations, water displacement, packing, inscribed & comparisons first!
  const transform3D = generate3DTransformationDiagram(cleanText, rawTopic);
  if (transform3D) {
    return transform3D;
  }

  // Check composite & special 3D solids next!
  if ((t.includes("cube") || /\bcube\b/i.test(ql)) && (t.includes("sphere") || /\bsphere\b/i.test(ql)) && /\binscribed|inside|fits\b/i.test(ql)) {
    return { svg: svgCubeInscribedSphere(m), category: "3D Mensuration", badge: "Cube & Inscribed Sphere" };
  }
  if (/\bfrustum\b/i.test(ql) && (t.includes("cone") || /\bcone|bucket\b/i.test(ql))) {
    return { svg: svgFrustumCone(m), category: "3D Mensuration", badge: "Frustum of a Cone" };
  }
  if (/\bhemisphere\b/i.test(ql) && /\bcone\b/i.test(ql) && /\bsurmounted|mounted|toy|ice[- ]?cream|combined\b/i.test(ql)) {
    return { svg: svgConeOnHemisphere(m), category: "3D Mensuration", badge: "Cone on Hemisphere" };
  }
  if (/\bcylinder\b/i.test(ql) && /\bcone\b/i.test(ql) && /\bsurmounted|mounted|tent|rocket|top\b/i.test(ql)) {
    return { svg: svgCylinderWithCone(m), category: "3D Mensuration", badge: "Cylinder & Cone" };
  }
  if (/\bcylinder\b/i.test(ql) && /\bhemispher/i.test(ql) && /\bsurmounted|ends?|capsule|dome\b/i.test(ql)) {
    return { svg: svgCylinderWithHemisphere(m), category: "3D Mensuration", badge: "Cylinder & Hemisphere" };
  }
  if (/\bhollow\b/i.test(ql) && (t.includes("cylinder") || /\bcylinder|pipe\b/i.test(ql))) {
    return { svg: svgHollowCylinder(m), category: "3D Mensuration", badge: "Hollow Cylinder" };
  }
  if (/\b(hollow|shell)\b/i.test(ql) && (t.includes("sphere") || /\bsphere|spherical\b/i.test(ql)) && !t.includes("hemi")) {
    return { svg: svgHollowSphere(m), category: "3D Mensuration", badge: "Spherical Shell" };
  }

  if (t.includes("pyramid") || (heading === "mensuration" && /\bpyramid|tetrahedron\b/i.test(ql))) {
    return { svg: svgPyramid(m, cleanText), category: "3D Mensuration", badge: "Right Regular Pyramid" };
  }
  if (t.includes("prism") || (heading === "mensuration" && /\bprism\b/i.test(ql))) {
    return { svg: svgRightPrism(m, cleanText), category: "3D Mensuration", badge: "Right Prism" };
  }
  if (t.includes("cone") || (heading === "mensuration" && /\bcone\b/i.test(ql))) {
    return { svg: svgCone(m), category: "3D Mensuration", badge: "Right Circular Cone" };
  }
  if (t.includes("hemisphere") || (heading === "mensuration" && /\bhemisphere\b/i.test(ql))) {
    return { svg: svgHemisphere(m), category: "3D Mensuration", badge: "Hemisphere" };
  }
  if (t === "sphere" || (t.includes("sphere") && !t.includes("hemi")) || (heading === "mensuration" && /\bsphere\b/i.test(ql))) {
    return { svg: svgSphere(m), category: "3D Mensuration", badge: "Sphere" };
  }
  if (t.includes("cylinder") || (heading === "mensuration" && /\bcylinder\b/i.test(ql))) {
    return { svg: svgCylinder(m), category: "3D Mensuration", badge: "Right Circular Cylinder" };
  }
  if (t === "cube") {
    return { svg: svgCube(m), category: "3D Mensuration", badge: "Cube" };
  }
  if (t.includes("cuboid") || (heading === "mensuration" && /\bcuboid|cube\b/i.test(ql))) {
    if (/\bcube\b/i.test(ql) && !/\bcuboid|rectangular\s+box|length.*breadth\b/i.test(ql) && !m.breadth) {
      return { svg: svgCube(m), category: "3D Mensuration", badge: "Cube" };
    }
    return { svg: svgCuboid(m), category: "3D Mensuration", badge: "Cuboid" };
  }

  /* ---- PRIORITY 4: GEOMETRY (TANGENTS, CIRCLES, TRIANGLES, QUADS, POLYGONS) ---- */
  if (t.includes("tangent")) {
    if (/\balternate\s+segment\b/i.test(ql) || (/\bchord\b/i.test(ql) && /\bangle\b/i.test(ql) && /\btangent\b/i.test(ql) && !/\btwo\s+tangents\b/i.test(ql))) {
      return { svg: svgAlternateSegment(), category: "Geometry • Tangents", badge: "Alternate Segment" };
    }
    if (/\bcommon\s+tangent|two\s+circles|centres?.*apart|centers?.*apart\b/i.test(ql)) {
      return { svg: svgCommonTangent(m, cleanText), category: "Geometry • Tangents", badge: "Common Tangent" };
    }
    if (/\bsecant\b/i.test(ql)) {
      return { svg: svgSecantTangent(), category: "Geometry • Tangents", badge: "Tangent–Secant" };
    }
    if (/\btwo\s+tangents|pair\s+of\s+tangents|PA\s+and\s+PB|external\s+point.*two|∠AOB|∠APB\b/i.test(ql)) {
      return { svg: svgTangentExternalPair(m), category: "Geometry • Tangents", badge: "Two Equal Tangents" };
    }
    return { svg: svgTangentSingleRadius(m), category: "Geometry • Tangents", badge: "Radius ⊥ Tangent" };
  }

  if (t.includes("chord")) {
    if (/\bcyclic\b/i.test(ql)) {
      return { svg: svgCyclicQuad(), category: "Geometry • Circles", badge: "Cyclic Quadrilateral" };
    }
    if (/\bintersect(?:s|ing)?\b/i.test(ql) && /\bchords?\b/i.test(ql)) {
      return { svg: svgCircleIntersectingChords(), category: "Geometry • Chords", badge: "Intersecting Chords" };
    }
    if (/\bsubtend|central\s+angle|circumference|major\s+arc|minor\s+arc|semicircle\b/i.test(ql)) {
      return { svg: svgCircleCentralInscribed(m), category: "Geometry • Circles", badge: "Central & Inscribed Angle" };
    }
    return { svg: svgCircleChordPerp(m), category: "Geometry • Chords", badge: "Chord & Radius" };
  }

  if (t.includes("congruence") || t.includes("similarity")) {
    if (/\bparallel\b/i.test(ql) || /DE\s*∥\s*BC|DE\s+is\s+parallel/i.test(cleanText)) {
      return { svg: svgTriangleBPT(), category: "Geometry • Similarity", badge: "BPT / Parallel Line" };
    }
    return { svg: svgTwoSimilarTriangles(), category: "Geometry • Similarity", badge: "Similar Triangles" };
  }

  if (t.includes("triangle")) {
    // If vertices are given with coordinates (like 27OS3.Q4: A(0,0), B(8,0), C(4,6)), plot EXACT coordinate triangle!
    const pts = parseCoordinatePoints(cleanText);
    if (pts.length >= 3) {
      return { svg: svgCoordExactPoints(pts, cleanText), category: "Geometry • Triangle", badge: "Coordinate Triangle" };
    }
    if (/\bequilateral\b/i.test(ql)) {
      return { svg: svgEquilateralTriangle(m), category: "Geometry • Triangle", badge: "Equilateral Triangle" };
    }
    if (/\bright[- ]angled|right\s+triangle|hypotenuse\b/i.test(ql)) {
      return { svg: svgRightTriangle(m), category: "Geometry • Triangle", badge: "Right Triangle" };
    }
    if (/\bangle\s+bisector|bisects?\s+∠\b/i.test(ql)) {
      return { svg: svgTriangleAngleBisector(), category: "Geometry • Triangle", badge: "Angle Bisector" };
    }
    if (/\b(centroid|incenter|incentre|circumcenter|circumcentre|orthocenter|orthocentre|median|inradius|circumradius)\b/i.test(ql)) {
      return { svg: svgTriangleCenters(cleanText), category: "Geometry • Triangle", badge: "Triangle Centers" };
    }
    return { svg: svgTriangleGeneral(m), category: "Geometry • Triangle", badge: "Triangle" };
  }

  if (t.includes("quadrilateral")) {
    if (/\bcyclic\b/i.test(ql)) {
      return { svg: svgCyclicQuad(), category: "Geometry • Quadrilaterals", badge: "Cyclic Quadrilateral" };
    }
    if (/\brhombus\b/i.test(ql)) {
      return { svg: svgRhombus2D(m), category: "Geometry • Quadrilaterals", badge: "Rhombus" };
    }
    if (/\btrapezium|trapezoid\b/i.test(ql)) {
      return { svg: svgTrapezium2D(m), category: "Geometry • Quadrilaterals", badge: "Trapezium" };
    }
    return { svg: svgParallelogram2D(m), category: "Geometry • Quadrilaterals", badge: "Parallelogram" };
  }

  if (t.includes("polygon")) {
    return { svg: svgRegularPolygon(cleanText), category: "Geometry • Polygons", badge: "Regular Polygon" };
  }

  /* ---- PRIORITY 5: 2D MENSURATION ---- */
  if (t === "square") {
    return { svg: svgSquare2D(m), category: "2D Mensuration", badge: "Square" };
  }
  if (t === "rectangle") {
    return { svg: svgRectangle2D(m), category: "2D Mensuration", badge: "Rectangle" };
  }
  if (t === "trapezium") {
    return { svg: svgTrapezium2D(m), category: "2D Mensuration", badge: "Trapezium" };
  }
  if (t === "circle") {
    if (/\bconcentric|ring|annulus|path\s+around\b/i.test(ql)) {
      return { svg: svgConcentricCircles(m), category: "2D Mensuration", badge: "Concentric Circles" };
    }
    if (/\bsector|arc\s+length|quadrant\b/i.test(ql)) {
      return { svg: svgCircleSector(m), category: "2D Mensuration", badge: "Circular Sector" };
    }
    return { svg: svgCircle2D(m), category: "2D Mensuration", badge: "Circle" };
  }

  return null;
}

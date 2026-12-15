/**
 * src/utils/mathDiagram3DTransforms.js
 *
 * Creative, side-by-side 3D Mensuration transformation, reformation, water-displacement,
 * packing, and comparative SVG diagram engine for SSC CGL Quantitative Aptitude.
 * Renders BEFORE → TRANSFORMATION → AFTER visual comparisons with shaded 3D solids,
 * extracted per-solid dimensions, highlighted unknowns, and volume conservation equations.
 */

const C = {
  ink: "var(--diag-ink, #1e293b)",
  muted: "var(--diag-muted, #64748b)",
  grid: "var(--diag-grid, #e2e8f0)",
  bg: "var(--diag-bg, #ffffff)",
  accent: "var(--diag-accent, #4f46e5)",
  accentFill: "var(--diag-accent-fill, rgba(99, 102, 241, 0.14))",
  accentFill2: "var(--diag-accent-fill2, rgba(99, 102, 241, 0.24))",
  emerald: "var(--diag-emerald, #059669)",
  emeraldFill: "var(--diag-emerald-fill, rgba(16, 185, 129, 0.14))",
  amber: "var(--diag-amber, #d97706)",
  rose: "var(--diag-rose, #e11d48)",
  sky: "var(--diag-sky, #0284c7)",
  skyFill: "var(--diag-sky-fill, rgba(14, 165, 233, 0.22))",
};

let _gradCounter = 0;
function nextId(prefix) {
  _gradCounter = (_gradCounter + 1) % 100000;
  return `${prefix}_${_gradCounter}`;
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapWideSvg(inner, width = 436, height = 232) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="auto" preserveAspectRatio="xMidYMid meet" style="display:block;overflow:visible;font-family:system-ui,-apple-system,sans-serif;">${inner}</svg>`;
}

const SHAPE_META = {
  sphere: { label: "Sphere", plural: "Spheres", volFormula: "⁴⁄₃πr³", volBig: "⁴⁄₃πR³" },
  hemisphere: { label: "Hemisphere", plural: "Hemispheres", volFormula: "⅔πr³", volBig: "⅔πR³" },
  cylinder: { label: "Cylinder", plural: "Cylinders", volFormula: "πr²h", volBig: "πR²H" },
  wire: { label: "Wire", plural: "Wires", volFormula: "πr²L", volBig: "πr²L" },
  cone: { label: "Cone", plural: "Cones", volFormula: "⅓πr²h", volBig: "⅓πR²H" },
  cube: { label: "Cube", plural: "Cubes", volFormula: "a³", volBig: "A³" },
  cuboid: { label: "Cuboid", plural: "Cuboids", volFormula: "l×b×h", volBig: "L×B×H" },
  pyramid: { label: "Pyramid", plural: "Pyramids", volFormula: "⅓Bh", volBig: "⅓BH" },
};

function detectShapeInText(clause, fallback = null) {
  if (!clause) return fallback;
  const s = clause.toLowerCase();
  if (/\bhemispher/i.test(s)) return "hemisphere";
  if (/\b(?:wire|cylindrical\s+rod)\b/i.test(s)) return "wire";
  if (/\b(?:cylinder|cylindrical|tub|pipe|vessel|drum)\b/i.test(s)) return "cylinder";
  if (/\b(?:cone|cones|conical)\b/i.test(s)) return "cone";
  if (/\b(?:sphere|spheres|spherical|ball|balls|marble|bullets?|lead\s+shots?|stones?)\b/i.test(s)) return "sphere";
  if (/\b(?:cuboid|rectangular\s+(?:box|tank|aquarium|fish\s+tank|block|bar|vessel|slab|container)|aquarium|fish\s+tank)\b/i.test(s)) {
    return "cuboid";
  }
  if (/\b(?:cube|cubes|cubical)\b/i.test(s)) return "cube";
  if (/\bpyramid\b/i.test(s)) return "pyramid";
  return fallback;
}

function extractClauseDims(clause) {
  if (!clause) return {};
  const s = clause;
  const pick = (re) => {
    const m = s.match(re);
    if (!m) return null;
    const val = m[1];
    const unit = m[2] ? ` ${m[2]}` : "";
    return `${val}${unit}`.trim();
  };

  const dim3 = s.match(
    /(\d+(?:\.\d+)?)\s*(?:cm|m|mm)?\s*[×x]\s*(\d+(?:\.\d+)?)\s*(?:cm|m|mm)?\s*[×x]\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i
  );
  const dim2 = !dim3
    ? s.match(/(\d+(?:\.\d+)?)\s*(?:cm|m|mm)?\s*[×x]\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i)
    : null;

  let radius =
    pick(/(?:base\s+)?radius\s*(?:of\s+[^0-9]{0,18})?(?:is|=|of)?\s*(\d+(?:\.\d+)?(?:√\d+)?)\s*(cm|m|mm)?/i) ||
    pick(/\br\s*=\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i);

  const diameter = pick(/diameter\s*(?:of\s+[^0-9]{0,18})?(?:is|=|of)?\s*(\d+(?:\.\d+)?(?:√\d+)?)\s*(cm|m|mm)?/i);
  if (!radius && diameter) {
    const num = parseFloat(diameter);
    const unit = diameter.replace(/^[\d.]+/, "").trim();
    if (Number.isFinite(num)) {
      const half = Math.round((num / 2) * 1000) / 1000;
      radius = unit ? `${half} ${unit}` : `${half}`;
    }
  }

  const height =
    pick(/(?:vertical\s+|perpendicular\s+)?height\s*(?:of\s+[^0-9]{0,18})?(?:is|=|of)?\s*(\d+(?:\.\d+)?(?:√\d+)?)\s*(cm|m|mm)?/i) ||
    pick(/\bh\s*=\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i);

  const length =
    (dim3 && `${dim3[1]}${dim3[4] ? ` ${dim3[4]}` : ""}`) ||
    (dim2 && `${dim2[1]}${dim2[3] ? ` ${dim2[3]}` : ""}`) ||
    pick(/\blength\s*(?:is|=|of)?\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i);

  const breadth =
    (dim3 && `${dim3[2]}${dim3[4] ? ` ${dim3[4]}` : ""}`) ||
    (dim2 && `${dim2[2]}${dim2[3] ? ` ${dim2[3]}` : ""}`) ||
    pick(/\b(?:breadth|width)\s*(?:is|=|of)?\s*(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i);

  const boxHeight = dim3 ? `${dim3[3]}${dim3[4] ? ` ${dim3[4]}` : ""}` : height;

  const side =
    pick(/(?:side|edge)\s*(?:length\s*)?(?:is|=|of)?\s*(\d+(?:\.\d+)?(?:√\d+)?)\s*(cm|m|mm)?/i);

  // Explicit small-solid count like "8 cones", "5 spherical stones", "10 metal spheres", "two identical cones"
  let count = null;
  const wordCountMap = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const numCountMatch = s.match(
    /\b(\d+|two|three|four|five|six|seven|eight|nine|ten)\s+(?:identical\s+|equal\s+|small(?:er)?\s+|solid\s+|metal(?:lic)?\s+|spherical\s+|iron\s+|lead\s+){0,2}(?:cones?|spheres?|hemispheres?|cubes?|balls?|stones?|bullets?|shots?|cylinders?)\b/i
  );
  if (numCountMatch) {
    const rawC = numCountMatch[1].toLowerCase();
    count = wordCountMap[rawC] || Number(rawC) || null;
  }

  return {
    radius,
    diameter,
    height: boxHeight,
    length,
    breadth,
    side,
    count,
  };
}

function detectAskedProperty(questionTail) {
  const q = (questionTail || "").toLowerCase();
  if (/\b(how\s+many|number\s+of\s+(?:small|smaller|solid|such|identical)?\s*(?:cones?|spheres?|cubes?|balls?|bullets?|tiles?|cylinders?))\b/i.test(q)) {
    return "count";
  }
  if (/\b(water\s+level|rise\s+in|rises?\s+by|level\s+(?:rise|rises|will\s+rise))\b/i.test(q)) {
    return "rise";
  }
  if (/\b(length\s+of\s+the\s+wire|length\s+of\s+wire|how\s+long)\b/i.test(q)) {
    return "length";
  }
  if (/\b(height|depth|altitude)\b/i.test(q)) {
    return "height";
  }
  if (/\b(radius|diameter)\b/i.test(q)) {
    return "radius";
  }
  if (/\b(third\s+dimension|breadth|width|length)\b/i.test(q)) {
    return "dimension";
  }
  if (/\b(side|edge)\b/i.test(q)) {
    return "side";
  }
  if (/\b(ratio)\b/i.test(q)) {
    return "ratio";
  }
  if (/\b(unoccupied|empty\s+space|not\s+occupied|remaining|outside)\b/i.test(q)) {
    return "remaining";
  }
  return null;
}

/**
 * Shared 3D shading gradients so Source (indigo/slate) and Target (emerald/teal) solids look crisp in light & dark modes.
 */
function build3DDefs(gid) {
  return `
    <defs>
      <radialGradient id="${gid}_srcSphere" cx="35%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#818cf8" stop-opacity="0.58"/>
        <stop offset="55%" stop-color="#6366f1" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="#3730a3" stop-opacity="0.34"/>
      </radialGradient>
      <radialGradient id="${gid}_dstSphere" cx="35%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#34d399" stop-opacity="0.58"/>
        <stop offset="55%" stop-color="#10b981" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="#065f46" stop-opacity="0.34"/>
      </radialGradient>
      <linearGradient id="${gid}_srcBody" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#4f46e5" stop-opacity="0.28"/>
        <stop offset="32%" stop-color="#818cf8" stop-opacity="0.14"/>
        <stop offset="78%" stop-color="#4f46e5" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#312e81" stop-opacity="0.34"/>
      </linearGradient>
      <linearGradient id="${gid}_dstBody" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#059669" stop-opacity="0.28"/>
        <stop offset="32%" stop-color="#34d399" stop-opacity="0.14"/>
        <stop offset="78%" stop-color="#059669" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#064e3b" stop-opacity="0.34"/>
      </linearGradient>
      <linearGradient id="${gid}_molten" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#f59e0b"/>
        <stop offset="50%" stop-color="#ea580c"/>
        <stop offset="100%" stop-color="#10b981"/>
      </linearGradient>
      <linearGradient id="${gid}_water" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.36"/>
        <stop offset="100%" stop-color="#0284c7" stop-opacity="0.24"/>
      </linearGradient>
      <linearGradient id="${gid}_waterRise" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.58"/>
        <stop offset="100%" stop-color="#0284c7" stop-opacity="0.38"/>
      </linearGradient>
      <marker id="${gid}_arrowWarm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#ea580c"/>
      </marker>
      <marker id="${gid}_arrowSky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${C.sky}"/>
      </marker>
      <marker id="${gid}_arrowAccent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${C.accent}"/>
      </marker>
    </defs>
  `;
}

/**
 * Renders a shaded 3D mini-solid centered around (cx, cy) inside a comparison panel.
 */
function renderMiniSolid(shape, cx, cy, opts) {
  const { role = "src", gid, dims = {}, ask = null, isPlural = false, explicitCount = null } = opts;
  const strokeCol = role === "src" ? C.accent : C.emerald;
  const sphereGrad = `url(#${gid}_${role === "src" ? "srcSphere" : "dstSphere"})`;
  const bodyGrad = `url(#${gid}_${role === "src" ? "srcBody" : "dstBody"})`;
  const topFill = role === "src" ? "rgba(99, 102, 241, 0.28)" : "rgba(16, 185, 129, 0.28)";
  const sideFill = role === "src" ? "rgba(79, 70, 229, 0.22)" : "rgba(5, 150, 105, 0.22)";

  const dimColor = (field) => (ask === field ? C.rose : strokeCol);

  if (shape === "sphere") {
    const rText =
      ask === "radius"
        ? `${role === "src" ? "R" : "r"} = ?`
        : dims.radius
          ? `${role === "src" ? "R" : "r"} = ${dims.radius}`
          : role === "src"
            ? "R"
            : "r";

    if (isPlural || (explicitCount && explicitCount > 1)) {
      const badge = ask === "count" ? "n = ?" : explicitCount ? `${explicitCount}×` : "n×";
      return `
        <g>
          <circle cx="${cx - 24}" cy="${cy - 12}" r="18" fill="${sphereGrad}" stroke="${C.ink}" stroke-width="1.5"/>
          <ellipse cx="${cx - 24}" cy="${cy - 12}" rx="18" ry="5.5" fill="none" stroke="${strokeCol}" stroke-width="0.9" stroke-dasharray="2.5 2"/>
          <circle cx="${cx + 16}" cy="${cy - 14}" r="18" fill="${sphereGrad}" stroke="${C.ink}" stroke-width="1.5"/>
          <ellipse cx="${cx + 16}" cy="${cy - 14}" rx="18" ry="5.5" fill="none" stroke="${strokeCol}" stroke-width="0.9" stroke-dasharray="2.5 2"/>
          <circle cx="${cx - 4}" cy="${cy + 16}" r="18" fill="${sphereGrad}" stroke="${C.ink}" stroke-width="1.6"/>
          <ellipse cx="${cx - 4}" cy="${cy + 16}" rx="18" ry="5.5" fill="none" stroke="${strokeCol}" stroke-width="1"/>
          <line x1="${cx - 4}" y1="${cy + 16}" x2="${cx + 14}" y2="${cy + 16}" stroke="${dimColor("radius")}" stroke-width="1.6"/>
          <circle cx="${cx - 4}" cy="${cy + 16}" r="2" fill="${C.ink}"/>
          <text x="${cx + 30}" y="${cy + 20}" text-anchor="start" fill="${dimColor("radius")}" font-size="10.5" font-weight="700">${esc(rText)}</text>
          <rect x="${cx + 22}" y="${cy - 44}" width="38" height="17" rx="5" fill="${ask === "count" ? "rgba(225,29,72,0.14)" : topFill}" stroke="${ask === "count" ? C.rose : strokeCol}" stroke-width="1"/>
          <text x="${cx + 41}" y="${cy - 32}" text-anchor="middle" fill="${ask === "count" ? C.rose : strokeCol}" font-size="10.5" font-weight="800">${esc(badge)}</text>
        </g>
      `;
    }

    const R = 38;
    return `
      <g>
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="${sphereGrad}" stroke="${C.ink}" stroke-width="1.8"/>
        <ellipse cx="${cx - 12}" cy="${cy - 14}" rx="10" ry="6" fill="#ffffff" fill-opacity="0.32" transform="rotate(-24 ${cx - 12} ${cy - 14})"/>
        <path d="M ${cx - R} ${cy} A ${R} 12 0 0 1 ${cx + R} ${cy}" stroke="${C.muted}" stroke-opacity="0.5" stroke-width="1.1" stroke-dasharray="3.5 2.5" fill="none"/>
        <path d="M ${cx - R} ${cy} A ${R} 12 0 0 0 ${cx + R} ${cy}" stroke="${strokeCol}" stroke-width="1.3" fill="none"/>
        <circle cx="${cx}" cy="${cy}" r="2.6" fill="${C.ink}"/>
        <line x1="${cx}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="${dimColor("radius")}" stroke-width="1.9"/>
        <text x="${cx + 19}" y="${cy - 6}" text-anchor="middle" fill="${dimColor("radius")}" font-size="11" font-weight="800">${esc(rText)}</text>
      </g>
    `;
  }

  if (shape === "hemisphere") {
    const rText =
      ask === "radius"
        ? `${role === "src" ? "R" : "r"} = ?`
        : dims.radius
          ? `${role === "src" ? "R" : "r"} = ${dims.radius}`
          : role === "src"
            ? "R"
            : "r";
    const R = 40;
    const topY = cy - 12;
    return `
      <g>
        <path d="M ${cx - R} ${topY} A ${R} ${R} 0 0 0 ${cx + R} ${topY} Z" fill="${sphereGrad}" stroke="${C.ink}" stroke-width="1.8"/>
        <ellipse cx="${cx}" cy="${topY}" rx="${R}" ry="12" fill="${topFill}" stroke="${C.ink}" stroke-width="1.7"/>
        <circle cx="${cx}" cy="${topY}" r="2.5" fill="${C.ink}"/>
        <line x1="${cx}" y1="${topY}" x2="${cx + R}" y2="${topY}" stroke="${dimColor("radius")}" stroke-width="1.8"/>
        <text x="${cx + 19}" y="${topY - 6}" text-anchor="middle" fill="${dimColor("radius")}" font-size="10.8" font-weight="800">${esc(rText)}</text>
        <line x1="${cx}" y1="${topY}" x2="${cx}" y2="${topY + R}" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="3 2.5"/>
      </g>
    `;
  }

  if (shape === "cylinder") {
    const rText =
      ask === "radius"
        ? "r = ?"
        : dims.radius
          ? `r = ${dims.radius}`
          : "r";
    const hText =
      ask === "height"
        ? "h = ?"
        : dims.height
          ? `h = ${dims.height}`
          : "h";
    const rx = 28;
    const ry = 9;
    const topY = cy - 34;
    const botY = cy + 34;
    return `
      <g>
        <path d="M ${cx - rx} ${topY} L ${cx - rx} ${botY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${botY} L ${cx + rx} ${topY} Z" fill="${bodyGrad}" stroke="none"/>
        <ellipse cx="${cx}" cy="${topY}" rx="${rx}" ry="${ry}" fill="${topFill}" stroke="${C.ink}" stroke-width="1.7"/>
        <line x1="${cx - rx}" y1="${topY}" x2="${cx - rx}" y2="${botY}" stroke="${C.ink}" stroke-width="1.7"/>
        <line x1="${cx + rx}" y1="${topY}" x2="${cx + rx}" y2="${botY}" stroke="${C.ink}" stroke-width="1.7"/>
        <path d="M ${cx - rx} ${botY} A ${rx} ${ry} 0 0 1 ${cx + rx} ${botY}" stroke="${C.muted}" stroke-opacity="0.5" stroke-width="1.1" stroke-dasharray="3.5 2.5" fill="none"/>
        <path d="M ${cx - rx} ${botY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${botY}" stroke="${C.ink}" stroke-width="1.7" fill="none"/>
        <line x1="${cx}" y1="${topY}" x2="${cx}" y2="${botY}" stroke="${C.muted}" stroke-opacity="0.4" stroke-width="1" stroke-dasharray="3 2.5"/>
        <circle cx="${cx}" cy="${topY}" r="2.2" fill="${C.ink}"/>
        <line x1="${cx}" y1="${topY}" x2="${cx + rx}" y2="${topY}" stroke="${dimColor("radius")}" stroke-width="1.8"/>
        <text x="${cx + 12}" y="${topY - 12}" text-anchor="middle" fill="${dimColor("radius")}" font-size="10.5" font-weight="800">${esc(rText)}</text>
        <line x1="${cx + rx + 9}" y1="${topY}" x2="${cx + rx + 9}" y2="${botY}" stroke="${dimColor("height")}" stroke-width="1.5"/>
        <line x1="${cx + rx + 5}" y1="${topY}" x2="${cx + rx + 13}" y2="${topY}" stroke="${dimColor("height")}" stroke-width="1.4"/>
        <line x1="${cx + rx + 5}" y1="${botY}" x2="${cx + rx + 13}" y2="${botY}" stroke="${dimColor("height")}" stroke-width="1.4"/>
        <text x="${cx + rx + 15}" y="${cy + 4}" text-anchor="start" fill="${dimColor("height")}" font-size="11" font-weight="800">${esc(hText)}</text>
      </g>
    `;
  }

  if (shape === "wire") {
    const rText = ask === "radius" ? "r = ?" : dims.radius ? `r = ${dims.radius}` : "r";
    const lText = ask === "length" ? "L = ?" : dims.length ? `L = ${dims.length}` : "L";
    const x1 = cx - 44;
    const x2 = cx + 44;
    const wy = cy;
    const rr = 10;
    return `
      <g>
        <path d="M ${x1} ${wy - rr} L ${x2} ${wy - rr} A 5 ${rr} 0 0 1 ${x2} ${wy + rr} L ${x1} ${wy + rr} Z" fill="${bodyGrad}" stroke="${C.ink}" stroke-width="1.6"/>
        <ellipse cx="${x1}" cy="${wy}" rx="5" ry="${rr}" fill="${topFill}" stroke="${C.ink}" stroke-width="1.6"/>
        <line x1="${x1}" y1="${wy}" x2="${x1}" y2="${wy - rr}" stroke="${dimColor("radius")}" stroke-width="1.6"/>
        <text x="${x1}" y="${wy - rr - 8}" text-anchor="middle" fill="${dimColor("radius")}" font-size="10.2" font-weight="800">${esc(rText)}</text>
        <line x1="${x1}" y1="${wy + rr + 14}" x2="${x2}" y2="${wy + rr + 14}" stroke="${dimColor("length")}" stroke-width="1.5"/>
        <line x1="${x1}" y1="${wy + rr + 10}" x2="${x1}" y2="${wy + rr + 18}" stroke="${dimColor("length")}" stroke-width="1.4"/>
        <line x1="${x2}" y1="${wy + rr + 10}" x2="${x2}" y2="${wy + rr + 18}" stroke="${dimColor("length")}" stroke-width="1.4"/>
        <text x="${cx}" y="${wy + rr + 28}" text-anchor="middle" fill="${dimColor("length")}" font-size="10.8" font-weight="800">${esc(lText)}</text>
      </g>
    `;
  }

  if (shape === "cone") {
    const rText = ask === "radius" ? "r = ?" : dims.radius ? `r = ${dims.radius}` : "r";
    const hText = ask === "height" ? "h = ?" : dims.height ? `h = ${dims.height}` : "h";

    if (isPlural || (explicitCount && explicitCount > 1)) {
      const badge = ask === "count" ? "n = ?" : explicitCount ? `${explicitCount}×` : "n×";
      const drawTinyCone = (tx, ty) => `
        <polygon points="${tx},${ty - 24} ${tx - 15},${ty + 12} ${tx + 15},${ty + 12}" fill="${bodyGrad}" stroke="none"/>
        <line x1="${tx}" y1="${ty - 24}" x2="${tx - 15}" y2="${ty + 12}" stroke="${C.ink}" stroke-width="1.4"/>
        <line x1="${tx}" y1="${ty - 24}" x2="${tx + 15}" y2="${ty + 12}" stroke="${C.ink}" stroke-width="1.4"/>
        <ellipse cx="${tx}" cy="${ty + 12}" rx="15" ry="4.5" fill="${topFill}" stroke="${C.ink}" stroke-width="1.4"/>
      `;
      return `
        <g>
          ${drawTinyCone(cx - 26, cy - 6)}
          ${drawTinyCone(cx + 16, cy - 8)}
          ${drawTinyCone(cx - 4, cy + 12)}
          <rect x="${cx + 18}" y="${cy - 44}" width="40" height="17" rx="5" fill="${ask === "count" ? "rgba(225,29,72,0.14)" : topFill}" stroke="${ask === "count" ? C.rose : strokeCol}" stroke-width="1"/>
          <text x="${cx + 38}" y="${cy - 32}" text-anchor="middle" fill="${ask === "count" ? C.rose : strokeCol}" font-size="10.5" font-weight="800">${esc(badge)}</text>
          <text x="${cx}" y="${cy + 39}" text-anchor="middle" fill="${strokeCol}" font-size="10" font-weight="700">${esc(rText)} · ${esc(hText)}</text>
        </g>
      `;
    }

    const rx = 32;
    const apexY = cy - 38;
    const baseY = cy + 30;
    return `
      <g>
        <polygon points="${cx},${apexY} ${cx - rx},${baseY} ${cx + rx},${baseY}" fill="${bodyGrad}" stroke="none"/>
        <line x1="${cx}" y1="${apexY}" x2="${cx - rx}" y2="${baseY}" stroke="${C.ink}" stroke-width="1.8"/>
        <line x1="${cx}" y1="${apexY}" x2="${cx + rx}" y2="${baseY}" stroke="${C.ink}" stroke-width="1.8"/>
        <path d="M ${cx - rx} ${baseY} A ${rx} 9.5 0 0 1 ${cx + rx} ${baseY}" stroke="${C.muted}" stroke-opacity="0.5" stroke-width="1.1" stroke-dasharray="3.5 2.5" fill="none"/>
        <path d="M ${cx - rx} ${baseY} A ${rx} 9.5 0 0 0 ${cx + rx} ${baseY}" stroke="${C.ink}" stroke-width="1.8" fill="${topFill}"/>
        <line x1="${cx}" y1="${apexY}" x2="${cx}" y2="${baseY}" stroke="${dimColor("height")}" stroke-width="1.6" stroke-dasharray="3.5 2.5"/>
        <polyline points="${cx},${baseY - 7} ${cx + 7},${baseY - 7} ${cx + 7},${baseY}" fill="none" stroke="${dimColor("height")}" stroke-width="1.1"/>
        <text x="${cx - 7}" y="${cy + 2}" text-anchor="end" fill="${dimColor("height")}" font-size="10.8" font-weight="800">${esc(hText)}</text>
        <circle cx="${cx}" cy="${baseY}" r="2.2" fill="${C.ink}"/>
        <line x1="${cx}" y1="${baseY}" x2="${cx + rx}" y2="${baseY}" stroke="${dimColor("radius")}" stroke-width="1.8"/>
        <text x="${cx + 16}" y="${baseY + 18}" text-anchor="middle" fill="${dimColor("radius")}" font-size="10.5" font-weight="800">${esc(rText)}</text>
      </g>
    `;
  }

  if (shape === "cube") {
    const aText = ask === "side" ? "a = ?" : dims.side ? `a = ${dims.side}` : "a";
    if (isPlural || (explicitCount && explicitCount > 1)) {
      const badge = ask === "count" ? "N = ?" : explicitCount ? `${explicitCount}×` : "N×";
      const miniCube = (x, y, s) => `
        <rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${bodyGrad}" stroke="${C.ink}" stroke-width="1.2"/>
        <polygon points="${x},${y} ${x + 8},${y - 6} ${x + s + 8},${y - 6} ${x + s},${y}" fill="${topFill}" stroke="${C.ink}" stroke-width="1.2"/>
        <polygon points="${x + s},${y} ${x + s + 8},${y - 6} ${x + s + 8},${y + s - 6} ${x + s},${y + s}" fill="${sideFill}" stroke="${C.ink}" stroke-width="1.2"/>
      `;
      return `
        <g>
          ${miniCube(cx - 28, cy - 14, 20)}
          ${miniCube(cx - 8, cy - 14, 20)}
          ${miniCube(cx - 28, cy + 6, 20)}
          ${miniCube(cx - 8, cy + 6, 20)}
          <rect x="${cx + 18}" y="${cy - 44}" width="40" height="17" rx="5" fill="${ask === "count" ? "rgba(225,29,72,0.14)" : topFill}" stroke="${ask === "count" ? C.rose : strokeCol}" stroke-width="1"/>
          <text x="${cx + 38}" y="${cy - 32}" text-anchor="middle" fill="${ask === "count" ? C.rose : strokeCol}" font-size="10.5" font-weight="800">${esc(badge)}</text>
          <text x="${cx - 4}" y="${cy + 40}" text-anchor="middle" fill="${dimColor("side")}" font-size="10.5" font-weight="800">${esc(aText)}</text>
        </g>
      `;
    }

    const s = 48;
    const x = cx - 32;
    const y = cy - 12;
    return `
      <g>
        <path d="M ${x} ${y + s} L ${x + 18} ${y + s - 14} M ${x + 18} ${y + s - 14} L ${x + s + 18} ${y + s - 14} M ${x + 18} ${y + s - 14} L ${x + 18} ${y - 14}" stroke="${C.muted}" stroke-opacity="0.4" stroke-width="1.1" stroke-dasharray="3 2.5" fill="none"/>
        <rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${bodyGrad}" stroke="${C.ink}" stroke-width="1.6"/>
        <polygon points="${x},${y} ${x + 18},${y - 14} ${x + s + 18},${y - 14} ${x + s},${y}" fill="${topFill}" stroke="${C.ink}" stroke-width="1.6"/>
        <polygon points="${x + s},${y} ${x + s + 18},${y - 14} ${x + s + 18},${y + s - 14} ${x + s},${y + s}" fill="${sideFill}" stroke="${C.ink}" stroke-width="1.6"/>
        <text x="${x + s / 2}" y="${y + s + 15}" text-anchor="middle" fill="${dimColor("side")}" font-size="10.8" font-weight="800">${esc(aText)}</text>
      </g>
    `;
  }

  // Default: Cuboid
  const lText = dims.length ? `l=${dims.length}` : "l";
  const bText = dims.breadth ? `b=${dims.breadth}` : "b";
  const hText = ask === "height" ? "h=?" : dims.height ? `h=${dims.height}` : "h";
  const w = 64;
  const h = 38;
  const x = cx - 40;
  const y = cy - 8;
  return `
    <g>
      <path d="M ${x} ${y + h} L ${x + 18} ${y + h - 14} M ${x + 18} ${y + h - 14} L ${x + w + 18} ${y + h - 14} M ${x + 18} ${y + h - 14} L ${x + 18} ${y - 14}" stroke="${C.muted}" stroke-opacity="0.4" stroke-width="1.1" stroke-dasharray="3 2.5" fill="none"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bodyGrad}" stroke="${C.ink}" stroke-width="1.6"/>
      <polygon points="${x},${y} ${x + 18},${y - 14} ${x + w + 18},${y - 14} ${x + w},${y}" fill="${topFill}" stroke="${C.ink}" stroke-width="1.6"/>
      <polygon points="${x + w},${y} ${x + w + 18},${y - 14} ${x + w + 18},${y + h - 14} ${x + w},${y + h}" fill="${sideFill}" stroke="${C.ink}" stroke-width="1.6"/>
      <text x="${x + w / 2}" y="${y + h + 15}" text-anchor="middle" fill="${C.ink}" font-size="9.8" font-weight="700">${esc(lText)}</text>
      <text x="${x - 5}" y="${y + h / 2 + 3}" text-anchor="end" fill="${dimColor("height")}" font-size="10" font-weight="800">${esc(hText)}</text>
      <text x="${x + w + 16}" y="${y + h + 5}" text-anchor="start" fill="${strokeCol}" font-size="9.5" font-weight="700">${esc(bText)}</text>
    </g>
  `;
}

/**
 * 1. Creative Melting / Recasting / Reformation Side-by-Side Comparison SVG
 */
function buildMeltRecastSvg({ srcShape, dstShape, srcDims, dstDims, ask, isCountQuestion, srcCount, dstCount, verbLabel }) {
  const gid = nextId("m3d");
  const srcMeta = SHAPE_META[srcShape] || SHAPE_META.sphere;
  const dstMeta = SHAPE_META[dstShape] || SHAPE_META.cylinder;

  const isTargetPlural = isCountQuestion || (dstCount && dstCount > 1);
  const isSourcePlural = Boolean(srcCount && srcCount > 1 && !isTargetPlural);

  const srcTitle = isSourcePlural ? `${srcCount}× ${srcMeta.plural}` : srcMeta.label;
  const dstTitle = isCountQuestion
    ? `n × ${dstMeta.plural}`
    : dstCount && dstCount > 1
      ? `${dstCount}× ${dstMeta.plural}`
      : dstMeta.label;

  // Determine which side owns the unknown '?'
  const srcAsk = ask === "radius" && !srcDims.radius && dstDims.radius ? "radius" : null;
  const dstAsk = srcAsk ? null : ask;

  const volLeft = isSourcePlural ? `${srcCount}·${srcMeta.volBig}` : srcMeta.volBig;
  const volRight = isCountQuestion
    ? `n × ${dstMeta.volFormula}`
    : dstCount && dstCount > 1
      ? `${dstCount} × ${dstMeta.volFormula}`
      : dstMeta.volFormula;
  const bridgeFormula = isCountQuestion ? "V₁ = n × V₂" : "V₁ = V₂";

  return wrapWideSvg(`
    ${build3DDefs(gid)}
    <!-- Left Panel: Source Solid -->
    <rect x="8" y="10" width="166" height="176" rx="14" fill="${C.accentFill}" fill-opacity="0.38" stroke="${C.accent}" stroke-opacity="0.28" stroke-width="1.2"/>
    <text x="91" y="28" text-anchor="middle" fill="${C.accent}" font-size="9.8" font-weight="800" letter-spacing="0.06em">BEFORE · ${esc(srcTitle.toUpperCase())}</text>
    ${renderMiniSolid(srcShape, 84, 102, {
      role: "src",
      gid,
      dims: srcDims,
      ask: srcAsk,
      isPlural: isSourcePlural,
      explicitCount: srcCount,
    })}
    <text x="91" y="176" text-anchor="middle" fill="${C.muted}" font-size="10" font-weight="700">V₁ = ${esc(volLeft)}</text>

    <!-- Center Creative Reformation Bridge -->
    <g>
      <!-- Subtle molten thermal waves -->
      <path d="M 205 62 Q 209 55 205 49" fill="none" stroke="#f59e0b" stroke-width="1.3" stroke-linecap="round" opacity="0.75"/>
      <path d="M 218 58 Q 222 51 218 45" fill="none" stroke="#ea580c" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>
      <path d="M 231 62 Q 235 55 231 49" fill="none" stroke="#f59e0b" stroke-width="1.3" stroke-linecap="round" opacity="0.75"/>
      <!-- Glowing reform flow arrow -->
      <path d="M 182 98 C 198 84, 238 84, 251 98" fill="none" stroke="url(#${gid}_molten)" stroke-width="3" stroke-linecap="round" marker-end="url(#${gid}_arrowWarm)"/>
      <text x="218" y="79" text-anchor="middle" fill="${C.amber}" font-size="8.6" font-weight="800" letter-spacing="0.05em">${esc(verbLabel)}</text>
      <!-- Conservation Equation Pill -->
      <rect x="181" y="110" width="74" height="22" rx="7" fill="rgba(245, 158, 11, 0.14)" stroke="${C.amber}" stroke-opacity="0.55" stroke-width="1.1"/>
      <text x="218" y="124.5" text-anchor="middle" fill="${C.amber}" font-size="10.2" font-weight="800">${esc(bridgeFormula)}</text>
      <text x="218" y="146" text-anchor="middle" fill="${C.muted}" font-size="8.5" font-weight="600">Volume</text>
      <text x="218" y="157" text-anchor="middle" fill="${C.muted}" font-size="8.5" font-weight="600">Conserved</text>
    </g>

    <!-- Right Panel: Target Solid -->
    <rect x="262" y="10" width="166" height="176" rx="14" fill="${C.emeraldFill}" fill-opacity="0.4" stroke="${C.emerald}" stroke-opacity="0.28" stroke-width="1.2"/>
    <text x="345" y="28" text-anchor="middle" fill="${C.emerald}" font-size="9.8" font-weight="800" letter-spacing="0.06em">AFTER · ${esc(dstTitle.toUpperCase())}</text>
    ${renderMiniSolid(dstShape, 336, 102, {
      role: "dst",
      gid,
      dims: dstDims,
      ask: dstAsk,
      isPlural: isTargetPlural,
      explicitCount: dstCount,
    })}
    <text x="345" y="176" text-anchor="middle" fill="${C.muted}" font-size="10" font-weight="700">V₂ = ${esc(volRight)}</text>

    <!-- Bottom Conservation Formula Bar -->
    <rect x="34" y="197" width="368" height="26" rx="8" fill="var(--diag-grid, #e2e8f0)" fill-opacity="0.45"/>
    <text x="218" y="214" text-anchor="middle" fill="${C.ink}" font-size="10.8" font-weight="700">Equate Volumes:  ${esc(volLeft)}  =  ${esc(volRight)}</text>
  `);
}

/**
 * 2. Creative Water / Liquid Displacement Before-vs-After Tank SVG
 */
function buildWaterDisplacementSvg({ solidShape, containerShape, solidDims, containerDims, solidCount, ask, cleanText }) {
  const gid = nextId("w3d");
  const isCuboidTank = containerShape === "cuboid";
  const isOil = /\boil\b/i.test(cleanText);
  const liquidWord = isOil ? "Oil" : "Water";
  const solidMeta = SHAPE_META[solidShape] || SHAPE_META.sphere;
  const countPrefix = solidCount && solidCount > 1 ? `${solidCount}× ` : "";
  const solidLabel = `${countPrefix}${solidShape === "hemisphere" ? "Hemisphere" : solidMeta.label}`;

  // Extract explicit rise if given (e.g. "oil rises by 3 cm")
  const riseMatch = cleanText.match(/(?:rise|rises|raised|increased)\s+(?:by\s+|of\s+)?(\d+(?:\.\d+)?)\s*(cm|m|mm)?/i);
  const riseLabel =
    ask === "rise" || (!riseMatch && /\b(rise|level)\b/i.test(cleanText))
      ? "Δh = ?"
      : riseMatch
        ? `Δh = ${riseMatch[1]}${riseMatch[2] ? ` ${riseMatch[2]}` : ""}`
        : "Δh";

  const solidR = solidDims.radius ? `r = ${solidDims.radius}` : "r";
  const tankR = containerDims.radius
    ? `R = ${containerDims.radius}`
    : ask === "radius"
      ? "R = ?"
      : "R";
  const tankLB =
    containerDims.length && containerDims.breadth
      ? `${containerDims.length} × ${containerDims.breadth}`
      : "L × B";

  const drawTank = (cx, withSubmerged) => {
    if (isCuboidTank) {
      const x = cx - 44;
      const w = 88;
      const topY = 74;
      const botY = 160;
      const baseWaterY = 122;
      const raisedWaterY = 98;
      return `
        <g>
          ${
            withSubmerged
              ? `
                <!-- Raised water band (Δh) -->
                <rect x="${x + 1}" y="${raisedWaterY}" width="${w - 2}" height="${baseWaterY - raisedWaterY}" fill="url(#${gid}_waterRise)"/>
                <rect x="${x + 1}" y="${baseWaterY}" width="${w - 2}" height="${botY - baseWaterY}" fill="url(#${gid}_water)"/>
                <line x1="${x}" y1="${baseWaterY}" x2="${x + w}" y2="${baseWaterY}" stroke="${C.sky}" stroke-width="1.2" stroke-dasharray="4 3"/>
                <line x1="${x}" y1="${raisedWaterY}" x2="${x + w}" y2="${raisedWaterY}" stroke="${C.sky}" stroke-width="1.8"/>
                <!-- Submerged sphere(s) -->
                ${
                  solidCount && solidCount > 1
                    ? `
                      <circle cx="${cx - 16}" cy="${botY - 12}" r="10" fill="url(#${gid}_srcSphere)" stroke="${C.ink}" stroke-width="1.3"/>
                      <circle cx="${cx + 4}" cy="${botY - 12}" r="10" fill="url(#${gid}_srcSphere)" stroke="${C.ink}" stroke-width="1.3"/>
                      <circle cx="${cx + 22}" cy="${botY - 12}" r="10" fill="url(#${gid}_srcSphere)" stroke="${C.ink}" stroke-width="1.3"/>
                    `
                    : `<circle cx="${cx}" cy="${botY - 16}" r="14" fill="url(#${gid}_srcSphere)" stroke="${C.ink}" stroke-width="1.5"/>`
                }
                <!-- Δh Bracket -->
                <line x1="${x + w + 8}" y1="${raisedWaterY}" x2="${x + w + 8}" y2="${baseWaterY}" stroke="${C.rose}" stroke-width="1.6"/>
                <line x1="${x + w + 4}" y1="${raisedWaterY}" x2="${x + w + 12}" y2="${raisedWaterY}" stroke="${C.rose}" stroke-width="1.4"/>
                <line x1="${x + w + 4}" y1="${baseWaterY}" x2="${x + w + 12}" y2="${baseWaterY}" stroke="${C.rose}" stroke-width="1.4"/>
                <text x="${x + w + 14}" y="${(raisedWaterY + baseWaterY) / 2 + 4}" text-anchor="start" fill="${C.rose}" font-size="10.2" font-weight="800">${esc(riseLabel)}</text>
              `
              : `
                <!-- Calm initial water -->
                <rect x="${x + 1}" y="${baseWaterY}" width="${w - 2}" height="${botY - baseWaterY}" fill="url(#${gid}_water)"/>
                <line x1="${x}" y1="${baseWaterY}" x2="${x + w}" y2="${baseWaterY}" stroke="${C.sky}" stroke-width="1.6"/>
                <!-- Dropping solid above tank -->
                <circle cx="${cx}" cy="48" r="14" fill="url(#${gid}_srcSphere)" stroke="${C.ink}" stroke-width="1.5"/>
                <line x1="${cx}" y1="65" x2="${cx}" y2="85" stroke="${C.accent}" stroke-width="1.6" stroke-dasharray="3 2" marker-end="url(#${gid}_arrowAccent)"/>
                <text x="${cx + 18}" y="52" text-anchor="start" fill="${C.accent}" font-size="9.8" font-weight="800">${esc(countPrefix + solidR)}</text>
              `
          }
          <!-- Tank walls -->
          <path d="M ${x} ${topY} L ${x} ${botY} L ${x + w} ${botY} L ${x + w} ${topY}" fill="none" stroke="${C.ink}" stroke-width="2"/>
          <polygon points="${x},${topY} ${x + 12},${topY - 9} ${x + w + 12},${topY - 9} ${x + w},${topY}" fill="none" stroke="${C.muted}" stroke-opacity="0.5" stroke-width="1.2"/>
          <text x="${cx}" y="${botY + 15}" text-anchor="middle" fill="${C.muted}" font-size="9.8" font-weight="700">${esc(tankLB)}</text>
        </g>
      `;
    }

    // Cylindrical vessel
    const rx = 36;
    const ry = 9;
    const topY = 74;
    const botY = 158;
    const baseWaterY = 122;
    const raisedWaterY = 96;
    return `
      <g>
        ${
          withSubmerged
            ? `
              <path d="M ${cx - rx} ${raisedWaterY} L ${cx - rx} ${baseWaterY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${baseWaterY} L ${cx + rx} ${raisedWaterY} Z" fill="url(#${gid}_waterRise)"/>
              <path d="M ${cx - rx} ${baseWaterY} L ${cx - rx} ${botY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${botY} L ${cx + rx} ${baseWaterY} Z" fill="url(#${gid}_water)"/>
              <ellipse cx="${cx}" cy="${raisedWaterY}" rx="${rx}" ry="${ry}" fill="${C.skyFill}" stroke="${C.sky}" stroke-width="1.6"/>
              <ellipse cx="${cx}" cy="${baseWaterY}" rx="${rx}" ry="${ry - 1}" fill="none" stroke="${C.sky}" stroke-width="1.1" stroke-dasharray="3.5 2.5"/>
              ${
                solidShape === "hemisphere"
                  ? `<path d="M ${cx - 16} ${botY - 12} A 16 16 0 0 0 ${cx + 16} ${botY - 12} Z" fill="url(#${gid}_srcSphere)" stroke="${C.ink}" stroke-width="1.4"/><ellipse cx="${cx}" cy="${botY - 12}" rx="16" ry="4.5" fill="rgba(99,102,241,0.3)" stroke="${C.ink}" stroke-width="1.2"/>`
                  : `<circle cx="${cx}" cy="${botY - 14}" r="14" fill="url(#${gid}_srcSphere)" stroke="${C.ink}" stroke-width="1.5"/>`
              }
              <!-- Δh Bracket -->
              <line x1="${cx + rx + 8}" y1="${raisedWaterY}" x2="${cx + rx + 8}" y2="${baseWaterY}" stroke="${C.rose}" stroke-width="1.6"/>
              <line x1="${cx + rx + 4}" y1="${raisedWaterY}" x2="${cx + rx + 12}" y2="${raisedWaterY}" stroke="${C.rose}" stroke-width="1.4"/>
              <line x1="${cx + rx + 4}" y1="${baseWaterY}" x2="${cx + rx + 12}" y2="${baseWaterY}" stroke="${C.rose}" stroke-width="1.4"/>
              <text x="${cx + rx + 14}" y="${(raisedWaterY + baseWaterY) / 2 + 4}" text-anchor="start" fill="${C.rose}" font-size="10.2" font-weight="800">${esc(riseLabel)}</text>
            `
            : `
              <path d="M ${cx - rx} ${baseWaterY} L ${cx - rx} ${botY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${botY} L ${cx + rx} ${baseWaterY} Z" fill="url(#${gid}_water)"/>
              <ellipse cx="${cx}" cy="${baseWaterY}" rx="${rx}" ry="${ry}" fill="${C.skyFill}" stroke="${C.sky}" stroke-width="1.5"/>
              ${
                solidShape === "hemisphere"
                  ? `<path d="M ${cx - 15} 46 A 15 15 0 0 0 ${cx + 15} 46 Z" fill="url(#${gid}_srcSphere)" stroke="${C.ink}" stroke-width="1.4"/><ellipse cx="${cx}" cy="46" rx="15" ry="4" fill="rgba(99,102,241,0.3)" stroke="${C.ink}" stroke-width="1.2"/>`
                  : `<circle cx="${cx}" cy="47" r="14" fill="url(#${gid}_srcSphere)" stroke="${C.ink}" stroke-width="1.5"/>`
              }
              <line x1="${cx}" y1="64" x2="${cx}" y2="86" stroke="${C.accent}" stroke-width="1.6" stroke-dasharray="3 2" marker-end="url(#${gid}_arrowAccent)"/>
              <text x="${cx + 18}" y="51" text-anchor="start" fill="${C.accent}" font-size="9.8" font-weight="800">${esc(solidR)}</text>
            `
        }
        <!-- Cylinder walls -->
        <ellipse cx="${cx}" cy="${topY}" rx="${rx}" ry="${ry}" fill="none" stroke="${C.ink}" stroke-width="1.5"/>
        <line x1="${cx - rx}" y1="${topY}" x2="${cx - rx}" y2="${botY}" stroke="${C.ink}" stroke-width="1.8"/>
        <line x1="${cx + rx}" y1="${topY}" x2="${cx + rx}" y2="${botY}" stroke="${C.ink}" stroke-width="1.8"/>
        <path d="M ${cx - rx} ${botY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${botY}" stroke="${C.ink}" stroke-width="1.8" fill="none"/>
        <line x1="${cx}" y1="${topY}" x2="${cx + rx}" y2="${topY}" stroke="${ask === "radius" ? C.rose : C.emerald}" stroke-width="1.5"/>
        <text x="${cx + 18}" y="${topY - 11}" text-anchor="middle" fill="${ask === "radius" ? C.rose : C.emerald}" font-size="9.8" font-weight="800">${esc(tankR)}</text>
      </g>
    `;
  };

  const formulaText = isCuboidTank
    ? `L · B · Δh  =  ${countPrefix}${solidMeta.volFormula}`
    : `πR² · Δh  =  ${countPrefix}${solidMeta.volFormula}`;

  return wrapWideSvg(`
    ${build3DDefs(gid)}
    <!-- Left Panel: Before Drop -->
    <rect x="8" y="10" width="166" height="176" rx="14" fill="${C.accentFill}" fill-opacity="0.32" stroke="${C.accent}" stroke-opacity="0.25" stroke-width="1.2"/>
    <text x="91" y="27" text-anchor="middle" fill="${C.accent}" font-size="9.5" font-weight="800" letter-spacing="0.06em">BEFORE · DROP ${esc(solidLabel.toUpperCase())}</text>
    ${drawTank(91, false)}

    <!-- Center Bridge -->
    <g>
      <path d="M 182 104 L 250 104" stroke="${C.sky}" stroke-width="2.6" stroke-linecap="round" marker-end="url(#${gid}_arrowSky)"/>
      <text x="218" y="92" text-anchor="middle" fill="${C.sky}" font-size="8.6" font-weight="800" letter-spacing="0.05em">SUBMERGE</text>
      <rect x="180" y="114" width="76" height="22" rx="7" fill="${C.skyFill}" stroke="${C.sky}" stroke-opacity="0.5" stroke-width="1.1"/>
      <text x="218" y="128.5" text-anchor="middle" fill="${C.sky}" font-size="9.8" font-weight="800">V_rise = V_solid</text>
      <text x="218" y="150" text-anchor="middle" fill="${C.muted}" font-size="8.5" font-weight="600">${esc(liquidWord)} Level</text>
      <text x="218" y="161" text-anchor="middle" fill="${C.muted}" font-size="8.5" font-weight="600">Displacement</text>
    </g>

    <!-- Right Panel: After Immersion -->
    <rect x="262" y="10" width="166" height="176" rx="14" fill="${C.skyFill}" fill-opacity="0.24" stroke="${C.sky}" stroke-opacity="0.3" stroke-width="1.2"/>
    <text x="345" y="27" text-anchor="middle" fill="${C.sky}" font-size="9.5" font-weight="800" letter-spacing="0.06em">AFTER · ${esc(liquidWord.toUpperCase())} RISES Δh</text>
    ${drawTank(332, true)}

    <!-- Bottom Displacement Formula Bar -->
    <rect x="34" y="197" width="368" height="26" rx="8" fill="var(--diag-grid, #e2e8f0)" fill-opacity="0.45"/>
    <text x="218" y="214" text-anchor="middle" fill="${C.ink}" font-size="10.8" font-weight="700">Displaced ${esc(liquidWord)} Volume:  ${esc(formulaText)}</text>
  `);
}

/**
 * 3. Creative Packing Comparison (Cubes Packed inside Rectangular Box)
 */
function buildPackingSvg({ boxDims, cubeDims }) {
  const gid = nextId("p3d");
  return wrapWideSvg(`
    ${build3DDefs(gid)}
    <rect x="8" y="10" width="166" height="176" rx="14" fill="${C.accentFill}" fill-opacity="0.38" stroke="${C.accent}" stroke-opacity="0.28" stroke-width="1.2"/>
    <text x="91" y="28" text-anchor="middle" fill="${C.accent}" font-size="9.8" font-weight="800" letter-spacing="0.06em">OUTER BOX · CUBOID</text>
    ${renderMiniSolid("cuboid", 90, 104, { role: "src", gid, dims: boxDims })}
    <text x="91" y="176" text-anchor="middle" fill="${C.muted}" font-size="10" font-weight="700">V_box = L × B × H</text>

    <g>
      <path d="M 182 100 L 250 100" stroke="${C.accent}" stroke-width="2.6" stroke-linecap="round" marker-end="url(#${gid}_arrowAccent)"/>
      <text x="218" y="88" text-anchor="middle" fill="${C.accent}" font-size="8.6" font-weight="800" letter-spacing="0.05em">PACK CUBES</text>
      <rect x="179" y="110" width="78" height="22" rx="7" fill="${C.accentFill}" stroke="${C.accent}" stroke-opacity="0.45" stroke-width="1.1"/>
      <text x="218" y="124.5" text-anchor="middle" fill="${C.accent}" font-size="9.6" font-weight="800">N = V_box / a³</text>
      <text x="218" y="148" text-anchor="middle" fill="${C.muted}" font-size="8.5" font-weight="600">Exact Fit</text>
      <text x="218" y="159" text-anchor="middle" fill="${C.muted}" font-size="8.5" font-weight="600">Grid Packing</text>
    </g>

    <rect x="262" y="10" width="166" height="176" rx="14" fill="${C.emeraldFill}" fill-opacity="0.4" stroke="${C.emerald}" stroke-opacity="0.28" stroke-width="1.2"/>
    <text x="345" y="28" text-anchor="middle" fill="${C.emerald}" font-size="9.8" font-weight="800" letter-spacing="0.06em">UNIT CUBES · N = ?</text>
    ${renderMiniSolid("cube", 342, 102, { role: "dst", gid, dims: cubeDims, ask: "count", isPlural: true })}
    <text x="345" y="176" text-anchor="middle" fill="${C.muted}" font-size="10" font-weight="700">V_cube = a³</text>

    <rect x="34" y="197" width="368" height="26" rx="8" fill="var(--diag-grid, #e2e8f0)" fill-opacity="0.45"/>
    <text x="218" y="214" text-anchor="middle" fill="${C.ink}" font-size="10.8" font-weight="700">Number of Cubes:  N  =  ⌊L/a⌋ × ⌊B/a⌋ × ⌊H/a⌋</text>
  `);
}

/**
 * 4. Creative Equal-Property / Side-by-Side Comparison SVG (Equal Volume or Equal TSA between two 3D solids)
 */
function buildEqualComparisonSvg({ shapeA, shapeB, dimsA, dimsB, metric, ask }) {
  const gid = nextId("c3d");
  const metaA = SHAPE_META[shapeA] || SHAPE_META.hemisphere;
  const metaB = SHAPE_META[shapeB] || SHAPE_META.cone;
  const eqBadge = metric === "tsa" ? "TSA₁ = TSA₂" : "V₁ = V₂";
  const eqBar =
    metric === "tsa"
      ? `Equal Total Surface Area:  ${shapeA === "hemisphere" ? "3πr²" : "TSA₁"}  =  ${shapeB === "cylinder" ? "2πr(r + h)" : "TSA₂"}`
      : `Equal Volumes:  ${metaA.volFormula}  =  ${metaB.volFormula}`;

  return wrapWideSvg(`
    ${build3DDefs(gid)}
    <rect x="8" y="10" width="166" height="176" rx="14" fill="${C.accentFill}" fill-opacity="0.36" stroke="${C.accent}" stroke-opacity="0.26" stroke-width="1.2"/>
    <text x="91" y="28" text-anchor="middle" fill="${C.accent}" font-size="9.8" font-weight="800" letter-spacing="0.06em">SOLID 1 · ${esc(metaA.label.toUpperCase())}</text>
    ${renderMiniSolid(shapeA, 84, 102, { role: "src", gid, dims: dimsA })}
    <text x="91" y="176" text-anchor="middle" fill="${C.muted}" font-size="10" font-weight="700">${metric === "tsa" ? (shapeA === "hemisphere" ? "TSA = 3πr²" : "TSA₁") : `V₁ = ${metaA.volFormula}`}</text>

    <g>
      <line x1="184" y1="100" x2="252" y2="100" stroke="${C.amber}" stroke-width="2" stroke-dasharray="4 3"/>
      <rect x="180" y="88" width="76" height="24" rx="8" fill="rgba(245, 158, 11, 0.16)" stroke="${C.amber}" stroke-opacity="0.6" stroke-width="1.2"/>
      <text x="218" y="104" text-anchor="middle" fill="${C.amber}" font-size="10.5" font-weight="800">${esc(eqBadge)}</text>
      <text x="218" y="130" text-anchor="middle" fill="${C.muted}" font-size="8.6" font-weight="700">COMPARE</text>
      <text x="218" y="142" text-anchor="middle" fill="${C.muted}" font-size="8.5" font-weight="600">Same Radius</text>
    </g>

    <rect x="262" y="10" width="166" height="176" rx="14" fill="${C.emeraldFill}" fill-opacity="0.38" stroke="${C.emerald}" stroke-opacity="0.26" stroke-width="1.2"/>
    <text x="345" y="28" text-anchor="middle" fill="${C.emerald}" font-size="9.8" font-weight="800" letter-spacing="0.06em">SOLID 2 · ${esc(metaB.label.toUpperCase())}</text>
    ${renderMiniSolid(shapeB, 336, 102, { role: "dst", gid, dims: dimsB, ask })}
    <text x="345" y="176" text-anchor="middle" fill="${C.muted}" font-size="10" font-weight="700">${metric === "tsa" ? (shapeB === "cylinder" ? "TSA = 2πr(r+h)" : "TSA₂") : `V₂ = ${metaB.volFormula}`}</text>

    <rect x="34" y="197" width="368" height="26" rx="8" fill="var(--diag-grid, #e2e8f0)" fill-opacity="0.45"/>
    <text x="218" y="214" text-anchor="middle" fill="${C.ink}" font-size="10.8" font-weight="700">${esc(eqBar)}</text>
  `);
}

/**
 * 5. Creative Sphere-in-Hemispherical-Bowl Protrusion Cutaway (e.g. 6OS2.Q19)
 */
function buildSphereInBowlSvg(cleanText) {
  const gid = nextId("b3d");
  const m = extractClauseDims(cleanText);
  const rLabel = m.radius ? `r = ${m.radius}` : "r";
  return wrapWideSvg(`
    ${build3DDefs(gid)}
    <!-- Left Panel: Bowl + Sphere Seated -->
    <rect x="10" y="10" width="212" height="178" rx="14" fill="${C.accentFill}" fill-opacity="0.32" stroke="${C.accent}" stroke-opacity="0.25" stroke-width="1.2"/>
    <text x="116" y="27" text-anchor="middle" fill="${C.accent}" font-size="9.6" font-weight="800" letter-spacing="0.06em">SPHERE SEATED IN HEMISPHERICAL BOWL</text>
    <!-- Protruding top half of sphere highlighted in rose -->
    <path d="M 74 106 A 42 42 0 0 1 158 106 Z" fill="rgba(225, 29, 72, 0.22)" stroke="${C.rose}" stroke-width="1.9"/>
    <!-- Lower submerged half inside bowl -->
    <path d="M 74 106 A 42 42 0 0 0 158 106 Z" fill="url(#${gid}_srcSphere)" stroke="${C.accent}" stroke-width="1.6"/>
    <!-- Hemispherical bowl rim -->
    <path d="M 62 106 A 54 54 0 0 0 170 106" fill="${C.emeraldFill}" fill-opacity="0.4" stroke="${C.ink}" stroke-width="2"/>
    <ellipse cx="116" cy="106" rx="54" ry="13" fill="none" stroke="${C.ink}" stroke-width="1.7"/>
    <line x1="116" y1="106" x2="158" y2="106" stroke="${C.accent}" stroke-width="1.7"/>
    <text x="137" y="101" text-anchor="middle" fill="${C.accent}" font-size="10" font-weight="800">${esc(rLabel)}</text>
    <text x="116" y="57" text-anchor="middle" fill="${C.rose}" font-size="9.8" font-weight="800">Outside Part (?)</text>

    <!-- Right Panel: Volume Split Breakdown -->
    <rect x="234" y="10" width="192" height="178" rx="14" fill="${C.emeraldFill}" fill-opacity="0.3" stroke="${C.emerald}" stroke-opacity="0.25" stroke-width="1.2"/>
    <text x="330" y="28" text-anchor="middle" fill="${C.emerald}" font-size="9.6" font-weight="800" letter-spacing="0.06em">VOLUME SPLIT COMPARISON</text>
    <text x="330" y="64" text-anchor="middle" fill="${C.ink}" font-size="11" font-weight="800">Full Sphere = ⁴⁄₃πr³</text>
    <text x="330" y="92" text-anchor="middle" fill="${C.emerald}" font-size="10.8" font-weight="700">Inside Bowl = ⅔πr³ (50%)</text>
    <line x1="258" y1="108" x2="402" y2="108" stroke="${C.muted}" stroke-opacity="0.4" stroke-width="1.1"/>
    <text x="330" y="132" text-anchor="middle" fill="${C.rose}" font-size="11.5" font-weight="800">Outside = V_sphere − V_inside</text>
    <text x="330" y="154" text-anchor="middle" fill="${C.muted}" font-size="10" font-weight="700">Compare bowl capacity vs sphere</text>

    <rect x="34" y="198" width="368" height="25" rx="8" fill="var(--diag-grid, #e2e8f0)" fill-opacity="0.45"/>
    <text x="218" y="214.5" text-anchor="middle" fill="${C.ink}" font-size="10.6" font-weight="700">V_outside  =  V_sphere − V_submerged</text>
  `);
}

/**
 * 6. Creative Inscribed Sphere inside Cone / Cuboid / Pyramid Cutaway
 */
function buildInscribedSolidSvg(outerShape, cleanText) {
  const gid = nextId("i3d");
  const dims = extractClauseDims(cleanText);
  const ask = detectAskedProperty(cleanText.slice(Math.floor(cleanText.length * 0.5)));

  if (outerShape === "cuboid") {
    const l = dims.length || "L";
    const b = dims.breadth || "B";
    const h = dims.height || "H";
    const isUnoccupied = /\b(unoccupied|empty|not\s+occupied)\b/i.test(cleanText);
    return wrapWideSvg(`
      ${build3DDefs(gid)}
      <rect x="8" y="10" width="214" height="178" rx="14" fill="${C.accentFill}" fill-opacity="0.32" stroke="${C.accent}" stroke-opacity="0.25" stroke-width="1.2"/>
      <text x="115" y="27" text-anchor="middle" fill="${C.accent}" font-size="9.5" font-weight="800" letter-spacing="0.06em">SPHERE & CUBOID FIT</text>
      <!-- Outer Cuboid Wireframe -->
      <path d="M 48 152 L 74 132 L 178 132 M 74 132 L 74 66" stroke="${C.muted}" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="3.5 2.5" fill="none"/>
      <circle cx="114" cy="112" r="34" fill="url(#${gid}_dstSphere)" stroke="${C.emerald}" stroke-width="1.8"/>
      <ellipse cx="114" cy="112" rx="34" ry="10" fill="none" stroke="${C.emerald}" stroke-width="1.1" stroke-dasharray="3 2.5"/>
      <rect x="48" y="86" width="104" height="66" fill="none" stroke="${C.ink}" stroke-width="1.7"/>
      <polygon points="48,86 74,66 178,66 152,86" fill="none" stroke="${C.ink}" stroke-width="1.7"/>
      <polygon points="152,86 178,66 178,132 152,152" fill="none" stroke="${C.ink}" stroke-width="1.7"/>
      <line x1="114" y1="112" x2="148" y2="112" stroke="${C.rose}" stroke-width="1.8"/>
      <text x="131" y="106" text-anchor="middle" fill="${C.rose}" font-size="10.2" font-weight="800">${esc(dims.radius ? `r=${dims.radius}` : "r")}</text>
      <text x="100" y="170" text-anchor="middle" fill="${C.ink}" font-size="9.8" font-weight="700">${esc(`${l} × ${b} × ${h}`)}</text>

      <rect x="234" y="10" width="192" height="178" rx="14" fill="${C.emeraldFill}" fill-opacity="0.3" stroke="${C.emerald}" stroke-opacity="0.25" stroke-width="1.2"/>
      <text x="330" y="28" text-anchor="middle" fill="${C.emerald}" font-size="9.5" font-weight="800" letter-spacing="0.06em">KEY GEOMETRIC RELATION</text>
      ${
        isUnoccupied
          ? `
            <text x="330" y="68" text-anchor="middle" fill="${C.ink}" font-size="10.8" font-weight="800">Largest Sphere Diameter</text>
            <text x="330" y="88" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="800">2r = min(L, B, H)</text>
            <line x1="256" y1="106" x2="404" y2="106" stroke="${C.muted}" stroke-opacity="0.4" stroke-width="1"/>
            <text x="330" y="130" text-anchor="middle" fill="${C.rose}" font-size="11" font-weight="800">Empty Vol = L·B·H − ⁴⁄₃πr³</text>
          `
          : `
            <text x="330" y="68" text-anchor="middle" fill="${C.ink}" font-size="10.8" font-weight="800">Cuboid Inscribed in Sphere</text>
            <text x="330" y="92" text-anchor="middle" fill="${C.accent}" font-size="11.5" font-weight="800">Space Diagonal = 2R</text>
            <line x1="256" y1="110" x2="404" y2="110" stroke="${C.muted}" stroke-opacity="0.4" stroke-width="1"/>
            <text x="330" y="136" text-anchor="middle" fill="${C.rose}" font-size="11.5" font-weight="800">l² + b² + h² = (2R)²</text>
          `
      }
      <rect x="34" y="198" width="368" height="25" rx="8" fill="var(--diag-grid, #e2e8f0)" fill-opacity="0.45"/>
      <text x="218" y="214.5" text-anchor="middle" fill="${C.ink}" font-size="10.6" font-weight="700">${isUnoccupied ? "Unoccupied Space = V_box − V_sphere" : "Inscribed Cuboid: √(l² + b² + h²) = 2R"}</text>
    `);
  }

  // Cone or Pyramid with Inscribed Sphere (cross-section triangle + incircle!)
  const isPyramid = outerShape === "pyramid";
  const rLabel = ask === "radius" ? "r = ?" : "r";
  return wrapWideSvg(`
    ${build3DDefs(gid)}
    <!-- Left: 3D Cutaway Solid with Inscribed Sphere -->
    <rect x="8" y="10" width="188" height="178" rx="14" fill="${C.accentFill}" fill-opacity="0.34" stroke="${C.accent}" stroke-opacity="0.26" stroke-width="1.2"/>
    <text x="102" y="27" text-anchor="middle" fill="${C.accent}" font-size="9.5" font-weight="800" letter-spacing="0.06em">3D VIEW · ${isPyramid ? "PYRAMID" : "CONE"} + SPHERE</text>
    <polygon points="102,42 46,154 158,154" fill="${C.accentFill}" stroke="${C.ink}" stroke-width="1.8"/>
    ${
      isPyramid
        ? `<polygon points="46,154 70,136 172,136 158,154" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.3"/><line x1="102" y1="42" x2="172" y2="136" stroke="${C.ink}" stroke-width="1.4"/>`
        : `<ellipse cx="102" cy="154" rx="56" ry="12" fill="${C.accentFill2}" stroke="${C.ink}" stroke-width="1.6"/>`
    }
    <circle cx="102" cy="126" r="28" fill="url(#${gid}_dstSphere)" stroke="${C.emerald}" stroke-width="1.8"/>
    <circle cx="102" cy="126" r="2.2" fill="${C.ink}"/>
    <line x1="102" y1="126" x2="130" y2="126" stroke="${C.rose}" stroke-width="1.8"/>
    <text x="116" y="120" text-anchor="middle" fill="${C.rose}" font-size="10.2" font-weight="800">${esc(rLabel)}</text>

    <!-- Right: Axial Cross-Section Method -->
    <rect x="208" y="10" width="218" height="178" rx="14" fill="${C.emeraldFill}" fill-opacity="0.32" stroke="${C.emerald}" stroke-opacity="0.26" stroke-width="1.2"/>
    <text x="317" y="27" text-anchor="middle" fill="${C.emerald}" font-size="9.5" font-weight="800" letter-spacing="0.06em">AXIAL SECTION · INCIRCLE FORMULA</text>
    <polygon points="317,46 258,152 376,152" fill="none" stroke="${C.ink}" stroke-width="1.7"/>
    <circle cx="317" cy="124" r="28" fill="url(#${gid}_dstSphere)" stroke="${C.emerald}" stroke-width="1.7"/>
    <line x1="317" y1="46" x2="317" y2="152" stroke="${C.muted}" stroke-width="1.2" stroke-dasharray="3.5 2.5"/>
    <line x1="317" y1="124" x2="342" y2="111" stroke="${C.rose}" stroke-width="1.7"/>
    <text x="337" y="106" text-anchor="start" fill="${C.rose}" font-size="10" font-weight="800">r ⊥ l</text>
    <text x="309" y="88" text-anchor="end" fill="${C.accent}" font-size="10" font-weight="700">${esc(dims.height ? `h=${dims.height}` : "h")}</text>
    <text x="348" y="168" text-anchor="middle" fill="${C.ink}" font-size="10" font-weight="700">${isPyramid ? "a/2" : esc(dims.radius ? `R=${dims.radius}` : "R")}</text>

    <rect x="34" y="198" width="368" height="25" rx="8" fill="var(--diag-grid, #e2e8f0)" fill-opacity="0.45"/>
    <text x="218" y="214.5" text-anchor="middle" fill="${C.ink}" font-size="10.6" font-weight="700">${isPyramid ? "Inscribed Sphere Radius:  r = 3·Vol / TSA" : "Inscribed Sphere Radius:  r = R·h / (R + l)"}</text>
  `);
}

/**
 * Main entry point called by mathDiagramEngine.js for Priority 3 (3D Mensuration).
 * Returns `{ svg, category, badge, wide: true }` when a creative multi-solid comparison /
 * reformation / water-displacement / packing / inscribed diagram applies, or `null` otherwise.
 */
export function generate3DTransformationDiagram(cleanText, rawTopic = "") {
  const ql = String(cleanText || "").toLowerCase();
  const t = String(rawTopic || "").toLowerCase();

  // Extract the final question clause to determine exactly what is being asked
  const lastSentenceIdx = Math.max(ql.lastIndexOf(". "), ql.lastIndexOf(", what"), ql.lastIndexOf(", find"), ql.lastIndexOf(", how"));
  const askTail = lastSentenceIdx >= 0 ? cleanText.slice(lastSentenceIdx) : cleanText;
  const ask = detectAskedProperty(askTail);

  /* ---- CASE 1: MELTING / RECASTING / RESHAPING / DRAWING INTO WIRE ---- */
  const meltRe =
    /\b(?:is|are|was|were)?\s*(?:melted\s+and\s+(?:recast|reshaped|moulded|molded|drawn|converted)\s+into|melted\s+to\s+(?:form|make)|recast\s+into|reshaped\s+into|moulded\s+into|molded\s+into|converted\s+into|drawn\s+into)\b/i;
  const meltMatch = cleanText.match(meltRe);
  if (meltMatch) {
    const splitIdx = meltMatch.index;
    const beforeClause = cleanText.slice(0, splitIdx);
    const afterClause = cleanText.slice(splitIdx + meltMatch[0].length);

    let srcShape = detectShapeInText(beforeClause);
    let dstShape = detectShapeInText(afterClause);

    // Fallback when one side implies the same shape (e.g. "three solid cubes are melted into a single cube")
    if (srcShape && !dstShape) dstShape = srcShape;
    if (!srcShape && dstShape) srcShape = dstShape;
    if (!srcShape && !dstShape) {
      const topicShape = detectShapeInText(t);
      srcShape = topicShape;
      dstShape = topicShape;
    }

    if (srcShape && dstShape) {
      const srcDims = extractClauseDims(beforeClause);
      const dstDims = extractClauseDims(afterClause);
      const isCountQuestion = ask === "count";
      const verbLabel = /wire|drawn/i.test(meltMatch[0] + " " + afterClause)
        ? "DRAW WIRE"
        : /reshaped/i.test(meltMatch[0])
          ? "RESHAPE"
          : "MELT & RECAST";

      const srcLabel = SHAPE_META[srcShape]?.label || "Solid";
      const dstLabel = SHAPE_META[dstShape]?.label || "Solid";
      return {
        svg: buildMeltRecastSvg({
          srcShape,
          dstShape,
          srcDims,
          dstDims,
          ask,
          isCountQuestion,
          srcCount: srcDims.count,
          dstCount: dstDims.count,
          verbLabel,
        }),
        category: "3D Reformation",
        badge: `${srcLabel} → ${dstLabel}`,
        wide: true,
      };
    }
  }

  /* ---- CASE 2: WATER / OIL DISPLACEMENT (DROPPED / SUBMERGED / IMMERSED IN TANK OR CYLINDER) ---- */
  const immerseRe = /\b(?:dropped|submerged|immersed|placed|put)\s+(?:completely\s+)?(?:in|into)\b/i;
  const immerseMatch = cleanText.match(immerseRe);
  if (
    immerseMatch &&
    /\b(water|oil|level|rise|rises|tub|tank|aquarium|vessel|container|cylinder|cylindrical)\b/i.test(ql) &&
    !/\bhemispherical\s+bowl\b/i.test(ql)
  ) {
    const beforeClause = cleanText.slice(0, immerseMatch.index);
    const afterClause = cleanText.slice(immerseMatch.index + immerseMatch[0].length);
    const solidShape = detectShapeInText(beforeClause, "sphere");
    const containerShape = detectShapeInText(afterClause, /\b(rectangular|aquarium|fish\s+tank|cuboid)\b/i.test(ql) ? "cuboid" : "cylinder");
    const solidDims = extractClauseDims(beforeClause);
    const containerDims = extractClauseDims(afterClause);

    if (containerShape === "cylinder" || containerShape === "cuboid") {
      return {
        svg: buildWaterDisplacementSvg({
          solidShape,
          containerShape,
          solidDims,
          containerDims,
          solidCount: solidDims.count,
          ask,
          cleanText,
        }),
        category: "3D Water Displacement",
        badge: `${SHAPE_META[solidShape]?.label || "Solid"} in ${containerShape === "cuboid" ? "Tank" : "Cylinder"}`,
        wide: true,
      };
    }
  }

  /* ---- CASE 3: SPHERE DROPPED INTO HEMISPHERICAL BOWL (OUTSIDE VOLUME) ---- */
  if (/\bsphere\b/i.test(ql) && /\bhemispherical\s+bowl\b/i.test(ql) && /\b(outside|remains|overflow|dropped)\b/i.test(ql)) {
    return {
      svg: buildSphereInBowlSvg(cleanText),
      category: "3D Comparison",
      badge: "Sphere in Bowl",
      wide: true,
    };
  }

  /* ---- CASE 4: PACKING CUBES INSIDE RECTANGULAR BOX / CUBOID ---- */
  if (
    /\b(box|cuboid|rectangular)\b/i.test(ql) &&
    /\bcubes?\b/i.test(ql) &&
    /\b(packed|arranged\s+inside|how\s+many\s+(?:cubes|small\s+cubes|smaller\s+cubes))\b/i.test(ql)
  ) {
    const boxDims = extractClauseDims(cleanText);
    const cubeClauseMatch = cleanText.match(/cubes?\s+of\s+(?:side|edge)[^?.]*/i);
    const cubeDims = extractClauseDims(cubeClauseMatch ? cubeClauseMatch[0] : cleanText);
    return {
      svg: buildPackingSvg({ boxDims, cubeDims }),
      category: "3D Packing",
      badge: "Cuboid ÷ Cubes",
      wide: true,
    };
  }

  /* ---- CASE 5: INSCRIBED SPHERE IN CONE / PYRAMID / CUBOID ---- */
  if (/\bsphere\b/i.test(ql) && /\b(inscribed|fitted\s+inside|largest\s+sphere)\b/i.test(ql)) {
    if (/\bpyramid\b/i.test(ql)) {
      return {
        svg: buildInscribedSolidSvg("pyramid", cleanText),
        category: "3D Inscribed Solid",
        badge: "Sphere in Pyramid",
        wide: true,
      };
    }
    if (/\bcone\b/i.test(ql)) {
      return {
        svg: buildInscribedSolidSvg("cone", cleanText),
        category: "3D Inscribed Solid",
        badge: "Sphere in Cone",
        wide: true,
      };
    }
    if (/\b(cuboid|rectangular\s+(?:tank|box))\b/i.test(ql)) {
      return {
        svg: buildInscribedSolidSvg("cuboid", cleanText),
        category: "3D Inscribed Solid",
        badge: "Sphere & Cuboid",
        wide: true,
      };
    }
  }

  /* ---- CASE 6: EQUAL VOLUME / EQUAL SURFACE AREA CROSS-SOLID COMPARISON ---- */
  if (/\b(same\s+volume|equal\s+volume|equal\s+volumes|equal\s+total\s+surface|same\s+total\s+surface)\b/i.test(ql)) {
    const found = [];
    if (/\bhemisphere\b/i.test(ql)) found.push("hemisphere");
    if (/\bcone\b/i.test(ql)) found.push("cone");
    if (/\bcylinder\b/i.test(ql)) found.push("cylinder");
    if (/\bsphere\b/i.test(ql) && !/\bhemisphere\b/i.test(ql.replace(/\bsphere\b/i, ""))) found.push("sphere");
    if (found.length >= 2) {
      const dims = extractClauseDims(cleanText);
      const metric = /surface\s+area/i.test(ql) ? "tsa" : "volume";
      return {
        svg: buildEqualComparisonSvg({
          shapeA: found[0],
          shapeB: found[1],
          dimsA: dims,
          dimsB: dims,
          metric,
          ask,
        }),
        category: "3D Solid Comparison",
        badge: `${SHAPE_META[found[0]]?.label} vs ${SHAPE_META[found[1]]?.label}`,
        wide: true,
      };
    }
  }

  return null;
}

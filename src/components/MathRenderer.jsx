import React, { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

// Global LRU-style cache for ultra-fast, zero-lag synchronous KaTeX HTML output
const KATEX_HTML_CACHE = new Map();
const MAX_CACHE_SIZE = 6000;

/**
 * Sanitizes inner math content right before passing to katex.renderToString
 * so that %, ₹, raw unicode symbols, and unbalanced braces inside $...$ never cause KaTeX parse errors.
 */
function normalizeInnerMathForKaTeX(mathContent) {
  let s = String(mathContent || "").trim();
  if (!s) return "";

  // Fix control-character corruption inside math strings (e.g. "\times" -> "\t" + "imes")
  s = s
    .replace(/\t+imes\b/g, "\\times")
    .replace(/\t+ext\b/g, "\\text")
    .replace(/\t+heta\b/g, "\\theta")
    .replace(/\t+an\b/g, "\\tan")
    .replace(/\t+riangle\b/g, "\\triangle")
    .replace(/\t+herefore\b/g, "\\therefore")
    .replace(/\t+o\b/g, "\\to")
    .replace(/\x08egin\b/g, "\\begin")
    .replace(/\x08eta\b/g, "\\beta")
    .replace(/\x08ecause\b/g, "\\because")
    .replace(/\x08ar\b/g, "\\bar")
    .replace(/\f+rac\b/g, "\\frac")
    .replace(/\f+orall\b/g, "\\forall")
    .replace(/\r+ight\b/g, "\\right")
    .replace(/\r+ightarrow\b/g, "\\rightarrow")
    .replace(/\r+ho\b/g, "\\rho");

  // Convert ₹ inside math blocks to \text{₹} so KaTeX renders the Rupee symbol cleanly
  s = s.replace(/\\text\{\s*₹\s*\}/g, "\\text{₹}");
  s = s.replace(/(?<!\{)₹(?!\})/g, "\\text{₹}");

  // Repair any shattered 1-arg \frac{a} × b}{c} -> \frac{a \times b}{c}
  s = s.replace(/\\frac\{([^{}]+)\}\s*(×|\\times|÷|\\div|[+\-])\s*([^{}]+)\}\{([^{}]+)\}/g, (_, a, op, b, c) => {
    const texOp = op === "×" ? "\\times" : op === "÷" ? "\\div" : op;
    return `\\frac{${a.trim()} ${texOp} ${b.trim()}}{${c.trim()}}`;
  });

  // Escape unescaped % and # inside math mode (in LaTeX, unescaped % is a comment character and # is a macro parameter!)
  s = s.replace(/(?<!\\)%/g, "\\%");
  s = s.replace(/(?<!\\)#/g, "\\#");

  // Escape unescaped & when not inside an alignment/matrix environment
  if (!/\\begin\{(matrix|pmatrix|bmatrix|vmatrix|Bmatrix|aligned|align|cases|array|smallmatrix)\}/.test(s)) {
    s = s.replace(/(?<!\\)&/g, "\\&");
  }

  // Mask \text{...} blocks before converting unicode math symbols to LaTeX math-mode commands
  // (In KaTeX, \div, \times, \implies, etc. are invalid inside \text{...}, whereas unicode ÷, ×, etc. work natively in \text{...}!)
  const textBlocks = [];
  s = s.replace(/\\(?:text|textbf|mathrm)\s*\{([^{}]*)\}/g, (match) => {
    const idx = textBlocks.length;
    textBlocks.push(match);
    return `@@KATEXTEXT_${idx}@@`;
  });

  // Normalize unicode math symbols inside math blocks (outside \text{...})
  s = s
    .replace(/×/g, " \\times ")
    .replace(/÷/g, " \\div ")
    .replace(/±/g, " \\pm ")
    .replace(/∓/g, " \\mp ")
    .replace(/≤/g, " \\le ")
    .replace(/≥/g, " \\ge ")
    .replace(/≠/g, " \\neq ")
    .replace(/≈/g, " \\approx ")
    .replace(/≡/g, " \\equiv ")
    .replace(/∞/g, " \\infty ")
    .replace(/∴/g, " \\therefore ")
    .replace(/∵/g, " \\because ")
    .replace(/⇒/g, " \\implies ")
    .replace(/⇔/g, " \\iff ")
    .replace(/→/g, " \\to ")
    .replace(/←/g, " \\leftarrow ")
    .replace(/∠/g, " \\angle ")
    .replace(/△|∆/g, " \\triangle ")
    .replace(/⊥/g, " \\perp ")
    .replace(/∥/g, " \\parallel ")
    .replace(/π/g, " \\pi ")
    .replace(/θ/g, " \\theta ")
    .replace(/α/g, " \\alpha ")
    .replace(/β/g, " \\beta ")
    .replace(/γ/g, " \\gamma ")
    .replace(/δ/g, " \\delta ")
    .replace(/λ/g, " \\lambda ")
    .replace(/μ/g, " \\mu ")
    .replace(/σ/g, " \\sigma ")
    .replace(/ω/g, " \\omega ")
    .replace(/°/g, "^\\circ ")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/√\s*\(([^()]+)\)/g, "\\sqrt{$1}")
    .replace(/√\s*([a-zA-Z0-9]+)/g, "\\sqrt{$1}");

  // Restore \text{...} blocks
  s = s.replace(/@@KATEXTEXT_(\d+)@@/g, (_, idx) => textBlocks[Number(idx)]);

  // Fix bare \frac digits like \frac12 -> \frac{1}{2}
  s = s.replace(/\\frac\s*([0-9])\s*([0-9])(?![0-9])/g, "\\frac{$1}{$2}");

  // Ensure \sqrt without braces around token gets braces: \sqrt 3 -> \sqrt{3}
  s = s.replace(/\\sqrt\s+([a-zA-Z0-9]+)(?!\s*\{)/g, "\\sqrt{$1}");

  // Balance curly braces if truncated
  let openBraces = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "{" && s[i - 1] !== "\\") openBraces++;
    else if (s[i] === "}" && s[i - 1] !== "\\") {
      if (openBraces > 0) openBraces--;
    }
  }
  if (openBraces > 0) {
    s += "}".repeat(openBraces);
  }

  // Ensure any 1-argument \frac{a} (missing second brace group) is unwrapped safely
  s = s.replace(/\\frac\s*\{([^{}]*)\}(?!\s*\{)/g, "$1");

  // Balance \left and \right
  const leftCount = (s.match(/\\left\b/g) || []).length;
  const rightCount = (s.match(/\\right\b/g) || []).length;
  if (leftCount > rightCount) {
    s += "\\right.".repeat(leftCount - rightCount);
  } else if (rightCount > leftCount) {
    s = s.replace(/\\right\s*([)\]|.}])/g, "$1");
  }

  return s;
}

function renderKaTeXMemo(mathContent, displayMode = false) {
  const cleanMath = normalizeInnerMathForKaTeX(mathContent);
  if (!cleanMath) return "";

  const cacheKey = `${displayMode ? "D:" : "I:"}${cleanMath}`;
  if (KATEX_HTML_CACHE.has(cacheKey)) {
    return KATEX_HTML_CACHE.get(cacheKey);
  }

  let html = "";
  try {
    html = katex.renderToString(cleanMath, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: true,
      output: "html",
    });
  } catch {
    html = `<span>${cleanMath}</span>`;
  }

  if (KATEX_HTML_CACHE.size >= MAX_CACHE_SIZE) {
    const firstKey = KATEX_HTML_CACHE.keys().next().value;
    KATEX_HTML_CACHE.delete(firstKey);
  }
  KATEX_HTML_CACHE.set(cacheKey, html);
  return html;
}

/**
 * Balances unmatched $ delimiters on a single line or table cell so an unclosed $
 * never breaks tokenization.
 */
function balanceDollarsInSegment(seg) {
  if (!seg || !seg.includes("$")) return seg;
  const dollarMatches = seg.match(/(?<!\\)\$/g);
  const count = dollarMatches ? dollarMatches.length : 0;
  if (count % 2 === 0) return seg;

  // If it's a single currency value like "$52.50 in 3.5 hours" with no LaTeX commands, escape the currency $
  if (count === 1 && /(?<!\\)\$\d+(?:\.\d+)?\b/.test(seg) && !/\\[a-zA-Z]+|[_^{}]/.test(seg)) {
    return seg.replace(/(?<!\\)\$(\d+(?:\.\d+)?\b)/g, "\\$$1");
  }

  // If there's a trailing "(Option A)" or punctuation at the end, close the $ right before it
  const trailingOptMatch = seg.match(/^(.*?)(\s*\((?:Option\s+)?[A-D1-4]\)\.?\s*)$/i);
  if (trailingOptMatch) {
    return `${trailingOptMatch[1]}$${trailingOptMatch[2]}`;
  }
  const trailingPunct = seg.match(/^(.*?)([.,;:]\s*)$/);
  if (trailingPunct) {
    return `${trailingPunct[1]}$${trailingPunct[2]}`;
  }
  return `${seg}$`;
}

/**
 * Pre-process raw string:
 * 1. Repair accidental JS control character escapes (\t -> \times/\text/\theta/\tan/\triangle, \f -> \frac, \r -> \right, \b -> \begin/\beta)
 * 2. Self-heal corrupted \frac{a}×b}{c} patterns and protect literal coded reasoning $ symbols
 * 3. Convert \[ ... \] and \( ... \) to $$ ... $$ and $ ... $
 * 4. Balance unmatched $ per line (and per cell in Markdown tables)
 */
export function sanitizeLatexString(str) {
  if (!str || typeof str !== "string") return "";

  let s = str;

  // 1. Repair accidental control characters from unescaped backslashes in JS strings
  s = s
    .replace(/\r\n/g, "\n")
    .replace(/\t+imes\b/g, "\\times")
    .replace(/\t+ext\b/g, "\\text")
    .replace(/\t+heta\b/g, "\\theta")
    .replace(/\t+an\b/g, "\\tan")
    .replace(/\t+riangle\b/g, "\\triangle")
    .replace(/\t+herefore\b/g, "\\therefore")
    .replace(/\t+o\b/g, "\\to")
    .replace(/\x08egin\b/g, "\\begin")
    .replace(/\x08eta\b/g, "\\beta")
    .replace(/\x08ecause\b/g, "\\because")
    .replace(/\x08ar\b/g, "\\bar")
    .replace(/\f+rac\b/g, "\\frac")
    .replace(/\f+orall\b/g, "\\forall")
    .replace(/\r+ight\b/g, "\\right")
    .replace(/\r+ightarrow\b/g, "\\rightarrow")
    .replace(/\r+ho\b/g, "\\rho");

  // 1b. Self-heal shattered \frac{a}×b}{c} patterns and strip any nested $ inside \frac{...}{...}
  s = s.replace(/\\frac\{([^{}]+)\}\s*(×|\\times|÷|\\div|[+\-])\s*([^{}]+)\}\{([^{}]+)\}/g, (_, a, op, b, c) => {
    const texOp = op === "×" ? "\\times" : op === "÷" ? "\\div" : op;
    return `\\frac{${a.trim()} ${texOp} ${b.trim()}}{${c.trim()}}`;
  });
  s = s.replace(
    /\\frac\s*\{\s*\$?((?:[^{}$]|\{[^{}]*\})+)\$?\s*\}\s*\{\s*\$?((?:[^{}$]|\{[^{}]*\})+)\$?\s*\}/g,
    (_, num, den) => `\\frac{${num.trim()}}{${den.trim()}}`
  );

  // Convert backticked LaTeX geometry symbols like `\triangle` or `\angle` into proper inline math $\triangle$, $\angle$
  s = s.replace(/`(\\(?:triangle|Delta|angle|perp|parallel|circ))`/g, "$$$1$$");

  // 1c. Protect coded reasoning operators like 'A $ B', `\text{ $ }`, `$I $ J$`, or `$ = addition`
  s = s.replace(/\\text\{\s*\$\s*\}/g, "\\text{ \\$ }");
  s = s.replace(/(['"])([A-Z0-9]+)\s*\$\s*([A-Z0-9]+)\1/g, "$1$2 \\$ $3$1");
  s = s.replace(/\$([A-Z0-9]+)\s+\$\s+([A-Z0-9]+)\$/g, "$$$1 \\$ $2$$");
  s = s.replace(/(?<!\$)\b([A-Z])\s+\$\s+([A-Z])\b(?!\$|\s*=)/g, "$1 \\$ $2");
  s = s.replace(/(?<=\b(?:and|,|\s))\$\s*=\s*(?=addition|subtraction|multiplication|division)/gi, "\\$ = ");

  // 1d. Unwrap English prose phrases mistakenly wrapped inside $...$ like "$Profit of 25\%$"
  s = s.replace(/\$(Profit|Loss|Discount|Increase|Decrease)\s+of\s+([0-9.]+\\?%)\$/gi, "$1 of $$$2$$");

  // 2. Convert \[ ... \] to $$ ... $$ and \( ... \) to $ ... $
  s = s
    .replace(/\\\[([\s\S]*?)\\\]/g, "$$$$$1$$$$")
    .replace(/\\\(([\s\S]*?)\\\)/g, "$$$1$$");

  // 3. Convert double-escaped backslashes before known LaTeX commands
  s = s.replace(
    /\\\\(frac|sqrt|times|div|cdot|pm|mp|le|ge|neq|approx|equiv|cong|sim|propto|infty|pi|theta|alpha|beta|gamma|delta|lambda|mu|sigma|omega|Delta|triangle|angle|perp|parallel|circ|text|textbf|mathrm|mathbf|left|right|Rightarrow|implies|iff|rightarrow|leftarrow|to|therefore|because|sum|prod|int|lim|sin|cos|tan|cot|sec|csc|log|ln|gcd|lcm|overline|underline|hat|bar|vec|binom)\b/g,
    "\\$1"
  );

  // 4. Repair unmatched single $ on a per-line basis (and per-cell for markdown table rows)
  const lines = s.split("\n");
  const repairedLines = lines.map((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.length > 2) {
      const cells = trimmed.slice(1, -1).split("|");
      return "|" + cells.map((c) => balanceDollarsInSegment(c)).join("|") + "|";
    }
    return balanceDollarsInSegment(line);
  });

  return repairedLines.join("\n");
}

/**
 * Regex matching either $$...$$ display math or $...$ inline math while allowing escaped \$ inside $...$
 * and never matching an escaped \$ as an opening delimiter.
 */
const MATH_SEGMENT_REGEX = /((?<!\\)\$\$[\s\S]*?(?<!\\)\$\$|(?<!\\)\$(?:\\.|[^$\\\n])+\$)/g;

/**
 * Helper that applies a replacement function strictly outside already-delimited $...$ or $$...$$ blocks.
 * Re-splitting before every rule guarantees a later regex pass can NEVER inject nested $ inside an earlier pass's $...$!
 */
function replaceOutsideMath(str, replacerFn) {
  if (!str) return "";
  const parts = str.split(MATH_SEGMENT_REGEX);
  return parts
    .map((part) => {
      if (part.startsWith("$") && part.endsWith("$") && part.length >= 2) {
        return part;
      }
      return replacerFn(part);
    })
    .join("");
}

/**
 * Automatically wraps bare LaTeX commands, exponents/subscripts, trig expressions,
 * and unicode math expressions that appear outside $...$ delimiters into $...$
 * so they always render cleanly via KaTeX.
 */
export function wrapUnDelimitedLatex(str) {
  if (!str || typeof str !== "string") return "";

  let out = str;

  // 0. Wrap bare \left( ... \right) or \left[ ... \right] blocks outside math first
  out = replaceOutsideMath(out, (seg) =>
    seg.replace(/(\\left\s*[\(\[\{|][\s\S]*?\\right\s*[\)\]\}.|])/g, "$$$1$$")
  );

  // 1. Convert unicode square roots outside $...$: √(x+1) or √3 -> $\sqrt{...}$
  out = replaceOutsideMath(out, (seg) =>
    seg
      .replace(/√\s*\(([^()]+)\)/g, "$\\sqrt{$1}$")
      .replace(/√\s*([a-zA-Z0-9]+)/g, "$\\sqrt{$1}$")
  );

  // 2. Wrap bare \frac{...}{...} and \sqrt{...} (supporting up to 2 levels of nested braces)
  out = replaceOutsideMath(out, (seg) =>
    seg.replace(
      /(\\(?:d?frac)\s*\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}\s*\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})/g,
      "$$$1$$"
    )
  );
  out = replaceOutsideMath(out, (seg) =>
    seg.replace(
      /(\\sqrt(?:\[\d+\])?\s*\{(?:[^{}]|\{[^{}]*\})*\})/g,
      "$$$1$$"
    )
  );
  out = replaceOutsideMath(out, (seg) =>
    seg.replace(
      /(\\(?:overline|underline|text|textbf|mathrm)\s*\{(?:[^{}]|\{[^{}]*\})*\})/g,
      "$$$1$$"
    )
  );

  // 3. Wrap bare geometry & Greek prefixes: \triangle ABC, \Delta ABC, \angle ABC
  out = replaceOutsideMath(out, (seg) =>
    seg
      .replace(/(\\(?:triangle|Delta|angle)\s*[A-Za-z]{1,4})/g, "$$$1$$")
      .replace(/(?:△|∆)\s*([A-Z]{2,4})\b/g, "$\\triangle $1$")
      .replace(/∠\s*([A-Z]{1,4})\b/g, "$\\angle $1$")
  );

  // 4. Wrap bare degrees like 30^\circ or 45°
  out = replaceOutsideMath(out, (seg) =>
    seg
      .replace(/(\d+(?:\.\d+)?\s*\^\s*\\circ)/g, "$$$1$$")
      .replace(/(\d+(?:\.\d+)?)\s*°/g, "$$$1^\\circ$$")
  );

  // 5. Wrap plain-text units with exponents: cm^2, cm^3, m^2, m^3, km^2, cm², cm³, m², m³
  out = replaceOutsideMath(out, (seg) =>
    seg
      .replace(/\b(mm|cm|dm|m|km)\s*\^\s*([23])\b/g, "$\\text{$1}^$2$")
      .replace(/\b(mm|cm|dm|m|km)([²³])/g, (_, u, sup) => `$\\text{${u}}^${sup === "²" ? "2" : "3"}$`)
  );

  // 6. Wrap plain-text trig expressions: sin A, cos B, tan θ, cot 30°, sec x, cosec θ
  out = replaceOutsideMath(out, (seg) =>
    seg.replace(
      /\b(sin|cos|tan|cot|sec|cosec|csc)\s*(\^2|\^3|²|³)?\s*(\\theta|\\alpha|\\beta|\\gamma|θ|α|β|γ|\d+\s*°|[A-Z]\b)/g,
      (_, fn, pow, arg) => {
        const texFn = fn === "cosec" ? "\\text{cosec }" : `\\${fn}`;
        const texPow = pow === "²" ? "^2" : pow === "³" ? "^3" : pow || "";
        const texArg = arg === "θ" ? "\\theta" : arg === "α" ? "\\alpha" : arg === "β" ? "\\beta" : arg === "γ" ? "\\gamma" : arg.replace(/°/g, "^\\circ");
        return `$${texFn}${texPow} ${texArg}$`;
      }
    )
  );

  // 7. Wrap plain-text algebraic exponents & subscripts: x^2, a^3, 10^4, M_1, D_1, T_1, W_1
  // Disallow multiple underscores (e.g. letter-series blanks like m_u_mg_p_gu) so KaTeX never gets double-subscript errors!
  out = replaceOutsideMath(out, (seg) =>
    seg
      .replace(
        /(?<![a-zA-Z0-9_])\b([a-zA-Z0-9]+(?:\^\s*\{?[0-9a-zA-Z+-]+\}?|_(?:\{[0-9a-zA-Z+-]+\}|[0-9]+))(?:\^\s*\{?[0-9a-zA-Z+-]+\}?)?)\b(?![_a-zA-Z0-9])/g,
        "$$$1$$"
      )
      .replace(
        /\b([a-zA-Z0-9]+)([²³])\b/g,
        (_, base, sup) => `$${base}^${sup === "²" ? "2" : "3"}$`
      )
  );

  // 8. Wrap remaining standalone LaTeX commands outside math
  out = replaceOutsideMath(out, (seg) =>
    seg.replace(
      /(\\(?:times|div|pm|mp|cdot|le|ge|neq|approx|equiv|cong|sim|infty|pi|theta|alpha|beta|gamma|delta|sigma|omega|lambda|mu|therefore|because|implies|Rightarrow|rightarrow|to|perp|parallel|circ|triangle|angle|sin|cos|tan|cot|sec|csc)\b)/g,
      "$$$1$$"
    )
  );

  return out;
}

/**
 * Renders any remaining raw LaTeX in a plain segment via KaTeX if detected,
 * otherwise cleans up escaped characters.
 */
function renderPlainSegmentWithFallback(str, key) {
  if (!str) return null;
  if (/\\[a-zA-Z]+|[_^]\{/.test(str)) {
    const html = renderKaTeXMemo(str, false);
    return (
      <span
        key={key}
        className="katex-inline-wrapper inline"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  const cleaned = str
    .replace(/\\([%$&#_{}])/g, "$1")
    .replace(/\*{2,}/g, "");
  return <React.Fragment key={key}>{cleaned}</React.Fragment>;
}

function renderTextWithInlineMath(inputStr, keyPrefix = "m") {
  if (!inputStr) return null;

  const tokenRegex = /((?<!\\)\$\$[\s\S]*?(?<!\\)\$\$|(?<!\\)\$(?:\\.|[^$\\\n])+\$|<u(?:\s+[^>]*)?>[\s\S]*?<\/u>|\*\*[^*\n]+\*\*|(?<!\*)\*[^*\n]+\*(?!\*))/gi;
  const parts = inputStr.split(tokenRegex);

  return parts.map((part, index) => {
    if (!part) return null;
    const key = `${keyPrefix}-${index}`;

    if (part.startsWith("$$") && part.endsWith("$$") && part.length >= 4) {
      const inner = part.slice(2, -2);
      const html = renderKaTeXMemo(inner, true);
      return (
        <span
          key={key}
          className="katex-block-wrapper my-1.5 block overflow-x-auto max-w-full"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }

    if (part.startsWith("$") && part.endsWith("$") && part.length >= 2) {
      const inner = part.slice(1, -1);
      const html = renderKaTeXMemo(inner, false);
      return (
        <span
          key={key}
          className="katex-inline-wrapper inline"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }

    const uMatch = part.match(/^<u(?:\s+[^>]*)?>([\s\S]*?)<\/u>$/i);
    if (uMatch) {
      const uInner = uMatch[1];
      return (
        <u key={key} className="underline decoration-2 underline-offset-2 font-medium">
          {renderTextWithInlineMath(uInner, `${key}-u`)}
        </u>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      const boldInner = part.slice(2, -2);
      return (
        <strong key={key} className="font-semibold text-foreground">
          {renderTextWithInlineMath(boldInner, `${key}-b`)}
        </strong>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && !part.startsWith("**") && part.length >= 3) {
      const italicInner = part.slice(1, -1);
      return (
        <em key={key} className="italic text-foreground/90">
          {renderTextWithInlineMath(italicInner, `${key}-i`)}
        </em>
      );
    }

    return renderPlainSegmentWithFallback(part, key);
  });
}

/**
 * MathRenderer Component
 */
export const MathRenderer = React.memo(function MathRenderer({
  text,
  className = "",
  inline = false,
}) {
  const renderedContent = useMemo(() => {
    if (text === null || text === undefined) return null;
    const rawStr = typeof text === "string" ? text : String(text);
    if (!rawStr) return null;

    const cleanInput = sanitizeLatexString(rawStr);
    const autoWrapped = wrapUnDelimitedLatex(cleanInput);
    const hasTable = autoWrapped.includes("|") && autoWrapped.includes("\n");

    if (!hasTable) {
      return renderTextWithInlineMath(autoWrapped, "t");
    }

    const lines = autoWrapped.split("\n");
    const blocks = [];
    let tableLines = [];
    let textLines = [];

    const flushText = (idx) => {
      if (textLines.length === 0) return;
      const joined = textLines.join("\n");
      textLines = [];
      blocks.push(
        <span key={`txt-${idx}`} className="whitespace-pre-line">
          {renderTextWithInlineMath(joined, `txt-${idx}`)}
        </span>
      );
    };

    const flushTable = (idx) => {
      if (tableLines.length === 0) return;
      const rows = tableLines
        .filter((line) => !/^\|\s*[:\-]+(\s*\|\s*[:\-]+)*\s*\|?$/.test(line.trim()))
        .map((line) => {
          const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
          return trimmed.split("|").map((cell) => cell.trim());
        });
      tableLines = [];

      if (rows.length > 0) {
        const header = rows[0];
        const body = rows.slice(1);
        blocks.push(
          <div
            key={`tbl-${idx}`}
            className="my-2.5 overflow-x-auto rounded-lg border border-border/80 bg-card/60 shadow-2xs"
          >
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/60">
                  {header.map((cell, cIdx) => (
                    <th
                      key={cIdx}
                      className="px-3 py-2 font-semibold text-foreground border-r last:border-r-0 border-border/60 text-center"
                    >
                      {renderTextWithInlineMath(cell, `th-${idx}-${cIdx}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="border-b last:border-b-0 border-border/50 odd:bg-transparent even:bg-muted/20"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-3 py-1.5 text-foreground/90 border-r last:border-r-0 border-border/50 text-center"
                      >
                        {renderTextWithInlineMath(cell, `td-${idx}-${rIdx}-${cIdx}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      if (trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.length > 2) {
        flushText(i);
        tableLines.push(trimmed);
      } else {
        if (tableLines.length > 0) flushTable(i);
        textLines.push(lines[i]);
      }
    }
    flushTable(lines.length);
    flushText(lines.length + 1);

    return blocks;
  }, [text]);

  if (renderedContent === null) return null;

  const Wrapper = inline ? "span" : "div";
  return (
    <Wrapper
      className={`math-renderer leading-relaxed break-words ${
        inline ? "inline" : "w-full"
      } ${className}`}
    >
      {renderedContent}
    </Wrapper>
  );
});

export function cleanOrphanedDollars(str) {
  return sanitizeLatexString(str);
}

export function parseAndRenderMath(str, keyPrefix = "m") {
  const cleanInput = sanitizeLatexString(String(str || ""));
  const autoWrapped = wrapUnDelimitedLatex(cleanInput);
  return renderTextWithInlineMath(autoWrapped, keyPrefix);
}

export function prewarmQuestionMath(q) {
  if (!q || typeof q !== "object") return;
  const strings = [
    q.question,
    q.text,
    q.explanation,
    q.solution,
    ...(Array.isArray(q.options) ? q.options : []),
  ];
  for (let i = 0; i < strings.length; i++) {
    const raw = strings[i];
    if (!raw || typeof raw !== "string") continue;
    const clean = wrapUnDelimitedLatex(sanitizeLatexString(raw));
    const matches = clean.match(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g);
    if (!matches) continue;
    for (let j = 0; j < matches.length; j++) {
      const m = matches[j];
      if (m.startsWith("$$") && m.endsWith("$$") && m.length >= 4) {
        renderKaTeXMemo(m.slice(2, -2), true);
      } else if (m.startsWith("$") && m.endsWith("$") && m.length >= 2) {
        renderKaTeXMemo(m.slice(1, -1), false);
      }
    }
  }
}

export default MathRenderer;


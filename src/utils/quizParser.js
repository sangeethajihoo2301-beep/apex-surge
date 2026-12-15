/**
 * Industrial SSC Exam Quiz Parser & KaTeX Normalizer
 * Completely strips zero-width spaces, preserves Question IDs (e.g. 12S2.Q1., 12S3.Q3.),
 * formats mathematical expressions into pristine, valid KaTeX without token erasure or nested dollar crashes.
 */

// 1. Purge invisible characters injected by Google Docs / Telegram / mobile clipboards
export function cleanInvisibleUnicode(str) {
  if (!str || typeof str !== "string") return "";
  return str
    .replace(/[\u200B-\u200D\uFEFF]/g, "") // Zero-width spaces, joiners, BOM
    .replace(/[\u00A0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/g, " ") // Unicode spaces to ASCII
    .replace(/[\u2012-\u2015\u2212\uFE58\uFE63\uFF0D]/g, "-") // Unicode dashes/minus to ASCII '-'
    .replace(/__M_TOK_\d+__/g, "")
    .replace(/__MATH_TOK_\d+__/g, "")
    .replace(/___[A-Z0-9_]+___/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");
}

// 2. Pure Math Normalizer (Never erases equations, never nests dollar signs)
export function cleanEquationMath(str) {
  if (!str || typeof str !== "string") return "";

  let s = cleanInvisibleUnicode(str).replace(/\$/g, "").trim();
  s = s.replace(/\\\\([a-zA-Z]+)/g, "\\$1");
  s = s.replace(/≈/g, " \\approx ");
  s = s.replace(/<=>|<==>|\\iff/gi, " \\iff ");
  s = s.replace(/=>|==>|\\implies/gi, " \\implies ");
  s = s.replace(/÷/g, " \\div ");
  s = s.replace(/(?<=\d)\s*[x*×]\s*(?=\d)/g, " \\times ");

  // Roots: 3√3 -> 3\sqrt{3}, √2 -> \sqrt{2}, √15 -> \sqrt{15}
  s = s.replace(/(\d+)\s*√\s*([0-9a-zA-Z]+)/g, "$1\\sqrt{$2}");
  s = s.replace(/(?<![\\a-zA-Z0-9])√\s*([0-9a-zA-Z]+|\([^)]+\))/g, (_, v) => `\\sqrt{${v.replace(/[()]/g, "")}}`);
  s = s.replace(/\\sqrt\{([^{}]+)\s+\}/g, "\\sqrt{$1}");

  // Fractions: e.g. 6\sqrt{7}/7, 1/x, 14/(49-2)
  s = s.replace(/((?:\d*\\sqrt\{[^}]+\}|\d+|[a-zA-Z]|\([^)]+\))+)\s*\/\s*((?:\d*\\sqrt\{[^}]+\}|\d+|[a-zA-Z]|\([^)]+\))+)/g, (m, n, d) => {
    if (m.includes("http") || m.includes("km/h")) return m;
    const cleanN = n.replace(/^\((.*)\)$/, "$1").trim();
    const cleanD = d.replace(/^\((.*)\)$/, "$1").trim();
    return `\\frac{${cleanN}}{${cleanD}}`;
  });

  return s.trim();
}

// 3. Formats an individual explanation line
// Formats explanation step: ONLY uses KaTeX if actual LaTeX formulas (fractions, roots, powers) exist
export function formatDerivationStep(line) {
  if (!line || typeof line !== "string") return "";

  let s = cleanInvisibleUnicode(line).trim().replace(/^(\d+[\.\)]|[-*•▪▸►‣⁃])\s*/, "").trim();

  // Filter out redundant summary lines so they never become fake steps
  if (/^(?:Final\s*Answer|Correct\s*Answer|Answer|Option\s*[A-D])\b/i.test(s)) {
    return "";
  }

  // Fix literal operator collisions where $ was used as a symbol (e.g. a $ b $= a^2 + b^2$)
  s = s.replace(/\b([a-zA-Z0-9]+)\s*\$\s*([a-zA-Z0-9]+)\s*\$=\s*([^$]+)\$/g, "$1 \\$ $2 = $$$3$$");
  if (/\b[a-zA-Z0-9]\s*\$\s*[a-zA-Z0-9]\b/.test(s)) {
    s = s.replace(/([a-zA-Z0-9])\s*\$\s*([a-zA-Z0-9])/g, "$1 \\$ $2");
  }

  // Strip unbalanced single dollar signs
  const dollarCount = (s.match(/(?<!\\)\$/g) || []).length;
  if (dollarCount % 2 !== 0) {
    s = s.replace(/(?<!\\)\$/g, "");
  }

  // Convert unformatted powers: 13^2 -> 13², 14^2 -> 14²
  s = s.replace(/(\d+)\^2\b/g, "$1²").replace(/(\d+)\^3\b/g, "$1³");

  // Clean up leaked tokens
  s = s
    .replace(/__M_TOK_\d+__/g, "")
    .replace(/__MATH_TOK_\d+__/g, "")
    .replace(/\\div\$(?![0-9a-zA-Z])/g, "÷")
    .replace(/\\times\$(?![0-9a-zA-Z])/g, "×");

  // Count regular English words
  const englishWords = s.match(/[a-zA-Z]{2,}/g) || [];

  // If the line contains multiple English words (reasoning, series description, prose), KEEP IT AS NORMAL TEXT!
  if (englishWords.length >= 2) {
    // Only format specific inline math fragments like \sqrt or \frac if explicitly present and not already wrapped
    if (!s.includes("$") && /\\(sqrt|frac)|[a-zA-Z0-9]\^[0-9]/.test(s)) {
      return s.replace(/(\\sqrt(?:\[\d+\])?\{[^}]+\}|\\frac\{[^}]+\}\{[^}]+\})/g, "$$$1$");
    }
    return s;
  }

  // Pure algebraic equality lines (e.g., "x^2 = 3 + 5 + 2\sqrt{15} = 8 + 2\sqrt{15}")
  if (/\\(sqrt|frac)|[xyzabcABC]\^[0-9]/.test(s)) {
    const mathClean = s.replace(/\$/g, "").trim().replace(/\.$/, "");
    return `$${mathClean}$.`;
  }

  // Default: Plain text
  return s;
}

export function formatStemMath(stem) {
  let s = cleanInvisibleUnicode(stem).trim();

  // Convert roots: 3√3 -> 3\sqrt{3}, √7 -> \sqrt{7}
  s = s.replace(/(\d+)\s*√\s*([0-9a-zA-Z]+)/g, (_, c, v) => `$${c}\\sqrt{${v}}$`);
  s = s.replace(/(?<![0-9a-zA-Z])√\s*([0-9a-zA-Z]+|\([^)]+\))/g, (_, v) => `$\\sqrt{${v.replace(/[()]/g, "")}}$`);

  // Fractions: 6√7/7 or 1/x
  s = s.replace(/(?<![\\a-zA-Z0-9])([0-9a-zA-Z\\]+|\\sqrt\{[^}]+\})\s*\/\s*([0-9a-zA-Z\\]+|\\sqrt\{[^}]+\})/g, (m, n, d) => {
    if (m.includes("km/h") || m.includes("http")) return m;
    return `$\\frac{${n}}{${d}}$`;
  });

  // Unify adjacent math blocks separated only by arithmetic operators
  s = s.replace(/\$\s*([\+\-\*\/=≈<>±∓])\s*\$/g, " $1 ");

  return s.replace(/\${2,}/g, "$").replace(/\s{2,}/g, " ").trim();
}

// 5. Main Parsing Engine
export function parseRawQuizText(rawText, defaultSubject = "quant", defaultTopic = "Surds") {
  if (!rawText || !rawText.trim()) return [];

  // Strip all hidden Unicode characters BEFORE running boundary splits
  const cleanSource = cleanInvisibleUnicode(rawText).trim();

  let workingText = cleanSource;
  let detectedTopic = defaultTopic;

  const topHeaderMatch = workingText.match(/^([A-Za-z\s&–-]{2,30})\n+(?=[0-9A-Za-z*\[])/);
  if (topHeaderMatch && !topHeaderMatch[1].includes(".")) {
    detectedTopic = topHeaderMatch[1].trim();
    workingText = workingText.substring(topHeaderMatch[0].length).trim();
  }

  // Robust Boundary Split: Matches 12S2.Q1., 12S2.Q21., 12S2.Q23., 12S3.Q3., [17S1.Q22], 1., Q1.
  const questionSplitRegex = /(?:^|\n+)(?=(?:(?:\*?\[\s*[\w\.\-]+\s*\])|(?:\b\d{1,2}[A-Za-z]\d{1,2}[\._\-][Qq]\d{1,3}[\.:\)]?)|(?:\bQ(?:ues(?:tion)?)?\s*[\d]+[\.:\)]?)|(?:\b\d{1,3}\s*[\.\)]\s+)))/gi;

  const rawBlocks = workingText
    .split(questionSplitRegex)
    .map((b) => b.trim())
    .filter((b) => b.length > 5);

  const parsedQuestions = [];

  rawBlocks.forEach((block, idx) => {
    let cleanBlock = block;
    let questionIdPrefix = "";

    // Extract exact identifier (e.g. "12S2.Q1.", "12S2.Q21.", "[17S1.Q22]")
    const bracketedShift = cleanBlock.match(/^(\*?\[\s*[A-Za-z0-9_.]+\s*\])\s*/);
    const unbracketedShift = cleanBlock.match(/^(\d{1,2}[A-Za-z]\d{1,2}[\._\-][Qq]\d{1,3}[\.:\)]?)\s*/);

    if (bracketedShift) {
      questionIdPrefix = bracketedShift[1].trim() + " ";
      cleanBlock = cleanBlock.slice(bracketedShift[0].length).trim();
    } else if (unbracketedShift) {
      questionIdPrefix = unbracketedShift[1].trim() + " ";
      cleanBlock = cleanBlock.slice(unbracketedShift[0].length).trim();
    }

    // Locate options: a) ... b) ... c) ... d) ...
    const optionLabelRegex = /(?:^|\s{2,}|\n|\t)(?:\(?([a-dA-D1-4])\)|([a-dA-D1-4])\s*[-.):])\s*/g;
    const optionMatches = [...cleanBlock.matchAll(optionLabelRegex)];

    let questionStem = cleanBlock;
    let options = [];
    let detectedAnswer = -1;
    let formula = "";
    let explanation = "";

    if (optionMatches.length >= 4) {
      questionStem = cleanBlock.substring(0, optionMatches[0].index).trim();

      for (let i = 0; i < 4; i++) {
        const start = optionMatches[i].index + optionMatches[i][0].length;
        let end;

        if (i < 3) {
          end = optionMatches[i + 1].index;
        } else {
          // Terminate Option D before Answer, Formula, or Explanation
          const afterD = cleanBlock.substring(start);
          const stopMatch = afterD.match(/\n\s*(?:Answer|Ans|Correct|Key|Formula|Concept|Explanation|Solution|Step-by-step|Exp|Hint)\b/i);
          end = stopMatch ? start + stopMatch.index : cleanBlock.length;
        }

        let optText = cleanBlock.substring(start, end).trim();

        // Check for inline checkmark
        if (/[✓✔*]|\(Correct\)/i.test(optText)) {
          detectedAnswer = i;
          optText = optText.replace(/[✓✔*]|\(Correct\)/gi, "").trim();
        }

        // Format options: wrap math in $, keep prose in plain text
        if (/^[xyzabcABC]\s*[=><≥≤]\s*[xyzabcABC0-9]+$/.test(optText)) {
          options.push(`$${optText}$`);
        } else if (/√|\/|\^|\\sqrt|\\frac/.test(optText)) {
          options.push(`$${cleanEquationMath(optText)}$`);
        } else {
          options.push(optText);
        }
      }

      const postOptionsText = cleanBlock.substring(optionMatches[3].index);

      // Extract Answer
      const ansMatch = postOptionsText.match(/(?:Answer|Ans|Correct(?:\s*Option)?|Key)\s*[: -]?\s*(?:Option\s*)?\(?([A-Da-d1-4])\)?/i);
      if (ansMatch) {
        const letter = ansMatch[1].toUpperCase();
        detectedAnswer = letter >= "A" && letter <= "D" ? letter.charCodeAt(0) - 65 : parseInt(letter, 10) - 1;
      } else if (detectedAnswer === -1) {
        detectedAnswer = 0;
      }

      // Extract Formula and Explanation safely
      // 1. Match formula header strictly (only accept true mathematical identities)
      const formulaMatch = postOptionsText.match(/(?:Shortcut\s+Formula|Formula|Core\s+Concept)\s*[: -]?\s*([^\n]+(?:\n(?!(?:Explanation|Solution|Step-by-step))[^\n]+)*)/i);
      if (formulaMatch) {
        let fText = formulaMatch[1].trim();
        const isTooLong = (fText.match(/[a-zA-Z]{3,}/g) || []).length > 8;
        const isBogus = /stem|two numbers|ratio|let|sum|verification|question|bodmas|evaluating/i.test(fText);

        if (!isTooLong && !isBogus && /[=><\\]/.test(fText)) {
          formula = cleanEquationMath(fText);
        }
      }

      // 2. Extract Explanation cleanly without truncation or slicing errors
      const expMatch = postOptionsText.match(/(?:Explanation|Solution|Step-by-step Solution|Exp|Hint)\s*[: -]?\s*([\s\S]*)$/i);
      if (expMatch) {
        explanation = expMatch[1].trim();
      } else if (!formula && postOptionsText) {
        let afterAns = postOptionsText;
        const ansTag = afterAns.match(/(?:Answer|Ans|Correct(?:\s*Option)?|Key)\s*[: -]?\s*(?:Option\s*)?\(?[A-Da-d1-4]\)?/i);
        if (ansTag) {
          afterAns = afterAns.slice(ansTag.index + ansTag[0].length).trim();
        }
        explanation = afterAns.trim();
      }

      // Clean out truncation artifacts like "tion : • Stem :" or "tion : ..."
      if (explanation) {
        explanation = explanation
          .replace(/(?:^|\n)\s*(?:Explana)?tion\s*[: -]?\s*/gi, "\n")
          .replace(/(?:^|\n)\s*•?\s*Stem\s*[: -]?\s*[^\n]*/gi, "")
          .replace(/(?:^|\n)\s*(?:BODMAS|PEMDAS)(?:\s+(?:Hierarchy|Precedence|Rule|Order|Bracket\s+Resolution))?[: -]?\s*/gim, "\n")
          .replace(/(?:^|\n)\s*Mathematical(?:\s+Solution)?\s*[: -]?\s*/gim, "\n")
          .replace(/(?:^|\n)\s*Substituting\s+the\s+defined\s+operations[^\n]*/gim, "")
          .replace(/(?:^|\n)\s*Substituting\s+according\s+to\s+BODMAS[^\n]*/gim, "")
          .replace(/(?:^|\n)\s*Simplifying\s+the\s+equation\s+gives[^\n]*/gim, "")
          .trim();
      }
    } else {
      options = ["Option A", "Option B", "Option C", "Option D"];
    }

    if (detectedAnswer < 0 || detectedAnswer > 3) detectedAnswer = 0;

    const cleanId = questionIdPrefix.trim();
    const sidClean = cleanId.replace(/\.+$/, "");
    const formattedStem = `${questionIdPrefix}${formatStemMath(questionStem)}`.trim();

    parsedQuestions.push({
      id: `q_${Date.now()}_${idx + 1}`,
      questionNumber: idx + 1,
      shiftTag: cleanId,
      shift_id: sidClean,
      quesId: sidClean,
      question: formattedStem,
      options: options.length === 4 ? options : ["Option A", "Option B", "Option C", "Option D"],
      answer: detectedAnswer,
      formula: formula,
      explanation: explanation || "Step-by-step solution provided in review.",
      subject: defaultSubject,
      topic: detectedTopic,
    });
  });

  return parsedQuestions;
}

export function parseQuizText(rawText, options = {}) {
  const subject = typeof options === "string" ? options : (options?.subject || "quant");
  const topic = typeof options === "object" ? (options?.topic || "Surds") : "Surds";
  return parseRawQuizText(rawText, subject, topic);
}

export const parseBulkQuestions = parseQuizText;
export const cleanRawMath = cleanEquationMath;
export const cleanEquationString = cleanEquationMath;
export const cleanMathExpression = cleanEquationMath;
export const formatDerivationLine = formatDerivationStep;
export const formatExplanationSteps = (text) => {
  if (!text || typeof text !== "string") return "";
  return text.split("\n").map(formatDerivationStep).join("\n");
};
export const formatTargetedMath = (t) => formatStemMath(t);
export const formatKaTeXMath = (t) => formatStemMath(t);
export const normalizeSentenceMath = (t) => formatStemMath(t);

export default {
  cleanInvisibleUnicode,
  cleanEquationMath,
  cleanRawMath,
  cleanEquationString,
  cleanMathExpression,
  formatDerivationStep,
  formatDerivationLine,
  formatExplanationSteps,
  formatStemMath,
  normalizeSentenceMath,
  parseRawQuizText,
  parseQuizText,
  parseBulkQuestions,
  formatTargetedMath,
  formatKaTeXMath,
};

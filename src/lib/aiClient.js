// Client-side AI: Dual Google Gemini & Groq REST API integration with intelligent auto-detection.
// Gemini: gemini-2.5-flash / gemini-2.0-flash / gemini-flash-latest (Google AI Studio Free tier - precise, reliable academic verification).
// Groq: llama-3.3-70b-versatile / llama-3.1-8b-instant (OpenAI-compatible high-speed inference).

export const GEMINI_MODEL = "gemini-2.5-flash";
export const GROQ_MODEL = "llama-3.3-70b-versatile";
export const GROQ_FALLBACK_MODEL = "llama-3.1-8b-instant";
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

function makeAiError(message, extra = {}) {
  const err = /** @type {any} */ (new Error(message));
  return Object.assign(err, extra);
}

/* ── Centralized Unified API Key Storage & Detection ── */
export function getActiveKey() {
  try {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return "";
    const importMeta = /** @type {any} */ (import.meta);
    const proc = typeof globalThis !== "undefined" && "process" in globalThis ? /** @type {any} */ (globalThis).process : undefined;
    
    // Check Gemini keys first
    const geminiKey = (
      localStorage.getItem("GEMINI_API_KEY") ||
      localStorage.getItem("geminiApiKey") ||
      localStorage.getItem("apex_ai_gemini_key") ||
      importMeta.env?.VITE_GEMINI_API_KEY ||
      importMeta.env?.GEMINI_API_KEY ||
      proc?.env?.GEMINI_API_KEY ||
      ""
    ).trim();

    // Check Groq keys
    const groqKey = (
      localStorage.getItem("GROQ_API_KEY") ||
      localStorage.getItem("groqApiKey") ||
      localStorage.getItem("apex_ai_groq_key") ||
      importMeta.env?.VITE_GROQ_API_KEY ||
      importMeta.env?.GROQ_API_KEY ||
      proc?.env?.GROQ_API_KEY ||
      ""
    ).trim();

    return geminiKey || groqKey || "";
  } catch {
    return "";
  }
}

export function getGeminiKey() {
  try {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return "";
    const importMeta = /** @type {any} */ (import.meta);
    const proc = typeof globalThis !== "undefined" && "process" in globalThis ? /** @type {any} */ (globalThis).process : undefined;
    const key = (
      localStorage.getItem("GEMINI_API_KEY") ||
      localStorage.getItem("geminiApiKey") ||
      localStorage.getItem("apex_ai_gemini_key") ||
      importMeta.env?.VITE_GEMINI_API_KEY ||
      proc?.env?.GEMINI_API_KEY ||
      ""
    ).trim();
    if (key.startsWith("AIza")) return key;
    
    // Also check if groq key is actually a Gemini key
    const gKey = (localStorage.getItem("GROQ_API_KEY") || "").trim();
    if (gKey.startsWith("AIza")) return gKey;
    return key;
  } catch {
    return "";
  }
}

export function setGeminiKey(k) {
  try {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return;
    const val = k ? String(k).trim() : "";
    if (val) {
      localStorage.setItem("GEMINI_API_KEY", val);
      localStorage.setItem("geminiApiKey", val);
      localStorage.setItem("apex_ai_gemini_key", val);
    } else {
      localStorage.removeItem("GEMINI_API_KEY");
      localStorage.removeItem("geminiApiKey");
      localStorage.removeItem("apex_ai_gemini_key");
    }
    window.dispatchEvent(new CustomEvent("gemini-key-change", { detail: val }));
    window.dispatchEvent(new CustomEvent("ai-key-change", { detail: val }));
    window.dispatchEvent(new Event("storage"));
  } catch (e) {
    console.warn("Error setting Gemini API key in localStorage:", e);
  }
}

export function getGroqKey() {
  try {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return "";
    const importMeta = /** @type {any} */ (import.meta);
    const proc = typeof globalThis !== "undefined" && "process" in globalThis ? /** @type {any} */ (globalThis).process : undefined;
    const key = (
      localStorage.getItem("GROQ_API_KEY") ||
      localStorage.getItem("groqApiKey") ||
      localStorage.getItem("apex_ai_groq_key") ||
      importMeta.env?.VITE_GROQ_API_KEY ||
      proc?.env?.GROQ_API_KEY ||
      ""
    ).trim();
    return key;
  } catch {
    return "";
  }
}

export function setGroqKey(k) {
  try {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return;
    const val = k ? String(k).trim() : "";
    if (val) {
      localStorage.setItem("GROQ_API_KEY", val);
      localStorage.setItem("groqApiKey", val);
      localStorage.setItem("apex_ai_groq_key", val);
      // If it starts with AIza, also save as Gemini key for seamless compatibility
      if (val.startsWith("AIza")) {
        localStorage.setItem("GEMINI_API_KEY", val);
      }
    } else {
      localStorage.removeItem("GROQ_API_KEY");
      localStorage.removeItem("groqApiKey");
      localStorage.removeItem("apex_ai_groq_key");
    }
    window.dispatchEvent(new CustomEvent("groq-key-change", { detail: val }));
    window.dispatchEvent(new CustomEvent("gemini-key-change", { detail: val }));
    window.dispatchEvent(new CustomEvent("ai-key-change", { detail: val }));
    window.dispatchEvent(new Event("storage"));
  } catch (e) {
    console.warn("Error setting Groq API key in localStorage:", e);
  }
}

export function detectProvider() {
  const gemini = getGeminiKey();
  if (gemini && gemini.startsWith("AIza")) return "gemini";
  const groq = getGroqKey();
  if (groq && groq.startsWith("gsk_")) return "groq";
  if (gemini) return "gemini";
  if (groq) return "groq";
  return "none";
}

export function hasUsableKey() {
  return Boolean(getGeminiKey() || getGroqKey() || getActiveKey());
}

export function getProviderStatus() {
  const p = detectProvider();
  if (p === "gemini") return "Gemini AI Active (Google AI Studio)";
  if (p === "groq") return "Groq AI Active";
  return "No AI Key Set";
}

export function getProvider() {
  return detectProvider();
}

export function setProvider() {}

async function safeText(resp) {
  try {
    return await resp.text();
  } catch {
    return "";
  }
}

/* ── Robust JSON Parsing with Code Block Stripping ── */
function tryRepairJson(str) {
  if (!str || typeof str !== "string") return null;
  let cleaned = str.trim();

  // Strip markdown code fences (```json ... ``` or ``` ... ```)
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();

  // Direct parse attempt
  try {
    return JSON.parse(cleaned);
  } catch {}

  // Match outermost JSON block if surrounding text exists
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {}
  }

  // Match outermost JSON array if returned as array directly
  const arrayMatch = cleaned.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    try {
      const arr = JSON.parse(arrayMatch[0]);
      return { questions: arr };
    } catch {}
  }

  // Handle truncation repair if trailing braces/brackets were cut off
  const lastObj = cleaned.lastIndexOf("}");
  if (lastObj !== -1) {
    const candidate = cleaned.slice(0, lastObj + 1);
    let openBrackets = (candidate.match(/\[/g) || []).length - (candidate.match(/\]/g) || []).length;
    let openBraces = (candidate.match(/\{/g) || []).length - (candidate.match(/\}/g) || []).length;
    let suffix = "";
    while (openBraces > 0) { suffix += "}"; openBraces--; }
    while (openBrackets > 0) { suffix += "]"; openBrackets--; }
    try {
      return JSON.parse(candidate + suffix);
    } catch {
      try {
        return JSON.parse(candidate);
      } catch {}
    }
  }

  return null;
}

/* ── Google Gemini API Integration (High Precision Academic Solver) ── */
export async function geminiJson(prompt, opts = {}) {
  const key = getGeminiKey() || getActiveKey();
  if (!key) {
    throw makeAiError("No Gemini API Key found. Please add your key in Settings.", { isMissingKey: true });
  }

  const systemMessage =
    opts.systemInstruction ||
    opts.systemMessage ||
    `You are a strict academic exam solver for Maths and Reasoning competitive exams (SSC CGL, Speed Math, Bank PO).
CRITICAL FOR EXPLANATIONS: NEVER provide vague, textbook filler like 'Evaluating according to standard BODMAS' or 'Mathematical Solution'. You MUST show the EXACT direct calculations line-by-line:
Example:
Step 1: Sum of numbers = (28 + 22) = 50
Step 2: Multiply by 8 = 50 × 8 = 400
Result: 400 (Option B)
When generating quiz explanations, use clear mathematical typography (e.g., \\frac{a}{b}, \\times). Always include proper whitespace padding between numbers, words, and units (e.g., write 15 m/s instead of 15m/s, and 10 sec instead of 10seconds). Ensure a full line break between every individual bullet point (• ...) so they never crowd together, and limit explanations to 3-4 short lines max. Output valid JSON.`;

  const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest", "gemini-3.8-flash", "gemini-1.5-flash"];
  let lastErr = null;

  for (const model of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
      const payload = {
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemMessage}\n\nTask:\n${prompt}\n\nSTRICT REQUIREMENT: Output valid JSON only.` }],
          },
        ],
        generationConfig: {
          temperature: opts.temperature != null ? opts.temperature : 0.1,
          responseMimeType: "application/json",
        },
      };

      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 16000) : null;

      let resp;
      try {
        resp = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller?.signal,
        });
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
      }

      if (!resp.ok) {
        let errBody = "";
        try {
          const jsonErr = await resp.json();
          errBody = jsonErr?.error?.message || JSON.stringify(jsonErr);
        } catch {
          errBody = await safeText(resp);
        }
        throw makeAiError(`Gemini ${resp.status}: ${errBody}`, { status: resp.status });
      }

      const data = await resp.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!rawText.trim()) throw new Error("Gemini returned empty response.");

      const parsed = tryRepairJson(rawText);
      if (parsed) return parsed;
      throw new Error("Unable to parse JSON from Gemini response.");
    } catch (e) {
      lastErr = e;
      if (e.status === 400 && String(e.message).includes("API_KEY_INVALID")) {
        throw makeAiError("Invalid Gemini API Key. Please verify key from Google AI Studio.", { isInvalidKey: true });
      }
    }
  }

  throw lastErr || new Error("Failed to get response from Gemini API.");
}

async function geminiText(prompt, opts = {}) {
  const key = getGeminiKey() || getActiveKey();
  if (!key) {
    throw makeAiError("No Gemini API Key found. Please add your key in Settings.", { isMissingKey: true });
  }

  const systemMessage =
    opts.systemInstruction ||
    opts.systemMessage ||
    "You are an expert SSC exam coach and study assistant. Provide clear, accurate, and motivating solutions.";

  const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest", "gemini-3.8-flash", "gemini-1.5-flash"];
  let lastErr = null;

  for (const model of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
      const payload = {
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemMessage}\n\n${prompt}` }],
          },
        ],
        generationConfig: {
          temperature: opts.temperature != null ? opts.temperature : 0.4,
        },
      };

      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 16000) : null;

      let resp;
      try {
        resp = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller?.signal,
        });
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
      }

      if (!resp.ok) {
        let errBody = "";
        try {
          const jsonErr = await resp.json();
          errBody = jsonErr?.error?.message || JSON.stringify(jsonErr);
        } catch {
          errBody = await safeText(resp);
        }
        throw makeAiError(`Gemini ${resp.status}: ${errBody}`, { status: resp.status });
      }

      const data = await resp.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (rawText.trim()) return rawText;
    } catch (e) {
      lastErr = e;
    }
  }

  throw lastErr || new Error("Failed to get text response from Gemini API.");
}

/* ── Groq API Call for Structured JSON Output ── */
export async function groqJson(prompt, opts = {}) {
  const key = getGroqKey() || getActiveKey();
  if (!key) {
    throw makeAiError("No API Key found. Please add your key in Settings or Profile.", { isMissingKey: true });
  }

  const defaultMaxTokens = prompt.length < 2500 ? 2048 : (prompt.length < 6000 ? 4096 : 8192);
  const maxTokens = opts.maxTokens || defaultMaxTokens;

  const systemMessage =
    opts.systemInstruction ||
    opts.systemMessage ||
    "You are a strict, ultra-precise question parser and extractor for Maths and Reasoning exams. Structure all questions into the exact JSON format requested. When generating quiz explanations, use clear mathematical typography (e.g., \\frac{a}{b}, \\times). Always include proper whitespace padding between numbers, words, and units (e.g., write 15 m/s instead of 15m/s, and 10 sec instead of 10seconds). Ensure a full line break between every individual bullet point (• ...) so they never crowd together, and limit explanations to 3-4 short lines max. Output ONLY valid JSON.";

  const modelsToTry = [GROQ_MODEL, GROQ_FALLBACK_MODEL, "llama-3.3-70b-versatile", "llama-3.1-8b-instant", "llama3-70b-8192", "llama3-8b-8192", "gemma2-9b-it", "mixtral-8x7b-32768"];
  let lastError = null;

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timeoutId = controller ? setTimeout(() => controller.abort(), 16000) : null;

        let resp;
        try {
          resp = await fetch(GROQ_ENDPOINT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${key}`,
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: "system", content: systemMessage },
                { role: "user", content: prompt },
              ],
              response_format: { type: "json_object" },
              temperature: opts.temperature != null ? opts.temperature : 0.1,
              max_tokens: maxTokens,
            }),
            signal: controller?.signal,
          });
        } finally {
          if (timeoutId) clearTimeout(timeoutId);
        }

        if (resp.status === 429 && attempt === 0) {
          await new Promise((r) => setTimeout(r, 1200));
          continue;
        }

        if (!resp.ok) {
          let errText = "";
          try {
            const errData = await resp.json();
            errText = errData?.error?.message || JSON.stringify(errData);
          } catch {
            errText = await safeText(resp);
          }

          const status = resp.status;
          const isRateLimit = status === 429 || errText.includes("429") || errText.toLowerCase().includes("rate limit");
          const isInvalidKey = status === 401 || errText.toLowerCase().includes("invalid api key");

          throw makeAiError(`${status} ${resp.statusText || ""}: ${errText}`.trim(), {
            status,
            isRateLimit,
            isInvalidKey,
          });
        }

        const data = await resp.json();
        const text = data?.choices?.[0]?.message?.content || "";
        if (!text.trim()) throw new Error("Groq AI returned empty content.");

        const repaired = tryRepairJson(text);
        if (repaired) return repaired;

        throw makeAiError("Could not parse JSON from Groq AI output.", { rawText: text });
      } catch (e) {
        lastError = e;
        if (e.isMissingKey || e.isInvalidKey) throw e;
        if (e.isRateLimit && attempt === 0) {
          await new Promise((r) => setTimeout(r, 1200));
          continue;
        }
        if (e.status === 404 || String(e.message).includes("model")) break;
      }
    }
  }

  throw lastError || new Error("Failed to generate response from Groq. Please check your API key in Settings.");
}

/* ── Groq API Call for Text ── */
async function groqText(prompt, opts = {}) {
  const key = getGroqKey() || getActiveKey();
  if (!key) {
    throw makeAiError("No API Key found. Please add your key in Settings or Profile.", { isMissingKey: true });
  }

  const defaultMaxTokens = 2048;
  const maxTokens = opts.maxTokens || defaultMaxTokens;

  const systemMessage =
    opts.systemInstruction ||
    opts.systemMessage ||
    `You are an expert SSC exam coach and solver for Maths and Reasoning competitive exams.
CRITICAL FOR EXPLANATIONS: NEVER provide vague, textbook filler like 'Evaluating according to standard BODMAS' or 'Mathematical Solution'. You MUST show the EXACT direct calculations line-by-line:
Example:
Step 1: Sum of numbers = (28 + 22) = 50
Step 2: Multiply by 8 = 50 × 8 = 400
Result: 400 (Option B)
Provide accurate, clear, and direct step-by-step calculations.`;

  const modelsToTry = [GROQ_MODEL, GROQ_FALLBACK_MODEL, "llama-3.3-70b-versatile", "llama-3.1-8b-instant", "llama3-70b-8192", "llama3-8b-8192", "gemma2-9b-it", "mixtral-8x7b-32768"];
  let lastError = null;

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timeoutId = controller ? setTimeout(() => controller.abort(), 16000) : null;

        let resp;
        try {
          resp = await fetch(GROQ_ENDPOINT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${key}`,
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: "system", content: systemMessage },
                { role: "user", content: prompt },
              ],
              temperature: opts.temperature != null ? opts.temperature : 0.6,
              max_tokens: maxTokens,
            }),
            signal: controller?.signal,
          });
        } finally {
          if (timeoutId) clearTimeout(timeoutId);
        }

        if (resp.status === 429 && attempt === 0) {
          await new Promise((r) => setTimeout(r, 1200));
          continue;
        }

        if (!resp.ok) {
          let errText = "";
          try {
            const errData = await resp.json();
            errText = errData?.error?.message || JSON.stringify(errData);
          } catch {
            errText = await safeText(resp);
          }
          const status = resp.status;
          const isInvalidKey = status === 401 || errText.toLowerCase().includes("invalid api key");
          const isRateLimit = status === 429 || errText.includes("429") || errText.toLowerCase().includes("rate limit");

          throw makeAiError(`${status} ${resp.statusText || ""}: ${errText}`.trim(), {
            status,
            isInvalidKey,
            isRateLimit,
          });
        }

        const data = await resp.json();
        const text = data?.choices?.[0]?.message?.content || "";
        if (text.trim()) return text;
      } catch (e) {
        lastError = e;
        if (e.isMissingKey || e.isInvalidKey) throw e;
        if (e.isRateLimit && attempt === 0) {
          await new Promise((r) => setTimeout(r, 1200));
          continue;
        }
        if (e.status === 404 || String(e.message).includes("model")) break;
      }
    }
  }

  throw lastError || new Error("Failed to generate text response from Groq.");
}

/* ── STRICT PRESERVATION: Exact Raw Text Preserved ── */
function normalizeQuestions(parsed) {
  const raw = Array.isArray(parsed?.questions)
    ? parsed.questions
    : Array.isArray(parsed)
    ? parsed
    : [];

  const pickAnswer = (q) => {
    for (const k of ["answer", "correctOption", "correct_answer", "correct", "answerIndex", "correctIndex", "correct_option"]) {
      if (q[k] != null) {
        const val = q[k];
        if (typeof val === "number" && Number.isFinite(val)) return val;
        if (typeof val === "string") {
          const parsedInt = parseInt(val, 10);
          if (!isNaN(parsedInt)) return parsedInt;
          const charCode = val.trim().toUpperCase().charCodeAt(0);
          if (charCode >= 65 && charCode <= 68) return charCode - 65;
        }
      }
    }
    return 0;
  };

  return raw
    .map((q) => {
      const options = Array.isArray(q.options)
        ? q.options.map((o) => (o == null ? "" : String(o)))
        : [];

      let answer = pickAnswer(q);
      if (!Number.isFinite(answer) || answer < 0 || answer >= options.length) {
        answer = 0;
      }

      const optionExplanations = Array.isArray(q.optionExplanations)
        ? q.optionExplanations.map((e) => (e == null ? "" : String(e)))
        : ["", "", "", ""];

      return {
        question: q.question == null ? "" : String(q.question),
        options,
        answer,
        explanation: q.explanation == null ? "" : String(q.explanation),
        optionExplanations,
      };
    })
    .filter((q) => q.question && q.options.length >= 2);
}

/* ── Public AI Execution Functions (Gemini Primary with Auto Groq Fallback) ── */
export async function generateQuestions(prompt, opts = {}) {
  prompt = String(prompt || "").slice(0, 16000);
  const geminiKey = getGeminiKey();
  const groqKey = getGroqKey();

  let parsed = null;
  if (geminiKey) {
    try {
      parsed = await geminiJson(prompt, opts);
    } catch (err) {
      console.warn("Gemini API error/rate-limit encountered:", err);
      if (groqKey) {
        console.info("Falling back to Groq AI...");
        parsed = await groqJson(prompt, opts);
      } else {
        throw err;
      }
    }
  } else if (groqKey) {
    parsed = await groqJson(prompt, opts);
  } else {
    throw makeAiError("No AI Key configured. Please add your Gemini or Groq API key in Settings.", { isMissingKey: true });
  }

  const qs = normalizeQuestions(parsed);
  if (!qs.length) {
    throw new Error("AI returned no usable questions. Please check the text and try again.");
  }
  return { questions: qs };
}

export async function generateText(prompt, opts = {}) {
  prompt = String(prompt || "").slice(0, 16000);
  const geminiKey = getGeminiKey();
  const groqKey = getGroqKey();

  if (geminiKey) {
    try {
      const text = await geminiText(prompt, opts);
      return { text };
    } catch (err) {
      console.warn("Gemini API error/rate-limit encountered:", err);
      if (groqKey) {
        console.info("Falling back to Groq AI...");
        const text = await groqText(prompt, opts);
        return { text };
      }
      throw err;
    }
  } else if (groqKey) {
    const text = await groqText(prompt, opts);
    return { text };
  } else {
    throw makeAiError("No AI Key configured. Please add your Gemini or Groq API key in Settings.", { isMissingKey: true });
  }
}

export async function recheckQuestionWithAI({
  question,
  options = [],
  userAnswer = null,
  markedAnswer = null,
  explanation = "",
  type = "quiz",
  subject = "general",
}) {
  const geminiKey = getGeminiKey();
  const groqKey = getGroqKey();

  if (!geminiKey && !groqKey) {
    throw makeAiError("No AI Key configured. Please add your Gemini or Groq API key in Settings.", { isMissingKey: true });
  }

  const systemMessage = `You are a strict academic exam content auditor and verification specialist for SSC CGL competitive exams (Maths, Reasoning, English, General Awareness/GS) matching official Testbook sources.
Your task is to recheck questions against official Testbook and SSC CGL answer keys.

CRITICAL EXPERT VALIDATION PRINCIPLE:
In competitive exam question banks and transcription datasets, QUESTION PROMPTS and OPTIONS often contain typos, OCR misreads, wrong digits, missing powers/signs, dropped words, or misaligned formatting.
DO NOT simply change the answer to fit a flawed question!
Instead:
1. FIRST AUDIT QUESTION & OPTIONS: Check if the question text or options have errors (e.g. algebra exponent typos, missing words in sentence, wrong PIN code in address matching, unclosed brackets).
2. Fix and restore the authentic question text and options as published in authentic Testbook / SSC CGL past papers.
3. THEN VERIFY THE OFFICIAL ANSWER KEY based on the authentic question.
4. Output a CRISP, CLEAN, SHORT verification report in JSON format.

CRITICAL FORMATTING INSTRUCTIONS FOR EXPLANATIONS:
- CRITICAL FOR EXPLANATIONS: NEVER provide vague, textbook filler like 'Evaluating according to standard BODMAS' or 'Mathematical Solution'. You MUST show the EXACT direct calculations line-by-line:
  Example:
  Step 1: Sum of numbers = (28 + 22) = 50
  Step 2: Multiply by 8 = 50 × 8 = 400
  Result: 400 (Option B)
- Use clear mathematical typography (e.g. \\frac{a}{b}, \\times, exponents).
- Always include proper whitespace padding between numbers, words, and units (e.g., write 15 m/s instead of 15m/s, and 10 sec instead of 10seconds).
- Ensure a full line break between every individual bullet point (• ...) so they never crowd together, and limit explanations to 3-4 short lines max.

Output ONLY a JSON object with this exact structure:
{
  "hasQuestionError": true or false,
  "hasOptionError": true or false,
  "isMarkedAnswerCorrect": true or false,
  "isUserAnswerCorrect": true or false,
  "trueCorrectOption": "Exact verified correct answer (e.g. 'Option A: 10 sec')",
  "verdictTitle": "Short verdict heading (e.g., 'Testbook Source Match', 'Question Typo Corrected & Key Verified', 'Key Discrepancy')",
  "status": "correct" or "discrepancy" or "ambiguous",
  "correctedSentence": "Full corrected authentic question/sentence or direct solution statement",
  "detectedErrors": ["list of specific question or option errors identified and fixed"],
  "verificationSummary": "1-2 concise sentences summarizing the error rectification and official key verification",
  "stepByStepProof": "• Step 1\\n• Step 2\\n• Step 3",
  "detailedExplanation": "• Point 1\\n• Point 2",
  "officialSource": "Testbook Verified PYQ / SSC Official Answer Key"
}`;

  const prompt = `Please rigorously audit and verify this ${type === "calculation" ? "calculation problem" : "SSC CGL question"} against official Testbook PYQ sources:

Subject: ${subject.toUpperCase()}
Question / Problem:
${question}

${options && options.length ? `Options:\n${options.map((opt, i) => `${String.fromCharCode(65 + i)}) ${opt}`).join("\n")}\n` : ""}
User's Answer: "${userAnswer != null ? userAnswer : 'Not answered'}"
Marked Correct Answer: "${markedAnswer != null ? markedAnswer : 'N/A'}"
${explanation ? `Existing Explanation: "${explanation}"` : ""}

Remember: Fix question errors and option errors FIRST to match official Testbook exam source, and then verify the answer key.`;

  if (geminiKey) {
    try {
      return await geminiJson(prompt, {
        systemMessage,
        temperature: 0.1,
      });
    } catch (err) {
      console.warn("Gemini recheck failed/rate-limited, attempting Groq fallback:", err);
      if (groqKey) {
        return await groqJson(prompt, {
          systemMessage,
          temperature: 0.1,
          maxTokens: 2048,
        });
      }
      throw err;
    }
  } else {
    return await groqJson(prompt, {
      systemMessage,
      temperature: 0.1,
      maxTokens: 2048,
    });
  }
}

/* ── Copy Question & Web Search Utilities (Zero-State-Loss) ── */
export function formatQuestionForClipboard({ question = "", options = [], explanation = "" }) {
  let text = `SSC CGL Question:\n${question.trim()}\n\n`;
  if (Array.isArray(options) && options.length > 0) {
    text += `Options:\n` + options.map((opt, i) => `${String.fromCharCode(65 + i)}) ${opt}`).join("\n") + "\n\n";
  }
  if (explanation) {
    text += `Official Solution / Note:\n${explanation.trim()}\n`;
  }
  return text.trim();
}

export async function copyQuestionToClipboard({ question = "", options = [], explanation = "" }) {
  const text = formatQuestionForClipboard({ question, options, explanation });
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}

  // Fallback copy using textarea
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.style.position = "fixed";
    el.style.left = "-9999px";
    document.body.appendChild(el);
    el.select();
    document.execCommand("copy");
    document.body.removeChild(el);
    return true;
  } catch {
    return false;
  }
}

function openExternalSearchUrl(url) {
  if (typeof window === "undefined" || !url) return;
  window.__APEX_EXTERNAL_SEARCH_TS__ = Date.now();
  try {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

export function searchQuestionOnWeb({ question = "", options = [] }) {
  if (!question) return;
  // Clean question text for concise web query
  const cleanQ = question.replace(/[\n\r]+/g, " ").replace(/\s+/g, " ").trim();
  const query = `${cleanQ} ssc cgl pyq`.slice(0, 250);
  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  openExternalSearchUrl(searchUrl);
}

/**
 * Searches the question specifically on Testbook.com (Official Exam PYQ Source)
 */
export function searchQuestionOnTestbook({ question = "", options = [], shift = "" }) {
  if (!question) return;
  const cleanSnippet = question.replace(/[\n\r]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
  const query = `site:testbook.com "${cleanSnippet}" ${shift ? `SSC CGL ${shift}` : "SSC CGL"}`;
  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  openExternalSearchUrl(searchUrl);
}



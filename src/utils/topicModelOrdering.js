/**
 * Same-Type / Same-Model Ordering Engine for Reasoning & English SSC CGL Topic Quizzes.
 *
 * Mirrors the Maths model ordering architecture so every Reasoning and English topic
 * groups strictly identical question types together (e.g., Active->Passive grouped separately
 * from Passive->Active; Sign Interchange grouped separately from Symbol Substitution;
 * Coded Blood Relations grouped separately from Pointing-to-Photo; Correctly Spelt separate
 * from Incorrectly Spelt; Direct Word Synonyms separate from Contextual Sentence Synonyms),
 * then sorts cleanly by sub-type, year descending (2026 first, then 2025), and ID.
 */

function cleanQuestionText(text) {
  return String(text || "")
    .replace(/^\d+[A-Z]{1,2}\d*\.Q\d+\.?\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normKey(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[–—/-]/g, " ")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getNumericYear(q) {
  if (!q) return 2025;
  if (q.year === 2026 || Number(q.year) === 2026) return 2026;
  if (String(q.id || "").startsWith("cgl_2026_")) return 2026;
  return 2025;
}

const m = (order, signature, label, test) => ({ order, signature, label, test });

/* ============================ REASONING RULES ============================ */
const REASONING_RULES = {
  "mathematical operations": [
    {
      order: 1,
      name: "Model 1: Sign Interchange to Correct Equation",
      test: (q) =>
        (/\b(two\s+signs|signs?\s+(?:should|need\s+to)\s+be\s+interchanged|interchange\s+two\s+signs)\b/i.test(q) ||
          /\binterchang(?:ing|e)\s+[+×÷−\-/*]\s*(?:and|&)\s*[+×÷−\-/*]/i.test(q)) &&
        !/\b(numbers?|digits?)\b/i.test(q) &&
        !/\binterchang(?:ing|e)\b.*\b\d+\s*(?:and|&)\s*\d+/i.test(q),
      methods: [
        m(1, "mo_sign_interchange_bracket", "Sign Interchange with Brackets", (q) => /[{}[\]()]/.test(q)),
        m(2, "mo_sign_interchange_plain", "Standard Two-Sign Interchange", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Number or Sign-and-Number Interchange",
      test: (q) =>
        /\b(two\s+numbers|numbers?\s+(?:and\s+two\s+signs|should\s+be\s+interchanged)|digits?\s+should\s+be\s+interchanged)\b/i.test(q) ||
        /\binterchang(?:ing|e)\b.*\b\d+\s*(?:and|&)\s*\d+/i.test(q),
      methods: [
        m(1, "mo_number_and_sign_interchange", "Number and Sign Combined Interchange", (q) => /\bsigns?\b|[+×÷−\-]\s*(?:&|and)\s*[+×÷−\-]/i.test(q)),
        m(2, "mo_number_only_interchange", "Two-Number Interchange", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Symbol or Letter Meaning Substitution",
      test: (q) =>
        /\b(means|stands\s+for|denotes|represents|coded\s+as|interchanged\s+as\s+follows)\b/i.test(q) ||
        /[#@$%&+×÷−\-/*]\s*=\s*[+×÷−\-/*]/.test(q),
      methods: [
        m(1, "mo_letter_code_substitution", "Letter-to-Operator Substitution", (q) => /\b[A-Z]\s*(?:means|stands\s+for|denotes|represents|=)\s*['‘"]?[+×÷−\-/*]/i.test(q)),
        m(2, "mo_symbol_to_op_substitution", "Special Symbol to Operator Substitution", (q) => /[#@$%&]\s*(?:=|means|stands\s+for|denotes|represents)/i.test(q)),
        m(3, "mo_symbol_swap_substitution", "Operator-to-Operator Reassignment", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Custom Binary Operator Pattern and Rule",
      test: (q) =>
        /\d+\s*[@#$%&*]\s*\d+\s*=/.test(q) ||
        /\b[a-zA-Z]\s*[@#$%&]\s*[a-zA-Z]\s*=/.test(q),
      methods: [
        m(1, "mo_custom_operator_formula", "Explicit Formula Binary Operator (A % B = ...)", (q) => /\b[a-zA-Z]\s*[@#$%&]\s*[a-zA-Z]\s*=/.test(q)),
        m(2, "mo_custom_operator_pattern", "Deduce Hidden Binary Operator Pattern", () => true),
      ],
    },
    {
      order: 5,
      name: "Model 5: Sequential Operator Fill and Equation Evaluation",
      test: () => true,
      methods: [
        m(1, "mo_fill_blanks_operators", "Sequential Operator Placement (* or blanks)", (q) => /\*|\breplace\b|\bsequential/i.test(q)),
        m(2, "mo_evaluate_bodmas", "Direct BODMAS and Algebraic Evaluation", () => true),
      ],
    },
  ],

  "blood relations": [
    {
      order: 1,
      name: "Model 1: Coded Symbol Blood Relations",
      test: (q) => /\bmeans\b/i.test(q) && /[@#$%&*+×÷−\-<>]/.test(q),
      methods: [
        m(1, "br_coded_reverse", "Coded Blood Relation (Reverse Direction Q to P)", (q) => /['‘"][A-Z]\s*[@#$%&*+×÷−\-]\s*[A-Z]['’"]\s*means\s*['‘"]?[BQR]\s+is/i.test(q)),
        m(2, "br_coded_forward", "Coded Blood Relation (Forward Direction A to B)", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Pointing to Photograph or Dialogue Introduction",
      test: (q) =>
        /\b(photo|photograph|picture|pointing\s+to|introducing|introduces|looking\s+at\s+a\s+portrait)\b/i.test(q) ||
        /\b(?:says|said|told|tells|remarked|replied|states)\b[^.?!]{0,40}["“]/i.test(q),
      methods: [
        m(1, "br_pointing_photo", "Pointing to Photo or Portrait", (q) => /\b(photo|photograph|picture|portrait|pointing)\b/i.test(q)),
        m(2, "br_dialogue_intro", "Direct Dialogue and Person Introduction", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Family Tree and Puzzle Relations",
      test: () => true,
      methods: [
        m(1, "br_family_tree_puzzle", "Multi-Member Family Tree Deduction", () => true),
      ],
    },
  ],

  "number series": [
    {
      order: 1,
      name: "Model 1: Missing Term in Number Series",
      test: (q) => !/\b(wrong|incorrect|odd\s+term|does\s+not\s+belong)\b/i.test(q),
      methods: [
        m(1, "ns_missing_question_mark", "Find Missing Term (?)", (q) => /\?/.test(q)),
        m(2, "ns_next_term", "Find Next Term in Sequence", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Wrong Number in Series",
      test: () => true,
      methods: [
        m(1, "ns_wrong_term", "Identify Incorrect Term in Series", () => true),
      ],
    },
  ],

  "alphabet series": [
    {
      order: 1,
      name: "Model 1: Repeated Letter Pattern Fill-in-the-Blanks",
      test: (q) => /_{2,}|_\s*[a-z]\s*_|blanks?\s+in\s+the\s+given\s+letter\s+series/i.test(q),
      methods: [
        m(1, "as_fill_blanks", "Continuous Pattern Letter Blanks", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Alphanumeric Mixed Series",
      test: (q) => /\b[A-Z]+\d+|\d+[A-Z]+\b/.test(q),
      methods: [
        m(1, "as_alphanumeric", "Alphanumeric Cluster Series", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Letter-Cluster Series",
      test: () => true,
      methods: [
        m(1, "as_letter_cluster", "Letter-Cluster Progression Series", () => true),
      ],
    },
  ],

  "word coding and decoding": [
    {
      order: 1,
      name: "Model 1: Word to Number Value Coding",
      test: (q) => /\bcoded\s+as\s+['‘"]?\d+|\bwritten\s+as\s+['‘"]?\d+/i.test(q),
      methods: [
        m(1, "wc_word_to_number", "Word Coded into Digits", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Sentence or Phrase Substitution Coding",
      test: (q) => /\bmeans\b/i.test(q) || /['‘"][a-z]+\s+[a-z]+/i.test(q),
      methods: [
        m(1, "wc_sentence_phrase", "Multi-Word Sentence Coding", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Letter-to-Letter Word Coding",
      test: () => true,
      methods: [
        m(1, "wc_letter_shift", "Direct Letter-Shift Word Coding", () => true),
      ],
    },
  ],

  "syllogism reasoning": [
    {
      order: 1,
      name: "Model 1: Possibility Based Syllogism",
      test: (q) => /\bpossibilit(?:y|ies)\b/i.test(q),
      methods: [
        m(1, "syl_possibility", "Syllogism with Possibility Conclusions", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Negative (No / Some Not) Syllogism",
      test: (q) => /\bno\s+[a-z]+\s+(?:is|are)\b|\bsome\s+[a-z]+\s+are\s+not\b/i.test(q),
      methods: [
        m(1, "syl_negative", "Syllogism with Negative Statements", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Positive (All / Some) Syllogism",
      test: () => true,
      methods: [
        m(1, "syl_positive", "Standard All and Some Syllogism", () => true),
      ],
    },
  ],

  "letter and alphanumeric classification": [
    {
      order: 1,
      name: "Model 1: Alphanumeric Group Odd One Out",
      test: (q) => /\d/.test(q),
      methods: [
        m(1, "cls_alphanumeric", "Alphanumeric Cluster Classification", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Letter-Cluster Odd One Out",
      test: () => true,
      methods: [
        m(1, "cls_letter_cluster", "Letter-Cluster Classification", () => true),
      ],
    },
  ],
};

/* ============================ ENGLISH RULES ============================ */
const ENGLISH_RULES = {
  "active and passive voice": [
    {
      order: 1,
      name: "Model 1: Active to Passive Voice",
      test: (q) =>
        /\bactive\s+(?:voice\s+)?(?:structure\s+)?to\s+(?:a\s+|its\s+)?passive\b|\bconvert\s+into\s+passive\b|\bpassive\s+form\s+of\b|\bexpressed\s+in\s+passive\b/i.test(q),
      methods: [
        m(1, "voice_a2p_interrogative", "Active to Passive — Interrogative Sentences", (q) => /\?/.test(q)),
        m(2, "voice_a2p_imperative", "Active to Passive — Imperative & Let Sentences", (q) => /\b(please|kindly|let\s+|do\s+not\s+|never\s+|don't\s+)\b/i.test(q)),
        m(3, "voice_a2p_modal", "Active to Passive — Modal Verbs", (q) => /\b(can|could|may|might|must|should|ought\s+to|would)\b/i.test(q)),
        m(4, "voice_a2p_declarative", "Active to Passive — Assertive / Tense Sentences", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Passive to Active Voice",
      test: (q) =>
        /\bpassive\s+(?:voice\s+)?(?:structure\s+)?to\s+(?:an?\s+|its\s+)?active\b|\bconvert\s+into\s+active\b|\bactive\s+form\s+of\b|\bexpressed\s+in\s+active\b/i.test(q),
      methods: [
        m(1, "voice_p2a_interrogative", "Passive to Active — Interrogative Sentences", (q) => /\?/.test(q)),
        m(2, "voice_p2a_modal", "Passive to Active — Modal Verbs", (q) => /\b(can|could|may|might|must|should|would)\s+be\b/i.test(q)),
        m(3, "voice_p2a_declarative", "Passive to Active — Assertive Sentences", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: General Voice Transformation",
      test: () => true,
      methods: [
        m(1, "voice_general", "Voice Conversion", () => true),
      ],
    },
  ],

  "direct and indirect speech": [
    {
      order: 1,
      name: "Model 1: Direct to Indirect Speech",
      test: (q) =>
        /\bdirect\s+(?:speech\s+)?(?:to|into)\s+indirect\b|\bindirect\s+(?:form|speech)\s+of\b|\breported\s+speech\b/i.test(q) ||
        (/["“].+["”]/.test(q) && !/\bindirect\s+(?:speech\s+)?(?:to|into)\s+direct\b|\bdirect\s+form\s+of\b/i.test(q)),
      methods: [
        m(1, "nar_d2i_interrogative", "Direct to Indirect — Interrogative", (q) => /\?/.test(q)),
        m(2, "nar_d2i_exclamatory", "Direct to Indirect — Exclamatory & Optative", (q) => /!|\b(alas|hurrah|bravo|what\s+a|how\s+)\b/i.test(q)),
        m(3, "nar_d2i_imperative", "Direct to Indirect — Imperative & Requests", (q) => /\b(please|kindly|do\s+not|don't|let\s+us|let's)\b/i.test(q)),
        m(4, "nar_d2i_assertive", "Direct to Indirect — Assertive Statements", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Indirect to Direct Speech",
      test: () => true,
      methods: [
        m(1, "nar_i2d_interrogative", "Indirect to Direct — Interrogative", (q) => /\b(asked|enquired|inquired|wondered|whether|if)\b/i.test(q)),
        m(2, "nar_i2d_imperative", "Indirect to Direct — Imperative & Requests", (q) => /\b(requested|ordered|advised|commanded|urged|warned|forbade)\b/i.test(q)),
        m(3, "nar_i2d_exclamatory", "Indirect to Direct — Exclamatory", (q) => /\b(exclaimed|applauded|wished|prayed)\b/i.test(q)),
        m(4, "nar_i2d_assertive", "Indirect to Direct — Assertive Statements", () => true),
      ],
    },
  ],

  "spelling and common errors": [
    {
      order: 1,
      name: "Model 1: Select the Correctly Spelt Word",
      test: (q) => /\bcorrectly\s+spelt\b|\bcorrect\s+spelling\b/i.test(q) && !/\bincorrectly\s+spelt\b|\bmisspelt\b|\bwrongly\s+spelt\b/i.test(q),
      methods: [
        m(1, "spell_correct_word", "Identify Correctly Spelt Word", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Select the Incorrectly Spelt Word",
      test: (q) => /\b(incorrectly\s+spelt|wrongly\s+spelt|misspelt|spelling\s+error)\b/i.test(q) && !/\bsentence\b/i.test(q),
      methods: [
        m(1, "spell_incorrect_word", "Identify Misspelt Word", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: In-Sentence Spelling Correction",
      test: () => true,
      methods: [
        m(1, "spell_in_sentence", "Rectify Spelling Error Inside Sentence", () => true),
      ],
    },
  ],

  synonyms: [
    {
      order: 1,
      name: "Model 1: Direct Word Synonym",
      test: (q) => !/\b(sentence|bracketed|underlined|highlighted|bold|context)\b/i.test(q),
      methods: [
        m(1, "syn_direct", "Direct Vocabulary Synonym", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Contextual In-Sentence Synonym",
      test: () => true,
      methods: [
        m(1, "syn_contextual", "In-Sentence Contextual Synonym", () => true),
      ],
    },
  ],

  antonyms: [
    {
      order: 1,
      name: "Model 1: Direct Word Antonym",
      test: (q) => !/\b(sentence|bracketed|underlined|highlighted|bold|context)\b/i.test(q),
      methods: [
        m(1, "ant_direct", "Direct Vocabulary Antonym", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Contextual In-Sentence Antonym",
      test: () => true,
      methods: [
        m(1, "ant_contextual", "In-Sentence Contextual Antonym", () => true),
      ],
    },
  ],

  "sentence rearrangement": [
    {
      order: 1,
      name: "Model 1: Fixed Opening/Closing (S1–S6) Rearrangement",
      test: (q) => /\bS1\b|\bS6\b|\bfirst\s+and\s+(?:the\s+)?last\s+sentences?\b/i.test(q),
      methods: [
        m(1, "sr_s1_s6", "Fixed S1 and S6 Para-Jumble", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: PQRS Sentence Part Rearrangement",
      test: (q) => /\bP[.:)]|\bQ[.:)]|\bR[.:)]|\bS[.:)]/.test(q),
      methods: [
        m(1, "sr_pqrs", "PQRS Ordered Rearrangement", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: ABCD Para-Jumble Rearrangement",
      test: () => true,
      methods: [
        m(1, "sr_abcd", "ABCD Four-Sentence Para-Jumble", () => true),
      ],
    },
  ],

  "idioms and phrases": [
    {
      order: 1,
      name: "Model 1: Direct Idiom Meaning",
      test: (q) => !/\b(sentence|underlined|bracketed|highlighted|bold)\b/i.test(q),
      methods: [
        m(1, "idiom_direct", "Direct Idiom / Phrase Meaning", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: In-Sentence Idiom Identification",
      test: () => true,
      methods: [
        m(1, "idiom_contextual", "In-Sentence Idiom Usage", () => true),
      ],
    },
  ],

  "error detection": [
    {
      order: 1,
      name: "Model 1: Segment-Split Grammar Error Spotting",
      test: (q) => /\s\/\s|\(a\)|\(b\)|\bsegment\b/i.test(q),
      methods: [
        m(1, "err_segment", "Identify Grammatical Error Segment", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Full-Sentence Error Identification",
      test: () => true,
      methods: [
        m(1, "err_sentence", "Identify Grammatically Correct or Incorrect Sentence", () => true),
      ],
    },
  ],

  "sentence improvement": [
    {
      order: 1,
      name: "Model 1: Underlined / Bracketed Segment Substitution",
      test: (q) => /\b(underlined|bracketed|highlighted|bold|substitute|substitution)\b/i.test(q),
      methods: [
        m(1, "imp_segment", "Substitute Underlined Segment", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Full Sentence Rectification",
      test: () => true,
      methods: [
        m(1, "imp_sentence", "Full Sentence Grammar Improvement", () => true),
      ],
    },
  ],
};

function classifyTopicQuestion(q, rules, topicKey) {
  const cleanQ = cleanQuestionText(q?.question || "");
  if (Array.isArray(rules) && rules.length > 0) {
    let matchedModel = rules[rules.length - 1];
    for (const r of rules) {
      if (r.test(cleanQ)) {
        matchedModel = r;
        break;
      }
    }
    let matchedMethod = matchedModel.methods[matchedModel.methods.length - 1];
    for (const meth of matchedModel.methods) {
      if (meth.test(cleanQ)) {
        matchedMethod = meth;
        break;
      }
    }
    return {
      model: matchedModel.name,
      modelOrder: matchedModel.order,
      methodSignature: matchedMethod.signature,
      methodLabel: matchedMethod.label,
      methodOrder: matchedMethod.order,
    };
  }
  return {
    model: "Model 1: Core Practice",
    modelOrder: 1,
    methodSignature: `${topicKey.replace(/\s+/g, "_") || "topic"}_core`,
    methodLabel: "Core Question Pattern",
    methodOrder: 1,
  };
}

/**
 * Orders Reasoning or English questions strictly by same-type Model -> same-type Method ->
 * Year (2026 first, then 2025) -> Question ID, while renumbering models cleanly 1..N.
 */
export function orderNonQuantQuestionsByType(questions, subjectId = "", fallbackTopic = "") {
  if (!Array.isArray(questions) || questions.length === 0) return [];
  const sub = String(subjectId || "").toLowerCase();
  const topicKey = normKey(fallbackTopic || questions[0]?.topic || "");

  let ruleTable = null;
  if (sub === "reasoning") ruleTable = REASONING_RULES;
  else if (sub === "english") ruleTable = ENGLISH_RULES;

  const rules = ruleTable ? ruleTable[topicKey] || null : null;

  // For Cloze Test & Reading Comprehension, preserve passage grouping (never split questions sharing a passage!)
  if (
    sub === "english" &&
    (topicKey.includes("cloze") || topicKey.includes("comprehension"))
  ) {
    return [...questions].sort((a, b) => {
      const yA = getNumericYear(a);
      const yB = getNumericYear(b);
      if (yA !== yB) return yB - yA;
      const idA = String(a?.questionId || a?.quesId || a?.id || "");
      const idB = String(b?.questionId || b?.quesId || b?.id || "");
      return idA.localeCompare(idB, undefined, { numeric: true });
    });
  }

  if (!rules) {
    return [...questions].sort((a, b) => {
      const yA = getNumericYear(a);
      const yB = getNumericYear(b);
      if (yA !== yB) return yB - yA;
      const idA = String(a?.questionId || a?.quesId || a?.id || "");
      const idB = String(b?.questionId || b?.quesId || b?.id || "");
      return idA.localeCompare(idB, undefined, { numeric: true });
    });
  }

  const enriched = questions.map((q, origIdx) => {
    const cls = classifyTopicQuestion(q, rules, topicKey);
    return {
      ...q,
      ...cls,
      _origIdx: origIdx,
    };
  });

  enriched.sort((a, b) => {
    if (a.modelOrder !== b.modelOrder) return a.modelOrder - b.modelOrder;
    if (a.methodOrder !== b.methodOrder) return a.methodOrder - b.methodOrder;
    if (a.methodSignature !== b.methodSignature) {
      return a.methodSignature.localeCompare(b.methodSignature);
    }
    const yA = getNumericYear(a);
    const yB = getNumericYear(b);
    if (yA !== yB) return yB - yA;
    const idA = String(a.questionId || a.quesId || a.id || "");
    const idB = String(b.questionId || b.quesId || b.id || "");
    if (idA !== idB) return idA.localeCompare(idB, undefined, { numeric: true });
    return a._origIdx - b._origIdx;
  });

  // Renumber models contiguously 1..K for the models actually present in this topic
  const uniqueModels = [];
  for (const item of enriched) {
    if (!uniqueModels.includes(item.model)) uniqueModels.push(item.model);
  }
  const renumberMap = new Map();
  uniqueModels.forEach((mName, idx) => {
    const cleanBody = mName.replace(/^Model\s*\d+\s*:\s*/i, "").trim();
    renumberMap.set(mName, { label: `Model ${idx + 1}: ${cleanBody}`, order: idx + 1 });
  });

  return enriched.map((item) => {
    const mapped = renumberMap.get(item.model);
    const { _origIdx, ...cleanItem } = item;
    void _origIdx;
    return {
      ...cleanItem,
      model: mapped ? mapped.label : item.model,
      modelOrder: mapped ? mapped.order : item.modelOrder,
    };
  });
}

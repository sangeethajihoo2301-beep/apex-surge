/**
 * src/utils/mathsModelOrdering.js
 *
 * Principal SSC Mathematics Curriculum Architect — Universal 4-Key Same-Method
 * Clustering + Intra-Cluster Difficulty Ordering Engine covering ALL 52
 * canonical SSC CGL Quantitative Aptitude topics across both 2025 and 2026
 * question banks.
 *
 * Strict Ordering Pipeline for Every Maths Topic:
 *   1. Single-Concept Sub-Model (`modelOrder` ascending: Model 1 → Model 2 → ...)
 *      — ZERO merged multi-concept titles containing commas, `&`, or `/`.
 *   2. Exact Single-Target / Single-Degree Method Cluster (`methodOrder` ascending,
 *      `methodSignature` strictly contiguous with zero catch-all buckets)
 *      — identical formulas / solving templates stay 100% back-to-back with zero
 *      unrelated questions wedged in between.
 *   3. Stem Presentation Type (`stemType`: 0 Direct Symbolic first → 1 Verbal Word Problem)
 *   4. Continuous Deterministic Complexity (`complexityScore` ascending: Easy → Moderate → Hard)
 *      applied STRICTLY INSIDE each `(model, methodSignature, stemType)` block.
 */

function replaceLatexFracs(input) {
  let out = String(input || "");
  let safety = 0;
  while (out.includes("\\frac") && safety < 12) {
    safety += 1;
    const idx = out.indexOf("\\frac");
    if (idx === -1) break;
    let p = idx + 5;
    while (p < out.length && /\s/.test(out[p])) p++;
    if (out[p] !== "{") break;
    let depth = 1;
    let numStart = p + 1;
    p++;
    while (p < out.length && depth > 0) {
      if (out[p] === "{") depth++;
      else if (out[p] === "}") depth--;
      p++;
    }
    if (depth !== 0) break;
    const num = out.slice(numStart, p - 1);
    while (p < out.length && /\s/.test(out[p])) p++;
    if (out[p] !== "{") break;
    depth = 1;
    const denStart = p + 1;
    p++;
    while (p < out.length && depth > 0) {
      if (out[p] === "{") depth++;
      else if (out[p] === "}") depth--;
      p++;
    }
    if (depth !== 0) break;
    const den = out.slice(denStart, p - 1);
    out = out.slice(0, idx) + `(${num})/(${den})` + out.slice(p);
  }
  return out;
}

function stripMathText(raw) {
  let s = String(raw || "")
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/\\operatorname\{([^{}]*)\}/g, "$1 ")
    .replace(/\\left|\\right/g, "")
    .replace(/\\circ/g, "°")
    .replace(/\^\s*(?:\{\s*°\s*\}|°)/g, "°")
    .replace(/\\(?:cdots|dots|ldots)/g, "...")
    .replace(/\\cong/g, "≅")
    .replace(/\\sim/g, "~")
    .replace(/\\parallel/g, "∥")
    .replace(/\\perp/g, "⊥");
  s = replaceLatexFracs(s);
  for (let i = 0; i < 4; i++) {
    const next = s
      .replace(/\\sqrt(?:\[\d+\])?\{([^{}]+)\}/g, "sqrt($1)")
      .replace(/\^\{([^{}]+)\}/g, (_, exp) => (exp.includes("/") || exp.length > 1 ? `^(${exp})` : `^${exp}`));
    if (next === s) break;
    s = next;
  }
  return s
    .replace(/\\(cosec|sin|cos|tan|cot|sec|csc|log|ln)(?=\\|[A-Za-z0-9(\[{])/gi, "$1 ")
    .replace(/\\(cosec|sin|cos|tan|cot|sec|csc|log|ln)\b/gi, "$1")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\cdot/g, "×")
    .replace(/\\pi/g, "pi")
    .replace(/\\theta/g, "θ")
    .replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β")
    .replace(/\\angle/g, "∠")
    .replace(/\\triangle/g, "△")
    .replace(/\\le\b|\\leq\b/g, "<=")
    .replace(/\\ge\b|\\geq\b/g, ">=")
    .replace(/\\neq\b/g, "!=")
    .replace(/[−–—]/g, "-")
    .replace(/\$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normTopicKey(topic) {
  return String(topic || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const DIFFICULTY_RANK = {
  Easy: 1,
  Moderate: 2,
  Hard: 3,
};

function m(order, signature, label, test) {
  return { order, signature, label, test };
}

function hasFractionalShare(q) {
  return (
    /(?:\(\d+\)\/\(\d+\)|\b\d+\s*\/\s*\d+\b|\bone[- ]?(?:third|fourth|fifth|sixth|seventh|eighth|half)\b|\btwo[- ]?(?:thirds|fifths|sevenths)\b|\bthree[- ]?(?:fourths|fifths|eighths)\b)/i.test(
      q
    ) &&
    /\b(of\s+the\s+(?:total\s+)?capital|of\s+the\s+(?:total\s+|whole\s+|entire\s+)?time|of\s+the\s+(?:total\s+)?profit|share\s+of\s+the\s+profit)\b/i.test(
      q
    )
  );
}

function hasUnequalTimePartnership(q) {
  const withoutEndOfYear = q
    .replace(/\b(at the end of (?:the |a |one |1 )?year|for (?:a |one |1 )?year|in a year|annual(?:ly)?|per year)\b/gi, " ")
    .trim();
  return (
    /\b(joined after|joins after|after\s+\d+\s+months?|for\s+\d+\s+months?|\d+\s+months?\b|different\s+time|period\s+of\s+(?:his|her|their)\s+investment|twice\s+that\s+of.*period|thrice\s+that\s+of.*period|how\s+long|for\s+how\s+many\s+months?|oxen|horses?|cows?|sheep|buffalo|pasture|graz)/i.test(
      withoutEndOfYear
    ) ||
    /\b(\d+\s+years?.*and.*\d+\s+years?)\b/i.test(withoutEndOfYear)
  );
}

const TOPIC_MODEL_RULES = {
  /* ===================== I. ARITHMETIC ===================== */
  percentage: [
    {
      order: 6,
      name: "Model 6: Election Votes and Winning Margin",
      test: (q) => /\b(election|votes?|voters?|candidate)\b/i.test(q),
      methods: [
        m(1, "pct_election_valid_votes", "Election Valid Votes and Margin", (q) => /\b(invalid|rejected)\b/i.test(q)),
        m(2, "pct_election_direct_margin", "Election Vote Share and Margin", () => true),
      ],
    },
    {
      order: 5,
      name: "Model 5: Population Growth and Compounding",
      test: (q) => /\b(population|town|village|city|inhabitants)\b/i.test(q),
      methods: [
        m(1, "pct_population_future", "Future Population After Annual Growth", (q) => /\b(after\s+\d+\s+years?|will\s+be\s+after)\b/i.test(q)),
        m(2, "pct_population_past_or_diff", "Past Population and Gender Growth", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Exam Marks and Venn Diagrams",
      test: (q) =>
        /\b(passed|failed|marks|exam|audit|flowmeter|venn|pass\s+percentage|maximum\s+marks)\b/i.test(q) ||
        /(?:\b(?:both|neither|all\s+three|at\s+least\s+one)\b.*%|%.*\b(?:both|neither|all\s+three)\b)/i.test(q),
      methods: [
        m(1, "pct_exam_pass_fail", "Exam Marks and Pass Threshold", (q) => /\b(marks|exam|passed|failed|pass\s+percentage|maximum\s+marks)\b/i.test(q) && !/\b(both|neither|all\s+three)\b/i.test(q)),
        m(2, "pct_venn_two_sets", "Venn Diagram Multi-Set Percentage", (q) => /\b(both|neither|all\s+three|at\s+least\s+one|programme)\b/i.test(q)),
        m(3, "pct_applied_audit", "Applied Measurement Error Percentage", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Income Expenditure and Savings",
      test: (q) => /\b(income|salary|earns?|expenditure|spends?|spent|savings?|saves?|pocket\s+money|monthly)\b/i.test(q),
      methods: [
        m(1, "pct_income_remaining_chain", "Remaining-Income Spending Chain", (q) => /\b(remaining|rest|left)\b/i.test(q)),
        m(2, "pct_income_shift_savings", "Income and Expenditure Change to Savings", (q) => /\b(increases?|increased|decreases?|decreased|rises?|rose)\b/i.test(q)),
        m(3, "pct_income_basic_ratio", "Direct Income and Savings Ratio", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Successive Percentage Change and Consumption",
      test: (q) =>
        /\b(successive|consumption|price|sugar|petrol|rice|wheat|commodity|revenue|ticket|reduced\s+by.*increased|increased\s+by.*decreased|first.*then|two\s+consecutive|depreciat\w*)\b/i.test(q) ||
        /\b(radius|radii|diameter|side|length|breadth|width|height|area|volume|disc|ring)\b.*\b(increased|decreased|reduced|percent|percentage|%)\b/i.test(q),
      methods: [
        m(1, "pct_price_consumption_const_exp", "Price and Consumption Constant Expenditure", (q) => /\b(consumption|sugar|petrol|rice|wheat|commodity|expenditure\s+(?:remains?|unchanged|same))\b/i.test(q)),
        m(2, "pct_geometry_area_vol_change", "Geometry Dimension and Area Percentage Change", (q) => /\b(radius|radii|diameter|side|length|breadth|width|area|volume|disc|ring|circle|square|rectangle)\b/i.test(q)),
        m(3, "pct_successive_net_change", "Successive Percentage Change Formula", (q) => /\b(successive|consecutive|first.*then|reduced\s+by.*increased|increased\s+by.*decreased|depreciat\w*)\b/i.test(q)),
        m(4, "pct_price_quantity_revenue", "Price and Revenue Change", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Basic Percentage Relations",
      test: () => true,
      methods: [
        m(1, "pct_a_of_x_equals_b_of_y", "Equating Percentages (a% of X = b% of Y)", (q) => /%.*(?:equals?|is\s+equal\s+to|=).*%/.test(q)),
        m(2, "pct_more_to_less_reverse", "A is x% More than B to Reverse % Less", (q) => /\b(more\s+than|greater\s+than)\b/i.test(q)),
        m(3, "pct_less_to_more_reverse", "A is x% Less than B to Reverse % More", (q) => /\b(less\s+than|smaller\s+than)\b/i.test(q)),
        m(4, "pct_fraction_number_error", "Mistaken Multiplier Percentage Error", (q) => /\b(instead\s+of|multipl\w*|divided\s+by|numerator|denominator|error)\b/i.test(q)),
        m(5, "pct_commission_sales", "Commission and Sales Percentage", (q) => /\b(commission|salesman|agent|brokerage|sells?\s+shirts?|bonus)\b/i.test(q)),
        m(6, "pct_find_what_percent", "Express One Quantity as Percentage", (q) => /\bwhat\s+percent\b/i.test(q)),
        m(7, "pct_find_original_from_pct", "Given x% of Number to Find Original", (q) => /\b(find\s+the\s+number|what\s+is\s+the\s+number|original\s+number|sum\s+of\s+the\s+number)\b/i.test(q)),
        m(8, "pct_find_percent_of_number", "Direct Evaluation of x% of Number", () => true),
      ],
    },
  ],

  "ratio and proportion": [
    {
      order: 5,
      name: "Model 5: Coins and Denomination Ratios",
      test: (q) => /\b(coins?|paise|denomination|bag)\b/i.test(q),
      methods: [
        m(1, "ratio_coins_denominations", "Coins and Denomination Value Ratio", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Income Expenditure and Alloy Ratios",
      test: (q) => /\b(income|expenditure|savings?|salary|milk|water|alloy|zinc|copper)\b/i.test(q),
      methods: [
        m(1, "ratio_income_exp_savings", "Income Expenditure Savings Cross-Product", (q) => /\b(income|expenditure|savings?|salary)\b/i.test(q)),
        m(2, "ratio_mixture_components", "Ratio-Based Alloy Component Shares", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Ratio Term Shift and Ages",
      test: (q) =>
        /\b(added\s+to|subtracted\s+from|years?\s+ago|years?\s+hence|present\s+age|ages?\s+of|becomes?\s+\d+\s*:\s*\d+|increased\s+by|decreased\s+by)\b/i.test(
          q
        ),
      methods: [
        m(1, "ratio_ages_past_future", "Ratio of Ages Across Time", (q) => /\b(age|ages|years?\s+ago|years?\s+hence|older|younger)\b/i.test(q)),
        m(2, "ratio_add_sub_to_proportion", "Constant Shifted to Form Proportion", (q) => /\b(proportional|proportion)\b/i.test(q)),
        m(3, "ratio_term_shift", "Adding or Subtracting Constant to Change Ratio", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Combining Ratios and Share Distribution",
      test: (q) =>
        /\b(divided\s+among|distributed|share\s+of|share\s+a|sum\s+of|total.*ratio|three\s+numbers|four\s+numbers|two\s+numbers.*ratio|boys.*girls|students|cut\s+into|divided\s+in\s+the\s+ratio|compound\s+ratio|invest\w*|partner\w*|profit\s+ratio|time\s+ratio|allocated|budget)\b/i.test(
          q
        ) ||
        /\b[a-z]\s*:\s*[a-z]\s*=\s*\d+\s*:\s*\d+.*\b[a-z]\s*:\s*[a-z]\s*=\s*\d+\s*:\s*\d+/i.test(q) ||
        /\b[a-z]\s*\+\s*[a-z]\s*(?:\+\s*[a-z]\s*)?=\s*\d+/i.test(q),
      methods: [
        m(1, "ratio_combine_chain", "Combining Ratios A:B and B:C", (q) => /\b[a-z]\s*:\s*[a-z]\s*=.*[a-z]\s*:\s*[a-z]\s*=/i.test(q) || /\bcompound\s+ratio\b/i.test(q)),
        m(2, "ratio_partnership_time", "Investment and Time Ratio to Profit Ratio", (q) => /\b(invest\w*|partner\w*|time\s+ratio|profit)\b/i.test(q)),
        m(3, "ratio_share_distribution", "Dividing Total Amount into Ratio Shares", (q) => /\b(divided\s+among|distributed|share\s+of|share\s+a|wrongly|mistakenly|divided\s+in\s+the\s+ratio|cut\s+into|allocated|budget)\b/i.test(q)),
        m(4, "ratio_numbers_sum_diff", "Numbers and Group Counts from Ratio", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Ratio and Proportional Relations",
      test: () => true,
      methods: [
        m(1, "prop_mean_proportional", "Mean Proportional", (q) => /\bmean\s+proportion/i.test(q)),
        m(2, "prop_third_proportional", "Third Proportional", (q) => /\bthird\s+proportion/i.test(q)),
        m(3, "prop_fourth_proportional", "Fourth Proportional", (q) => /\bfourth\s+proportion/i.test(q)),
        m(4, "ratio_algebraic_substitution", "Homogeneous Algebraic Ratio Substitution", (q) => /\([0-9a-z+\-\^²³\s]+\)\s*:\s*\([0-9a-z+\-\^²³\s]+\)/i.test(q)),
        m(5, "ratio_pct_or_coeff_inversion", "Coefficient Equality to Ratio", (q) => /(%|per\s*cent|\d+\s*[a-z]\s*=\s*\d+\s*[a-z])/i.test(q)),
        m(6, "ratio_direct_simplification", "Direct Ratio Simplification", () => true),
      ],
    },
  ],

  averages: [
    {
      order: 10,
      name: "Model 10: Cricket Age Temperature and Salary Special Word Problems",
      test: (q) =>
        /\b(innings|batsman|cricketer|runs?|wickets?|bowling)\b/i.test(q) ||
        /\b(temperature|monday.*tuesday|tuesday.*wednesday|monday\s+to\s+friday|celsius|°c)\b/i.test(q) ||
        (/\b(spends?.*per\s+month|average\s+monthly\s+(?:income|expenditure|saving))\b/i.test(q) &&
          !/\b(families|move\s+out|leaves?|left|excluded|removed|percentage\s+(?:decrease|increase))\b/i.test(q)) ||
        /\b(family.*(?:married|born|marriage|child|baby|years?\s+ago)|married.*years?\s+ago|at\s+the\s+time\s+of\s+(?:birth|marriage))\b/i.test(q),
      methods: [
        m(1, "avg_temperature_days", "Weekly Temperature Overlapping Days", (q) => /\b(temperature|monday|tuesday|wednesday|thursday|friday|celsius|°c)\b/i.test(q)),
        m(2, "avg_monthly_expenditure_savings", "Monthly Expenditure Income and Savings Average", (q) => /\b(spends?|saves?|saving|monthly\s+income|monthly\s+expenditure)\b/i.test(q)),
        m(3, "avg_cricket_batting", "Cricket Batting Innings Average", (q) => /\b(batsman|cricketer|innings|runs?)\b/i.test(q) && !/\bwickets?\b/i.test(q)),
        m(4, "avg_cricket_bowling", "Cricket Bowling Average", (q) => /\b(wickets?|bowling)\b/i.test(q)),
        m(5, "avg_family_marriage_birth_ages", "Family Marriage and Birth Multi-Year Ages", () => true),
      ],
    },
    {
      order: 9,
      name: "Model 9: Percentage-Change and Ratio-Based Group Exclusion or Inclusion",
      test: (q) =>
        (/\b(move\s+out|leaves?|left|excluded|removed|joins?|joined|included|added)\b/i.test(q) &&
          /(?:\d+(?:\.\d+)?\s*(?:%|percent|per\s*cent)\s*(?:higher|lower|more|less|greater|smaller)|percentage\s+(?:decrease|increase|change)|ratio\s+of\s+.*becomes?)/i.test(q)) ||
        (/\b(families|employees|students|workers|members|persons|people)\b/i.test(q) &&
          /\d+(?:\.\d+)?\s*(?:%|percent)\s*(?:higher|lower|more|less)/i.test(q) &&
          /\b(percentage\s+(?:decrease|increase|change)|overall\s+average)\b/i.test(q)),
      methods: [
        m(1, "avg_pct_group_exclusion_inclusion", "Percentage-Change Group Exclusion or Inclusion", (q) => /\b(move\s+out|leaves?|left|excluded|removed|joins?|joined|included|added)\b/i.test(q)),
        m(2, "avg_ratio_pct_subgroup_shift", "Ratio and Percentage Multi-Step Subgroup Shift", () => true),
      ],
    },
    {
      order: 6,
      name: "Model 6: Wrong Entry and Misread Value Correction",
      test: (q) => /\b(misread|wrongly|mistake|error|instead\s+of|recorded\s+as|entered\s+as|incorrectly)\b/i.test(q),
      methods: [
        m(1, "avg_misread_single_entry", "Single Misread Entry Correction", (q) => !/\b(two\s+(?:numbers?|entries|observations?|students?)|three\s+(?:numbers?|entries))\b/i.test(q)),
        m(2, "avg_misread_multi_entry", "Multiple Misread Entries Correction", () => true),
      ],
    },
    {
      order: 5,
      name: "Model 5: Replacement of One or More Members",
      test: (q) => /\b(replaced|replaces?|substituted|in\s+place\s+of|comes?\s+in\s+place\s+of)\b/i.test(q),
      methods: [
        m(1, "avg_single_replacement", "Single Member Replacement in Group", (q) => !/\b(two|three|four|\d+)\s+(?:men|women|persons?|students?|players?|members?|boys?|girls?)\s+(?:are|were)?\s*(?:replaced|substituted)\b/i.test(q)),
        m(2, "avg_multi_replacement", "Multiple Members Replaced in Group", () => true),
      ],
    },
    {
      order: 7,
      name: "Model 7: Split Subsets First-a and Last-b Missing or Overlapping Number",
      test: (q) =>
        /\bfirst\s+(?:\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b[^?]*\b(?:last|next)\s+(?:\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/i.test(q) &&
        !/\bmonths?\b/i.test(q),
      methods: [
        m(
          1,
          "avg_split_missing_middle",
          "First-a and Last-b Missing Middle Number",
          (q) => {
            const wordMap = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
            const toNum = (tok) => (wordMap[String(tok).toLowerCase()] ?? Number(tok)) || 0;
            const totalM = q.match(/average\s+of\s+(?:a\s+group\s+of\s+)?(\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+numbers?/i);
            const firstM = q.match(/first\s+(\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)/i);
            const lastM = q.match(/(?:last|next)\s+(\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)/i);
            if (totalM && firstM && lastM) {
              const n = toNum(totalM[1]);
              const a = toNum(firstM[1]);
              const b = toNum(lastM[1]);
              if (n > 0 && a + b < n) return true;
              if (n > 0 && a + b > n) return false;
            }
            return !/\boverlap/i.test(q);
          }
        ),
        m(2, "avg_split_overlapping_middle", "First-a and Last-b Overlapping Middle Number", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Single Member Exclusion",
      test: (q) =>
        (/\b(exclud(?:ed|ing|es)|remov(?:ed|ing|es)|leaves?|left|dropped|without\s+the\s+(?:teacher|captain|heaviest|smallest|largest))\b/i.test(q) ||
          /\b(smallest\s+number\s+is\s+\d+.*remaining|heaviest\s+box\s+weighs.*remaining)\b/i.test(q)) &&
        !/\b(two|three|four|five|six|seven|eight|nine|ten|[2-9]|\d{2,})\s+(?:numbers?|of\s+them|results?|students?|persons?|people|members?|families|employees|scorers?|boxes?|players?)\s+(?:are|were|is)?\s*(?:excluded|removed|leave|left|move\s+out)/i.test(q) &&
        !/\btop\s+(?:two|three|four|five|[2-9])\b/i.test(q),
      methods: [
        m(
          1,
          "avg_single_exclusion_pure_numbers",
          "Single Number Excluded from Pure Numbers",
          (q) =>
            /\bnumbers?\b/i.test(q) &&
            !/\b(students?|teacher|people|persons?|employees?|engineers?|boxes?|boys?|girls?|players?|family|families)\b/i.test(q)
        ),
        m(2, "avg_single_exclusion_group_member", "Single Member Excluded from Group", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Single Member Inclusion",
      test: (q) =>
        /\b(includ(?:ed|ing|es)|joins?|joined|is\s+added|new\s+(?:student|member|person|man|woman|boy|girl|player|teacher|employee|supervisor)|plus\s+one\s+supervisor|teacher(?:'s)?\s+(?:weight|age)\s+is\s+included)\b/i.test(q) &&
        !/\b(two|three|four|five|six|seven|eight|nine|ten|[2-9]|\d{2,})\s+new\s+/i.test(q) &&
        !/\b(each\s+number|every\s+number|added\s+to\s+each|comp\s+a|comp\s+b|computers?)\b/i.test(q),
      methods: [
        m(1, "avg_single_inclusion_numbers", "Single Number Added to Group", (q) => /\bnumbers?\b/i.test(q) && !/\b(students?|teacher|people|persons?|employees?|supervisor)\b/i.test(q)),
        m(2, "avg_single_inclusion_member", "Single Member Teacher or Student Included", () => true),
      ],
    },
    {
      order: 8,
      name: "Model 8: Weighted Average and Multi-Group Combining or Leaving",
      test: (q) =>
        /\b(boys.*girls|men.*women|men,\s*women|officers?.*non-?officers?|junior.*senior|senior.*junior|section\s+a|class\s+a|two\s+groups|overall\s+average|combined\s+average|alligation)\b/i.test(q) ||
        /\b(top\s+(?:two|three|four|five|[2-9])|(?:two|three|four|five|[2-9])\s+(?:new\s+students?|of\s+them\s+are\s+removed|numbers?\s+are\s+removed|results?\s+are\s+excluded))\b/i.test(q) ||
        (/\b(employees?|students?|stocks?|workers?)\b/i.test(q) &&
          /\b(\d+\s+of\s+them|four\s+of\s+them|remaining\s+\d+|remaining\s+(?:employees?|students?)|senior\s+employees?|monthly\s+sales\s+per\s+employee)\b/i.test(q)),
      methods: [
        m(
          1,
          "avg_multi_exclusion_inclusion",
          "Multiple Members Excluded or Added",
          (q) => /\b(removed|excluded|added|new\s+students?)\b/i.test(q)
        ),
        m(
          2,
          "avg_weighted_two_subgroups",
          "Weighted Average of Two Subgroups",
          (q) => !/\b(men,\s*women,?\s*and\s+children|three\s+groups)\b/i.test(q)
        ),
        m(3, "avg_weighted_three_subgroups", "Three-Group Pairwise Weighted Average", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Consecutive Numbers Even Odd and Multiples Series",
      test: (q) =>
        /\b(consecutive|even\s+numbers?|odd\s+numbers?|multiples?\s+of|divisible\s+by|natural\s+numbers?|prime\s+numbers?|squares?\s+of\s+(?:the\s+)?first|cubes?\s+of\s+(?:the\s+)?first)\b/i.test(q),
      methods: [
        m(1, "avg_natural_multiples_series", "First n Natural Numbers or Multiples Average", (q) => /\bfirst\s+\d+\b/i.test(q) && !/\bconsecutive\b/i.test(q)),
        m(2, "avg_consecutive_integers", "Consecutive Integers Average", (q) => /\bconsecutive\b/i.test(q) && !/\b(even|odd|multiples?)\b/i.test(q)),
        m(3, "avg_consecutive_even_odd", "Consecutive Even or Odd Numbers Average", (q) => /\b(even|odd)\b/i.test(q)),
        m(4, "avg_consecutive_multiples", "Consecutive Multiples of k Average", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Basic Mean and Direct Sum",
      test: () => true,
      methods: [
        m(1, "avg_direct_mean_table", "Direct Arithmetic Mean and Table Sum", (q) => /\btable\b/i.test(q) || (!/\b(each\s+number|every\s+number|multiplied\s+by|added\s+to\s+each|find\s+(?:the\s+value\s+of\s+)?[a-z]\b|missing|unknown|ninth\s+test|eighth\s+test|tests?|first\s+number\s+is)\b/i.test(q))),
        m(2, "avg_uniform_operation", "Uniform Arithmetic Shift on Each Observation", (q) => /\b(each\s+number|every\s+number|each\s+quantity|multiplied\s+by|added\s+to\s+each|subtracted\s+from\s+each)\b/i.test(q)),
        m(3, "avg_algebraic_missing_value", "Algebraic Variable and Direct Missing Observation", () => true),
      ],
    },
  ],

  "profit and loss": [
    {
      order: 4,
      name: "Model 4: Markup Discount and Multi-Article Profit",
      test: (q) =>
        /\b(marked\s+price|discount|marks?\s+his|above\s+cost|two\s+articles|two\s+items|two\s+horses|sold\s+at\s+the\s+same|one\s+at.*other\s+at|part\s+of|remaining)\b/i.test(
          q
        ),
      methods: [
        m(1, "pl_equal_sp_two_articles", "Two Articles Sold at Same SP", (q) => /\b(two\s+(?:articles|items|horses|watches|cycles|cars|phones)|same\s+selling\s+price|sold\s+at\s+the\s+same)\b/i.test(q)),
        m(2, "pl_markup_discount_combined", "Markup Above CP and Discount to Profit", (q) => /\b(marked\s+price|discount|marks?\s+his|above\s+cost)\b/i.test(q)),
        m(3, "pl_split_lot_remaining", "Split Lot Profit and Remaining Loss", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Dishonest Dealer and Quantity Profit",
      test: (q) =>
        /\b(false\s+weight|dishonest|faulty|uses?\s+\d+\s*(?:g|gm|grams?)|instead\s+of|cost\s+price\s+of\s+\d+.*selling\s+price\s+of|articles?\s+for|dozen|bananas|lemons|oranges)\b/i.test(q) ||
        /\b(?:sold|bought|buys|sells|purchased)\s+(?:a\s+set\s+of\s+)?\d+\s+(?:identical\s+)?[a-z]+\s+(?:for|at)\b/i.test(q),
      methods: [
        m(1, "pl_cp_of_m_equals_sp_of_n", "CP of m Articles Equals SP of n Articles", (q) => /\b(cost\s+price\s+of\s+\d+.*selling\s+price\s+of|cp\s+of\s+\d+.*sp\s+of)\b/i.test(q)),
        m(2, "pl_dishonest_false_weight", "Dishonest Dealer Using False Weight", (q) => /\b(false\s+weight|dishonest|faulty|uses?\s+\d+\s*(?:g|gm|grams?)|instead\s+of\s+1\s*kg)\b/i.test(q)),
        m(3, "pl_rate_per_quantity", "Buying m for x and Selling n for y", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Chain Sales and Hypothetical Price Shift",
      test: (q) =>
        /\b(sells?\s+to\s+b|had\s+he\s+bought|had\s+it\s+been\s+sold|more.*profit|less.*profit|instead\s+of\s+selling|a\s+sells.*b\s+sells|chain|if\s+the\s+selling\s+price\s+had|if\s+the\s+cost\s+price\s+decreases)\b/i.test(
          q
        ),
      methods: [
        m(1, "pl_chain_a_to_b_to_c", "Successive Chain Sale A to B to C", (q) => /\b(sells?\s+to\s+b|a\s+sells.*b\s+sells|wholesaler.*retailer|chain)\b/i.test(q)),
        m(2, "pl_sp_shift_fixed_amount", "SP Shifted by Fixed Amount", (q) => /\b(had\s+it\s+been\s+sold|if\s+the\s+selling\s+price\s+had|sold\s+for\s+₹?\d+\s+more|more.*gain|instead\s+of\s+selling)\b/i.test(q)),
        m(3, "pl_hypothetical_cp_sp_both", "Hypothetical Shift in Both CP and SP", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Basic Cost Price and Selling Price Relations",
      test: () => true,
      methods: [
        m(1, "pl_find_profit_loss_pct", "Given CP and SP to Find Profit or Loss Percentage", (q) => /\b(profit\s*(?:%|percent|percentage)|loss\s*(?:%|percent|percentage)|gain\s*(?:%|percent|percentage)|profit\s+or\s+loss\s*(?:%|percent|percentage)|percentage\s+(?:of\s+)?(?:profit|loss|gain))\b/i.test(q)),
        m(2, "pl_find_cp_from_sp_profit", "Given SP and Profit % to Find Cost Price", (q) => /\b(cost\s+price|find\s+(?:the\s+)?cp|original\s+price|bought\s+it\s+for)\b/i.test(q) && /\b(profit|gain)\b/i.test(q) && !/\bloss\b/i.test(q)),
        m(3, "pl_find_cp_from_sp_loss", "Given SP and Loss % to Find Cost Price", (q) => /\b(cost\s+price|find\s+(?:the\s+)?cp|original\s+price|bought\s+it\s+for)\b/i.test(q)),
        m(4, "pl_find_sp_from_cp_loss", "Given CP and Loss % to Find Selling Price", (q) => /\bloss\b/i.test(q) && !/\b(profit|gain)\b/i.test(q)),
        m(5, "pl_find_profit_loss_amount", "Find Total Profit or Loss Amount", (q) => /\b(find\s+(?:the\s+|his\s+|her\s+|total\s+)?(?:profit|loss|gain)|what\s+(?:is|was)\s+(?:the\s+|his\s+|her\s+|total\s+)?(?:profit|loss|gain))\b/i.test(q) && !/\bselling\s+price\b/i.test(q)),
        m(6, "pl_find_sp_from_cp_profit", "Given CP and Profit % to Find Selling Price", () => true),
      ],
    },
  ],

  discount: [
    {
      order: 4,
      name: "Model 4: Free Offer Schemes and Tax Comparison",
      test: (q) => /\b(buy\s+\d+.*get|free|scheme|best\s+offer|which\s+(?:offer|scheme)|gst|tax|cashback|coupon)\b/i.test(q),
      methods: [
        m(1, "disc_buy_x_get_y_free", "Buy X Get Y Free Equivalent Discount", (q) => /\b(buy\s+\d+.*get|free)\b/i.test(q) && !/\b(which\s+(?:offer|scheme)|best\s+offer)\b/i.test(q)),
        m(2, "disc_compare_schemes", "Comparing Multiple Discount Schemes", (q) => /\b(scheme|best\s+offer|which\s+(?:offer|scheme)|maximum\s+discount)\b/i.test(q)),
        m(3, "disc_tax_gst_cashback", "Discount with GST and Cashback", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Markup and Profit After Discount",
      test: (q) => /\b(cost\s+price|profit|gain|loss|marks?.*above|markup|marked\s+\d+%?\s+above|marked\s+at)\b/i.test(q),
      methods: [
        m(1, "disc_find_mp_from_cp", "Given CP Profit % and Discount % to Find MP", (q) => /\b(marked\s+price|marked\s+(?:a|an|the)?\s*[a-z]*\s*at|marks?\s+an?\s+(?:article|item|watch|book)|mp)\b/i.test(q) && !/\b(above\s+(?:its\s+)?cost|two\s+discounts?|successive|first\s+discount|wholesaler|reseller|showroom)\b/i.test(q) && /\b(find\s+(?:the\s+)?marked\s+price|what\s+(?:is|should\s+be)\s+the\s+marked\s+price|must\s+be\s+marked)\b/i.test(q)),
        m(2, "disc_find_cp_from_mp", "Given MP Discount % and Profit % to Find CP", (q) => /\b(marked\s+price|marked\s+(?:a|an|the)?\s*[a-z]*\s*at|marks?\s+an?\s+(?:article|item|watch|book)|mp)\b/i.test(q) && !/\b(above\s+(?:its\s+)?cost|two\s+discounts?|successive|first\s+discount|wholesaler|reseller|showroom)\b/i.test(q) && /\b(cost\s+price|find\s+(?:the\s+)?cp)\b/i.test(q)),
        m(3, "disc_no_discount_gain_cp", "Sold at Discount vs Full Price Profit to Find CP", (q) => /\b(without\s+(?:a\s+|any\s+)?discount|sold\s+at\s+full\s+price|no\s+discount)\b/i.test(q)),
        m(4, "disc_mp_cp_ratio_profit", "Given MP and CP with Discount to Find Profit %", (q) => /\b(marked\s+price|marked\s+(?:a|an|the)?\s*[a-z]*\s*at|marks?\s+an?\s+(?:article|item|watch|book)|mp)\b/i.test(q) && !/\b(above\s+(?:its\s+)?cost|two\s+discounts?|successive|first\s+discount|wholesaler|reseller|showroom)\b/i.test(q)),
        m(5, "disc_markup_single_discount", "Markup Above CP plus Single Discount", (q) => /\b(above\s+(?:its\s+)?cost|markup|marks?\s+.*above|marks?\s+up)\b/i.test(q) && !/\b(two\s+(?:successive|consecutive)\s+discounts?|successive|consecutive|first\s+discount|additional|wholesaler|retailer)\b/i.test(q)),
        m(6, "disc_symbolic_sp_festival_offer", "Symbolic SP with Clearance Discount", (q) => /(?:₹|rs\.?)\s*[A-Za-z]\b/.test(q)),
        m(7, "disc_markup_multi_discount", "Markup plus Successive Discounts Chain", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Successive and Equivalent Discounts",
      test: (q) => /\b(successive|consecutive|equivalent|single\s+discount|two\s+discounts?|three\s+discounts?|followed\s+by|additional\s+discount)\b/i.test(q),
      methods: [
        m(1, "disc_two_successive_equiv", "Single Equivalent of Two Successive Discounts", (q) => /\b(equivalent|single\s+discount)\b/i.test(q) && (q.match(/%/g) || []).length <= 2),
        m(2, "disc_three_successive_equiv", "Single Equivalent of Three Successive Discounts", (q) => /\b(equivalent|single\s+discount|three\s+discounts?)\b/i.test(q)),
        m(3, "disc_find_missing_second", "Find Unknown Second Discount Rate", (q) => /\b(second\s+discount|other\s+discount|third\s+discount|additional\s+discount.*what|find\s+x)\b/i.test(q)),
        m(4, "disc_successive_find_mp", "Given SP and Successive Discounts to Find MP", (q) => /\b(find\s+(?:the\s+)?marked\s+price|what\s+(?:is|was)\s+the\s+marked\s+price|list\s+price)\b/i.test(q)),
        m(5, "disc_successive_find_sp", "Given MP and Successive Discounts to Find SP", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Single Discount Basics",
      test: () => true,
      methods: [
        m(1, "disc_find_discount_amt_pct", "Find Discount Amount or Percentage", (q) => /\b(discount\s+(?:in\s+rupees|amount|percent|percentage)|rate\s+of\s+discount|what\s+is\s+the\s+(?:exact\s+)?discount)\b/i.test(q)),
        m(2, "disc_find_mp_from_sp", "Find Marked Price from SP and Discount %", (q) => /\b(marked\s+price|list\s+price|labelled\s+price|original\s+price)\b/i.test(q)),
        m(3, "disc_find_sp_from_mp", "Find Selling Price from MP and Discount %", () => true),
      ],
    },
  ],

  "simple interest": [
    {
      order: 5,
      name: "Model 5: Simple and Compound Interest Comparison",
      test: (q) => /\bcompound\s+interest\b/i.test(q),
      methods: [
        m(1, "si_vs_ci_comparison", "Simple Interest vs Compound Interest Comparison", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Equal Simple Interest Installments",
      test: (q) => /\b(installment|instalment|annual\s+payment|monthly\s+instalments?|debt|discharge)\b/i.test(q),
      methods: [
        m(1, "si_equal_installments", "Equal SI Installment Formula", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Split Principal and Multiple Rate Schemes",
      test: (q) =>
        /\b(two\s+parts|three\s+parts|two\s+equal\s+parts|one-third|one-fourth|one-fifth|lent.*part|divided\s+into|divides|splits|schemes?|first.*years.*next|at\s+\d+%.*and.*at\s+\d+%|two\s+sums|total\s+interest|person\s+a\s+borrows.*person\s+b)\b/i.test(
          q
        ),
      methods: [
        m(1, "si_split_principal_alligation", "Principal Split into Parts at Different Rates", (q) => /\b(two\s+parts|three\s+parts|two\s+equal\s+parts|lent.*part|divided\s+into|divides|splits|two\s+sums|one-third|one-fourth|one-fifth)\b/i.test(q)),
        m(2, "si_varying_rate_by_period", "Varying Interest Rates Across Years", (q) => /\b(first.*years|next.*years|beyond)\b/i.test(q)),
        m(3, "si_multi_scheme_compare", "Two Borrowers and Multi-Scheme Comparison", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Sum Multiples and Rate Shift",
      test: (q) =>
        /\b(doubles?|triples?|times\s+itself|becomes?\s+\d+|rate.*higher|rate.*more|rate.*increased|principal\s+is\s+increased|same\s+interest|amounts?\s+to.*in\s+\d+.*and.*in\s+\d+|\d+\/\d+\s+of\s+the\s+principal)\b/i.test(
          q
        ),
      methods: [
        m(1, "si_sum_becomes_n_times", "Sum Becomes n-Times Itself Formula", (q) => /\b(doubles?|triples?|times\s+itself|becomes?\s+(?:double|triple|\d+\s+times)|\d+\/\d+\s+of\s+the\s+principal)\b/i.test(q)),
        m(2, "si_two_amounts_two_times", "Amounts at Two Time Periods", (q) => /\b(amounts?\s+to.*in\s+\d+.*and.*in\s+\d+|in\s+\d+\s+years.*in\s+\d+\s+years)\b/i.test(q)),
        m(3, "si_rate_time_shift_diff", "Rate or Principal Shifted to Extra Interest", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Simple Interest Calculation",
      test: () => true,
      methods: [
        m(1, "si_find_interest", "Given P R T to Find Simple Interest", (q) => /\b(find\s+(?:the\s+)?(?:simple\s+interest|interest)|what\s+(?:is|will\s+be)\s+the\s+(?:simple\s+interest|interest))\b/i.test(q) && !/\b(find\s+(?:the\s+)?(?:rate|time|principal|sum|amount))\b/i.test(q)),
        m(2, "si_find_amount", "Given P R T to Find Total Amount", (q) => /\b(find\s+(?:the\s+)?amount|repaid|what\s+(?:is|will\s+be)\s+the\s+amount|total\s+amount)\b/i.test(q) && !/\b(find\s+(?:the\s+)?(?:rate|time|principal|sum))\b/i.test(q)),
        m(3, "si_find_rate", "Given P T and SI to Find Rate R%", (q) => /\b(rate\s+of\s+interest|rate\s+percent|annual\s+rate|at\s+what\s+rate)\b/i.test(q)),
        m(4, "si_find_time", "Given P R and SI to Find Time T", (q) => /\b(how\s+many\s+years|in\s+what\s+time|find\s+(?:the\s+)?time|how\s+long)\b/i.test(q)),
        m(5, "si_find_principal", "Given SI or Amount to Find Principal P", () => true),
      ],
    },
  ],

  "compound interest": [
    {
      order: 5,
      name: "Model 5: Equal Compound Interest Installments",
      test: (q) => /\b(installment|instalment|annual\s+payment|loan.*equal)\b/i.test(q),
      methods: [
        m(1, "ci_equal_installments", "Equal Annual CI Installments", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Compound Growth Multipliers and Two-Period Amounts",
      test: (q) =>
        /\b(doubles?|triples?|times\s+itself|times\s+(?:in|its\s+original)|amounts?\s+to.*(?:(?:in|at\s+the\s+end\s+of)\s+\d+\s+years?.*(?:in|at\s+the\s+end\s+of)\s+\d+\s+years?|\b\d+(?:st|nd|rd|th)\s+and\s+\d+(?:st|nd|rd|th)\s+years?)|becomes?\s+(?:₹|rs\.?)?\s*[\d,]+.*in\s+\d+\s+years?.*in\s+\d+\s+years?|end\s+of\s+(?:the\s+)?\d+(?:st|nd|rd|th)\s+(?:year.*\d+(?:st|nd|rd|th)\s+year|and\s+\d+(?:st|nd|rd|th)\s+years?)|grows?\s+to.*in\s+\d+.*and.*in\s+\d+|appreciates\s+annually|population.*grew)\b/i.test(
          q
        ),
      methods: [
        m(1, "ci_sum_multiplies_find_time", "Sum Multiplies to Find Time n Years", (q) => /\bhow\s+many\s+years\b/i.test(q) && /\btimes\b/i.test(q)),
        m(2, "ci_sum_multiplies_find_rate", "Sum Multiplies in T Years to Find Rate", (q) => /\b(doubles?|triples?|times\s+itself|times\s+in)\b/i.test(q)),
        m(3, "ci_two_periods_find_rate", "Amounts at T1 and T2 Years to Find Rate", (q) => /\b(rate|percent\s+per\s+annum|effective\s+rate|1st\s+year.*2nd\s+year)\b/i.test(q) && !/\b(appreciates|population)\b/i.test(q)),
        m(4, "ci_appreciation_years", "Asset or Population Compound Appreciation", (q) => /\b(appreciates|population)\b/i.test(q)),
        m(5, "ci_two_periods_find_principal", "Amounts at T1 and T2 Years to Find Principal", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Compound Minus Simple Interest Difference",
      test: (q) => /\b(difference\s+between|simple\s+interest|si\s+and\s+ci|ci\s+and\s+si)\b/i.test(q),
      methods: [
        m(1, "ci_si_diff_2yr", "2-Year CI minus SI Difference Formula", (q) => /\b(2\s+years?|two\s+years?)\b/i.test(q) && !/\b(3\s+years?|three\s+years?)\b/i.test(q)),
        m(2, "ci_si_diff_3yr", "3-Year CI minus SI Difference Formula", (q) => /\b(3\s+years?|three\s+years?)\b/i.test(q)),
        m(3, "ci_si_general_relation", "General CI and SI Conversion", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Half-Yearly Quarterly and Fractional Compounding",
      test: (q) =>
        /\b(half[- ]?yearly|semi[- ]?annual|quarterly|monthly|every\s+\d+\s+months|8[- ]?monthly|1\.5\s+years|2\.5\s+years|1\s*½|2\s*½|\d+\s+years?\s+\d+\s+months?|\d+\s+months)\b/i.test(
          q
        ),
      methods: [
        m(1, "ci_mixed_compounding_years", "Mixed Compounding Frequencies Across Years", (q) => /\bhalf[- ]?yearly\b/i.test(q) && /\bquarterly\b/i.test(q)),
        m(2, "ci_half_yearly", "Half-Yearly Semi-Annual Compounding", (q) => /\b(half[- ]?yearly|semi[- ]?annual|6[- ]?monthly)\b/i.test(q)),
        m(3, "ci_quarterly_custom", "Quarterly and k-Monthly Compounding", (q) => /\b(quarterly|monthly|every\s+\d+\s+months|8[- ]?monthly|5[- ]?monthly)\b/i.test(q)),
        m(4, "ci_fractional_year", "Fractional Year Compounding", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Annual Compound Interest",
      test: () => true,
      methods: [
        m(1, "ci_find_amount_annual", "Given P R n to Find Annual Amount", (q) => /\b(find\s+(?:the\s+)?(?:total\s+)?amount|what\s+(?:will\s+be|is)\s+the\s+amount|amount\s+after)\b/i.test(q) && !/\b(withdrawn|withdraws?|different\s+rates?|first\s+year.*second\s+year|find\s+(?:the\s+)?(?:principal|sum|rate|time|compound\s+interest))\b/i.test(q)),
        m(2, "ci_partial_withdrawal_midway", "Annual CI with Year-End Withdrawal", (q) => /\b(withdrawn|withdraws?)\b/i.test(q)),
        m(3, "ci_varying_annual_rates", "Varying Annual Rates Across Years", (q) => /\b(first\s+year.*second\s+year|different\s+rates?)\b/i.test(q)),
        m(4, "ci_commercial_profit_discount", "Commercial Profit and Discount Decision", (q) => /\b(cost\s+price|profit|discount|shopkeeper|vendor)\b/i.test(q)),
        m(5, "ci_find_ci_annual", "Given P R n to Find Compound Interest", (q) => !/\b(find\s+(?:the\s+)?(?:principal|sum|rate|time)|what\s+(?:is|was)\s+the\s+(?:principal|sum|rate)|how\s+many\s+years|annual\s+rate|rate\s+of\s+(?:compound\s+)?interest)\b/i.test(q)),
        m(6, "ci_find_principal_annual", "Reverse Principal from Annual CI", (q) => /\b(principal|sum\s+of\s+money|what\s+sum|deposited)\b/i.test(q) && !/\b(rate\s+of|annual\s+rate|how\s+many\s+years)\b/i.test(q)),
        m(7, "ci_find_rate_annual", "Find Annual Rate R% via Root Ratio", (q) => /\b(rate|percent\s+per\s+annum)\b/i.test(q)),
        m(8, "ci_find_time_annual", "Find Time n Years via Power Matching", () => true),
      ],
    },
  ],

  partnership: [
    {
      order: 6,
      name: "Model 6: Reverse Capital and Time Duration",
      test: (q) =>
        /\b(find.*investment|ratio\s+of.*time|for\s+how\s+long|how\s+many\s+months\s+(?:was|did)|after\s+how\s+many\s+months)\b/i.test(q) &&
        !/\b(working\s+partner|active\s+partner|sleeping\s+partner|salary|charity|donat)\b/i.test(q),
      methods: [
        m(1, "part_reverse_find_time", "Reverse Find Time Period from Profit Ratio", (q) => /\b(for\s+how\s+long|how\s+many\s+months|after\s+how\s+many\s+months|ratio\s+of.*time)\b/i.test(q)),
        m(2, "part_reverse_find_capital", "Reverse Find Capital from Time and Profit Ratio", () => true),
      ],
    },
    {
      order: 5,
      name: "Model 5: Working Partner Salary and Charity Deduction",
      test: (q) =>
        /\b(working\s+partner|active\s+partner|sleeping\s+partner|salary|manag(?:ing|ement)|charity|donat|relief\s+fund|tax|commission)\b/i.test(
          q
        ),
      methods: [
        m(1, "part_charity_donation", "Charity Percentage Deducted Before Sharing", (q) => /\b(charity|donat\w*|relief\s+fund|tax)\b/i.test(q)),
        m(2, "part_working_salary_mgmt", "Working Partner Salary and Commission", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Mid-Year Capital Addition and Withdrawal",
      test: (q) =>
        !/\b(oxen|horses?|cows?|sheep|buffalo|pasture|graz\w*|rent\s+a\s+field)\b/i.test(q) &&
        /\b(withdrew|withdraws?|added|adds?|invested.*more|increases?|increased|decreases?|decreased|doubles?|doubled|halves?|halved|pulls?\s+out|takes?\s+out)\b/i.test(
          q
        ),
      methods: [
        m(1, "part_capital_add_withdraw_fixed", "Mid-Year Fixed Amount Addition or Withdrawal", (q) => /\b(withdrew|withdraws?|added|adds?|invested.*more)\b/i.test(q) && !/\b(half|halved|double|doubled|twice|%|percent)\b/i.test(q)),
        m(2, "part_capital_fractional_pct_change", "Mid-Year Fractional or Percentage Scaling", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Unequal-Time Compound Partnership",
      test: (q) => hasUnequalTimePartnership(q) && !hasFractionalShare(q),
      methods: [
        m(1, "part_pasture_grazing_rent", "Pasture Grazing Rent Animals Times Months", (q) => /\b(oxen|horses?|cows?|sheep|buffalo|pasture|graz\w*|rent\s+a\s+field)\b/i.test(q)),
        m(2, "part_fixed_months_direct", "Direct Compound Partnership C1T1 to C2T2", (q) => !/(?:joined|joins)\s+(?:after|him|them|\d+\s+months?\s+later)|(?:after\s+\d+\s+months?|at\s+the\s+end\s+of\s+\d+\s+months?)[^.]{0,40}\b(?:joined|joins)/i.test(q)),
        m(3, "part_sequential_joining_months", "Partners Joining After k Months", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Fractional Capital and Fractional Time Partnership",
      test: (q) => hasFractionalShare(q),
      methods: [
        m(1, "part_frac_cap_frac_time", "Fractional Capital Times Fractional Time", (q) => /\b(of\s+the\s+(?:total\s+|whole\s+|entire\s+)?time|whole\s+time|entire\s+time)\b/i.test(q)),
        m(2, "part_frac_cap_months_profit", "Fractional Capital with Months Duration", (q) => /\b(months?|years?)\b/i.test(q)),
        m(3, "part_frac_share_admission", "New Partner Admitted for Fractional Share", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Equal-Time Direct Partnership",
      test: () => true,
      methods: [
        m(1, "part_equal_time_direct_amounts", "Equal Time Direct Capital Amounts", (q) => /(?:₹|rs\.?)\s*\d/i.test(q) && !/\b(ratio\s+\d+\s*:\s*\d+|times\s+the\s+amount|twice|thrice)\b/i.test(q)),
        m(2, "part_equal_time_ratio_given", "Equal Time Given Capital Ratio", (q) => /\d+\s*:\s*\d+/.test(q)),
        m(3, "part_equal_time_relative_multiples", "Equal Time Relative Multiples", () => true),
      ],
    },
  ],

  "mixture and alligation": [
    {
      order: 5,
      name: "Model 5: Profit on Diluted Mixture and Commercial Alligation",
      test: (q) => /\b(cost\s+price|selling\s+(?:diluted|the\s+mixture)|gains?\s+\d+%|profit)\b/i.test(q),
      methods: [
        m(1, "mix_dishonest_milkman_water_cp", "Dishonest Milkman Selling at Cost Price", (q) => /\b(milkman|milk|diluted\s+milk|cost\s+price)\b/i.test(q) && !/\b(per\s+kg|dry\s+fruits|rice|tea|sugar)\b/i.test(q)),
        m(2, "mix_price_alligation_profit", "Alligation Mixing with Profit Selling Price", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Draw and Repeated Replacement",
      test: (q) =>
        /\b(repeated|twice|thrice|then,\s*again|(?:drawn|draws?|removed|taken\s+out)[^.]{0,140}(?:replaced|substituted|added|filled|refills?)|replaced\s+(?:with|by)|further\s+repeated)\b/i.test(
          q
        ),
      methods: [
        m(1, "mix_repeated_replacement_formula", "Repeated Replacement Power Formula", (q) => /\b(repeated|twice|thrice|then,\s*again|further\s+repeated|process\s+is\s+(?:repeated|performed|done)|operation\s+is\s+(?:repeated|performed|done)|performed\s+once\s+more|one\s+more\s+time|two\s+more\s+times)\b/i.test(q)),
        m(2, "mix_single_draw_find_qty_removed", "Find Quantity Drawn and Replaced for Target Ratio", (q) => /\b(how\s+(?:much|many\s+(?:litres?|liters?|fraction))|what\s+fraction|some\s+quantity.*removed)\b/i.test(q)),
        m(3, "mix_single_draw_replace", "Single Draw and Replace to Find Final Ratio", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Mixing Multiple Vessels and Alloys",
      test: (q) =>
        /\b(two\s+vessels|three\s+vessels|two\s+containers|two\s+alloys|vessel\s+a|vessel\s+b|vessels\s+x|container\s+a|alloy\s+a|second\s+alloy|equal\s+quantities|mixed\s+in\s+the\s+ratio|third\s+vessel|glass\s+beakers?|consecutive.*transfers)\b/i.test(
          q
        ),
      methods: [
        m(1, "mix_equal_capacity_vessels", "Mixing Equal Quantities of Two Vessels", (q) => /\b(equal\s+(?:quantities|capacity|volumes|containers))\b/i.test(q)),
        m(2, "mix_ratio_vessels_target", "Find Mixing Ratio for Target Ratio", (q) => /\b(in\s+what\s+ratio|what\s+ratio\s+should)\b/i.test(q)),
        m(3, "mix_sequential_vessel_transfers", "Sequential Back-and-Forth Vessel Transfers", (q) => /\b(transfers?|glass\s+beakers?)\b/i.test(q)),
        m(4, "mix_unequal_ratio_vessels", "Mixing Two or Three Vessels in Given Ratio", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Adding or Evaporating One Component",
      test: (q) =>
        /\b(how\s+much\s+(?:water|milk|acid|alcohol|sugar|salt|copper|zinc)|quantity\s+of\s+water\s+added|added\s+to\s+(?:make|the)|evaporat\w*|more\s+water|(?:litres?|liters?|kg)\s+of\s+(?:water|alcohol|acid|copper)\s+(?:is|are|should|must)\s+(?:be\s+)?added|add\s+\d+\s+liters?\s+of\s+milk)\b/i.test(
          q
        ) || /\b(?:if\s+we\s+add|if\s+x\s+liters?\s+of\s+water|liters?\s+of\s+water\s+and\s+\d*x\s+liters?)\b/i.test(q),
      methods: [
        m(1, "mix_add_both_components", "Adding Both Components to Change Ratio", (q) => /\badd(?:ed)?\b.*\band\b|\bx\s+liters?.*\band\b.*\d*x\s+liters?/i.test(q)),
        m(2, "mix_add_component_ratio", "Adding One Pure Component to Change Ratio", (q) => /\d+\s*:\s*\d+/.test(q)),
        m(3, "mix_add_evaporate_pct", "Adding or Evaporating Component by %", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Basic Alligation Rule and Mixture Ratios",
      test: () => true,
      methods: [
        m(1, "mix_alligation_find_ratio", "Alligation Cross to Find Mixing Ratio", (q) => /\b(in\s+what\s+ratio|what\s+ratio|ratio\s+of\s+the\s+two)\b/i.test(q)),
        m(2, "mix_weighted_mean_price", "Weighted Average Price of Mixture", (q) => /\b(per\s+kg|per\s+litre|per\s+liter|price|cost|worth|rupees|₹|rs\.)\b/i.test(q)),
        m(3, "mix_weighted_mean_concentration", "Weighted Average Percentage Concentration", (q) => /\bcontains\s+\d+%.*\bcontains\s+\d+%/i.test(q) || /\bresulting\s+mixture\b/i.test(q)),
        m(4, "mix_three_component_ratio", "Three-Component Mixture Ratio", (q) => /\d+\s*:\s*\d+\s*:\s*\d+/.test(q)),
        m(5, "mix_basic_ratio_quantity", "Basic Two-Component Mixture Quantity", () => true),
      ],
    },
  ],

  "time and work": [
    {
      order: 4,
      name: "Model 4: Men Women Boys and MDH Chain Rule",
      test: (q) =>
        /\b((?:\d+\s+)?(?:men|women|boys|children|workers|labourers?|typists|volunteers)\s+(?:can\s+do|complete|finish|work).*?\d+\s+(?:days|hours|pages)|hours?\s+(?:a|per)\s+day|contractor|garrison|provisions?|soldiers?|do\s+not\s+show\s+up)\b/i.test(
          q
        ) && !/\b(?:a|b|c|m|n|p|q|x|y|z)\s+(?:can|takes?|working\s+together|alone)\b/i.test(q),
      methods: [
        m(1, "tw_mdh_direct_chain", "Direct MDH Chain Rule", (q) => !/\b(or|and\s+\d+\s+(?:women|boys|children)|contractor|garrison|provisions?)\b/i.test(q)),
        m(2, "tw_men_women_or_and", "Men Women and Boys Equivalence", (q) => /\b(women|boys?|children)\b/i.test(q)),
        m(3, "tw_contractor_provisions", "Contractor Deadline and Provisions", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Efficiency Ratio and Wages Distribution",
      test: (q) =>
        /\b(wages?|earned|paid|rupees?|₹|share\s+of)\b/i.test(q) ||
        (/\b(efficient|efficienc(?:y|ies)|twice\s+as\s+fast|thrice\s+as\s+fast|more\s+efficient|less\s+efficient|half\s+of\s+its\s+efficiency|twice\s+efficiency|ratio\s+of\s+(?:the\s+)?(?:time|efficienc))\b/i.test(q) &&
          !/\b(alternate|alternately|leaves?|left)\b/i.test(q)),
      methods: [
        m(1, "tw_wages_distribution", "Wages Shared in Work Ratio", (q) => /\b(wages?|earned|paid|rupees?|₹|share\s+of)\b/i.test(q)),
        m(2, "tw_efficiency_pct_ratio", "Efficiency Ratio and % Faster", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Mid-Way Leaving and Alternate Days",
      test: (q) =>
        /\b(alternate|alternately|leaves?|left|joins?|joined|before\s+completion|before\s+the\s+work|after\s+\d+\s+days|remaining\s+work)\b/i.test(
          q
        ),
      methods: [
        m(1, "tw_alternate_days", "Working on Alternate Days", (q) => /\b(alternate|alternately)\b/i.test(q)),
        m(2, "tw_leaves_before_completion", "Worker Leaves k Days Before Completion", (q) => /\b(before\s+(?:the\s+)?completion|before\s+the\s+work)\b/i.test(q)),
        m(3, "tw_leaves_after_k_days", "Worker Leaves or Joins After k Days", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Individual and Combined Work LCM",
      test: () => true,
      methods: [
        m(1, "tw_two_workers_together", "Two Workers Individual to Combined Time", (q) => !/\b(c\b|r\b|three|a\s+and\s+b.*b\s+and\s+c|p,\s*q,?\s*and\s*r|baban\s+and\s+chetan)\b/i.test(q) && !/\b(alone\s+(?:can|will|take)|in\s+how\s+many\s+days\s+(?:can|will)\s+[a-z]+\s+alone)\b/i.test(q)),
        m(2, "tw_two_workers_find_individual", "Combined and One Worker to Individual Time", (q) => !/\b(c\b|r\b|three|a\s+and\s+b.*b\s+and\s+c|p,\s*q,?\s*and\s*r|baban\s+and\s+chetan)\b/i.test(q)),
        m(3, "tw_cyclic_pairs_ab_bc_ca", "Cyclic Pairs A+B B+C C+A", (q) => /\b(a\s+and\s+b.*b\s+and\s+c|p\s+and\s+q.*q\s+and\s+r)\b/i.test(q)),
        m(4, "tw_three_workers_lcm", "Three Workers Combined Work LCM", () => true),
      ],
    },
  ],

  "time speed and distance": [
    {
      order: 5,
      name: "Model 5: Circular Track Motion",
      test: (q) => /\b(circular\s+track|circular\s+path|lap)\b/i.test(q),
      methods: [
        m(1, "tsd_circular_track", "Circular Track Meeting and Overtaking", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Boats and Streams",
      test: (q) => /\b(boat|stream|current|upstream|downstream|still\s+water|river|rowing|swimmer)\b/i.test(q),
      methods: [
        m(1, "tsd_boat_basic_up_down", "Upstream and Downstream Speeds", (q) => !/\b(round\s+trip|total\s+time|returns?\s+to)\b/i.test(q)),
        m(2, "tsd_boat_round_trip", "Boat Round Trip Total Time", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Trains Crossing Objects and Trains",
      test: (q) =>
        /\b(platform|bridge|tunnel|pole|standing\s+man|stationary\s+man|length\s+of\s+the\s+train|two\s+trains|another\s+train|train\s+[ab]\b)\b/i.test(q) ||
        (/\btrain\b/i.test(q) && /\b(crosses?|passing|passes|overtakes?|metres?\s+long|meters?\s+long|m\s+long)\b/i.test(q)),
      methods: [
        m(1, "tsd_train_pole_man", "Train Crossing Pole or Man", (q) => /\b(pole|tree|post|standing\s+man|stationary\s+man)\b/i.test(q) && !/\b(platform|bridge|tunnel|two\s+trains|another\s+train)\b/i.test(q)),
        m(2, "tsd_train_platform_bridge", "Train Crossing Platform or Bridge", (q) => /\b(platform|bridge|tunnel)\b/i.test(q)),
        m(3, "tsd_trains_opposite", "Two Trains Crossing Opposite Directions", (q) => /\b(opposite\s+direction|towards\s+each\s+other)\b/i.test(q)),
        m(4, "tsd_trains_same_dir", "Two Trains Crossing Same Direction", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Relative Speed Police Chase and Late Arrival",
      test: (q) =>
        /\b(late|early|usual\s+speed|thief|policeman|police|chases?|towards\s+each\s+other|opposite\s+direction|same\s+direction|meet|relative|stoppages?)\b/i.test(
          q
        ),
      methods: [
        m(1, "tsd_late_early_distance", "Late and Early Arrival Distance Formula", (q) => /\b(late|early|usual\s+speed|usual\s+time)\b/i.test(q)),
        m(2, "tsd_thief_police_chase", "Police and Thief Chase", (q) => /\b(thief|policeman|police|chases?|robber)\b/i.test(q)),
        m(3, "tsd_stoppage_time", "Speed With vs Without Stoppages", (q) => /\b(stoppages?|stops?\s+for)\b/i.test(q)),
        m(4, "tsd_relative_opposite", "Two Bodies Moving Opposite Directions", (q) => /\b(opposite\s+direction|towards\s+each\s+other)\b/i.test(q)),
        m(5, "tsd_relative_same_dir", "Two Bodies Moving Same Direction", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Basic Speed Distance and Average Speed",
      test: () => true,
      methods: [
        m(1, "tsd_avg_speed_equal_dist", "Average Speed for Equal Distances", (q) => /\baverage\s+speed\b/i.test(q) && /\b(equal|same\s+distance|returns?|back|half)\b/i.test(q)),
        m(2, "tsd_avg_speed_general", "Average Speed Total Distance over Total Time", (q) => /\baverage\s+speed\b/i.test(q)),
        m(3, "tsd_speed_ratio_inverse", "Speed Ratio Inverse Time Ratio", (q) => /\b(ratio\s+of\s+(?:their\s+)?speeds?|ratio\s+of\s+(?:the\s+)?times?|\d+\s*:\s*\d+|usual\s+speed)\b/i.test(q)),
        m(4, "tsd_find_time", "Given Distance and Speed to Find Time", (q) => /\b(how\s+(?:long|much\s+time|many\s+(?:hours?|minutes?|seconds?))|find\s+(?:the\s+)?time|time\s+taken)\b/i.test(q)),
        m(5, "tsd_find_speed", "Given Distance and Time to Find Speed", (q) => /\b(find\s+(?:the\s+|its\s+|his\s+)?speed|what\s+(?:is|was|should\s+be)\s+(?:the\s+|his\s+|its\s+)?speed|speed\s+in\s+(?:km|m))\b/i.test(q)),
        m(6, "tsd_find_distance", "Given Speed and Time to Find Distance", () => true),
      ],
    },
  ],

  "pipes cistern race": [
    {
      order: 4,
      name: "Model 4: Circular Races and Alternate Pipe Flow",
      test: (q) =>
        /\b(circular\s+(?:track|race)|meet\s+(?:again|for\s+the\s+first|for\s+the\s+\w+\s+time)|alternate\s+(?:hours?|minutes?)|alternately|rate\s+of\s+pipe.*doubles|becomes\s+half)\b/i.test(
          q
        ),
      methods: [
        m(1, "pcr_circular_race_meeting", "Circular Track Meeting Count", (q) => /\b(circular|track|overtakes?|meet)\b/i.test(q)),
        m(2, "pcr_pipe_rate_change", "Pipes with Variable Flow Rate", (q) => /\b(doubles?|half|rate\s+of\s+pipe)\b/i.test(q)),
        m(3, "pcr_alternate_pipes", "Pipes Opened on Alternate Hours", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Linear Races and Head Start",
      test: (q) => /\b(race|beats?|head\s+start|start\s+of|dead\s+heat|finishing|runner|track)\b/i.test(q),
      methods: [
        m(1, "pcr_linear_race_beat", "Linear Race Beat Margin", (q) => /\b(beats?|dead\s+heat)\b/i.test(q)),
        m(2, "pcr_linear_race_head_start", "Linear Race Head Start", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Tank Leak and Pipes Closed Mid-Way",
      test: (q) =>
        /\b(leak|hole|closed\s+after|turned\s+off|opened\s+at|empty\s+the\s+full|empties?.*filled|after\s+half|more\s+similar\s+taps)\b/i.test(
          q
        ),
      methods: [
        m(1, "pcr_pipe_with_leak", "Filling Pipe with Leak Emptying Tank", (q) => /\b(leak|hole)\b/i.test(q)),
        m(2, "pcr_pipe_closed_midway", "Pipe Closed or Added Mid-Way", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Basic Inlet and Outlet Pipes",
      test: () => true,
      methods: [
        m(1, "pcr_inlet_only", "Inlet Pipes Filling Together", (q) => !/\b(empty|empties|drain|outlet)\b/i.test(q)),
        m(2, "pcr_inlet_plus_outlet", "Inlet and Outlet Pipes Together", () => true),
      ],
    },
  ],

  /* ===================== II. MENSURATION ===================== */
  square: [
    {
      order: 3,
      name: "Model 3: Percentage Change Paths and Inscribed Squares",
      test: (q) =>
        /\b(%|percent|increased|decreased|path|border|inscribed|circumscribed|circle|circular|wire|bent|fencing|cost|tiles?|rectangle|rectangular|pentagon|removed)\b/i.test(
          q
        ),
      methods: [
        m(1, "sq_pct_change_area", "Percentage Change in Side to Area Change", (q) => /\b(%|percent|increased|decreased)\b/i.test(q)),
        m(2, "sq_path_border_cost", "Path Border and Tiling Cost", (q) => /\b(path|border|fencing|cost|tiles?)\b/i.test(q)),
        m(3, "sq_inscribed_circle_cutout", "Inscribed Circle and Cutout Square", (q) => /\b(inscribed|circumscribed|circle|circular|removed)\b/i.test(q)),
        m(4, "sq_shape_comparison_wire", "Square Compared with Rectangle Polygon or Wire", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Square Diagonal Relations",
      test: (q) => /\b(diagonal)\b/i.test(q),
      methods: [
        m(1, "sq_area_from_diagonal", "Given Diagonal to Find Area", (q) => /\barea\b/i.test(q)),
        m(2, "sq_find_diagonal", "Given Side to Find Diagonal", (q) => /\b(find\s+(?:the\s+)?diagonal|length\s+of\s+(?:its\s+|the\s+)?diagonal)\b/i.test(q)),
        m(3, "sq_find_side_from_diagonal", "Given Diagonal to Find Side", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Square Side Perimeter and Area Basics",
      test: () => true,
      methods: [
        m(1, "sq_find_area_from_side", "Given Side or Perimeter to Find Area", (q) => /\b(find\s+(?:the\s+|its\s+)?area|what\s+is\s+(?:the\s+|its\s+)?area)\b/i.test(q)),
        m(2, "sq_find_perim_from_area", "Given Area to Find Perimeter or Side", () => true),
      ],
    },
  ],

  rectangle: [
    {
      order: 3,
      name: "Model 3: Rectangle Paths Percentage Change and Costs",
      test: (q) =>
        /\b(%|percent|increased|decreased|path|border|carpet|tiles?|fencing|cost|wire|bent|square)\b/i.test(q),
      methods: [
        m(1, "rect_pct_change_area", "Percentage Change in Length and Breadth", (q) => /\b(%|percent|increased|decreased)\b/i.test(q)),
        m(2, "rect_path_carpet_cost", "Paths Tiling and Fencing Cost", (q) => /\b(path|border|carpet|tiles?|fencing|cost)\b/i.test(q)),
        m(3, "rect_wire_reshape_square", "Wire Reshaped into Square", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Rectangle Diagonal and Side Ratios",
      test: (q) => /\b(diagonal|ratio|\d+\s*:\s*\d+)\b/i.test(q),
      methods: [
        m(1, "rect_diagonal_pythagoras", "Rectangle Diagonal Pythagoras", (q) => /\bdiagonal\b/i.test(q)),
        m(2, "rect_ratio_find_area", "Side Ratio to Find Area", (q) => /\b(find\s+(?:the\s+|its\s+)?area|what\s+is\s+(?:the\s+|its\s+)?area)\b/i.test(q)),
        m(3, "rect_ratio_find_perimeter", "Side Ratio to Find Perimeter", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Rectangle Area and Perimeter",
      test: () => true,
      methods: [
        m(1, "rect_direct_find_area", "Given Sides to Find Area", (q) => /\b(find\s+(?:the\s+|its\s+)?area|what\s+is\s+(?:the\s+|its\s+)?area)\b/i.test(q)),
        m(2, "rect_direct_find_perim_side", "Given Area to Find Missing Side", () => true),
      ],
    },
  ],

  trapezium: [
    {
      order: 2,
      name: "Model 2: Isosceles Trapezium and Diagonals",
      test: (q) => /\b(isosceles|non[- ]parallel|perimeter|diagonal|ratio|angle)\b/i.test(q),
      methods: [
        m(1, "trap_isosceles_pythagoras", "Isosceles Trapezium Height", (q) => /\b(isosceles|non[- ]parallel|perimeter)\b/i.test(q)),
        m(2, "trap_ratio_diagonals", "Trapezium Side Ratio and Diagonals", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Trapezium Area and Height",
      test: () => true,
      methods: [
        m(1, "trap_find_area", "Given Parallel Sides and Height to Find Area", (q) => /\b(find\s+(?:the\s+|its\s+)?area|what\s+is\s+(?:the\s+|its\s+)?area)\b/i.test(q)),
        m(2, "trap_find_height_or_side", "Given Area to Find Height or Side", () => true),
      ],
    },
  ],

  circle: [
    {
      order: 3,
      name: "Model 3: Concentric Rings Wheel Rotations and Wire Reshaping",
      test: (q) =>
        /\b(concentric|ring|annulus|path|wheel|revolutions?|rotat\w*|inscribed|circumscribed|square|triangle|wire|bent|%)\b/i.test(
          q
        ),
      methods: [
        m(1, "circ_concentric_ring", "Concentric Ring and Path Area", (q) => /\b(concentric|ring|annulus|path|track)\b/i.test(q)),
        m(2, "circ_wheel_revolutions", "Wheel Revolutions and Distance", (q) => /\b(wheel|revolutions?|rotat\w*)\b/i.test(q)),
        m(3, "circ_pct_change_radius", "Percentage Change in Radius", (q) => /\b(%|percent|increased|decreased)\b/i.test(q)),
        m(4, "circ_inscribed_wire", "Wire Reshaped or Inscribed Circle", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Circular Sectors Arcs and Quadrants",
      test: (q) => /\b(sector|arc|quadrant|semicircle|semi[- ]circle|central\s+angle|°|degrees?)\b/i.test(q),
      methods: [
        m(1, "circ_semicircle_props", "Semicircle Perimeter and Area", (q) => /\b(semicircle|semi[- ]circle)\b/i.test(q)),
        m(2, "circ_quadrant_props", "Quadrant Perimeter and Area", (q) => /\bquadrant\b/i.test(q)),
        m(3, "circ_arc_length", "Arc Length Formula", (q) => /\barc\b/i.test(q) && !/\bsector\b/i.test(q)),
        m(4, "circ_sector_area", "Sector Area Formula", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Circle Circumference and Area Basics",
      test: () => true,
      methods: [
        m(1, "circ_find_circumference", "Given Radius to Find Circumference", (q) => /\b(find\s+(?:the\s+|its\s+)?circumference|what\s+is\s+(?:the\s+|its\s+)?circumference)\b/i.test(q)),
        m(2, "circ_find_area", "Given Radius to Find Area", (q) => /\b(find\s+(?:the\s+|its\s+)?area|what\s+is\s+(?:the\s+|its\s+)?area)\b/i.test(q)),
        m(3, "circ_find_radius_diameter", "Given Area or Circumference to Find Radius", () => true),
      ],
    },
  ],

  cube: [
    {
      order: 3,
      name: "Model 3: Melting Packing Cutting and Inscribed Solids",
      test: (q) => /\b(melted|recast|reshaped|smaller\s+cubes?|cut\s+into|straight\s+cuts?|pieces?|packed|arranged\s+inside|sphere|marble|inscribed|unoccupied|empty\s+space|not\s+occupied)\b/i.test(q),
      methods: [
        m(1, "cube_melt_recast", "Melting and Recasting Cubes", (q) => /\b(melted|recast|reshaped)\b/i.test(q)),
        m(2, "cube_pack_in_box", "Packing Cubes Inside Rectangular Box", (q) => /\b(packed|arranged\s+inside|rectangular\s+box|cuboid)\b/i.test(q)),
        m(3, "cube_inscribed_sphere", "Sphere Inscribed Inside Cube (Empty Space)", (q) => /\b(sphere|marble|inscribed|unoccupied|empty\s+space|not\s+occupied)\b/i.test(q)),
        m(4, "cube_cut_smaller", "Cutting Cube into Smaller Cubes", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Percentage Change in Cube Volume and Area",
      test: (q) => /\b(%|percent|increased|decreased|reduced|crane|container|speed)\b/i.test(q),
      methods: [
        m(1, "cube_pct_change_vol", "Percentage Change in Edge to Volume", (q) => /\b(%|percent|increased|decreased|reduced)\b/i.test(q) && /\bvolume\b/i.test(q)),
        m(2, "cube_pct_change_sa", "Percentage Change in Edge to Surface Area", (q) => /\b(%|percent|increased|decreased|reduced)\b/i.test(q)),
        m(3, "cube_applied_word", "Applied Cube Capacity Word Problems", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Cube Side Surface Area and Volume",
      test: () => true,
      methods: [
        m(1, "cube_diagonal_relation", "Space Diagonal Relations", (q) => /\bdiagonal\b/i.test(q)),
        m(2, "cube_direct_surface_area", "Direct Cube Surface Area", (q) => /\bsurface\s+area\b/i.test(q) && !/\bvolume\b/i.test(q)),
        m(3, "cube_direct_volume", "Direct Cube Volume and Edge", () => true),
      ],
    },
  ],

  cuboid: [
    {
      order: 3,
      name: "Model 3: Melting Water Displacement and Inscribed Solids",
      test: (q) =>
        /\b(hollow|wall\s+thickness|melted|recast|reshaped|packed|arranged\s+inside|cut\s+into|minimum\s+number\s+of\s+cuts|%|percent|sphere|spherical|water\s+level|aquarium|fish\s+tank|inscribed|unoccupied)\b/i.test(
          q
        ),
      methods: [
        m(1, "cuboid_water_displacement", "Water Level Rise in Rectangular Tank", (q) => /\b(water\s+level|aquarium|fish\s+tank|dropped|submerged|immersed)\b/i.test(q)),
        m(2, "cuboid_inscribed_sphere", "Sphere Inscribed or Fitted with Cuboid", (q) => /\b(inscribed|largest\s+sphere|unoccupied)\b/i.test(q)),
        m(3, "cuboid_melt_pack_cut", "Melting Packing and Cutting Cuboid", (q) => /\b(melted|recast|reshaped|packed|arranged\s+inside|cut\s+into|cuts?)\b/i.test(q)),
        m(4, "cuboid_hollow_pct", "Hollow Cuboid Thickness and % Change", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Cuboid Dimension Ratios and Tank Capacity",
      test: (q) =>
        /\b(ratio|\d+\s*:\s*\d+|liters?|litres?|kilolitres?|adjacent\s+faces?|twice\s+its|fraction|\(\d+\)\/\(\d+\))\b/i.test(
          q
        ),
      methods: [
        m(1, "cuboid_adjacent_faces", "Adjacent Face Areas Formula", (q) => /\badjacent\s+faces?\b/i.test(q)),
        m(2, "cuboid_ratio_capacity", "Dimension Ratios and Tank Capacity", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Cuboid Volume TSA and Diagonal",
      test: () => true,
      methods: [
        m(1, "cuboid_diagonal_sum_identity", "Space Diagonal and Sum Identity", (q) => /\b(diagonal|longest\s+(?:rod|pole))\b/i.test(q)),
        m(2, "cuboid_direct_tsa", "Direct Cuboid Total Surface Area", (q) => /\bsurface\s+area\b/i.test(q) && !/\bvolume\b/i.test(q)),
        m(3, "cuboid_direct_volume", "Direct Cuboid Volume and Edge", () => true),
      ],
    },
  ],

  cylinder: [
    {
      order: 3,
      name: "Model 3: Melting Water Displacement Hollow and Well",
      test: (q) =>
        /\b(hollow|pipe|shell|thickness|bored|hole|melted|recast|reshaped|flow|well|embankment|cone|sphere|hemisphere|water\s+level|oil|immersed|submerged|dropped)\b/i.test(
          q
        ),
      methods: [
        m(1, "cyl_melt_recast", "Solid Melted and Recast into Cylinder", (q) => /\b(melted|recast|reshaped|moulded|converted)\b/i.test(q)),
        m(2, "cyl_water_displacement", "Water or Oil Level Rise in Cylinder", (q) => /\b(water\s+level|oil|immersed|submerged|dropped\s+into|rises?\s+by)\b/i.test(q)),
        m(3, "cyl_hollow_bored", "Hollow Cylinder and Bored Hole", (q) => /\b(hollow|pipe|shell|thickness|bored|hole)\b/i.test(q)),
        m(4, "cyl_well_embankment", "Well Dug and Embankment Spread", (q) => /\b(well|embankment)\b/i.test(q)),
        m(5, "cyl_equal_solid_compare", "Cylinder Compared with Sphere Cone or Hemisphere", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Cylinder Ratios Percentage Change and Rolled Sheet",
      test: (q) =>
        /\b(ratio|\d+\s*:\s*\d+|%|percent|doubled|halved|increased|decreased|rolled|sheet|paper|cost|painting)\b/i.test(q),
      methods: [
        m(1, "cyl_ratio_volume", "Ratio of Cylinder Volumes", (q) => /\b(ratio|\d+\s*:\s*\d+)\b/i.test(q) && /\bvolume/i.test(q)),
        m(2, "cyl_ratio_csa", "Ratio of Cylinder Surface Areas", (q) => /\b(ratio|\d+\s*:\s*\d+)\b/i.test(q)),
        m(3, "cyl_pct_change_volume", "Percentage Change in Cylinder Volume", (q) => /\b(%|percent|doubled|halved|increased|decreased)\b/i.test(q) && /\bvolume/i.test(q)),
        m(4, "cyl_pct_change_csa", "Percentage Change in Cylinder Surface Area", (q) => /\b(%|percent|doubled|halved|increased|decreased)\b/i.test(q)),
        m(5, "cyl_rolled_sheet_cost", "Rolled Rectangular Sheet and Painting Cost", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Cylinder Surface Area and Volume",
      test: () => true,
      methods: [
        m(1, "cyl_direct_csa", "Direct Cylinder Curved Surface Area", (q) => /\b(curved\s+surface|lateral\s+surface)\b/i.test(q) && !/\b(total\s+surface|volume)\b/i.test(q)),
        m(2, "cyl_direct_tsa", "Direct Cylinder Total Surface Area", (q) => /\b(total\s+surface|surface\s+area)\b/i.test(q) && !/\bvolume\b/i.test(q)),
        m(3, "cyl_direct_volume", "Direct Cylinder Volume", (q) => !/\b(find\s+(?:the\s+|its\s+)?(?:radius|height|diameter)|what\s+is\s+(?:the\s+|its\s+)?(?:radius|height|diameter))\b/i.test(q)),
        m(4, "cyl_reverse_radius_height", "Reverse Radius or Height from Volume", () => true),
      ],
    },
  ],

  "right prism": [
    {
      order: 3,
      name: "Model 3: Hexagonal and Trapezium Base Prisms",
      test: (q) => /\b(hexagon|hexagonal|trapezium|pentagon|rhombus|ratio|%)\b/i.test(q),
      methods: [
        m(1, "prism_hexagonal_base", "Regular Hexagonal Base Prism", (q) => /\b(hexagon|hexagonal)\b/i.test(q)),
        m(2, "prism_trapezium_pentagon", "Trapezium Pentagon and Rhombus Base Prism", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Square and General Polygon Base Prisms",
      test: (q) =>
        !/\btriangular\b/i.test(q) &&
        /\b(square\s+base|rectangular\s+base|base\s+is\s+a\s+(?:square|rectangle)|base\s+area|base\s+perimeter|perimeter\s+of\s+the\s+base)\b/i.test(
          q
        ),
      methods: [
        m(1, "prism_general_base_lsa", "General Base Perimeter Times Height LSA", (q) => /\b(lateral\s+surface|base\s+perimeter|perimeter\s+of\s+the\s+base)\b/i.test(q)),
        m(2, "prism_square_rect_surface", "Square or Rectangular Base Prism TSA", (q) => /\b(total\s+surface|surface\s+area)\b/i.test(q) && !/\bvolume\b/i.test(q)),
        m(3, "prism_square_rect_volume", "Square or Rectangular Base Prism Volume", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Triangular Base Right Prism",
      test: () => true,
      methods: [
        m(1, "prism_equilateral_tri_base", "Equilateral Triangular Base Prism", (q) => /\bequilateral\b/i.test(q)),
        m(2, "prism_tri_surface_area", "Triangular Base Prism Surface Area", (q) => /\b(lateral\s+surface|total\s+surface|surface\s+area)\b/i.test(q) && !/\bvolume\b/i.test(q)),
        m(3, "prism_tri_volume", "Triangular Base Prism Volume", () => true),
      ],
    },
  ],

  cone: [
    {
      order: 3,
      name: "Model 3: Cone Frustum Melting and Composite Solids",
      test: (q) =>
        /\b(frustum|bucket|melted|recast|reshaped|cut\s+parallel|cut\s+at|sliced\s+(?:into|parallel)|parallel\s+to\s+(?:its\s+)?base|sphere|cylinder|hemisphere|surmounted|tent.*cylinder)\b/i.test(
          q
        ),
      methods: [
        m(1, "cone_frustum_cut_parallel", "Frustum and Cone Cut Parallel to Base", (q) => /\b(frustum|bucket|cut\s+parallel|cut\s+at|sliced|parallel\s+to\s+(?:its\s+)?base)\b/i.test(q)),
        m(2, "cone_melt_recast", "Solid Melted and Recast into Cone", (q) => /\b(melted|recast|reshaped|moulded)\b/i.test(q)),
        m(3, "cone_composite_equal_vol", "Composite Cone Solids Comparison", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Cone Ratios Percentage Change and Tent Canvas",
      test: (q) => /\b(ratio|\d+\s*:\s*\d+|%|percent|doubled|halved|sector|canvas|cloth|tent|cost)\b/i.test(q),
      methods: [
        m(1, "cone_canvas_tent_cost", "Conical Tent Canvas Cost", (q) => /\b(canvas|cloth|tent|cost)\b/i.test(q)),
        m(2, "cone_sector_folded", "Circular Sector Folded into Cone", (q) => /\bsector\b/i.test(q)),
        m(3, "cone_ratio_volume", "Cone Volume Ratios and % Change", (q) => /\bvolume\b/i.test(q)),
        m(4, "cone_ratio_csa", "Cone CSA Ratios and % Change", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Cone Slant Height CSA and Volume",
      test: () => true,
      methods: [
        m(1, "cone_find_slant_height", "Cone Slant Height Pythagoras", (q) => /\b(find\s+(?:the\s+|its\s+)?slant\s+height|what\s+is\s+(?:the\s+|its\s+)?slant\s+height)\b/i.test(q) && !/\b(surface\s+area|volume)\b/i.test(q)),
        m(2, "cone_find_csa", "Direct Cone Curved Surface Area", (q) => /\b(curved\s+surface|lateral\s+surface)\b/i.test(q) && !/\b(total\s+surface|volume)\b/i.test(q)),
        m(3, "cone_find_tsa", "Direct Cone Total Surface Area", (q) => /\b(total\s+surface|surface\s+area)\b/i.test(q) && !/\bvolume\b/i.test(q)),
        m(4, "cone_direct_volume", "Direct Cone Volume", (q) => !/\b(find\s+(?:the\s+|its\s+)?(?:radius|height|diameter|slant\s+height)|what\s+is\s+(?:the\s+|its\s+)?(?:radius|height|diameter))\b/i.test(q)),
        m(5, "cone_reverse_radius_height", "Reverse Cone Radius or Height from Volume", () => true),
      ],
    },
  ],

  hemisphere: [
    {
      order: 3,
      name: "Model 3: Melting Recasting and Composite Hemispheres",
      test: (q) =>
        /\b(melted|recast|reshaped|surmounted|mounted|cavity|immersed|cone|cylinder|sphere|toy|capsule|bottles?|cups?|cut\s+into\s+two)\b/i.test(
          q
        ),
      methods: [
        m(1, "hemi_melt_recast", "Melting and Recasting Hemisphere", (q) => /\b(melted|recast|reshaped)\b/i.test(q)),
        m(2, "hemi_cut_sphere_cavity", "Hemispherical Cavity and Cut Sphere", (q) => /\b(cavity|cut\s+into\s+two)\b/i.test(q)),
        m(3, "hemi_immersed_composite", "Immersed Sphere and Composite Hemispherical Solid", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Hollow Hemispherical Bowl and Dome Cost",
      test: (q) => /\b(hollow|thickness|inner|outer|shell|ratio|\d+\s*:\s*\d+|%|percent|painting|cost|gold\s+leaf)\b/i.test(q),
      methods: [
        m(1, "hemi_hollow_bowl", "Hollow Hemispherical Bowl Thickness", (q) => /\b(hollow|thickness|inner|outer|shell)\b/i.test(q)),
        m(2, "hemi_dome_cost_ratio", "Dome Painting Cost and Gold Leaf", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Hemisphere Volume and Surface Area",
      test: () => true,
      methods: [
        m(1, "hemi_direct_csa", "Direct Hemisphere Curved Surface Area", (q) => /\bcurved\s+surface\b/i.test(q) && !/\b(total\s+surface|volume)\b/i.test(q)),
        m(2, "hemi_direct_tsa", "Direct Hemisphere Total Surface Area", (q) => /\b(total\s+surface|surface\s+area)\b/i.test(q) && !/\bvolume\b/i.test(q)),
        m(3, "hemi_direct_volume", "Direct Hemisphere Volume", (q) => !/\b(find\s+(?:the\s+|its\s+)?(?:radius|diameter)|what\s+is\s+(?:the\s+|its\s+)?(?:radius|diameter))\b/i.test(q)),
        m(4, "hemi_reverse_radius", "Reverse Hemisphere Radius from Volume", () => true),
      ],
    },
  ],

  sphere: [
    {
      order: 3,
      name: "Model 3: Melting Recasting Inscribed and Immersion",
      test: (q) =>
        /\b(melted|recast|reshaped|moulded|converted\s+into|small\s+spheres?|smaller\s+spherical|wire|cone|cylinder|hemisphere|pyramid|bullets?|lead\s+shots?|inscribed|dropped\s+into|submerged|water\s+level|tank|aquarium|tub|bowl)\b/i.test(
          q
        ),
      methods: [
        m(1, "sph_melt_into_spheres", "Solid Melted and Recast into Spheres", (q) => /\b(small(?:er)?\s+spher|balls?|bullets?|lead\s+shots?|single\s+sphere|new\s+sphere|resulting\s+sphere)\b/i.test(q) && /\b(melted|recast|reshaped|moulded|converted)\b/i.test(q)),
        m(2, "sph_melt_into_wire_cyl_cone", "Sphere Melted with Wire Cylinder or Cone", (q) => /\b(wire|cone|cones|cylinder|hemisphere)\b/i.test(q) && /\b(melted|recast|reshaped|moulded|converted)\b/i.test(q)),
        m(3, "sph_inscribed_solid", "Sphere Inscribed in Cone or Pyramid", (q) => /\b(inscribed|pyramid)\b/i.test(q)),
        m(4, "sph_water_displacement", "Sphere Submerged and Volume Displaced", (q) => /\b(dropped|water|tank|tub|aquarium|immersed|submerged|bowl|outside)\b/i.test(q)),
        m(5, "sph_equal_solid_compare", "Sphere Compared with Cylinder Cone or Hemisphere", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Spherical Shells Ratios and Percentage Change",
      test: (q) => /\b(hollow|shell|thickness|inner|outer|ratio|\d+\s*:\s*\d+|%|percent|increases?|increased|decreases?|decreased|grows?|doubled|twice\s+its)\b/i.test(q),
      methods: [
        m(1, "sph_pct_change_sa", "Percentage Change in Sphere Surface Area", (q) => /\b(%|percent|increases?|increased|decreases?|decreased|grows?|doubled|twice)\b/i.test(q) && /\bsurface\s+area\b/i.test(q)),
        m(2, "sph_pct_change_vol", "Percentage Change in Sphere Volume", (q) => /\b(%|percent|increases?|increased|decreases?|decreased|grows?|doubled|twice)\b/i.test(q)),
        m(3, "sph_hollow_shell", "Hollow Spherical Shell Volume", (q) => /\b(hollow|shell|thickness|inner|outer)\b/i.test(q)),
        m(4, "sph_ratio_spheres", "Ratio of Two Spheres", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Sphere Volume and Surface Area",
      test: () => true,
      methods: [
        m(1, "sph_direct_sa", "Direct Sphere Surface Area", (q) => /\bsurface\s+area\b/i.test(q)),
        m(2, "sph_direct_volume", "Direct Sphere Volume", (q) => !/\b(find\s+(?:the\s+|its\s+)?(?:radius|diameter)|what\s+is\s+(?:the\s+|its\s+)?(?:radius|diameter))\b/i.test(q)),
        m(3, "sph_reverse_radius", "Reverse Sphere Radius from Volume", () => true),
      ],
    },
  ],

  "right regular pyramid": [
    {
      order: 3,
      name: "Model 3: Hexagonal Base and Frustum Pyramids",
      test: (q) =>
        /\b(hexagon|hexagonal|slant\s+edge|lateral\s+edge|cut\s+by\s+a\s+plane|parallel\s+to\s+its\s+base|frustum|ratio)\b/i.test(q),
      methods: [
        m(1, "pyr_hexagonal_base", "Regular Hexagonal Base Pyramid", (q) => /\b(hexagon|hexagonal)\b/i.test(q)),
        m(2, "pyr_slant_edge_frustum", "Lateral Slant Edge and Frustum Pyramid", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Triangular Pyramid and Regular Tetrahedron",
      test: (q) => /\b(triangular|equilateral\s+triangle|tetrahedron)\b/i.test(q),
      methods: [
        m(1, "pyr_tetrahedron", "Regular Tetrahedron Volume and Surface Area", (q) => /\btetrahedron\b/i.test(q)),
        m(2, "pyr_triangular_base", "Equilateral Triangular Base Pyramid", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Square Base Pyramid Surface Area and Volume",
      test: () => true,
      methods: [
        m(1, "pyr_square_lsa_slant", "Square Pyramid Slant Height and LSA", (q) => /\b(lateral\s+surface|slant\s+height)\b/i.test(q) && !/\b(total\s+surface|volume)\b/i.test(q)),
        m(2, "pyr_square_tsa", "Square Pyramid Total Surface Area", (q) => /\btotal\s+surface\b/i.test(q) && !/\bvolume\b/i.test(q)),
        m(3, "pyr_square_volume", "Square Pyramid Volume", () => true),
      ],
    },
  ],

  /* ===================== III. GEOMETRY ===================== */
  triangle: [
    {
      order: 5,
      name: "Model 5: Angle Bisector and Area Theorems",
      test: (q) =>
        /\b(bisectors?|bisects?|sine\s+rule|cosine\s+rule|heron|semi[- ]?perimeter|ratio\s+of\s+areas?|stewart|apollonius|included\s+angle|angle\s+between\s+them|two\s+of\s+its\s+sides|sides\s+measuring\s+\d+[^.]+\d+[^.]+\d+|area\s+of\s+(?:a|the)\s+triangle\s+is\s+\d+.*base)\b/i.test(
          q
        ),
      methods: [
        m(1, "tri_internal_angle_bisector", "Internal Angle Bisector Theorem", (q) => /\b(bisectors?|bisects?)\b/i.test(q) && !/\bexternal\b/i.test(q)),
        m(2, "tri_external_angle_bisector", "External Angle Bisector Theorem", (q) => /\b(bisectors?|bisects?)\b/i.test(q)),
        m(3, "tri_area_half_ab_sinc", "Area Half ab sin C and Cosine Rule", (q) => /\b(sine\s+rule|cosine\s+rule|included\s+angle|angle\s+between\s+them|two\s+of\s+its\s+sides)\b/i.test(q)),
        m(4, "tri_heron_area_ratio", "Heron Formula and Triangle Area", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Triangle Centers and Radii",
      test: (q) =>
        /\b(centroid|incenter|incentre|circumcenter|circumcentre|orthocenter|orthocentre|medians?|inradius|circumradius|inscribed\s+circle|circumcircle|circumscribed|equidistant\s+from\s+all\s+the\s+sides|centers\s+is\s+always\s+true)\b/i.test(
          q
        ),
      methods: [
        m(1, "tri_centroid_median_2_1", "Centroid and Medians 2 to 1 Ratio", (q) => /\b(centroid|medians?)\b/i.test(q) && !/\bcircumcent\w*\b/i.test(q)),
        m(2, "tri_incenter_inradius", "Incenter and Inradius Relations", (q) => /\b(incenter|incentre|inradius|inscribed\s+circle|equidistant\s+from\s+all\s+the\s+sides)\b/i.test(q)),
        m(3, "tri_circumcenter_orthocenter", "Circumcenter Circumradius and Orthocenter", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Isosceles and Right-Angled Triangles",
      test: (q) => /\b(isosceles|right[- ]?angled|right\s+triangle|hypotenuse|pythagor\w*)\b/i.test(q),
      methods: [
        m(1, "tri_isosceles_props", "Isosceles Triangle Angles and Area", (q) => /\bisosceles\b/i.test(q)),
        m(2, "tri_right_pythagoras_altitude", "Right Triangle Pythagoras and Hypotenuse Altitude", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Equilateral Triangle Properties",
      test: (q) => /\bequilateral\b/i.test(q),
      methods: [
        m(1, "tri_equilateral_find_area", "Equilateral Triangle Area Formula", (q) => /\barea\b/i.test(q)),
        m(2, "tri_equilateral_find_height_side", "Equilateral Triangle Height Side and Radius", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Triangle Angle Sum and Side Inequality",
      test: () => true,
      methods: [
        m(1, "tri_side_inequality", "Triangle Side Inequality", (q) => /\b(possible|form\s+a\s+triangle|third\s+side|obtuse|acute\s+triangle|sides?\s+of\s+a\s+triangle\s+can)\b/i.test(q)),
        m(2, "tri_lines_vertically_opposite", "Intersecting Lines and Exterior Angles", (q) => /\b(vertically\s+opposite|two\s+lines\s+intersect|intersection\s+of\s+two\s+lines|parallel|transversal|exterior\s+angle|complement|supplement)\b/i.test(q)),
        m(3, "tri_angle_ratio_find_angles", "Triangle Angles Given in Ratio", (q) => /\b(ratio|\d+\s*:\s*\d+\s*:\s*\d+)\b/i.test(q)),
        m(4, "tri_angle_sum_180", "Interior Angle Sum 180 Degrees", () => true),
      ],
    },
  ],

  "congruence and similarity": [
    {
      order: 4,
      name: "Model 4: Right-Triangle Altitude Similarity",
      test: (q) =>
        !/\bcongruent\b/i.test(q) &&
        /\b(perpendicular\s+from|altitude\s+to\s+the\s+hypotenuse|right[- ]angled|trapezium|diagonal|shadow|pole|midpoint\s+theorem)\b/i.test(
          q
        ),
      methods: [
        m(1, "sim_right_triangle_altitude", "Right Triangle Altitude Similarity", (q) => /\b(perpendicular\s+from|altitude|right[- ]angled)\b/i.test(q)),
        m(2, "sim_trapezium_shadow_midpoint", "Trapezium Diagonals and Midpoint Theorem", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Similar Triangles Ratios",
      test: (q) =>
        /\b(area|perimeter|similar|ratio\s+of.*areas?|correspond\w*)\b/i.test(q) ||
        /[∼~]/.test(q) ||
        /AD\s*(?:×|\*)\s*AC\s*=\s*AB\s*(?:×|\*)\s*AE/i.test(q),
      methods: [
        m(1, "sim_sas_product_ratio", "SAS Similarity Cross-Product (AD·AC = AB·AE)", (q) => /AD\s*(?:×|\*)\s*AC\s*=\s*AB\s*(?:×|\*)\s*AE/i.test(q)),
        m(2, "sim_corresponding_sides_perim", "Similar Triangles Corresponding Sides and Perimeter", (q) => !/\bareas?\b/i.test(q)),
        m(3, "sim_area_ratio_find_side", "Given Area Ratio to Find Side or Perimeter", (q) => /\b(find\s+(?:the\s+)?(?:length|side|corresponding\s+side|altitude|median|perimeter)|ratio\s+of\s+(?:their\s+)?(?:sides?|perimeters?|altitudes?|medians?))\b/i.test(q)),
        m(4, "sim_area_ratio_find_area", "Given Side Ratio to Find Area Ratio", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Basic Proportionality Thales Theorem",
      test: (q) => /\b(parallel|∥|de\s*\/\/\s*bc|basic\s+proportionality|thales)\b/i.test(q),
      methods: [
        m(1, "sim_bpt_segment_ratio", "BPT Parallel Line Segment Proportionality", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Triangle Congruence Criteria",
      test: () => true,
      methods: [
        m(1, "cong_criteria_identify", "Identifying Congruence Criterion", (q) => /\b(condition|criterion|criteria|congruent\s+by|which\s+of\s+the\s+following)\b/i.test(q)),
        m(2, "cong_rhs_right_triangle", "Congruent Right-Angled Triangles RHS", (q) => /\bright[- ]angled\b/i.test(q)),
        m(3, "cong_cpct_sides_angles", "CPCT Corresponding Sides and Angles", () => true),
      ],
    },
  ],

  quadrilaterals: [
    {
      order: 3,
      name: "Model 3: Cyclic Quadrilaterals and Trapeziums",
      test: (q) => /\b(cyclic|inscribed\s+in\s+a\s+circle|trapezium|trapezoid)\b/i.test(q),
      methods: [
        m(1, "quad_cyclic_opp_angles", "Cyclic Quadrilateral Opposite Angles Sum 180", (q) => /\b(cyclic|inscribed\s+in\s+a\s+circle)\b/i.test(q)),
        m(2, "quad_trapezium_geometry", "Trapezium Angles and Midsegment", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Rhombus and Diagonal Properties",
      test: (q) => /\b(rhombus|diagonal|bisect\s+at\s+right|kite)\b/i.test(q),
      methods: [
        m(1, "quad_rhombus_diagonals", "Rhombus Diagonals Side and Area", (q) => /\brhombus\b/i.test(q)),
        m(2, "quad_general_diagonals", "Quadrilateral and Parallelogram Diagonals", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Angle Sum and Parallelogram Properties",
      test: () => true,
      methods: [
        m(1, "quad_angle_sum_360", "Quadrilateral Angle Sum 360 Degrees", (q) => !/\bparallelogram\b/i.test(q)),
        m(2, "quad_parallelogram_props", "Parallelogram Angles and Sides", () => true),
      ],
    },
  ],

  "regular polygons": [
    {
      order: 4,
      name: "Model 4: Regular Hexagon and Polygon Area",
      test: (q) =>
        /\b(hexagon(?:al)?|octagon(?:al)?|pentagon(?:al)?)\b/i.test(q) &&
        /\b(area|side|fencing|tiles?|equilateral|hollow|floor|material)\b/i.test(q),
      methods: [
        m(1, "poly_hexagon_find_side", "Given Regular Hexagon Area to Find Side", (q) => /\bhexagon/i.test(q) && /\b(find\s+(?:the\s+|its\s+)?(?:side|length\s+of\s+each\s+side|perimeter)|side\s+length\s+is)\b/i.test(q)),
        m(2, "poly_hexagon_find_area", "Given Regular Hexagon Side or Radius to Find Area", (q) => /\bhexagon/i.test(q) && !/\b(tiles?|fencing|hollow)\b/i.test(q)),
        m(3, "poly_hexagon_tiling_fencing", "Regular Hexagon Hollow Tiling and Fencing", (q) => /\bhexagon/i.test(q)),
        m(4, "poly_octagon_polygon_area", "Regular Octagon and General Polygon Area", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Polygon Diagonals Formula",
      test: (q) => /\bdiagonals?\b/i.test(q),
      methods: [
        m(1, "poly_diagonals_formula", "Number of Diagonals Formula", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Finding Number of Sides and Angle Ratios",
      test: (q) =>
        /\b(how\s+many\s+sides|number\s+of\s+sides|ratio|exceeds|more\s+than|times\s+the\s+exterior)\b/i.test(q),
      methods: [
        m(1, "poly_find_n_from_exterior", "Find Sides n from Exterior Angle", (q) => !/\b(ratio|exceeds|more\s+than|times)\b/i.test(q) && /\bexterior\b/i.test(q)),
        m(2, "poly_find_n_from_interior", "Find Sides n from Interior Angle", (q) => !/\b(ratio|exceeds|more\s+than|times)\b/i.test(q)),
        m(3, "poly_int_ext_ratio_find_n", "Interior to Exterior Angle Ratio", (q) => /\bratio\b/i.test(q)),
        m(4, "poly_int_ext_diff_find_n", "Interior Minus Exterior Angle Difference", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Interior and Exterior Angle Basics",
      test: () => true,
      methods: [
        m(1, "poly_exterior_angle_360", "Each Exterior Angle of Regular Polygon", (q) => /\bexterior\b/i.test(q)),
        m(2, "poly_sum_interior_angles", "Sum of Interior Angles Formula", (q) => /\b(sum\s+of|total\s+measure|all\s+interior\s+angles)\b/i.test(q)),
        m(3, "poly_transversal_parallel", "Parallel Lines and Transversal Angles", (q) => /\b(transversal|parallel\s+lines?|alternate\s+interior)\b/i.test(q)),
        m(4, "poly_each_interior_angle", "Each Interior Angle of Regular Polygon", () => true),
      ],
    },
  ],

  "circle and chords": [
    {
      order: 5,
      name: "Model 5: Common Chord of Two Intersecting Circles",
      test: (q) => /\b(two\s+(?:identical|equal|congruent|intersecting)?\s*circles|common\s+chord)\b/i.test(q),
      methods: [
        m(1, "chord_two_equal_circles_centers", "Two Equal Circles Passing Through Centers", (q) => /\b(identical|equal|congruent|center\s+of\s+(?:each|one)|centre\s+of\s+(?:each|one))\b/i.test(q)),
        m(2, "chord_two_circles_common_chord", "Common Chord of Two Unequal Circles", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Intersecting Chords Power Theorem",
      test: (q) => /\b(intersect|cyclic|produced\s+to\s+meet|externally|internally|secant|ptolemy|trapezium)\b/i.test(q),
      methods: [
        m(1, "chord_intersect_internal", "Internal Intersecting Chords Theorem", (q) => /\bintersect/i.test(q) && !/\b(externally|produced\s+to\s+meet|trapezium)\b/i.test(q)),
        m(2, "chord_intersect_external_secant", "External Chords and Secant Theorem", (q) => /\b(externally|produced\s+to\s+meet|secant)\b/i.test(q)),
        m(3, "chord_cyclic_trapezium", "Cyclic Trapezium in Circle", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Central and Inscribed Angles",
      test: (q) =>
        /\b(subtend\w*|central\s+angle|major\s+arc|minor\s+arc|semicircle|angle\s+in|diameter.*chord.*triangle|angle\s+formed\s+by\s+the\s+chord|degree)\b/i.test(
          q
        ) || /[∠°]/.test(q),
      methods: [
        m(1, "chord_angle_semicircle_90", "Angle in Semicircle Equals 90 Degrees", (q) => /\b(semicircle|diameter)\b/i.test(q) && !/\bparallel\b/i.test(q)),
        m(2, "chord_central_length_from_angle", "Chord Length from Central Angle and Radius", (q) => /\b(length\s+of\s+(?:the\s+)?chord|chord\s+length)\b/i.test(q) && /(?:at\s+the\s+cent(?:er|re)|central\s+angle)/i.test(q) && /\b(?:60|90|120)°(?!\d)/.test(q)),
        m(3, "chord_inscribed_to_diameter_circ", "Given Inscribed Angle and Chord to Diameter or Circumference", (q) => /\b(?:length\s+of\s+[A-Z]{2}\s+is|chord.*length)\b/i.test(q) && /\b(?:find|what\s+is)\b[^?]*\b(?:diameter|circumference|radius)\b/i.test(q)),
        m(4, "chord_inscribed_to_distance", "Given Inscribed Angle and Chord to Center Distance", (q) => /\bdistance\b/i.test(q)),
        m(5, "chord_find_inscribed_angle", "Given Central Angle to Find Inscribed Angle", (q) => /\b(at\s+the\s+center|at\s+the\s+centre|central\s+angle)\b/i.test(q) && /\b(circumference|major\s+arc|minor\s+arc|remaining\s+part|point\s+on\s+the\s+circle|find\s+∠|what\s+is\s+the\s+angle\s+subtended\s+by.*on\s+the|what\s+angle\s+does)\b/i.test(q) && !/\bminor\s+arc\b/i.test(q)),
        m(6, "chord_major_minor_arc_angle", "Major and Minor Arc Inscribed Angles", (q) => /\b(major\s+arc|minor\s+arc)\b/i.test(q)),
        m(7, "chord_equal_chords_angles", "Equal Chords Isosceles Triangle Angle", (q) => /\btwo\s+chords\b/i.test(q) && /∠/.test(q)),
        m(8, "chord_find_central_angle", "Given Inscribed Angle to Find Central Angle", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Parallel Chords Distance Relations",
      test: (q) => /\b(parallel\s+chords?|parallel.*diameter|diameter.*parallel|same\s+side|opposite\s+sides?)\b/i.test(q),
      methods: [
        m(1, "chord_parallel_same_side", "Two Parallel Chords on Same Side", (q) => /\bsame\s+side\b/i.test(q)),
        m(2, "chord_parallel_opp_sides", "Two Parallel Chords on Opposite Sides", (q) => /\bopposite\s+sides?\b/i.test(q)),
        m(3, "chord_parallel_equal_diameter", "Equal Parallel Chords Connected by Diameter", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Perpendicular from Center to Chord",
      test: () => true,
      methods: [
        m(1, "chord_concept_equal_bisect", "Chord Bisection and Maximum Chord Property", (q) => /\b(bisects?|maximum\s+length|equal\s+in\s+length|longest\s+chord)\b/i.test(q) && !/\b(distance|radius\s+15\s*cm)\b/i.test(q)),
        m(2, "chord_find_length", "Given Radius and Distance to Find Chord Length", (q) => /\b(find\s+(?:the\s+)?length\s+of\s+(?:the\s+)?chord|what\s+is\s+the\s+length\s+of\s+(?:the\s+)?chord|length\s+of\s+(?:the\s+)?chord\s+is)\b/i.test(q) && !/\banother\s+chord\b/i.test(q)),
        m(3, "chord_find_distance", "Given Radius or Circumference and Chord to Find Distance", (q) => /\b(find\s+(?:the\s+)?distance|what\s+is\s+the\s+distance|how\s+far|perpendicular\s+distance|distance\s+of\s+the\s+chord|bisected\s+at)\b/i.test(q)),
        m(4, "chord_two_chords_same_circle", "Two Chords Equal Radius Transfer", (q) => /\banother\s+chord\b/i.test(q)),
        m(5, "chord_find_radius", "Given Chord Length and Distance to Find Radius", () => true),
      ],
    },
  ],

  tangents: [
    {
      order: 6,
      name: "Model 6: Alternate Segment and Circumscribed Figures",
      test: (q) =>
        /\b(alternate\s+segment|angle\s+between\s+(?:a\s+|the\s+)?tangent\s+and\s+(?:a\s+|the\s+)?chord|makes\s+an\s+angle\s+of.*with\s+the\s+tangent|inscribed\s+quadrilateral|circumscribed|touches\s+the\s+sides|ab\s*\+\s*cd)\b/i.test(
          q
        ),
      methods: [
        m(1, "tan_alternate_segment", "Alternate Segment Theorem Chord-Tangent Angle", (q) => /\b(alternate\s+segment|tangent.*chord|chord.*tangent)\b/i.test(q)),
        m(2, "tan_circumscribed_polygon", "Circumscribed Polygon Tangent Sum", () => true),
      ],
    },
    {
      order: 5,
      name: "Model 5: Secant and Tangent Power Theorem",
      test: (q) => /\bsecant\b/i.test(q),
      methods: [
        m(1, "tan_secant_pt2", "Secant-Tangent Power Theorem", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Direct and Transverse Common Tangents",
      test: (q) =>
        (/\b(direct\s+common|transverse|internal\s+tangent|external\s+tangent|conveyor\s+belt|three\s+circles.*mutually\s+tangent)\b/i.test(q) ||
          (/\b(two\s+circles|touch\s+externally|centres?.*apart|centers?.*apart)\b/i.test(q) && !/\b(how\s+many|number\s+of|exactly|called\s+a|acts\s+as\s+a|coplanar)\b/i.test(q))) &&
        !/\b(how\s+many|number\s+of\s+common|maximum\s+number|concentric)\b/i.test(q),
      methods: [
        m(1, "tan_direct_common_length", "Direct External Common Tangent Length", (q) => /\b(direct\s+common|external\s+tangent|touch\s+externally|conveyor\s+belt)\b/i.test(q) && !/\b(transverse|internal\s+tangent)\b/i.test(q)),
        m(2, "tan_transverse_common_length", "Transverse Internal Common Tangent Length", (q) => /\b(transverse|internal\s+tangent|completely\s+separate)\b/i.test(q)),
        m(3, "tan_mutually_tangent_circles", "Mutually Tangent Circles Center Distance", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Number of Common Tangents Between Circles",
      test: (q) =>
        /\b(common\s+tangents?|concentric\s+coplanar|touch\s+each\s+other\s+internally|touch\s+each\s+other\s+externally|three.*circles.*tangent|acts\s+as\s+a\s+common|called\s+a)\b/i.test(
          q
        ),
      methods: [
        m(1, "tan_count_common_tangents", "Counting Common Tangents by Circle Position", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Equal Tangents from External Point",
      test: (q) =>
        /\b(two\s+tangents|pair\s+of\s+tangents|pa\s+and\s+pb|tangents\s+at|tangents\s+drawn\s+at|inclined\s+at|∠apb|∠aob|between\s+the\s+tangents|third\s+tangent|minor\s+arc)\b/i.test(
          q
        ),
      methods: [
        m(1, "tan_minor_arc_chord_tangents", "Tangents at Endpoints of Minor-Arc Chord", (q) => /\bminor\s+arc\b/i.test(q)),
        m(2, "tan_pair_angle_supp", "Supplementary Angle Between Pair of Tangents", (q) => /\b(angle|∠|inclined|°|degree)\b/i.test(q)),
        m(3, "tan_pair_equal_length", "Equal Tangent Segments and Perimeter", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Radius Perpendicular to Single Tangent",
      test: () => true,
      methods: [
        m(1, "tan_perpendicular_concept", "Perpendicular Angle Between Radius and Tangent", (q) => /\bwhat\s+is\s+the\s+angle\b/i.test(q)),
        m(2, "tan_concentric_chord_pythagoras", "Concentric Circles Outer Chord Tangent to Inner", (q) => /\bconcentric\b/i.test(q) || /\bchord.*parallel\s+to\s+(?:the\s+)?tangent\b/i.test(q)),
        m(3, "tan_trig_central_angle", "Single Tangent Length via Central Angle", (q) => /\b(?:30|45|60)°(?!\d)/.test(q)),
        m(4, "tan_single_pythagoras", "Single Tangent Length via Right Triangle", () => true),
      ],
    },
  ],

  /* ===================== IV. TRIGONOMETRY ===================== */
  "trigonometric ratios": [
    {
      order: 4,
      name: "Model 4: Quadrant Signs and Trig Extrema",
      test: (q) => /\b(quadrant|maximum|minimum|max\s+value|min\s+value|range|obtuse|reflex|negative|domain)\b/i.test(q),
      methods: [
        m(1, "trig_quadrant_signs", "ASTC Quadrant Signs and Allied Angles", (q) => /\b(quadrant|obtuse|reflex|negative)\b/i.test(q)),
        m(2, "trig_maxima_minima", "Maxima and Minima of Trig Expressions", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Right-Triangle Ratio Conversion",
      test: (q) =>
        (/(?:if|given)\s+(?:\d+\s*|sqrt\(\d+\)\s*|\(+)?(?:\d+\s*)?(?:sin|cos|tan|cot|sec|cosec|csc)\b/i.test(q) ||
          /(?:if|given)\s+(?:\d+\s*|sqrt\(\d+\)\s*)?(?:sin|cos|tan|cot|sec|cosec|csc)[A-Za-zθ]/i.test(q) ||
          /\b(right[- ]angled|right\s+triangle|triangle\s+abc|triangle\s+xyz)\b/i.test(q) ||
          /\bA\s*\+\s*B\s*=\s*90/i.test(q)) &&
        !/\b(2\s*sin\s*θ\s*-\s*1\s*=\s*0|cos\^?2θ\s*=\s*\(?1\)?\/\(?\s*2|how\s+many\s+distinct\s+values)\b/i.test(q) &&
        !(/(?:cos\s*A\s*=\s*\(1\)\/\(2\)|sin\s*B\s*=\s*\(1\)\/\(2\))/i.test(q)) &&
        !(/(?:sin|cos|tan|cot|sec|cosec)[^=,?]*=\s*(?:sin|cos|tan|cot|sec|cosec)/i.test(q) && /\b(value\s+of\s+(?:θ|theta|x|A|B)|find\s+(?:θ|theta|x|A|B))\b/i.test(q)),
      methods: [
        m(1, "trig_complementary_ratio_pair", "Complementary Ratio Pair in Right Triangle", (q) => /\bA\s*\+\s*B\s*=\s*90|90°?\s*-/i.test(q)),
        m(2, "trig_given_tan_homog", "Given tan to Homogeneous Trig Expression", (q) => /(?:^|[,;\s])(?:if|given)\b[^,?]*\btan(?:\s|[A-Za-zθ])/i.test(q) && !/\b(?:tan\s*A\s*=\s*2\s*tan\s*B|\bm\b|find\s+sec|secθ)\b/i.test(q)),
        m(3, "trig_given_cot_homog", "Given cot to Homogeneous Trig Expression", (q) => /(?:^|[,;\s])(?:if|given)\b[^,?]*\bcot(?:\s|[A-Za-zθ])/i.test(q) && !/\bx\/y|\(x\)\/\(y\)/i.test(q)),
        m(4, "trig_given_ratio_cosec_minus_cot", "Given Ratio to Find k(cosec θ − cot θ)", (q) => /cosec\s*θ\s*-\s*cot\s*θ/i.test(q)),
        m(5, "trig_homog_ratio_eq_k", "Given Homogeneous Sine Cosine Fraction Equation", (q) => /\(\(\d+\s*sin[^)]*\)\)\/\(\(\d+\s*sin[^)]*\)\)\s*=|\(\d+sin.*cos.*\)\s*\/\s*\(\d+sin.*cos.*\)\s*=/.test(q)),
        m(6, "trig_pythagorean_linear_coeff", "Linear Pythagorean Triplet Equation", (q) => /\d+\s*sin.*\+\s*\d+\s*cos\s*=\s*\d+/i.test(q)),
        m(7, "trig_given_ratio_algebraic_param", "Symbolic Ratio in Terms of Variable", (q) => /\b(?:in\s+terms\s+of|\bm\b)\b|\(x\)\/\(y\)/i.test(q)),
        m(8, "trig_two_acute_angles_sum", "Two Given Acute Ratios to Compound Angle", (q) => /\b(A\s+and\s+B|sin\s*A.*cos\s*B|cos\s*A.*sin\s*B)\b/i.test(q) && !/\btan\s*A\s*=\s*2\s*tan\s*B/i.test(q)),
        m(9, "trig_given_ratio_compound_expr", "Given Single Ratio to Compound Trig Expression", (q) => (q.match(/\b(?:sin|cos|tan|cot|sec|cosec|csc)\b/gi) || []).length >= 3),
        m(10, "trig_given_ratio_numeric_triplet", "Pythagorean Triplet Single Ratio Conversion", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Solving Standard and Co-Function Angle Equations",
      test: (q) =>
        /\b(how\s+many\s+(?:distinct\s+)?(?:solutions|values)|what\s+is\s+the\s+value\s+of\s+(?:the\s+)?(?:acute\s+angle|θ|theta|x)|cos\s*A\s*=\s*\(?1\)?\/\(?\s*2|sin\s*B\s*=\s*\(?1\)?\/\(?\s*2|2\s*sin\s*θ\s*-\s*1\s*=\s*0|cos\^?2θ\s*=\s*\(?1\)?\/\(?\s*2|∠X\s*=\s*2∠Z)\b/i.test(q) ||
        /(?:sin|cos|tan|cot|sec|cosec)[^=,?]*=\s*(?:sin|cos|tan|cot|sec|cosec)/i.test(q),
      methods: [
        m(1, "trig_cofunction_angle_eq", "Solving Co-Function Angle Equation (sin A = cos B)", (q) => /(?:sin|cos|tan|cot|sec|cosec)[^=,?]*=\s*(?:sin|cos|tan|cot|sec|cosec)/i.test(q)),
        m(2, "trig_std_angle_solve_eq", "Solving for Acute Angle from Standard Value", (q) => !/\b(how\s+many|distinct\s+values)\b/i.test(q)),
        m(3, "trig_std_angle_distinct_count", "Counting Distinct Solutions on Interval", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Standard Angle Evaluation",
      test: () => true,
      methods: [
        m(1, "trig_std_angle_direct", "Direct Standard Angle Substitution", () => true),
      ],
    },
  ],

  "complementary angles": [
    {
      order: 4,
      name: "Model 4: Solving Complementary Angle Equations",
      test: (q) =>
        /\b(find\s+(?:the\s+value\s+of\s+)?(?:x|θ|theta|a|b|α)|solve\s+for|acute\s+angle)\b/i.test(q) &&
        !/\b(tan\s*\d+.*tan\s*\d+|sin\^?2|cos\^?2|right\s+triangle)\b/i.test(q),
      methods: [
        m(1, "comp_solve_single_eq", "Single Equation co-function A + B = 90", (q) => !/\band\b.*=/.test(q)),
        m(2, "comp_solve_system_eq", "System of Complementary Angle Equations", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Complementary Sum of Squares",
      test: (q) => /(?:sin\^?2|sin²|cos\^?2|cos²)/i.test(q) && !/90°?\s*-/.test(q),
      methods: [
        m(1, "comp_sum_squares_pair", "Two-Term Sum of Squares Equals 1", (q) => !/\.\.\./.test(q) && (q.match(/\+/g) || []).length <= 1),
        m(2, "comp_sum_squares_series", "Series Sum of Squares Pairing", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Complementary Tangent Product Chains",
      test: (q) =>
        /\b(tan\s*\d+.*tan\s*\d+|cot\s*\d+.*cot\s*\d+|tan\s*A\s*·?\s*tan\s*B|tan\(90°?\s*-\s*2θ\))\b/i.test(q) &&
        !/add\s+up\s+to/i.test(q),
      methods: [
        m(1, "comp_product_chain", "Product Chain Cancellation tan A tan B = 1", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Basic Complementary Pair Cancellation",
      test: () => true,
      methods: [
        m(1, "comp_90_minus_theta_symbolic", "Symbolic 90 Minus Theta Identity", (q) => /90°?\s*-/.test(q)),
        m(2, "comp_angle_word_sum_90", "Complementary Angles Sum 90 Word Problem", (q) => /\b(add\s+up\s+to\s+90|less\s+than\s+the\s+other)\b/i.test(q)),
        m(3, "comp_right_triangle_pair", "Right Triangle Acute Angles A + C = 90", (q) => /\bright[- ]angled|right\s+triangle\b/i.test(q)),
        m(4, "comp_numeric_ratio_cancel", "Numeric Complementary Ratio Cancellation", () => true),
      ],
    },
  ],

  "standard identities": [
    {
      order: 6,
      name: "Model 6: Compound and Multiple Angle Identities",
      test: (q) =>
        /\b(sin\s*2|cos\s*2|tan\s*2|sin\s*3|cos\s*3|a\s*\+\s*b|a\s*-\s*b|2θ|3θ|2a|3a|half\s+angle|twice\s+the\s+angle|α\s*\+\s*β|tan\s*α)\b/i.test(q),
      methods: [
        m(1, "trigid_double_triple_angle", "Double and Triple Angle Identities", (q) => /\b(2θ|3θ|2a|3a|sin\s*2|cos\s*2|tan\s*2|sin\s*3|cos\s*3|twice\s+the\s+angle)\b/i.test(q)),
        m(2, "trigid_compound_ab", "Compound Angle A plus B Identities", () => true),
      ],
    },
    {
      order: 5,
      name: "Model 5: Higher-Power Trigonometric Identities",
      test: (q) =>
        /(\^4|\^6|⁴|⁶)/.test(q) &&
        !/(?:tan.*cot|cot.*tan|sin\s*[aθA]\s*[+-]\s*cos\s*[aθA])/i.test(q),
      methods: [
        m(1, "trigid_higher_powers_4", "Fourth-Power Identity Degree 4", (q) => /(\^4|⁴)/.test(q) && !/(\^6|⁶)/.test(q)),
        m(2, "trigid_higher_powers_6", "Sixth-Power Identity Degree 6", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Linear Sum-Product and Tangent-Cotangent Identities",
      test: (q) =>
        /(?:(?:\d+|[abA])\s*sin\s*[aθA].*(?:\d+|[abA])\s*cos\s*[aθA]|sin\s*[aθA]\s*[+-]\s*cos\s*[aθA]\s*=|tan\s*[aθA]\s*[+-]\s*cot\s*[aθA]\s*=)/i.test(
          q
        ),
      methods: [
        m(1, "trigid_tan_plus_cot_sq", "Given tan plus cot to Degree 2 Powers", (q) => /(?:tan\s*[aθA]\s*[+-]\s*cot\s*[aθA])/i.test(q) && !/(\^3|³|\^4|⁴)/.test(q)),
        m(2, "trigid_tan_plus_cot_pow4", "Given tan plus cot to Degree 4 Powers", (q) => /(?:tan\s*[aθA]\s*[+-]\s*cot\s*[aθA])/i.test(q)),
        m(3, "trigid_sin_cos_sum_diff_to_tan_cot", "Given sin plus cos to Find tan plus cot", (q) => /sin\s*[aθA]\s*[+-]\s*cos\s*[aθA]/i.test(q) && /\b(tan|cot)\b/i.test(q)),
        m(4, "trigid_sin_cos_sum_diff_k", "Given sin plus cos to Find Product or Fourth Power", (q) => /sin\s*[aθA]\s*[+-]\s*cos\s*[aθA]/i.test(q)),
        m(5, "trigid_linear_asin_bcos", "Linear Combination a sin + b cos = c", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Secant-Tangent and Cosecant-Cotangent Conjugates",
      test: (q) =>
        /(?:sec\s*[aθA]\s*[+-]\s*tan\s*[aθA]|tan\s*[aθA]\s*[+-]\s*sec\s*[aθA]|cosec\s*[aθA]\s*[+-]\s*cot\s*[aθA]|cot\s*[aθA]\s*[+-]\s*cosec\s*[aθA]|csc\s*[aθA]\s*[+-]\s*cot\s*[aθA]|cot\s*[aθA]\s*[+-]\s*csc\s*[aθA])/i.test(q),
      methods: [
        m(1, "trigid_sec_tan_conjugate", "sec plus or minus tan Conjugate Identity", (q) => /\bsec/i.test(q) && /\btan/i.test(q)),
        m(2, "trigid_cosec_cot_conjugate", "cosec plus or minus cot Conjugate Identity", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Fractional Trigonometric Identity Simplification",
      test: (q) =>
        (/\//.test(q) && /\b(?:1\s*[+-]\s*sin|1\s*[+-]\s*cos|tan\s*θ\s*\+\s*sin\s*θ|tan\s*A\s*\+\s*cot\s*A|sin\s*θ\s*\+\s*cos\s*θ|cos\s*\(θ_1)/i.test(q)) ||
        /sqrt\(\(1\s*[+-]\s*(?:sin|cos)/i.test(q),
      methods: [
        m(1, "trigid_sqrt_one_pm_sin_cos", "Square Root of 1 Plus Minus sin or cos", (q) => /sqrt\(/i.test(q)),
        m(2, "trigid_rational_conjugate_sum", "Sum of Conjugate Trig Fractions", (q) => /\(\s*(?:sin|cos).*\)\s*\/\s*\(\s*1\s*[+-]/.test(q) || /cos.*\/\(1\s*-\s*sin/i.test(q)),
        m(3, "trigid_rational_simplify", "General Fractional Trig Simplification", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Core Pythagorean Identities",
      test: () => true,
      methods: [
        m(1, "trigid_pythagorean_boundary", "Boundary Value sin²θ + cos²θ = 1", (q) => /\bcos\s*θ\s*=\s*[01]\b/i.test(q)),
        m(2, "trigid_tan_sec_basic_eval", "Basic sec²θ − tan²θ and cosec²θ − cot²θ Relations", (q) => /\b(sec|cosec|csc)\b/i.test(q) && /\b(tan|cot)\b/i.test(q)),
        m(3, "trigid_sec_cosec_sum_prod", "Identity sec²θ + cosec²θ = sec²θ·cosec²θ", (q) => /\bsec\^?2.*cosec\^?2|\bsec².*cosec²/i.test(q)),
        m(4, "trigid_given_ratio_square_eval", "Given Single Ratio to Find Pythagorean Identity Value", (q) => /\b(?:if|notes)\b.*(?:sin|cos|sec|tan|cot)\s*[aθAx]\s*=\s*(?:\([^)]+\)\/\([^)]+\)|\d+\/\d+)/i.test(q)),
        m(5, "trigid_reciprocal_unity_power", "Reciprocal Sum Equals 2 Identity", (q) => /\+\s*cosec.*=\s*2|sin\^n/i.test(q)),
        m(6, "trigid_concept_identity_verify", "Conceptual Identity True-False Verification", (q) => /\bwhich\s+of\s+the\s+following\b/i.test(q)),
        m(7, "trigid_pythagorean_factoring", "Factoring Pythagorean Identity", () => true),
      ],
    },
  ],

  "degree and radian measure": [
    {
      order: 6,
      name: "Model 6: Circular Sector and Segment Area",
      test: (q) => /\b(sectors?|segments?)\b/i.test(q) && /\barea\b/i.test(q),
      methods: [
        m(1, "rad_sector_area_direct", "Direct Sector Area Formula", (q) => /\bsectors?\b/i.test(q) && !/\b(segments?|another\s+sector|two\s+sectors|ratio)\b/i.test(q)),
        m(2, "rad_two_sectors_ratio", "Ratio of Two Circular Sectors", (q) => /\b(another\s+sector|two\s+sectors|ratio)\b/i.test(q)),
        m(3, "rad_circular_segment_area", "Circular Segment Area", () => true),
      ],
    },
    {
      order: 5,
      name: "Model 5: Arc Length and Sector Perimeter",
      test: (q) =>
        /\b(arcs?|sectors?|chords?|radi(?:us|i)|circles?|pendulum)\b/i.test(q) &&
        !/\b(percentage\s+of\s+(?:a|the)\s+full\s+circle|revolutions?|wheels?)\b/i.test(q),
      methods: [
        m(1, "rad_arc_length_single", "Single Circle Arc Length and Perimeter", (q) => !/\b(two\s+circles|ratio)\b/i.test(q)),
        m(2, "rad_arc_length_two_circles", "Comparing Arcs on Two Circles", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Radian Angles in Triangles and Polygons",
      test: (q) => /\b(pentagon|hexagon|polygon|triangle|interior|exterior|complement(?:ary)?|supplement(?:ary)?|percentage\s+of\s+(?:a|the)\s+full\s+circle)\b/i.test(q),
      methods: [
        m(1, "rad_pct_full_circle", "Radian Angle as Percentage of Full Circle", (q) => /\bpercentage\s+of\s+(?:a|the)\s+full\s+circle\b/i.test(q)),
        m(2, "rad_comp_supp_angles", "Complementary Angles in Radians", (q) => /\b(complement(?:ary)?|supplement(?:ary)?)\b/i.test(q)),
        m(3, "rad_polygon_angles", "Triangle and Polygon Angles in Radians", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Angular Revolutions and Clock Hand Angles",
      test: (q) => /\b(revolutions?|wheels?|fan|machine|clock|hand|degrees?\s+minutes?)\b/i.test(q),
      methods: [
        m(1, "rad_wheel_revolutions", "Wheel and Machine Revolutions", (q) => /\b(revolutions?|wheels?|fan|machine)\b/i.test(q)),
        m(2, "rad_clock_dms", "Clock Hand Angles in Radians", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Radian to Degree Conversion",
      test: (q) =>
        /\b(radians?\s+to\s+degrees?|radian\s+measure.*in\s+degrees?|in\s+degrees?|to\s+degrees?|quadrant|rotates\s+through\s+an\s+angle)\b/i.test(q) &&
        !/\b(degrees?\s+to\s+radians?|to\s+radians?|in\s+radians?)\b/i.test(q),
      methods: [
        m(1, "rad_to_deg_direct", "Direct Radian to Degree Conversion", (q) => !/\bquadrant\b/i.test(q)),
        m(2, "rad_quadrant_locate", "Locate Quadrant of Radian Angle", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Degree to Radian Conversion",
      test: () => true,
      methods: [
        m(1, "deg_to_rad_direct", "Direct Degree to Radian Conversion", () => true),
      ],
    },
  ],

  "heights and distances": [
    {
      order: 4,
      name: "Model 4: Double Angles and Moving Observer",
      test: (q) =>
        /\b(two\s+(?:points|ships|cars|towers|buildings|poles|pillars)|points?\s+[A-Z]\s+and\s+[A-Z]|same\s+side|opposite\s+sides?|either\s+side|angles\s+of\s+(?:elevation|depression)|flagstaff|flagpole|statue|after\s+(?:walking|moving)|walks?\s+\d+|moves?\s+\d+|changes?\s+from|from\s+\d+°?\s+to\s+\d+°?|surmounted)\b/i.test(
          q
        ),
      methods: [
        m(1, "hd_same_side_walking", "Observer Moves Toward or Away", (q) => /\b(after\s+(?:walking|moving)|walks?\s+\d+|moves?\s+\d+|changes?\s+from|from\s+\d+°?\s+to\s+\d+°?)\b/i.test(q)),
        m(2, "hd_two_points_same_side", "Two Points on Same Side of Tower", (q) => /\bsame\s+side\b/i.test(q)),
        m(3, "hd_opposite_sides", "Two Objects on Opposite Sides", (q) => /\b(opposite\s+sides?|either\s+side|two\s+ships|two\s+cars|two\s+points|two\s+sides|points?\s+[A-Z]\s+and\s+[A-Z]|angles\s+of\s+(?:elevation|depression))\b/i.test(q)),
        m(4, "hd_flagstaff_two_towers", "Flagstaff on Tower and Two Towers", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Angle of Depression",
      test: (q) =>
        /\b(depression|looking\s+down|downward)\b/i.test(q) ||
        (/\b(airplane|aeroplane|helicopter|balloon)\b/i.test(q) && !/\belevation\b/i.test(q)),
      methods: [
        m(1, "hd_single_depression", "Angle of Depression Cliff or Tower", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Ladder Against Wall and Eye-Height Offset",
      test: (q) => /\b(ladder|broken\s+tree|tall\s+(?:observer|man|boy|person|girl)|\d+(?:\.\d+)?\s*m\s+tall|chimney)\b/i.test(q),
      methods: [
        m(1, "hd_ladder_wall", "Ladder Leaning Against Wall", (q) => /\bladder\b/i.test(q)),
        m(2, "hd_broken_tree", "Broken Tree Touching Ground", (q) => /\bbroken\s+tree\b/i.test(q)),
        m(3, "hd_observer_eye_height", "Observer Height Adjusted Elevation", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Single Angle of Elevation",
      test: () => true,
      methods: [
        m(1, "hd_shadow_angle", "Shadow Length and Sun Altitude", (q) => /\bshadow\b/i.test(q)),
        m(2, "hd_kite_string", "Kite String Inclination", (q) => /\b(kite|string)\b/i.test(q)),
        m(3, "hd_single_tower_elevation", "Single Right Triangle Elevation", () => true),
      ],
    },
  ],

  /* ===================== V. NUMBER SYSTEM ===================== */
  "computation of whole numbers and rationals": [
    {
      order: 4,
      name: "Model 4: Two-Digit Reversal and Number Word Problems",
      test: (q) => /\b(two[- ]digit|reversed|interchanged|swapped|consecutive|square\s+of\s+a\s+positive\s+number|exceeds)\b/i.test(q),
      methods: [
        m(1, "ns_digit_reversal_word", "Two-Digit Reversal Word Problems", (q) => /\b(two[- ]digit|reversed|interchanged|swapped)\b/i.test(q)),
        m(2, "ns_quadratic_number_word", "Quadratic Number Exceeds Word Problems", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Number Set Classification and Binary Operations",
      test: (q) =>
        /\b(rational|irrational|whole\s+number|natural\s+numbers|negative\s+numbers|which\s+set|pythagorean\s+triplet|added\s+to\s+2026)\b/i.test(q) ||
        /\b(?:from|between)\s+\d+\s+(?:to|and)\s+\d+.*divisible\s+by\s+both\b/i.test(q) ||
        /\*/.test(q),
      methods: [
        m(1, "ns_count_multiples_in_range", "Count Multiples Divisible by Both in Range", (q) => /\bdivisible\s+by\s+both\b/i.test(q)),
        m(2, "ns_number_set_classify", "Whole Natural Integer and Rational Classification", (q) => /\b(rational|irrational|negative\s+numbers|which\s+set|whole\s+numbers|integers)\b/i.test(q)),
        m(3, "ns_custom_binary_op", "Custom Binary Operation and Triplet Rule", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Prime Numbers Factors and Unit Digit",
      test: (q) => /\b(prime|composite|factors?|divisors?|unit\s+digit|last\s+digit|trailing\s+zeros?|factorial)\b/i.test(q),
      methods: [
        m(1, "ns_prime_composite", "Prime and Composite Number Classification", (q) => /\b(prime|composite)\b/i.test(q) && !/\b(factors?|divisors?)\b/i.test(q)),
        m(2, "ns_sum_of_factors", "Sum of Factors and Divisors", (q) => /\b(factors?|divisors?)\b/i.test(q) && /\bsum\b/i.test(q)),
        m(3, "ns_count_of_factors", "Count of Factors", (q) => /\b(factors?|divisors?)\b/i.test(q)),
        m(4, "ns_trailing_zeros", "Trailing Zeros in Factorial", (q) => /\b(trailing\s+zeros?|number\s+of\s+zeros?|factorial)\b/i.test(q)),
        m(5, "ns_unit_digit_cyclicity", "Unit Digit Cyclicity", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Divisibility Rules and Remainder Theorem",
      test: () => true,
      methods: [
        m(1, "ns_divisibility_missing_digit", "Divisibility Rules and Missing Digit", (q) => /\b(divisible\s+by|divisibility)\b/i.test(q)),
        m(2, "ns_power_series_remainder", "Power Series Modular Remainder", (q) => /\b10\^|\b10¹/i.test(q)),
        m(3, "ns_remainder_theorem", "Division Algorithm and Successive Remainder", () => true),
      ],
    },
  ],

  decimals: [
    {
      order: 4,
      name: "Model 4: Decimal Algebraic Identity Simplification",
      test: (q) =>
        (/\b(simplify|simplified\s+value|value\s+of|evaluate)\b/i.test(q) || /[\^²³]/.test(q)) &&
        !/(?:sqrt|√)/i.test(q) &&
        ((q.match(/\d+\.\d+/g) || []).length >= 3 || /\(\d+\.\d+\)\s*(?:\^3|³)/.test(q)),
      methods: [
        m(1, "dec_product_quotient_cancel", "Decimal Product and Quotient Cancellation", (q) => !/(\^3|³|\^2|²)/.test(q) && !/(\d+\.\d+)\s*×\s*\1\s*×\s*\1/.test(q)),
        m(2, "dec_cubic_common_factor", "Decimal Cube Ratio by Common Factor", (q) => /\+\s*0\.\d+(?:\^3|³|\s*×\s*0\.\d+\s*×\s*0\.\d+).*(?:\/|÷).*\+\s*0\.\d+(?:\^3|³|\s*×\s*0\.\d+\s*×\s*0\.\d+)/i.test(q) || /\(\s*0\.\d+\)\^?3\s*\+\s*\(\s*0\.\d+\)\^?3/i.test(q)),
        m(3, "dec_algebraic_identity", "Decimal Cubic Identity a³ ± b³", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Decimal Square Root Simplification",
      test: (q) => /(?:sqrt|√)/i.test(q) && !/\bdecimal\s+expansion\b/i.test(q),
      methods: [
        m(1, "dec_sqrt_sum_eval", "Sum of Decimal Square Roots", (q) => !/=\s*0\.\d+/.test(q) && (q.match(/sqrt|√/gi) || []).length >= 2),
        m(2, "dec_sqrt_equation", "Decimal Square-Root Equation", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Recurring Decimals to Fractions",
      test: (q) =>
        /\b(recurring|repeating|bar|p\/q|overline|vulgar\s+fraction)\b/i.test(q) ||
        /\\overline|0\.\d{2,}\.{2,}|0\.\d+\.\.\./i.test(q),
      methods: [
        m(1, "dec_recurring_to_pq", "Recurring Decimal to Rational Fraction", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Basic Decimal Operations and Properties",
      test: () => true,
      methods: [
        m(1, "dec_classify_terminating", "Terminating and Periodic Decimal Classification", (q) => /\b(terminating|periodic|rational|irrational|decimal\s+expansion|best\s+classified)\b/i.test(q)),
        m(2, "dec_frac_decimal_convert", "Fraction and Decimal Conversion", (q) => /\b(mixed\s+fraction|represents\s+the\s+fraction|as\s+a\s+decimal|as\s+a\s+fraction|into\s+a\s+fraction)\b/i.test(q) && !/\b(earn|hours?|wage)\b/i.test(q)),
        m(3, "dec_unit_rate_word", "Decimal Unit-Rate Word Problems", (q) => /\b(earn|hours?|liters?|litres?|tank|kiloliters?|milliliters?|servings?|car|km|petrol|fuel|machine|cubic\s+meter)\b/i.test(q)),
        m(4, "dec_direct_arithmetic", "Direct Decimal Arithmetic", () => true),
      ],
    },
  ],

  fraction: [
    {
      order: 4,
      name: "Model 4: Continued Ladder Fractions",
      test: (q) => /\bcontinued\b/i.test(q) || /1\s*\/\s*\([^)]*1\s*\/|\(1\)\/\([^)]*\(1\)\//i.test(q),
      methods: [
        m(1, "frac_continued_ladder", "Continued Ladder Fraction Simplification", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Fraction Word Equations",
      test: (q) =>
        /\b(student|instead|of\s+a\s+number|of\s+that\s+same\s+number|tank|liters?|litres?|statement|for\s+what\s+value\s+of\s+x)\b/i.test(q),
      methods: [
        m(1, "frac_word_equation", "Fractional Equation Word Problems", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Fraction BODMAS Evaluation",
      test: (q) => /(\[|\{|\b÷\b|÷)/.test(q) && ((q.match(/\//g) || []).length >= 2 || /¹⁄|²⁄|³⁄|⁴⁄|⁵⁄|⁶⁄|⁷⁄|⁸⁄|⁹⁄/.test(q)),
      methods: [
        m(1, "frac_bodmas_eval", "BODMAS Fraction Evaluation", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Comparing and Mixed Fraction Operations",
      test: () => true,
      methods: [
        m(1, "frac_compare_order", "Comparing and Ordering Fractions", (q) => /\b(ascending|descending|largest|smallest|greatest|least|increasing|decreasing|order)\b/i.test(q)),
        m(2, "frac_mixed_basic_ops", "Mixed Fraction Operations", () => true),
      ],
    },
  ],

  simplification: [
    {
      order: 3,
      name: "Model 3: Decimal Algebraic Identity Simplification",
      test: (q) =>
        /(\^3|³|\^4|⁴|\^6|⁶|\^\{\(?3\)?\/\(?2\)?\}?|\^\(\(3\)\/\(2\)\)|\d+\.\d+\s*×\s*\d+\.\d+|\d{2,}\s*×\s*\d{2,}|0\.125\s*-\s*0\.027|0\.001\s*-\s*0\.008|1\.331\s*-\s*1|99\.8|\(\d+\.\d+\)\s*(?:\^2|²)|1\s*\(1\)\/\(2\)|\(1\s*\(1\)\/\(2\)\))/i.test(
          q
        ),
      methods: [
        m(1, "simp_decimal_diff_squares", "Decimal Difference of Squares Degree 2", (q) => !/(\^3|³|\^6|⁶|\^\(\(3\)\/\(2\)\)|\d+\.\d+\s*×\s*\d+\.\d+\s*×\s*\d+\.\d+|0\.125\s*-\s*0\.027|0\.001\s*-\s*0\.008|1\.331\s*-\s*1)/i.test(q)),
        m(2, "simp_decimal_cubic_sum_direct", "Direct Sum of Decimal Cubes Addition", (q) => /\(\s*\(0\.\d+\)\^?3\s*\+\s*\(0\.\d+\)\^?3\s*\)\s*\+/i.test(q)),
        m(3, "simp_decimal_cubic_common_factor", "Decimal Cube Ratio by Common Factor", (q) => /\(\s*0\.\d+\s*\)\^?3\s*\+\s*\(\s*0\.\d+\s*\)\^?3/i.test(q) && /\//.test(q) && !/-\s*0\.0|1\.331/.test(q)),
        m(4, "simp_decimal_cubic_diff", "Decimal Difference of Cubes Identity", (q) => /-\s*(?:\(?\s*(?:\d+(?:\.\d+)?|\(\d+(?:\.\d+)?\)\/\(\d+(?:\.\d+)?\)|\(1\)\/\(2\))\)?\s*(?:\^3|³|\^\(\(3\)\/\(2\)\))|\(?0\.4\)?\^6|\(?0\.027|\(?0\.008|\(?0\.001|\b1\b|\bK\b|\d+\.\d+\s*×\s*\d+\.\d+\s*×\s*\d+\.\d+)/i.test(q)),
        m(5, "simp_decimal_cubic_sum", "Decimal Sum of Cubes Identity", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Radical and Conjugate Simplification",
      test: (q) => /(sqrt|√)/i.test(q),
      methods: [
        m(1, "simp_sqrt_bodmas", "BODMAS Under Square Root", (q) => /sqrt\([^)]*(?:×|÷|\*)/i.test(q)),
        m(2, "simp_combine_radicals", "Combining Like Radicals", (q) => !/\//.test(q) && !/sqrt\([^)]*sqrt/i.test(q)),
        m(3, "simp_nested_radical", "Direct Nested Square Root", (q) => !/\//.test(q)),
        m(4, "simp_nested_rational_frac", "Rational Fraction of Nested Radicals", (q) => /sqrt\([^)]*sqrt/i.test(q)),
        m(5, "simp_rationalize_conjugate", "Conjugate Surd Fraction Sum", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct BODMAS Arithmetic Simplification",
      test: () => true,
      methods: [
        m(1, "simp_bodmas_brackets", "BODMAS Bracket and Sum Evaluation", (q) => /(\[|\{|\bof\b|\+\s*44\b)/i.test(q)),
        m(2, "simp_bodmas_direct", "Direct Arithmetic Evaluation", () => true),
      ],
    },
  ],

  "hcf lcm series and proportionality": [
    {
      order: 4,
      name: "Model 4: Direct and Inverse Proportionality",
      test: (q) => /\bproportional\b/i.test(q),
      methods: [
        m(1, "hlsp_direct_prop", "Direct Proportionality Equation", (q) => /\bdirect(?:ly)?\s+proportional\b/i.test(q)),
        m(2, "hlsp_inverse_prop", "Inverse Proportionality Equation", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Arithmetic and Geometric Progressions",
      test: (q) => /\b(arithmetic\s+progression|geometric\s+progression|\bap\b|\bgp\b|nth\s+term|sum\s+of\s+first|series)\b/i.test(q),
      methods: [
        m(1, "hlsp_ap_series", "Arithmetic Progression Term and Sum", (q) => /\b(arithmetic\s+progression|\bap\b|common\s+difference)\b/i.test(q)),
        m(2, "hlsp_gp_series", "Geometric Progression Term and Sum", (q) => /\b(geometric\s+progression|\bgp\b|common\s+ratio)\b/i.test(q)),
        m(3, "hlsp_general_series", "Special Number Series Evaluation", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Remainders Bells and Fraction HCF-LCM",
      test: (q) => /\b(remainder|bells?|traffic\s+lights?|toll|fractions?|greatest\s+number\s+that\s+divides|least\s+number\s+which)\b/i.test(q),
      methods: [
        m(1, "hlsp_fraction_hcf", "HCF of Fractions", (q) => /\bfractions?\b/i.test(q) && /\b(hcf|gcd|highest\s+common)\b/i.test(q)),
        m(2, "hlsp_fraction_lcm", "LCM of Fractions", (q) => /\bfractions?\b/i.test(q)),
        m(3, "hlsp_bells_lights", "Simultaneous Bells and Traffic Lights LCM", (q) => /\b(bells?|traffic\s+lights?|toll)\b/i.test(q)),
        m(4, "hlsp_remainder_hcf_lcm", "Remainder-Based HCF and LCM", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Core HCF and LCM Relations",
      test: () => true,
      methods: [
        m(1, "hlsp_direct_hcf", "Direct HCF and GCD Computation", (q) => /\b(hcf|gcd|highest\s+common)\b/i.test(q) && !/\b(lcm|least\s+common|product|ratio|other\s+number|second\s+number)\b/i.test(q)),
        m(2, "hlsp_direct_lcm", "Direct LCM Computation", (q) => /\b(lcm|least\s+common)\b/i.test(q) && !/\b(hcf|gcd|product|ratio|other\s+number|second\s+number)\b/i.test(q)),
        m(3, "hlsp_product_identity", "Product Identity a Times b Equals HCF Times LCM", (q) => !/\bratio\b/i.test(q)),
        m(4, "hlsp_ratio_hcf_lcm", "Ratio of Two Numbers with HCF or LCM", () => true),
      ],
    },
  ],

  "squares and cubes": [
    {
      order: 4,
      name: "Model 4: Nested Square Roots Evaluation",
      test: (q) => (q.match(/sqrt|√/gi) || []).length >= 3 || /\bnested\b/i.test(q),
      methods: [
        m(1, "sqc_nested_roots_eval", "Nested Square Roots Evaluation", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Square and Cube Power Series",
      test: (q) => /\b(sum\s+of\s+(?:squares|cubes)|1²|1\^2|1³|1\^3|consecutive|difference\s+of\s+(?:squares|cubes))\b/i.test(q),
      methods: [
        m(1, "sqc_sum_squares_series", "Sum of Squares Series Degree 2", (q) => /\b(sum\s+of\s+squares|1²|1\^2)\b/i.test(q) && !/\b(cubes|1³|1\^3)\b/i.test(q)),
        m(2, "sqc_sum_cubes_series", "Sum of Cubes Series Degree 3", (q) => /\b(sum\s+of\s+cubes|1³|1\^3)\b/i.test(q)),
        m(3, "sqc_diff_of_cubes_num", "Difference of Two Cubes Property", (q) => /\bcubes?\b/i.test(q)),
        m(4, "sqc_diff_of_squares_num", "Difference of Consecutive Squares", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Perfect Cubes and Cube Roots",
      test: (q) => /\b(cube|cubes|cubed|∛|\^3|³)\b/i.test(q),
      methods: [
        m(1, "sqc_cube_direct_eval", "Direct Cube Evaluation Degree 3", (q) => !/\b(cube\s+root|∛|smallest|least|multiplied|divided)\b/i.test(q)),
        m(2, "sqc_cube_root_direct_eval", "Direct Cube Root Evaluation", (q) => !/\b(smallest|least|multiplied|divided)\b/i.test(q)),
        m(3, "sqc_perfect_cube_multiplier", "Smallest Multiplier for Perfect Cube", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Perfect Squares and Square Roots",
      test: () => true,
      methods: [
        m(1, "sqc_perfect_square_identify", "Perfect Square Recognition", (q) => /\b(which\s+of\s+the\s+following|unit\s+place|unit\s+digit|square\s+racks?)\b/i.test(q)),
        m(2, "sqc_diff_of_two_sq", "Difference of Two Squares a² − b²", (q) => /\d+\s*(?:\^2|²)\s*-\s*\d+\s*(?:\^2|²)/.test(q)),
        m(3, "sqc_sqrt_diff_mult", "Difference of Square Roots", (q) => /(?:sqrt|√)\([^)]+\)\s*-\s*(?:sqrt|√)/i.test(q)),
        m(4, "sqc_solve_sqrt_eq", "Square-Root Equation for Unknown x", (q) => /(?:sqrt|√)/i.test(q) && /(\?|find\s+the\s+value\s+of\s+x|for\s+what\s+value\s+of\s+x)/i.test(q)),
        m(5, "sqc_solve_square_eq", "Square Equation for Unknown x", (q) => /(\?|find\s+the\s+value\s+of\s+x|for\s+what\s+value\s+of\s+x|subtract\s+the\s+square)/i.test(q)),
        m(6, "sqc_perfect_square_add_sub", "Smallest Added or Subtracted for Square", (q) => /\b(added|subtracted)\b/i.test(q)),
        m(7, "sqc_perfect_square_mult_div", "Smallest Multiplier for Perfect Square", (q) => /\b(smallest|least|multiplied|divided)\b/i.test(q)),
        m(8, "sqc_sqrt_direct_eval", "Direct Square Root Evaluation", (q) => /(?:sqrt|√|square\s+root)/i.test(q)),
        m(9, "sqc_square_direct_eval", "Direct Square Evaluation", () => true),
      ],
    },
  ],

  /* ===================== VI. ALGEBRA ===================== */
  "algebraic identities": [
    {
      order: 6,
      name: "Model 6: Polynomials and Root Equations",
      test: (q) =>
        /\b(quadratic|roots?|discriminant|polynomial|remainder|divisible\s+by|factor\s+of|linear\s+equation|system|simultaneous|solutions?|subtract\s+twice\s+the\s+number)\b/i.test(
          q
        ) || /\(\d*[a-z]\s*[+-]\s*[a-z]\)\s*(?:\^2|²)\s*=\s*\d+.*\band\b\s*[a-z]\s*=\s*\d+/i.test(q),
      methods: [
        m(1, "alg_factor_remainder_thm", "Polynomial Factor and Remainder Theorem", (q) => /\b(remainder|divisible\s+by|factor\s+of|polynomial)\b/i.test(q)),
        m(2, "alg_quadratic_roots", "Quadratic Roots Equation Degree 2", (q) => /\b(quadratic|roots?|discriminant|subtract\s+twice\s+the\s+number)\b/i.test(q) && !/(\^3|³|\bcubic\b)/i.test(q)),
        m(3, "alg_cubic_roots", "Cubic Roots Equation Degree 3", (q) => /\b(roots?|cubic)\b/i.test(q)),
        m(4, "alg_linear_simultaneous", "Linear Equation Value Evaluation", () => true),
      ],
    },
    {
      order: 5,
      name: "Model 5: Reciprocal Power Identities",
      test: (q) =>
        /(?:[a-z]\s*(?:\^\d|[²³⁴⁵⁶])?\s*[+-]\s*\(?\d+\)?\s*\/\s*\(?(?:sqrt\()?[a-z]\)?|\(\s*\d+\s*\)\s*\/\s*\(\s*(?:sqrt\()?[a-z](?:\)?(?:\^\d|[²³⁴⁵⁶])?)?\s*\)|\b\d+\s*\/\s*[a-z](?:\^\d|[²³⁴⁵⁶])?\b)/i.test(
          q
        ) &&
        /\b(if|given|determine|where\s+x\s*!=)\b/i.test(q) &&
        !/\b(3x\s*=\s*2y|2x\s*=\s*0\.5y|p\s*\+\s*q\s*\+\s*r\s*=\s*0|p\^3\s*-\s*q\^3|x\^3\s*-\s*y\^3)\b/i.test(q),
      methods: [
        m(1, "alg_recip_degree1_direct", "Given x = √k to Find x + x⁻¹ Degree 1", (q) => /^[a-zA-Z\s,]*[a-z]\s*=\s*sqrt\(/i.test(q) && !/(\^2|²|\^3|³)/.test(q)),
        m(2, "alg_recip_half_to_one", "Given √x + x⁻¹⁄² to Find x + x⁻¹", (q) => /sqrt\([a-z]\)/.test(q)),
        m(3, "alg_recip_to_square", "Given x ± x⁻¹ to Find x² + x⁻² Degree 2", (q) => /(\^2|²)/.test(q) && !/(\^3|³|\^4|⁴|\^5|⁵|\^6|⁶|x\^?2\s*-\s*1|x²\s*-\s*1|x\^?2\s*-\s*\(?1\)?\/\(?\s*x)/i.test(q) && !/^[a-zA-Z\s,:]*[a-z]\^?2\s*\+\s*\(?1\)?\/\(?\s*[a-z]\^?2\)?\s*=/.test(q)),
        m(4, "alg_recip_square_reverse", "Given x² + x⁻² to Find x ± x⁻¹ Degree 2 Reverse", (q) => /(\^2|²)/.test(q) && !/(\^3|³|\^4|⁴|\^5|⁵|\^6|⁶|x\^?2\s*-\s*1|x²\s*-\s*1|x\^?2\s*-\s*\(?1\)?\/\(?\s*x)/i.test(q)),
        m(5, "alg_recip_rational_transform", "Given x ± x⁻¹ to Rational Fraction", (q) => /(?:x\^?2\s*-\s*1|x²\s*-\s*1|x\^?2\s*-\s*\(?1\)?\/)/.test(q) && !/(\^4|⁴|\^5|⁵|\^6|⁶)/.test(q)),
        m(6, "alg_recip_to_cube", "Given x ± x⁻¹ to Find x³ ± x⁻³ Degree 3", (q) => /(\^3|³)/.test(q) && !/(\^4|⁴|\^5|⁵|\^6|⁶)/.test(q)),
        m(7, "alg_recip_power_4", "Given x ± x⁻¹ to Find 4th Power Degree 4", (q) => /(\^4|⁴)/.test(q) && !/(\^5|⁵|\^6|⁶)/.test(q)),
        m(8, "alg_recip_power_5", "Given x ± x⁻¹ to Find 5th Power Degree 5", (q) => /(\^5|⁵)/.test(q) && !/(\^6|⁶)/.test(q)),
        m(9, "alg_recip_power_6", "Given x ± x⁻¹ to Find 6th Power Degree 6", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Three-Variable Cubic Identities",
      test: (q) =>
        /(3abc|3xyz|3pqr|p\s*\+\s*q\s*\+\s*r\s*=\s*0|\(p\^2\)\/\(qr\)|a\^3\s*\+\s*b\^3\s*\+\s*c\^3|x\^3\s*\+\s*y\^3\s*\+\s*z\^3)/i.test(
          q
        ),
      methods: [
        m(1, "alg_three_var_zero_sum_cubic", "Given a + b + c = 0 Rational Sum Formula", (q) => /\(p\^2\)\/\(qr\)|p²\/qr/i.test(q)),
        m(2, "alg_three_var_cubic_3abc", "Three-Variable Cubic a³ + b³ + c³ − 3abc", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Two-Variable Cubic Identities",
      test: (q) => /(\^3|³|\bcube|a³|x³|p\^?3\s*-\s*q\^?3)/i.test(q),
      methods: [
        m(1, "alg_two_var_cubic_factor", "Cubic Factorisation Degree 3", (q) => /\bfactoris\w*\b/i.test(q)),
        m(2, "alg_two_var_cubic_expand", "Direct Binomial Cube Expansion Degree 3", (q) => /\([^)]+\)\s*(?:\^3|³)\s*[+-]\s*\([^)]+\)\s*(?:\^3|³)/i.test(q)),
        m(3, "alg_two_var_cubic_reverse", "Given Cube Equation and Diff to Find ab", (q) => /\(\s*x\s*\+\s*y\s*\)\s*(?:\^3|³)\s*=/.test(q) || /a\^?3\s*\+\s*b\^?3\s*=\s*\d+.*ab\s*=\s*\d+/i.test(q)),
        m(4, "alg_two_var_cubic_find_sum_cubes", "Given a + b and ab to Find a³ + b³ Degree 3", (q) => !/\//.test(q)),
        m(5, "alg_two_var_cubic_fraction", "Symbolic Cubic Fraction Simplification", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Three-Variable Quadratic Identities",
      test: (q) => /(?:a\s*\+\s*b\s*\+\s*c|p\s*\+\s*q\s*\+\s*r|2x\s*-\s*3y\s*\+\s*4z)/i.test(q),
      methods: [
        m(1, "alg_three_var_square", "Three-Variable Square Identity Degree 2", (q) => !/(\^4|⁴)/.test(q)),
        m(2, "alg_three_var_pow4", "Three-Variable Fourth Power Degree 4", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Two-Variable Quadratic Identities",
      test: () => true,
      methods: [
        m(1, "alg_quad_given_sum_prod_find_sq", "Given a ± b and ab to Find a² + b² Degree 2", (q) =>
          /(?:\band\b|,)/i.test(q) &&
          /[a-z]\s*[+-]\s*[a-z]\s*=\s*-?\d+/i.test(q) &&
          /[a-z]{2}\s*=\s*-?\d+/i.test(q) &&
          /[a-z](?:\^2|²)\s*\+\s*[a-z](?:\^2|²)/i.test(q) &&
          !/(\^4|⁴)/i.test(q)
        ),
        m(2, "alg_quad_given_sum_prod_find_opp_sq", "Given a ± b and ab to Find opposite square Degree 2", (q) =>
          /(?:\band\b|,)/i.test(q) &&
          /[a-z]\s*[+-]\s*[a-z]\s*=\s*-?\d+/i.test(q) &&
          /[a-z]{2}\s*=\s*-?\d+/i.test(q) &&
          /\([a-z]\s*[+-]\s*[a-z]\)\s*(?:\^2|²)/i.test(q) &&
          !/(\^4|⁴)/i.test(q)
        ),
        m(3, "alg_quad_given_sq_prod_find_diff", "Given a² + b² and ab to Find |a − b| Degree 2", (q) =>
          /(?:\band\b|,)/i.test(q) &&
          /[a-z](?:\^2|²)\s*\+\s*[a-z](?:\^2|²)\s*=\s*\d+/i.test(q) &&
          /[a-z]{2}\s*=\s*-?\d+/i.test(q) &&
          !/(\^4|⁴)/i.test(q)
        ),
        m(4, "alg_quad_given_sum_sq_find_prod", "Given a ± b and a² + b² to Find ab Degree 2 Reverse", (q) =>
          (
            (/[a-z](?:\^2|²)\s*\+\s*[a-z](?:\^2|²)\s*=\s*\d+/i.test(q) && /[a-z]\s*[+-]\s*[a-z]\s*=\s*-?\d+/i.test(q)) ||
            /total\s+of\s+their\s+squared\s+values/i.test(q)
          ) &&
          !/(\^4|⁴)/i.test(q)
        ),
        m(5, "alg_quad_given_both_sq_find_prod", "Given Sum Square and Diff Square to Find ab Degree 2", (q) =>
          /\([a-z]\s*\+\s*[a-z]\)\s*(?:\^2|²)\s*=\s*\d+/i.test(q) &&
          /\([a-z]\s*-\s*[a-z]\)\s*(?:\^2|²)\s*=\s*\d+/i.test(q) &&
          !/[a-z](?:\^2|²)\s*-\s*[a-z](?:\^2|²)/i.test(q)
        ),
        m(6, "alg_quad_given_sum_prod_find_pow4", "Given a ± b and ab to Find 4th Power Degree 4", (q) =>
          /(?:\band\b|,)/i.test(q) &&
          /[a-z]\s*[+-]\s*[a-z]\s*=\s*-?\d+/i.test(q) &&
          /[a-z]{2}\s*=\s*-?\d+/i.test(q) &&
          /(\^4|⁴)/i.test(q)
        ),
        m(7, "alg_quad_factorise", "Factorising Perfect Square Trinomial", (q) => /\bfactoris\w*\b/i.test(q)),
        m(8, "alg_binomial_square_expand", "Direct Expansion of Binomial Squares", (q) =>
          /\([^)]+\)\s*(?:\^2|²)\s*[+-]\s*\([^)]+\)\s*(?:\^2|²)/.test(q) ||
          (/\bA\s*=\s*\([^)]+\)\s*(?:\^2|²)/.test(q) && /\bB\s*=\s*\([^)]+\)\s*(?:\^2|²)/.test(q))
        ),
        m(9, "alg_completing_square", "Completing the Perfect Square Trinomial", (q) =>
          /\b(perfect\s+square|make\s+it\s+a\s+perfect\s+square|becomes?\s+a\s+perfect\s+square)\b/i.test(q)
        ),
        m(10, "alg_homogeneous_ratio_sub", "Homogeneous Ratio Substitution", (q) =>
          /\d+(?:\.\d+)?\s*[a-z]\s*=\s*\d+(?:\.\d+)?\s*[a-z]/i.test(q) && /\//.test(q)
        ),
        m(11, "alg_diff_of_squares", "Difference of Squares Identity Degree 2", () => true),
      ],
    },
  ],

  surds: [
    {
      order: 8,
      name: "Model 8: Infinite Nested Radicals",
      test: (q) =>
        (/\b(infinite|infinity)\b/i.test(q) || /\.\.\./.test(q)) &&
        !/\//i.test(q),
      methods: [
        m(1, "surd_infinite_series", "Infinite Nested Radicals Evaluation", () => true),
      ],
    },
    {
      order: 7,
      name: "Model 7: Comparing and Ordering Surds",
      test: (q) =>
        /\b(largest|smallest|greatest|greater|ascending|descending|order|claim|relationship|correct\s+relation|which\s+of\s+the\s+following\s+is\s+(?:true|correct|incorrect))\b/i.test(
          q
        ) &&
        !/2\^\{|a\^m/i.test(q) &&
        /√|sqrt|∛/i.test(q),
      methods: [
        m(1, "surd_compare_inequality", "Comparing Surds and Radical Claims", () => true),
      ],
    },
    {
      order: 6,
      name: "Model 6: Square Root of Surds",
      test: (q) =>
        (/sqrt\((?:[^()]+|\([^()]*\))*(?:sqrt|√)/i.test(q) && !/sqrt\(\d+\^[a-z]\)|sqrt\(\([^)]*\)\/\([^)]*\)\)/i.test(q)) ||
        /√\([^)]*√|√\d+\s*[+-]\s*2√/i.test(q) ||
        /\ba\s*=\s*sqrt\(5\s*\+\s*2sqrt\(6\)\)/i.test(q),
      methods: [
        m(1, "surd_nested_fraction_simplify", "Fraction of Nested Surd Square Roots", (q) => /\//.test(q) && !/-\s*\(1\)\/\(\s*sqrt/i.test(q)),
        m(2, "surd_nested_2sqrt_direct", "Direct Square Root of Nested Surd", (q) => !/-\s*\(?1\)?\/\(?\s*sqrt/i.test(q) && !/a\^?6\s*\+\s*b\^?6/i.test(q)),
        m(3, "surd_nested_diff_recip", "Difference of Nested Surd and Reciprocal", (q) => !/a\^?6\s*\+\s*b\^?6/i.test(q)),
        m(4, "surd_nested_power_6", "Nested Surd Conjugate Sixth Power", () => true),
      ],
    },
    {
      order: 5,
      name: "Model 5: Componendo-Dividendo Surd Equations",
      test: (q) =>
        /sqrt\([^)]*[a-zA-Z][^)]*\)\s*[+-]\s*sqrt\([^)]*[a-zA-Z][^)]*\)/i.test(q) && /=/.test(q),
      methods: [
        m(1, "surd_componendo_dividendo", "Componendo and Dividendo Fraction Equation", (q) => /\//.test(q)),
        m(2, "surd_radical_system_eq", "Sum and Difference Radical Equation", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Conjugate Fraction Identities",
      test: (q) =>
        /\b[a-z]\s*=\s*(?:\d+\s*[+-]\s*(?:\d+\s*)?(?:sqrt|√)|(?:sqrt|√)\(\d+\)\s*[+-]\s*\d+|\(1\)\/\(\d+\s*[+-]\s*(?:\d+\s*)?(?:sqrt|√)|\(+(?:[^()]+|\([^()]*\))*\)\/\(+(?:[^()]+|\([^()]*\))*\)|sqrt\(\(+(?:[^()]+|\([^()]*\))*\)\/\(+(?:[^()]+|\([^()]*\))*\)\))/i.test(
          q
        ) || (/\b[a-z]\s*=\s*sqrt\(5\)\s*\+\s*sqrt\(3\)/i.test(q) && /\by\s*=/.test(q)),
      methods: [
        m(1, "surd_conj_a_pm_rootb_find_recip", "Given x = a ± √b to Find x ± x⁻¹", (q) => /\b[a-z]\s*=\s*(?:\d+\s*[+-]\s*(?:\d+\s*)?sqrt|sqrt\(\d+\)\s*[+-]\s*\d+|\(1\)\/\(\d+\s*[+-]\s*(?:\d+\s*)?sqrt)/i.test(q) && !/(\^2|²|\^3|³|sqrt\([a-z]\))/i.test(q)),
        m(2, "surd_conj_a_pm_rootb_find_root_sq", "Given x = a ± √b to Find (√x ± x⁻¹⁄²)²", (q) => /sqrt\([a-z]\)/i.test(q)),
        m(3, "surd_conj_a_pm_rootb_find_recip_sq", "Given x = a ± √b to Find x² + x⁻²", (q) => /\b[a-z]\s*=\s*(?:\d+\s*[+-]\s*(?:\d+\s*)?sqrt|sqrt\(\d+\)\s*[+-]\s*\d+)/i.test(q) && /\([a-z]\^?2\)|x\^?2\s*\+\s*\(?1\)?\/\(?\s*x\^?2/i.test(q)),
        m(4, "surd_conj_a_pm_rootb_find_poly", "Given x = a ± √b to Evaluate Polynomial", (q) => /\b[a-z]\s*=\s*(?:\d+\s*[+-]\s*(?:\d+\s*)?sqrt|sqrt\(\d+\)\s*[+-]\s*\d+)/i.test(q)),
        m(5, "surd_conj_frac_xy_symm", "Given Conjugate x and y to Rational Symm", (q) => /\by\s*=/.test(q)),
        m(6, "surd_conj_frac_find_recip", "Given X = (√a+√b) ÷ (√a−√b) to Find X + X⁻¹", (q) => !/sqrt\(\(/.test(q) && !/(\^2|²)/.test(q)),
        m(7, "surd_conj_frac_find_sq", "Given x = (√a+√b) ÷ (√a−√b) to Find x² + x⁻²", (q) => !/sqrt\(\(/.test(q)),
        m(8, "surd_conj_sqrt_frac_find_recip", "Given x = √((a+√b) ÷ (a−√b)) to Find x + x⁻¹", (q) => !/(\^2|²)/.test(q)),
        m(9, "surd_conj_sqrt_frac_find_sq", "Given x = √((a+√b) ÷ (a−√b)) to Find x² + x⁻²", (q) => /\(1\)\/\([a-z]\^?2\)/i.test(q)),
        m(10, "surd_conj_sqrt_frac_poly", "Given x = √((a+√b) ÷ (a−√b)) to Evaluate Polynomial", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Rationalizing Single and Series Denominators",
      test: (q) =>
        /\b(rationaliz\w*)\b/i.test(q) ||
        /(?:sqrt|√)\(\d+\)\s*=\s*\d+\.\d{2,}|√\d+\s*=\s*\d+\.\d{2,}/i.test(q) ||
        /\/\s*\((?:[^()]+|\([^()]*\))*(?:sqrt|√)/i.test(q),
      methods: [
        m(1, "surd_decimal_approx_eval", "Given √k Decimal to Rationalize and Evaluate", (q) => /(?:sqrt|√)\(\d+\)\s*=\s*\d+\.\d{2,}|√\d+\s*=\s*\d+\.\d{2,}/i.test(q)),
        m(2, "surd_rationalize_single_frac", "Single Surd Denominator Rationalization", (q) => (q.match(/\/\s*\(/g) || []).length === 1),
        m(3, "surd_rationalize_pair_sum", "Two Conjugate Surd Fractions Combined", (q) => (q.match(/\/\s*\(/g) || []).length === 2 && !/sqrt\(3\)\s*-\s*sqrt\(2\).*sqrt\(4\)/i.test(q)),
        m(4, "surd_rationalize_telescoping_series", "Telescoping Surd Denominator Series", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Simplifying and Combining Like Radicals",
      test: (q) => !/sqrt\(\d+\^[a-z]\)|√\(\d+\^[a-z]\)/i.test(q) && /sqrt|√|∛/i.test(q),
      methods: [
        m(1, "surd_combine_like_radicals", "Combining Like Radicals", (q) => !/\((?:[^()]+|\([^()]*\))*(?:sqrt|√)/.test(q) && !/\bmean\s+proportional\b/i.test(q)),
        m(2, "surd_mean_proportional", "Mean Proportional of Binomial Surds", (q) => /\bmean\s+proportional\b/i.test(q)),
        m(3, "surd_product_diff_squares", "Product of Conjugate Binomial Surds", (q) => /\)\s*\(/.test(q) && !/(\^2|²|\^3|³)/.test(q)),
        m(4, "surd_missing_term_square", "Missing Term in Squared Binomial Surd", (q) => /\bsatisfy\s+the\s+equation\b/i.test(q) || /\?\s*[+-]\s*\d+\s*(?:sqrt|√)/i.test(q)),
        m(5, "surd_expand_binomial_sq", "Expanding or Subtracting Squared Binomial Surds", (q) => /(\^2|²)/.test(q)),
        m(6, "surd_expand_binomial_cube", "Expanding Cubed Binomial Surds", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Laws of Indices and Exponential Equations",
      test: () => true,
      methods: [
        m(1, "surd_exponential_eq", "Solving Exponential Radical Equations", (q) => /sqrt\(\d+\^[a-z]\)|√\(\d+\^[a-z]\)/i.test(q) || /\b(find\s+(?:the\s+value\s+of\s+)?[a-z]|value\s+of\s+[a-z]\s+is|solve)\b/i.test(q)),
        m(2, "surd_laws_of_indices", "Laws of Indices Properties", () => true),
      ],
    },
  ],

  "graph of linear equations": [
    {
      order: 4,
      name: "Model 4: Area Bounded by Lines and Coordinate Axes",
      test: (q) => /\b(area|bounded|triangle\s+formed|rectangle\s+formed|region|\|x)\b/i.test(q) && !/\bangle\s+bisectors\b/i.test(q),
      methods: [
        m(1, "gle_area_with_axes", "Area Bounded by Lines and Coordinate Axes", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Simultaneous Equations and Line Intersection",
      test: (q) =>
        /\b(intersect|concurrent|simultaneous|system)\b/i.test(q) ||
        (/\by\s*=\s*[-0-9a-z\s+*]+\s+and\s+y\s*=/i.test(q)) ||
        /\bangle\s+bisectors\b/i.test(q),
      methods: [
        m(1, "gle_simultaneous_intersection", "Simultaneous System and Point of Intersection", (q) => !/\bangle\s+bisectors\b/i.test(q)),
        m(2, "gle_geometry_intersection", "Concurrent Bisector Intersection Angle", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Parallel Coincident and Consistency Conditions",
      test: (q) => /\b(parallel|coincident|unique\s+solution|no\s+solution|infinitely\s+many|consistent)\b/i.test(q),
      methods: [
        m(1, "gle_consistency_conditions", "Parallel and Coincident Line Ratio Conditions", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Slope Intercepts and Point Verification",
      test: () => true,
      methods: [
        m(1, "gle_slope_read", "Slope of Linear Equation", (q) => /\bslope\b/i.test(q) && !/\bintercept\b/i.test(q)),
        m(2, "gle_intercept_read", "Coordinate Axis Intercepts", (q) => /\b(intercept|zero|crosses\s+[xy]-axis)\b/i.test(q)),
        m(3, "gle_find_param_from_point", "Find Slope Parameter m Given Point", (q) => /\bfind\s+[a-z]\b/i.test(q)),
        m(4, "gle_point_on_line", "Point Verification on Line", () => true),
      ],
    },
  ],

  "coordinate geometry": [
    {
      order: 6,
      name: "Model 6: Reflections Circle Equations and Origin Distance",
      test: (q) => /\b(circles?|x²\s*\+\s*y²|x\^2\s*\+\s*y\^2|concurrent|reflection|mirror\s+image|minimum\s+distance\s+from\s+the\s+origin)\b/i.test(q),
      methods: [
        m(1, "cg_reflection_mirror", "Reflection Image of a Point", (q) => /\b(reflection|mirror\s+image)\b/i.test(q)),
        m(2, "cg_circle_equation", "Circle Coordinate Equations", (q) => /\b(circles?|x²\s*\+\s*y²|x\^2\s*\+\s*y\^2)\b/i.test(q)),
        m(3, "cg_min_dist_origin", "Minimum Distance from Origin to Segment", () => true),
      ],
    },
    {
      order: 5,
      name: "Model 5: Triangle Vertices Centroid and Area",
      test: (q) =>
        /\b(centroid|circumcenter|circumcentre|incenter|incentre|orthocenter|orthocentre|equal\s+distance\s+from\s+the\s+three\s+vertices|equidistant|area\s+of\s+(?:this\s+|the\s+)?triangle|collinear)\b/i.test(
          q
        ) || (/\btriangle\b/i.test(q) && /\b(vertices|area|similar|congruent)\b/i.test(q)),
      methods: [
        m(1, "cg_centroid_vertices", "Centroid of Triangle from Vertices", (q) => /\bcentroid\b/i.test(q)),
        m(2, "cg_triangle_area", "Area of Triangle from Coordinates", (q) => /\b(area|similar|congruent|within\s+the\s+triangle)\b/i.test(q)),
        m(3, "cg_circumcenter_equidistant", "Circumcenter and Equidistant Point", (q) => /\b(circumcent\w*|equidistant|equal\s+distance)\b/i.test(q)),
        m(4, "cg_incenter_orthocenter", "Incenter and Orthocenter Coordinates", () => true),
      ],
    },
    {
      order: 4,
      name: "Model 4: Equation of Line and Coordinate Intercepts",
      test: (q) =>
        /\b(equation\s+of\s+(?:the\s+)?line|which\s+line\s+has\s+slope|perpendicular\s+bisector|x-intercept|y-intercept|passes\s+through\s+the\s+origin|passes\s+through\s+the\s+points?\s*\([^)]+\)\s+and\s*\([^)]+\))\b/i.test(
          q
        ) || (/\by\s*=\s*mx\s*\+\s*c\b/i.test(q) && /\band\b/.test(q)),
      methods: [
        m(1, "cg_eq_point_slope", "Line Equation from Point and Slope", (q) => /\bslope\b/i.test(q) && !/\b(intercept|parallel|perpendicular\s+bisector)\b/i.test(q)),
        m(2, "cg_eq_two_points", "Line Equation from Two Points", (q) => !/\b(origin|midpoint|intercept|parallel|perpendicular\s+bisector|intersection)\b/i.test(q)),
        m(3, "cg_eq_origin_intersection", "Line Through Origin or Intersection", (q) => !/\b(intercept|parallel|perpendicular\s+bisector)\b/i.test(q)),
        m(4, "cg_eq_parallel_line", "Equation of Parallel Line", (q) => /\bparallel\b/i.test(q)),
        m(5, "cg_eq_perp_bisector", "Equation of Perpendicular Bisector", (q) => /\bperpendicular\s+bisector\b/i.test(q)),
        m(6, "cg_find_x_intercept", "Find x-Intercept of Line", (q) => /\bx-intercept\b/i.test(q)),
        m(7, "cg_find_y_intercept", "Find y-Intercept of Line", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Parallel and Perpendicular Line Slopes",
      test: (q) => /\b(parallel|perpendicular|altitude|L_?1\s*=.*L_?2\s*=)\b/i.test(q),
      methods: [
        m(1, "cg_parallel_slope", "Parallel Lines Slope Condition", (q) => /\bparallel\b/i.test(q) || /\bL_?1\s*=.*L_?2\s*=/i.test(q)),
        m(2, "cg_perp_slope", "Perpendicular Lines Slope Condition", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Slope of a Line",
      test: (q) => /\bslope\b/i.test(q) || /\by\s*=\s*mx\s*\+\s*\d/i.test(q),
      methods: [
        m(1, "cg_slope_from_equation", "Find Slope from Line Equation", (q) => /\bslope\b/i.test(q) && !/\bpoints?\b/i.test(q) && /=/.test(q)),
        m(2, "cg_slope_from_two_points", "Find Slope from Two Points", (q) => /\bslope\b/i.test(q)),
        m(3, "cg_find_slope_m_from_point", "Find Slope Parameter m Given Point", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Distance Midpoint and Section Formula",
      test: () => true,
      methods: [
        m(1, "cg_distance_formula", "Distance Between Two Points", (q) => /\b(distance|length\s+of\s+the\s+segment)\b/i.test(q)),
        m(2, "cg_midpoint_formula", "Midpoint of Line Segment", (q) => /\bmidpoint\b/i.test(q)),
        m(3, "cg_section_formula", "Section Formula Point Division", () => true),
      ],
    },
  ],

  /* ===================== VII. DATA INTERPRETATION ===================== */
  "bar graph": [
    {
      order: 3,
      name: "Model 3: Percentage Change and Share in Bar Graphs",
      test: (q) => /\b(%|percent|percentage|increase|decrease|growth|more\s+than|less\s+than)\b/i.test(q),
      methods: [
        m(1, "di_bar_pct_increase_decrease", "Percentage Increase or Decrease", (q) => /\b(increase|decrease|growth|more\s+than|less\s+than)\b/i.test(q)),
        m(2, "di_bar_pct_share", "Percentage Share of Total", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Average and Ratio in Bar Graphs",
      test: (q) => /\b(average|mean|ratio)\b/i.test(q),
      methods: [
        m(1, "di_bar_average", "Average Across Categories", (q) => /\b(average|mean)\b/i.test(q)),
        m(2, "di_bar_ratio", "Ratio Between Two Series", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Value Reading and Totals in Bar Graphs",
      test: () => true,
      methods: [
        m(1, "di_bar_find_difference", "Direct Bar Difference", (q) => /\b(difference|how\s+many\s+more|how\s+much\s+more|exceeds)\b/i.test(q)),
        m(2, "di_bar_find_total_sum", "Direct Bar Total and Sum", (q) => /\b(total|sum|combined|altogether)\b/i.test(q)),
        m(3, "di_bar_direct_lookup", "Direct Bar Value Lookup", () => true),
      ],
    },
  ],

  histogram: [
    {
      order: 3,
      name: "Model 3: Percentage Share Shift and Probability in Histograms",
      test: (q) => /\b(%|percent|percentage|promoted|shift|reduced\s+by|chosen\s+at\s+random|probability|more\s+than|less\s+than)\b/i.test(q),
      methods: [
        m(1, "di_hist_probability", "Histogram Random Selection Probability", (q) => /\b(chosen\s+at\s+random|probability)\b/i.test(q)),
        m(2, "di_hist_pct_shift_promoted", "Histogram Class Shift New Percentage", (q) => /\b(promoted|shift|reduced\s+by|new\s+percentage)\b/i.test(q)),
        m(3, "di_hist_pct_compare_ranges", "Histogram Percentage Comparison Between Two Ranges", (q) => /\b(compared\s+to|ratio.*%|more\s+than.*less\s+than)\b/i.test(q)),
        m(4, "di_hist_pct_single_range", "Histogram Single Range Percentage Share", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Mean Median Mode and Ratios in Histograms",
      test: (q) => /\b(ratio|average|mean|median|modal|mode)\b/i.test(q),
      methods: [
        m(1, "di_hist_ratio", "Ratio Between Histogram Intervals", (q) => /\bratio\b/i.test(q)),
        m(2, "di_hist_find_mean", "Mean of Histogram Distribution", (q) => /\b(mean|average)\b/i.test(q)),
        m(3, "di_hist_find_median", "Median Class of Histogram", (q) => /\bmedian\b/i.test(q)),
        m(4, "di_hist_find_mode", "Modal Class of Histogram", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Histogram Frequency Reading and Midpoints",
      test: () => true,
      methods: [
        m(1, "di_hist_concept_reading", "Histogram Bar Height Concept", (q) => /\bheight\s+of\s+each\s+bar\b/i.test(q)),
        m(2, "di_hist_midpoint_width", "Histogram Midpoint and Peak Interval", (q) => /\b(mid-?point|second\s+lowest|highest|two\s+equal)\b/i.test(q)),
        m(3, "di_hist_cumulative_total", "Histogram Total and Threshold Count", () => true),
      ],
    },
  ],

  "pie chart": [
    {
      order: 4,
      name: "Model 4: Pie Chart Central Angles",
      test: (q) => /\b(central\s+angle|degrees?|°)\b/i.test(q) && !/\bfraction\b/i.test(q),
      methods: [
        m(1, "di_pie_central_angle", "Sector Percentage to Central Angle", () => true),
      ],
    },
    {
      order: 3,
      name: "Model 3: Pie Chart Rebalancing and Multi-Step Shifts",
      test: (q) =>
        /\b(re-?cluster|reduces?|reducing|replaced\s+by|consolidate|double\s+the\s+budget|grows?\s+at\s+an\s+annual\s+rate|intends\s+to\s+increase|suspends|shifted|percentage\s+(?:more|less|increase|decrease|change))\b/i.test(
          q
        ),
      methods: [
        m(1, "di_pie_growth_projection", "Pie Sector Annual Growth Projection", (q) => /\bgrows?\s+at\b/i.test(q)),
        m(2, "di_pie_sector_rebalance", "Pie Sector Reallocation and Transfer", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Pie Chart Ratio Average and Combined Difference",
      test: (q) => /\b(ratio|difference|average|combined|together|sum\s+of|how\s+much\s+more)\b/i.test(q),
      methods: [
        m(1, "di_pie_ratio", "Ratio Between Pie Sectors", (q) => /\bratio\b/i.test(q)),
        m(2, "di_pie_average", "Average of Pie Sectors", (q) => /\baverage\b/i.test(q)),
        m(3, "di_pie_diff_sum", "Difference and Combined Sectors", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Pie Sector Value Fraction and Probability",
      test: () => true,
      methods: [
        m(1, "di_pie_probability", "Pie Chart Random Selection Probability", (q) => /\bprobability\b/i.test(q)),
        m(2, "di_pie_fraction_from_angle", "Pie Central Angle to Fraction", (q) => /\bfraction\b/i.test(q)),
        m(3, "di_pie_direct_value", "Direct Sector Value from Total", () => true),
      ],
    },
  ],

  "frequency polygon and line graph": [
    {
      order: 3,
      name: "Model 3: Percentage Growth and Dual-Series Comparison",
      test: (q) =>
        /\b(%|percent|percentage|growth|decline|increase|decrease|section\s+a.*section\s+b|batch\s+a.*batch\s+b|company\s+a.*company\s+b)\b/i.test(
          q
        ),
      methods: [
        m(1, "di_line_dual_series", "Dual-Series Comparison", (q) => /\b(section\s+a|batch\s+a|company\s+a|product\s+x)\b/i.test(q)),
        m(2, "di_line_pct_growth", "Percentage Growth Across Intervals", () => true),
      ],
    },
    {
      order: 2,
      name: "Model 2: Average and Ratio Across Intervals",
      test: (q) => /\b(average|mean|ratio)\b/i.test(q),
      methods: [
        m(1, "di_line_find_average", "Average Across Polygon Intervals", (q) => /\b(average|mean)\b/i.test(q)),
        m(2, "di_line_find_ratio", "Ratio Between Polygon Intervals", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Direct Frequency Polygon Reading",
      test: () => true,
      methods: [
        m(1, "di_line_total_participants", "Total Count Across Intervals", (q) => /\btotal\s+number\s+of\b/i.test(q)),
        m(2, "di_line_midpoints_range", "Class Midpoints and Range", (q) => /\bmidpoint/i.test(q)),
        m(3, "di_line_modal_peak", "Modal Class and Peak Interval", () => true),
      ],
    },
  ],

  /* ===================== VIII. MISCELLANEOUS ===================== */
  "set theory and cardinality": [
    {
      order: 2,
      name: "Model 2: Cantor Set and Continuum Hypothesis",
      test: (q) => /\b(cantor|continuum|measure|aleph|ℵ)\b/i.test(q),
      methods: [
        m(1, "set_cantor_continuum", "Cantor Set and Continuum Hypothesis", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Countable and Uncountable Set Cardinality",
      test: () => true,
      methods: [
        m(1, "set_countable_subsets", "Cardinality of Algebraic Numbers and Subsets", () => true),
      ],
    },
  ],

  "real analysis and topology": [
    {
      order: 2,
      name: "Model 2: Computable Reals and Radical Equations",
      test: (q) => /\b(computable|subfield|prime|√a|sqrt)\b/i.test(q),
      methods: [
        m(1, "ra_computable_radical", "Computable Reals and Prime Radicals", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Archimedean Property and Density in R",
      test: () => true,
      methods: [
        m(1, "ra_archimedean_density", "Archimedean Property and Rational Density", () => true),
      ],
    },
  ],

  "abstract algebra and field theory": [
    {
      order: 2,
      name: "Model 2: Field Extension Degree",
      test: (q) => /\b(extension|degree)\b/i.test(q),
      methods: [
        m(1, "aa_field_extension_deg", "Field Extension Degree Over Q", () => true),
      ],
    },
    {
      order: 1,
      name: "Model 1: Field Automorphisms of Q",
      test: () => true,
      methods: [
        m(1, "aa_automorphism", "Field Automorphisms of Q", () => true),
      ],
    },
  ],
};

const TOPIC_KEY_ALIASES = {
  "pipes cisterns and race": "pipes cistern race",
  "pipes cisterns race": "pipes cistern race",
  "pipes and cisterns": "pipes cistern race",
  "time speed distance": "time speed and distance",
  triangles: "triangle",
  circles: "circle",
  "circles and chords": "circle and chords",
  "degree and radian measures": "degree and radian measure",
  fractions: "fraction",
  "fraction and simplification": "simplification",
  "fractions and simplification": "simplification",
  "whole numbers and rationals": "computation of whole numbers and rationals",
  "bar diagram": "bar graph",
  "frequency polygon": "frequency polygon and line graph",
  "line graph": "frequency polygon and line graph",
  "set theory": "set theory and cardinality",
  "real analysis": "real analysis and topology",
  "real analysis topology": "real analysis and topology",
  "real analysis and number systems": "real analysis and topology",
  topology: "real analysis and topology",
  "abstract algebra": "abstract algebra and field theory",
  "abstract algebra field theory": "abstract algebra and field theory",
};

export function classifyStemType(q) {
  const rawQ = String(q?.question || "");
  const cleanQ = stripMathText(rawQ).replace(/^\d+[A-Z]{1,2}\d*\.Q\d+\.?\s*/i, "").trim();

  const wordScenarioRx =
    /\b(garden|pond|farmer|field|shopkeeper|merchant|trader|seller|dealer|customer|buyer|student|students|class|teacher|school|worker|workers|labourer|man|men|woman|women|boy|boys|girl|girls|person|people|family|families|housing\s+complex|society|employee|employees|supervisor|engineer|engineers|officer|officers|cricketer|batsman|bowler|innings|player|players|team|captain|train|trains|bus|car|cars|boat|stream|ship|ships|cyclist|runner|athlete|tank|aquarium|tub|cistern|pipe|pipes|tap|taps|vessel|vessels|container|containers|beakers?|chemistry\s+lab|chemical|bucket|bottle|alloy|mixture|milk|water|sugar|rice|wheat|salt|coffee|tea|salary|income|expenditure|savings|bank|loan|deposit|invest\w*|business|partner\w*|company|factory|village|town|city|population|election|voter|voters|candidate|ladder|tower|building|lighthouse|tree|pole|kite|bridge|wall|room|floor|carpet|road|track|wire|melted|recast|moulded|metallic|ball|balls|marble|balloon|whitewashing|well|embankment|tent|canvas|ice\s*cream|toy|candle|pillar|drum|bowl|coin|clock|bell|bells|traffic\s+light|box|boxes|brick|wood|cloth|shirt|article|item|goods|machine|scooter|bicycle|watch|mobile|book|pen|pencil|fruit|apple|orange|mango|egg|age|ages|father|mother|son|daughter|brother|sister|wage|earn\w*|hours?\s+of\s+work|profit|loss|discount|marked\s+price|cost\s+price|selling\s+price|principal|compound\s+interest|simple\s+interest|installment|instalment|speed|distance|km\/h|m\/s|upstream|downstream|oxen|cows?|horses?|sheep|pasture|graz\w*|hemispherical\s+dome|painting\s+cost|fencing|ploughing|tiles?|path\s+around|lawn|park|temperature|celsius|stocks?|investor|tests?|computer|computers)\b/i;

  const isPctRatioMultiStep =
    /(?:\d+(?:\.\d+)?\s*(?:%|percent|per\s*cent)\s*(?:higher|lower|more|less|greater|smaller)|percentage\s+(?:increase|decrease|change))/.test(
      cleanQ.toLowerCase()
    ) &&
    /\b(move\s+out|leaves?|left|excluded|removed|replaced|remaining\s+(?:families|employees|students|members)|first.*then|ratio\s+becomes?|overall\s+average)\b/i.test(
      cleanQ
    );

  if (wordScenarioRx.test(cleanQ)) {
    if (isPctRatioMultiStep) {
      return { stemType: 2, stemTypeLabel: "Percentage / Ratio Word Problem" };
    }
    return { stemType: 1, stemTypeLabel: "Word Problem" };
  }

  const hasSymbolicEquation =
    /[=<>≤≥]/.test(cleanQ) ||
    /\$[^$]*(?:[=^_]|\\frac|\\sqrt|\\sin|\\cos|\\tan|\\cot|\\sec|\\csc|\\angle|\\pi)[^$]*\$/.test(rawQ);
  const verbalMathProseRx =
    /\b(together\s+produce\s+a\s+total|total\s+of\s+their\s+squared\s+values|multiplication\s+outcome|digits\s+are\s+reversed)\b/i;

  if (verbalMathProseRx.test(cleanQ) && !/[a-zA-Z]\s*[+\-]\s*[a-zA-Z]\s*=/.test(cleanQ)) {
    return { stemType: 1, stemTypeLabel: "Word Problem" };
  }

  const sentenceCount = cleanQ.split(/[.?!]\s+/).filter(Boolean).length;
  if (
    !hasSymbolicEquation &&
    cleanQ.length > 145 &&
    sentenceCount >= 2 &&
    !/^(?:simplify|evaluate|find|what\s+is|solve|factoris|convert|given\s+that\s+the\s+average|the\s+average\s+of|in\s+(?:a\s+)?(?:right\s+)?(?:triangle|circle|quadrilateral|regular\s+polygon|parallelogram|rhombus|trapezium))/i.test(
      cleanQ
    )
  ) {
    return { stemType: isPctRatioMultiStep ? 2 : 1, stemTypeLabel: isPctRatioMultiStep ? "Percentage / Ratio Word Problem" : "Word Problem" };
  }

  return { stemType: 0, stemTypeLabel: "Pure Number / Symbolic" };
}

export function computeMathsComplexity(q) {
  const rawQ = String(q?.question || "");
  const cleanQ = stripMathText(rawQ).replace(/^\d+[A-Z]{1,2}\d*\.Q\d+\.?\s*/i, "").trim();
  const cleanExp = stripMathText(q?.explanation || "");
  const optsStr = Array.isArray(q?.options) ? q.options.map(stripMathText).join(" ") : "";

  let score = 8.0;

  let maxPower = 1;
  const powMatches = [...cleanQ.matchAll(/\^\{?\s*(\d+)\s*\}?|([²³⁴⁵⁶⁷⁸⁹])/g)];
  const supDigits = { "²": 2, "³": 3, "⁴": 4, "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9 };
  for (const pm of powMatches) {
    const p = pm[1] ? Number(pm[1]) : supDigits[pm[2]] || 1;
    if (p > maxPower && p <= 12) maxPower = p;
  }
  if (maxPower >= 6) score += 26.0;
  else if (maxPower === 5) score += 22.0;
  else if (maxPower === 4) score += 17.5;
  else if (maxPower === 3) score += 11.5;
  else if (maxPower === 2) score += 4.5;

  const fracMatches = cleanQ.match(/(?:\([^)]+\)\/\([^)]+\)|\b\d+\s*\/\s*\d+\b)/g) || [];
  const rawFracCount = Math.max(fracMatches.length, (rawQ.match(/\\frac\{/g) || []).length);
  score += Math.min(rawFracCount, 4) * 5.2;
  if (rawFracCount === 0 && (/\\frac\{/.test(optsStr) || /\b\d+\s*\/\s*\d+\b/.test(optsStr))) {
    score += 2.2;
  }

  const decimals = cleanQ.match(/\d+\.\d+/g) || [];
  score += Math.min(decimals.length, 4) * 4.4;

  const radicals = cleanQ.match(/√|∛|sqrt/gi) || [];
  score += Math.min(radicals.length, 4) * 5.6;
  if (radicals.length === 0 && /√|∛|sqrt/i.test(optsStr)) {
    score += 2.4;
  }

  const negatives = cleanQ.match(/(?:^|[\s(=,:])-\d+(?:\.\d+)?/g) || [];
  score += Math.min(negatives.length, 4) * 2.1;

  const trigMatches = cleanQ.match(/\b(?:cosec|sin|cos|tan|cot|sec|csc)\b/gi) || [];
  if (trigMatches.length >= 3) score += 8.0;
  else if (trigMatches.length === 2) score += 4.0;

  if (cleanExp) {
    const eqCount = (cleanExp.match(/=|⇒|=>|\\implies/g) || []).length;
    score += Math.min(eqCount, 12) * 1.45;
  }

  const len = cleanQ.length;
  score += Math.min(len, 320) * 0.055;

  const sentenceCount = cleanQ.split(/[.?!]\s+/).filter(Boolean).length;
  if (sentenceCount >= 3) score += 4.5;
  else if (sentenceCount === 2) score += 1.8;

  const multiStepKeywords = [
    /\b(frustum|hollow|surmounted|embankment|repeated|installment|instalment)\b/i,
    /\b(successive|alternately|before\s+completion|working\s+partner|dishonest)\b/i,
    /\b(after\s+(?:walking|moving)|two\s+(?:points|ships|cars|towers|vessels|alloys)|opposite\s+sides)\b/i,
    /\b(concurrent|orthocenter|circumcenter|incenter|alternate\s+segment|transverse\s+common|secant)\b/i,
    /\b(automorphism|field\s+extension|cantor|continuum|archimedean|computable|bounded\s+by)\b/i,
    /\b(difference\s+between\s+(?:compound|simple)|half[- ]?yearly|quarterly)\b/i,
  ];
  for (const rx of multiStepKeywords) {
    if (rx.test(cleanQ)) score += 5.5;
  }

  // Multi-step percentage/ratio group shift (e.g., 40% higher group leaves -> % decrease in overall average)
  if (
    /\d+(?:\.\d+)?\s*(?:%|percent)\s*(?:higher|lower|more|less)/i.test(cleanQ) &&
    /\b(percentage\s+(?:decrease|increase|change)|overall\s+average|move\s+out|remaining\s+families|remaining\s+employees)\b/i.test(cleanQ)
  ) {
    score += 12.0;
  }

  const numTokens = cleanQ.match(/\d+(?:,\d+)*(?:\.\d+)?/g) || [];
  const parsedNums = numTokens
    .map((n) => Math.abs(Number(n.replace(/,/g, ""))))
    .filter((v) => Number.isFinite(v) && v > 0);
  const maxNum = parsedNums.length > 0 ? Math.max(...parsedNums) : 0;
  const sumNums = parsedNums.reduce((acc, v) => acc + v, 0);

  score += Math.min(parsedNums.length, 10) * 1.05;
  score += Math.log10(maxNum + 1) * 2.35;
  score += Math.log10(sumNums + 1) * 1.15;

  const awkwardNums = parsedNums.filter((v) => v >= 13 && v % 5 !== 0 && v % 10 !== 0).length;
  score += Math.min(awkwardNums, 5) * 0.65;

  const complexityScore = Number(Math.max(5, Math.min(99.99, score)).toFixed(2));
  const difficultyScore = Math.round(complexityScore);
  const difficulty = complexityScore <= 35 ? "Easy" : complexityScore <= 60 ? "Moderate" : "Hard";

  return { difficulty, difficultyScore, complexityScore };
}

export function computeMathsDifficulty(q) {
  return computeMathsComplexity(q);
}

export function classifyMathsQuestion(q, fallbackTopic = "") {
  const rawTopic = q?.topic || fallbackTopic || "";
  const normKey = normTopicKey(rawTopic);
  const ruleKey = TOPIC_MODEL_RULES[normKey] ? normKey : TOPIC_KEY_ALIASES[normKey] || normKey;
  const rules = TOPIC_MODEL_RULES[ruleKey];

  const cleanQ = stripMathText(q?.question || "").replace(/^\d+[A-Z]{1,2}\d*\.Q\d+\.?\s*/i, "");

  let model = "Model 1: Core Concept";
  let modelNumber = 1;
  let methodSignature = `${ruleKey.replace(/\s+/g, "_") || "maths"}_core`;
  let methodLabel = "Core Formula";
  let methodClusterRank = 1;

  if (Array.isArray(rules) && rules.length > 0) {
    let matchedModel = rules[rules.length - 1];
    for (const r of rules) {
      if (r.test(cleanQ)) {
        matchedModel = r;
        break;
      }
    }
    model = matchedModel.name;
    modelNumber = matchedModel.order;

    if (Array.isArray(matchedModel.methods) && matchedModel.methods.length > 0) {
      let matchedMethod = matchedModel.methods[matchedModel.methods.length - 1];
      for (const meth of matchedModel.methods) {
        if (meth.test(cleanQ)) {
          matchedMethod = meth;
          break;
        }
      }
      methodSignature = matchedMethod.signature;
      methodLabel = matchedMethod.label;
      methodClusterRank = matchedMethod.order;
    } else {
      methodSignature = `${ruleKey.replace(/\s+/g, "_")}_m${modelNumber}`;
      methodLabel = model.replace(/^Model\s*\d+\s*:\s*/i, "").replace(/[,&/]/g, " ");
      methodClusterRank = 1;
    }
  }

  const { stemType, stemTypeLabel } = classifyStemType(q);
  const { difficulty, difficultyScore, complexityScore } = computeMathsComplexity(q);
  return {
    model,
    modelNumber,
    modelOrder: modelNumber,
    methodSignature,
    methodLabel,
    methodClusterRank,
    methodOrder: methodClusterRank,
    stemType,
    stemTypeLabel,
    difficulty,
    difficultyScore,
    complexityScore,
  };
}

export function orderMathsQuestionsByModelAndDifficulty(questions, fallbackTopic = "") {
  if (!Array.isArray(questions) || questions.length === 0) return [];

  const enriched = questions.map((q, origIdx) => {
    const {
      model,
      modelNumber,
      modelOrder,
      methodSignature,
      methodLabel,
      methodClusterRank,
      methodOrder,
      stemType,
      stemTypeLabel,
      difficulty,
      difficultyScore,
      complexityScore,
    } = classifyMathsQuestion(q, fallbackTopic);
    const cleanLen = stripMathText(q?.question || "")
      .replace(/^\d+[A-Z]{1,2}\d*\.Q\d+\.?\s*/i, "")
      .trim().length;
    return {
      ...q,
      model,
      modelNumber,
      modelOrder,
      methodSignature,
      methodLabel,
      methodClusterRank,
      methodOrder,
      stemType,
      stemTypeLabel,
      difficulty,
      difficultyScore,
      complexityScore,
      _cleanLen: cleanLen,
      _origIdx: origIdx,
    };
  });

  // Strict 4-Key Pedagogical Comparator (ZERO shift-date / year / quesId fallback):
  //   1. modelNumber (ascending — single concept only)
  //   2. methodClusterRank (ascending — exact same (Given -> Asked) formula contiguous)
  //   3. stemType (0 Pure Number/Symbolic -> 1 Standard Word Problem -> 2 Percentage/Ratio Multi-Step Word Problem)
  //   4. complexityScore (ascending — Easy -> Moderate -> Hard)
  enriched.sort((a, b) => {
    if (a.modelNumber !== b.modelNumber) return a.modelNumber - b.modelNumber;
    if (a.methodClusterRank !== b.methodClusterRank) return a.methodClusterRank - b.methodClusterRank;
    if (a.methodSignature !== b.methodSignature) {
      return a.methodSignature.localeCompare(b.methodSignature);
    }
    if (a.stemType !== b.stemType) return a.stemType - b.stemType;
    if (a.complexityScore !== b.complexityScore) return a.complexityScore - b.complexityScore;
    if (a._cleanLen !== b._cleanLen) return a._cleanLen - b._cleanLen;
    return a._origIdx - b._origIdx;
  });

  return enriched.map((item) => {
    const { _origIdx, _cleanLen, ...cleanItem } = item;
    void _origIdx;
    void _cleanLen;
    return cleanItem;
  });
}

export function verifyMathsOrderingIntegrity(original, ordered, topicName = "") {
  const errors = [];
  if (!Array.isArray(original) || !Array.isArray(ordered)) {
    return { ok: false, errors: [`${topicName}: input is not an array`] };
  }
  if (original.length !== ordered.length) {
    errors.push(`${topicName}: length mismatch (orig=${original.length}, ordered=${ordered.length})`);
  }

  const keyOf = (q, idx) => String(q?.id || q?.quesId || q?.questionId || `idx_${idx}`);
  const origCounts = new Map();
  original.forEach((q, idx) => {
    const k = keyOf(q, idx);
    origCounts.set(k, (origCounts.get(k) || 0) + 1);
  });
  const ordCounts = new Map();
  ordered.forEach((q, idx) => {
    const k = keyOf(q, idx);
    ordCounts.set(k, (ordCounts.get(k) || 0) + 1);
  });

  if (origCounts.size !== ordCounts.size) {
    errors.push(`${topicName}: unique ID count mismatch (${origCounts.size} vs ${ordCounts.size})`);
  }
  for (const [k, cnt] of origCounts.entries()) {
    if (ordCounts.get(k) !== cnt) {
      errors.push(`${topicName}: question ${k} count changed (${cnt} -> ${ordCounts.get(k) || 0})`);
    }
  }

  let prevModelNumber = -Infinity;
  const closedClusters = new Set();
  let activeClusterKey = null;
  let prevStemType = -Infinity;
  let prevComplexity = -Infinity;
  let sawHardInCluster = false;

  for (let i = 0; i < ordered.length; i++) {
    const q = ordered[i];
    const mNum = typeof q.modelNumber === "number" ? q.modelNumber : q.modelOrder;
    if (!q.model || typeof mNum !== "number") {
      errors.push(`${topicName}[${i}]: missing model/modelNumber`);
    } else if (/[,&/]/.test(q.model)) {
      errors.push(`${topicName}[${i}]: merged model title with punctuation "${q.model}"`);
    }
    if (!q.methodSignature) {
      errors.push(`${topicName}[${i}]: missing methodSignature`);
    } else if (q.methodSignature.includes("/")) {
      errors.push(`${topicName}[${i}]: slash-bundled methodSignature "${q.methodSignature}"`);
    }
    if (q.methodLabel && q.methodLabel.includes("/")) {
      errors.push(`${topicName}[${i}]: slash-bundled methodLabel "${q.methodLabel}"`);
    }
    if (!DIFFICULTY_RANK[q.difficulty]) {
      errors.push(`${topicName}[${i}]: invalid difficulty "${q.difficulty}"`);
    }
    if (q.stemType !== 0 && q.stemType !== 1 && q.stemType !== 2) {
      errors.push(`${topicName}[${i}]: invalid stemType "${q.stemType}"`);
    }
    if (typeof q.complexityScore !== "number" || !Number.isFinite(q.complexityScore)) {
      errors.push(`${topicName}[${i}]: missing numeric complexityScore`);
    }

    if (mNum < prevModelNumber) {
      errors.push(`${topicName}[${i}]: modelNumber decreased (${prevModelNumber} -> ${mNum})`);
    }
    prevModelNumber = mNum;

    const clusterKey = `${mNum}::${q.methodSignature}`;
    if (clusterKey !== activeClusterKey) {
      if (closedClusters.has(clusterKey)) {
        errors.push(`${topicName}[${i}]: SPLIT methodSignature cluster "${clusterKey}"`);
      }
      if (activeClusterKey !== null) closedClusters.add(activeClusterKey);
      activeClusterKey = clusterKey;
      prevStemType = -Infinity;
      prevComplexity = -Infinity;
      sawHardInCluster = false;
    }

    if (q.stemType < prevStemType) {
      errors.push(
        `${topicName}[${i}]: stemType decreased in cluster "${clusterKey}" (${prevStemType} -> ${q.stemType})`
      );
    }
    if (q.stemType !== prevStemType) {
      prevComplexity = -Infinity;
    }
    prevStemType = q.stemType;

    if (q.complexityScore < prevComplexity) {
      errors.push(
        `${topicName}[${i}]: complexityScore out of order inside cluster "${clusterKey}" (${prevComplexity} -> ${q.complexityScore})`
      );
    }
    prevComplexity = q.complexityScore;

    if (sawHardInCluster && q.difficulty === "Easy") {
      errors.push(
        `${topicName}[${i}]: EASY question appeared after HARD question inside cluster "${clusterKey}"`
      );
    }
    if (q.difficulty === "Hard") {
      sawHardInCluster = true;
    }
  }

  return { ok: errors.length === 0, errors };
}

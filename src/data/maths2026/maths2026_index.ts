import type { Question, Raw2026QuestionInput } from "../../types/question";
import {
  assignSequential2026QuestionIds,
  extractShiftQuestionOrdinal,
  parse2026ShiftMeta,
} from "../cgl2026Shifts";
import { orderMathsQuestionsByModelAndDifficulty } from "../../utils/mathsModelOrdering.js";
import { MATHS_2026_BATCH_1A } from "./maths2026_batch1_a";
import { MATHS_2026_BATCH_1B } from "./maths2026_batch1_b";
import { MATHS_2026_BATCH_1C } from "./maths2026_batch1_c";
import { MATHS_2026_BATCH_1D } from "./maths2026_batch1_d";
import { MATHS_2026_BATCH_1E } from "./maths2026_batch1_e";
import { MATHS_2026_BATCH_1F } from "./maths2026_batch1_f";
import { MATHS_2026_BATCH_2A } from "./maths2026_batch2_a";
import { MATHS_2026_BATCH_2B } from "./maths2026_batch2_b";
import { MATHS_2026_BATCH_2C } from "./maths2026_batch2_c";
import { MATHS_2026_BATCH_2D } from "./maths2026_batch2_d";
import { MATHS_2026_BATCH_2E } from "./maths2026_batch2_e";
import { MATHS_2026_BATCH_3A } from "./maths2026_batch3_a";
import { MATHS_2026_BATCH_3B } from "./maths2026_batch3_b";
import { MATHS_2026_BATCH_3C } from "./maths2026_batch3_c";
import { MATHS_2026_BATCH_3D } from "./maths2026_batch3_d";
import { MATHS_2026_BATCH_3E } from "./maths2026_batch3_e";

export interface Maths2026TopicTarget {
  quizId: string;
  headingId: string;
  headingTitle: string;
  topicTitle: string;
}

export const CANONICAL_QUANT_TARGETS: Maths2026TopicTarget[] = [
  // I. Arithmetic
  { quizId: "default_quant_arithmetic_percentage", headingId: "arithmetic", headingTitle: "I. Arithmetic", topicTitle: "Percentage" },
  { quizId: "default_quant_arithmetic_ratio_proportion", headingId: "arithmetic", headingTitle: "I. Arithmetic", topicTitle: "Ratio & Proportion" },
  { quizId: "default_quant_arithmetic_averages", headingId: "arithmetic", headingTitle: "I. Arithmetic", topicTitle: "Averages" },
  { quizId: "default_quant_arithmetic_profit_loss", headingId: "arithmetic", headingTitle: "I. Arithmetic", topicTitle: "Profit & Loss" },
  { quizId: "default_quant_arithmetic_discount", headingId: "arithmetic", headingTitle: "I. Arithmetic", topicTitle: "Discount" },
  { quizId: "default_quant_arithmetic_simple_interest", headingId: "arithmetic", headingTitle: "I. Arithmetic", topicTitle: "Simple Interest" },
  { quizId: "default_quant_arithmetic_compound_interest", headingId: "arithmetic", headingTitle: "I. Arithmetic", topicTitle: "Compound Interest" },
  { quizId: "default_quant_arithmetic_partnership", headingId: "arithmetic", headingTitle: "I. Arithmetic", topicTitle: "Partnership" },
  { quizId: "default_quant_arithmetic_mixture_alligation", headingId: "arithmetic", headingTitle: "I. Arithmetic", topicTitle: "Mixture & Alligation" },
  { quizId: "default_quant_arithmetic_time_and_work", headingId: "arithmetic", headingTitle: "I. Arithmetic", topicTitle: "Time & Work" },
  { quizId: "default_quant_arithmetic_time_speed_distance", headingId: "arithmetic", headingTitle: "I. Arithmetic", topicTitle: "Time, Speed & Distance" },
  { quizId: "default_quant_arithmetic_pipes_cisterns_race", headingId: "arithmetic", headingTitle: "I. Arithmetic", topicTitle: "Pipes, Cistern, Race" },

  // II. Mensuration
  { quizId: "default_quant_mensuration_square", headingId: "mensuration", headingTitle: "II. Mensuration", topicTitle: "Square" },
  { quizId: "default_quant_mensuration_rectangle", headingId: "mensuration", headingTitle: "II. Mensuration", topicTitle: "Rectangle" },
  { quizId: "default_quant_mensuration_trapezium", headingId: "mensuration", headingTitle: "II. Mensuration", topicTitle: "Trapezium" },
  { quizId: "default_quant_mensuration_circle", headingId: "mensuration", headingTitle: "II. Mensuration", topicTitle: "Circle" },
  { quizId: "default_quant_mensuration_cube", headingId: "mensuration", headingTitle: "II. Mensuration", topicTitle: "Cube" },
  { quizId: "default_quant_mensuration_cuboid", headingId: "mensuration", headingTitle: "II. Mensuration", topicTitle: "Cuboid" },
  { quizId: "default_quant_mensuration_cylinder", headingId: "mensuration", headingTitle: "II. Mensuration", topicTitle: "Cylinder" },
  { quizId: "default_quant_mensuration_right_prism", headingId: "mensuration", headingTitle: "II. Mensuration", topicTitle: "Right Prism" },
  { quizId: "default_quant_mensuration_cone", headingId: "mensuration", headingTitle: "II. Mensuration", topicTitle: "Cone" },
  { quizId: "default_quant_mensuration_hemisphere", headingId: "mensuration", headingTitle: "II. Mensuration", topicTitle: "Hemisphere" },
  { quizId: "default_quant_mensuration_sphere", headingId: "mensuration", headingTitle: "II. Mensuration", topicTitle: "Sphere" },
  { quizId: "default_quant_mensuration_right_regular_pyramid", headingId: "mensuration", headingTitle: "II. Mensuration", topicTitle: "Right Regular Pyramid" },

  // III. Geometry
  { quizId: "default_quant_geometry_triangles", headingId: "geometry", headingTitle: "III. Geometry", topicTitle: "Triangle" },
  { quizId: "default_quant_geometry_congruence_similarity", headingId: "geometry", headingTitle: "III. Geometry", topicTitle: "Congruence & Similarity" },
  { quizId: "default_quant_geometry_quadrilaterals", headingId: "geometry", headingTitle: "III. Geometry", topicTitle: "Quadrilaterals" },
  { quizId: "default_quant_geometry_regular_polygons", headingId: "geometry", headingTitle: "III. Geometry", topicTitle: "Regular Polygons" },
  { quizId: "default_quant_geometry_circle_and_chords", headingId: "geometry", headingTitle: "III. Geometry", topicTitle: "Circle & Chords" },
  { quizId: "default_quant_geometry_tangents", headingId: "geometry", headingTitle: "III. Geometry", topicTitle: "Tangents" },

  // IV. Trigonometry
  { quizId: "default_quant_trigonometry_trigonometric_ratios", headingId: "trigonometry", headingTitle: "IV. Trigonometry", topicTitle: "Trigonometric Ratios" },
  { quizId: "default_quant_trigonometry_complementary_angles", headingId: "trigonometry", headingTitle: "IV. Trigonometry", topicTitle: "Complementary Angles" },
  { quizId: "default_quant_trigonometry_standard_identities", headingId: "trigonometry", headingTitle: "IV. Trigonometry", topicTitle: "Standard Identities" },
  { quizId: "default_quant_trigonometry_degree_radian_measures", headingId: "trigonometry", headingTitle: "IV. Trigonometry", topicTitle: "Degree & Radian Measure" },
  { quizId: "default_quant_trigonometry_heights_distances", headingId: "trigonometry", headingTitle: "IV. Trigonometry", topicTitle: "Heights & Distances" },

  // V. Number System
  { quizId: "default_quant_number_system_whole_numbers_rationals", headingId: "number-system", headingTitle: "V. Number System", topicTitle: "Computation of Whole Numbers & Rationals" },
  { quizId: "default_quant_number_system_decimals", headingId: "number-system", headingTitle: "V. Number System", topicTitle: "Decimals" },
  { quizId: "default_quant_number_system_fraction", headingId: "number-system", headingTitle: "V. Number System", topicTitle: "Fraction" },
  { quizId: "default_quant_number_system_simplification", headingId: "number-system", headingTitle: "V. Number System", topicTitle: "Simplification" },
  { quizId: "default_quant_number_system_hcf_lcm_series_proportionality", headingId: "number-system", headingTitle: "V. Number System", topicTitle: "HCF, LCM, Series & Proportionality" },
  { quizId: "default_quant_number_system_squares_cubes", headingId: "number-system", headingTitle: "V. Number System", topicTitle: "Squares & Cubes" },

  // VI. Algebra
  { quizId: "default_quant_algebra_algebraic_identities", headingId: "algebra", headingTitle: "VI. Algebra", topicTitle: "Algebraic Identities" },
  { quizId: "default_quant_algebra_surds", headingId: "algebra", headingTitle: "VI. Algebra", topicTitle: "Surds" },
  { quizId: "default_quant_algebra_graph_of_linear_equations", headingId: "algebra", headingTitle: "VI. Algebra", topicTitle: "Graph of Linear Equations" },
  { quizId: "default_quant_algebra_coordinate_geometry", headingId: "algebra", headingTitle: "VI. Algebra", topicTitle: "Coordinate Geometry" },

  // VII. Data Interpretation
  { quizId: "default_quant_di_bar_graph", headingId: "data-interpretation", headingTitle: "VII. Data Interpretation", topicTitle: "Bar Graph" },
  { quizId: "default_quant_di_histogram", headingId: "data-interpretation", headingTitle: "VII. Data Interpretation", topicTitle: "Histogram" },
  { quizId: "default_quant_di_pie_chart", headingId: "data-interpretation", headingTitle: "VII. Data Interpretation", topicTitle: "Pie Chart" },
  { quizId: "default_quant_di_frequency_polygon", headingId: "data-interpretation", headingTitle: "VII. Data Interpretation", topicTitle: "Frequency Polygon & Line Graph" },

  // VIII. Miscellaneous
  { quizId: "default_quant_higher_set_theory_cardinality", headingId: "quant-miscellaneous", headingTitle: "VIII. Miscellaneous", topicTitle: "Set Theory & Cardinality" },
  { quizId: "default_quant_higher_real_analysis", headingId: "quant-miscellaneous", headingTitle: "VIII. Miscellaneous", topicTitle: "Real Analysis & Topology" },
  { quizId: "default_quant_higher_abstract_algebra", headingId: "quant-miscellaneous", headingTitle: "VIII. Miscellaneous", topicTitle: "Abstract Algebra & Field Theory" },
];

const TARGET_BY_QUIZ_ID = new Map<string, Maths2026TopicTarget>(
  CANONICAL_QUANT_TARGETS.map((t) => [t.quizId, t])
);

const DEFAULT_HEADING_FALLBACK: Record<string, string> = {
  arithmetic: "default_quant_arithmetic_percentage",
  mensuration: "default_quant_mensuration_circle",
  geometry: "default_quant_geometry_triangles",
  trigonometry: "default_quant_trigonometry_standard_identities",
  "number-system": "default_quant_number_system_whole_numbers_rationals",
  algebra: "default_quant_algebra_algebraic_identities",
  "data-interpretation": "default_quant_di_bar_graph",
  "quant-miscellaneous": "default_quant_higher_set_theory_cardinality",
  "set-theory-higher-math": "default_quant_higher_set_theory_cardinality",
};

function normText(str: string | undefined): string {
  return String(str || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "")
    .replace(/s$/, "");
}

const TARGET_BY_NORM_TOPIC = new Map<string, Maths2026TopicTarget>(
  CANONICAL_QUANT_TARGETS.map((t) => [normText(t.topicTitle), t])
);

// Explicit alias map for slight wording differences across stubs/batches/syllabus
const TOPIC_ALIAS_TO_QUIZ_ID: Record<string, string> = {
  [normText("Pipes, Cisterns & Race")]: "default_quant_arithmetic_pipes_cisterns_race",
  [normText("Pipes, Cistern, Race")]: "default_quant_arithmetic_pipes_cisterns_race",
  [normText("Time, Speed and Distance")]: "default_quant_arithmetic_time_speed_distance",
  [normText("Time, Speed & Distance")]: "default_quant_arithmetic_time_speed_distance",
  [normText("Time and Work")]: "default_quant_arithmetic_time_and_work",
  [normText("Time & Work")]: "default_quant_arithmetic_time_and_work",
  [normText("Profit and Loss")]: "default_quant_arithmetic_profit_loss",
  [normText("Profit & Loss")]: "default_quant_arithmetic_profit_loss",
  [normText("Ratio and Proportion")]: "default_quant_arithmetic_ratio_proportion",
  [normText("Ratio & Proportion")]: "default_quant_arithmetic_ratio_proportion",
  [normText("Triangles")]: "default_quant_geometry_triangles",
  [normText("Triangle")]: "default_quant_geometry_triangles",
  [normText("Circle and Chords")]: "default_quant_geometry_circle_and_chords",
  [normText("Circle & Chords")]: "default_quant_geometry_circle_and_chords",
  [normText("Degree and Radian Measures")]: "default_quant_trigonometry_degree_radian_measures",
  [normText("Degree & Radian Measures")]: "default_quant_trigonometry_degree_radian_measures",
  [normText("Degree & Radian Measure")]: "default_quant_trigonometry_degree_radian_measures",
  [normText("Cube")]: "default_quant_mensuration_cube",
  [normText("Cuboid")]: "default_quant_mensuration_cuboid",
  [normText("Fraction")]: "default_quant_number_system_fraction",
  [normText("Fractions")]: "default_quant_number_system_fraction",
  [normText("Simplification")]: "default_quant_number_system_simplification",
  [normText("Whole Numbers & Rationals")]: "default_quant_number_system_whole_numbers_rationals",
  [normText("Computation of Whole Numbers & Rationals")]: "default_quant_number_system_whole_numbers_rationals",
  [normText("Bar Diagram")]: "default_quant_di_bar_graph",
  [normText("Bar Graph")]: "default_quant_di_bar_graph",
  [normText("Histogram")]: "default_quant_di_histogram",
  [normText("Pie Chart")]: "default_quant_di_pie_chart",
  [normText("Frequency Polygon")]: "default_quant_di_frequency_polygon",
  [normText("Frequency Polygon & Line Graph")]: "default_quant_di_frequency_polygon",
  [normText("Line Graph")]: "default_quant_di_frequency_polygon",
  [normText("Set Theory & Cardinality")]: "default_quant_higher_set_theory_cardinality",
  [normText("Set Theory and Cardinality")]: "default_quant_higher_set_theory_cardinality",
  [normText("Set Theory")]: "default_quant_higher_set_theory_cardinality",
  [normText("Cardinality")]: "default_quant_higher_set_theory_cardinality",
  [normText("Real Analysis & Topology")]: "default_quant_higher_real_analysis",
  [normText("Real Analysis and Topology")]: "default_quant_higher_real_analysis",
  [normText("Real Analysis / Topology")]: "default_quant_higher_real_analysis",
  [normText("Real Analysis/Topology")]: "default_quant_higher_real_analysis",
  [normText("Real Analysis & Number Systems")]: "default_quant_higher_real_analysis",
  [normText("Real Analysis and Number Systems")]: "default_quant_higher_real_analysis",
  [normText("Real Analysis")]: "default_quant_higher_real_analysis",
  [normText("Topology")]: "default_quant_higher_real_analysis",
  [normText("Abstract Algebra & Field Theory")]: "default_quant_higher_abstract_algebra",
  [normText("Abstract Algebra and Field Theory")]: "default_quant_higher_abstract_algebra",
  [normText("Abstract Algebra / Field Theory")]: "default_quant_higher_abstract_algebra",
  [normText("Abstract Algebra")]: "default_quant_higher_abstract_algebra",
  [normText("Field Theory")]: "default_quant_higher_abstract_algebra",
};

// Verified 2026 split sets for Cube vs Cuboid and Fraction vs Simplification
const MATHS_2026_CUBE_QUESTION_IDS = new Set([
  "1OS1.Q2",
  "13OS3.Q8",
  "14OS1.Q6",
  "15OS2.Q8",
  "15OS3.Q8",
  "23OS3.Q5",
  "24OS3.Q5",
  "27OS1.Q2",
]);

const MATHS_2026_FRACTION_QUESTION_IDS = new Set([
  "1OS3.Q11",
  "6OS2.Q7",
  "16OS1.Q4",
  "28OS2.Q7",
  "28OS2.Q23",
  "28OS3.Q1",
]);

// Verified expert recategorization: place cross-shape Mensuration questions under the final target shape asked
const MATHS_2026_TOPIC_OVERRIDES: Record<string, string> = {
  // Final question asks about Cylinder (height / water level rise / radius relation)
  "13OS1.Q14": "default_quant_mensuration_cylinder",
  "12OS3.Q1": "default_quant_mensuration_cylinder",
  "7OS2.Q15": "default_quant_mensuration_cylinder",
  "9OS2.Q15": "default_quant_mensuration_cylinder",
  // Final question asks about Cone (count of cones / height of cone)
  "10OS1.Q14": "default_quant_mensuration_cone",
  "14OS2.Q13": "default_quant_mensuration_cone",
  // Final question asks about Sphere (count of small spheres / inscribed sphere radius / sphere volume outside bowl)
  "8OS1.Q16": "default_quant_mensuration_sphere",
  "5OS3.Q9": "default_quant_mensuration_sphere",
  "6OS2.Q19": "default_quant_mensuration_sphere",
  // Final question asks about Cube (how many cubes packed/arranged)
  "30SS3.Q9": "default_quant_mensuration_cube",
  "6OS3.Q9": "default_quant_mensuration_cube",
  // Final question asks about Regular Polygons (area/perimeter/count of regular hexagon or pentagon)
  "9OS2.Q7": "default_quant_geometry_regular_polygons",
  "10OS2.Q6": "default_quant_geometry_regular_polygons",
  "13OS1.Q6": "default_quant_geometry_regular_polygons",
  "12OS2.Q11": "default_quant_geometry_regular_polygons",
};

export function resolveMaths2026TopicTarget(input: {
  targetQuizId?: string;
  headingId?: string;
  topic?: string;
  subTopic?: string;
  questionId?: string;
  questionText?: string;
}): Maths2026TopicTarget {
  // 0a. Expert cross-shape Mensuration overrides (categorized by final asked target shape)
  if (input.questionId && MATHS_2026_TOPIC_OVERRIDES[input.questionId]) {
    const overrideId = MATHS_2026_TOPIC_OVERRIDES[input.questionId];
    if (TARGET_BY_QUIZ_ID.has(overrideId)) {
      return TARGET_BY_QUIZ_ID.get(overrideId)!;
    }
  }

  // 0b. Handle split Cube vs Cuboid & Fraction vs Simplification regardless of whether batch used targetQuizId or topic
  if (input.questionId && MATHS_2026_CUBE_QUESTION_IDS.has(input.questionId)) {
    return TARGET_BY_QUIZ_ID.get("default_quant_mensuration_cube")!;
  }
  if (input.questionId && MATHS_2026_FRACTION_QUESTION_IDS.has(input.questionId)) {
    return TARGET_BY_QUIZ_ID.get("default_quant_number_system_fraction")!;
  }
  const rawNormTopic = normText(input.topic);
  if (
    input.targetQuizId === "default_quant_number_system_fractions_simplification" ||
    rawNormTopic === normText("Fraction & Simplification") ||
    rawNormTopic === normText("Fractions & Simplification")
  ) {
    return TARGET_BY_QUIZ_ID.get("default_quant_number_system_simplification")!;
  }

  // 1. Explicit targetQuizId
  if (input.targetQuizId && TARGET_BY_QUIZ_ID.has(input.targetQuizId)) {
    return TARGET_BY_QUIZ_ID.get(input.targetQuizId)!;
  }

  // 2. Direct normalized topic match or explicit alias match
  const normTopic = normText(input.topic);
  if (normTopic) {
    if (TARGET_BY_NORM_TOPIC.has(normTopic)) {
      return TARGET_BY_NORM_TOPIC.get(normTopic)!;
    }
    const aliasQuizId = TOPIC_ALIAS_TO_QUIZ_ID[normTopic];
    if (aliasQuizId && TARGET_BY_QUIZ_ID.has(aliasQuizId)) {
      return TARGET_BY_QUIZ_ID.get(aliasQuizId)!;
    }
  }

  // 3. Heading-scoped fallback
  const hId = String(input.headingId || "").trim().toLowerCase();
  if (hId && DEFAULT_HEADING_FALLBACK[hId] && TARGET_BY_QUIZ_ID.has(DEFAULT_HEADING_FALLBACK[hId])) {
    return TARGET_BY_QUIZ_ID.get(DEFAULT_HEADING_FALLBACK[hId])!;
  }

  return TARGET_BY_QUIZ_ID.get("default_quant_arithmetic_percentage")!;
}

/**
 * Single Source of Truth for all SSC CGL 2026 Tier 1 Quantitative Aptitude (Maths) Questions.
 * Batch 1 (1A–1F): 434 questions across Shifts 1–18 (30SS2 through 9OS1 Q1–Q9).
 * Batch 2 (2A–2E): 386 questions across 9OS1 Q10–Q25 through 15OS1 Q1–Q20.
 * Batch 3 (3A–3E): 505 questions across 15OS1 Q21–Q25 through 28OS3 Q1–Q25.
 * Combined Total: 1,325 verified questions across all 53 shifts.
 */
function buildMasterMaths2026Dataset() {
  const combinedRaw: Raw2026QuestionInput[] = [
    ...MATHS_2026_BATCH_1A,
    ...MATHS_2026_BATCH_1B,
    ...MATHS_2026_BATCH_1C,
    ...MATHS_2026_BATCH_1D,
    ...MATHS_2026_BATCH_1E,
    ...MATHS_2026_BATCH_1F,
    ...MATHS_2026_BATCH_2A,
    ...MATHS_2026_BATCH_2B,
    ...MATHS_2026_BATCH_2C,
    ...MATHS_2026_BATCH_2D,
    ...MATHS_2026_BATCH_2E,
    ...MATHS_2026_BATCH_3A,
    ...MATHS_2026_BATCH_3B,
    ...MATHS_2026_BATCH_3C,
    ...MATHS_2026_BATCH_3D,
    ...MATHS_2026_BATCH_3E,
  ];

  const normalized = assignSequential2026QuestionIds(combinedRaw, "maths", "quant");

  const byQuizId = new Map<string, Question[]>();
  const byShiftCode = new Map<string, Question[]>();
  const enrichedQuestions: Question[] = [];

  for (let i = 0; i < normalized.length; i++) {
    const q = normalized[i];
    const raw = combinedRaw[i];
    const target = resolveMaths2026TopicTarget({
      targetQuizId: raw?.targetQuizId,
      headingId: raw?.headingId || q.heading_id,
      topic: raw?.topic || q.topic,
      subTopic: raw?.subTopic || q.subTopic,
      questionId: q.questionId,
      questionText: q.question,
    });

    const enriched: Question & { quizId?: string; heading?: string } = {
      ...q,
      subject_id: "quant",
      heading_id: target.headingId,
      heading: target.headingTitle,
      topic: target.topicTitle,
      quizId: target.quizId,
    };

    enrichedQuestions.push(enriched);

    if (!byQuizId.has(target.quizId)) {
      byQuizId.set(target.quizId, []);
    }
    byQuizId.get(target.quizId)!.push(enriched);

    const sCode = enriched.shiftCode || "";
    if (sCode) {
      if (!byShiftCode.has(sCode)) {
        byShiftCode.set(sCode, []);
      }
      byShiftCode.get(sCode)!.push(enriched);
    }
  }

  const orderedById = new Map<string, Question>();
  for (const [quizId, list] of byQuizId.entries()) {
    const target = TARGET_BY_QUIZ_ID.get(quizId);
    const ordered = orderMathsQuestionsByModelAndDifficulty(list, target?.topicTitle || "");
    byQuizId.set(quizId, ordered);
    for (const item of ordered) {
      orderedById.set(item.id, item);
    }
  }

  for (let i = 0; i < enrichedQuestions.length; i++) {
    const tagged = orderedById.get(enrichedQuestions[i].id);
    if (tagged) {
      enrichedQuestions[i] = tagged;
    }
  }

  for (const [sCode, list] of byShiftCode.entries()) {
    const taggedShift = list.map((q) => orderedById.get(q.id) || q);
    taggedShift.sort((a, b) => extractShiftQuestionOrdinal(a.questionId) - extractShiftQuestionOrdinal(b.questionId));
    byShiftCode.set(sCode, taggedShift);
  }

  return {
    questions: enrichedQuestions,
    byQuizId,
    byShiftCode,
  };
}

const MASTER_MATHS_2026 = buildMasterMaths2026Dataset();

export const MATHS_2026_QUESTIONS: Question[] = MASTER_MATHS_2026.questions;

export function getMaths2026QuestionsByQuizId(quizId: string | undefined): Question[] {
  if (!quizId) return [];
  return MASTER_MATHS_2026.byQuizId.get(quizId) || [];
}

export function getMaths2026QuestionsByTopic(params: {
  quizId?: string;
  topicTitle?: string;
  headingId?: string;
}): Question[] {
  if (params.quizId && MASTER_MATHS_2026.byQuizId.has(params.quizId)) {
    return MASTER_MATHS_2026.byQuizId.get(params.quizId)!;
  }
  if (params.topicTitle) {
    const target = resolveMaths2026TopicTarget({
      topic: params.topicTitle,
      headingId: params.headingId,
    });
    const normParam = normText(params.topicTitle);
    const aliasId = TOPIC_ALIAS_TO_QUIZ_ID[normParam];
    if (
      (!params.headingId || target.headingId === params.headingId) &&
      (normText(target.topicTitle) === normParam || aliasId === target.quizId)
    ) {
      return MASTER_MATHS_2026.byQuizId.get(target.quizId) || [];
    }
  }
  return [];
}

export function getMaths2026CountByTopic(params: {
  quizId?: string;
  topicTitle?: string;
  headingId?: string;
}): number {
  return getMaths2026QuestionsByTopic(params).length;
}

export function getMaths2026QuestionsByShift(shiftCodeOrLabel: string | undefined): Question[] {
  if (!shiftCodeOrLabel) return [];
  const direct = String(shiftCodeOrLabel).trim().toUpperCase();
  if (MASTER_MATHS_2026.byShiftCode.has(direct)) {
    return MASTER_MATHS_2026.byShiftCode.get(direct)!;
  }
  const meta = parse2026ShiftMeta(shiftCodeOrLabel);
  if (meta && MASTER_MATHS_2026.byShiftCode.has(meta.shiftCode)) {
    return MASTER_MATHS_2026.byShiftCode.get(meta.shiftCode)!;
  }
  return [];
}

export function getMaths2026TotalCount(): number {
  return MATHS_2026_QUESTIONS.length;
}

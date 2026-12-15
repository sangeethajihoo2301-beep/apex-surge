import type { Question, Raw2026QuestionInput } from "../../types/question";
import {
  assignSequential2026QuestionIds,
  CGL_2026_SHIFT_MAP,
  extractShiftQuestionOrdinal,
  parse2026ShiftMeta,
} from "../cgl2026Shifts";
import { GK_2026_BATCH_1 } from "./gk2026_batch1";
import { GK_2026_BATCH_2 } from "./gk2026_batch2";
import { GK_2026_BATCH_3 } from "./gk2026_batch3";
import { GK_2026_BATCH_4 } from "./gk2026_batch4";
import { GK_2026_BATCH_5 } from "./gk2026_batch5";

export interface Gk2026TopicTarget {
  quizId: string;
  headingId: string;
  headingTitle: string;
  topicTitle: string;
}

const CANONICAL_GA_TARGETS: Gk2026TopicTarget[] = [
  // I. Static GK
  { quizId: "default_ga_static_sports", headingId: "static-gk", headingTitle: "I. Static GK", topicTitle: "Sports Facts" },
  { quizId: "default_ga_static_dances", headingId: "static-gk", headingTitle: "I. Static GK", topicTitle: "Dances" },
  { quizId: "default_ga_static_music_gharanas", headingId: "static-gk", headingTitle: "I. Static GK", topicTitle: "Indian Music, Instruments & Gharanas" },
  { quizId: "default_ga_static_festivals_fairs", headingId: "static-gk", headingTitle: "I. Static GK", topicTitle: "Festivals & Fairs" },
  { quizId: "default_ga_static_temples_monuments", headingId: "static-gk", headingTitle: "I. Static GK", topicTitle: "Temples & Monuments" },
  { quizId: "default_ga_static_books_authors", headingId: "static-gk", headingTitle: "I. Static GK", topicTitle: "Books & Authors" },
  { quizId: "default_ga_static_organizations", headingId: "static-gk", headingTitle: "I. Static GK", topicTitle: "International & National Organizations" },
  { quizId: "default_ga_static_awards_honours", headingId: "static-gk", headingTitle: "I. Static GK", topicTitle: "Awards & Honours" },

  // II. Indian Economy
  { quizId: "default_ga_econ_basics", headingId: "indian-economy", headingTitle: "II. Indian Economy", topicTitle: "Basics of Economy" },
  { quizId: "default_ga_econ_demand_supply", headingId: "indian-economy", headingTitle: "II. Indian Economy", topicTitle: "Demand & Supply" },
  { quizId: "default_ga_econ_national_income", headingId: "indian-economy", headingTitle: "II. Indian Economy", topicTitle: "National Income" },
  { quizId: "default_ga_econ_budget_taxation", headingId: "indian-economy", headingTitle: "II. Indian Economy", topicTitle: "Budget & Taxation" },
  { quizId: "default_ga_econ_monetary_policy", headingId: "indian-economy", headingTitle: "II. Indian Economy", topicTitle: "Monetary Policy" },
  { quizId: "default_ga_econ_money_banking", headingId: "indian-economy", headingTitle: "II. Indian Economy", topicTitle: "Money & Banking" },
  { quizId: "default_ga_econ_bop_trade", headingId: "indian-economy", headingTitle: "II. Indian Economy", topicTitle: "Balance of Payments, Poverty & International Trade" },
  { quizId: "default_ga_econ_five_year_plans", headingId: "indian-economy", headingTitle: "II. Indian Economy", topicTitle: "Five-Year Plans & Industrial Policy" },

  // III. Ancient History
  { quizId: "default_ga_ancient_history_prehistoric_ivc", headingId: "ancient-history", headingTitle: "III. Ancient History", topicTitle: "Prehistoric Period & Indus Valley Civilization" },
  { quizId: "default_ga_ancient_history_vedic_culture", headingId: "ancient-history", headingTitle: "III. Ancient History", topicTitle: "Vedic Culture" },
  { quizId: "default_ga_ancient_history_mahajanapadas_mauryan", headingId: "ancient-history", headingTitle: "III. Ancient History", topicTitle: "Mahajanapadas, Mauryan & Post-Mauryan Empire" },
  { quizId: "default_ga_ancient_history_gupta_empire", headingId: "ancient-history", headingTitle: "III. Ancient History", topicTitle: "Gupta Empire" },
  { quizId: "default_ga_ancient_history_sangam_age", headingId: "ancient-history", headingTitle: "III. Ancient History", topicTitle: "Ancient South India & Sangam Age" },
  { quizId: "default_ga_ancient_history_buddhism_jainism", headingId: "ancient-history", headingTitle: "III. Ancient History", topicTitle: "Buddhism & Jainism" },

  // IV. Medieval History
  { quizId: "default_ga_medieval_early_kingdoms", headingId: "medieval-history", headingTitle: "IV. Medieval History", topicTitle: "Early Medieval Kingdoms" },
  { quizId: "default_ga_medieval_delhi_sultanate", headingId: "medieval-history", headingTitle: "IV. Medieval History", topicTitle: "Delhi Sultanate" },
  { quizId: "default_ga_medieval_mughal_sur", headingId: "medieval-history", headingTitle: "IV. Medieval History", topicTitle: "Mughal Empire & Sur Dynasty" },
  { quizId: "default_ga_medieval_vijayanagara_bahmani", headingId: "medieval-history", headingTitle: "IV. Medieval History", topicTitle: "Vijayanagara & Bahmani Kingdom" },
  { quizId: "default_ga_medieval_maratha_empire", headingId: "medieval-history", headingTitle: "IV. Medieval History", topicTitle: "Maratha Empire" },
  { quizId: "default_ga_medieval_bhakti_sufi", headingId: "medieval-history", headingTitle: "IV. Medieval History", topicTitle: "Bhakti & Sufi Movement" },

  // V. Modern History
  { quizId: "default_ga_modern_expansion", headingId: "modern-history", headingTitle: "V. Modern History", topicTitle: "Advent of Europeans & British Expansion" },
  { quizId: "default_ga_modern_administration", headingId: "modern-history", headingTitle: "V. Modern History", topicTitle: "British Administration & Economic Policy" },
  { quizId: "default_ga_modern_revolt_1857", headingId: "modern-history", headingTitle: "V. Modern History", topicTitle: "Revolt of 1857" },
  { quizId: "default_ga_modern_social_reforms", headingId: "modern-history", headingTitle: "V. Modern History", topicTitle: "Social & Religious Reforms" },
  { quizId: "default_ga_modern_freedom_struggle", headingId: "modern-history", headingTitle: "V. Modern History", topicTitle: "Freedom Struggle" },
  { quizId: "default_ga_modern_tribal_peasant", headingId: "modern-history", headingTitle: "V. Modern History", topicTitle: "Tribal & Peasant Movements" },
  { quizId: "default_ga_modern_post_independence", headingId: "modern-history", headingTitle: "V. Modern History", topicTitle: "Post-Independence India" },

  // VI. Geography
  { quizId: "default_ga_geo_solar_earth_world", headingId: "geography", headingTitle: "VI. Geography", topicTitle: "Solar System, Earth's Interior & World Geography" },
  { quizId: "default_ga_geo_geomorphology_landforms", headingId: "geography", headingTitle: "VI. Geography", topicTitle: "Geomorphology & Landforms" },
  { quizId: "default_ga_geo_atmosphere_winds_oceans_monsoon_climate", headingId: "geography", headingTitle: "VI. Geography", topicTitle: "Atmosphere, Winds, Ocean, Monsoon & Climate" },
  { quizId: "default_ga_geo_india_location_himalayas", headingId: "geography", headingTitle: "VI. Geography", topicTitle: "India & Its Location, Himalayas" },
  { quizId: "default_ga_geo_northern_plains_peninsular_plateau_dams", headingId: "geography", headingTitle: "VI. Geography", topicTitle: "Northern Plains, Peninsular Plateau, Dams & Waterfalls" },
  { quizId: "default_ga_geo_forests_grasslands_parks", headingId: "geography", headingTitle: "VI. Geography", topicTitle: "Forests, Grasslands & National Parks" },
  { quizId: "default_ga_geo_soil_agriculture_minerals", headingId: "geography", headingTitle: "VI. Geography", topicTitle: "Soil, Agriculture & Mineral Resources" },
  { quizId: "default_ga_geo_transport", headingId: "geography", headingTitle: "VI. Geography", topicTitle: "Transport" },
  { quizId: "default_ga_geo_demographics", headingId: "geography", headingTitle: "VI. Geography", topicTitle: "Demographics" },

  // VII. Indian Polity
  { quizId: "default_ga_polity_making_features_preamble", headingId: "indian-polity", headingTitle: "VII. Indian Polity", topicTitle: "Making, Features, Preamble & Sources of the Constitution" },
  { quizId: "default_ga_polity_fundamental_rights_dpsp_duties", headingId: "indian-polity", headingTitle: "VII. Indian Polity", topicTitle: "Fundamental Rights, DPSPs & Fundamental Duties" },
  { quizId: "default_ga_polity_union_territory_citizenship", headingId: "indian-polity", headingTitle: "VII. Indian Polity", topicTitle: "Union Territory & Citizenship" },
  { quizId: "default_ga_polity_union_executive", headingId: "indian-polity", headingTitle: "VII. Indian Polity", topicTitle: "President, Vice President & Council of Ministers" },
  { quizId: "default_ga_polity_parliament", headingId: "indian-polity", headingTitle: "VII. Indian Polity", topicTitle: "Parliament" },
  { quizId: "default_ga_polity_state_legislature_local_gov", headingId: "indian-polity", headingTitle: "VII. Indian Polity", topicTitle: "State Legislature & Local Government" },
  { quizId: "default_ga_polity_judiciary", headingId: "indian-polity", headingTitle: "VII. Indian Polity", topicTitle: "Supreme Court & High Court" },
  { quizId: "default_ga_polity_bodies", headingId: "indian-polity", headingTitle: "VII. Indian Polity", topicTitle: "Constitutional & Non-Constitutional Bodies" },
  { quizId: "default_ga_polity_emergency_amendments", headingId: "indian-polity", headingTitle: "VII. Indian Polity", topicTitle: "Emergency & Constitutional Amendments" },
  { quizId: "default_ga_polity_important_acts_criminal_laws", headingId: "indian-polity", headingTitle: "VII. Indian Polity", topicTitle: "Important Acts & New Laws" },

  // VIII. Environment & Ecology
  { quizId: "default_environment_basics", headingId: "environment", headingTitle: "VIII. Environment & Ecology", topicTitle: "Basics of Environment" },
  { quizId: "default_environment_biodiversity_conservation", headingId: "environment", headingTitle: "VIII. Environment & Ecology", topicTitle: "Biodiversity & Conservation" },
  { quizId: "default_environment_govt_schemes_initiatives", headingId: "environment", headingTitle: "VIII. Environment & Ecology", topicTitle: "Government Schemes & International Initiatives" },

  // IX. Biology
  { quizId: "default_biology_cell", headingId: "biology", headingTitle: "IX. Biology", topicTitle: "Cell" },
  { quizId: "default_biology_botany_plant_kingdom", headingId: "biology", headingTitle: "IX. Biology", topicTitle: "Botany, Plant Physiology & Kingdom" },
  { quizId: "default_biology_human_physiology", headingId: "biology", headingTitle: "IX. Biology", topicTitle: "Human Anatomy & Physiology" },
  { quizId: "default_biology_diseases_nutrients", headingId: "biology", headingTitle: "IX. Biology", topicTitle: "Diseases, Nutrients & Enzymes" },
  { quizId: "default_biology_genetics_evolution", headingId: "biology", headingTitle: "IX. Biology", topicTitle: "Genetics, Heredity & Evolution" },

  // X. Chemistry
  { quizId: "default_chemistry_general_applied", headingId: "chemistry", headingTitle: "X. Chemistry", topicTitle: "General & Applied Chemistry" },

  // XI. Physics
  { quizId: "default_physics_motion", headingId: "physics", headingTitle: "XI. Physics", topicTitle: "Motion" },
  { quizId: "default_physics_force_laws", headingId: "physics", headingTitle: "XI. Physics", topicTitle: "Force & Laws of Motion" },
  { quizId: "default_physics_gravitation_work_energy", headingId: "physics", headingTitle: "XI. Physics", topicTitle: "Gravitation, Work, Energy & Power" },
  { quizId: "default_physics_sound", headingId: "physics", headingTitle: "XI. Physics", topicTitle: "Sound" },
  { quizId: "default_physics_reflection_refraction", headingId: "physics", headingTitle: "XI. Physics", topicTitle: "Reflection & Refraction" },
  { quizId: "default_physics_human_eye_electricity", headingId: "physics", headingTitle: "XI. Physics", topicTitle: "Human Eye, Vision & Electricity" },
  { quizId: "default_physics_heat_thermodynamics", headingId: "physics", headingTitle: "XI. Physics", topicTitle: "Heat & Thermodynamics" },
  { quizId: "default_physics_modern_nuclear", headingId: "physics", headingTitle: "XI. Physics", topicTitle: "Modern & Nuclear Physics" },

  // XII. Current Affairs
  { quizId: "default_ga_ca_govt_schemes", headingId: "current-affairs", headingTitle: "XII. Current Affairs", topicTitle: "Government Schemes" },
  { quizId: "default_ga_ca_defence", headingId: "current-affairs", headingTitle: "XII. Current Affairs", topicTitle: "Defence" },
  { quizId: "default_ga_ca_appointments", headingId: "current-affairs", headingTitle: "XII. Current Affairs", topicTitle: "Appointments" },
  { quizId: "default_ga_ca_international_news", headingId: "current-affairs", headingTitle: "XII. Current Affairs", topicTitle: "International News" },
  { quizId: "default_ga_ca_sports", headingId: "current-affairs", headingTitle: "XII. Current Affairs", topicTitle: "Sports CA" },
  { quizId: "default_ga_ca_national_state_news", headingId: "current-affairs", headingTitle: "XII. Current Affairs", topicTitle: "National & State News" },
  { quizId: "default_ga_ca_science_tech", headingId: "current-affairs", headingTitle: "XII. Current Affairs", topicTitle: "Science & Technology" },
  { quizId: "default_ga_ca_reports_rankings", headingId: "current-affairs", headingTitle: "XII. Current Affairs", topicTitle: "Reports & Rankings" },
  { quizId: "default_ga_ca_important_bills_misc", headingId: "current-affairs", headingTitle: "XII. Current Affairs", topicTitle: "Important Bills & Acts" },

  // XIII. Miscellaneous
  { quizId: "default_ga_misc_general", headingId: "ga-miscellaneous", headingTitle: "XIII. Miscellaneous", topicTitle: "Miscellaneous GK" },
];

const TARGET_BY_QUIZ_ID = new Map<string, Gk2026TopicTarget>(
  CANONICAL_GA_TARGETS.map((t) => [t.quizId, t])
);

const DEFAULT_HEADING_FALLBACK: Record<string, string> = {
  "static-gk": "default_ga_static_organizations",
  "indian-economy": "default_ga_econ_basics",
  "ancient-history": "default_ga_ancient_history_prehistoric_ivc",
  "medieval-history": "default_ga_medieval_early_kingdoms",
  "modern-history": "default_ga_modern_freedom_struggle",
  geography: "default_ga_geo_india_location_himalayas",
  "indian-polity": "default_ga_polity_making_features_preamble",
  environment: "default_environment_basics",
  biology: "default_biology_human_physiology",
  chemistry: "default_chemistry_general_applied",
  physics: "default_physics_motion",
  "current-affairs": "default_ga_ca_national_state_news",
  "ga-miscellaneous": "default_ga_misc_general",
};

function normText(str: string | undefined): string {
  return String(str || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "")
    .replace(/s$/, "");
}

const TARGET_BY_NORM_TOPIC = new Map<string, Gk2026TopicTarget>(
  CANONICAL_GA_TARGETS.map((t) => [normText(t.topicTitle), t])
);

/**
 * Resolves any 2026 G.K. question's `topic`, `subTopic`, `headingId`, or `targetQuizId`
 * into one canonical GA syllabus topic so zero questions are ever orphaned.
 */
export function resolveGk2026TopicTarget(
  input: Pick<Raw2026QuestionInput, "topic" | "subTopic" | "headingId" | "targetQuizId">
): Gk2026TopicTarget {
  if (input.targetQuizId && TARGET_BY_QUIZ_ID.has(input.targetQuizId)) {
    return TARGET_BY_QUIZ_ID.get(input.targetQuizId)!;
  }

  const subNorm = normText(input.subTopic);
  if (subNorm && TARGET_BY_NORM_TOPIC.has(subNorm)) {
    return TARGET_BY_NORM_TOPIC.get(subNorm)!;
  }

  const topicNorm = normText(input.topic);
  if (topicNorm && TARGET_BY_NORM_TOPIC.has(topicNorm)) {
    return TARGET_BY_NORM_TOPIC.get(topicNorm)!;
  }

  const combined = `${input.subTopic || ""} ${input.topic || ""}`.toLowerCase();

  // Direct keyword routing across all 13 G.K. categories
  if (combined.includes("science") && combined.includes("tech")) return TARGET_BY_QUIZ_ID.get("default_ga_ca_science_tech")!;
  if (combined.includes("miscellaneous") || combined.includes("misc")) return TARGET_BY_QUIZ_ID.get("default_ga_misc_general")!;

  // Ancient History
  if (combined.includes("indus") || combined.includes("harapp") || combined.includes("prehistoric")) return TARGET_BY_QUIZ_ID.get("default_ga_ancient_history_prehistoric_ivc")!;
  if (combined.includes("vedic")) return TARGET_BY_QUIZ_ID.get("default_ga_ancient_history_vedic_culture")!;
  if (combined.includes("maurya") || combined.includes("mahajanapada")) return TARGET_BY_QUIZ_ID.get("default_ga_ancient_history_mahajanapadas_mauryan")!;
  if (combined.includes("gupta")) return TARGET_BY_QUIZ_ID.get("default_ga_ancient_history_gupta_empire")!;
  if (combined.includes("sangam")) return TARGET_BY_QUIZ_ID.get("default_ga_ancient_history_sangam_age")!;
  if (combined.includes("buddh") || combined.includes("jain")) return TARGET_BY_QUIZ_ID.get("default_ga_ancient_history_buddhism_jainism")!;
  if (combined.includes("ancient")) return TARGET_BY_QUIZ_ID.get(DEFAULT_HEADING_FALLBACK["ancient-history"])!;

  // Medieval History
  if (combined.includes("sultanate")) return TARGET_BY_QUIZ_ID.get("default_ga_medieval_delhi_sultanate")!;
  if (combined.includes("mughal") || combined.includes("sur dynasty")) return TARGET_BY_QUIZ_ID.get("default_ga_medieval_mughal_sur")!;
  if (combined.includes("vijayanagar") || combined.includes("bahmani")) return TARGET_BY_QUIZ_ID.get("default_ga_medieval_vijayanagara_bahmani")!;
  if (combined.includes("maratha")) return TARGET_BY_QUIZ_ID.get("default_ga_medieval_maratha_empire")!;
  if (combined.includes("bhakti") || combined.includes("sufi")) return TARGET_BY_QUIZ_ID.get("default_ga_medieval_bhakti_sufi")!;
  if (combined.includes("medieval")) return TARGET_BY_QUIZ_ID.get(DEFAULT_HEADING_FALLBACK["medieval-history"])!;

  // Modern History
  if (combined.includes("1857") || combined.includes("revolt")) return TARGET_BY_QUIZ_ID.get("default_ga_modern_revolt_1857")!;
  if (combined.includes("social") && combined.includes("reform")) return TARGET_BY_QUIZ_ID.get("default_ga_modern_social_reforms")!;
  if (combined.includes("tribal") || combined.includes("peasant")) return TARGET_BY_QUIZ_ID.get("default_ga_modern_tribal_peasant")!;
  if (combined.includes("post-independence") || combined.includes("post independence")) return TARGET_BY_QUIZ_ID.get("default_ga_modern_post_independence")!;
  if (combined.includes("advent of european") || combined.includes("british expansion")) return TARGET_BY_QUIZ_ID.get("default_ga_modern_expansion")!;
  if (combined.includes("british administration")) return TARGET_BY_QUIZ_ID.get("default_ga_modern_administration")!;
  if (combined.includes("freedom struggle") || combined.includes("modern")) return TARGET_BY_QUIZ_ID.get(DEFAULT_HEADING_FALLBACK["modern-history"])!;

  // Environment & Ecology
  if (combined.includes("biodiversity") || combined.includes("conservation")) return TARGET_BY_QUIZ_ID.get("default_environment_biodiversity_conservation")!;
  if (combined.includes("environment") || combined.includes("ecology")) return TARGET_BY_QUIZ_ID.get("default_environment_basics")!;

  // Geography
  if (combined.includes("solar") || combined.includes("world geograph")) return TARGET_BY_QUIZ_ID.get("default_ga_geo_solar_earth_world")!;
  if (combined.includes("geomorphology") || combined.includes("landform")) return TARGET_BY_QUIZ_ID.get("default_ga_geo_geomorphology_landforms")!;
  if (combined.includes("atmosphere") || combined.includes("monsoon") || combined.includes("climate")) return TARGET_BY_QUIZ_ID.get("default_ga_geo_atmosphere_winds_oceans_monsoon_climate")!;
  if (combined.includes("forest") || combined.includes("national park")) return TARGET_BY_QUIZ_ID.get("default_ga_geo_forests_grasslands_parks")!;
  if (combined.includes("soil") || combined.includes("agriculture") || combined.includes("mineral")) return TARGET_BY_QUIZ_ID.get("default_ga_geo_soil_agriculture_minerals")!;
  if (combined.includes("transport")) return TARGET_BY_QUIZ_ID.get("default_ga_geo_transport")!;
  if (combined.includes("demographic") || combined.includes("census")) return TARGET_BY_QUIZ_ID.get("default_ga_geo_demographics")!;
  if (combined.includes("plateau") || combined.includes("dam") || combined.includes("waterfall")) return TARGET_BY_QUIZ_ID.get("default_ga_geo_northern_plains_peninsular_plateau_dams")!;
  if (combined.includes("geograph")) return TARGET_BY_QUIZ_ID.get(DEFAULT_HEADING_FALLBACK.geography)!;

  // Polity
  if (combined.includes("fundamental right") || combined.includes("dpsp") || combined.includes("fundamental dut")) return TARGET_BY_QUIZ_ID.get("default_ga_polity_fundamental_rights_dpsp_duties")!;
  if (combined.includes("citizenship") || combined.includes("union territory")) return TARGET_BY_QUIZ_ID.get("default_ga_polity_union_territory_citizenship")!;
  if (combined.includes("president") || combined.includes("council of ministers")) return TARGET_BY_QUIZ_ID.get("default_ga_polity_union_executive")!;
  if (combined.includes("parliament")) return TARGET_BY_QUIZ_ID.get("default_ga_polity_parliament")!;
  if (combined.includes("state legislature") || combined.includes("local government") || combined.includes("panchayat")) return TARGET_BY_QUIZ_ID.get("default_ga_polity_state_legislature_local_gov")!;
  if (combined.includes("supreme court") || combined.includes("high court") || combined.includes("judiciary")) return TARGET_BY_QUIZ_ID.get("default_ga_polity_judiciary")!;
  if (combined.includes("emergency") || combined.includes("amendment")) return TARGET_BY_QUIZ_ID.get("default_ga_polity_emergency_amendments")!;
  if (combined.includes("constitutional bodies") || combined.includes("non-constitutional")) return TARGET_BY_QUIZ_ID.get("default_ga_polity_bodies")!;
  if (combined.includes("bns") || combined.includes("bnss") || combined.includes("new law")) return TARGET_BY_QUIZ_ID.get("default_ga_polity_important_acts_criminal_laws")!;
  if (combined.includes("polity") || combined.includes("constitution")) return TARGET_BY_QUIZ_ID.get(DEFAULT_HEADING_FALLBACK["indian-polity"])!;

  // Economics
  if (combined.includes("demand") && combined.includes("supply")) return TARGET_BY_QUIZ_ID.get("default_ga_econ_demand_supply")!;
  if (combined.includes("national income") || combined.includes("gdp")) return TARGET_BY_QUIZ_ID.get("default_ga_econ_national_income")!;
  if (combined.includes("budget") || combined.includes("tax")) return TARGET_BY_QUIZ_ID.get("default_ga_econ_budget_taxation")!;
  if (combined.includes("monetary policy")) return TARGET_BY_QUIZ_ID.get("default_ga_econ_monetary_policy")!;
  if (combined.includes("banking") || combined.includes("money")) return TARGET_BY_QUIZ_ID.get("default_ga_econ_money_banking")!;
  if (combined.includes("five-year") || combined.includes("five year") || combined.includes("industrial policy")) return TARGET_BY_QUIZ_ID.get("default_ga_econ_five_year_plans")!;
  if (combined.includes("balance of payment") || combined.includes("poverty") || combined.includes("trade")) return TARGET_BY_QUIZ_ID.get("default_ga_econ_bop_trade")!;
  if (combined.includes("econom")) return TARGET_BY_QUIZ_ID.get(DEFAULT_HEADING_FALLBACK["indian-economy"])!;

  // Physics
  if (combined.includes("force") || combined.includes("laws of motion")) return TARGET_BY_QUIZ_ID.get("default_physics_force_laws")!;
  if (combined.includes("gravitation") || combined.includes("work") || combined.includes("energy")) return TARGET_BY_QUIZ_ID.get("default_physics_gravitation_work_energy")!;
  if (combined.includes("sound")) return TARGET_BY_QUIZ_ID.get("default_physics_sound")!;
  if (combined.includes("reflect") || combined.includes("refract") || combined.includes("optics")) return TARGET_BY_QUIZ_ID.get("default_physics_reflection_refraction")!;
  if (combined.includes("electricity") || combined.includes("human eye")) return TARGET_BY_QUIZ_ID.get("default_physics_human_eye_electricity")!;
  if (combined.includes("heat") || combined.includes("thermo")) return TARGET_BY_QUIZ_ID.get("default_physics_heat_thermodynamics")!;
  if (combined.includes("nuclear") || combined.includes("modern physics")) return TARGET_BY_QUIZ_ID.get("default_physics_modern_nuclear")!;
  if (combined.includes("physic")) return TARGET_BY_QUIZ_ID.get(DEFAULT_HEADING_FALLBACK.physics)!;

  // Chemistry
  if (combined.includes("chem")) return TARGET_BY_QUIZ_ID.get("default_chemistry_general_applied")!;

  // Biology
  if (combined.includes("cell")) return TARGET_BY_QUIZ_ID.get("default_biology_cell")!;
  if (combined.includes("botany") || combined.includes("plant")) return TARGET_BY_QUIZ_ID.get("default_biology_botany_plant_kingdom")!;
  if (combined.includes("disease") || combined.includes("nutrient") || combined.includes("vitamin")) return TARGET_BY_QUIZ_ID.get("default_biology_diseases_nutrients")!;
  if (combined.includes("genetic") || combined.includes("heredity") || combined.includes("evolution")) return TARGET_BY_QUIZ_ID.get("default_biology_genetics_evolution")!;
  if (combined.includes("bio")) return TARGET_BY_QUIZ_ID.get(DEFAULT_HEADING_FALLBACK.biology)!;

  // Static GK
  if (combined.includes("dance")) return TARGET_BY_QUIZ_ID.get("default_ga_static_dances")!;
  if (combined.includes("music") || combined.includes("instrument") || combined.includes("gharana")) return TARGET_BY_QUIZ_ID.get("default_ga_static_music_gharanas")!;
  if (combined.includes("festival") || combined.includes("fair")) return TARGET_BY_QUIZ_ID.get("default_ga_static_festivals_fairs")!;
  if (combined.includes("temple") || combined.includes("monument")) return TARGET_BY_QUIZ_ID.get("default_ga_static_temples_monuments")!;
  if (combined.includes("book") || combined.includes("author")) return TARGET_BY_QUIZ_ID.get("default_ga_static_books_authors")!;
  if (combined.includes("award") || combined.includes("honour") || combined.includes("honor")) return TARGET_BY_QUIZ_ID.get("default_ga_static_awards_honours")!;
  if (combined.includes("sports fact")) return TARGET_BY_QUIZ_ID.get("default_ga_static_sports")!;
  if (combined.includes("static")) return TARGET_BY_QUIZ_ID.get(DEFAULT_HEADING_FALLBACK["static-gk"])!;

  // Current Affairs
  if (combined.includes("scheme") || combined.includes("yojana")) return TARGET_BY_QUIZ_ID.get("default_ga_ca_govt_schemes")!;
  if (combined.includes("defence") || combined.includes("defense")) return TARGET_BY_QUIZ_ID.get("default_ga_ca_defence")!;
  if (combined.includes("appointment")) return TARGET_BY_QUIZ_ID.get("default_ga_ca_appointments")!;
  if (combined.includes("international news") || combined.includes("summit")) return TARGET_BY_QUIZ_ID.get("default_ga_ca_international_news")!;
  if (combined.includes("sports ca") || combined.includes("sport")) return TARGET_BY_QUIZ_ID.get("default_ga_ca_sports")!;
  if (combined.includes("report") || combined.includes("ranking") || combined.includes("index")) return TARGET_BY_QUIZ_ID.get("default_ga_ca_reports_rankings")!;
  if (combined.includes("bill") || combined.includes("act")) return TARGET_BY_QUIZ_ID.get("default_ga_ca_important_bills_misc")!;
  if (combined.includes("current affair")) return TARGET_BY_QUIZ_ID.get(DEFAULT_HEADING_FALLBACK["current-affairs"])!;

  // Heading ID fallback
  if (input.headingId && DEFAULT_HEADING_FALLBACK[input.headingId]) {
    return TARGET_BY_QUIZ_ID.get(DEFAULT_HEADING_FALLBACK[input.headingId])!;
  }

  return TARGET_BY_QUIZ_ID.get("default_ga_misc_general")!;
}

/**
 * Single-source master array built ONCE from all 5 modular 2026 G.K. batches.
 * Never duplicated — dynamically indexed for both Topic-Wise G.K. and 53 Shift Full Mocks.
 */
function buildMasterGk2026Dataset(): {
  all: Question[];
  byQuizId: Map<string, Question[]>;
  byShiftCode: Map<string, Question[]>;
} {
  const combinedRaw: Raw2026QuestionInput[] = [
    ...GK_2026_BATCH_1,
    ...GK_2026_BATCH_2,
    ...GK_2026_BATCH_3,
    ...GK_2026_BATCH_4,
    ...GK_2026_BATCH_5,
  ];

  const normalized = assignSequential2026QuestionIds(combinedRaw, "gk", "ga");
  const byQuizId = new Map<string, Question[]>();
  const byShiftCode = new Map<string, Question[]>();

  const enriched: Question[] = normalized.map((q, idx) => {
    const raw = combinedRaw[idx];
    const target = resolveGk2026TopicTarget({
      topic: raw.topic,
      subTopic: raw.subTopic,
      headingId: raw.headingId,
      targetQuizId: raw.targetQuizId,
    });

    const enrichedQ: Question = {
      ...q,
      heading_id: target.headingId,
      topic: target.topicTitle,
      subTopic: raw.subTopic || (raw.topic !== target.topicTitle ? raw.topic : undefined),
    };

    if (!byQuizId.has(target.quizId)) byQuizId.set(target.quizId, []);
    byQuizId.get(target.quizId)!.push(enrichedQ);

    const sc = enrichedQ.shiftCode || "";
    if (sc) {
      if (!byShiftCode.has(sc)) byShiftCode.set(sc, []);
      byShiftCode.get(sc)!.push(enrichedQ);
    }

    return enrichedQ;
  });

  // Sort each shift's G.K. questions cleanly from .Q1 through .Q25
  for (const [, shiftList] of byShiftCode) {
    shiftList.sort(
      (a, b) => extractShiftQuestionOrdinal(a.questionId) - extractShiftQuestionOrdinal(b.questionId)
    );
  }

  return { all: enriched, byQuizId, byShiftCode };
}

const MASTER_GK_2026 = buildMasterGk2026Dataset();

export const GK_2026_QUESTIONS: Question[] = MASTER_GK_2026.all;

export function getGk2026QuestionsByQuizId(quizId: string | undefined): Question[] {
  if (!quizId) return [];
  return MASTER_GK_2026.byQuizId.get(quizId) || [];
}

export function getGk2026QuestionsByTopic(params: {
  quizId?: string;
  topicTitle?: string;
  headingId?: string;
}): Question[] {
  if (params.quizId && MASTER_GK_2026.byQuizId.has(params.quizId)) {
    return MASTER_GK_2026.byQuizId.get(params.quizId)!;
  }
  if (params.topicTitle) {
    const target = resolveGk2026TopicTarget({
      topic: params.topicTitle,
      headingId: params.headingId,
    });
    if (
      (!params.headingId || target.headingId === params.headingId) &&
      normText(target.topicTitle) === normText(params.topicTitle)
    ) {
      return MASTER_GK_2026.byQuizId.get(target.quizId) || [];
    }
  }
  return [];
}

export function getGk2026CountByTopic(params: {
  quizId?: string;
  topicTitle?: string;
  headingId?: string;
}): number {
  return getGk2026QuestionsByTopic(params).length;
}

export function getGk2026QuestionsByShift(shiftCodeOrLabel: string | undefined): Question[] {
  if (!shiftCodeOrLabel) return [];
  const direct = String(shiftCodeOrLabel).trim().toUpperCase();
  if (MASTER_GK_2026.byShiftCode.has(direct)) {
    return MASTER_GK_2026.byShiftCode.get(direct)!;
  }
  const meta = parse2026ShiftMeta(shiftCodeOrLabel);
  if (meta && MASTER_GK_2026.byShiftCode.has(meta.shiftCode)) {
    return MASTER_GK_2026.byShiftCode.get(meta.shiftCode)!;
  }
  return [];
}

export interface Shift2026SlotData {
  shiftCode: string;
  shiftLabel: string;
  displayTitle: string;
  reasoning: Question[];
  gk: Question[];
  maths: Question[];
  english: Question[];
  all: Question[];
  counts: {
    reasoning: number;
    gk: number;
    maths: number;
    english: number;
    total: number;
  };
}

/**
 * Dynamically builds a 2026 Shift's 4-slot Full Mock data directly from the
 * single-source subject datasets (Reasoning, G.K, Maths, English).
 * Currently G.K pulls live from `GK_2026_QUESTIONS`; other 3 slots are ready to plug in.
 */
export function get2026ShiftSlotData(shiftCodeOrLabel: string | undefined): Shift2026SlotData | null {
  const meta = parse2026ShiftMeta(shiftCodeOrLabel);
  if (!meta) return null;
  const canonicalMeta = CGL_2026_SHIFT_MAP[meta.shiftCode] || meta;

  const reasoning: Question[] = [];
  const gk: Question[] = getGk2026QuestionsByShift(canonicalMeta.shiftCode);
  const maths: Question[] = [];
  const english: Question[] = [];
  const all: Question[] = [...reasoning, ...gk, ...maths, ...english];

  return {
    shiftCode: canonicalMeta.shiftCode,
    shiftLabel: canonicalMeta.shiftLabel,
    displayTitle: canonicalMeta.displayTitle,
    reasoning,
    gk,
    maths,
    english,
    all,
    counts: {
      reasoning: reasoning.length,
      gk: gk.length,
      maths: maths.length,
      english: english.length,
      total: all.length,
    },
  };
}

export function getGk2026TotalCount(): number {
  return GK_2026_QUESTIONS.length;
}

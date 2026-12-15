/**
 * src/utils/syllabusTopicResolver.js
 *
 * Authoritative Syllabus Topic Location Resolver for Question Finder & Search.
 * Ensures that all question headers strictly show the question's actual location
 * within the official subject syllabus tracker topics, eliminating any random,
 * ad-hoc, or non-syllabus topic labels.
 */

import { SYLLABUS, getSyllabus } from "../lib/studyUtils.js";

// Canonical alias dictionary to normalize common question phrasing
// directly into the exact topic name present in the syllabus tracker
const TOPIC_ALIASES = {
  // Quant
  "pipes, cisterns & race": "Pipes, Cistern, Race",
  "pipes, cisterns and race": "Pipes, Cistern, Race",
  "pipes and cisterns": "Pipes, Cistern, Race",
  "pipes & cisterns": "Pipes, Cistern, Race",
  "time, speed and distance": "Time, Speed & Distance",
  "time speed distance": "Time, Speed & Distance",
  "time and work": "Time & Work",
  "profit and loss": "Profit & Loss",
  "ratio and proportion": "Ratio & Proportion",
  "degree and radian measures": "Degree & Radian Measure",
  "degree and radian measure": "Degree & Radian Measure",
  "triangles": "Triangle",
  "circles": "Circle",
  "circles & chords": "Circle & Chords",
  "simple interest & compound interest": "Simple Interest",
  "si & ci": "Simple Interest",
  "mixtures & alligations": "Mixture & Alligation",
  "mixture and alligation": "Mixture & Alligation",
  "mensuration 2d": "Rectangle",
  "mensuration 3d": "Cylinder",
  "cube": "Cube",
  "cuboid": "Cuboid",
  "simplification": "Simplification",
  "fraction": "Fraction",
  "fractions": "Fraction",
  "hcf and lcm": "HCF, LCM, Series & Proportionality",
  "hcf & lcm": "HCF, LCM, Series & Proportionality",
  "whole numbers & rationals": "Computation of Whole Numbers & Rationals",
  "fractions & simplification": "Simplification",
  "circle and chords": "Circle & Chords",
  "degree & radian measures": "Degree & Radian Measure",
  "bar graph": "Bar Graph",
  "bar diagram": "Bar Graph",
  "grouped bar": "Bar Graph",
  "histogram": "Histogram",
  "pie chart": "Pie Chart",
  "frequency polygon": "Frequency Polygon & Line Graph",
  "line graph": "Frequency Polygon & Line Graph",
  "frequency polygon & line graph": "Frequency Polygon & Line Graph",
  "data interpretation": "Bar Graph",
  "set theory": "Set Theory & Cardinality",
  "set theory & cardinality": "Set Theory & Cardinality",
  "set theory and cardinality": "Set Theory & Cardinality",
  "cardinality": "Set Theory & Cardinality",
  "real analysis": "Real Analysis & Topology",
  "topology": "Real Analysis & Topology",
  "real analysis & topology": "Real Analysis & Topology",
  "real analysis/topology": "Real Analysis & Topology",
  "real analysis & number systems": "Real Analysis & Topology",
  "real analysis and number systems": "Real Analysis & Topology",
  "abstract algebra": "Abstract Algebra & Field Theory",
  "field theory": "Abstract Algebra & Field Theory",
  "abstract algebra & field theory": "Abstract Algebra & Field Theory",
  "abstract algebra/field theory": "Abstract Algebra & Field Theory",
  "abstract algebra and field theory": "Abstract Algebra & Field Theory",

  // Reasoning
  "series": "Number Series",
  "coding decoding": "Alphabet, Number & Symbol Coding",
  "coding-decoding": "Alphabet, Number & Symbol Coding",
  "analogy": "Semantic Analogy",
  "classification": "Word & General Knowledge Classification",
  "blood relation": "Blood Relations",
  "blood relations": "Blood Relations",
  "syllogism": "Syllogism Reasoning",
  "order and ranking": "Ranking & Ordering",
  "ranking": "Ranking & Ordering",
  "seating arrangements": "Seating Arrangement",
  "direction and distance": "Direction & Distance",
  "direction & distance": "Direction & Distance",
  "figure / image classification": "Figure Classification (Odd Figure Out)",
  "figure image classification": "Figure Classification (Odd Figure Out)",
  "odd figure out": "Figure Classification (Odd Figure Out)",

  // GS / GA
  "indus valley civilization": "Prehistoric Period & Indus Valley Civilization",
  "prehistoric period": "Prehistoric Period & Indus Valley Civilization",
  "vedic period": "Vedic Culture",
  "vedic": "Vedic Culture",
  "mauryan empire": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
  "maurya": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
  "gupta": "Gupta Empire",
  "sangam age": "Ancient South India & Sangam Age",
  "buddhism": "Buddhism & Jainism",
  "jainism": "Buddhism & Jainism",
  "mughals": "Mughal Empire & Sur Dynasty",
  "mughal empire": "Mughal Empire & Sur Dynasty",
  "delhi sultanate": "Delhi Sultanate",
  "revolt of 1857": "Revolt of 1857",
  "british administration": "British Administration & Economic Policy",
  "british administration & economic policy": "British Administration & Economic Policy",
  "pitt's india act": "British Administration & Economic Policy",
  "pitts india act": "British Administration & Economic Policy",
  "charter act": "British Administration & Economic Policy",
  "ryotwari": "British Administration & Economic Policy",
  "mahalwari": "British Administration & Economic Policy",
  "permanent settlement": "British Administration & Economic Policy",
  "freedom struggle": "Freedom Struggle",
  "indian national movement": "Freedom Struggle",
  "fundamental rights": "Fundamental Rights, DPSPs & Fundamental Duties",
  "dpsp": "Fundamental Rights, DPSPs & Fundamental Duties",
  "preamble": "Making, Features, Preamble & Sources of the Constitution",
  "constitution": "Making, Features, Preamble & Sources of the Constitution",
  "parliament of india": "Parliament",
  "judiciary": "Supreme Court & High Court",
  "supreme court": "Supreme Court & High Court",
  "high court": "Supreme Court & High Court",
  "national income": "National Income",
  "monetary policy": "Monetary Policy",
  "five year plans": "Five-Year Plans & Industrial Policy",
  "rivers of india": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
  "dams & waterfalls": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
  "solar system": "Solar System, Earth's Interior & World Geography",
  "human physiology": "Human Anatomy & Physiology",
  "cell biology": "Cell",
  "acids, bases & salts": "General & Applied Chemistry",
  "laws of motion": "Force & Laws of Motion",
  "work, power, energy": "Gravitation, Work, Energy & Power",
  "environment & ecology": "Basics of Environment",
  "environment and ecology": "Basics of Environment",
  "science & technology": "Science & Technology",
  "science and technology": "Science & Technology",
  "miscellaneous": "Miscellaneous GK",
  "miscellaneous gk": "Miscellaneous GK",

  // English
  "synonym": "Synonyms",
  "antonym": "Antonyms",
  "one word substitution": "One-Word Substitution",
  "idioms": "Idioms & Phrases",
  "phrasal verb": "Phrasal Verbs",
  "spotting error": "Error Detection",
  "sentence correction": "Sentence Improvement",
  "para jumble": "Sentence Rearrangement",
  "active passive": "Active & Passive Voice",
  "direct indirect": "Direct & Indirect Speech",
  "cloze test": "Cloze Test",
  "comprehension": "Reading Comprehension",
};

/**
 * Normalizes a topic string for comparison
 */
function cleanTopicKey(str) {
  if (!str) return "";
  return String(str)
    .trim()
    .toLowerCase()
    .replace(/[&]/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const NORMALIZED_TOPIC_ALIASES = {};
for (const [alias, canonical] of Object.entries(TOPIC_ALIASES)) {
  NORMALIZED_TOPIC_ALIASES[cleanTopicKey(alias)] = canonical;
}

/**
 * Resolves a question to its exact location in the authoritative subject syllabus tracker.
 *
 * @param {Object} question - The question object (may have topic, quesId, quizTitle, heading_id, subject_id)
 * @param {string} [preferredSubjectId] - The subject ID context ('quant', 'ga', 'english', 'reasoning')
 * @returns {{ topic: string, sectionTitle: string, subjectId: string, subjectName: string }}
 */
export function resolveQuestionTopicLocation(question, preferredSubjectId = null) {
  if (!question) {
    return { topic: "General Topic", sectionTitle: "", subjectId: "ga", subjectName: "GS" };
  }

  // 1. Determine Subject Context
  const rawSubjId = (
    preferredSubjectId && preferredSubjectId !== "all"
      ? preferredSubjectId
      : question.subject_id || "ga"
  ).toLowerCase();
  const targetSubjId = ["maths", "math", "quantitative-aptitude", "quantitative_aptitude"].includes(rawSubjId)
    ? "quant"
    : rawSubjId;

  const SUBJECT_NAMES = {
    quant: "Maths",
    ga: "GS",
    english: "English",
    reasoning: "Reasoning",
  };

  // Get syllabus sections for this subject
  const sections = getSyllabus(targetSubjId) || SYLLABUS[targetSubjId] || [];

  // Build a lookup list of all valid topics with their parent sections
  const validTopicList = [];
  const topicToSectionMap = new Map();

  sections.forEach((sec) => {
    if (Array.isArray(sec.topics)) {
      sec.topics.forEach((t) => {
        if (typeof t === "string" && t.trim()) {
          const tTrimmed = t.trim();
          if (!validTopicList.includes(tTrimmed)) {
            validTopicList.push(tTrimmed);
          }
          if (!topicToSectionMap.has(cleanTopicKey(tTrimmed))) {
            topicToSectionMap.set(cleanTopicKey(tTrimmed), {
              officialTopic: tTrimmed,
              sectionTitle: sec.title || "",
            });
          }
        }
      });
    }
  });

  // Extract candidate topic text from question properties
  const rawTopic = String(question.topic || "").trim();
  const rawClean = cleanTopicKey(rawTopic);

  // Clean quiz title (strip practice set annotations)
  const rawQuizTitle = String(question.quizTitle || "").trim();
  const cleanQuizTitle = rawQuizTitle
    .replace(/-?\s*Practice Set\s*\([^)]*\)/gi, "")
    .replace(/\([^)]*Questions?\)/gi, "")
    .trim();
  const quizClean = cleanTopicKey(cleanQuizTitle);

  // 2. Direct Match: Check if question.topic is ALREADY an exact syllabus topic
  if (rawTopic) {
    const exactFound = validTopicList.find(
      (t) => t.toLowerCase() === rawTopic.toLowerCase()
    );
    if (exactFound) {
      const info = topicToSectionMap.get(cleanTopicKey(exactFound));
      return {
        topic: exactFound,
        sectionTitle: info?.sectionTitle || "",
        subjectId: targetSubjId,
        subjectName: SUBJECT_NAMES[targetSubjId] || targetSubjId.toUpperCase(),
      };
    }
  }

  // 2b. Direct Match by quizTitle (e.g. "Time, Speed & Distance", "Profit & Loss")
  if (cleanQuizTitle) {
    const exactQuizFound = validTopicList.find(
      (t) => t.toLowerCase() === cleanQuizTitle.toLowerCase() ||
             cleanTopicKey(t) === quizClean
    );
    if (exactQuizFound) {
      const info = topicToSectionMap.get(cleanTopicKey(exactQuizFound));
      return {
        topic: exactQuizFound,
        sectionTitle: info?.sectionTitle || "",
        subjectId: targetSubjId,
        subjectName: SUBJECT_NAMES[targetSubjId] || targetSubjId.toUpperCase(),
      };
    }
  }

  // 3. Known Alias Match (ONLY when rawClean has substantial length)
  if (rawClean && rawClean.length >= 2) {
    const canonical = NORMALIZED_TOPIC_ALIASES[rawClean] || TOPIC_ALIASES[rawClean];
    if (canonical) {
      const info = topicToSectionMap.get(cleanTopicKey(canonical));
      if (info) {
        return {
          topic: info.officialTopic,
          sectionTitle: info.sectionTitle,
          subjectId: targetSubjId,
          subjectName: SUBJECT_NAMES[targetSubjId] || targetSubjId.toUpperCase(),
        };
      }
    }

    for (const [alias, canonical] of Object.entries(NORMALIZED_TOPIC_ALIASES)) {
      if (alias.length >= 3 && (rawClean.includes(alias) || (rawClean.length >= 4 && alias.includes(rawClean)))) {
        const info = topicToSectionMap.get(cleanTopicKey(canonical));
        if (info) {
          return {
            topic: info.officialTopic,
            sectionTitle: info.sectionTitle,
            subjectId: targetSubjId,
            subjectName: SUBJECT_NAMES[targetSubjId] || targetSubjId.toUpperCase(),
          };
        }
      }
    }

    // 4. Substring / Containment Match against Subject's Official Syllabus Topics
    for (const officialTopic of validTopicList) {
      const offClean = cleanTopicKey(officialTopic);
      if (offClean && offClean.length >= 3 && (rawClean.includes(offClean) || (rawClean.length >= 4 && offClean.includes(rawClean)))) {
        const info = topicToSectionMap.get(offClean);
        return {
          topic: officialTopic,
          sectionTitle: info?.sectionTitle || "",
          subjectId: targetSubjId,
          subjectName: SUBJECT_NAMES[targetSubjId] || targetSubjId.toUpperCase(),
        };
      }
    }
  }

  // 5. Match by cleanQuizTitle with aliases & containment
  if (quizClean && quizClean.length >= 2) {
    const canonical = NORMALIZED_TOPIC_ALIASES[quizClean] || TOPIC_ALIASES[quizClean];
    if (canonical) {
      const info = topicToSectionMap.get(cleanTopicKey(canonical));
      if (info) {
        return {
          topic: info.officialTopic,
          sectionTitle: info.sectionTitle,
          subjectId: targetSubjId,
          subjectName: SUBJECT_NAMES[targetSubjId] || targetSubjId.toUpperCase(),
        };
      }
    }

    for (const [alias, canonical] of Object.entries(NORMALIZED_TOPIC_ALIASES)) {
      if (alias.length >= 3 && (quizClean.includes(alias) || alias.includes(quizClean))) {
        const info = topicToSectionMap.get(cleanTopicKey(canonical));
        if (info) {
          return {
            topic: info.officialTopic,
            sectionTitle: info.sectionTitle,
            subjectId: targetSubjId,
            subjectName: SUBJECT_NAMES[targetSubjId] || targetSubjId.toUpperCase(),
          };
        }
      }
    }

    for (const officialTopic of validTopicList) {
      const offClean = cleanTopicKey(officialTopic);
      if (offClean && offClean.length >= 3 && (quizClean.includes(offClean) || offClean.includes(quizClean))) {
        const info = topicToSectionMap.get(offClean);
        return {
          topic: officialTopic,
          sectionTitle: info?.sectionTitle || "",
          subjectId: targetSubjId,
          subjectName: SUBJECT_NAMES[targetSubjId] || targetSubjId.toUpperCase(),
        };
      }
    }
  }

  // 5b. Match by quizId
  const quizId = String(question.quizId || "").toLowerCase();
  if (quizId) {
    for (const officialTopic of validTopicList) {
      const offClean = cleanTopicKey(officialTopic).replace(/\s+/g, "_");
      if (offClean.length >= 3 && quizId.includes(offClean)) {
        const info = topicToSectionMap.get(cleanTopicKey(officialTopic));
        return {
          topic: officialTopic,
          sectionTitle: info?.sectionTitle || "",
          subjectId: targetSubjId,
          subjectName: SUBJECT_NAMES[targetSubjId] || targetSubjId.toUpperCase(),
        };
      }
    }
  }

  // 5c. Match by question text keywords if rawTopic was generic (e.g. "General Studies", "General Knowledge")
  const qText = String(question.question || "").toLowerCase();
  if (qText && (!rawTopic || rawTopic.toLowerCase().includes("general"))) {
    for (const [alias, canonical] of Object.entries(NORMALIZED_TOPIC_ALIASES)) {
      if (alias.length >= 5 && qText.includes(alias)) {
        const info = topicToSectionMap.get(cleanTopicKey(canonical));
        if (info) {
          return {
            topic: info.officialTopic,
            sectionTitle: info.sectionTitle,
            subjectId: targetSubjId,
            subjectName: SUBJECT_NAMES[targetSubjId] || targetSubjId.toUpperCase(),
          };
        }
      }
    }
  }

  // 6. Heading-level fallback: Match question's heading_id to section and select first representative topic
  if (question.heading_id) {
    const matchedSec = sections.find(
      (sec) => sec.id === question.heading_id || sec.id.toLowerCase() === String(question.heading_id).toLowerCase()
    );
    if (matchedSec && Array.isArray(matchedSec.topics) && matchedSec.topics.length > 0) {
      return {
        topic: matchedSec.topics[0],
        sectionTitle: matchedSec.title || "",
        subjectId: targetSubjId,
        subjectName: SUBJECT_NAMES[targetSubjId] || targetSubjId.toUpperCase(),
      };
    }
  }

  // 7. Cross-Subject Search Fallback (if preferredSubjectId was 'all' or question belongs to another subject)
  const allSubjKeys = ["quant", "ga", "english", "reasoning"];
  for (const subjKey of allSubjKeys) {
    if (subjKey === targetSubjId) continue;
    const otherSections = getSyllabus(subjKey) || SYLLABUS[subjKey] || [];
    for (const sec of otherSections) {
      if (Array.isArray(sec.topics)) {
        for (const t of sec.topics) {
          const tClean = cleanTopicKey(t);
          if (tClean && (rawClean.includes(tClean) || tClean.includes(rawClean))) {
            return {
              topic: t,
              sectionTitle: sec.title || "",
              subjectId: subjKey,
              subjectName: SUBJECT_NAMES[subjKey] || subjKey.toUpperCase(),
            };
          }
        }
      }
    }
  }

  // 8. Safe Fallback to first syllabus topic of the subject (GUARANTEES NEVER A RANDOM OUT-OF-SYLLABUS TOPIC)
  const defaultTopic = validTopicList[0] || "General Syllabus";
  const info = topicToSectionMap.get(cleanTopicKey(defaultTopic));
  return {
    topic: defaultTopic,
    sectionTitle: info?.sectionTitle || "",
    subjectId: targetSubjId,
    subjectName: SUBJECT_NAMES[targetSubjId] || targetSubjId.toUpperCase(),
  };
}

/**
 * Returns just the clean, verified official topic string for display
 */
export function getOfficialSyllabusTopic(question, subjectId = null) {
  return resolveQuestionTopicLocation(question, subjectId).topic;
}

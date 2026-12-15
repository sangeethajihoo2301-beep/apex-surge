import type { Raw2026QuestionInput } from "../../types/question";

/**
 * SSC CGL Tier 1 2026 — G.K. Batch 1 (English-only, 290 verified PYQs from 1.pdf).
 * Sections included:
 * - Ancient History (75 Qs)
 * - Medieval History (41 Qs)
 * - Modern History (34 Qs)
 * - Geography Part 1 (140 Qs)
 *
 * `gk2026_index.ts` automatically assigns strict sequential `{Day}{MonthInitial}S{Shift}.Q{1-25}`
 * IDs, globally unique `cgl_2026_gk_*` storage keys, and maps every question to both
 * Topic-Wise G.K. quizzes (displayed FIRST above 2025) and its 2026 Shift Full Mock slot
 * with zero duplication.
 */
export const GK_2026_BATCH_1: Raw2026QuestionInput[] = [
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "What are the two primary branches into which the Shukla Yajurveda is divided?",
    "options": [
      "Taittiriya and Katha",
      "Shakala and Baskala",
      "Madhyandina and Kanva",
      "Shaunaka and Paippalada"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Madhyandina and Kanva. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 2, 7.7% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "Which feature most clearly reflects the shared Indo-European cultural tradition?",
    "options": [
      "Fire and soma cults",
      "Iron city fortifications",
      "Temple-based worship",
      "Maritime trade routes"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Fire and soma cults. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 1, 11.0% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "At which specific Harappan site have archaeologists discovered traces of canals used for irrigation?",
    "options": [
      "Kalibangan",
      "Dholavira",
      "Shortughai",
      "Banawali"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Shortughai. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 2, 11.6% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "The important Neolithic site of Mehrgarh is located on the bank of which river?",
    "options": [
      "Indus",
      "Bolan",
      "Ghagra",
      "Belan"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Bolan. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 3, 14.9% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "Which Harappan site is especially noted for extensive stone construction?",
    "options": [
      "Harappa",
      "Mohenjo-daro",
      "Kalibangan",
      "Dholavira"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Dholavira. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 1, 15.3% correct)."
  },
  {
    "topic": "Gupta Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_gupta_empire",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "During which period were the 18 Puranas in their present form composed?",
    "options": [
      "Mauryan period",
      "Gupta period",
      "Rig Vedic period",
      "Vijayanagara period"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Gupta period. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 1, 16.0% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "Which of the following is a prominent Middle Palaeolithic site located in Pakistan?",
    "options": [
      "Chirki Nevasa",
      "Kalpi",
      "Didwana",
      "Sanghao cave"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Sanghao cave. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 2, 17.0% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "Which physical characteristic best defines the human figures depicted in the Amaravati school of art?",
    "options": [
      "Tall, slender bodies",
      "Short, bulky builds",
      "Extremely muscular physiques",
      "Proportionately oversized heads"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Tall, slender bodies. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 2, 17.3% correct)."
  },
  {
    "topic": "Ancient South India & Sangam Age",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_sangam_age",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "Who among the following was the last ruler of the Pallava dynasty?",
    "options": [
      "Narasimhavarman I",
      "Rajasimha",
      "Aparajita",
      "Nandivarman II"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Aparajita. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 1, 17.4% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "Which of the following inscriptions provides the earliest clear reference to the performance of the Ashvamedha sacrifice by a post-Mauryan ruler?",
    "options": [
      "Hathigumpha Inscription",
      "Junagadh Rock Inscription",
      "Besnagar Garuda Pillar Inscription",
      "Nasik Cave Inscription of Nahapana"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Hathigumpha Inscription. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 1, 19.1% correct)."
  },
  {
    "topic": "Buddhism & Jainism",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_buddhism_jainism",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "The Second Jain Council was held in 512 CE at Valabhi (Gujarat) under the chairmanship of which Jain acharya?",
    "options": [
      "Devardhigani Kshamashraman",
      "Acharya Bhadrabahu Swamy",
      "Acharya Sthulabhadra Muni",
      "Vardhamana Mahavira Swami"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Devardhigani Kshamashraman. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 1, 19.4% correct)."
  },
  {
    "topic": "Early Medieval Kingdoms",
    "subTopic": "Ancient History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_early_kingdoms",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "Under what unusual circumstances did Gopala establish the Pala dynasty?",
    "options": [
      "He was selected by regional chiefs to restore political order in Bengal.",
      "He was chosen by hereditary nobles to succeed the last ruler of Bengal.",
      "He was proclaimed by military commanders after defeating a rival kingdom.",
      "He was nominated by religious leaders to establish their authority in Bengal."
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) He was selected by regional chiefs to restore political order in Bengal.. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 1, 19.5% correct)."
  },
  {
    "topic": "Buddhism & Jainism",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_buddhism_jainism",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "The Jataka stories, which narrate the previous lives of the Buddha, are included in which Pitaka of the Pali Canon?",
    "options": [
      "Vinaya Pitaka",
      "Sutta Pitaka",
      "Abhidhamma Pitaka",
      "Jataka Pitaka"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Sutta Pitaka. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 3, 22.8% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "What happened to mature Harappan culture after around 1900 BC?",
    "options": [
      "Instant, total extinction",
      "Faded peripheral survival",
      "Core urban expansion",
      "Shift to metal weaponry"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Faded peripheral survival. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 1, 24.3% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "Which distinct structural ground plan characterizes the prominent ancient temples excavated at the historical site of Nagarjunakonda?",
    "options": [
      "Apsidal horseshoe plan",
      "Rectangular cruciform plan",
      "Octagonal concentric plan",
      "Square stellate plan"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Apsidal horseshoe plan. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 2, 25.4% correct)."
  },
  {
    "topic": "Early Medieval Kingdoms",
    "subTopic": "Ancient History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_early_kingdoms",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "Which emerging powers contributed to the decline of Karkota political influence in northern India after the death of Lalitaditya Muktapida?",
    "options": [
      "The Guptas and the Vardhanas",
      "The Palas and the Gurjara Pratiharas",
      "The Rashtrakutas and the Cholas",
      "The Delhi Sultanate and the Bengal Sultanate"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) The Palas and the Gurjara Pratiharas. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 2, 26.6% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "Which site in Tamil Nadu has produced notable evidence of the South Indian Neolithic culture?",
    "options": [
      "Utnur",
      "Kupgal",
      "Paiyyampalli",
      "Sanganakallu"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Paiyyampalli. Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 1, 27.2% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "The uniqueness of the Rigveda lies in its:",
    "options": [
      "Ritual procedures",
      "Multiperiod compilation",
      "Scientific content",
      "Use of Dravidian terms"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Multiperiod compilation. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 2, 28.6% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "The earliest Indian literature is best described as which of the following?",
    "options": [
      "Written",
      "Printed",
      "Oral",
      "Digital"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Oral. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 1, 28.9% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "What was the main source of revenue or support for the rajan in early Rigvedic society?",
    "options": [
      "Royal judicial fines",
      "Land tax collection",
      "Voluntary bali offerings",
      "Mandatory currency tribute"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Voluntary bali offerings. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 2, 29.1% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "Which of the following is a prominent Mesolithic site located in Rajasthan?",
    "options": [
      "Chirki Nevasa",
      "Bagor",
      "Didwana",
      "Sanghao cave"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Bagor. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 1, 30.9% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "What is the name of the only commonly available school (Shaakha) of the Rigveda today?",
    "options": [
      "Maitrayani",
      "Kauthuma",
      "Shaakala",
      "Taittiriya"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Shaakala. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 2, 31.4% correct)."
  },
  {
    "topic": "Ancient South India & Sangam Age",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_sangam_age",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "In the epic \"Silappadikaram\", which capital city was ultimately destroyed by fire due to Kannagi's curse?",
    "options": [
      "Madurai city",
      "Uraiyur city",
      "Puhar city",
      "Vanji city"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Madurai city. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 2, 31.8% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "Langhnaj, Devnimori, and Tarsang are major excavated Mesolithic sites located in which Indian state?",
    "options": [
      "Gujarat",
      "Haryana",
      "Odisha",
      "Kerala"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Gujarat. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 3, 32.0% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "What is a distinctive feature of the pillars erected by Emperor Ashoka?",
    "options": [
      "Topped with lotus-shaped capitals",
      "Decorated with bronze animal figures",
      "Carved with floral and tribal motifs",
      "Crowned with animal figures"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Crowned with animal figures. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 2, 32.4% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "Which ritual practice was common among all early Indo-European peoples?",
    "options": [
      "Direct sea burials",
      "Monotheistic worship",
      "Animal sacrifice",
      "Iron tool making"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Animal sacrifice. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 3, 32.8% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "Which of the following best describes the principal subject matter of the Charaka Samhita?",
    "options": [
      "Surgery, anatomy, and surgical procedures",
      "Medicine, diagnosis, and internal medicine",
      "Astronomy, planetary studies, and celestial observations",
      "Warfare, military tactics, and strategic planning"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Medicine, diagnosis, and internal medicine. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 2, 33.1% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "Which type of stone was predominantly utilized by craftsmen of the early Gandhara school of sculptural art?",
    "options": [
      "Blue-grey schist stone",
      "Spotted red sandstone",
      "White crystalline marble",
      "Buff Chunar sandstone"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Blue-grey schist stone. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 1, 33.2% correct)."
  },
  {
    "topic": "Ancient South India & Sangam Age",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_sangam_age",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "Who was the Chola king who conquered Tanjore and helped establish the Chola kingdom?",
    "options": [
      "Rajaraja I",
      "Rajendra I",
      "Vijayalaya",
      "Parantaka I"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Vijayalaya. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 1, 34.9% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "Which of the following pairs are correctly matched?\n1. Rigveda – Oldest Vedic text\n2. Dholavira – Evidence of water reservoirs\n3. Ashvamedha – Post-Mauryan ritual",
    "options": [
      "1 and 2 only",
      "2 and 3 only",
      "1 and 3 only",
      "1, 2, and 3"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) 1 and 2 only. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 2, 35.5% correct)."
  },
  {
    "topic": "Ancient South India & Sangam Age",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_sangam_age",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "Which fertile region received diverted river water from the \"Grand Anicut\" developed during the period of the Chola king Karikala?",
    "options": [
      "The Kaveri delta region",
      "The Krishna delta region",
      "The Godavari delta region",
      "The Mahanadi delta region"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) The Kaveri delta region. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 1, 35.9% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "What archaeological evidence from the Swat Valley points to the arrival of Aryan herdsmen around 1400 BC?",
    "options": [
      "Pre-Aryan proto-urban ruins",
      "Decorative swastika temple walls",
      "Advanced iron smelting furnaces",
      "Horse remains and burials"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Horse remains and burials. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 2, 35.9% correct)."
  },
  {
    "topic": "Gupta Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_gupta_empire",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "What was the primary duty of the city mayor (Nagara-Rakshaka or Pustapala) in the Gupta dynasty's administration?",
    "options": [
      "Managing military security and palace guards.",
      "Supervising temple rituals and offerings.",
      "Recording land dimensions and urban governance.",
      "Leading merchant caravans on foreign trade missions."
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Recording land dimensions and urban governance.. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 2, 37.5% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "In which period did humans first start making and using pottery?",
    "options": [
      "Neolithic Age",
      "Mesolithic Age",
      "Palaeolithic Age",
      "Chalcolithic Age"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Neolithic Age. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 3, 39.5% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "Which part of early Gandhara art shows that it was influenced by Greek art styles?",
    "options": [
      "Symbolic representation of Buddha through footprints",
      "Use of terracotta in religious art",
      "Depiction of the Buddha with draped robe and wavy hair",
      "Use of floral capitals and bell-shaped domes"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Depiction of the Buddha with draped robe and wavy hair. Asked in SSC CGL Tier 1 2026 (30 Sep 2026 · Shift 2, 40.4% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "To which of these groups did the ambassador Heliodorus, who built the pillar at Vidisha, belong?",
    "options": [
      "The Parthian Kingdom",
      "The Kushan Kingdom",
      "The Indo-Greek Kingdom",
      "The Indo-Scythian Kingdom"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) The Indo-Greek Kingdom. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 3, 42.0% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "Which tiny settlement of the Harappan Civilization was almost exclusively devoted to craft production, including bead- making?",
    "options": [
      "Mohenjodaro",
      "Chanhudaro",
      "Kalibangan",
      "Banawali"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Chanhudaro. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 2, 43.2% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "Which prominent dynasty maintained territorial control over significant sections of the ancient Silk Route?",
    "options": [
      "The Kushana dynasty",
      "The Maurya dynasty",
      "The Shunga dynasty",
      "The Gupta dynasty"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) The Kushana dynasty. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 3, 43.4% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "Where is the Mauryan rock-cut architecture known as the Lomasa Rishi cave located in modern India ?",
    "options": [
      "Ajanta caves",
      "Ellora caves",
      "Barabar hills",
      "Udayagiri hills"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Barabar hills. Asked in SSC CGL Tier 1 2026 (24 Oct 2026 · Shift 2, 43.7% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "What was the primary purpose of the saddle querns discovered at Harappan sites?",
    "options": [
      "For making sharp weapons",
      "For grinding daily cereals",
      "For building tall houses",
      "For digging deep rivers"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) For grinding daily cereals. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 1, 43.8% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "Which highly valued blue stone was procured by the Harappan Civilization from Shortughai in Afghanistan?",
    "options": [
      "Steatite",
      "Lapis lazuli",
      "Jasper",
      "Blue quartz"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Lapis lazuli. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 3, 44.4% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "What distinguishes the Harappan bronze female figurine from the steatite statue?",
    "options": [
      "She wears detailed garments.",
      "She lacks any body jewellery.",
      "She has short hair fillets.",
      "She is largely unclad."
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) She is largely unclad.. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 1, 44.5% correct)."
  },
  {
    "topic": "Buddhism & Jainism",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_buddhism_jainism",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "Which among the following is NOT a feature of a stupa?",
    "options": [
      "Harmika",
      "Artha Mandapa",
      "Pradakshina Patha",
      "Torana"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Artha Mandapa. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 2, 44.5% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "Which evidence challenges an iron-based PGW (Painted Grey Ware) culture in Rigvedic culture?",
    "options": [
      "Presence of horse bones",
      "Discovery of mud houses",
      "Absence of iron objects",
      "Use of Harappan pottery"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Absence of iron objects. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 1, 48.4% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "10OS2",
    "shiftLabel": "10 Oct Shift 2",
    "examDateLabel": "10 Oct 2026 · Shift 2",
    "question": "Choose the correctly matched pairs related to archaeological features.\n1. Lothal – Dockyard\n2. Ropar – Horse burial\n3. Mehrgarh – Early agriculture",
    "options": [
      "1 and 3 only",
      "2 and 3 only",
      "1 and 2 only",
      "1, 2, and 3"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) 1 and 3 only. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 2, 48.5% correct)."
  },
  {
    "topic": "Gupta Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_gupta_empire",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "Which Gupta dynasty's fiscal term is correctly matched with its meaning?",
    "options": [
      "Dhanya – levy on precious metals",
      "Hiranya – gold/cash tax",
      "Vaishthika – share of produce",
      "Bhaga – penalty for offences"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Hiranya – gold/cash tax. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 1, 49.9% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "Which of the following is NOT one of the Rig Vedic Gods?",
    "options": [
      "Indra",
      "Pasupathi",
      "Prithvi",
      "Varuna"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Pasupathi. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 2, 50.6% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "Which among the following Harappan cities was divided into three parts, unlike other cities that are usually divided into two parts?",
    "options": [
      "Harappa",
      "Dholavira",
      "Mohenjo-Daro",
      "Lothal"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Dholavira. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 1, 51.3% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "Which archaeological absence at Bhagwanpura suggests its association with an early pre-Iron phase of Rig Vedic culture?",
    "options": [
      "The absence of iron objects",
      "The complete absence of horse and cattle remains",
      "The absence of Painted Grey Ware pottery",
      "The absence of multi-roomed mud structures"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) The absence of iron objects. Asked in SSC CGL Tier 1 2026 (24 Oct 2026 · Shift 1, 51.3% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "What does the absence of the term janapada in the Rig Veda suggest?",
    "options": [
      "Weak tribal ties",
      "Urban political control",
      "Iron-based kingdoms",
      "Lack of territorial states"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Lack of territorial states. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 1, 54.9% correct)."
  },
  {
    "topic": "Ancient South India & Sangam Age",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_sangam_age",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "Which of the following explains the meaning of the term \"Sangam\" in ancient South Indian history, as derived from Sanskrit?",
    "options": [
      "An association of poets",
      "A gathering of priests",
      "An assembly of warriors",
      "A collection of traders"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) An association of poets. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 1, 56.1% correct)."
  },
  {
    "topic": "Buddhism & Jainism",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_buddhism_jainism",
    "shiftCode": "23OS3",
    "shiftLabel": "23 Oct Shift 3",
    "examDateLabel": "23 Oct 2026 · Shift 3",
    "question": "Which material was used in the Mathura School for sculpting Buddha images?",
    "options": [
      "Bronze",
      "Grey schist",
      "Red sandstone",
      "Terracotta"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Red sandstone. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 3, 56.7% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "In which modern-day country is the Neolithic site of Mehrgarh located?",
    "options": [
      "India",
      "Iran",
      "Pakistan",
      "Afghanistan"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Pakistan. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 2, 59.0% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "In which Neolithic site did people live in deep pits to stay warm during the cold winter?",
    "options": [
      "Burzahom",
      "Mehrgarh",
      "Palavoy",
      "Brahmagiri"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Burzahom. Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 1, 59.0% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "Patanjali's Mahabhashya is a detailed commentary on which ancient Sanskrit grammar text?",
    "options": [
      "Manusmriti",
      "Ashtadhyayi",
      "Arthashastra",
      "Natyashastra"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Ashtadhyayi. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 2, 60.2% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "Which Mahajanapada was located at the modern location of Rajori & Hajra (Kashmir) with its capital at Poonch?",
    "options": [
      "The Vatsa Mahajanapada",
      "The Anga Mahajanapada",
      "The Magadh Mahajanapada",
      "The Kamboj Mahajanapada"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) The Kamboj Mahajanapada. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 1, 61.0% correct)."
  },
  {
    "topic": "Buddhism & Jainism",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_buddhism_jainism",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "Which Buddhist council was held during the rule of King Kalashoka, the successor of the Shishunaga dynasty?",
    "options": [
      "The first Buddhist council",
      "The second Buddhist council",
      "The third Buddhist council",
      "The fourth Buddhist council"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) The second Buddhist council. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 3, 63.8% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "16OS2",
    "shiftLabel": "16 Oct Shift 2",
    "examDateLabel": "16 Oct 2026 · Shift 2",
    "question": "Why is post-collapse continuity rejected in harappan culture?",
    "options": [
      "Cities and script vanished",
      "Kushans invaded immediately",
      "North India was abandoned",
      "Writing evolved smoothly"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Cities and script vanished. Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 2, 66.2% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "What underpins the modern academic consensus regarding the end of the Indus civilization?",
    "options": [
      "A single catastrophic tectonic event",
      "Explanations relying purely on human warfare",
      "A mixture of natural and human factors",
      "Total certainty regarding river diversion"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) A mixture of natural and human factors. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 1, 68.0% correct)."
  },
  {
    "topic": "Gupta Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_gupta_empire",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "Who among the following is the author of the Sanskrit play Mudrarakshasa?",
    "options": [
      "Kalidasa",
      "Banabhatta",
      "Vishakadatta",
      "Brihatratha"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Vishakadatta. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 1, 69.2% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "What was the capital of Avanti in the 6th century B.C?",
    "options": [
      "Taxila",
      "Pataliputra",
      "Ayodhya",
      "Ujjain"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Ujjain. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 1, 70.3% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "Which of the following pairs is INCORRECTLY matched about the four Vedas?",
    "options": [
      "Rigveda - Hymns of praise",
      "Yajurveda - Rituals and sacrificial prayers",
      "Samaveda - Philosophical teachings",
      "Atharvaveda - Spells to ward off evils and diseases"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Samaveda - Philosophical teachings. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 1, 70.7% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "Which Mahajanapada was located at the modern location of Munger and Bhagalpur with its capital at Champa?",
    "options": [
      "The Vatsa Mahajanapada",
      "The Anga Mahajanapada",
      "The Magadh Mahajanapada",
      "The Kasi Mahajanapada"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) The Anga Mahajanapada. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 2, 70.9% correct)."
  },
  {
    "topic": "Buddhism & Jainism",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_buddhism_jainism",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "What major doctrinal change occurred during the fourth Buddhist council held under the reign of the King Kanishka?",
    "options": [
      "Abolished the varna system",
      "Split Buddhism in two sects",
      "Adopted the Middle Path",
      "Banned all animal sacrifices"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Split Buddhism in two sects. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 3, 74.5% correct)."
  },
  {
    "topic": "Ancient South India & Sangam Age",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_sangam_age",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "Consider the following statements regarding the Dravida style of temple architecture:\n1. Dravida temples are typically enclosed within a compound wall.\n2. The main entrance gateway to the temple complex is known as a Gopuram.\nWhich of the statements given above is/are correct?",
    "options": [
      "1 only",
      "2 only",
      "Both 1 and 2",
      "Neither 1 nor 2"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Both 1 and 2. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 2, 77.1% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "UNESCO has recognized which of the following as intangible cultural heritage from India?",
    "options": [
      "Bollywood film songs",
      "Baul songs and Vedic chanting",
      "Punjabi pop music",
      "Ghazals by contemporary artists"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Baul songs and Vedic chanting. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 3, 79.4% correct)."
  },
  {
    "topic": "Gupta Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_gupta_empire",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "Who authored the famous Prayaga Prashasti praising Samudragupta's achievements?",
    "options": [
      "Harisena",
      "Kalidasa",
      "Aryabhata",
      "Faxian"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Harisena. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 3, 79.6% correct)."
  },
  {
    "topic": "Buddhism & Jainism",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_buddhism_jainism",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "With which religion are Gandhara and Mathura schools of art primarily associated?",
    "options": [
      "Sikhism",
      "Buddhism",
      "Christianity",
      "Jainism"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Buddhism. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 1, 80.6% correct)."
  },
  {
    "topic": "Gupta Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_gupta_empire",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "Who among the following rulers is known as the Napoleon of India?",
    "options": [
      "Samudragupta",
      "Chandragupta II",
      "Chandragupta Maurya",
      "Kanishka"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Samudragupta. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 1, 83.6% correct)."
  },
  {
    "topic": "Vedic Culture",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_vedic_culture",
    "shiftCode": "10OS2",
    "shiftLabel": "10 Oct Shift 2",
    "examDateLabel": "10 Oct 2026 · Shift 2",
    "question": "Which detail reflects women's public participation in early Rig Vedic society?",
    "options": [
      "They held hereditary positions as tribal chiefs.",
      "They alone managed all religious property.",
      "They actively attended the sabha and vidatha.",
      "They commanded separate military units."
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) They actively attended the sabha and vidatha.. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 2, 84.0% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "What was a unique feature of the bricks used in the buildings of Mohenjo-Daro?",
    "options": [
      "Standardized dimensional ratio",
      "Brightly painted with natural dyes",
      "Completely spherical shape",
      "Made using glass"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Standardized dimensional ratio. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 2, 84.5% correct)."
  },
  {
    "topic": "Mahajanapadas, Mauryan & Post-Mauryan Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_mahajanapadas_mauryan",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "Who is the author of the grammar text Ashtadhyayi?",
    "options": [
      "Patanjali",
      "Panini",
      "Kalidasa",
      "Bharata"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Panini. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 1, 84.7% correct)."
  },
  {
    "topic": "Gupta Empire",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_gupta_empire",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "The Harshacharita was composed by which writer?",
    "options": [
      "Kalidasa",
      "Banabhatta",
      "Dandin",
      "Bharata"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Banabhatta. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 2, 87.0% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "Which of the following best describes the architectural layout of the roads and streets in the Lower Town of Mohenjo-Daro?",
    "options": [
      "Exact grid pattern",
      "Circular pattern",
      "Wavy lines pattern",
      "Sharp star pattern"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Exact grid pattern. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 2, 90.9% correct)."
  },
  {
    "topic": "Prehistoric Period & Indus Valley Civilization",
    "subTopic": "Ancient History",
    "headingId": "ancient-history",
    "targetQuizId": "default_ga_ancient_history_prehistoric_ivc",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "Which of the following is the correct order of Stone Age periods?",
    "options": [
      "Mesolithic → Palaeolithic → Neolithic",
      "Neolithic → Mesolithic → Palaeolithic",
      "Palaeolithic → Mesolithic → Neolithic",
      "Palaeolithic → Neolithic → Mesolithic"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Palaeolithic → Mesolithic → Neolithic. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 3, 94.0% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "Aurangzeb issued the Fatawa-i-Alamgiri in which year?",
    "options": [
      "1675 CE",
      "1667 CE",
      "1680 CE",
      "1670 CE"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) 1675 CE. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 1, 11.9% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "Which ancient route did Sher Shah Suri reconstruct and extend under the name Sadak-e-Azam?",
    "options": [
      "A Silk Road trading route",
      "An ancient Mauryan route",
      "A provincial Maratha highway",
      "A Mughal military bypass"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) An ancient Mauryan route. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 3, 14.4% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "What did the term 'Fawazil' represent during the Sultanate period?",
    "options": [
      "Additional extra payment specially given to the nobles.",
      "Land revenue regularly assigned in lieu of salary.",
      "Excess amount paid to the exchequer by the Iqtadars.",
      "Illegal exactions forcibly extracted from the peasants."
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Excess amount paid to the exchequer by the Iqtadars.. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 3, 16.2% correct)."
  },
  {
    "topic": "Bhakti & Sufi Movement",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_bhakti_sufi",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "What does the term 'malfuzat' primarily refer to in the context of medieval Indian Sufism?",
    "options": [
      "Doctrinal treatises written by Sufi saints",
      "Royal edicts granting patronage to khanqahs",
      "Recorded conversations and teachings of saints",
      "Mystical poetry composed in regional languages"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Recorded conversations and teachings of saints. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 3, 17.0% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "What does the term \"jama\" refer to in the Mughal revenue system?",
    "options": [
      "Actual revenue collected during the year.",
      "Estimated revenue assessed from an area.",
      "Tax-free land grant to religious institutions.",
      "Revenue assigned to jagirdars."
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Estimated revenue assessed from an area.. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 3, 19.9% correct)."
  },
  {
    "topic": "Vijayanagara & Bahmani Kingdom",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_vijayanagara_bahmani",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "The Bijapur Sultan who patronized Ibrahim Rauza and Gol Gumbaz was:",
    "options": [
      "Yusuf Adil Shah",
      "Ibrahim Adil Shah I",
      "Ibrahim Adil Shah II",
      "Ali Adil Shah"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Ibrahim Adil Shah II. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 2, 20.2% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "The architectural style combining Islamic arches with Hindu motifs is best exemplified by:",
    "options": [
      "Quwwat-ul-Islam Mosque",
      "Taj Mahal",
      "Char Minar",
      "Gol Gumbaz"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Quwwat-ul-Islam Mosque. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 2, 31.1% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "The arrival of Babur into the Indian subcontinent led to which of the following developments?\n1. Introduction of paper currency in the Indian subcontinent.\n2. Establishment of the Timurid dynasty in the region.",
    "options": [
      "1 only",
      "2 only",
      "Both 1 and 2",
      "Neither 1 nor 2"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) 2 only. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 1, 32.1% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "Regarding which Sultan did the historian Ziauddin Barani write: \"When he attained Kingship, he was fully independent of the rules and orders of Shariat\"?",
    "options": [
      "Iltutmish",
      "Balban",
      "Alauddin Khalji",
      "Muhammad Bin Tughluq"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Alauddin Khalji. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 1, 32.7% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Which province is described as the richest province of the Mughal Empire?",
    "options": [
      "Awadh",
      "Bengal",
      "Gujarat",
      "Malwa"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Bengal. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 3, 34.4% correct)."
  },
  {
    "topic": "Maratha Empire",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_maratha_empire",
    "shiftCode": "23OS3",
    "shiftLabel": "23 Oct Shift 3",
    "examDateLabel": "23 Oct 2026 · Shift 3",
    "question": "The Treaty of Purandar (1665) was signed between Shivaji and which Mughal general?",
    "options": [
      "Shaista Khan",
      "Jai Singh I",
      "Aurangzeb",
      "Murad Baksh"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Jai Singh I. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 3, 35.8% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "27OS3",
    "shiftLabel": "27 Oct Shift 3",
    "examDateLabel": "27 Oct 2026 · Shift 3",
    "question": "The word 'caste' has been derived from which language?",
    "options": [
      "Portuguese",
      "Spanish",
      "English",
      "Chinese"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Portuguese. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 3, 36.2% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "Which Sultan of Delhi adopted the title 'Sikandar-i-Sani'?",
    "options": [
      "Balban",
      "Alauddin Khalji",
      "Muhammad-Bin-Tughluq",
      "Sikandar Lodi"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Alauddin Khalji. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 2, 38.5% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "The construction of Taj Mahal was completed in which year?",
    "options": [
      "1631",
      "1643",
      "1653",
      "1666"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) 1653. Asked in SSC CGL Tier 1 2026 (30 Sep 2026 · Shift 2, 39.1% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "Which of the following best describes Khanazad in the Mughal Mansabdari system?",
    "options": [
      "Foreign nobles appointed from Central Asia and Persia.",
      "Sons or close relatives of serving imperial nobles.",
      "Officers selected through competitive examination.",
      "Governors appointed from provincial elites."
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Sons or close relatives of serving imperial nobles.. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 3, 43.5% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "Consider the following statements regarding Indo-Islamic architecture:\n1. Rubble masonry walls were commonly used in the construction of these buildings.\n2. Mandu is a prominent example of Provincial Style architecture.\nWhich of the statements given above is/are correct?",
    "options": [
      "1 only",
      "2 only",
      "Both 1 and 2",
      "Neither 1 nor 2"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Both 1 and 2. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 3, 44.5% correct)."
  },
  {
    "topic": "Vijayanagara & Bahmani Kingdom",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_vijayanagara_bahmani",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "After the Bahmani Sultanate disintegrated, it split into how many successor states?",
    "options": [
      "Two",
      "Three",
      "Five",
      "Seven"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Five. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 3, 48.9% correct)."
  },
  {
    "topic": "Vijayanagara & Bahmani Kingdom",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_vijayanagara_bahmani",
    "shiftCode": "27OS3",
    "shiftLabel": "27 Oct Shift 3",
    "examDateLabel": "27 Oct 2026 · Shift 3",
    "question": "Which of the following statements regarding the Bahmani Kingdom is INCORRECT?",
    "options": [
      "It was founded by Alauddin Hasan Bahman Shah.",
      "It was constantly in conflict with the Vijayanagara Empire.",
      "Mahmud Gawan was a powerful minister and reformer in the kingdom.",
      "It was known for its extensive sea trade with European powers."
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) It was known for its extensive sea trade with European powers.. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 3, 49.2% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "During Qutbuddin Aibak's reign, which city served as his administrative capital?",
    "options": [
      "Ghazni",
      "Lahore",
      "Delhi",
      "Multan"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Lahore. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 2, 50.1% correct)."
  },
  {
    "topic": "Vijayanagara & Bahmani Kingdom",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_vijayanagara_bahmani",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "Consider these statements regarding the dynasties of Vijayanagara:\n1.Narasimha Saluva ended the Sangama dynasty and started the Saluva dynasty.\n2.Vira Narasimha deposed the last Saluva ruler to start the Tuluva dynasty.\nWhich of the above statements is/are correct?",
    "options": [
      "1 only",
      "2 only",
      "Both 1 and 2",
      "Neither 1 nor 2"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Both 1 and 2. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 2, 50.2% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "15OS1",
    "shiftLabel": "15 Oct Shift 1",
    "examDateLabel": "15 Oct 2026 · Shift 1",
    "question": "In which year did Timur invade India, plundering Delhi?",
    "options": [
      "1398 CE",
      "1401 CE",
      "1389 CE",
      "1405 CE"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) 1398 CE. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 1, 51.2% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "Consider the following statements regarding the Indo-Islamic architecture of Gujarat:\n1. This architectural style incorporated decorative elements from regional Hindu temple traditions.\n2. The bell-and-chain motif was commonly used in the construction of its structures.\nWhich of the statements given above is/are correct?",
    "options": [
      "1 only",
      "2 only",
      "Both 1 and 2",
      "Neither 1 nor 2"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Both 1 and 2. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 1, 55.7% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "What is the correct chronological sequence of the Afghan (Lodi) rulers on the throne of Delhi?",
    "options": [
      "Sikandar Shah—Ibrahim Lodi—Bahlul Khan Lodi",
      "Sikandar Shah—Bahlul Khan Lodi—Ibrahim Lodi",
      "Bahlul Khan Lodi—Sikandar Shah—Ibrahim Lodi",
      "Bahlul Khan Lodi—Ibrahim Lodi—Sikandar Shah"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Bahlul Khan Lodi—Sikandar Shah—Ibrahim Lodi. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 3, 55.9% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "After consolidating his power, which grand title did Sultan Ghiyasuddin Balban assume?",
    "options": [
      "Zill-e-Ilahi",
      "Tuti-e-Hind",
      "Kaisar-e-Hind",
      "Din-e-Ilahi"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Zill-e-Ilahi. Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 1, 58.6% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "Which among the following Mughal emperors did NOT pursue the policy of Sulh-i-Kul?",
    "options": [
      "Akbar",
      "Jahangir",
      "Shah Jahan",
      "Aurangzeb"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Aurangzeb. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 1, 60.1% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "Consider the following statements regarding Indo-Islamic architecture:\n1. It is conventionally divided into the Imperial, Provincial, Mughal, and Deccani styles.\n2. The Provincial style includes the architectural traditions of Gujarat, Bengal, and Jaunpur.\nWhich of the statements given above is/are correct?",
    "options": [
      "1 only",
      "2 only",
      "Both 1 and 2",
      "Neither 1 nor 2"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Both 1 and 2. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 1, 63.0% correct)."
  },
  {
    "topic": "Bhakti & Sufi Movement",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_bhakti_sufi",
    "shiftCode": "10OS2",
    "shiftLabel": "10 Oct Shift 2",
    "examDateLabel": "10 Oct 2026 · Shift 2",
    "question": "The Bhakti saint who promoted unity between Hindus and Muslims and was a disciple of Ramananda:",
    "options": [
      "Surdas",
      "Kabir",
      "Mirabai",
      "Tulsidas"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Kabir. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 2, 63.4% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "Which Sultan of Delhi introduced the token currency made of copper and brass in 1329 AD?",
    "options": [
      "Firoz Shah Tughlaq",
      "Muhammad bin Tughlaq",
      "Alauddin Khalji",
      "Ghiyasuddin Tughlaq"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Muhammad bin Tughlaq. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 2, 66.5% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "The primary objective of the market control measures introduced by Alauddin Khalji was to:",
    "options": [
      "Encouraging maritime trade with Europe",
      "Maintaining a large standing army at low cost",
      "Promoting village self-governance",
      "Reducing the influence of Sufi saints"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Maintaining a large standing army at low cost. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 1, 69.5% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "10OS2",
    "shiftLabel": "10 Oct Shift 2",
    "examDateLabel": "10 Oct 2026 · Shift 2",
    "question": "Which of the following correctly describes the primary historical distinction between the Iqta and Jagir systems in medieval India?",
    "options": [
      "Iqtas were hereditary while Jagirs were temporary.",
      "Jagirs were exclusively religious grants whereas Iqtas were military grants.",
      "Iqta belonged to the Delhi Sultanate, while Jagir was prominent under the Mughals.",
      "Both terms referred to identical institutions throughout medieval India."
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Iqta belonged to the Delhi Sultanate, while Jagir was prominent under the Mughals.. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 2, 73.5% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "The Battle of Khanwa in 1527 CE was fought between Babur and:",
    "options": [
      "Rana Sanga",
      "Medini Rai",
      "Bahadur Shah",
      "Sher Shah Suri"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Rana Sanga. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 2, 73.5% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "Who among the following did NOT ascend the throne of the Delhi Sultanate?",
    "options": [
      "Razia Sultana",
      "Khizr Khan",
      "Malik Kafur",
      "Alauddin Khalji"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Malik Kafur. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 2, 76.2% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "What was the purpose of using the foreshortening technique for inscriptions in Indo-Islamic architecture?",
    "options": [
      "To hide structural flaws in the stone of the building",
      "To make elevated inscriptions appear closer to the viewer",
      "To change the visible colour of the walls",
      "To prevent sunlight from entering the building"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) To make elevated inscriptions appear closer to the viewer. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 3, 79.4% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "5OS3",
    "shiftLabel": "5 Oct Shift 3",
    "examDateLabel": "05 Oct 2026 · Shift 3",
    "question": "Which of the following monuments was NOT built by Emperor Shah Jahan?",
    "options": [
      "Taj Mahal",
      "Red Fort, Delhi",
      "Jama Masjid, Delhi",
      "Humayun's Tomb"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Humayun's Tomb. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 3, 81.4% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "What was a major architectural purpose of intricate jali work in Indo-Islamic buildings?",
    "options": [
      "To increase structural weight and stability",
      "To display abundant construction materials and wealth",
      "To filter light while providing ventilation and privacy",
      "To determine building height and proportion"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) To filter light while providing ventilation and privacy. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 3, 82.2% correct)."
  },
  {
    "topic": "Delhi Sultanate",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_delhi_sultanate",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "Arrange the following dynasties in the correct chronological order in which they ruled Delhi:\n1.Khalji\n2.Lodi\n3.Sayyid\n4.Slave",
    "options": [
      "1, 2, 4, 3",
      "1, 2, 3, 4",
      "2, 3, 4, 1",
      "4, 1, 3, 2"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) 4, 1, 3, 2. Asked in SSC CGL Tier 1 2026 (24 Oct 2026 · Shift 2, 85.6% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "The concept of Sulh-i-Kul (peace for all) was most systematically implemented under which Mughal emperor?",
    "options": [
      "Babur",
      "Humayun",
      "Akbar",
      "Aurangzeb"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Akbar. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 1, 85.8% correct)."
  },
  {
    "topic": "Early Medieval Kingdoms",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_early_kingdoms",
    "shiftCode": "16OS3",
    "shiftLabel": "16 Oct Shift 3",
    "examDateLabel": "16 Oct 2026 · Shift 3",
    "question": "Which of the following is NOT a Rajput architectural example?",
    "options": [
      "Amber Fort",
      "Mehrangarh Fort",
      "Udaipur City Palace",
      "Fatehpur Sikri"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Fatehpur Sikri. Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 3, 88.5% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "16OS3",
    "shiftLabel": "16 Oct Shift 3",
    "examDateLabel": "16 Oct 2026 · Shift 3",
    "question": "Sher Shah Suri is remembered for:",
    "options": [
      "Founding the Mansabdari system",
      "Building the Grand Trunk Road & administrative reforms",
      "Construction of Fatehpur Sikri",
      "Abolishing jizya"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Building the Grand Trunk Road & administrative reforms. Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 3, 92.6% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "27OS3",
    "shiftLabel": "27 Oct Shift 3",
    "examDateLabel": "27 Oct 2026 · Shift 3",
    "question": "Mughal architecture is most prominently known for which element?",
    "options": [
      "Stupas",
      "Domes and minarets",
      "Step wells",
      "Wooden structures"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Domes and minarets. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 3, 95.7% correct)."
  },
  {
    "topic": "Mughal Empire & Sur Dynasty",
    "subTopic": "Medieval History",
    "headingId": "medieval-history",
    "targetQuizId": "default_ga_medieval_mughal_sur",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "Which Mughal emperor commissioned the construction of the Taj Mahal?",
    "options": [
      "Akbar",
      "Shah Jahan",
      "Humayun",
      "Aurangzeb"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Shah Jahan. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 3, 98.0% correct)."
  },
  {
    "topic": "Tribal & Peasant Movements",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_tribal_peasant",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "What was the main reason behind the rise of the poligars against the East India Company in South India?",
    "options": [
      "They objected to losing their hereditary revenue rights and were first angered over increased taxation.",
      "They objected to losing their hereditary sovereign status and were first angered over taxation.",
      "They objected to losing their hereditary military privileges and were first angered over Company interference.",
      "They objected to losing their hereditary local authority and were first angered over British administrative control."
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) They objected to losing their hereditary sovereign status and were first angered over taxation.. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 3, 7.6% correct)."
  },
  {
    "topic": "Social & Religious Reforms",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_social_reforms",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "Andhra Mahila Sabha was founded by which of the following Indian freedom fighters to provide education to women?",
    "options": [
      "Rukmini Lakshmipathi",
      "Chityala Ilamma",
      "Baru Alivelamma",
      "Durgabai Deshmukh"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Durgabai Deshmukh. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 1, 17.0% correct)."
  },
  {
    "topic": "Freedom Struggle",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_freedom_struggle",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "Which of the following women freedom fighters was known as the 'Agni of India'?",
    "options": [
      "Durgawati Devi",
      "Kamaladevi Chattopadhyay",
      "Captain Lakshmi Sehgal",
      "Usha Mehta"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Durgawati Devi. Asked in SSC CGL Tier 1 2026 (30 Sep 2026 · Shift 2, 17.1% correct)."
  },
  {
    "topic": "Social & Religious Reforms",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_social_reforms",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "The Hindu Widows' Remarriage Act was passed during the tenure of which Governor-General of India?",
    "options": [
      "Lord Cornwallis",
      "Lord Canning",
      "Lord William Bentinck",
      "Lord Ripon"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Lord Canning. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 1, 24.3% correct)."
  },
  {
    "topic": "Advent of Europeans & British Expansion",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_expansion",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "Which of the following was not one of the principal reasons for Siraj-ud-Daula's hostility towards the English East India Company in 1756?",
    "options": [
      "The Company fortified Calcutta without the Nawab's permission.",
      "The Company gave asylum to Krishna Das, the son of Raj Ballabh.",
      "The Company demanded the abolition of all inland duties on the salt trade.",
      "The Company misused its trade privileges, causing financial losses to the Nawab."
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) The Company demanded the abolition of all inland duties on the salt trade.. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 3, 26.0% correct)."
  },
  {
    "topic": "Social & Religious Reforms",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_social_reforms",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "Which Indian social reformer worked for leprosy patients and founded Anandwan?",
    "options": [
      "Baba Amte",
      "Vinoba Bhave",
      "Jayaprakash Narayan",
      "E. V. Ramasamy"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Baba Amte. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 1, 29.6% correct)."
  },
  {
    "topic": "Freedom Struggle",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_freedom_struggle",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "Which of the following freedom fighters was given the title 'Daughter of the hills' by Jawaharlal Nehru?",
    "options": [
      "Chandraprava Saikiani",
      "Mahadevi Verma",
      "Rani Gaidinliu",
      "Kanaklata Barua"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Rani Gaidinliu. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 2, 38.1% correct)."
  },
  {
    "topic": "Advent of Europeans & British Expansion",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_expansion",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "Which event led to the failure of the Dutch attempt, supported by Mir Jafar, to challenge English power in Bengal?",
    "options": [
      "The Dutch were defeated by the English at Bedara in November 1759.",
      "The Dutch were betrayed by Mir Jafar before the battle in November 1759.",
      "The Dutch were defeated by French forces supporting the English in November 1759.",
      "The Dutch were compelled to withdraw without fighting the English in November 1759."
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) The Dutch were defeated by the English at Bedara in November 1759.. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 3, 44.1% correct)."
  },
  {
    "topic": "British Administration & Economic Policy",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_administration",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "During whose tenure was the Vernacular Press Act, which sought to restrict newspapers published in Indian languages, enacted?",
    "options": [
      "Lord Ripon",
      "Lord Lytton",
      "Lord Curzon",
      "Lord Mayo"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Lord Lytton. Asked in SSC CGL Tier 1 2026 (24 Oct 2026 · Shift 2, 47.1% correct)."
  },
  {
    "topic": "Advent of Europeans & British Expansion",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_expansion",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "What happened to Mir Kasim after his final defeat by the East India Company and its forces?",
    "options": [
      "He was restored as the Nawab of Bengal in 1765.",
      "He lived in exile and died near Delhi in 1777.",
      "He was appointed governor of Delhi by Shah Alam II in 1766.",
      "He settled in Calcutta under Company protection in 1764."
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) He lived in exile and died near Delhi in 1777.. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 3, 47.3% correct)."
  },
  {
    "topic": "Freedom Struggle",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_freedom_struggle",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "Under the Communal Award, what electoral right was granted to the Depressed Classes?",
    "options": [
      "Contest local and provincial elections",
      "Vote in separate and general electorates",
      "Form separate provinces and administrative regions",
      "Boycott legislatures and elections"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Vote in separate and general electorates. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 3, 49.7% correct)."
  },
  {
    "topic": "British Administration & Economic Policy",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_administration",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "Which field did the Hunter Commission examine?",
    "options": [
      "Judiciary",
      "Education",
      "Police reforms",
      "Agriculture"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Education. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 1, 51.0% correct)."
  },
  {
    "topic": "British Administration & Economic Policy",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_administration",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "Who among the following is primarily credited with introducing the Ryotwari system in the Madras Presidency?",
    "options": [
      "Holt Mackenzie",
      "Thomas Munro",
      "Cornwallis",
      "William Bentinck"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Thomas Munro. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 1, 51.3% correct)."
  },
  {
    "topic": "Freedom Struggle",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_freedom_struggle",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "During the Indian freedom struggle, who organized the 'Secret Congress Radio' that broadcasted recorded messages from Gandhiji?",
    "options": [
      "Usha Mehta",
      "Alluri Sitarama Raju",
      "Kanuri Lakshmibai",
      "Oruganti Mahalakshmamma"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Usha Mehta. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 2, 57.7% correct)."
  },
  {
    "topic": "Social & Religious Reforms",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_social_reforms",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "Which of the following leaders played a major organisational role in the Kheda Satyagraha?",
    "options": [
      "Motilal Nehru",
      "Chittaranjan Das",
      "Vallabhbhai Patel",
      "Subhas Chandra Bose"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Vallabhbhai Patel. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 1, 59.2% correct)."
  },
  {
    "topic": "British Administration & Economic Policy",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_administration",
    "shiftCode": "15OS1",
    "shiftLabel": "15 Oct Shift 1",
    "examDateLabel": "15 Oct 2026 · Shift 1",
    "question": "The primary aim of the \"Arms Act\" passed by the British government in 1878 was to:",
    "options": [
      "Encourage Indians to join the British Indian Army.",
      "Regulate the manufacturing and sale of firearms by Europeans in India.",
      "Prevent Indians from possessing firearms without a license.",
      "Promote the development of indigenous arms manufacturing in India."
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Prevent Indians from possessing firearms without a license.. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 1, 60.0% correct)."
  },
  {
    "topic": "Advent of Europeans & British Expansion",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_expansion",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Which technological advantage did the firearms used by the English forces generally have over many traditional weapons used by Indian armies?",
    "options": [
      "They had a shorter range and could be fired less rapidly.",
      "They had a longer range and could be fired more rapidly.",
      "They were produced locally and could be supplied more easily.",
      "They required less training and could be operated more easily."
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) They had a longer range and could be fired more rapidly.. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 3, 60.5% correct)."
  },
  {
    "topic": "Advent of Europeans & British Expansion",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_expansion",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "What was the primary initial objective of the English East India Company in acquiring territorial control in India?",
    "options": [
      "To weaken and abolish the existing Indian kingdoms",
      "To conquer and administer territories under an agreement with the Dutch",
      "To support and strengthen the political authority of the Mughal Empire",
      "To safeguard and promote its commercial interests"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) To safeguard and promote its commercial interests. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 3, 61.0% correct)."
  },
  {
    "topic": "Social & Religious Reforms",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_social_reforms",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "The \"Age of Consent Act\" of 1891 primarily aimed to:",
    "options": [
      "Grant voting rights to women in British India.",
      "Raise the minimum legal age for the marriage of girls.",
      "Prohibit child labor in factories and mines.",
      "Introduce compulsory education for children below the age of twelve."
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Raise the minimum legal age for the marriage of girls.. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 2, 64.3% correct)."
  },
  {
    "topic": "British Administration & Economic Policy",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_administration",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "What accurately describes the British policy and outcome regarding slavery in India up to 1843?",
    "options": [
      "The Company promptly abolished slavery under the 1811 law",
      "Slavery ended through mass resistance by Indian peasants",
      "Abolition came slowly through delayed legislation and limited enforcement",
      "Slavery was banned immediately after Britain's 1820 reforms"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Abolition came slowly through delayed legislation and limited enforcement. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 1, 65.0% correct)."
  },
  {
    "topic": "Advent of Europeans & British Expansion",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_expansion",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "Whose combined forces did Major Hector Munro defeat in the Battle of Buxar?",
    "options": [
      "Mir Jafar, Shuja-ud-Daula, and Shah Alam II",
      "Mir Qasim, Shuja-ud-Daula, and Shah Alam II",
      "Mir Qasim, Najm-ud-Daula, and the Nizam",
      "Siraj-ud-Daula, Mir Jafar, and the Marathas"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Mir Qasim, Shuja-ud-Daula, and Shah Alam II. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 3, 67.2% correct)."
  },
  {
    "topic": "British Administration & Economic Policy",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_administration",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "The introduction of English as the medium of instruction in Indian schools was largely a result of the recommendations made by:",
    "options": [
      "The Hunter Commission",
      "The Wood's Despatch",
      "The Sadler Commission",
      "The Sargent Scheme"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) The Wood's Despatch. Asked in SSC CGL Tier 1 2026 (30 Sep 2026 · Shift 2, 67.2% correct)."
  },
  {
    "topic": "British Administration & Economic Policy",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_administration",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "The \"Wood's Despatch\" of 1854 is considered a landmark in the history of Indian education because it:",
    "options": [
      "Advocated for the complete withdrawal of government support from education.",
      "Proposed the establishment of universities in the presidency towns of Calcutta, Bombay, and Madras.",
      "Recommended that Sanskrit and Persian should be the primary languages of instruction.",
      "Led to the immediate implementation of free and compulsory primary education across India."
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Proposed the establishment of universities in the presidency towns of Calcutta, Bombay, and Madras.. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 2, 67.7% correct)."
  },
  {
    "topic": "British Administration & Economic Policy",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_administration",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "The \"Permanent Settlement\" of revenue in Bengal was introduced in 1793 by which Governor-General?",
    "options": [
      "Lord Wellesley",
      "Lord Cornwallis",
      "Warren Hastings",
      "Sir John Shore"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Lord Cornwallis. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 3, 70.5% correct)."
  },
  {
    "topic": "British Administration & Economic Policy",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_administration",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "Which commission was appointed in 1882 to review the progress of education since Wood's Despatch?",
    "options": [
      "Sadler Commission",
      "Hunter Commission",
      "Raleigh Commission",
      "Hartog Committee"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Hunter Commission. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 3, 71.2% correct)."
  },
  {
    "topic": "Freedom Struggle",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_freedom_struggle",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "At which session was the Purna Swaraj resolution formally adopted?",
    "options": [
      "Lahore",
      "Karachi",
      "Lucknow",
      "Surat"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Lahore. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 1, 71.7% correct)."
  },
  {
    "topic": "Advent of Europeans & British Expansion",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_expansion",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "What happened to the power of Bengal between 1757 and 1765?",
    "options": [
      "It moved gradually from the British to the Nawabs of Bengal.",
      "It moved gradually from the Nawabs of Bengal to the British.",
      "It remained gradually divided between the Nawabs of Bengal and the British.",
      "It moved gradually from the Nawabs of Bengal back to Mughal control."
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) It moved gradually from the Nawabs of Bengal to the British.. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 3, 73.2% correct)."
  },
  {
    "topic": "Freedom Struggle",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_freedom_struggle",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "Under whose leadership was Purna Swaraj formally adopted at the Lahore Session?",
    "options": [
      "Subhas Chandra Bose",
      "Rajendra Prasad",
      "Jawaharlal Nehru",
      "Vallabhbhai Patel"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Jawaharlal Nehru. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 1, 80.1% correct)."
  },
  {
    "topic": "Social & Religious Reforms",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_social_reforms",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "Which Governor-General of India abolished the practice of sati through Regulation XVII?",
    "options": [
      "Lord Ripon",
      "Lord William Bentinck",
      "Lord Dalhousie",
      "Lord Cornwallis"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Lord William Bentinck. Asked in SSC CGL Tier 1 2026 (30 Sep 2026 · Shift 3, 81.8% correct)."
  },
  {
    "topic": "Freedom Struggle",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_freedom_struggle",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "Which incident prompted Mahatma Gandhi to withdraw the Non-Cooperation Movement?",
    "options": [
      "Jallianwala Bagh",
      "Kakori Case",
      "Chauri Chaura",
      "Bardoli Satyagraha"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Chauri Chaura. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 2, 83.8% correct)."
  },
  {
    "topic": "Freedom Struggle",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_freedom_struggle",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "Who chaired the Punjab and Bengal Boundary Commissions that demarcated the borders between India and Pakistan?",
    "options": [
      "Lord Wavell",
      "Sir Stafford Cripps",
      "Lord Mountbatten",
      "Sir Cyril Radcliffe"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Sir Cyril Radcliffe. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 3, 83.9% correct)."
  },
  {
    "topic": "British Administration & Economic Policy",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_administration",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "The primary aim of the \"Land Revenue Policy\" introduced by the British in India was to:",
    "options": [
      "Promote the welfare and prosperity of Indian farmers.",
      "Establish a fair and equitable system of land ownership.",
      "Maximize the revenue collected from land for the British government.",
      "Encourage the cultivation of food crops to ensure food security."
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Maximize the revenue collected from land for the British government.. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 1, 92.0% correct)."
  },
  {
    "topic": "Freedom Struggle",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_freedom_struggle",
    "shiftCode": "23OS3",
    "shiftLabel": "23 Oct Shift 3",
    "examDateLabel": "23 Oct 2026 · Shift 3",
    "question": "Who launched the Champaran campaign in 1917?",
    "options": [
      "Sardar Vallabhai Patel",
      "Mahatma Gandhi",
      "Rabindranath Tagore",
      "Jyotiba Phule"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Mahatma Gandhi. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 3, 93.7% correct)."
  },
  {
    "topic": "Social & Religious Reforms",
    "subTopic": "Modern History",
    "headingId": "modern-history",
    "targetQuizId": "default_ga_modern_social_reforms",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "The \"Bengal Sati Regulation\" passed in 1829, which outlawed the practice of Sati, was primarily due to the efforts of:",
    "options": [
      "Lord Dalhousie and the Sepoy Mutiny",
      "Mahatma Gandhi and the Non-Cooperation Movement",
      "Lord William Bentinck and Raja Ram Mohan Roy",
      "Lord Curzon and the Partition of Bengal"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Lord William Bentinck and Raja Ram Mohan Roy. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 2, 95.1% correct)."
  },
  {
    "topic": "Forests, Grasslands & National Parks",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_forests_grasslands_parks",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "Consider the following pairs of States and their share in India's mangrove coverage and choose the correct option:\n1.Gujarat — 23.66%\n2.Odisha — 12.39%",
    "options": [
      "Only 1",
      "Only 2",
      "Both 1 and 2 are correct",
      "Neither 1 nor 2 is correct"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Only 1. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 2, 3.5% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "Which of the following statements is CORRECT about 'Deepor Beel'?",
    "options": [
      "It is a man made lake located in the state of Assam.",
      "It is located in former channel of the Manas River.",
      "The Kalmani and Basistha rivers are their main water sources.",
      "It is a wetland that is being considered for Ramsar site designation."
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) The Kalmani and Basistha rivers are their main water sources.. Asked in SSC CGL Tier 1 2026 (24 Oct 2026 · Shift 2, 4.2% correct)."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "With reference to the 'Indian Ocean Dipole (IOD)', which of the following statements is/are correct?\n1. IOD phenomenon is characterized by a difference in sea surface temperature between the tropical Western Indian Ocean and the tropical Eastern Pacific Ocean.\n2. An IOD phenomenon can influence an El Niño's impact on the monsoon.",
    "options": [
      "Only 1",
      "Only 2",
      "Both 1 and 2",
      "Neither 1 nor 2"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Only 2. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 1, 6.0% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "In which district of Odisha is the Bonai iron ore mine located?",
    "options": [
      "Mayurbhanj",
      "Sundergarh",
      "Kendujhar",
      "Singhbhum"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Sundergarh. Asked in SSC CGL Tier 1 2026 (24 Oct 2026 · Shift 2, 6.6% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "Which among the following pair of mountain peak and their altitude in the Andaman and Nicobar Islands is correctly matched?",
    "options": [
      "Saddle peak -742 m",
      "Mount Diavolo – 591 m",
      "Mount Koyob – 476 m",
      "Mount Thuiller– 642 m"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Mount Thuiller– 642 m. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 1, 7.5% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "Which of the following places does the Chenab river originate?",
    "options": [
      "Lahaul valley",
      "Near Rohtang Pass",
      "Near Manasarovar Lake",
      "Verinag"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Lahaul valley. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 2, 8.3% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Which of the following is a major manganese mining area in Odisha?",
    "options": [
      "Gangpur",
      "Rourkela",
      "Cuttack",
      "Chitradurg"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Gangpur. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 3, 9.8% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "During a transit, a planet blocks 1% of its star's light. Assuming the star has uniform brightness, what is the ratio of the planet's radius to the star's radius?",
    "options": [
      "0.01",
      "0.1",
      "0.2",
      "0.5"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) 0.1. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 1, 11.4% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "Which mineral is associated with Gangpur and Sundergarh in Odisha?",
    "options": [
      "Coal",
      "Petroleum",
      "Manganese",
      "Bauxite"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Manganese. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 3, 11.6% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "Which location of Karnataka is associated with manganese mining?",
    "options": [
      "Tumakuru",
      "Bhandara",
      "Kalahandi",
      "Vijayapura"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Tumakuru. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 1, 13.4% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "15OS1",
    "shiftLabel": "15 Oct Shift 1",
    "examDateLabel": "15 Oct 2026 · Shift 1",
    "question": "Consider the following statements regarding India-Nepal cooperation on transboundary rivers:\n1) India and Nepal have jointly established the Pancheshwar Development Authority (PDA) to execute the Mahakali Treaty provisions on the Sarda River.\n2) The Flood Forecasting & Early Warning System between India and Nepal is updated quarterly during monsoon seasons.\nWhich of the above is/are correct?",
    "options": [
      "Only 1",
      "Only 2",
      "1 and 2 both are correct",
      "Neither 1 nor 2 is correct"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Only 1. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 1, 13.9% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "The river Barak is an important river of:",
    "options": [
      "Manipur, Mizoram, and Assam",
      "Assam, Tripura and Manipur",
      "Nagaland, Arunachal Pradesh and Assam",
      "Tripura, Nagaland and Assam"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Manipur, Mizoram, and Assam. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 1, 14.1% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "Which two geological zones are separated by the Main Central Thrust?",
    "options": [
      "Plains and Shiwaliks",
      "Greater Himalayas and Trans-Himalayas",
      "Greater and Lesser Himalayas",
      "Shiwaliks and Lesser Himalayas"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Greater and Lesser Himalayas. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 2, 14.2% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "Bara Pani Lake is located in which Indian state?",
    "options": [
      "Arunachal Pradesh",
      "Jammu and Kashmir",
      "Uttarakhand",
      "Meghalaya"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Meghalaya. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 1, 14.2% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "Which is NOT a major thermal power station in India?",
    "options": [
      "Vijayawada",
      "Nashik",
      "Sabarmati",
      "Tarapur"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Tarapur. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 2, 14.6% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "16OS2",
    "shiftLabel": "16 Oct Shift 2",
    "examDateLabel": "16 Oct 2026 · Shift 2",
    "question": "Which pulse is also called pigeon pea?",
    "options": [
      "Gram",
      "Moong",
      "Arhar",
      "Masur"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Arhar. Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 2, 14.8% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "Which location in Rajasthan is known for uranium deposits?",
    "options": [
      "Jaisalmer",
      "Udaipur",
      "Kota",
      "Bikaner"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Udaipur. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 2, 15.6% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "Which is NOT a major thermal power station in India?",
    "options": [
      "Vijayawada",
      "Nashik",
      "Sabarmati",
      "Tarapur"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Tarapur. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 1, 15.7% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "Which district in Madhya Pradesh has important deposits of bauxite?",
    "options": [
      "Panna",
      "Katni",
      "Jhabua",
      "Indore"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Katni. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 1, 16.0% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "Which African country lies on the western rim of the Indian Ocean?",
    "options": [
      "Kenya",
      "Libya",
      "Tunisia",
      "Morocco"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Kenya. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 1, 16.5% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "28OS3",
    "shiftLabel": "28 Oct Shift 3",
    "examDateLabel": "28 Oct 2026 · Shift 3",
    "question": "Which unsung hero is known for reviving traditional water harvesting systems (Johads) in Rajasthan?",
    "options": [
      "Rajendra Singh",
      "Anna Hazare",
      "Baba Amte",
      "Vandana Shiva"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Rajendra Singh. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 3, 16.6% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "Which two areas are reflected in the contrasting slope directions of the Indian Desert, indicating the drainage orientation?",
    "options": [
      "Punjab Plain and Gujarat Coast",
      "Sindh region and Rann of Kachchh",
      "Thar Plateau and Aravalli Range",
      "Indus Basin and Deccan Plateau"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Sindh region and Rann of Kachchh. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 2, 17.0% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "What does the term \"astheno\" mean in the context of the Earth's mantle?",
    "options": [
      "Strong",
      "Weak",
      "Solid",
      "Molten"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Weak. Asked in SSC CGL Tier 1 2026 (30 Sep 2026 · Shift 2, 17.2% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "The highest peak of the Nicobar group is:",
    "options": [
      "Mount Thullier",
      "Mount Diavolo",
      "Saddle Peak",
      "Mount Koyob"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Mount Thullier. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 1, 17.4% correct)."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "Which National Waterway in India includes stretches of the Godavari and Krishna rivers?",
    "options": [
      "National Waterway-2",
      "National Waterway-3",
      "National Waterway-4",
      "National Waterway-5"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) National Waterway-4. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 2, 18.0% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "15OS1",
    "shiftLabel": "15 Oct Shift 1",
    "examDateLabel": "15 Oct 2026 · Shift 1",
    "question": "Regarding the Earth's mantle dynamics, which statement correctly describes the nature of seismic wave propagation?",
    "options": [
      "S-waves cannot traverse the liquid outer core.",
      "P-waves accelerate rapidly through the Earth's mantle.",
      "Rayleigh waves travel faster than all body waves.",
      "Seismic waves maintain constant velocity in mantle."
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) S-waves cannot traverse the liquid outer core.. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 1, 18.7% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "Which of the following crops is sown all over India except Punjab?",
    "options": [
      "Rice",
      "Wheat",
      "Maize",
      "Tea"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Maize. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 2, 19.2% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Which of the following is the most abundant element in the 'Entire Earth' (from crust to inner core)?",
    "options": [
      "Oxygen",
      "Silicon",
      "Iron",
      "Magnesium"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Iron. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 3, 19.4% correct)."
  },
  {
    "topic": "Forests, Grasslands & National Parks",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_forests_grasslands_parks",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "The Neora Valley National Park is situated in which state?",
    "options": [
      "Himachal Pradesh",
      "West Bengal",
      "Sikkim",
      "Arunachal Pradesh"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) West Bengal. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 1, 19.9% correct)."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "Consider the following statements about the international comparisons of human development:\n1. The territorial area of a country and per capita income are directly related to human development.\n2. Generally, countries with low levels of human development tend to spend more on defence rather than social sectors.\n3. Countries with high levels of human development invest more in the social sectors.\nWhich of the statements given above is/are CORRECT?",
    "options": [
      "1 and 2 only",
      "3 only",
      "2 and 3 only",
      "1, 2 and 3"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) 2 and 3 only. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 1, 20.1% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "Which planet has the highest orbital eccentricity?",
    "options": [
      "Mercury",
      "Venus",
      "Earth",
      "Neptune"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Mercury. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 3, 21.4% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "An asteroid has a semi-major axis (orbital radius) of 9 AU (Astronomical Units). According to Kepler's third law, what is the asteroid's orbital period?",
    "options": [
      "27 years",
      "18 years",
      "17 years",
      "81 years"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) 27 years. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 2, 24.0% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "27OS3",
    "shiftLabel": "27 Oct Shift 3",
    "examDateLabel": "27 Oct 2026 · Shift 3",
    "question": "Which layer of the Earth is primarily responsible for generating its magnetic field?",
    "options": [
      "Crust",
      "Mantle",
      "Outer Core",
      "Inner Core"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Outer Core. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 3, 24.4% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "Which state in India has one of the richest monazite deposits?",
    "options": [
      "Gujarat",
      "Rajasthan",
      "Kerala",
      "Karnataka"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Kerala. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 2, 24.7% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "Regarding pulse production in India, consider the following statements.\n1. Black gram can be cultivated as both kharif and Rabi crops.\n2. Green gram alone accounts for nearly half of pulse production.\n3. In the last three decades, while the production of Kharif pulses has increased, the production of Rabi pulses has decreased.\nWhich of the statements given above is/are CORRECT?",
    "options": [
      "1 only",
      "2 and 3 only",
      "2 only",
      "1 and 2 only"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) 1 only. Asked in SSC CGL Tier 1 2026 (30 Sep 2026 · Shift 2, 24.7% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "Which statement correctly identifies the mechanism behind isostatic equilibrium in the Earth's crust?",
    "options": [
      "Mantle convection prevents crustal vertical movement.",
      "Mountains maintain height via volcanic core pressure.",
      "Crustal sections float based on density differences.",
      "Erosion increases the thickness of mountain roots."
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Crustal sections float based on density differences.. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 2, 24.9% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "Chabahar Port lies on the coast. Which body of water does it lie on?",
    "options": [
      "Red Sea",
      "Arabian Sea",
      "Persian Gulf",
      "Gulf of Oman"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Gulf of Oman. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 1, 25.1% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "Consider the following statements:\n1. Hamsaladeevi is located at the mouth of the Krishna River.\n2. Allahabad is located to the west of Varanasi.\n3. The Tons River is the largest tributary of the Yamuna River.\nWhich of the above statements is/are CORRECT?",
    "options": [
      "1 and 2 only",
      "3 only",
      "2 only",
      "1, 2, and 3"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) 1, 2, and 3. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 1, 26.5% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "Which strategic chokepoint links the Indian Ocean route to the Red Sea, forming part of the maritime route to the Mediterranean Sea?",
    "options": [
      "Bosporus Strait",
      "Strait-of-Malacca",
      "Strait-of-Hormuz",
      "Bab-el-Mandeb"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Bab-el-Mandeb. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 3, 26.6% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "Dry farming in India is primarily practised in areas where the average annual rainfall is less than:",
    "options": [
      "50 cm",
      "80 cm",
      "100 cm",
      "120 cm"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) 80 cm. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 1, 27.3% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "Which state has rich deposits of bauxite in the Patlands of Lohardaga?",
    "options": [
      "Odisha",
      "Chhattisgarh",
      "Jharkhand",
      "Madhya Pradesh"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Jharkhand. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 1, 27.3% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "When it is midnight at the IST meridian, a place observes 6 a.m. Calculate meridian of that place.",
    "options": [
      "277°31′ E",
      "172°30′ E",
      "37°30′ E",
      "127°30′ W"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) 172°30′ E. Asked in SSC CGL Tier 1 2026 (30 Sep 2026 · Shift 3, 27.6% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "Which of the following pairs of districts in West Bengal is known for possessing mica reserves?",
    "options": [
      "Kolkata and Howrah",
      "Purulia and Bankura",
      "Darjeeling and Jalpaiguri",
      "Medinipur and Bardhaman"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Purulia and Bankura. Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 1, 28.1% correct)."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "Which of the following correctly identifies speech area overlap between Dravidian and Indo-Aryan groups?",
    "options": [
      "Bihar appears in both Dravidian and Indo-Aryan lists",
      "Kerala appears in both Dravidian and Sino-Tibetan lists",
      "Assam appears in both Austric and Indo-Aryan lists",
      "Tamil Nadu appears in both Austric and Dravidian lists"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Bihar appears in both Dravidian and Indo-Aryan lists. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 3, 28.4% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "Which hill range lies at the centre of the Satpura system?",
    "options": [
      "Maikal Hills",
      "Parasnath Hills",
      "Rajpipla Hills",
      "Mahadeo Hills"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Mahadeo Hills. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 2, 29.3% correct)."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "28OS3",
    "shiftLabel": "28 Oct Shift 3",
    "examDateLabel": "28 Oct 2026 · Shift 3",
    "question": "Which Indian public sector enterprise is officially designated to operate and manage the development of the Chabahar Port in Iran?",
    "options": [
      "India Ports Global Limited",
      "Shipping Corporation of India",
      "Adani Ports Limited",
      "Mumbai Port Authority Board"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) India Ports Global Limited. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 3, 29.8% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "Which of the following locations in India is known for brown coal (lignite) deposits?",
    "options": [
      "Neyveli, Tamil Nadu",
      "Korba, Chhattisgarh",
      "Talcher, Odisha",
      "Darangiri, Gujarat"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Neyveli, Tamil Nadu. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 2, 29.9% correct)."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "Which of the following stretches is covered under National Waterway 2 (NW-2) in India?",
    "options": [
      "Prayagraj–Haldia stretch",
      "Sadiya–Dhubri stretch",
      "Kottapuram–Kollam stretch",
      "Haldia–Sadiya stretch"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Sadiya–Dhubri stretch. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 2, 30.8% correct)."
  },
  {
    "topic": "Geomorphology & Landforms",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_geomorphology_landforms",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "What is the term used for the structural deformation of the lithosphere resulting in the formation of mountain ranges?",
    "options": [
      "Orogeny",
      "Epeirogeny",
      "Isostasy",
      "Tectonism"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Orogeny. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 3, 31.1% correct)."
  },
  {
    "topic": "Forests, Grasslands & National Parks",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_forests_grasslands_parks",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "Which of the following forest species is not characteristic of Deciduous forests?",
    "options": [
      "Teak",
      "Sal",
      "Sandalwood",
      "Deodar"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Deodar. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 2, 31.3% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "Which ocean contains the point where the Equator intersects the Prime Meridian?",
    "options": [
      "Pacific Ocean",
      "Atlantic Ocean",
      "Indian Ocean",
      "Arctic Ocean"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Atlantic Ocean. Asked in SSC CGL Tier 1 2026 (30 Sep 2026 · Shift 3, 32.1% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "Between which two major mountain ranges is the Valley of Kashmir situated?",
    "options": [
      "Ladakh and Zanskar",
      "Great Himalayas and Pir Panjal",
      "Great Himalayas and Zanskar",
      "Karakoram and Ladakh"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Great Himalayas and Pir Panjal. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 1, 32.6% correct)."
  },
  {
    "topic": "Forests, Grasslands & National Parks",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_forests_grasslands_parks",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "Which of the following National Park–State pairs is correctly matched?",
    "options": [
      "Gugamal National Park – Madhya Pradesh",
      "Khangchendzonga National Park – Arunachal Pradesh",
      "Valley of Flowers National Park – Himachal Pradesh",
      "Balpakram National Park – Meghalaya"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Balpakram National Park – Meghalaya. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 1, 32.8% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "The Sandur–Hospet iron ore belt is located in which district of Karnataka?",
    "options": [
      "Mysuru",
      "Ballari",
      "Mandya",
      "Udupi"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Ballari. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 3, 32.8% correct)."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "Consider the following statements about the troposphere:\n1. The troposphere is called the \"changing sphere\" because air in this layer is always in motion.\n2. The temperature in the troposphere decreases with height at a rate of about 1°C per 265 metres, known as the Fast lapse rate.\nWhich of the statements above is/are correct?",
    "options": [
      "1 only",
      "2 only",
      "Both 1 and 2 are correct",
      "Neither 1 nor 2 is correct"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) 1 only. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 2, 32.9% correct)."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "16OS3",
    "shiftLabel": "16 Oct Shift 3",
    "examDateLabel": "16 Oct 2026 · Shift 3",
    "question": "Which region is projected to face greatest aging stress in terms of care and dependency by 2036?",
    "options": [
      "Central India (Chhattisgarh, MP)",
      "North-East India",
      "Southern India (Kerala, Tamil Nadu)",
      "Jammu & Kashmir"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Southern India (Kerala, Tamil Nadu). Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 3, 33.2% correct)."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "Which population theory states that population growth tends to exceed the growth rate of food production?",
    "options": [
      "Central Place Theory",
      "Demographic Transition Theory",
      "Malthusian Theory",
      "Gravity Model"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Malthusian Theory. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 1, 34.6% correct)."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "Identify the correct stretch covered under National Waterway 3 (NW-3) in India.",
    "options": [
      "Prayagraj–Haldia stretch",
      "Sadiya–Dhubri stretch",
      "Kottapuram–Kollam stretch",
      "Kottapuram–Dhubri stretch"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Kottapuram–Kollam stretch. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 1, 35.0% correct)."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "Consider the following statements about the stratosphere:\n1. Temperature increases in the lower part of the stratosphere due to the presence of methane gas.\n2. The ozone layer absorbs solar radiation, leading to a rise in temperature with altitude in this layer.\nWhich of the statements above is/are correct?",
    "options": [
      "Only 1",
      "Only 2",
      "Both 1 and 2 are correct",
      "Neither 1 nor 2 is correct"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Only 2. Asked in SSC CGL Tier 1 2026 (30 Sep 2026 · Shift 2, 35.0% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "Cereals cover approximately what percentage of the total cropped area in India?",
    "options": [
      "25%",
      "45%",
      "54%",
      "80%"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) 54%. Asked in SSC CGL Tier 1 2026 (30 Sep 2026 · Shift 3, 35.9% correct)."
  },
  {
    "topic": "Geomorphology & Landforms",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_geomorphology_landforms",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "Which statement correctly describes an event occurring at a specific type of plate boundary?",
    "options": [
      "New crust forms at divergent boundaries.",
      "Trenches form at transform boundaries.",
      "Subduction occurs at divergent boundaries.",
      "Plates collide at transform boundaries."
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) New crust forms at divergent boundaries.. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 1, 36.2% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "Moran, a well-known oil-producing area, is situated in which state of India?",
    "options": [
      "Gujarat",
      "Rajasthan",
      "Assam",
      "Odisha"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Assam. Asked in SSC CGL Tier 1 2026 (24 Oct 2026 · Shift 1, 36.7% correct)."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "Which of the following statements is/are INCORRECT regarding inland waterways in India?\n1. The National Waterways Authority of India is the nodal body for regulating waterways in India.\n2. National waterways are mainly used for foreign trade with neighbouring countries.",
    "options": [
      "1 only",
      "2 only",
      "Both 1 and 2",
      "Neither 1 nor 2"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) 2 only. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 2, 37.2% correct)."
  },
  {
    "topic": "Forests, Grasslands & National Parks",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_forests_grasslands_parks",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "As of April 2026, what is the total number of notified Biosphere Reserves in India, and how many among them are part of UNESCO's World Network of Biosphere Reserves (WNBR)?",
    "options": [
      "18 Biosphere Reserves and 10 WNBR",
      "18 Biosphere Reserves and 13 WNBR",
      "20 Biosphere Reserves and 13 WNBR",
      "20 Biosphere Reserves and 11 WNBR"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) 18 Biosphere Reserves and 13 WNBR. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 2, 37.5% correct)."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Under the Chabahar International Transport and Transit Corridor Agreement, who determines the routes of the international transport and transit corridors?",
    "options": [
      "United Nations Economic Commission for Asia",
      "International Court of Justice",
      "Permanent Secretariat",
      "Contracting Parties"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Contracting Parties. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 3, 37.9% correct)."
  },
  {
    "topic": "Forests, Grasslands & National Parks",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_forests_grasslands_parks",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "Which of the following is/are regions of tropical forest and mangroves?\nSelect the CORRECT answer using codes given below.\n1. Western Ghats\n2. Andaman Nicobar Islands\n3. West Bengal",
    "options": [
      "3 only",
      "1 and 2 only",
      "2 and 3 only",
      "All of these"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) All of these. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 1, 38.3% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "15OS1",
    "shiftLabel": "15 Oct Shift 1",
    "examDateLabel": "15 Oct 2026 · Shift 1",
    "question": "What is the approximate distance between the Earth and the Sun during 'Perihelion'?",
    "options": [
      "147 million kilometers",
      "142 million kilometers",
      "152 million kilometers",
      "160 million kilometers"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) 147 million kilometers. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 1, 39.0% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "Where is 'Saddle Peak', the highest mountain peak of the Andaman and Nicobar Islands, located?",
    "options": [
      "Great Nicobar",
      "Middle Andaman",
      "Little Andaman",
      "North Andaman"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) North Andaman. Asked in SSC CGL Tier 1 2026 (24 Oct 2026 · Shift 1, 39.1% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "Which crop is cultivated during all three seasons, Rabi, Kharif, and Zaid, in Southern India?",
    "options": [
      "Fodder",
      "Rice",
      "Wheat",
      "Gram"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Rice. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 2, 39.4% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "Which mineral is found in large quantities in the Amarkantak plateau of Chhattisgarh?",
    "options": [
      "Coal",
      "Bauxite",
      "Iron Ore",
      "Manganese"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Bauxite. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 3, 39.4% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "Which Indian Ocean country is located entirely south of the equator?",
    "options": [
      "Mauritius",
      "Oman",
      "Maldives",
      "Sri Lanka"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Mauritius. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 2, 39.6% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "What is the approximate equatorial circumference of the Earth?",
    "options": [
      "20,000 km",
      "30,000 km",
      "40,000 km",
      "50,000 km"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) 40,000 km. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 3, 39.6% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "Which port is often compared geopolitically with Chabahar Port?",
    "options": [
      "Jebel Ali",
      "Duqm",
      "Hambantota",
      "Gwadar"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Gwadar. Asked in SSC CGL Tier 1 2026 (24 Oct 2026 · Shift 1, 40.1% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "Which of the following industries is an example of a Basic Industry?",
    "options": [
      "Toothpaste industry",
      "Soap industry",
      "Iron and steel industry",
      "Textiles and Apparel industry"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Iron and steel industry. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 2, 40.4% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "Which of the following is the second-largest coalfield in India after Jharia?",
    "options": [
      "Raniganj coal field",
      "Bokaro coal field",
      "Giridih coal field",
      "Karanpura coal field"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Raniganj coal field. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 2, 40.5% correct)."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "Which of the following statements is INCORRECT with reference to the development of ports in India?",
    "options": [
      "The policies of major ports are decided by the Central Government where whereas the policy of minor ports is decided by State Governments.",
      "Major ports handle more than 75% of the country's total port traffic.",
      "The Major ports are used to handle only international cargo.",
      "Many ports of India went to Pakistan after partition."
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) The Major ports are used to handle only international cargo.. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 1, 40.5% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "Which Indian Ocean country is known for the port of Hambantota?",
    "options": [
      "Sri Lanka",
      "Myanmar",
      "Maldives",
      "Indonesia"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Sri Lanka. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 2, 41.6% correct)."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "According to the Urban and Regional Development Plans Formulation and Implementation (URDPFI) Guidelines, which planning category is most appropriate for environmentally sensitive areas that require special development controls?",
    "options": [
      "Central Business District",
      "Industrial Development Area",
      "Special Area",
      "Residential Expansion Area"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Special Area. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 3, 42.0% correct)."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "Which of the following is the correct sequence of Earth's atmospheric gases in descending order of their abundance (by volume)?",
    "options": [
      "Nitrogen > Oxygen > Carbon Dioxide > Argon",
      "Nitrogen > Oxygen > Argon > Carbon Dioxide",
      "Oxygen > Nitrogen > Argon > Carbon Dioxide",
      "Nitrogen > Argon > Oxygen > Neon"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Nitrogen > Oxygen > Argon > Carbon Dioxide. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 3, 42.4% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "24OS3",
    "shiftLabel": "24 Oct Shift 3",
    "examDateLabel": "24 Oct 2026 · Shift 3",
    "question": "A deep-focus earthquake occurs at a depth of 600 km. A seismic station detects strong P-waves but no S-waves after they pass through Earth's outer core. What does this observation suggest about the nature of Earth's outer core?",
    "options": [
      "Outer core is solid iron",
      "Outer core is liquid",
      "Mantle is liquid",
      "Inner core is gaseous"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Outer core is liquid. Asked in SSC CGL Tier 1 2026 (24 Oct 2026 · Shift 3, 42.4% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "In which state is the Idukki Hydroelectric Project, known for its unique double-curvature arch dam, located?",
    "options": [
      "Tamil Nadu",
      "Kerala",
      "Karnataka",
      "Andhra Pradesh"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Kerala. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 2, 43.1% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "Among the following Indian Ocean island nations, which is located closest to the African coast?",
    "options": [
      "Mauritius",
      "Maldives",
      "Seychelles",
      "Sri Lanka"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Seychelles. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 1, 43.1% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "27OS3",
    "shiftLabel": "27 Oct Shift 3",
    "examDateLabel": "27 Oct 2026 · Shift 3",
    "question": "Which layer of the Earth is the densest?",
    "options": [
      "Crust",
      "Mantle",
      "Outer Core",
      "Inner Core"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Inner Core. Asked in SSC CGL Tier 1 2026 (27 Oct 2026 · Shift 3, 43.5% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "Which zone marks the boundary between the crust and mantle?",
    "options": [
      "Gutenberg discontinuity",
      "Mohorovicic discontinuity",
      "Conrad discontinuity",
      "Lehmann discontinuity"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Mohorovicic discontinuity. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 3, 44.1% correct)."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "With reference to jet streams, consider the following statements and choose the correct option:\n1. Jet streams are fast-moving air currents in the upper atmosphere.\n2. They are located close to the Earth's surface at low altitude.",
    "options": [
      "Only 1",
      "Only 2",
      "Both 1 and 2 are correct",
      "Neither 1 nor 2 is correct"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Only 1. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 2, 44.5% correct)."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "Which of the following statements correctly describes the height of the troposphere at the equator and poles?",
    "options": [
      "The height of the troposphere is about 18 km at the equator and about 8 km at the poles.",
      "The height of the troposphere is about 8 km at the equator and about 18 km at the poles.",
      "The height of the troposphere is about 20 km at the equator and about 12 km at the poles.",
      "The height of the troposphere is about 12 km at the equator and about 20 km at the poles."
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) The height of the troposphere is about 18 km at the equator and about 8 km at the poles.. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 2, 44.8% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "10OS2",
    "shiftLabel": "10 Oct Shift 2",
    "examDateLabel": "10 Oct 2026 · Shift 2",
    "question": "The Kumaun Himalaya lie between:",
    "options": [
      "The Indus and Sutlej rivers",
      "The Kali and Teesta rivers",
      "The Sutlej and Kali rivers",
      "The Ravi and Jhelum rivers"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) The Sutlej and Kali rivers. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 2, 46.1% correct)."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "Which of the following atmospheric layers contains the 'Ionosphere', facilitating long-distance radio communication?",
    "options": [
      "Mesosphere",
      "Thermosphere",
      "Exosphere",
      "Stratosphere"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Thermosphere. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 3, 46.4% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "Naharkatiya, known for oil production, is located in which state?",
    "options": [
      "Gujarat",
      "Rajasthan",
      "Meghalaya",
      "Assam"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Assam. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 1, 46.6% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "Which crop is included in the Rabi season in Northern India?",
    "options": [
      "Cotton",
      "Bajra",
      "Gram",
      "Maize"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Gram. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 2, 46.8% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "Coffee variety mainly grown in India is:",
    "options": [
      "Assamica",
      "Arabica",
      "Liberica",
      "Hybrid"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Arabica. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 2, 46.8% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "Which of the following districts in Maharashtra are known for iron mining?",
    "options": [
      "Mumbai and Pune",
      "Nagpur and Nashik",
      "Bhandara and Ratnagiri",
      "Aurangabad and Jalgaon"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Bhandara and Ratnagiri. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 1, 47.5% correct)."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "The shift of a society from high mortality and high fertility rates to low mortality and low fertility rates is known as:",
    "options": [
      "Occupational mobility",
      "Rural urbanisation",
      "Demographic transition",
      "Population stagnation"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Demographic transition. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 2, 48.4% correct)."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "Consider the following specific stages of demographic transition associated with economic development:\nSelect the CORRECT order of the above stages using the codes given below:\n1. Low birth rate with low death rate.\n2. High birth rate with high death rate.\n3. High birth rate with low death rate.",
    "options": [
      "1-2-3",
      "2-1-3",
      "2-3-1",
      "3-2-1"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) 2-3-1. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 2, 49.0% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "24OS3",
    "shiftLabel": "24 Oct Shift 3",
    "examDateLabel": "24 Oct 2026 · Shift 3",
    "question": "The Union Territory of Puducherry (Pondicherry) has its territories spread across which of the following states?",
    "options": [
      "Tamil Nadu, Andhra Pradesh, and Maharashtra",
      "Tamil Nadu, Karnataka, and Kerala",
      "Tamil Nadu, Kerala, and Andhra Pradesh",
      "Tamil Nadu, Karnataka, and Goa"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Tamil Nadu, Kerala, and Andhra Pradesh. Asked in SSC CGL Tier 1 2026 (24 Oct 2026 · Shift 3, 49.1% correct)."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "Which statement accurately describes the behavior of the ionosphere during solar activity?",
    "options": [
      "Ionosphere remains completely shielded from solar plasma.",
      "Ionospheric density fluctuates with solar flare events.",
      "Ultraviolet rays stabilize the ionospheric electron density.",
      "Ionospheric layers expand only during the lunar night."
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Ionospheric density fluctuates with solar flare events.. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 1, 49.3% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "16OS3",
    "shiftLabel": "16 Oct Shift 3",
    "examDateLabel": "16 Oct 2026 · Shift 3",
    "question": "The continent is mostly in the Southern Hemisphere and surrounded by two oceans; the Pacific Ocean on the west and the Atlantic Ocean on the east and north, the continent is:",
    "options": [
      "South America",
      "Africa",
      "Europe",
      "North America"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) South America. Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 3, 49.5% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "What is the name of the port in Pakistan that is seen as a competitor to Chabahar port?",
    "options": [
      "Gwadar port",
      "Karachi port",
      "Qasim port",
      "Ormara port"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Gwadar port. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 2, 49.5% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "Archean rocks contain abundant deposits of all except:",
    "options": [
      "Manganese",
      "Petroleum",
      "Copper",
      "Gold"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Petroleum. Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 1, 49.5% correct)."
  },
  {
    "topic": "Geomorphology & Landforms",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_geomorphology_landforms",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "According to the theory of continental drift, what was the name of the single large landmass that originally existed on Earth?",
    "options": [
      "Panthalassa",
      "Pangaea",
      "Gondwanaland",
      "Laurasia"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Pangaea. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 2, 49.6% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "16OS2",
    "shiftLabel": "16 Oct Shift 2",
    "examDateLabel": "16 Oct 2026 · Shift 2",
    "question": "The Meghalaya Plateau is geologically considered an extension of which major physiographic division?",
    "options": [
      "The Himalayan Range",
      "The Peninsular Plateau",
      "The Indo-Gangetic Plain",
      "The Northern Mountains"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) The Peninsular Plateau. Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 2, 49.8% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "How much time difference exists between the westernmost village of Gujarat and Walong in Arunachal Pradesh?",
    "options": [
      "1 hour",
      "2 hours",
      "3 hours",
      "½ hour"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) 2 hours. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 3, 50.2% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "'Aus', 'Aman', and 'Boro' are varieties of:",
    "options": [
      "Wheat",
      "Rice",
      "Maize",
      "Pulses"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Rice. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 1, 50.3% correct)."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Under the Chabahar International Transport and Transit Corridor Agreement, how are decisions of the Coordination Council made?",
    "options": [
      "By a simple majority vote",
      "By a two-thirds majority vote",
      "By consensus among all Contracting Parties",
      "By the decision of the Chairperson alone"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) By consensus among all Contracting Parties. Asked in SSC CGL Tier 1 2026 (13 Oct 2026 · Shift 3, 51.1% correct)."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Under the Chabahar International Transport and Transit Corridor Agreement, what shall the Contracting Parties provide to drivers and passengers during transport?",
    "options": [
      "Residence permits and citizenship rights",
      "Necessary visas and transit facilities",
      "Diplomatic immunity and consular protection",
      "Tax exemptions and income benefits"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Necessary visas and transit facilities. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 3, 51.2% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "10OS2",
    "shiftLabel": "10 Oct Shift 2",
    "examDateLabel": "10 Oct 2026 · Shift 2",
    "question": "Which of the following crops is most suitable for dryland farming?",
    "options": [
      "Rice",
      "Wheat",
      "Ragi",
      "Cotton"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Ragi. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 2, 52.9% correct)."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "The Chabahar project strengthens India's ability to access Afghanistan primarily through:",
    "options": [
      "Arabian Sea–Iran–Afghanistan route",
      "Indian Ocean–Oman–Afghanistan route",
      "Caspian Sea–Iran–Afghanistan route",
      "Persian Gulf–Iran–Afghanistan route"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Arabian Sea–Iran–Afghanistan route. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 3, 54.0% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "Large dams are often described as creating a \"development paradox\" because they:",
    "options": [
      "Completely fail to generate electricity and provide irrigation benefits.",
      "Improve agricultural productivity and generate electricity without causing ecological damage.",
      "Promote economic growth while causing ecological and social disruption.",
      "Reduce irrigation efficiency and limit water availability in all regions."
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Promote economic growth while causing ecological and social disruption.. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 2, 54.2% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "In India, which crop is grown in the Zaid season?",
    "options": [
      "Fodder",
      "Wheat",
      "Jute",
      "Jowar"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Fodder. Asked in SSC CGL Tier 1 2026 (24 Oct 2026 · Shift 2, 54.2% correct)."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "\"Western Disturbances,\" which cause winter rain in North-Western India, originate in which region?",
    "options": [
      "Arabian Sea",
      "Bay of Bengal",
      "Mediterranean Sea",
      "Caspian Sea"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Mediterranean Sea. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 3, 54.7% correct)."
  },
  {
    "topic": "Geomorphology & Landforms",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_geomorphology_landforms",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "What type of geographical unit are the Northern Plains and the Himalayas considered to be?",
    "options": [
      "Volcanic landforms",
      "Most recent landforms",
      "Oldest landforms of India",
      "Most stable landforms"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Most recent landforms. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 2, 54.9% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "Which significant Peninsular River is known for forming an estuary at its mouth instead of a delta?",
    "options": [
      "Ganga",
      "Godavari",
      "Narmada",
      "Padma"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Narmada. Asked in SSC CGL Tier 1 2026 (16 Oct 2026 · Shift 1, 55.0% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "Which of the following mountain passes is correctly matched with its respective state?",
    "options": [
      "Bomdi La — Arunachal Pradesh",
      "Nathu La — Himachal Pradesh",
      "Shipki La — Sikkim",
      "Lipulekh — West Bengal"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Bomdi La — Arunachal Pradesh. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 1, 55.2% correct)."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "According to Koppen's climatic classification, what does the small letter 's' denote?",
    "options": [
      "No dry season",
      "Dry season in winter",
      "Dry season in summer",
      "Rainy season in summer"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Dry season in summer. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 2, 55.3% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "Which BRICS (Brazil, Russia, India, China, and South Africa) member is the largest producer of tea?",
    "options": [
      "China",
      "India",
      "Brazil",
      "South Africa"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) China. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 2, 55.5% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "On which range of the Himalayas is the Banihal Pass located?",
    "options": [
      "Zaskar Range",
      "Pir Pinjal Range",
      "Dhang Range",
      "Mussoorie Range"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Pir Pinjal Range. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 1, 56.2% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "Natural gas reserves of India occur in which of the following regions?",
    "options": [
      "The western offshore region near Maharashtra",
      "The coalfields of Jharkhand and West Bengal",
      "The Deccan Plateau in Karnataka",
      "The Himalayan foothills in Uttarakhand"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) The western offshore region near Maharashtra. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 2, 56.6% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "In which state are the 'Phumdis' (floating islands of decomposed plant materials) found?",
    "options": [
      "Manipur",
      "Mizoram",
      "Tripura",
      "Nagaland"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Manipur. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 2, 57.3% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "The Andaman and Nicobar Islands are strategically important because they are located close to which major maritime chokepoint?",
    "options": [
      "Strait of Malacca",
      "Bosporus Strait",
      "Suez Canal",
      "Bab-el-Mandeb Strait"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Strait of Malacca. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 1, 59.7% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "Which moon is the largest natural satellite of Saturn?",
    "options": [
      "Ganymede",
      "Titan",
      "Europa",
      "Triton"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Titan. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 2, 60.4% correct)."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "Which of the following countries has an HDI value classified as \"Very High Human Development\"?",
    "options": [
      "India",
      "Brazil",
      "Japan",
      "Chad"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Japan. Asked in SSC CGL Tier 1 2026 (08 Oct 2026 · Shift 3, 61.2% correct)."
  },
  {
    "topic": "Forests, Grasslands & National Parks",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_forests_grasslands_parks",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "In India, tropical and subtropical moist broadleaf forests can be found in:",
    "options": [
      "Andaman Islands",
      "Brahmaputra Valley",
      "Lower Gangetic Plains",
      "All of these"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) All of these. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 1, 61.7% correct)."
  },
  {
    "topic": "Geomorphology & Landforms",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_geomorphology_landforms",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "The States of Jammu and Kashmir, Himachal Pradesh and Uttaranchal are highly vulnerable to earthquakes because:\n1. The Indian plate is slowly moving towards the north and north-eastern direction, which is obstructed by the Eurasian plate.\n2. Most of the active volcanoes in India lie in the northern region of the country, which is frequently affected by magma and seismic movements.\nWhich of the above statements is/are CORRECT?",
    "options": [
      "1 only",
      "2 only",
      "Both 1 and 2",
      "None of these"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) 1 only. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 2, 61.9% correct)."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "28OS3",
    "shiftLabel": "28 Oct Shift 3",
    "examDateLabel": "28 Oct 2026 · Shift 3",
    "question": "An unsaturated air parcel rises through the atmosphere and expands adiabatically. What happens to its temperature?",
    "options": [
      "Pressure increases",
      "Temperature decreases",
      "Density increases",
      "Humidity decreases"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Temperature decreases. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 3, 63.1% correct)."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "In the capability approach to human development, the term \"capabilities\" primarily refers to:",
    "options": [
      "What nations can export and compete",
      "What governments can spend and provide",
      "What people can do and become",
      "What nations can achieve in military strength"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) What people can do and become. Asked in SSC CGL Tier 1 2026 (06 Oct 2026 · Shift 1, 63.3% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "The \"Indira Gandhi Canal\" receives its water from which river(s)?",
    "options": [
      "Satluj only",
      "Beas only",
      "Satluj and Beas",
      "Ravi and Chenab"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Satluj and Beas. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 2, 64.1% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Arrange the following peaks in descending order of their height:\n1. Kanchenjunga\n2. Mount Everest\n3. Godwin-Austen",
    "options": [
      "3-1-2",
      "2-3-1",
      "2-1-3",
      "3-2-1"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) 2-3-1. Asked in SSC CGL Tier 1 2026 (10 Oct 2026 · Shift 3, 65.0% correct)."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "Which geographical feature separates the Andaman Islands from the Nicobar Islands?",
    "options": [
      "The 8 Degree Channel",
      "The 9 Degree Channel",
      "The 10 Degree Channel",
      "Duncan Passage"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) The 10 Degree Channel. Asked in SSC CGL Tier 1 2026 (22 Oct 2026 · Shift 3, 65.7% correct)."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "Consider the following statements about the exosphere:\n1. Gas particles in this layer are so less in numbers that collisions between them are extremely rare.\n2. This layer has high air density and significant weather activity.\nWhich of the statements given is/are correct?",
    "options": [
      "Only 1",
      "Only 2",
      "Both 1 and 2 are correct",
      "Neither 1 nor 2 is correct"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Only 1. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 2, 65.8% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "Koraput and Bolangir in Odisha are known for mining which of the following minerals?",
    "options": [
      "Coal",
      "Petroleum",
      "Bauxite",
      "Limestone"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Bauxite. Asked in SSC CGL Tier 1 2026 (15 Oct 2026 · Shift 3, 65.9% correct)."
  },
  {
    "topic": "Forests, Grasslands & National Parks",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_forests_grasslands_parks",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "In a tropical evergreen forest, vegetation on the forest floor is generally sparse mainly because:",
    "options": [
      "The soil lacks nutrients due to heavy rainfall.",
      "Herbivores consume most ground vegetation.",
      "Dense canopy blocks sunlight.",
      "High humidity inhibits seed germination."
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Dense canopy blocks sunlight.. Asked in SSC CGL Tier 1 2026 (28 Oct 2026 · Shift 1, 66.2% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "Which pair of planets in our solar system is unique because they do not possess any natural satellites?",
    "options": [
      "Mercury and Mars",
      "Mars and Venus",
      "Mercury and Venus",
      "Venus and Neptune"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Mercury and Venus. Asked in SSC CGL Tier 1 2026 (12 Oct 2026 · Shift 2, 67.1% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "Which force causes the Earth to bulge at the equator?",
    "options": [
      "Tidal force",
      "Centrifugal force",
      "Gravitational force",
      "Magnetic force"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Centrifugal force. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 1, 67.3% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "Which of the following ports on India's eastern coastline is best known for exporting iron ore and coal, due to its location near the mineral-rich areas of Odisha and Chhattisgarh?",
    "options": [
      "Chennai Port",
      "Paradip Port",
      "Visakhapatnam Port",
      "Kolkata Port"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Paradip Port. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 1, 67.4% correct)."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "Which of the following is the largest river system of Peninsular India?",
    "options": [
      "Godavari River System",
      "Krishna River System",
      "Kaveri River System",
      "Ganga River System"
    ],
    "answer": 0,
    "explanation": "Correct Answer: (A) Godavari River System. Asked in SSC CGL Tier 1 2026 (09 Oct 2026 · Shift 2, 67.8% correct)."
  },
  {
    "topic": "Geomorphology & Landforms",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_geomorphology_landforms",
    "shiftCode": "23OS3",
    "shiftLabel": "23 Oct Shift 3",
    "examDateLabel": "23 Oct 2026 · Shift 3",
    "question": "The Himalayan mountain system is an example of:",
    "options": [
      "Block mountains",
      "Residual mountains",
      "Fold mountains",
      "Volcanic mountains"
    ],
    "answer": 2,
    "explanation": "Correct Answer: (C) Fold mountains. Asked in SSC CGL Tier 1 2026 (23 Oct 2026 · Shift 3, 67.9% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "Which region is most suitable for growing Jowar?",
    "options": [
      "Humid regions",
      "Semi arid areas",
      "Cold regions",
      "Coastal regions"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Semi arid areas. Asked in SSC CGL Tier 1 2026 (07 Oct 2026 · Shift 2, 68.0% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "5OS3",
    "shiftLabel": "5 Oct Shift 3",
    "examDateLabel": "05 Oct 2026 · Shift 3",
    "question": "Which of the following does not belong to the solar system?",
    "options": [
      "Planet",
      "Galaxy",
      "Meteor",
      "Comet"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Galaxy. Asked in SSC CGL Tier 1 2026 (05 Oct 2026 · Shift 3, 68.4% correct)."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "Which of the following districts in Assam are known for having major oil wells?",
    "options": [
      "Dibrugarh and Jorhat",
      "Digboi and Naharkatiya",
      "Guwahati and Tezpur",
      "Nagaon and Barpeta"
    ],
    "answer": 1,
    "explanation": "Correct Answer: (B) Digboi and Naharkatiya. Asked in SSC CGL Tier 1 2026 (01 Oct 2026 · Shift 1, 68.6% correct)."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "Which country hosts Chabahar Port, which has been developed with Indian assistance?",
    "options": [
      "Saudi Arabia",
      "Oman",
      "United Arab Emirates",
      "Iran"
    ],
    "answer": 3,
    "explanation": "Correct Answer: (D) Iran. Asked in SSC CGL Tier 1 2026 (14 Oct 2026 · Shift 1, 69.2% correct)."
  }
];

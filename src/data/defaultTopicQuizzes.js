import { deepMergeOverrides } from "../utils/questionOverrides.js";
import {
  getDisplayQuestionId,
  getQuestionShiftCode,
  getQuestionShiftLabel,
  getQuestionYear,
  sortQuestionsByYearDesc,
} from "../types/question.ts";
import { CGL_2026_SHIFT_MAP, parse2026ShiftMeta, SHIFT_SUBJECT_SLOTS } from "./cgl2026Shifts.ts";
import { orderMathsQuestionsByModelAndDifficulty } from "../utils/mathsModelOrdering.js";
import { orderNonQuantQuestionsByType } from "../utils/topicModelOrdering.js";

// Lightweight metadata stubs for 0ms initial load & synchronous question counts before dynamic chunk hydration
const INITIAL_CGL_STUBS = [{"id":"default_ga_static_sports","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"I. Static GK","heading_id":"static-gk","heading_title":"I. Static GK","headingId":"static-gk","topic":"Sports Facts","topicName":"Sports Facts","topic_id":"ga_static_sports","topicId":"ga_static_sports","title":"Sports Facts - SSC CGL PYQ Practice Set (54 Qs)","name":"Sports Facts - SSC CGL PYQ Practice Set (54 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering sports rules, court dimensions, governing bodies, historical origins, methods, and terminology (excluding tournament years, player achievements, and recent medals which are covered in Sports CA).","total_questions":73,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_static_dances","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"I. Static GK","heading_id":"static-gk","heading_title":"I. Static GK","headingId":"static-gk","topic":"Dances","topicName":"Dances","topic_id":"ga_static_dances","topicId":"ga_static_dances","title":"Dances - SSC CGL PYQ Practice Set (16 Qs)","name":"Dances - SSC CGL PYQ Practice Set (16 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Indian classical dances (Bharatanatyam, Kathak, Kathakali, Kuchipudi, Odissi, Sattriya, Mohiniyattam, Manipuri), folk dance traditions across states, and legendary exponents.","total_questions":49,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_static_music_gharanas","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"I. Static GK","heading_id":"static-gk","heading_title":"I. Static GK","headingId":"static-gk","topic":"Indian Music, Instruments & Gharanas","topicName":"Indian Music, Instruments & Gharanas","topic_id":"ga_static_music_gharanas","topicId":"ga_static_music_gharanas","title":"Indian Music, Instruments & Gharanas - SSC CGL PYQ Practice Set (20 Qs)","name":"Indian Music, Instruments & Gharanas - SSC CGL PYQ Practice Set (20 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering classical Hindustani and Carnatic traditions, musical gharanas (Gwalior, Kirana, Agra, Maihar, Patiala), vocal forms (Dhrupad, Khayal, Thumri), classification of instruments, tala systems, and iconic maestros.","total_questions":26,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_static_temples_monuments","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"I. Static GK","heading_id":"static-gk","heading_title":"I. Static GK","headingId":"static-gk","topic":"Temples & Monuments","topicName":"Temples & Monuments","topic_id":"ga_static_temples_monuments","topicId":"ga_static_temples_monuments","title":"Temples & Monuments - SSC CGL PYQ Practice Set (14 Qs)","name":"Temples & Monuments - SSC CGL PYQ Practice Set (14 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering ancient & medieval temple architecture (Nagara, Dravida, Vesara styles), rock-cut caves, stupas, royal tombs, forts, and UNESCO World Heritage cultural sites across India.","total_questions":19,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_static_festivals_fairs","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"I. Static GK","heading_id":"static-gk","heading_title":"I. Static GK","headingId":"static-gk","topic":"Festivals & Fairs","topicName":"Festivals & Fairs","topic_id":"ga_static_festivals_fairs","topicId":"ga_static_festivals_fairs","title":"Festivals & Fairs - SSC CGL PYQ Practice Set (11 Qs)","name":"Festivals & Fairs - SSC CGL PYQ Practice Set (11 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering seasonal harvest celebrations, tribal festivals, socio-cultural fairs, and regional new year festivities across Indian states and Union Territories.","total_questions":38,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_static_books_authors","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"I. Static GK","heading_id":"static-gk","heading_title":"I. Static GK","headingId":"static-gk","topic":"Books & Authors","topicName":"Books & Authors","topic_id":"ga_static_books_authors","topicId":"ga_static_books_authors","title":"Books & Authors - SSC CGL PYQ Practice Set (10 Qs)","name":"Books & Authors - SSC CGL PYQ Practice Set (10 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering classical literature, prominent autobiographies, historical memoirs, modern Indian fiction, and notable Booker/Sahitya Akademi winning books.","total_questions":44,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_static_organizations","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"I. Static GK","heading_id":"static-gk","heading_title":"I. Static GK","headingId":"static-gk","topic":"International & National Organizations","topicName":"International & National Organizations","topic_id":"ga_static_organizations","topicId":"ga_static_organizations","title":"International & National Organizations - SSC CGL PYQ Practice Set (8 Qs)","name":"International & National Organizations - SSC CGL PYQ Practice Set (8 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering United Nations specialized agencies, global financial bodies (IMF, World Bank, WTO), multilateral blocs (BRICS, ASEAN, SCO, G20), and premier national institutions.","total_questions":8,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_static_awards_honours","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"I. Static GK","heading_id":"static-gk","heading_title":"I. Static GK","headingId":"static-gk","topic":"Awards & Honours","topicName":"Awards & Honours","topic_id":"ga_static_awards_honours","topicId":"ga_static_awards_honours","title":"Awards & Honours - SSC CGL PYQ Practice Set (16 Qs)","name":"Awards & Honours - SSC CGL PYQ Practice Set (16 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Padma Awards (Padma Vibhushan, Padma Bhushan, Padma Shri), Nobel Prizes, Booker Prize, Rashtriya Vigyan Puraskar, Sangeet Natak Akademi Fellowship, and international civilian honours.","total_questions":13,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_econ_basics","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"II. Indian Economy","heading_id":"indian-economy","heading_title":"II. Indian Economy","headingId":"indian-economy","topic":"Basics of Economy","topicName":"Basics of Economy","topic_id":"ga_econ_basics","topicId":"ga_econ_basics","title":"Basics of Economy - SSC CGL PYQ Practice Set (26 Qs)","name":"Basics of Economy - SSC CGL PYQ Practice Set (26 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering India-UAE & Uzbekistan BIT, Energy Transition Index, Green Credit Programme, carbon markets, NSWS, Ease of Doing Business, World Happiness Index, Index of Economic Freedom, Human Development Index (HDI), IMD World Competitiveness, mixed economy, IPR Policy, Viksit Bharat @2047, Robbins' scarcity definition, and 'Why Nations Fail'.","total_questions":29,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_econ_demand_supply","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"II. Indian Economy","heading_id":"indian-economy","heading_title":"II. Indian Economy","headingId":"indian-economy","topic":"Demand & Supply","topicName":"Demand & Supply","topic_id":"ga_econ_demand_supply","topicId":"ga_econ_demand_supply","title":"Demand & Supply - SSC CGL PYQ Practice Set (7 Qs)","name":"Demand & Supply - SSC CGL PYQ Practice Set (7 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Production Possibility Frontier (PPF) opportunity costs, price elasticity of demand, indifference curves, macro representative commodity analysis, law of demand, snob effect, and firm break-even output points.","total_questions":6,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_econ_national_income","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"II. Indian Economy","heading_id":"indian-economy","heading_title":"II. Indian Economy","headingId":"indian-economy","topic":"National Income","topicName":"National Income","topic_id":"ga_econ_national_income","topicId":"ga_econ_national_income","title":"National Income - SSC CGL PYQ Practice Set (4 Qs)","name":"National Income - SSC CGL PYQ Practice Set (4 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering autonomous investment multiplier, limitations of GDP as a national welfare metric, intermediate goods exclusion from GDP, and foreign trade leakage vs injection mechanisms.","total_questions":4,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_econ_budget_taxation","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"II. Indian Economy","heading_id":"indian-economy","heading_title":"II. Indian Economy","headingId":"indian-economy","topic":"Budget & Taxation","topicName":"Budget & Taxation","topic_id":"ga_econ_budget_taxation","topicId":"ga_econ_budget_taxation","title":"Budget & Taxation - SSC CGL PYQ Practice Set (13 Qs)","name":"Budget & Taxation - SSC CGL PYQ Practice Set (13 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering GST chronology (101st Amendment, GST Council, launch), PSU disinvestment, minority sales, revenue deficit calculation & economic implications, capital vs revenue receipts, and grants for asset creation.","total_questions":17,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_econ_monetary_policy","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"II. Indian Economy","heading_id":"indian-economy","heading_title":"II. Indian Economy","headingId":"indian-economy","topic":"Monetary Policy","topicName":"Monetary Policy","topic_id":"ga_econ_monetary_policy","topicId":"ga_econ_monetary_policy","title":"Monetary Policy - SSC CGL PYQ Practice Set (3 Qs)","name":"Monetary Policy - SSC CGL PYQ Practice Set (3 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering commercial bank financial intermediaries and monetary policy transmission, CRR and SLR bank lending constraints, and currency/reserve factors governing the Money Multiplier.","total_questions":3,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_econ_money_banking","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"II. Indian Economy","heading_id":"indian-economy","heading_title":"II. Indian Economy","headingId":"indian-economy","topic":"Money & Banking","topicName":"Money & Banking","topic_id":"ga_econ_money_banking","topicId":"ga_econ_money_banking","title":"Money & Banking - SSC CGL PYQ Practice Set (4 Qs)","name":"Money & Banking - SSC CGL PYQ Practice Set (4 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering India Post Payments Bank (IPPB) doorstep services, currency convertibility credibility dynamics, Lead Bank Scheme (1969), and modern fiat currency characteristics.","total_questions":4,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_econ_bop_trade","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"II. Indian Economy","heading_id":"indian-economy","heading_title":"II. Indian Economy","headingId":"indian-economy","topic":"Balance of Payments, Poverty & International Trade","topicName":"Balance of Payments, Poverty & International Trade","topic_id":"ga_econ_bop_trade","topicId":"ga_econ_bop_trade","title":"Balance of Payments, Poverty & International Trade - SSC CGL PYQ Practice Set (24 Qs)","name":"Balance of Payments, Poverty & International Trade - SSC CGL PYQ Practice Set (24 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering One Nation One Ration Card, PM-KMY farmer pension, e-NAM and nodal ministries, TIES export infrastructure, import substitution policies, 1991 IMF/World Bank crisis reforms, World Bank Logistics Performance Index (LPI), IGNOAPS, WTO roles, PM-KUSUM solar pumps, DAY-NRLM women SHGs, PMFBY crop insurance, and PM-KISAN tracking.","total_questions":25,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_econ_five_year_plans","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"II. Indian Economy","heading_id":"indian-economy","heading_title":"II. Indian Economy","headingId":"indian-economy","topic":"Five-Year Plans & Industrial Policy","topicName":"Five-Year Plans & Industrial Policy","topic_id":"ga_econ_five_year_plans","topicId":"ga_econ_five_year_plans","title":"Five-Year Plans & Industrial Policy - SSC CGL PYQ Practice Set (59 Qs)","name":"Five-Year Plans & Industrial Policy - SSC CGL PYQ Practice Set (59 Qs)","description":"Comprehensive 59 Questions from SSC CGL Tier 1 covering light vs heavy industries, agro-based & cooperative sectors, Sindri fertilizer, UDAN & AIF, Mahalanobis Model, IPR 1956 Schedules A/B/C, Plan Holiday (1966-69), Green Revolution, Navratna reforms, License Raj pre-emption, First to Sixth Five-Year Plans, and 1991 industrial delicensing.","total_questions":61,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ancient_history_prehistoric_ivc","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"III. Ancient History","heading_id":"ancient-history","heading_title":"III. Ancient History","headingId":"ancient-history","topic":"Prehistoric Period & Indus Valley Civilization","topicName":"Prehistoric Period & Indus Valley Civilization","topic_id":"ga_ancient_history_prehistoric_ivc","topicId":"ga_ancient_history_prehistoric_ivc","title":"Prehistoric Period & Indus Valley Civilization - SSC CGL PYQ Practice Set (6 Qs)","name":"Prehistoric Period & Indus Valley Civilization - SSC CGL PYQ Practice Set (6 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Harappan steatite seals, Mohenjodaro covered drainage network, Chanhudaro bead-making factories, Kalibangan criss-cross ploughed agricultural fields, and Mesolithic barbed spears.","total_questions":7,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ancient_history_vedic_culture","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"III. Ancient History","heading_id":"ancient-history","heading_title":"III. Ancient History","headingId":"ancient-history","topic":"Vedic Culture","topicName":"Vedic Culture","topic_id":"ga_ancient_history_vedic_culture","topicId":"ga_ancient_history_vedic_culture","title":"Vedic Culture - SSC CGL PYQ Practice Set (8 Qs)","name":"Vedic Culture - SSC CGL PYQ Practice Set (8 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Yajurveda sacrificial formulas, Rigveda Mandalas (10 Mandalas), Rik hymns, Samhita compilation, 1,028 Suktas, and Vedangas classifications.","total_questions":8,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ancient_history_mahajanapadas_mauryan","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"III. Ancient History","heading_id":"ancient-history","heading_title":"III. Ancient History","headingId":"ancient-history","topic":"Mahajanapadas, Mauryan & Post-Mauryan Empire","topicName":"Mahajanapadas, Mauryan & Post-Mauryan Empire","topic_id":"ga_ancient_history_mahajanapadas_mauryan","topicId":"ga_ancient_history_mahajanapadas_mauryan","title":"Mahajanapadas, Mauryan & Post-Mauryan Empire - SSC CGL PYQ Practice Set (9 Qs)","name":"Mahajanapadas, Mauryan & Post-Mauryan Empire - SSC CGL PYQ Practice Set (9 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Chandragupta Maurya's centralized administration, Ashokan pillars (Lauriya Nandangarh, Dhauli elephant rock-cut sculpture), Brahmi script decipherment, Didarganj Yakshini statue, and Kushana divine title Devaputra.","total_questions":10,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ancient_history_gupta_empire","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"III. Ancient History","heading_id":"ancient-history","heading_title":"III. Ancient History","headingId":"ancient-history","topic":"Gupta Empire","topicName":"Gupta Empire","topic_id":"ga_ancient_history_gupta_empire","topicId":"ga_ancient_history_gupta_empire","title":"Gupta Empire - SSC CGL PYQ Practice Set (13 Qs)","name":"Gupta Empire - SSC CGL PYQ Practice Set (13 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Gupta administration & fiscal terms (Sarthavaha, Vaishthika/Vishti, Mahasandhivigrahika, Bhaga 1/6th revenue, Dhruvadhikaranika, Gramika, Dasaparadha, Adeya, Pustapala record-keeper), Allahabad Pillar Inscription, and Paramabhagavata title.","total_questions":16,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ancient_history_sangam_age","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"III. Ancient History","heading_id":"ancient-history","heading_title":"III. Ancient History","headingId":"ancient-history","topic":"Ancient South India & Sangam Age","topicName":"Ancient South India & Sangam Age","topic_id":"ga_ancient_history_sangam_age","topicId":"ga_ancient_history_sangam_age","title":"Ancient South India & Sangam Age - SSC CGL PYQ Practice Set (3 Qs)","name":"Ancient South India & Sangam Age - SSC CGL PYQ Practice Set (3 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Chera King Senguttuvan in Silappadikaram epic, village assembly 'Ur' in early South Indian polity, and the Shore Temple at Mahabalipuram as structural Dravidian architecture.","total_questions":4,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ancient_history_buddhism_jainism","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"III. Ancient History","heading_id":"ancient-history","heading_title":"III. Ancient History","headingId":"ancient-history","topic":"Buddhism & Jainism","topicName":"Buddhism & Jainism","topic_id":"ga_ancient_history_buddhism_jainism","topicId":"ga_ancient_history_buddhism_jainism","title":"Buddhism & Jainism - SSC CGL PYQ Practice Set (12 Qs)","name":"Buddhism & Jainism - SSC CGL PYQ Practice Set (12 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Buddhist sculpture development (Sanchi, Bharhut, Mathura), Stupa Harmika symbolism, Gandhara art (Bimaran gold reliquary & Begram ivories), Nalanda school, Buddhist concept of Metta, First Buddhist Council at Rajagriha, and Rishabhadev (1st Tirthankara).","total_questions":12,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_medieval_early_kingdoms","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"IV. Medieval History","heading_id":"medieval-history","heading_title":"IV. Medieval History","headingId":"medieval-history","topic":"Early Medieval Kingdoms","topicName":"Early Medieval Kingdoms","topic_id":"ga_medieval_early_kingdoms","topicId":"ga_medieval_early_kingdoms","title":"Early Medieval Kingdoms - SSC CGL PYQ Practice Set (9 Qs)","name":"Early Medieval Kingdoms - SSC CGL PYQ Practice Set (9 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Gurjara-Pratiharas, Rashtrakutas & Palas Tripartite struggle, Tomara Dehliwal coins, Rajendra Chola's Gangaikonda Cholapuram, Chola irrigation tanks, Battle of Takkolam, and Sisodias of Mewar.","total_questions":11,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_medieval_delhi_sultanate","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"IV. Medieval History","heading_id":"medieval-history","heading_title":"IV. Medieval History","headingId":"medieval-history","topic":"Delhi Sultanate","topicName":"Delhi Sultanate","topic_id":"ga_medieval_delhi_sultanate","topicId":"ga_medieval_delhi_sultanate","title":"Delhi Sultanate - SSC CGL PYQ Practice Set (6 Qs)","name":"Delhi Sultanate - SSC CGL PYQ Practice Set (6 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering chronological order of Mamluk rulers (Aibak, Iltutmish, Razia, Balban), dynasty founders, Ibn Battuta's observations on bamboo fortresses, and Islamic Khums war booty taxation.","total_questions":7,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_medieval_mughal_sur","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"IV. Medieval History","heading_id":"medieval-history","heading_title":"IV. Medieval History","headingId":"medieval-history","topic":"Mughal Empire & Sur Dynasty","topicName":"Mughal Empire & Sur Dynasty","topic_id":"ga_medieval_mughal_sur","topicId":"ga_medieval_mughal_sur","title":"Mughal Empire & Sur Dynasty - SSC CGL PYQ Practice Set (17 Qs)","name":"Mughal Empire & Sur Dynasty - SSC CGL PYQ Practice Set (17 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Humayun's Tomb charbagh prototype, Purana Qila architecture, Akbar's Sikandra tomb, Sher Shah Suri's Second Afghan Empire & administration, Babur's campaigns, Sulh-i-Kul, and Shah Jahan's monuments.","total_questions":18,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_medieval_vijayanagara_bahmani","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"IV. Medieval History","heading_id":"medieval-history","heading_title":"IV. Medieval History","headingId":"medieval-history","topic":"Vijayanagara & Bahmani Kingdom","topicName":"Vijayanagara & Bahmani Kingdom","topic_id":"ga_medieval_vijayanagara_bahmani","topicId":"ga_medieval_vijayanagara_bahmani","title":"Vijayanagara & Bahmani Kingdom - SSC CGL PYQ Practice Set (5 Qs)","name":"Vijayanagara & Bahmani Kingdom - SSC CGL PYQ Practice Set (5 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Lotus Mahal Indo-Islamic architecture, chronological reign of Vijayanagara rulers (Harihara I, Devaraya II, Krishnadeva), Bahmani kingdom founding, Narapati titles, and Krishnadevaraya's Amuktamalyada.","total_questions":7,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_medieval_maratha_empire","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"IV. Medieval History","heading_id":"medieval-history","heading_title":"IV. Medieval History","headingId":"medieval-history","topic":"Maratha Empire","topicName":"Maratha Empire","topic_id":"ga_medieval_maratha_empire","topicId":"ga_medieval_maratha_empire","title":"Maratha Empire - SSC CGL PYQ Practice Set (3 Qs)","name":"Maratha Empire - SSC CGL PYQ Practice Set (3 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Peshwa Baji Rao Ballal, rise of Chitpavan Brahmanas in Maratha administration, and Kunbi peasant-pastoralist communities in Maratha society.","total_questions":3,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_medieval_bhakti_sufi","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"IV. Medieval History","heading_id":"medieval-history","heading_title":"IV. Medieval History","headingId":"medieval-history","topic":"Bhakti & Sufi Movement","topicName":"Bhakti & Sufi Movement","topic_id":"ga_medieval_bhakti_sufi","topicId":"ga_medieval_bhakti_sufi","title":"Bhakti & Sufi Movement - SSC CGL PYQ Practice Set (2 Qs)","name":"Bhakti & Sufi Movement - SSC CGL PYQ Practice Set (2 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Saguna and Nirguna traditions of worship, and Annamacharya's 32,000 devotional sankirtanas promoting social equality.","total_questions":2,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_modern_expansion","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"V. Modern History","heading_id":"modern-history","heading_title":"V. Modern History","headingId":"modern-history","topic":"Advent of Europeans & British Expansion","topicName":"Advent of Europeans & British Expansion","topic_id":"ga_modern_expansion","topicId":"ga_modern_expansion","title":"Advent of Europeans & British Expansion - SSC CGL PYQ Practice Set (3 Qs)","name":"Advent of Europeans & British Expansion - SSC CGL PYQ Practice Set (3 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Subsidiary Alliance conditions, Warren Hastings' Ring-Fencing Policy, and Rani Chennamma's 1824 armed resistance in Kittur, Karnataka.","total_questions":2,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_modern_administration","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"V. Modern History","heading_id":"modern-history","heading_title":"V. Modern History","headingId":"modern-history","topic":"British Administration & Economic Policy","topicName":"British Administration & Economic Policy","topic_id":"ga_modern_administration","topicId":"ga_modern_administration","title":"British Administration & Economic Policies - SSC CGL PYQ Practice Set (16 Qs)","name":"British Administration & Economic Policies - SSC CGL PYQ Practice Set (16 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Regulating Act 1773, Pitt's India Act 1784 Board of Control and Double Government, Lord Wellesley's imperialist conquests, Permanent Settlement 1793, Government of India Act 1858 India Council, Ilbert Bill 1883-84, Lord Curzon's CID reorganization, Federal Court of India 1937, and Government of India Act 1935 provincial autonomy.","total_questions":23,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_modern_revolt_1857","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"V. Modern History","heading_id":"modern-history","heading_title":"V. Modern History","headingId":"modern-history","topic":"Revolt of 1857","topicName":"Revolt of 1857","topic_id":"ga_modern_revolt_1857","topicId":"ga_modern_revolt_1857","title":"Revolt of 1857 - SSC CGL PYQ Practice Set (1 Q)","name":"Revolt of 1857 - SSC CGL PYQ Practice Set (1 Q)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Peer Ali Khan's leadership of the 1857 uprising in Patna, Bihar.","total_questions":2,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_modern_social_reforms","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"V. Modern History","heading_id":"modern-history","heading_title":"V. Modern History","headingId":"modern-history","topic":"Social & Religious Reforms","topicName":"Social & Religious Reforms","topic_id":"ga_modern_social_reforms","topicId":"ga_modern_social_reforms","title":"Social & Religious Reforms - SSC CGL PYQ Practice Set (5 Qs)","name":"Social & Religious Reforms - SSC CGL PYQ Practice Set (5 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Raja Rammohan Roy's crusade against Sati, Lord William Bentinck's 1829 Sati prohibition, Charter Act 1813 education grant, Wood's Despatch of 1854 Magna Carta of English Education, and Thakkar Bapa's tribal upliftment.","total_questions":7,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_modern_freedom_struggle","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"V. Modern History","heading_id":"modern-history","heading_title":"V. Modern History","headingId":"modern-history","topic":"Freedom Struggle","topicName":"Freedom Struggle","topic_id":"ga_modern_freedom_struggle","topicId":"ga_modern_freedom_struggle","title":"Freedom Struggle - SSC CGL PYQ Practice Set (14 Qs)","name":"Freedom Struggle - SSC CGL PYQ Practice Set (14 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering V.O. Chidambaram Pillai's Swadeshi Steam Navigation Company, Chapekar Brothers in Pune, Bagha Jatin in Bengal, Binoy Badal Dinesh Writers' Building attack, Defence of India Act 1915 preventive detention, Montagu-Chelmsford dyarchy, Simon Commission boycott, Salt Satyagraha 1930, Aruna Asaf Ali flag hoisting, Kanaklata Barua in Assam, Baji Raut youngest martyr in Odisha, Pingali Venkayya national flag design, and 1940 RSP founding.","total_questions":17,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_modern_tribal_peasant","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"V. Modern History","heading_id":"modern-history","heading_title":"V. Modern History","headingId":"modern-history","topic":"Tribal & Peasant Movements","topicName":"Tribal & Peasant Movements","topic_id":"ga_modern_tribal_peasant","topicId":"ga_modern_tribal_peasant","title":"Tribal & Peasant Movements - SSC CGL PYQ Practice Set (10 Qs)","name":"Tribal & Peasant Movements - SSC CGL PYQ Practice Set (10 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Swami Sahajanand Saraswati Bihar Provincial Kisan Sabha 1929, Budhu Bhagat Kol Revolt 1831-32, Sidhu & Kanhu Murmu Santhal Rebellion 1855-56, Birsa Munda Ulgulan in Jharkhand, Tana Bhagat movement in Oraon tribe, Alluri Sitarama Raju Rampa Rebellion in Andhra Pradesh, and Rani Gaidinliu Heraka movement in Manipur/Naga Hills.","total_questions":10,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_modern_post_independence","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"V. Modern History","heading_id":"modern-history","heading_title":"V. Modern History","headingId":"modern-history","topic":"Post-Independence India","topicName":"Post-Independence India","topic_id":"ga_modern_post_independence","topicId":"ga_modern_post_independence","title":"Post-Independence India - SSC CGL PYQ Practice Set (6 Qs)","name":"Post-Independence India - SSC CGL PYQ Practice Set (6 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering popular will undermining princely independence, Sardar Vallabhbhai Patel Bismarck of India princely unification, Gopinath Bordoloi preserving Assam in India, Potti Sriramulu linguistic state martyrdom, Jayaprakash Narayan Total Revolution, and 1951 New Delhi Asian Games.","total_questions":5,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_polity_making_features_preamble","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VII. Indian Polity","heading_id":"indian-polity","heading_title":"VII. Indian Polity","headingId":"indian-polity","topic":"Making, Features, Preamble & Sources of the Constitution","topicName":"Making, Features, Preamble & Sources of the Constitution","topic_id":"ga_polity_making_features_preamble","topicId":"ga_polity_making_features_preamble","title":"Making, Features, Preamble & Sources of the Constitution - SSC CGL PYQ Practice Set (30 Qs)","name":"Making, Features, Preamble & Sources of the Constitution - SSC CGL PYQ Practice Set (30 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Constituent Assembly formation, drafting timeline, committees, Preamble keywords, sovereign socialist secular democratic republic, schedules, federalism, and global borrowed sources.","total_questions":20,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_polity_fundamental_rights_dpsp_duties","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VII. Indian Polity","heading_id":"indian-polity","heading_title":"VII. Indian Polity","headingId":"indian-polity","topic":"Fundamental Rights, DPSPs & Fundamental Duties","topicName":"Fundamental Rights, DPSPs & Fundamental Duties","topic_id":"ga_polity_fundamental_rights_dpsp_duties","topicId":"ga_polity_fundamental_rights_dpsp_duties","title":"Fundamental Rights, DPSPs & Fundamental Duties - SSC CGL PYQ Practice Set (12 Qs)","name":"Fundamental Rights, DPSPs & Fundamental Duties - SSC CGL PYQ Practice Set (12 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Part III Fundamental Rights (Articles 12-35), Part IV Directive Principles of State Policy (Articles 36-51), and Part IVA Fundamental Duties (Article 51A).","total_questions":12,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_polity_union_territory_citizenship","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VII. Indian Polity","heading_id":"indian-polity","heading_title":"VII. Indian Polity","headingId":"indian-polity","topic":"Union Territory & Citizenship","topicName":"Union Territory & Citizenship","topic_id":"ga_polity_union_territory_citizenship","topicId":"ga_polity_union_territory_citizenship","title":"Union Territory & Citizenship - SSC CGL PYQ Practice Set (4 Qs)","name":"Union Territory & Citizenship - SSC CGL PYQ Practice Set (4 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Part I Union & its Territory (Articles 1-4) and Part II Citizenship (Articles 5-11).","total_questions":1,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_polity_union_executive","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VII. Indian Polity","heading_id":"indian-polity","heading_title":"VII. Indian Polity","headingId":"indian-polity","topic":"President, Vice President & Council of Ministers","topicName":"President, Vice President & Council of Ministers","topic_id":"ga_polity_union_executive","topicId":"ga_polity_union_executive","title":"President, Vice President & Council of Ministers - SSC CGL PYQ Practice Set (7 Qs)","name":"President, Vice President & Council of Ministers - SSC CGL PYQ Practice Set (7 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering the Union Executive: President (Articles 52-62, 72, 123), Vice President (Articles 63-71), Prime Minister, and Council of Ministers (Articles 74-75).","total_questions":8,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_polity_parliament","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VII. Indian Polity","heading_id":"indian-polity","heading_title":"VII. Indian Polity","headingId":"indian-polity","topic":"Parliament","topicName":"Parliament","topic_id":"ga_polity_parliament","topicId":"ga_polity_parliament","title":"Parliament - SSC CGL PYQ Practice Set (14 Qs)","name":"Parliament - SSC CGL PYQ Practice Set (14 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Rajya Sabha special powers (Articles 249, 312), Lok Sabha, Money Bills (Article 110), Financial Bills, Contingency Fund, and parliamentary procedure.","total_questions":13,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_polity_state_legislature_local_gov","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VII. Indian Polity","heading_id":"indian-polity","heading_title":"VII. Indian Polity","headingId":"indian-polity","topic":"State Legislature & Local Government","topicName":"State Legislature & Local Government","topic_id":"ga_polity_state_legislature_local_gov","topicId":"ga_polity_state_legislature_local_gov","title":"State Legislature & Local Government - SSC CGL PYQ Practice Set (6 Qs)","name":"State Legislature & Local Government - SSC CGL PYQ Practice Set (6 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Governor appointment and powers, State Legislative Assembly, Legislative Council Money Bills, and 74th Amendment Urban Local Bodies.","total_questions":10,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_polity_judiciary","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VII. Indian Polity","heading_id":"indian-polity","heading_title":"VII. Indian Polity","headingId":"indian-polity","topic":"Supreme Court & High Court","topicName":"Supreme Court & High Court","topic_id":"ga_polity_judiciary","topicId":"ga_polity_judiciary","title":"Supreme Court & High Court - SSC CGL PYQ Practice Set (6 Qs)","name":"Supreme Court & High Court - SSC CGL PYQ Practice Set (6 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Supreme Court original jurisdiction (Article 131), transfer of cases (Article 139A), landmark cases (Berubari, Kesavananda, Bommai), and CJI appointments.","total_questions":8,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_polity_emergency_amendments","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VII. Indian Polity","heading_id":"indian-polity","heading_title":"VII. Indian Polity","headingId":"indian-polity","topic":"Emergency & Constitutional Amendments","topicName":"Emergency & Constitutional Amendments","topic_id":"ga_polity_emergency_amendments","topicId":"ga_polity_emergency_amendments","title":"Emergency & Constitutional Amendments - SSC CGL PYQ Practice Set (11 Qs)","name":"Emergency & Constitutional Amendments - SSC CGL PYQ Practice Set (11 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering National Emergency (Article 352), President's Rule (Article 356), Financial Emergency (Article 360), 42nd, 44th, 61st, and 104th Amendments, and Article 370 abrogation.","total_questions":14,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_polity_bodies","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VII. Indian Polity","heading_id":"indian-polity","heading_title":"VII. Indian Polity","headingId":"indian-polity","topic":"Constitutional & Non-Constitutional Bodies","topicName":"Constitutional & Non-Constitutional Bodies","topic_id":"ga_polity_bodies","topicId":"ga_polity_bodies","title":"Constitutional & Non-Constitutional Bodies - SSC CGL PYQ Practice Set (20 Qs)","name":"Constitutional & Non-Constitutional Bodies - SSC CGL PYQ Practice Set (20 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Inter-State Council (Article 263), GST Council (Article 279A), Finance Commission (Article 280), CAG (Article 148), Zonal Councils, Sarkaria Commission, and civil services safeguards (Article 311).","total_questions":19,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_polity_important_acts_criminal_laws","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VII. Indian Polity","heading_id":"indian-polity","heading_title":"VII. Indian Polity","headingId":"indian-polity","topic":"Important Acts & New Laws","topicName":"Important Acts & New Laws","topic_id":"ga_polity_important_acts_criminal_laws","topicId":"ga_polity_important_acts_criminal_laws","title":"Important Acts & New Laws (BNS, BNSS, BSA) - SSC CGL PYQ Practice Set (29 Qs)","name":"Important Acts & New Laws (BNS, BNSS, BSA) - SSC CGL PYQ Practice Set (29 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Bharatiya Nyaya Sanhita (BNS) 2023, Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023, and Bharatiya Sakshya Adhiniyam (BSA) 2023, including electronic evidence, custody rules, e-FIR, Zero FIR, and witness protection.","total_questions":29,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_geo_solar_earth_world","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VI. Geography","heading_id":"geography","heading_title":"VI. Geography","headingId":"geography","topic":"Solar System, Earth's Interior & World Geography","topicName":"Solar System, Earth's Interior & World Geography","topic_id":"ga_geo_solar_earth_world","topicId":"ga_geo_solar_earth_world","title":"Solar System, Earth's Interior & World Geography - SSC CGL PYQ Practice Set (6 Qs)","name":"Solar System, Earth's Interior & World Geography - SSC CGL PYQ Practice Set (6 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering the solar system (Venus, albedo), atmospheric boundary/stratosphere, tectonic plate boundaries, Barren Island volcanism, and global coastline & island records.","total_questions":6,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_geo_geomorphology_landforms","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VI. Geography","heading_id":"geography","heading_title":"VI. Geography","headingId":"geography","topic":"Geomorphology & Landforms","topicName":"Geomorphology & Landforms","topic_id":"ga_geo_geomorphology_landforms","topicId":"ga_geo_geomorphology_landforms","title":"Geomorphology & Landforms - SSC CGL PYQ Practice Set (11 Qs)","name":"Geomorphology & Landforms - SSC CGL PYQ Practice Set (11 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering glacial hanging valleys & till, slumps & rockslides, hard rock gorges, karst stalactites/stalagmites, river meanders, natural levees, and desert mushroom/pedestal rocks.","total_questions":12,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_geo_atmosphere_winds_oceans_monsoon_climate","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VI. Geography","heading_id":"geography","heading_title":"VI. Geography","headingId":"geography","topic":"Atmosphere, Winds, Ocean, Monsoon & Climate","topicName":"Atmosphere, Winds, Ocean, Monsoon & Climate","topic_id":"ga_geo_atmosphere_winds_oceans_monsoon_climate","topicId":"ga_geo_atmosphere_winds_oceans_monsoon_climate","title":"Atmosphere, Winds, Ocean, Monsoon & Climate - SSC CGL PYQ Practice Set (15 Qs)","name":"Atmosphere, Winds, Ocean, Monsoon & Climate - SSC CGL PYQ Practice Set (15 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering atmospheric layers, N2/O2 composition, convectional rainfall, Kármán line, polar auroras, INSAT-3D weather satellite, Atlantic AMOC ocean current circulation, pre-monsoon winds (Nor'westers, Loo, Mango showers), Leh rainfall, and October Heat.","total_questions":17,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_geo_india_location_himalayas","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VI. Geography","heading_id":"geography","heading_title":"VI. Geography","headingId":"geography","topic":"India & Its Location, Himalayas","topicName":"India & Its Location, Himalayas","topic_id":"ga_geo_india_location_himalayas","topicId":"ga_geo_india_location_himalayas","title":"India & Its Location, Himalayas - SSC CGL PYQ Practice Set (4 Qs)","name":"India & Its Location, Himalayas - SSC CGL PYQ Practice Set (4 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering India's 2.4% global area share, dispersed rural settlements in hilly states, Lohit tributary of Brahmaputra, and the Indus River (Singi Khamban) course.","total_questions":5,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_geo_northern_plains_peninsular_plateau_dams","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VI. Geography","heading_id":"geography","heading_title":"VI. Geography","headingId":"geography","topic":"Northern Plains, Peninsular Plateau, Dams & Waterfalls","topicName":"Northern Plains, Peninsular Plateau, Dams & Waterfalls","topic_id":"ga_geo_northern_plains_peninsular_plateau_dams","topicId":"ga_geo_northern_plains_peninsular_plateau_dams","title":"Northern Plains, Peninsular Plateau, Dams & Waterfalls - SSC CGL PYQ Practice Set (8 Qs)","name":"Northern Plains, Peninsular Plateau, Dams & Waterfalls - SSC CGL PYQ Practice Set (8 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Thar inland drainage, coral reef ecosystems, Punjab Doabs, Chotanagpur drainage, Tors/spurs/block mountains, Vindhyan limestone, Chambal ravines, and dam classification & spillways.","total_questions":10,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_geo_forests_grasslands_parks","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VI. Geography","heading_id":"geography","heading_title":"VI. Geography","headingId":"geography","topic":"Forests, Grasslands & National Parks","topicName":"Forests, Grasslands & National Parks","topic_id":"ga_geo_forests_grasslands_parks","topicId":"ga_geo_forests_grasslands_parks","title":"Forests, Grasslands & National Parks - SSC CGL PYQ Practice Set (3 Qs)","name":"Forests, Grasslands & National Parks - SSC CGL PYQ Practice Set (3 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering the Western Ghats biodiversity hotspot, montane Shola grassland ecosystems of the Nilgiris/Anaimalai, and Similipal National Park in Odisha.","total_questions":1,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_geo_soil_agriculture_minerals","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VI. Geography","heading_id":"geography","heading_title":"VI. Geography","headingId":"geography","topic":"Soil, Agriculture & Mineral Resources","topicName":"Soil, Agriculture & Mineral Resources","topic_id":"ga_geo_soil_agriculture_minerals","topicId":"ga_geo_soil_agriculture_minerals","title":"Soil, Agriculture & Mineral Resources - SSC CGL PYQ Practice Set (16 Qs)","name":"Soil, Agriculture & Mineral Resources - SSC CGL PYQ Practice Set (16 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Punjab Green Revolution, Alluvial soil aquifers, Khetri copper, Kudremukh & Bailadila iron ores, AP mica, Panna diamonds, Odisha bauxite, Digboi & Mumbai High oil, Jharia coal, Neyveli lignite, Jaduguda uranium, Makrana marble, and Kerala monazite thorium.","total_questions":14,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_geo_transport","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VI. Geography","heading_id":"geography","heading_title":"VI. Geography","headingId":"geography","topic":"Transport","topicName":"Transport","topic_id":"ga_geo_transport","topicId":"ga_geo_transport","title":"Transport - SSC CGL PYQ Practice Set (8 Qs)","name":"Transport - SSC CGL PYQ Practice Set (8 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering NW-1 (Ganga-Bhagirathi-Hooghly), Golden Quadrilateral corridors, Kolkata riverine port, NH 44 highway, Deendayal/Kandla tidal port, Atal Tunnel Rohtang, South Eastern Railway HQ, and JNPT container port.","total_questions":2,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_geo_demographics","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"VI. Geography","heading_id":"geography","heading_title":"VI. Geography","headingId":"geography","topic":"Demographics","topicName":"Demographics","topic_id":"ga_geo_demographics","topicId":"ga_geo_demographics","title":"Demographics - SSC CGL PYQ Practice Set (13 Qs)","name":"Demographics - SSC CGL PYQ Practice Set (13 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering Census 2011 records: Kerala highest literacy & female literacy, Bihar highest density & lowest literacy, Haryana lowest sex ratio, Delhi highest UT density, Nagaland negative growth, national 943 sex ratio & 74.04% literacy, MP tribal ST population, 31.16% urbanization, Punjab SC proportion, and child sex ratio.","total_questions":21,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_environment_basics","subject_id":"ga","subjectId":"ga","heading_id":"environment","headingId":"environment","topic":"Basics of Environment","topicName":"Basics of Environment","title":"Environment: Basics of Environment","total_questions":4,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_environment_biodiversity_conservation","subject_id":"ga","subjectId":"ga","heading_id":"environment","headingId":"environment","topic":"Biodiversity & Conservation","topicName":"Biodiversity & Conservation","title":"Environment: Biodiversity & Conservation","total_questions":10,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_environment_govt_schemes_initiatives","subject_id":"ga","subjectId":"ga","heading_id":"environment","headingId":"environment","topic":"Government Schemes & International Initiatives","topicName":"Government Schemes & International Initiatives","title":"Environment: Government Schemes & International Initiatives","total_questions":22,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_biology_cell","subject_id":"ga","subjectId":"ga","heading_id":"biology","headingId":"biology","topic":"Cell","topicName":"Cell","title":"Biology: Cell","total_questions":6,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_biology_botany_plant_kingdom","subject_id":"ga","subjectId":"ga","heading_id":"biology","headingId":"biology","topic":"Botany, Plant Physiology & Kingdom","topicName":"Botany, Plant Physiology & Kingdom","title":"Biology: Botany, Plant Physiology & Kingdom","total_questions":4,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_biology_human_physiology","subject_id":"ga","subjectId":"ga","heading_id":"biology","headingId":"biology","topic":"Human Anatomy & Physiology","topicName":"Human Anatomy & Physiology","title":"Biology: Human Anatomy & Physiology","total_questions":3,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_biology_diseases_nutrients","subject_id":"ga","subjectId":"ga","heading_id":"biology","headingId":"biology","topic":"Diseases, Nutrients & Enzymes","topicName":"Diseases, Nutrients & Enzymes","title":"Biology: Diseases, Nutrients & Enzymes","total_questions":6,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_biology_genetics_evolution","subject_id":"ga","subjectId":"ga","heading_id":"biology","headingId":"biology","topic":"Genetics, Heredity & Evolution","topicName":"Genetics, Heredity & Evolution","title":"Biology: Genetics, Heredity & Evolution","total_questions":3,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_chemistry_general_applied","subject_id":"ga","subjectId":"ga","heading_id":"chemistry","headingId":"chemistry","topic":"General & Applied Chemistry","topicName":"General & Applied Chemistry","title":"Chemistry: General & Applied Chemistry","total_questions":2,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_physics_motion","subject_id":"ga","subjectId":"ga","heading_id":"physics","headingId":"physics","topic":"Motion","topicName":"Motion","title":"Physics: Motion","total_questions":4,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_physics_force_laws","subject_id":"ga","subjectId":"ga","heading_id":"physics","headingId":"physics","topic":"Force & Laws of Motion","topicName":"Force & Laws of Motion","title":"Physics: Force & Laws of Motion","total_questions":3,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_physics_gravitation_work_energy","subject_id":"ga","subjectId":"ga","heading_id":"physics","headingId":"physics","topic":"Gravitation, Work, Energy & Power","topicName":"Gravitation, Work, Energy & Power","title":"Physics: Gravitation, Work, Energy & Power","total_questions":6,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_physics_sound","subject_id":"ga","subjectId":"ga","heading_id":"physics","headingId":"physics","topic":"Sound","topicName":"Sound","title":"Physics: Sound","total_questions":6,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_physics_reflection_refraction","subject_id":"ga","subjectId":"ga","heading_id":"physics","headingId":"physics","topic":"Reflection & Refraction","topicName":"Reflection & Refraction","title":"Physics: Reflection & Refraction","total_questions":5,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_physics_human_eye_electricity","subject_id":"ga","subjectId":"ga","heading_id":"physics","headingId":"physics","topic":"Human Eye, Vision & Electricity","topicName":"Human Eye, Vision & Electricity","title":"Physics: Human Eye, Vision & Electricity","total_questions":7,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_physics_heat_thermodynamics","subject_id":"ga","subjectId":"ga","heading_id":"physics","headingId":"physics","topic":"Heat & Thermodynamics","topicName":"Heat & Thermodynamics","title":"Physics: Heat & Thermodynamics","total_questions":4,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_physics_modern_nuclear","subject_id":"ga","subjectId":"ga","heading_id":"physics","headingId":"physics","topic":"Modern & Nuclear Physics","topicName":"Modern & Nuclear Physics","title":"Physics: Modern & Nuclear Physics","total_questions":7,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_arithmetic_pipes_cisterns_race","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"I. Arithmetic","heading_id":"arithmetic","heading_title":"I. Arithmetic","headingId":"arithmetic","topic":"Pipes, Cisterns & Race","topicName":"Pipes, Cisterns & Race","topic_id":"quant_arithmetic_pipes_cisterns_race","topicId":"quant_arithmetic_pipes_cisterns_race","title":"Pipes, Cisterns & Race - SSC CGL PYQ Practice Set (10 Qs)","name":"Pipes, Cisterns & Race - SSC CGL PYQ Practice Set (10 Qs)","description":"Inlet and outlet pipes, filling and emptying rates of cisterns, tank capacities, and linear & circular track races.","total_questions":10,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_arithmetic_time_speed_distance","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"I. Arithmetic","heading_id":"arithmetic","heading_title":"I. Arithmetic","headingId":"arithmetic","topic":"Time, Speed and Distance","topicName":"Time, Speed and Distance","topic_id":"quant_arithmetic_time_speed_distance","topicId":"quant_arithmetic_time_speed_distance","title":"Time, Speed and Distance - SSC CGL PYQ Practice Set (52 Qs)","name":"Time, Speed and Distance - SSC CGL PYQ Practice Set (52 Qs)","description":"Trains, relative speed, police & thief chases, average speed, travel time differences, and boats & streams.","total_questions":52,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_arithmetic_time_and_work","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"I. Arithmetic","heading_id":"arithmetic","heading_title":"I. Arithmetic","headingId":"arithmetic","topic":"Time and Work","topicName":"Time and Work","topic_id":"quant_arithmetic_time_and_work","topicId":"quant_arithmetic_time_and_work","title":"Time and Work - SSC CGL PYQ Practice Set (39 Qs)","name":"Time and Work - SSC CGL PYQ Practice Set (39 Qs)","description":"Work efficiency, men, women & boys working together, alternate working days, and wage division.","total_questions":39,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_arithmetic_mixture_alligation","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"I. Arithmetic","heading_id":"arithmetic","heading_title":"I. Arithmetic","headingId":"arithmetic","topic":"Mixture & Alligation","topicName":"Mixture & Alligation","topic_id":"quant_arithmetic_mixture_alligation","topicId":"quant_arithmetic_mixture_alligation","title":"Mixture & Alligation - SSC CGL PYQ Practice Set (43 Qs)","name":"Mixture & Alligation - SSC CGL PYQ Practice Set (43 Qs)","description":"Rule of alligation, repeated liquid replacement, milk-water ratios, and multi-liquid mixtures.","total_questions":43,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_arithmetic_partnership","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"I. Arithmetic","heading_id":"arithmetic","heading_title":"I. Arithmetic","headingId":"arithmetic","topic":"Partnership","topicName":"Partnership","topic_id":"quant_arithmetic_partnership","topicId":"quant_arithmetic_partnership","title":"Partnership - SSC CGL PYQ Practice Set (61 Qs)","name":"Partnership - SSC CGL PYQ Practice Set (61 Qs)","description":"Business partnerships, capital investments, active & sleeping partners, and profit-sharing ratios.","total_questions":61,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_arithmetic_discount","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"I. Arithmetic","heading_id":"arithmetic","heading_title":"I. Arithmetic","headingId":"arithmetic","topic":"Discount","topicName":"Discount","topic_id":"quant_arithmetic_discount","topicId":"quant_arithmetic_discount","title":"Discount - SSC CGL PYQ Practice Set (55 Qs)","name":"Discount - SSC CGL PYQ Practice Set (55 Qs)","description":"Marked price, successive discount series, trade discounts, and free item schemes.","total_questions":55,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_arithmetic_profit_loss","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"I. Arithmetic","heading_id":"arithmetic","heading_title":"I. Arithmetic","headingId":"arithmetic","topic":"Profit and Loss","topicName":"Profit and Loss","topic_id":"quant_arithmetic_profit_loss","topicId":"quant_arithmetic_profit_loss","title":"Profit and Loss - SSC CGL PYQ Practice Set (38 Qs)","name":"Profit and Loss - SSC CGL PYQ Practice Set (38 Qs)","description":"Cost price, selling price, profit/loss percentage, dishonest dealers, and false weights.","total_questions":38,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_arithmetic_compound_interest","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"I. Arithmetic","heading_id":"arithmetic","heading_title":"I. Arithmetic","headingId":"arithmetic","topic":"Compound Interest","topicName":"Compound Interest","topic_id":"quant_arithmetic_compound_interest","topicId":"quant_arithmetic_compound_interest","title":"Compound Interest - SSC CGL PYQ Practice Set (28 Qs)","name":"Compound Interest - SSC CGL PYQ Practice Set (28 Qs)","description":"Annual and half-yearly compounding, difference between CI and SI (CI - SI), and compound amount calculations.","total_questions":28,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_arithmetic_simple_interest","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"I. Arithmetic","heading_id":"arithmetic","heading_title":"I. Arithmetic","headingId":"arithmetic","topic":"Simple Interest","topicName":"Simple Interest","topic_id":"quant_arithmetic_simple_interest","topicId":"quant_arithmetic_simple_interest","title":"Simple Interest - SSC CGL PYQ Practice Set (25 Qs)","name":"Simple Interest - SSC CGL PYQ Practice Set (25 Qs)","description":"Principal, rate percent per annum, time periods, amount doubling periods, and simple interest formulas.","total_questions":25,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_arithmetic_ratio_proportion","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"I. Arithmetic","heading_id":"arithmetic","heading_title":"I. Arithmetic","headingId":"arithmetic","topic":"Ratio and Proportion","topicName":"Ratio and Proportion","topic_id":"quant_arithmetic_ratio_proportion","topicId":"quant_arithmetic_ratio_proportion","title":"Ratio and Proportion - SSC CGL PYQ Practice Set (53 Qs)","name":"Ratio and Proportion - SSC CGL PYQ Practice Set (53 Qs)","description":"Mean proportional, third & fourth proportional, coin counts & denominations, and income-expenditure ratios.","total_questions":53,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_arithmetic_averages","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"I. Arithmetic","heading_id":"arithmetic","heading_title":"I. Arithmetic","headingId":"arithmetic","topic":"Averages","topicName":"Averages","topic_id":"quant_arithmetic_averages","topicId":"quant_arithmetic_averages","title":"Averages - SSC CGL PYQ Practice Set (48 Qs)","name":"Averages - SSC CGL PYQ Practice Set (48 Qs)","description":"Arithmetic mean, weighted average, inclusion/replacement/exclusion in groups, and average speed.","total_questions":48,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_arithmetic_percentage","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"I. Arithmetic","heading_id":"arithmetic","heading_title":"I. Arithmetic","headingId":"arithmetic","topic":"Percentage","topicName":"Percentage","topic_id":"quant_arithmetic_percentage","topicId":"quant_arithmetic_percentage","title":"Percentage - SSC CGL PYQ Practice Set (45 Qs)","name":"Percentage - SSC CGL PYQ Practice Set (45 Qs)","description":"Percentage increase/decrease, exam passing marks, election vote shares, and population changes.","total_questions":45,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_mensuration_square","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"II. Mensuration","heading_id":"mensuration","heading_title":"II. Mensuration","headingId":"mensuration","topic":"Square","topicName":"Square","topic_id":"quant_mensuration_square","topicId":"quant_mensuration_square","title":"Square - SSC CGL PYQ Practice Set (10 Qs)","name":"Square - SSC CGL PYQ Practice Set (10 Qs)","description":"Side lengths, perimeter, area, diagonals, and boundary paths of squares.","total_questions":10,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_mensuration_rectangle","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"II. Mensuration","heading_id":"mensuration","heading_title":"II. Mensuration","headingId":"mensuration","topic":"Rectangle","topicName":"Rectangle","topic_id":"quant_mensuration_rectangle","topicId":"quant_mensuration_rectangle","title":"Rectangle - SSC CGL PYQ Practice Set (18 Qs)","name":"Rectangle - SSC CGL PYQ Practice Set (18 Qs)","description":"Length, breadth, perimeter, area, and paths around rectangular plots and floors.","total_questions":18,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_mensuration_circle","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"II. Mensuration","heading_id":"mensuration","heading_title":"II. Mensuration","headingId":"mensuration","topic":"Circle","topicName":"Circle","topic_id":"quant_mensuration_circle","topicId":"quant_mensuration_circle","title":"Circle - SSC CGL PYQ Practice Set (13 Qs)","name":"Circle - SSC CGL PYQ Practice Set (13 Qs)","description":"Circumference, area of circular fields, concentric circular rings/annulus, and fencing costs.","total_questions":13,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_mensuration_trapezium","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"II. Mensuration","heading_id":"mensuration","heading_title":"II. Mensuration","headingId":"mensuration","topic":"Trapezium","topicName":"Trapezium","topic_id":"quant_mensuration_trapezium","topicId":"quant_mensuration_trapezium","title":"Trapezium - SSC CGL PYQ Practice Set (6 Qs)","name":"Trapezium - SSC CGL PYQ Practice Set (6 Qs)","description":"Parallel sides, perpendicular height, and area calculations of trapeziums.","total_questions":6,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_mensuration_right_prism","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"II. Mensuration","heading_id":"mensuration","heading_title":"II. Mensuration","headingId":"mensuration","topic":"Right Prism","topicName":"Right Prism","topic_id":"quant_mensuration_right_prism","topicId":"quant_mensuration_right_prism","title":"Right Prism - SSC CGL PYQ Practice Set (25 Qs)","name":"Right Prism - SSC CGL PYQ Practice Set (25 Qs)","description":"Base area, base perimeter, lateral surface area, total surface area, and volume of right prisms.","total_questions":25,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_mensuration_cone","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"II. Mensuration","heading_id":"mensuration","heading_title":"II. Mensuration","headingId":"mensuration","topic":"Cone","topicName":"Cone","topic_id":"quant_mensuration_cone","topicId":"quant_mensuration_cone","title":"Cone - SSC CGL PYQ Practice Set (18 Qs)","name":"Cone - SSC CGL PYQ Practice Set (18 Qs)","description":"Slant height, curved surface area, total surface area, and volume of cones.","total_questions":18,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_mensuration_cylinder","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"II. Mensuration","heading_id":"mensuration","heading_title":"II. Mensuration","headingId":"mensuration","topic":"Cylinder","topicName":"Cylinder","topic_id":"quant_mensuration_cylinder","topicId":"quant_mensuration_cylinder","title":"Cylinder - SSC CGL PYQ Practice Set (12 Qs)","name":"Cylinder - SSC CGL PYQ Practice Set (12 Qs)","description":"Base radius, height, curved surface area, total surface area, and volume of cylinders.","total_questions":12,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_mensuration_sphere","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"II. Mensuration","heading_id":"mensuration","heading_title":"II. Mensuration","headingId":"mensuration","topic":"Sphere","topicName":"Sphere","topic_id":"quant_mensuration_sphere","topicId":"quant_mensuration_sphere","title":"Sphere - SSC CGL PYQ Practice Set (15 Qs)","name":"Sphere - SSC CGL PYQ Practice Set (15 Qs)","description":"Surface area, volume, and recasting/melting calculations of solid and hollow spheres.","total_questions":15,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_mensuration_hemisphere","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"II. Mensuration","heading_id":"mensuration","heading_title":"II. Mensuration","headingId":"mensuration","topic":"Hemisphere","topicName":"Hemisphere","topic_id":"quant_mensuration_hemisphere","topicId":"quant_mensuration_hemisphere","title":"Hemisphere - SSC CGL PYQ Practice Set (12 Qs)","name":"Hemisphere - SSC CGL PYQ Practice Set (12 Qs)","description":"Curved surface area, total surface area, and volume of solid and hollow hemispheres.","total_questions":12,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_mensuration_cube","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"II. Mensuration","heading_id":"mensuration","heading_title":"II. Mensuration","headingId":"mensuration","topic":"Cube","topicName":"Cube","topic_id":"quant_mensuration_cube","topicId":"quant_mensuration_cube","title":"Cube - SSC CGL PYQ Practice Set (4 Qs)","name":"Cube - SSC CGL PYQ Practice Set (4 Qs)","description":"Official SSC CGL Tier 1 Mensuration Previous Year Questions on Cube (volume, surface area, diagonal, cutting & melting).","total_questions":4,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_mensuration_cuboid","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"II. Mensuration","heading_id":"mensuration","heading_title":"II. Mensuration","headingId":"mensuration","topic":"Cuboid","topicName":"Cuboid","topic_id":"quant_mensuration_cuboid","topicId":"quant_mensuration_cuboid","title":"Cuboid - SSC CGL PYQ Practice Set (10 Qs)","name":"Cuboid - SSC CGL PYQ Practice Set (10 Qs)","description":"Length, breadth, height, total surface area, volume, and longest diagonal rod in cuboids.","total_questions":10,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_mensuration_right_regular_pyramid","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"II. Mensuration","heading_id":"mensuration","heading_title":"II. Mensuration","headingId":"mensuration","topic":"Right Regular Pyramid","topicName":"Right Regular Pyramid","topic_id":"quant_mensuration_right_regular_pyramid","topicId":"quant_mensuration_right_regular_pyramid","title":"Right Regular Pyramid - SSC CGL PYQ Practice Set (10 Qs)","name":"Right Regular Pyramid - SSC CGL PYQ Practice Set (10 Qs)","description":"Slant edge, slant height, base area, lateral surface area, and volume of right regular pyramids.","total_questions":10,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_geometry_congruence_similarity","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"III. Geometry","heading_id":"geometry","heading_title":"III. Geometry","headingId":"geometry","topic":"Congruence & Similarity","topicName":"Congruence & Similarity","topic_id":"quant_geometry_congruence_similarity","topicId":"quant_geometry_congruence_similarity","title":"Congruence & Similarity - SSC CGL PYQ Practice Set (18 Qs)","name":"Congruence & Similarity - SSC CGL PYQ Practice Set (18 Qs)","description":"Triangle similarity theorems (AAA, SAS, SSS), area ratios, and Thales theorem.","total_questions":18,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_geometry_circle_and_chords","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"III. Geometry","heading_id":"geometry","heading_title":"III. Geometry","headingId":"geometry","topic":"Circle & Chords","topicName":"Circle & Chords","topic_id":"quant_geometry_circle_and_chords","topicId":"quant_geometry_circle_and_chords","title":"Circle & Chords - SSC CGL PYQ Practice Set (41 Qs)","name":"Circle & Chords - SSC CGL PYQ Practice Set (41 Qs)","description":"Chord lengths, distance of chord from center, intersecting chords theorem, and arc angles.","total_questions":41,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_geometry_tangents","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"III. Geometry","heading_id":"geometry","heading_title":"III. Geometry","headingId":"geometry","topic":"Tangents","topicName":"Tangents","topic_id":"quant_geometry_tangents","topicId":"quant_geometry_tangents","title":"Tangents - SSC CGL PYQ Practice Set (38 Qs)","name":"Tangents - SSC CGL PYQ Practice Set (38 Qs)","description":"Tangents from external points, direct common tangents (DCT), and transverse common tangents (TCT).","total_questions":38,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_geometry_triangles","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"III. Geometry","heading_id":"geometry","heading_title":"III. Geometry","headingId":"geometry","topic":"Triangles","topicName":"Triangles","topic_id":"quant_geometry_triangles","topicId":"quant_geometry_triangles","title":"Triangles - SSC CGL PYQ Practice Set (30 Qs)","name":"Triangles - SSC CGL PYQ Practice Set (30 Qs)","description":"Angle sum property, incenter, circumcenter, centroid, orthocenter, medians, and angle bisectors.","total_questions":30,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_geometry_quadrilaterals","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"III. Geometry","heading_id":"geometry","heading_title":"III. Geometry","headingId":"geometry","topic":"Quadrilaterals","topicName":"Quadrilaterals","topic_id":"quant_geometry_quadrilaterals","topicId":"quant_geometry_quadrilaterals","title":"Quadrilaterals - SSC CGL PYQ Practice Set (7 Qs)","name":"Quadrilaterals - SSC CGL PYQ Practice Set (7 Qs)","description":"Parallelograms, rhombuses, cyclic quadrilaterals, and quadrilateral angle properties.","total_questions":7,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_geometry_regular_polygons","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"III. Geometry","heading_id":"geometry","heading_title":"III. Geometry","headingId":"geometry","topic":"Regular Polygons","topicName":"Regular Polygons","topic_id":"quant_geometry_regular_polygons","topicId":"quant_geometry_regular_polygons","title":"Regular Polygons - SSC CGL PYQ Practice Set (35 Qs)","name":"Regular Polygons - SSC CGL PYQ Practice Set (35 Qs)","description":"Interior and exterior angles of regular polygons, and number of diagonals calculations.","total_questions":35,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_trigonometry_trigonometric_ratios","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"IV. Trigonometry","heading_id":"trigonometry","heading_title":"IV. Trigonometry","headingId":"trigonometry","topic":"Trigonometric Ratios","topicName":"Trigonometric Ratios","topic_id":"quant_trigonometry_trigonometric_ratios","topicId":"quant_trigonometry_trigonometric_ratios","title":"Trigonometric Ratios - SSC CGL PYQ Practice Set (48 Qs)","name":"Trigonometric Ratios - SSC CGL PYQ Practice Set (48 Qs)","description":"Standard trigonometric ratios (sin, cos, tan, cot, sec, csc) and right-triangle side evaluations.","total_questions":48,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_trigonometry_complementary_angles","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"IV. Trigonometry","heading_id":"trigonometry","heading_title":"IV. Trigonometry","headingId":"trigonometry","topic":"Complementary Angles","topicName":"Complementary Angles","topic_id":"quant_trigonometry_complementary_angles","topicId":"quant_trigonometry_complementary_angles","title":"Complementary Angles - SSC CGL PYQ Practice Set (12 Qs)","name":"Complementary Angles - SSC CGL PYQ Practice Set (12 Qs)","description":"Identities involving (90° - θ), including tan A = cot B, sin A = cos B, and sec A = csc B.","total_questions":12,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_trigonometry_standard_identities","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"IV. Trigonometry","heading_id":"trigonometry","heading_title":"IV. Trigonometry","headingId":"trigonometry","topic":"Standard Identities","topicName":"Standard Identities","topic_id":"quant_trigonometry_standard_identities","topicId":"quant_trigonometry_standard_identities","title":"Standard Identities - SSC CGL PYQ Practice Set (25 Qs)","name":"Standard Identities - SSC CGL PYQ Practice Set (25 Qs)","description":"Pythagorean identities (sin²θ + cos²θ = 1, sec²θ - tan²θ = 1) and reciprocal transformations.","total_questions":25,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_trigonometry_degree_radian_measures","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"IV. Trigonometry","heading_id":"trigonometry","heading_title":"IV. Trigonometry","headingId":"trigonometry","topic":"Degree and Radian Measures","topicName":"Degree and Radian Measures","topic_id":"quant_trigonometry_degree_radian_measures","topicId":"quant_trigonometry_degree_radian_measures","title":"Degree and Radian Measures - SSC CGL PYQ Practice Set (38 Qs)","name":"Degree and Radian Measures - SSC CGL PYQ Practice Set (38 Qs)","description":"Degree to radian conversions, arc lengths (s = rθ), sector areas, and circular segment areas.","total_questions":38,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_trigonometry_heights_distances","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"IV. Trigonometry","heading_id":"trigonometry","heading_title":"IV. Trigonometry","headingId":"trigonometry","topic":"Heights & Distances","topicName":"Heights & Distances","topic_id":"quant_trigonometry_heights_distances","topicId":"quant_trigonometry_heights_distances","title":"Heights & Distances - SSC CGL PYQ Practice Set (21 Qs)","name":"Heights & Distances - SSC CGL PYQ Practice Set (21 Qs)","description":"Angles of elevation and depression, observer distances, shadows, and tower & cliff heights.","total_questions":21,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_number_system_whole_numbers_rationals","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"V. Number System","heading_id":"number-system","heading_title":"V. Number System","headingId":"number-system","topic":"Computation of Whole Numbers & Rationals","topicName":"Computation of Whole Numbers & Rationals","topic_id":"quant_number_system_whole_numbers_rationals","topicId":"quant_number_system_whole_numbers_rationals","title":"Computation of Whole Numbers & Rationals - SSC CGL PYQ Practice Set (10 Qs)","name":"Computation of Whole Numbers & Rationals - SSC CGL PYQ Practice Set (10 Qs)","description":"Number classification (integers, whole, rational, real), divisibility tests, and unit digits.","total_questions":10,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_number_system_decimals","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"V. Number System","heading_id":"number-system","heading_title":"V. Number System","headingId":"number-system","topic":"Decimals","topicName":"Decimals","topic_id":"quant_number_system_decimals","topicId":"quant_number_system_decimals","title":"Decimals - SSC CGL PYQ Practice Set (28 Qs)","name":"Decimals - SSC CGL PYQ Practice Set (28 Qs)","description":"Terminating & recurring decimals, decimal arithmetic operations, and conversion to fractions.","total_questions":28,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_number_system_hcf_lcm_series_proportionality","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"V. Number System","heading_id":"number-system","heading_title":"V. Number System","headingId":"number-system","topic":"HCF, LCM, Series & Proportionality","topicName":"HCF, LCM, Series & Proportionality","topic_id":"quant_number_system_hcf_lcm_series_proportionality","topicId":"quant_number_system_hcf_lcm_series_proportionality","title":"HCF, LCM, Series & Proportionality - SSC CGL PYQ Practice Set (5 Qs)","name":"HCF, LCM, Series & Proportionality - SSC CGL PYQ Practice Set (5 Qs)","description":"HCF, LCM, least divisible squares, Arithmetic Progressions (AP), and series calculations.","total_questions":5,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_number_system_squares_cubes","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"V. Number System","heading_id":"number-system","heading_title":"V. Number System","headingId":"number-system","topic":"Squares & Cubes","topicName":"Squares & Cubes","topic_id":"quant_number_system_squares_cubes","topicId":"quant_number_system_squares_cubes","title":"Squares & Cubes - SSC CGL PYQ Practice Set (17 Qs)","name":"Squares & Cubes - SSC CGL PYQ Practice Set (17 Qs)","description":"Square roots, cube roots, perfect squares & cubes, and finding missing digits.","total_questions":17,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_number_system_fraction","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"V. Number System","heading_id":"number-system","heading_title":"V. Number System","headingId":"number-system","topic":"Fraction","topicName":"Fraction","topic_id":"quant_number_system_fraction","topicId":"quant_number_system_fraction","title":"Fraction - SSC CGL PYQ Practice Set (18 Qs)","name":"Fraction - SSC CGL PYQ Practice Set (18 Qs)","description":"Official SSC CGL Tier 1 Number System Previous Year Questions on fractions, mixed numbers, continued fractions, and fraction word problems.","total_questions":18,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_number_system_simplification","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"V. Number System","heading_id":"number-system","heading_title":"V. Number System","headingId":"number-system","topic":"Simplification","topicName":"Simplification","topic_id":"quant_number_system_simplification","topicId":"quant_number_system_simplification","title":"Simplification - SSC CGL PYQ Practice Set (22 Qs)","name":"Simplification - SSC CGL PYQ Practice Set (22 Qs)","description":"Official SSC CGL Tier 1 Number System Previous Year Questions on BODMAS, algebraic simplification, square roots, and power expressions.","total_questions":22,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_algebra_algebraic_identities","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"VI. Algebra","heading_id":"algebra","heading_title":"VI. Algebra","headingId":"algebra","topic":"Algebraic Identities","topicName":"Algebraic Identities","topic_id":"quant_algebra_algebraic_identities","topicId":"quant_algebra_algebraic_identities","title":"Algebraic Identities - SSC CGL PYQ Practice Set (21 Qs)","name":"Algebraic Identities - SSC CGL PYQ Practice Set (21 Qs)","description":"Algebraic expansion and factorization including (a+b)³, a³+b³+c³-3abc=0, and (x + 1/x) powers.","total_questions":21,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_algebra_surds","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"VI. Algebra","heading_id":"algebra","heading_title":"VI. Algebra","headingId":"algebra","topic":"Surds","topicName":"Surds","topic_id":"quant_algebra_surds","topicId":"quant_algebra_surds","title":"Surds - SSC CGL PYQ Practice Set (26 Qs)","name":"Surds - SSC CGL PYQ Practice Set (26 Qs)","description":"Rationalizing denominators, nested radicals, and ordering & comparison of surds.","total_questions":26,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_algebra_graph_of_linear_equations","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"VI. Algebra","heading_id":"algebra","heading_title":"VI. Algebra","headingId":"algebra","topic":"Graph of Linear Equations","topicName":"Graph of Linear Equations","topic_id":"quant_algebra_graph_of_linear_equations","topicId":"quant_algebra_graph_of_linear_equations","title":"Graph of Linear Equations - SSC CGL PYQ Practice Set (12 Qs)","name":"Graph of Linear Equations - SSC CGL PYQ Practice Set (12 Qs)","description":"Linear equation graphs, line intersections, x and y intercepts, and systems of linear equations.","total_questions":12,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_quant_algebra_coordinate_geometry","subject_id":"quant","subject_name":"Quantitative Aptitude","subjectId":"quant","subjectName":"Quantitative Aptitude","heading":"VI. Algebra","heading_id":"algebra","heading_title":"VI. Algebra","headingId":"algebra","topic":"Coordinate Geometry","topicName":"Coordinate Geometry","topic_id":"quant_algebra_coordinate_geometry","topicId":"quant_algebra_coordinate_geometry","title":"Coordinate Geometry - SSC CGL PYQ Practice Set (28 Qs)","name":"Coordinate Geometry - SSC CGL PYQ Practice Set (28 Qs)","description":"Cartesian plane coordinates, distance formula, slope, perpendicular bisectors, and triangle centroids & incenters.","total_questions":28,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ca_govt_schemes","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"XII. Current Affairs","heading_id":"current-affairs","heading_title":"XII. Current Affairs","headingId":"current-affairs","topic":"Government Schemes","topicName":"Government Schemes","topic_id":"ga_ca_govt_schemes","topicId":"ga_ca_govt_schemes","title":"Government Schemes - SSC CGL PYQ Practice Set (20 Qs)","name":"Government Schemes - SSC CGL PYQ Practice Set (20 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions on central and state government welfare initiatives, portals, and flagship missions (e.g. Khelo India, SVAMITVA, PMKSY, eSanjeevani, AMRUT, PMAY-U, Atal Pension Yojana).","total_questions":24,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ca_defence","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"XII. Current Affairs","heading_id":"current-affairs","heading_title":"XII. Current Affairs","headingId":"current-affairs","topic":"Defence","topicName":"Defence","topic_id":"ga_ca_defence","topicId":"ga_ca_defence","title":"Defence & Military Exercises - SSC CGL PYQ Practice Set (8 Qs)","name":"Defence & Military Exercises - SSC CGL PYQ Practice Set (8 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions on joint military, naval, and air exercises (SAMPRITI, Nomadic Elephant, Mitra Shakti, Maitri, Tiger Triumph), defence agreements, and armed forces championships.","total_questions":8,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ca_appointments","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"XII. Current Affairs","heading_id":"current-affairs","heading_title":"XII. Current Affairs","headingId":"current-affairs","topic":"Appointments","topicName":"Appointments","topic_id":"ga_ca_appointments","topicId":"ga_ca_appointments","title":"Appointments & Key Officials - SSC CGL PYQ Practice Set (13 Qs)","name":"Appointments & Key Officials - SSC CGL PYQ Practice Set (13 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions on constitutional appointments, central agency heads (NDRF, Railway Board, NITI Aayog, GeM, Air Staff, High Court Chief Justices), and prominent public officials.","total_questions":17,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ca_international_news","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"XII. Current Affairs","heading_id":"current-affairs","heading_title":"XII. Current Affairs","headingId":"current-affairs","topic":"International News","topicName":"International News","topic_id":"ga_ca_international_news","topicId":"ga_ca_international_news","title":"International News & Summits - SSC CGL PYQ Practice Set (11 Qs)","name":"International News & Summits - SSC CGL PYQ Practice Set (11 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions on multilateral summits (BRICS, BIMSTEC, COP), international connectivity corridors (INSTC, IMT Trilateral Highway), and bilateral relations.","total_questions":22,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ca_sports","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"XII. Current Affairs","heading_id":"current-affairs","heading_title":"XII. Current Affairs","headingId":"current-affairs","topic":"Sports CA","topicName":"Sports CA","topic_id":"ga_ca_sports","topicId":"ga_ca_sports","title":"Sports CA - SSC CGL PYQ Practice Set (83 Qs)","name":"Sports CA - SSC CGL PYQ Practice Set (83 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering player achievements, medal winners, Olympics, Paralympics, CWG, Asian Games, National Games, Khelo India editions, Durand Cup, Santosh Trophy, World Athletics, and recent championships.","total_questions":62,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ca_national_state_news","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"XII. Current Affairs","heading_id":"current-affairs","heading_title":"XII. Current Affairs","headingId":"current-affairs","topic":"National & State News","topicName":"National & State News","topic_id":"ga_ca_national_state_news","topicId":"ga_ca_national_state_news","title":"National & State News - SSC CGL PYQ Practice Set (5 Qs)","name":"National & State News - SSC CGL PYQ Practice Set (5 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions on major state milestones, landmark infrastructure projects, Uniform Civil Code implementation, Green Hydrogen hubs, and wetland notifications.","total_questions":5,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ca_science_tech","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"XII. Current Affairs","heading_id":"current-affairs","heading_title":"XII. Current Affairs","headingId":"current-affairs","topic":"Science & Technology","topicName":"Science & Technology","topic_id":"ga_ca_science_tech","topicId":"ga_ca_science_tech","title":"Science & Technology - SSC CGL PYQ Practice Set (37 Qs)","name":"Science & Technology - SSC CGL PYQ Practice Set (37 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering ISRO missions (Aditya-L1, Chandrayaan-3, Gaganyaan, SSLV, SpaDeX, NGLV, BAS), NASA-ISRO NISAR, satellites, orbits, space telescopes, and cutting-edge indigenous technologies.","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ca_reports_rankings","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"XII. Current Affairs","heading_id":"current-affairs","heading_title":"XII. Current Affairs","headingId":"current-affairs","topic":"Reports & Rankings","topicName":"Reports & Rankings","topic_id":"ga_ca_reports_rankings","topicId":"ga_ca_reports_rankings","title":"Reports, Indices & Rankings - SSC CGL PYQ Practice Set (19 Qs)","name":"Reports, Indices & Rankings - SSC CGL PYQ Practice Set (19 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions covering global indices and reports (Global Firepower Index, Global Peace Index, WEF Global Gender Gap, Transparency International CPI, World Press Freedom Index, Energy Transition Index).","total_questions":23,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_ga_ca_important_bills_misc","subject_id":"ga","subject_name":"General Awareness","subjectId":"ga","subjectName":"General Awareness","heading":"XII. Current Affairs","heading_id":"current-affairs","heading_title":"XII. Current Affairs","headingId":"current-affairs","topic":"Important Bills & Acts","topicName":"Important Bills & Acts","topic_id":"ga_ca_important_bills_misc","topicId":"ga_ca_important_bills_misc","title":"Important Bills & Miscellaneous - SSC CGL PYQ Practice Set (4 Qs)","name":"Important Bills & Miscellaneous - SSC CGL PYQ Practice Set (4 Qs)","description":"Official SSC CGL Tier 1 Previous Year Questions on major enacted legislation (Bharatiya Nagarik Suraksha Sanhita, Bharatiya Nyaya Sanhita, Marine Aids to Navigation Act) and Republic Day chief guests.","total_questions":3,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_vocab_synonyms","subject_id":"english","subjectId":"english","heading_id":"vocabulary","headingId":"vocabulary","topic":"Synonyms","topicName":"Synonyms","title":"Vocabulary: Synonyms","total_questions":44,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_vocab_antonyms","subject_id":"english","subjectId":"english","heading_id":"vocabulary","headingId":"vocabulary","topic":"Antonyms","topicName":"Antonyms","title":"Vocabulary: Antonyms","total_questions":54,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_vocab_homonyms","subject_id":"english","subjectId":"english","heading_id":"vocabulary","headingId":"vocabulary","topic":"Homonyms & Confused Words","topicName":"Homonyms & Confused Words","title":"Vocabulary: Homonyms & Confused Words","total_questions":46,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_vocab_spelling","subject_id":"english","subjectId":"english","heading_id":"vocabulary","headingId":"vocabulary","topic":"Spelling & Common Errors","topicName":"Spelling & Common Errors","title":"Vocabulary: Spelling & Common Errors","total_questions":97,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_vocab_ows","subject_id":"english","subjectId":"english","heading_id":"vocabulary","headingId":"vocabulary","topic":"One-Word Substitution","topicName":"One-Word Substitution","title":"Vocabulary: One-Word Substitution","total_questions":66,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_vocab_idioms","subject_id":"english","subjectId":"english","heading_id":"vocabulary","headingId":"vocabulary","topic":"Idioms & Phrases","topicName":"Idioms & Phrases","title":"Vocabulary: Idioms & Phrases","total_questions":64,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_vocab_phrasal_verbs","subject_id":"english","subjectId":"english","heading_id":"vocabulary","headingId":"vocabulary","topic":"Phrasal Verbs","topicName":"Phrasal Verbs","title":"Vocabulary: Phrasal Verbs","total_questions":7,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_gram_pos","subject_id":"english","subjectId":"english","heading_id":"grammar","headingId":"grammar","topic":"Parts of Speech","topicName":"Parts of Speech","title":"Grammar: Parts of Speech","total_questions":5,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_gram_articles","subject_id":"english","subjectId":"english","heading_id":"grammar","headingId":"grammar","topic":"Articles & Determiners","topicName":"Articles & Determiners","title":"Grammar: Articles & Determiners","total_questions":4,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_gram_prepositions","subject_id":"english","subjectId":"english","heading_id":"grammar","headingId":"grammar","topic":"Prepositions","topicName":"Prepositions","title":"Grammar: Prepositions","total_questions":27,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_gram_sva","subject_id":"english","subjectId":"english","heading_id":"grammar","headingId":"grammar","topic":"Subject–Verb Agreement","topicName":"Subject–Verb Agreement","title":"Grammar: Subject–Verb Agreement","total_questions":6,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_gram_tenses","subject_id":"english","subjectId":"english","heading_id":"grammar","headingId":"grammar","topic":"Tenses","topicName":"Tenses","title":"Grammar: Tenses","total_questions":12,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_gram_adj_adv","subject_id":"english","subjectId":"english","heading_id":"grammar","headingId":"grammar","topic":"Adjectives & Adverbs","topicName":"Adjectives & Adverbs","title":"Grammar: Adjectives & Adverbs","total_questions":4,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_gram_degrees","subject_id":"english","subjectId":"english","heading_id":"grammar","headingId":"grammar","topic":"Degrees of Comparison","topicName":"Degrees of Comparison","title":"Grammar: Degrees of Comparison","total_questions":4,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_gram_conjunctions","subject_id":"english","subjectId":"english","heading_id":"grammar","headingId":"grammar","topic":"Conjunctions & Connectors","topicName":"Conjunctions & Connectors","title":"Grammar: Conjunctions & Connectors","total_questions":22,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_gram_fib","subject_id":"english","subjectId":"english","heading_id":"grammar","headingId":"grammar","topic":"Fill in the Blanks","topicName":"Fill in the Blanks","title":"Grammar: Fill in the Blanks","total_questions":13,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_sent_error_detection","subject_id":"english","subjectId":"english","heading_id":"sentence-structure","headingId":"sentence-structure","topic":"Error Detection","topicName":"Error Detection","title":"Sentence Structure: Error Detection","total_questions":80,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_sent_sentence_improvement","subject_id":"english","subjectId":"english","heading_id":"sentence-structure","headingId":"sentence-structure","topic":"Sentence Improvement","topicName":"Sentence Improvement","title":"Sentence Structure: Sentence Improvement","total_questions":84,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_sent_sentence_rearrangement","subject_id":"english","subjectId":"english","heading_id":"sentence-structure","headingId":"sentence-structure","topic":"Sentence Rearrangement","topicName":"Sentence Rearrangement","title":"Sentence Structure: Sentence Rearrangement","total_questions":96,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_voice_active_passive","subject_id":"english","subjectId":"english","heading_id":"voice-narration","headingId":"voice-narration","topic":"Active & Passive Voice","topicName":"Active & Passive Voice","title":"Voice & Narration: Active & Passive Voice","total_questions":92,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_voice_direct_indirect","subject_id":"english","subjectId":"english","heading_id":"voice-narration","headingId":"voice-narration","topic":"Direct & Indirect Speech","topicName":"Direct & Indirect Speech","title":"Voice & Narration: Direct & Indirect Speech","total_questions":92,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_read_cloze_test","subject_id":"english","subjectId":"english","heading_id":"reading-skills","headingId":"reading-skills","topic":"Cloze Test","topicName":"Cloze Test","title":"Reading Skills: Cloze Test","total_questions":55,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"default_eng_read_comprehension","subject_id":"english","subjectId":"english","heading_id":"reading-skills","headingId":"reading-skills","topic":"Reading Comprehension","topicName":"Reading Comprehension","title":"Reading Skills: Reading Comprehension","total_questions":176,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_mathematical_operations","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"III. Arithmetic & Mathematical Operations","heading_id":"arithmetic-numerical","heading_title":"III. Arithmetic & Mathematical Operations","headingId":"arithmetic-numerical","topic":"Mathematical Operations","topicName":"Mathematical Operations","topic_id":"reasoning_mathematical_operations","topicId":"reasoning_mathematical_operations","total_questions":141,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_alphabet_series","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"I. Series","heading_id":"series","heading_title":"I. Series","headingId":"series","topic":"Alphabet Series","topicName":"Alphabet Series","topic_id":"reasoning_alphabet_series","topicId":"reasoning_alphabet_series","total_questions":115,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_number_series","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"I. Series","heading_id":"series","heading_title":"I. Series","headingId":"series","topic":"Number Series","topicName":"Number Series","topic_id":"reasoning_number_series","topicId":"reasoning_number_series","total_questions":116,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_blood_relations","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"IV. Intelligence & Social Ability","heading_id":"intelligence-social","heading_title":"IV. Intelligence & Social Ability","headingId":"intelligence-social","topic":"Blood Relations","topicName":"Blood Relations","topic_id":"reasoning_blood_relations","topicId":"reasoning_blood_relations","total_questions":88,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_word_coding","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"II. Coding & Decoding","heading_id":"coding-decoding","heading_title":"II. Coding & Decoding","headingId":"coding-decoding","topic":"Word Coding & Decoding","topicName":"Word Coding & Decoding","topic_id":"reasoning_word_coding","topicId":"reasoning_word_coding","total_questions":81,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_arithmetic_word_problems","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"III. Arithmetic & Mathematical Operations","heading_id":"arithmetic-numerical","heading_title":"III. Arithmetic & Mathematical Operations","headingId":"arithmetic-numerical","topic":"Arithmetic Word Problems & Commercial Math","topicName":"Arithmetic Word Problems & Commercial Math","topic_id":"reasoning_arithmetic_word_problems","topicId":"reasoning_arithmetic_word_problems","total_questions":81,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_letter_alphanumeric_classification","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"VI. Classification / Odd One Out","heading_id":"classification","heading_title":"VI. Classification / Odd One Out","headingId":"classification","topic":"Letter & Alphanumeric Classification","topicName":"Letter & Alphanumeric Classification","topic_id":"reasoning_letter_alphanumeric_classification","topicId":"reasoning_letter_alphanumeric_classification","total_questions":66,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_syllogism","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"V. Logical Reasoning","heading_id":"logical-reasoning","heading_title":"V. Logical Reasoning","headingId":"logical-reasoning","topic":"Syllogism Reasoning","topicName":"Syllogism Reasoning","topic_id":"reasoning_syllogism","topicId":"reasoning_syllogism","total_questions":46,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_address_matching","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"VIII. Others","heading_id":"others","heading_title":"VIII. Others","headingId":"others","topic":"Address Matching","topicName":"Address Matching","topic_id":"reasoning_address_matching","topicId":"reasoning_address_matching","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_alphabet_word_analogy","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"VII. Analogy","heading_id":"analogy","heading_title":"VII. Analogy","headingId":"analogy","topic":"Alphabet / Word Analogy","topicName":"Alphabet / Word Analogy","topic_id":"reasoning_alphabet_word_analogy","topicId":"reasoning_alphabet_word_analogy","total_questions":49,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_statement_conclusion","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"V. Logical Reasoning","heading_id":"logical-reasoning","heading_title":"V. Logical Reasoning","headingId":"logical-reasoning","topic":"Statement & Conclusion","topicName":"Statement & Conclusion","topic_id":"reasoning_statement_conclusion","topicId":"reasoning_statement_conclusion","total_questions":55,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_word_formation","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"VIII. Others","heading_id":"others","heading_title":"VIII. Others","headingId":"others","topic":"Word Formation & Letter Operations","topicName":"Word Formation & Letter Operations","topic_id":"reasoning_word_formation","topicId":"reasoning_word_formation","total_questions":46,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_word_gk_classification","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"VI. Classification / Odd One Out","heading_id":"classification","heading_title":"VI. Classification / Odd One Out","headingId":"classification","topic":"Word & General Knowledge Classification","topicName":"Word & General Knowledge Classification","topic_id":"reasoning_word_gk_classification","topicId":"reasoning_word_gk_classification","total_questions":36,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_alphabet_number_symbol_coding","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"II. Coding & Decoding","heading_id":"coding-decoding","heading_title":"II. Coding & Decoding","headingId":"coding-decoding","topic":"Alphabet, Number & Symbol Coding","topicName":"Alphabet, Number & Symbol Coding","topic_id":"reasoning_alphabet_number_symbol_coding","topicId":"reasoning_alphabet_number_symbol_coding","total_questions":24,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_ranking_ordering","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"IV. Intelligence & Social Ability","heading_id":"intelligence-social","heading_title":"IV. Intelligence & Social Ability","headingId":"intelligence-social","topic":"Ranking & Ordering","topicName":"Ranking & Ordering","topic_id":"reasoning_ranking_ordering","topicId":"reasoning_ranking_ordering","total_questions":17,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_statement_assumptions","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"V. Logical Reasoning","heading_id":"logical-reasoning","heading_title":"V. Logical Reasoning","headingId":"logical-reasoning","topic":"Statement & Assumptions","topicName":"Statement & Assumptions","topic_id":"reasoning_statement_assumptions","topicId":"reasoning_statement_assumptions","total_questions":18,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_semantic_analogy","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"VII. Analogy","heading_id":"analogy","heading_title":"VII. Analogy","headingId":"analogy","topic":"Semantic Analogy","topicName":"Semantic Analogy","topic_id":"reasoning_semantic_analogy","topicId":"reasoning_semantic_analogy","total_questions":17,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_number_math_classification","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"VI. Classification / Odd One Out","heading_id":"classification","heading_title":"VI. Classification / Odd One Out","headingId":"classification","topic":"Number & Mathematical Classification","topicName":"Number & Mathematical Classification","topic_id":"reasoning_number_math_classification","topicId":"reasoning_number_math_classification","total_questions":16,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_symbolic_number_analogy","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"VII. Analogy","heading_id":"analogy","heading_title":"VII. Analogy","headingId":"analogy","topic":"Symbolic / Number Analogy","topicName":"Symbolic / Number Analogy","topic_id":"reasoning_symbolic_number_analogy","topicId":"reasoning_symbolic_number_analogy","total_questions":15,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_problem_solving","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"VIII. Others","heading_id":"others","heading_title":"VIII. Others","headingId":"others","topic":"Problem Solving","topicName":"Problem Solving","topic_id":"reasoning_problem_solving","topicId":"reasoning_problem_solving","total_questions":15,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_scheduling","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"VIII. Others","heading_id":"others","heading_title":"VIII. Others","headingId":"others","topic":"Scheduling (Day / Date / Time)","topicName":"Scheduling (Day / Date / Time)","topic_id":"reasoning_scheduling","topicId":"reasoning_scheduling","total_questions":14,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_indexing","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"VIII. Others","heading_id":"others","heading_title":"VIII. Others","headingId":"others","topic":"Indexing & Data Arrangement","topicName":"Indexing & Data Arrangement","topic_id":"reasoning_indexing","topicId":"reasoning_indexing","total_questions":15,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_mixed_coding","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"II. Coding & Decoding","heading_id":"coding-decoding","heading_title":"II. Coding & Decoding","headingId":"coding-decoding","topic":"Mixed Coding","topicName":"Mixed Coding","topic_id":"reasoning_mixed_coding","topicId":"reasoning_mixed_coding","total_questions":1,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"reasoning_reasoning_seating_arrangement","subject_id":"reasoning","subject_name":"Reasoning","subjectId":"reasoning","subjectName":"Reasoning","heading":"IV. Intelligence & Social Ability","heading_id":"intelligence-social","heading_title":"IV. Intelligence & Social Ability","headingId":"intelligence-social","topic":"Seating Arrangement","topicName":"Seating Arrangement","topic_id":"reasoning_seating_arrangement","topicId":"reasoning_seating_arrangement","total_questions":3,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_9dec_s1_reasoning","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"9 Dec Shift 1","heading_id":"cpo_2025_9dec_s1","heading_title":"9 Dec Shift 1","headingId":"cpo_2025_9dec_s1","topic":"Reasoning","topicName":"Reasoning","topic_id":"full_mock-cpo_2025_9dec_s1-0","topicId":"full_mock-cpo_2025_9dec_s1-0","title":"9 Dec Shift 1 — Reasoning (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_9dec_s1_gk","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"9 Dec Shift 1","heading_id":"cpo_2025_9dec_s1","heading_title":"9 Dec Shift 1","headingId":"cpo_2025_9dec_s1","topic":"G.K","topicName":"G.K","topic_id":"full_mock-cpo_2025_9dec_s1-1","topicId":"full_mock-cpo_2025_9dec_s1-1","title":"9 Dec Shift 1 — G.K (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_9dec_s1_maths","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"9 Dec Shift 1","heading_id":"cpo_2025_9dec_s1","heading_title":"9 Dec Shift 1","headingId":"cpo_2025_9dec_s1","topic":"Maths","topicName":"Maths","topic_id":"full_mock-cpo_2025_9dec_s1-2","topicId":"full_mock-cpo_2025_9dec_s1-2","title":"9 Dec Shift 1 — Maths (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_9dec_s1_english","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"9 Dec Shift 1","heading_id":"cpo_2025_9dec_s1","heading_title":"9 Dec Shift 1","headingId":"cpo_2025_9dec_s1","topic":"English","topicName":"English","topic_id":"full_mock-cpo_2025_9dec_s1-3","topicId":"full_mock-cpo_2025_9dec_s1-3","title":"9 Dec Shift 1 — English (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_9dec_s2_reasoning","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"9 Dec Shift 2","heading_id":"cpo_2025_9dec_s2","heading_title":"9 Dec Shift 2","headingId":"cpo_2025_9dec_s2","topic":"Reasoning","topicName":"Reasoning","topic_id":"full_mock-cpo_2025_9dec_s2-0","topicId":"full_mock-cpo_2025_9dec_s2-0","title":"9 Dec Shift 2 — Reasoning (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_9dec_s2_gk","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"9 Dec Shift 2","heading_id":"cpo_2025_9dec_s2","heading_title":"9 Dec Shift 2","headingId":"cpo_2025_9dec_s2","topic":"G.K","topicName":"G.K","topic_id":"full_mock-cpo_2025_9dec_s2-1","topicId":"full_mock-cpo_2025_9dec_s2-1","title":"9 Dec Shift 2 — G.K (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_9dec_s2_maths","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"9 Dec Shift 2","heading_id":"cpo_2025_9dec_s2","heading_title":"9 Dec Shift 2","headingId":"cpo_2025_9dec_s2","topic":"Maths","topicName":"Maths","topic_id":"full_mock-cpo_2025_9dec_s2-2","topicId":"full_mock-cpo_2025_9dec_s2-2","title":"9 Dec Shift 2 — Maths (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_9dec_s2_english","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"9 Dec Shift 2","heading_id":"cpo_2025_9dec_s2","heading_title":"9 Dec Shift 2","headingId":"cpo_2025_9dec_s2","topic":"English","topicName":"English","topic_id":"full_mock-cpo_2025_9dec_s2-3","topicId":"full_mock-cpo_2025_9dec_s2-3","title":"9 Dec Shift 2 — English (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_10dec_s1_reasoning","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"10 Dec Shift 1","heading_id":"cpo_2025_10dec_s1","heading_title":"10 Dec Shift 1","headingId":"cpo_2025_10dec_s1","topic":"Reasoning","topicName":"Reasoning","topic_id":"full_mock-cpo_2025_10dec_s1-0","topicId":"full_mock-cpo_2025_10dec_s1-0","title":"10 Dec Shift 1 — Reasoning (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_10dec_s1_gk","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"10 Dec Shift 1","heading_id":"cpo_2025_10dec_s1","heading_title":"10 Dec Shift 1","headingId":"cpo_2025_10dec_s1","topic":"G.K","topicName":"G.K","topic_id":"full_mock-cpo_2025_10dec_s1-1","topicId":"full_mock-cpo_2025_10dec_s1-1","title":"10 Dec Shift 1 — G.K (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_10dec_s1_maths","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"10 Dec Shift 1","heading_id":"cpo_2025_10dec_s1","heading_title":"10 Dec Shift 1","headingId":"cpo_2025_10dec_s1","topic":"Maths","topicName":"Maths","topic_id":"full_mock-cpo_2025_10dec_s1-2","topicId":"full_mock-cpo_2025_10dec_s1-2","title":"10 Dec Shift 1 — Maths (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_10dec_s1_english","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"10 Dec Shift 1","heading_id":"cpo_2025_10dec_s1","heading_title":"10 Dec Shift 1","headingId":"cpo_2025_10dec_s1","topic":"English","topicName":"English","topic_id":"full_mock-cpo_2025_10dec_s1-3","topicId":"full_mock-cpo_2025_10dec_s1-3","title":"10 Dec Shift 1 — English (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_10dec_s2_reasoning","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"10 Dec Shift 2","heading_id":"cpo_2025_10dec_s2","heading_title":"10 Dec Shift 2","headingId":"cpo_2025_10dec_s2","topic":"Reasoning","topicName":"Reasoning","topic_id":"full_mock-cpo_2025_10dec_s2-0","topicId":"full_mock-cpo_2025_10dec_s2-0","title":"10 Dec Shift 2 — Reasoning (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_10dec_s2_gk","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"10 Dec Shift 2","heading_id":"cpo_2025_10dec_s2","heading_title":"10 Dec Shift 2","headingId":"cpo_2025_10dec_s2","topic":"G.K","topicName":"G.K","topic_id":"full_mock-cpo_2025_10dec_s2-1","topicId":"full_mock-cpo_2025_10dec_s2-1","title":"10 Dec Shift 2 — G.K (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_10dec_s2_maths","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"10 Dec Shift 2","heading_id":"cpo_2025_10dec_s2","heading_title":"10 Dec Shift 2","headingId":"cpo_2025_10dec_s2","topic":"Maths","topicName":"Maths","topic_id":"full_mock-cpo_2025_10dec_s2-2","topicId":"full_mock-cpo_2025_10dec_s2-2","title":"10 Dec Shift 2 — Maths (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_10dec_s2_english","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"10 Dec Shift 2","heading_id":"cpo_2025_10dec_s2","heading_title":"10 Dec Shift 2","headingId":"cpo_2025_10dec_s2","topic":"English","topicName":"English","topic_id":"full_mock-cpo_2025_10dec_s2-3","topicId":"full_mock-cpo_2025_10dec_s2-3","title":"10 Dec Shift 2 — English (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_11dec_s1_reasoning","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"11 Dec Shift 1","heading_id":"cpo_2025_11dec_s1","heading_title":"11 Dec Shift 1","headingId":"cpo_2025_11dec_s1","topic":"Reasoning","topicName":"Reasoning","topic_id":"full_mock-cpo_2025_11dec_s1-0","topicId":"full_mock-cpo_2025_11dec_s1-0","title":"11 Dec Shift 1 — Reasoning (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_11dec_s1_gk","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"11 Dec Shift 1","heading_id":"cpo_2025_11dec_s1","heading_title":"11 Dec Shift 1","headingId":"cpo_2025_11dec_s1","topic":"G.K","topicName":"G.K","topic_id":"full_mock-cpo_2025_11dec_s1-1","topicId":"full_mock-cpo_2025_11dec_s1-1","title":"11 Dec Shift 1 — G.K (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_11dec_s1_maths","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"11 Dec Shift 1","heading_id":"cpo_2025_11dec_s1","heading_title":"11 Dec Shift 1","headingId":"cpo_2025_11dec_s1","topic":"Maths","topicName":"Maths","topic_id":"full_mock-cpo_2025_11dec_s1-2","topicId":"full_mock-cpo_2025_11dec_s1-2","title":"11 Dec Shift 1 — Maths (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_11dec_s1_english","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"11 Dec Shift 1","heading_id":"cpo_2025_11dec_s1","heading_title":"11 Dec Shift 1","headingId":"cpo_2025_11dec_s1","topic":"English","topicName":"English","topic_id":"full_mock-cpo_2025_11dec_s1-3","topicId":"full_mock-cpo_2025_11dec_s1-3","title":"11 Dec Shift 1 — English (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_11dec_s2_reasoning","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"11 Dec Shift 2","heading_id":"cpo_2025_11dec_s2","heading_title":"11 Dec Shift 2","headingId":"cpo_2025_11dec_s2","topic":"Reasoning","topicName":"Reasoning","topic_id":"full_mock-cpo_2025_11dec_s2-0","topicId":"full_mock-cpo_2025_11dec_s2-0","title":"11 Dec Shift 2 — Reasoning (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_11dec_s2_gk","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"11 Dec Shift 2","heading_id":"cpo_2025_11dec_s2","heading_title":"11 Dec Shift 2","headingId":"cpo_2025_11dec_s2","topic":"G.K","topicName":"G.K","topic_id":"full_mock-cpo_2025_11dec_s2-1","topicId":"full_mock-cpo_2025_11dec_s2-1","title":"11 Dec Shift 2 — G.K (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_11dec_s2_maths","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"11 Dec Shift 2","heading_id":"cpo_2025_11dec_s2","heading_title":"11 Dec Shift 2","headingId":"cpo_2025_11dec_s2","topic":"Maths","topicName":"Maths","topic_id":"full_mock-cpo_2025_11dec_s2-2","topicId":"full_mock-cpo_2025_11dec_s2-2","title":"11 Dec Shift 2 — Maths (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_11dec_s2_english","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"11 Dec Shift 2","heading_id":"cpo_2025_11dec_s2","heading_title":"11 Dec Shift 2","headingId":"cpo_2025_11dec_s2","topic":"English","topicName":"English","topic_id":"full_mock-cpo_2025_11dec_s2-3","topicId":"full_mock-cpo_2025_11dec_s2-3","title":"11 Dec Shift 2 — English (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_12dec_s1_reasoning","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"12 Dec Shift 1","heading_id":"cpo_2025_12dec_s1","heading_title":"12 Dec Shift 1","headingId":"cpo_2025_12dec_s1","topic":"Reasoning","topicName":"Reasoning","topic_id":"full_mock-cpo_2025_12dec_s1-0","topicId":"full_mock-cpo_2025_12dec_s1-0","title":"12 Dec Shift 1 — Reasoning (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_12dec_s1_gk","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"12 Dec Shift 1","heading_id":"cpo_2025_12dec_s1","heading_title":"12 Dec Shift 1","headingId":"cpo_2025_12dec_s1","topic":"G.K","topicName":"G.K","topic_id":"full_mock-cpo_2025_12dec_s1-1","topicId":"full_mock-cpo_2025_12dec_s1-1","title":"12 Dec Shift 1 — G.K (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_12dec_s1_maths","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"12 Dec Shift 1","heading_id":"cpo_2025_12dec_s1","heading_title":"12 Dec Shift 1","headingId":"cpo_2025_12dec_s1","topic":"Maths","topicName":"Maths","topic_id":"full_mock-cpo_2025_12dec_s1-2","topicId":"full_mock-cpo_2025_12dec_s1-2","title":"12 Dec Shift 1 — Maths (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_12dec_s1_english","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"12 Dec Shift 1","heading_id":"cpo_2025_12dec_s1","heading_title":"12 Dec Shift 1","headingId":"cpo_2025_12dec_s1","topic":"English","topicName":"English","topic_id":"full_mock-cpo_2025_12dec_s1-3","topicId":"full_mock-cpo_2025_12dec_s1-3","title":"12 Dec Shift 1 — English (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_12dec_s2_reasoning","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"12 Dec Shift 2","heading_id":"cpo_2025_12dec_s2","heading_title":"12 Dec Shift 2","headingId":"cpo_2025_12dec_s2","topic":"Reasoning","topicName":"Reasoning","topic_id":"full_mock-cpo_2025_12dec_s2-0","topicId":"full_mock-cpo_2025_12dec_s2-0","title":"12 Dec Shift 2 — Reasoning (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_12dec_s2_gk","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"12 Dec Shift 2","heading_id":"cpo_2025_12dec_s2","heading_title":"12 Dec Shift 2","headingId":"cpo_2025_12dec_s2","topic":"G.K","topicName":"G.K","topic_id":"full_mock-cpo_2025_12dec_s2-1","topicId":"full_mock-cpo_2025_12dec_s2-1","title":"12 Dec Shift 2 — G.K (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_12dec_s2_maths","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"12 Dec Shift 2","heading_id":"cpo_2025_12dec_s2","heading_title":"12 Dec Shift 2","headingId":"cpo_2025_12dec_s2","topic":"Maths","topicName":"Maths","topic_id":"full_mock-cpo_2025_12dec_s2-2","topicId":"full_mock-cpo_2025_12dec_s2-2","title":"12 Dec Shift 2 — Maths (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]},{"id":"full_mock_cpo_2025_12dec_s2_english","subject_id":"full_mock","subject_name":"Full Mock","subjectId":"full_mock","subjectName":"Full Mock","heading":"12 Dec Shift 2","heading_id":"cpo_2025_12dec_s2","heading_title":"12 Dec Shift 2","headingId":"cpo_2025_12dec_s2","topic":"English","topicName":"English","topic_id":"full_mock-cpo_2025_12dec_s2-3","topicId":"full_mock-cpo_2025_12dec_s2-3","title":"12 Dec Shift 2 — English (50 Qs)","total_questions":50,"isDefault":true,"_isStub":true,"questions":[],"prepared":[]}];

const GA_MISC_STUB = {
  id: "default_ga_misc_general",
  subject_id: "ga",
  subject_name: "General Awareness",
  subjectId: "ga",
  subjectName: "General Awareness",
  heading: "XIII. Miscellaneous",
  heading_id: "ga-miscellaneous",
  heading_title: "XIII. Miscellaneous",
  headingId: "ga-miscellaneous",
  topic: "Miscellaneous GK",
  topicName: "Miscellaneous GK",
  topic_id: "ga_misc_general",
  topicId: "ga_misc_general",
  title: "Miscellaneous GK - SSC CGL PYQ Practice Set",
  name: "Miscellaneous GK - SSC CGL PYQ Practice Set",
  description: "Official SSC CGL Tier 1 General Awareness Miscellaneous Previous Year Questions.",
  total_questions: 0,
  isDefault: true,
  _isStub: false,
  questions: [],
  prepared: [],
};

const QUANT_DI_STUBS = [
  {
    id: "default_quant_di_bar_graph",
    subject_id: "quant",
    subject_name: "Quantitative Aptitude",
    subjectId: "quant",
    subjectName: "Quantitative Aptitude",
    heading: "VII. Data Interpretation",
    heading_id: "data-interpretation",
    heading_title: "VII. Data Interpretation",
    headingId: "data-interpretation",
    topic: "Bar Graph",
    topicName: "Bar Graph",
    topic_id: "quant_di_bar_graph",
    topicId: "quant_di_bar_graph",
    title: "Bar Graph - SSC CGL PYQ Practice Set",
    name: "Bar Graph - SSC CGL PYQ Practice Set",
    description: "Official SSC CGL Tier 1 Data Interpretation Previous Year Questions on simple, multiple, and grouped bar diagrams.",
    total_questions: 0,
    isDefault: true,
    _isStub: false,
    questions: [],
    prepared: [],
  },
  {
    id: "default_quant_di_histogram",
    subject_id: "quant",
    subject_name: "Quantitative Aptitude",
    subjectId: "quant",
    subjectName: "Quantitative Aptitude",
    heading: "VII. Data Interpretation",
    heading_id: "data-interpretation",
    heading_title: "VII. Data Interpretation",
    headingId: "data-interpretation",
    topic: "Histogram",
    topicName: "Histogram",
    topic_id: "quant_di_histogram",
    topicId: "quant_di_histogram",
    title: "Histogram - SSC CGL PYQ Practice Set",
    name: "Histogram - SSC CGL PYQ Practice Set",
    description: "Official SSC CGL Tier 1 Data Interpretation Previous Year Questions on class-interval histograms and cumulative frequencies.",
    total_questions: 0,
    isDefault: true,
    _isStub: false,
    questions: [],
    prepared: [],
  },
  {
    id: "default_quant_di_pie_chart",
    subject_id: "quant",
    subject_name: "Quantitative Aptitude",
    subjectId: "quant",
    subjectName: "Quantitative Aptitude",
    heading: "VII. Data Interpretation",
    heading_id: "data-interpretation",
    heading_title: "VII. Data Interpretation",
    headingId: "data-interpretation",
    topic: "Pie Chart",
    topicName: "Pie Chart",
    topic_id: "quant_di_pie_chart",
    topicId: "quant_di_pie_chart",
    title: "Pie Chart - SSC CGL PYQ Practice Set",
    name: "Pie Chart - SSC CGL PYQ Practice Set",
    description: "Official SSC CGL Tier 1 Data Interpretation Previous Year Questions on pie charts, central angles, and percentage distributions.",
    total_questions: 0,
    isDefault: true,
    _isStub: false,
    questions: [],
    prepared: [],
  },
  {
    id: "default_quant_di_frequency_polygon",
    subject_id: "quant",
    subject_name: "Quantitative Aptitude",
    subjectId: "quant",
    subjectName: "Quantitative Aptitude",
    heading: "VII. Data Interpretation",
    heading_id: "data-interpretation",
    heading_title: "VII. Data Interpretation",
    headingId: "data-interpretation",
    topic: "Frequency Polygon & Line Graph",
    topicName: "Frequency Polygon & Line Graph",
    topic_id: "quant_di_frequency_polygon",
    topicId: "quant_di_frequency_polygon",
    title: "Frequency Polygon & Line Graph - SSC CGL PYQ Practice Set",
    name: "Frequency Polygon & Line Graph - SSC CGL PYQ Practice Set",
    description: "Official SSC CGL Tier 1 Data Interpretation Previous Year Questions on single and dual frequency polygons and line graphs.",
    total_questions: 0,
    isDefault: true,
    _isStub: false,
    questions: [],
    prepared: [],
  },
  {
    id: "default_quant_higher_set_theory_cardinality",
    subject_id: "quant",
    subject_name: "Quantitative Aptitude",
    subjectId: "quant",
    subjectName: "Quantitative Aptitude",
    heading: "VIII. Miscellaneous",
    heading_id: "quant-miscellaneous",
    heading_title: "VIII. Miscellaneous",
    headingId: "quant-miscellaneous",
    topic: "Set Theory & Cardinality",
    topicName: "Set Theory & Cardinality",
    topic_id: "quant_higher_set_theory_cardinality",
    topicId: "quant_higher_set_theory_cardinality",
    title: "Set Theory & Cardinality - SSC CGL PYQ Practice Set",
    name: "Set Theory & Cardinality - SSC CGL PYQ Practice Set",
    description: "Official SSC CGL Tier 1 Miscellaneous Mathematics Previous Year Questions on infinite sets, cardinality, Cantor set, and the Continuum Hypothesis.",
    total_questions: 0,
    isDefault: true,
    _isStub: false,
    questions: [],
    prepared: [],
  },
  {
    id: "default_quant_higher_real_analysis",
    subject_id: "quant",
    subject_name: "Quantitative Aptitude",
    subjectId: "quant",
    subjectName: "Quantitative Aptitude",
    heading: "VIII. Miscellaneous",
    heading_id: "quant-miscellaneous",
    heading_title: "VIII. Miscellaneous",
    headingId: "quant-miscellaneous",
    topic: "Real Analysis & Topology",
    topicName: "Real Analysis & Topology",
    topic_id: "quant_higher_real_analysis",
    topicId: "quant_higher_real_analysis",
    title: "Real Analysis & Topology - SSC CGL PYQ Practice Set",
    name: "Real Analysis & Topology - SSC CGL PYQ Practice Set",
    description: "Official SSC CGL Tier 1 Miscellaneous Mathematics Previous Year Questions on Archimedean property, density, topology, closure, and computable real numbers.",
    total_questions: 0,
    isDefault: true,
    _isStub: false,
    questions: [],
    prepared: [],
  },
  {
    id: "default_quant_higher_abstract_algebra",
    subject_id: "quant",
    subject_name: "Quantitative Aptitude",
    subjectId: "quant",
    subjectName: "Quantitative Aptitude",
    heading: "VIII. Miscellaneous",
    heading_id: "quant-miscellaneous",
    heading_title: "VIII. Miscellaneous",
    headingId: "quant-miscellaneous",
    topic: "Abstract Algebra & Field Theory",
    topicName: "Abstract Algebra & Field Theory",
    topic_id: "quant_higher_abstract_algebra",
    topicId: "quant_higher_abstract_algebra",
    title: "Abstract Algebra & Field Theory - SSC CGL PYQ Practice Set",
    name: "Abstract Algebra & Field Theory - SSC CGL PYQ Practice Set",
    description: "Official SSC CGL Tier 1 Miscellaneous Mathematics Previous Year Questions on field automorphisms and field extension degrees.",
    total_questions: 0,
    isDefault: true,
    _isStub: false,
    questions: [],
    prepared: [],
  },
];

const DEFAULT_TOPIC_QUIZZES = [...INITIAL_CGL_STUBS, GA_MISC_STUB, ...QUANT_DI_STUBS];

let _gk2026Module = null;
let _gk2026LoadingPromise = null;
let _maths2026Module = null;
let _maths2026LoadingPromise = null;

function normalizeCglQuestion(q) {
  if (!q || typeof q !== "object") return q;
  const year = getQuestionYear(q);
  const questionId = getDisplayQuestionId(q);
  const shiftCode = q.shiftCode || getQuestionShiftCode(q) || undefined;
  const shiftLabel = q.shiftLabel || getQuestionShiftLabel(q) || undefined;
  return {
    ...q,
    year,
    questionId: questionId || q.quesId || q.shift_id || q.id || "",
    ...(shiftCode ? { shiftCode } : {}),
    ...(shiftLabel ? { shiftLabel } : {}),
    exam: q.exam || "SSC CGL",
    examId: q.examId || "cgl",
  };
}

export async function loadGk2026Bank() {
  if (_gk2026Module) return _gk2026Module;
  if (_gk2026LoadingPromise) return _gk2026LoadingPromise;
  _gk2026LoadingPromise = import("./gk2026/gk2026_index.ts")
    .then((mod) => {
      _gk2026Module = mod;
      notifyQuestionBankHydrated("ga");
      notifyQuestionBankHydrated("full_mock");
      return mod;
    })
    .finally(() => {
      _gk2026LoadingPromise = null;
    });
  return _gk2026LoadingPromise;
}

export async function loadMaths2026Bank() {
  if (_maths2026Module) return _maths2026Module;
  if (_maths2026LoadingPromise) return _maths2026LoadingPromise;
  _maths2026LoadingPromise = import("./maths2026/maths2026_index.ts")
    .then((mod) => {
      _maths2026Module = mod;
      notifyQuestionBankHydrated("quant");
      notifyQuestionBankHydrated("full_mock");
      return mod;
    })
    .finally(() => {
      _maths2026LoadingPromise = null;
    });
  return _maths2026LoadingPromise;
}

// Dynamic export arrays populated on-demand when subject chunks load
const ALL_BIOLOGY_QUESTIONS = [];
const ALL_CHEMISTRY_QUESTIONS = [];
const ALL_CURRENT_AFFAIRS_QUESTIONS = [];
const ALL_ENGLISH_QUESTIONS = [];
const ALL_ENVIRONMENT_QUESTIONS = [];
const ALL_GEOGRAPHY_QUESTIONS = [];
const ALL_MATHS_QUESTIONS = [];
const ALL_PHYSICS_QUESTIONS = [];
const ALL_POLITY_QUESTIONS = [];
const ALL_REASONING_QUESTIONS = [];
const BIOLOGY_TOPIC_QUIZZES = [];
const CHEMISTRY_TOPIC_QUIZZES = [];
const CURRENT_AFFAIRS_TOPIC_QUIZZES = [];
const ENGLISH_TOPIC_QUIZZES = [];
const ENVIRONMENT_TOPIC_QUIZZES = [];
const GEOGRAPHY_TOPIC_QUIZZES = [];
const MATHS_TOPIC_QUIZZES = [];
const PHYSICS_TOPIC_QUIZZES = [];
const POLITY_TOPIC_QUIZZES = [];
const REASONING_TOPIC_QUIZZES = [];

const _topicQuizCache = new Map();
const _topicCountCache = new Map();
const _subjectQuestionsCache = new Map();
const _subjectBankCache = new Map();
const _subjectLoadingPromises = new Map();

function notifyQuestionBankHydrated(subjectId) {
  _topicQuizCache.clear();
  _topicCountCache.clear();
  _subjectQuestionsCache.clear();
  _cglIndexByTopicId = null;
  _cglIndexByNormTopic = null;
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new CustomEvent("ssc-question-bank-loaded", { detail: { subjectId } }));
    } catch {}
  }
}

function mergeHydratedQuizzesIntoDefaultPool(quizzes = []) {
  if (!Array.isArray(quizzes) || quizzes.length === 0) return;
  const byId = new Map();
  const byTopicId = new Map();
  for (const qz of quizzes) {
    if (!qz) continue;
    if (qz.id) byId.set(String(qz.id), qz);
    if (qz.topic_id || qz.topicId) byTopicId.set(String(qz.topic_id || qz.topicId), qz);
  }
  for (let i = 0; i < DEFAULT_TOPIC_QUIZZES.length; i++) {
    const cur = DEFAULT_TOPIC_QUIZZES[i];
    if (!cur) continue;
    const match =
      (cur.id && byId.get(String(cur.id))) ||
      ((cur.topic_id || cur.topicId) && byTopicId.get(String(cur.topic_id || cur.topicId)));
    if (match) {
      DEFAULT_TOPIC_QUIZZES[i] = match;
      if (match.id) byId.delete(String(match.id));
    }
  }
  for (const remaining of byId.values()) {
    if (!DEFAULT_TOPIC_QUIZZES.some((x) => x && x.id === remaining.id)) {
      DEFAULT_TOPIC_QUIZZES.push(remaining);
    }
  }
}

function replaceArrayInPlace(targetArr, sourceArr) {
  if (!Array.isArray(targetArr) || !Array.isArray(sourceArr)) return;
  targetArr.length = 0;
  targetArr.push(...sourceArr);
}

export async function loadMathsTopicQuizzes() {
  loadMaths2026Bank().catch(() => {});
  if (_subjectBankCache.has("maths")) return _subjectBankCache.get("maths");
  if (_subjectLoadingPromises.has("maths")) return _subjectLoadingPromises.get("maths");
  const p = import("./mathsTopicQuizzes.js")
    .then((mod) => {
      _subjectBankCache.set("maths", mod);
      replaceArrayInPlace(MATHS_TOPIC_QUIZZES, mod.MATHS_TOPIC_QUIZZES || []);
      replaceArrayInPlace(ALL_MATHS_QUESTIONS, mod.ALL_MATHS_QUESTIONS || []);
      mergeHydratedQuizzesIntoDefaultPool(mod.MATHS_TOPIC_QUIZZES || []);
      notifyQuestionBankHydrated("quant");
      return mod;
    })
    .finally(() => _subjectLoadingPromises.delete("maths"));
  _subjectLoadingPromises.set("maths", p);
  return p;
}

export async function loadReasoningTopicQuizzes() {
  if (_subjectBankCache.has("reasoning")) return _subjectBankCache.get("reasoning");
  if (_subjectLoadingPromises.has("reasoning")) return _subjectLoadingPromises.get("reasoning");
  const p = import("./reasoningTopicQuizzes.js")
    .then((mod) => {
      _subjectBankCache.set("reasoning", mod);
      replaceArrayInPlace(REASONING_TOPIC_QUIZZES, mod.REASONING_TOPIC_QUIZZES || []);
      replaceArrayInPlace(ALL_REASONING_QUESTIONS, mod.ALL_REASONING_QUESTIONS || []);
      mergeHydratedQuizzesIntoDefaultPool(mod.REASONING_TOPIC_QUIZZES || []);
      notifyQuestionBankHydrated("reasoning");
      return mod;
    })
    .finally(() => _subjectLoadingPromises.delete("reasoning"));
  _subjectLoadingPromises.set("reasoning", p);
  return p;
}

export async function loadEnglishTopicQuizzes() {
  if (_subjectBankCache.has("english")) return _subjectBankCache.get("english");
  if (_subjectLoadingPromises.has("english")) return _subjectLoadingPromises.get("english");
  const p = import("./englishTopicQuizzes.js")
    .then((mod) => {
      _subjectBankCache.set("english", mod);
      replaceArrayInPlace(ENGLISH_TOPIC_QUIZZES, mod.ENGLISH_TOPIC_QUIZZES || []);
      replaceArrayInPlace(ALL_ENGLISH_QUESTIONS, mod.ALL_ENGLISH_QUESTIONS || []);
      mergeHydratedQuizzesIntoDefaultPool(mod.ENGLISH_TOPIC_QUIZZES || []);
      notifyQuestionBankHydrated("english");
      return mod;
    })
    .finally(() => _subjectLoadingPromises.delete("english"));
  _subjectLoadingPromises.set("english", p);
  return p;
}

export async function loadGaTopicQuizzes() {
  loadGk2026Bank().catch(() => {});
  if (_subjectBankCache.has("ga")) return _subjectBankCache.get("ga");
  if (_subjectLoadingPromises.has("ga")) return _subjectLoadingPromises.get("ga");
  const p = import("./gaTopicQuizzes.js")
    .then((mod) => {
      _subjectBankCache.set("ga", mod);
      replaceArrayInPlace(POLITY_TOPIC_QUIZZES, mod.POLITY_TOPIC_QUIZZES || []);
      replaceArrayInPlace(GEOGRAPHY_TOPIC_QUIZZES, mod.GEOGRAPHY_TOPIC_QUIZZES || []);
      replaceArrayInPlace(ENVIRONMENT_TOPIC_QUIZZES, mod.ENVIRONMENT_TOPIC_QUIZZES || []);
      replaceArrayInPlace(BIOLOGY_TOPIC_QUIZZES, mod.BIOLOGY_TOPIC_QUIZZES || []);
      replaceArrayInPlace(CHEMISTRY_TOPIC_QUIZZES, mod.CHEMISTRY_TOPIC_QUIZZES || []);
      replaceArrayInPlace(PHYSICS_TOPIC_QUIZZES, mod.PHYSICS_TOPIC_QUIZZES || []);
      replaceArrayInPlace(CURRENT_AFFAIRS_TOPIC_QUIZZES, mod.CURRENT_AFFAIRS_TOPIC_QUIZZES || []);
      replaceArrayInPlace(ALL_POLITY_QUESTIONS, mod.ALL_POLITY_QUESTIONS || []);
      replaceArrayInPlace(ALL_GEOGRAPHY_QUESTIONS, mod.ALL_GEOGRAPHY_QUESTIONS || []);
      replaceArrayInPlace(ALL_ENVIRONMENT_QUESTIONS, mod.ALL_ENVIRONMENT_QUESTIONS || []);
      replaceArrayInPlace(ALL_BIOLOGY_QUESTIONS, mod.ALL_BIOLOGY_QUESTIONS || []);
      replaceArrayInPlace(ALL_CHEMISTRY_QUESTIONS, mod.ALL_CHEMISTRY_QUESTIONS || []);
      replaceArrayInPlace(ALL_PHYSICS_QUESTIONS, mod.ALL_PHYSICS_QUESTIONS || []);
      replaceArrayInPlace(ALL_CURRENT_AFFAIRS_QUESTIONS, mod.ALL_CURRENT_AFFAIRS_QUESTIONS || []);

      const staticEconHistoryMap = {
        default_ga_static_sports: mod.SPORTS_QUESTIONS,
        default_ga_static_dances: mod.DANCES_QUESTIONS,
        default_ga_static_music_gharanas: mod.MUSIC_GHARANAS_QUESTIONS,
        default_ga_static_temples_monuments: mod.TEMPLES_QUESTIONS,
        default_ga_static_festivals_fairs: mod.FESTIVALS_QUESTIONS,
        default_ga_static_books_authors: mod.BOOKS_QUESTIONS,
        default_ga_static_organizations: mod.ORGS_QUESTIONS,
        default_ga_static_awards_honours: mod.AWARDS_HONOURS_QUESTIONS,
        default_ga_econ_basics: mod.BASICS_OF_ECONOMY_QUESTIONS,
        default_ga_econ_demand_supply: mod.DEMAND_AND_SUPPLY_QUESTIONS,
        default_ga_econ_national_income: mod.NATIONAL_INCOME_QUESTIONS,
        default_ga_econ_budget_taxation: mod.BUDGET_AND_TAXATION_QUESTIONS,
        default_ga_econ_monetary_policy: mod.MONETARY_POLICY_QUESTIONS,
        default_ga_econ_money_banking: mod.MONEY_AND_BANKING_QUESTIONS,
        default_ga_econ_bop_trade: mod.BOP_POVERTY_TRADE_QUESTIONS,
        default_ga_econ_five_year_plans: mod.FIVE_YEAR_PLANS_QUESTIONS,
        default_ga_ancient_history_prehistoric_ivc: mod.PREHISTORIC_IVC_QUESTIONS,
        default_ga_ancient_history_vedic_culture: mod.VEDIC_CULTURE_QUESTIONS,
        default_ga_ancient_history_mahajanapadas_mauryan: mod.MAHAJANAPADAS_MAURYAN_QUESTIONS,
        default_ga_ancient_history_gupta_empire: mod.GUPTA_EMPIRE_QUESTIONS,
        default_ga_ancient_history_sangam_age: mod.ANCIENT_SOUTH_INDIA_SANGAM_QUESTIONS,
        default_ga_ancient_history_buddhism_jainism: mod.BUDDHISM_JAINISM_QUESTIONS,
        default_ga_medieval_early_kingdoms: mod.EARLY_MEDIEVAL_QUESTIONS,
        default_ga_medieval_delhi_sultanate: mod.DELHI_SULTANATE_QUESTIONS,
        default_ga_medieval_mughal_sur: mod.MUGHAL_EMPIRE_QUESTIONS,
        default_ga_medieval_vijayanagara_bahmani: mod.VIJAYANAGARA_BAHMANI_QUESTIONS,
        default_ga_medieval_maratha_empire: mod.MARATHA_EMPIRE_QUESTIONS,
        default_ga_medieval_bhakti_sufi: mod.BHAKTI_SUFI_QUESTIONS,
        default_ga_modern_expansion: mod.EUROPEAN_EXPANSION_QUESTIONS,
        default_ga_modern_administration: mod.BRITISH_ADMINISTRATION_QUESTIONS,
        default_ga_modern_revolt_1857: mod.REVOLT_1857_QUESTIONS,
        default_ga_modern_social_reforms: mod.SOCIAL_REFORMS_QUESTIONS,
        default_ga_modern_freedom_struggle: mod.FREEDOM_STRUGGLE_QUESTIONS,
        default_ga_modern_tribal_peasant: mod.TRIBAL_PEASANT_QUESTIONS,
        default_ga_modern_post_independence: mod.POST_INDEPENDENCE_QUESTIONS,
      };

      for (let i = 0; i < DEFAULT_TOPIC_QUIZZES.length; i++) {
        const qz = DEFAULT_TOPIC_QUIZZES[i];
        if (qz && staticEconHistoryMap[qz.id] && Array.isArray(staticEconHistoryMap[qz.id])) {
          DEFAULT_TOPIC_QUIZZES[i] = {
            ...qz,
            _isStub: false,
            questions: staticEconHistoryMap[qz.id],
            prepared: staticEconHistoryMap[qz.id],
          };
        }
      }

      const combinedGaQuizzes = [
        ...(mod.POLITY_TOPIC_QUIZZES || []),
        ...(mod.GEOGRAPHY_TOPIC_QUIZZES || []),
        ...(mod.ENVIRONMENT_TOPIC_QUIZZES || []),
        ...(mod.BIOLOGY_TOPIC_QUIZZES || []),
        ...(mod.CHEMISTRY_TOPIC_QUIZZES || []),
        ...(mod.PHYSICS_TOPIC_QUIZZES || []),
        ...(mod.CURRENT_AFFAIRS_TOPIC_QUIZZES || []),
        ...(mod.GA_ALL_TOPIC_QUIZZES || []),
      ];
      mergeHydratedQuizzesIntoDefaultPool(combinedGaQuizzes);
      notifyQuestionBankHydrated("ga");
      return mod;
    })
    .finally(() => _subjectLoadingPromises.delete("ga"));
  _subjectLoadingPromises.set("ga", p);
  return p;
}

export function ensureSubjectBankLoaded(subjectId) {
  const s = String(subjectId || "").toLowerCase();
  if (s === "quant" || s === "maths" || s === "math" || s === "quantitative-aptitude") {
    loadMathsTopicQuizzes().catch(() => {});
    loadMaths2026Bank().catch(() => {});
  } else if (s === "reasoning") {
    loadReasoningTopicQuizzes().catch(() => {});
  } else if (s === "english") {
    loadEnglishTopicQuizzes().catch(() => {});
  } else if (s === "full_mock") {
    loadGk2026Bank().catch(() => {});
    loadMaths2026Bank().catch(() => {});
  } else if (s === "ga" || s === "general-awareness" || ["polity", "history", "geography", "environment", "biology", "chemistry", "physics", "current-affairs", "static-gk", "economy"].includes(s)) {
    loadGaTopicQuizzes().catch(() => {});
    loadGk2026Bank().catch(() => {});
  } else if (!s || s === "all") {
    loadMathsTopicQuizzes().catch(() => {});
    loadMaths2026Bank().catch(() => {});
    loadReasoningTopicQuizzes().catch(() => {});
    loadEnglishTopicQuizzes().catch(() => {});
    loadGaTopicQuizzes().catch(() => {});
    loadGk2026Bank().catch(() => {});
  }
}

function normalizeForComparison(str) {
  return String(str || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]/g, "").replace(/s$/, "");
}

let _cglIndexByTopicId = null;
let _cglIndexByNormTopic = null;

function ensureCglLookupIndex() {
  if (_cglIndexByTopicId && _cglIndexByNormTopic) return;
  _cglIndexByTopicId = new Map();
  _cglIndexByNormTopic = new Map();
  for (let i = 0; i < DEFAULT_TOPIC_QUIZZES.length; i++) {
    const q = DEFAULT_TOPIC_QUIZZES[i];
    if (!q) continue;
    const tid = normalizeForComparison(q.topic_id || q.topicId || q.id || "");
    if (tid && !_cglIndexByTopicId.has(tid)) {
      _cglIndexByTopicId.set(tid, q);
    }
    const rawSub = String(q.subject_id || q.subjectId || "").toLowerCase();
    const normSub = ["quant", "maths", "math", "quantitative-aptitude", "quantitative_aptitude"].includes(rawSub)
      ? "quant"
      : ["ga", "general-awareness", "polity", "history", "geography", "environment", "biology", "chemistry", "physics", "current-affairs", "static-gk", "economy"].includes(rawSub)
        ? "ga"
        : rawSub;
    const tName = normalizeForComparison(q.topic || q.topicName || "");
    if (tName) {
      const subKey = `${normSub}:::${tName}`;
      if (!_cglIndexByNormTopic.has(subKey)) {
        _cglIndexByNormTopic.set(subKey, q);
      }
      if (!_cglIndexByNormTopic.has(`any:::${tName}`)) {
        _cglIndexByNormTopic.set(`any:::${tName}`, q);
      }
    }
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("ssc-question-overrides-updated", () => {
    _topicQuizCache.clear();
    _topicCountCache.clear();
    _subjectQuestionsCache.clear();
  });
  window.addEventListener("ssc-storage", (e) => {
    const k = e?.detail?.key;
    const keys = e?.detail?.keys;
    if (k === "custom_question_overrides" || k === "ssc_question_overrides" || (Array.isArray(keys) && (keys.includes("custom_question_overrides") || keys.includes("ssc_question_overrides")))) {
      _topicQuizCache.clear();
      _topicCountCache.clear();
      _subjectQuestionsCache.clear();
    }
  });
}

function buildCombined2026ShiftSlotData(shiftCodeOrLabel) {
  const meta = parse2026ShiftMeta(shiftCodeOrLabel);
  if (!meta) return null;
  const canonicalMeta = CGL_2026_SHIFT_MAP[meta.shiftCode] || meta;
  const reasoning = [];
  const gk = _gk2026Module?.getGk2026QuestionsByShift?.(canonicalMeta.shiftCode) || [];
  const maths = _maths2026Module?.getMaths2026QuestionsByShift?.(canonicalMeta.shiftCode) || [];
  const english = [];
  const all = [...reasoning, ...gk, ...maths, ...english];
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

export function get2026ShiftSlotSummary(shiftCodeOrLabel) {
  if (!_gk2026Module) {
    loadGk2026Bank().catch(() => {});
  }
  if (!_maths2026Module) {
    loadMaths2026Bank().catch(() => {});
  }
  const meta = parse2026ShiftMeta(shiftCodeOrLabel);
  if (!meta) {
    return {
      shiftCode: "",
      shiftLabel: String(shiftCodeOrLabel || ""),
      displayTitle: String(shiftCodeOrLabel || ""),
      counts: { reasoning: 0, gk: 0, maths: 0, english: 0, total: 0 },
      slots: SHIFT_SUBJECT_SLOTS,
    };
  }
  const canonicalMeta = CGL_2026_SHIFT_MAP[meta.shiftCode] || meta;
  const slotData = buildCombined2026ShiftSlotData(canonicalMeta.shiftCode);
  return {
    shiftCode: canonicalMeta.shiftCode,
    shiftLabel: canonicalMeta.shiftLabel,
    displayTitle: canonicalMeta.displayTitle,
    counts: slotData?.counts || { reasoning: 0, gk: 0, maths: 0, english: 0, total: 0 },
    slots: SHIFT_SUBJECT_SLOTS,
  };
}

export function get2026ShiftQuiz({ shiftCodeOrLabel, slot = "all" } = {}) {
  if (!_gk2026Module) {
    loadGk2026Bank().catch(() => {});
  }
  if (!_maths2026Module) {
    loadMaths2026Bank().catch(() => {});
  }
  const meta = parse2026ShiftMeta(shiftCodeOrLabel);
  if (!meta) return null;
  const canonicalMeta = CGL_2026_SHIFT_MAP[meta.shiftCode] || meta;
  const slotData = buildCombined2026ShiftSlotData(canonicalMeta.shiftCode);
  const slotKey = String(slot || "all").toLowerCase();
  const slotConfig = SHIFT_SUBJECT_SLOTS.find((s) => s.key === slotKey);
  const rawQuestions = slotData
    ? slotKey === "all"
      ? slotData.all
      : slotData[slotKey] || []
    : [];
  const mergedQuestions = sortQuestionsByYearDesc(
    deepMergeOverrides(rawQuestions).map((q) => normalizeCglQuestion(q))
  );
  const slotSuffix = slotConfig ? ` • ${slotConfig.label}` : " • Full Shift";

  return {
    id: `cgl_2026_shift_${canonicalMeta.shiftCode}_${slotKey}`,
    subject_id: "full_mock",
    subjectId: "full_mock",
    subject_name: "PYQ Shifts",
    heading: "2026 SSC CGL Tier 1 PYQ Shifts",
    heading_id: "2026_pyq",
    headingId: "2026_pyq",
    topic: canonicalMeta.displayTitle,
    topicName: canonicalMeta.displayTitle,
    topic_id: `2026_pyq_${canonicalMeta.shiftCode}_${slotKey}`,
    topicId: `2026_pyq_${canonicalMeta.shiftCode}_${slotKey}`,
    title: `${canonicalMeta.displayTitle}${slotSuffix}`,
    name: `${canonicalMeta.displayTitle}${slotSuffix}`,
    description: `SSC CGL Tier 1 2026 (${canonicalMeta.shiftLabel}) — dynamically pulled from the single-source 2026 PYQ dataset.`,
    exam: "SSC CGL",
    examId: "cgl",
    year: 2026,
    shiftCode: canonicalMeta.shiftCode,
    shiftLabel: canonicalMeta.shiftLabel,
    shiftSlot: slotKey,
    total_questions: mergedQuestions.length,
    isDefault: true,
    _isStub: !_gk2026Module || !_maths2026Module,
    questions: mergedQuestions,
    prepared: mergedQuestions,
    slotCounts: slotData?.counts || { reasoning: 0, gk: 0, maths: 0, english: 0, total: 0 },
  };
}

export async function get2026ShiftQuizAsync({ shiftCodeOrLabel, slot = "all" } = {}) {
  await Promise.all([loadGk2026Bank(), loadMaths2026Bank()]);
  return get2026ShiftQuiz({ shiftCodeOrLabel, slot });
}

function getDefaultQuizForTopic({ subjectId, topicTitle, headingId, topicId, shiftCode, shiftSlot, _countOnly = false }) {
  if (!topicTitle && !topicId && !shiftCode) return null;

  // Dynamic single-source 2026 Shift Full Mock resolver
  if (
    subjectId === "full_mock" &&
    (headingId === "2026_pyq" || shiftCode || parse2026ShiftMeta(topicTitle))
  ) {
    return get2026ShiftQuiz({
      shiftCodeOrLabel: shiftCode || topicTitle,
      slot: shiftSlot || "all",
    });
  }

  if (!_countOnly) {
    ensureSubjectBankLoaded(subjectId);
  }
  const cacheKey = `${subjectId || ""}__${topicTitle || ""}__${headingId || ""}__${topicId || ""}`;
  if (_topicQuizCache.has(cacheKey)) {
    return _topicQuizCache.get(cacheKey);
  }
  const normTitle = normalizeForComparison(topicTitle);
  const normTopicId = normalizeForComparison(topicId);
  const rawTitle = String(topicTitle || "").toLowerCase();

  ensureCglLookupIndex();
  const reqSubRaw = String(subjectId || "").toLowerCase();
  const normReqSub = ["quant", "maths", "math", "quantitative-aptitude", "quantitative_aptitude"].includes(reqSubRaw)
    ? "quant"
    : ["ga", "general-awareness", "polity", "history", "geography", "environment", "biology", "chemistry", "physics", "current-affairs", "static-gk", "economy"].includes(reqSubRaw)
      ? "ga"
      : reqSubRaw;

  const isSubjectMatch = (q) => {
    if (!subjectId) return true;
    const qSub = (q.subject_id || q.subjectId || "").toLowerCase();
    const reqSub = String(subjectId).toLowerCase();
    if (!qSub) return true;
    if (qSub === reqSub) return true;
    const gaGroup = ["ga", "general-awareness", "polity", "history", "geography", "environment", "biology", "chemistry", "physics", "current-affairs", "static-gk", "economy"];
    if (gaGroup.includes(reqSub) && gaGroup.includes(qSub)) return true;
    const mathGroup = ["quant", "maths", "math", "quantitative-aptitude", "quantitative_aptitude"];
    if (mathGroup.includes(reqSub) && mathGroup.includes(qSub)) return true;
    return false;
  };

  let found = null;
  if (normTopicId && _cglIndexByTopicId.has(normTopicId)) {
    const candidate = _cglIndexByTopicId.get(normTopicId);
    if (isSubjectMatch(candidate)) found = candidate;
  }
  if (!found && normTitle) {
    const candidate = _cglIndexByNormTopic.get(`${normReqSub || "any"}:::${normTitle}`) || (!normReqSub ? _cglIndexByNormTopic.get(`any:::${normTitle}`) : null);
    if (candidate && isSubjectMatch(candidate) && (!headingId || !candidate.heading_id || candidate.heading_id === headingId)) {
      found = candidate;
    }
  }

  if (!found) {
    found = DEFAULT_TOPIC_QUIZZES.find((q) => {
      if (!isSubjectMatch(q)) return false;
      const qNormTopic = normalizeForComparison(q.topic || q.topicName || "");
      const qNormId = normalizeForComparison(q.topic_id || q.topicId || "");
      const qHeadingId = q.heading_id || q.headingId || "";
      if (headingId && qHeadingId && headingId !== qHeadingId) return false;
      if (normTopicId && qNormId && normTopicId === qNormId) return true;
      if (normTitle && qNormTopic && normTitle === qNormTopic) return true;
      if ((normTitle.includes("arithmeticword") || normTitle.includes("commercialmath") || normTitle === "arithmeticreasoning") && (qNormTopic.includes("arithmeticword") || qNormTopic.includes("commercialmath") || qNormTopic === "arithmeticreasoning" || qNormId === "reasoningarithmeticwordproblems")) {
      return true;
    }
    if ((normTitle.includes("problemsolving") || normTitle.includes("decisionmaking")) && (qNormTopic.includes("problemsolving") || qNormTopic.includes("decisionmaking") || qNormId === "reasoningproblemsolving")) {
      return true;
    }
    if ((normTitle === "mathematicaloperations" || normTitle.includes("operatorinterchange") || normTitle.includes("operatorsubstitution") || normTitle.includes("mathematicaloperator") || normTitle.includes("symbolicoperator")) && (qNormTopic === "mathematicaloperations" || qNormId === "reasoningmathematicaloperations")) {
      return true;
    }
      return false;
    });
  }
  if (!found) {
    found = DEFAULT_TOPIC_QUIZZES.find((q) => {
      if (!isSubjectMatch(q)) return false;
      const qHeadingId = q.heading_id || q.headingId || "";
      if (headingId && qHeadingId && headingId !== qHeadingId) return false;
      const qNormTopic = normalizeForComparison(q.topic || q.topicName || "");
      const qNormId = normalizeForComparison(q.topic_id || q.topicId || "");
      if (normTopicId && qNormId && normTopicId === qNormId) return true;
      if (normTitle && qNormTopic && normTitle === qNormTopic) return true;
      return false;
    });
  }
  if (!found) {
    found = DEFAULT_TOPIC_QUIZZES.find((q) => {
      if (!isSubjectMatch(q)) return false;
      const qHeadingId = q.heading_id || q.headingId || "";
      if (headingId && qHeadingId && headingId !== qHeadingId) return false;
      const qRawTopic = String(q.topic || q.topicName || "").toLowerCase();
      if ((subjectId === "reasoning" || q.subject_id === "reasoning" || q.subjectId === "reasoning") && (rawTitle.includes("coding") && !qRawTopic.includes("coding") || !rawTitle.includes("coding") && qRawTopic.includes("coding") || rawTitle.includes("word coding") && !qRawTopic.includes("word coding") || !rawTitle.includes("word coding") && qRawTopic.includes("word coding") && (rawTitle.includes("alphabet") || rawTitle.includes("number & symbol") || rawTitle.includes("mixed coding")) || rawTitle.includes("mixed coding") && !qRawTopic.includes("mixed coding") || !rawTitle.includes("mixed coding") && qRawTopic.includes("mixed coding") && (rawTitle.includes("word coding") || rawTitle.includes("alphabet") || rawTitle.includes("number & symbol")) || (rawTitle.includes("alphabet") || rawTitle.includes("number & symbol") || rawTitle.includes("number / symbol")) && rawTitle.includes("coding") && !(qRawTopic.includes("alphabet") || qRawTopic.includes("number & symbol") || qRawTopic.includes("number / symbol")) || !(rawTitle.includes("alphabet") || rawTitle.includes("number & symbol") || rawTitle.includes("number / symbol")) && rawTitle.includes("coding") && (qRawTopic.includes("alphabet") || qRawTopic.includes("number & symbol") || qRawTopic.includes("number / symbol")) && (rawTitle.includes("word coding") || rawTitle.includes("mixed coding")) || rawTitle.includes("series") && !qRawTopic.includes("series") || !rawTitle.includes("series") && qRawTopic.includes("series") || rawTitle.includes("analogy") && !qRawTopic.includes("analogy") || !rawTitle.includes("analogy") && qRawTopic.includes("analogy") || rawTitle.includes("semantic") && !qRawTopic.includes("semantic") && (rawTitle.includes("analogy") || qRawTopic.includes("analogy")) || !rawTitle.includes("semantic") && qRawTopic.includes("semantic") && (rawTitle.includes("analogy") || qRawTopic.includes("analogy")) || (rawTitle.includes("symbolic") || rawTitle.includes("number analogy")) && !(qRawTopic.includes("symbolic") || qRawTopic.includes("number analogy")) && (rawTitle.includes("analogy") || qRawTopic.includes("analogy")) || !(rawTitle.includes("symbolic") || rawTitle.includes("number analogy")) && (qRawTopic.includes("symbolic") || qRawTopic.includes("number analogy")) && (rawTitle.includes("analogy") || qRawTopic.includes("analogy")) || (rawTitle.includes("alphabet") || rawTitle.includes("word analogy")) && !(qRawTopic.includes("alphabet") || qRawTopic.includes("word analogy")) && (rawTitle.includes("analogy") || qRawTopic.includes("analogy")) || !(rawTitle.includes("alphabet") || rawTitle.includes("word analogy")) && (qRawTopic.includes("alphabet") || qRawTopic.includes("word analogy")) && (rawTitle.includes("analogy") || qRawTopic.includes("analogy")) || rawTitle.includes("classification") && !qRawTopic.includes("classification") || !rawTitle.includes("classification") && qRawTopic.includes("classification") || rawTitle.includes("address") && !qRawTopic.includes("address") || !rawTitle.includes("address") && qRawTopic.includes("address") || rawTitle.includes("word formation") && !qRawTopic.includes("word formation") || !rawTitle.includes("word formation") && qRawTopic.includes("word formation") || rawTitle.includes("scheduling") && !qRawTopic.includes("scheduling") || !rawTitle.includes("scheduling") && qRawTopic.includes("scheduling") || rawTitle.includes("indexing") && !qRawTopic.includes("indexing") || !rawTitle.includes("indexing") && qRawTopic.includes("indexing"))) {
        return false;
      }
      const qNormTopic = normalizeForComparison(q.topic || q.topicName || "");
      const qNormId = normalizeForComparison(q.topic_id || q.topicId || "");
      if (normTopicId && qNormId && (normTopicId.includes(qNormId) || qNormId.includes(normTopicId))) {
        return true;
      }
      if (normTitle && qNormTopic && (normTitle.includes(qNormTopic) || qNormTopic.includes(normTitle))) {
        if (normTitle.includes("rational") && qNormTopic.includes("ratio") && !qNormTopic.includes("rational")) {
          return false;
        }
        if (qNormTopic.includes("rational") && normTitle.includes("ratio") && !normTitle.includes("rational")) {
          return false;
        }
        return true;
      }
      return false;
    });
  }
  if (!found) {
    const isRatio = /\bratios?\b/i.test(rawTitle);
    const isRational = /\brationals?\b/i.test(rawTitle);
    const isTrig = rawTitle.includes("trig");
    const isHeight = rawTitle.includes("height");
    found = DEFAULT_TOPIC_QUIZZES.find((q) => {
      if (!isSubjectMatch(q)) return false;
      const qRawTopic = String(q.topic || q.topicName || "").toLowerCase();
      const qRawHeading = String(q.heading || q.heading_title || "").toLowerCase();
      const qIsRatio = /\bratios?\b/i.test(qRawTopic);
      const qIsRational = /\brationals?\b/i.test(qRawTopic);
      const qIsTrig = qRawTopic.includes("trig");
      if ((rawTitle.includes("whole") || isRational || rawTitle.includes("computation") && !rawTitle.includes("interest")) && (qRawTopic.includes("whole") || qIsRational)) {
        return true;
      }
      if (rawTitle.includes("decimal") && qRawTopic.includes("decimal")) {
        return true;
      }
      if (rawTitle.includes("fraction") && !rawTitle.includes("simplif") && qRawTopic.includes("fraction") && !qRawTopic.includes("simplif")) {
        return true;
      }
      if (rawTitle.includes("simplif") && !rawTitle.includes("fraction") && qRawTopic.includes("simplif") && !qRawTopic.includes("fraction")) {
        return true;
      }
      if ((rawTitle.includes("hcf") || rawTitle.includes("lcm") || rawTitle.includes("proportionality") || rawTitle.includes("series") && (rawTitle.includes("proportion") || rawTitle.includes("number"))) && (qRawTopic.includes("hcf") || qRawTopic.includes("lcm") || qRawTopic.includes("proportionality"))) {
        return true;
      }
      if ((rawTitle.includes("pipe") || rawTitle.includes("cistern") || rawTitle.includes("race")) && (qRawTopic.includes("pipe") || qRawTopic.includes("cistern") || qRawTopic.includes("race"))) {
        return true;
      }
      if (!isHeight && (rawTitle.includes("speed") || rawTitle.includes("distance") && !isHeight) && (qRawTopic.includes("speed") || qRawTopic.includes("distance") && !qRawTopic.includes("height"))) {
        return true;
      }
      if (rawTitle.includes("time") && rawTitle.includes("work") && qRawTopic.includes("time") && qRawTopic.includes("work")) {
        return true;
      }
      if ((rawTitle.includes("mixture") || rawTitle.includes("alligation")) && (qRawTopic.includes("mixture") || qRawTopic.includes("alligation"))) {
        return true;
      }
      if (rawTitle.includes("partnership") && qRawTopic.includes("partnership")) {
        return true;
      }
      if (rawTitle.includes("discount") && qRawTopic.includes("discount")) {
        return true;
      }
      if (rawTitle.includes("profit") && qRawTopic.includes("profit")) {
        return true;
      }
      if (rawTitle.includes("compound") && rawTitle.includes("interest") && qRawTopic.includes("compound") && qRawTopic.includes("interest")) {
        return true;
      }
      if (rawTitle.includes("simple") && rawTitle.includes("interest") && qRawTopic.includes("simple") && qRawTopic.includes("interest")) {
        return true;
      }
      if (rawTitle.includes("proportion") && isRatio && !isRational && qRawTopic.includes("proportion") && qIsRatio && !qIsRational) {
        return true;
      }
      if (isRatio && !isRational && !isTrig && qIsRatio && !qIsRational && !qIsTrig) {
        return true;
      }
      if (rawTitle.includes("percent") && qRawTopic.includes("percent")) {
        return true;
      }
      if (rawTitle.includes("average") && qRawTopic.includes("average")) {
        return true;
      }
      if (rawTitle.includes("degree") && rawTitle.includes("radian") && qRawTopic.includes("degree") && qRawTopic.includes("radian")) {
        return true;
      }
      if (isTrig && (isRatio || rawTitle.includes("trig")) && qIsTrig && (qIsRatio || qRawTopic.includes("trig"))) {
        return true;
      }
      if (rawTitle.includes("complementary") && qRawTopic.includes("complementary")) {
        return true;
      }
      if (rawTitle.includes("surd") && qRawTopic.includes("surd")) {
        return true;
      }
      if ((rawTitle.includes("linear") || rawTitle.includes("graph")) && (qRawTopic.includes("linear") || qRawTopic.includes("graph"))) {
        return true;
      }
      if (rawTitle.includes("coordinate") && qRawTopic.includes("coordinate")) {
        return true;
      }
      if (rawTitle.includes("identit") && qRawTopic.includes("identit")) {
        if (rawTitle.includes("algebra") || qRawTopic.includes("algebra")) {
          return qRawTopic.includes("algebra");
        }
        return true;
      }
      if (rawTitle.includes("algebra") && !rawTitle.includes("surd") && !rawTitle.includes("linear") && !rawTitle.includes("graph") && !rawTitle.includes("coordinate") && qRawTopic.includes("algebra") && !qRawTopic.includes("surd") && !qRawTopic.includes("linear") && !qRawTopic.includes("graph") && !qRawTopic.includes("coordinate")) {
        return true;
      }
      if ((rawTitle.includes("height") || rawTitle.includes("distance") && isHeight) && (qRawTopic.includes("height") || qRawTopic.includes("distance"))) {
        return true;
      }
      if (rawTitle.includes("square") && rawTitle.includes("cube") && qRawTopic.includes("square") && qRawTopic.includes("cube")) {
        return true;
      }
      if (rawTitle.includes("square") && !rawTitle.includes("cube") && qRawTopic.includes("square") && !qRawTopic.includes("cube")) {
        return true;
      }
      if (rawTitle.includes("rectang") && qRawTopic.includes("rectang")) {
        return true;
      }
      if (rawTitle.includes("circle") && !rawTitle.includes("chord") && !rawTitle.includes("tangent") && qRawTopic.includes("circle") && !qRawTopic.includes("chord") && !qRawTopic.includes("tangent")) {
        return true;
      }
      if ((rawTitle.includes("chord") || rawTitle.includes("circle") && rawTitle.includes("chord")) && qRawTopic.includes("chord")) {
        return true;
      }
      if (rawTitle.includes("prism") && qRawTopic.includes("prism")) {
        return true;
      }
      if (rawTitle.includes("cone") && qRawTopic.includes("cone")) {
        return true;
      }
      if (rawTitle.includes("cylinder") && qRawTopic.includes("cylinder")) {
        return true;
      }
      if (rawTitle.includes("sphere") && !rawTitle.includes("hemi") && qRawTopic.includes("sphere") && !qRawTopic.includes("hemi")) {
        return true;
      }
      if (rawTitle.includes("hemi") && qRawTopic.includes("hemi")) {
        return true;
      }
      if (rawTitle.includes("cuboid") && qRawTopic.includes("cuboid")) {
        return true;
      }
      if (rawTitle.includes("cube") && !rawTitle.includes("cuboid") && !rawTitle.includes("square") && qRawTopic.includes("cube") && !qRawTopic.includes("cuboid") && !qRawTopic.includes("square")) {
        return true;
      }
      if ((rawTitle.includes("pyramid") || rawTitle.includes("tetrahedron")) && (qRawTopic.includes("pyramid") || qRawTopic.includes("tetrahedron"))) {
        return true;
      }
      if (rawTitle.includes("trapezium") && qRawTopic.includes("trapezium")) {
        return true;
      }
      if ((rawTitle.includes("congruen") || rawTitle.includes("similar")) && (qRawTopic.includes("congruen") || qRawTopic.includes("similar"))) {
        return true;
      }
      if (rawTitle.includes("tangent") && qRawTopic.includes("tangent")) {
        return true;
      }
      if (rawTitle.includes("triangle") && !rawTitle.includes("congruen") && !rawTitle.includes("similar") && qRawTopic.includes("triangle") && !qRawTopic.includes("congruen") && !qRawTopic.includes("similar")) {
        return true;
      }
      if (rawTitle.includes("quadrilateral") && qRawTopic.includes("quadrilateral")) {
        return true;
      }
      if ((rawTitle.includes("polygon") || rawTitle.includes("regular polygon")) && (qRawTopic.includes("polygon") || qRawTopic.includes("regular polygon"))) {
        return true;
      }
      if ((rawTitle.includes("indus") || rawTitle.includes("harapp") || rawTitle.includes("prehistoric") || rawTitle.includes("prehistory")) && (qRawTopic.includes("indus") || qRawTopic.includes("harapp") || qRawTopic.includes("prehistoric") || qRawTopic.includes("prehistory"))) {
        return true;
      }
      if ((rawTitle.includes("vedic") || rawTitle.includes("veda")) && (qRawTopic.includes("vedic") || qRawTopic.includes("veda"))) {
        return true;
      }
      if ((rawTitle.includes("maurya") || rawTitle.includes("mahajanapada") || rawTitle.includes("post-maurya") || rawTitle.includes("ashoka")) && (qRawTopic.includes("maurya") || qRawTopic.includes("mahajanapada") || qRawTopic.includes("post-maurya") || qRawTopic.includes("ashoka"))) {
        return true;
      }
      if (rawTitle.includes("gupta") && qRawTopic.includes("gupta")) {
        return true;
      }
      if ((rawTitle.includes("sangam") || rawTitle.includes("south") && rawTitle.includes("india")) && (qRawTopic.includes("sangam") || qRawTopic.includes("south") && qRawTopic.includes("india"))) {
        return true;
      }
      if ((rawTitle.includes("buddh") || rawTitle.includes("jain")) && (qRawTopic.includes("buddh") || qRawTopic.includes("jain"))) {
        return true;
      }
      if (rawTitle.includes("ancient") && rawTitle.includes("history") && qRawTopic.includes("ancient")) {
        return true;
      }
      if ((rawTitle.includes("early medieval") || rawTitle.includes("medieval") && rawTitle.includes("kingdom")) && (qRawTopic.includes("early medieval") || qRawTopic.includes("medieval") && qRawTopic.includes("kingdom"))) {
        return true;
      }
      if (rawTitle.includes("sultanate") && qRawTopic.includes("sultanate")) {
        return true;
      }
      if ((rawTitle.includes("mughal") || rawTitle.includes("sur dynasty")) && (qRawTopic.includes("mughal") || qRawTopic.includes("sur dynasty"))) {
        return true;
      }
      if ((rawTitle.includes("vijayanagar") || rawTitle.includes("bahmani")) && (qRawTopic.includes("vijayanagar") || qRawTopic.includes("bahmani"))) {
        return true;
      }
      if (rawTitle.includes("maratha") && qRawTopic.includes("maratha")) {
        return true;
      }
      if ((rawTitle.includes("bhakti") || rawTitle.includes("sufi")) && (qRawTopic.includes("bhakti") || qRawTopic.includes("sufi"))) {
        return true;
      }
      if (rawTitle.includes("medieval") && rawTitle.includes("history") && qRawTopic.includes("medieval")) {
        return true;
      }
      if ((rawTitle.includes("european") || rawTitle.includes("british expansion") || rawTitle.includes("advent of european")) && (qRawTopic.includes("european") || qRawTopic.includes("british expansion"))) {
        return true;
      }
      if ((rawTitle.includes("administration") || rawTitle.includes("economic policy")) && (qRawTopic.includes("administration") || qRawTopic.includes("economic policy"))) {
        return true;
      }
      if ((rawTitle.includes("1857") || rawTitle.includes("revolt")) && (qRawTopic.includes("1857") || qRawTopic.includes("revolt"))) {
        return true;
      }
      if (rawTitle.includes("social") && rawTitle.includes("reform") && (qRawTopic.includes("social") && qRawTopic.includes("reform"))) {
        return true;
      }
      if (rawTitle.includes("freedom struggle") && qRawTopic.includes("freedom struggle")) {
        return true;
      }
      if ((rawTitle.includes("tribal") || rawTitle.includes("peasant")) && (qRawTopic.includes("tribal") || qRawTopic.includes("peasant"))) {
        return true;
      }
      if ((rawTitle.includes("post-independence") || rawTitle.includes("post independence")) && (qRawTopic.includes("post-independence") || qRawTopic.includes("post independence"))) {
        return true;
      }
      if (rawTitle.includes("miscellaneous") && (rawTitle.includes("modern") || qRawHeading.includes("modern")) && qRawTopic.includes("miscellaneous")) {
        return true;
      }
      if (rawTitle.includes("modern") && rawTitle.includes("history") && qRawTopic.includes("modern")) {
        return true;
      }
      if (rawTitle.includes("basics of economy") && qRawTopic.includes("basics of economy")) {
        return true;
      }
      if (rawTitle.includes("demand") && rawTitle.includes("supply") && (qRawTopic.includes("demand") && qRawTopic.includes("supply"))) {
        return true;
      }
      if (rawTitle.includes("national income") && qRawTopic.includes("national income")) {
        return true;
      }
      if ((rawTitle.includes("budget") || rawTitle.includes("taxation")) && (qRawTopic.includes("budget") || qRawTopic.includes("taxation"))) {
        return true;
      }
      if (rawTitle.includes("monetary policy") && qRawTopic.includes("monetary policy")) {
        return true;
      }
      if (rawTitle.includes("money") && rawTitle.includes("banking") && (qRawTopic.includes("money") && qRawTopic.includes("banking"))) {
        return true;
      }
      if ((rawTitle.includes("balance of payments") || rawTitle.includes("poverty") || rawTitle.includes("international trade") || rawTitle.includes("bop")) && (qRawTopic.includes("balance of payments") || qRawTopic.includes("poverty") || qRawTopic.includes("international trade"))) {
        return true;
      }
      if ((rawTitle.includes("five-year plans") || rawTitle.includes("five year plans") || rawTitle.includes("industrial policy")) && (qRawTopic.includes("five-year plans") || qRawTopic.includes("five year plans") || qRawTopic.includes("industrial policy"))) {
        return true;
      }
      if (rawTitle.includes("economy") && qRawTopic.includes("economy")) {
        return true;
      }
      if ((rawTitle.includes("sports facts") || rawTitle.includes("sport") && (q.heading_id === "static-gk" || headingId === "static-gk" || rawTitle.includes("fact"))) && (qRawTopic.includes("sports facts") || q.heading_id === "static-gk" && qRawTopic.includes("sport"))) {
        return true;
      }
      if (rawTitle.includes("dance") && qRawTopic.includes("dance")) {
        return true;
      }
      if ((rawTitle.includes("music") || rawTitle.includes("instrument") || rawTitle.includes("gharana")) && (qRawTopic.includes("music") || qRawTopic.includes("instrument") || qRawTopic.includes("gharana"))) {
        return true;
      }
      if ((rawTitle.includes("temple") || rawTitle.includes("monument")) && (qRawTopic.includes("temple") || qRawTopic.includes("monument"))) {
        return true;
      }
      if ((rawTitle.includes("festival") || rawTitle.includes("fair")) && (qRawTopic.includes("festival") || qRawTopic.includes("fair"))) {
        return true;
      }
      if ((rawTitle.includes("book") || rawTitle.includes("author")) && (qRawTopic.includes("book") || qRawTopic.includes("author"))) {
        return true;
      }
      if (rawTitle.includes("organi") && qRawTopic.includes("organi")) {
        return true;
      }
      if ((rawTitle.includes("award") || rawTitle.includes("honour") || rawTitle.includes("honor") || rawTitle.includes("padma") || rawTitle.includes("nobel")) && (qRawTopic.includes("award") || qRawTopic.includes("honour"))) {
        return true;
      }
      if ((rawTitle.includes("static") || rawTitle.includes("gk")) && (qRawTopic.includes("static") || qRawTopic.includes("gk") || q.heading_id === "static-gk")) {
        return true;
      }
      if ((rawTitle.includes("making") || rawTitle.includes("salient") || rawTitle.includes("preamble")) && (qRawTopic.includes("making") || qRawTopic.includes("salient") || qRawTopic.includes("preamble") || qRawTopic.includes("constitution")) && !rawTitle.includes("amendment") && !rawTitle.includes("body")) {
        return true;
      }
      if ((rawTitle.includes("fundamental right") || rawTitle.includes("dpsp") || rawTitle.includes("directive principle") || rawTitle.includes("fundamental dut")) && (qRawTopic.includes("fundamental right") || qRawTopic.includes("dpsp") || qRawTopic.includes("fundamental dut"))) {
        return true;
      }
      if ((rawTitle.includes("citizenship") || rawTitle.includes("union") && rawTitle.includes("territory")) && (qRawTopic.includes("citizenship") || qRawTopic.includes("union") && qRawTopic.includes("territory"))) {
        return true;
      }
      if ((rawTitle.includes("president") || rawTitle.includes("prime minister") || rawTitle.includes("council of ministers") || rawTitle.includes("union executive")) && (qRawTopic.includes("president") || qRawTopic.includes("council of ministers") || qRawTopic.includes("union executive"))) {
        return true;
      }
      if (rawTitle.includes("parliament") && qRawTopic.includes("parliament")) {
        return true;
      }
      if ((rawTitle.includes("state legislature") || rawTitle.includes("local government") || rawTitle.includes("panchayat") || rawTitle.includes("municipal")) && (qRawTopic.includes("state legislature") || qRawTopic.includes("local government"))) {
        return true;
      }
      if ((rawTitle.includes("supreme court") || rawTitle.includes("high court") || rawTitle.includes("judiciary")) && (qRawTopic.includes("supreme court") || qRawTopic.includes("high court") || qRawTopic.includes("judiciary"))) {
        return true;
      }
      if ((rawTitle.includes("emergency") || rawTitle.includes("amendment")) && (qRawTopic.includes("emergency") || qRawTopic.includes("amendment"))) {
        return true;
      }
      if ((rawTitle.includes("constitutional bodies") || rawTitle.includes("non-constitutional") || rawTitle.includes("zonal council") || rawTitle.includes("inter-state council") || rawTitle.includes("finance commission")) && (qRawTopic.includes("constitutional") && qRawTopic.includes("bodies"))) {
        return true;
      }
      if ((rawTitle.includes("important act") || rawTitle.includes("new law") || rawTitle.includes("criminal law") || rawTitle.includes("nyaya") || rawTitle.includes("suraksha sanhita") || rawTitle.includes("sakshya")) && (qRawTopic.includes("important act") || qRawTopic.includes("new law"))) {
        return true;
      }
      if (rawTitle.includes("polity") && (qRawTopic.includes("polity") || q.heading_id === "indian-polity")) {
        return true;
      }
      if ((rawTitle.includes("solar") || rawTitle.includes("earth") || rawTitle.includes("interior") || rawTitle.includes("world map") || rawTitle.includes("world geography")) && (qRawTopic.includes("solar") || qRawTopic.includes("earth") || qRawTopic.includes("world"))) {
        return true;
      }
      if ((rawTitle.includes("geomorphology") || rawTitle.includes("landform")) && (qRawTopic.includes("geomorphology") || qRawTopic.includes("landform"))) {
        return true;
      }
      if ((rawTitle.includes("atmosphere") || rawTitle.includes("wind") || rawTitle.includes("ocean current") || rawTitle.includes("cyclone")) && (qRawTopic.includes("atmosphere") || qRawTopic.includes("wind") || qRawTopic.includes("ocean current"))) {
        return true;
      }
      if ((rawTitle.includes("location") || rawTitle.includes("himalaya")) && (qRawTopic.includes("location") || qRawTopic.includes("himalaya"))) {
        return true;
      }
      if ((rawTitle.includes("northern plain") || rawTitle.includes("island") || rawTitle.includes("doab")) && (qRawTopic.includes("northern plain") || qRawTopic.includes("island"))) {
        return true;
      }
      if ((rawTitle.includes("peninsular plateau") || rawTitle.includes("plateau") || rawTitle.includes("dam") || rawTitle.includes("waterfall") || rawTitle.includes("lake")) && (qRawTopic.includes("peninsular plateau") || qRawTopic.includes("dam"))) {
        return true;
      }
      if ((rawTitle.includes("monsoon") || rawTitle.includes("climate")) && (qRawTopic.includes("monsoon") || qRawTopic.includes("climate"))) {
        return true;
      }
      if ((rawTitle.includes("forest") || rawTitle.includes("grassland") || rawTitle.includes("national park") || rawTitle.includes("wildlife")) && (qRawTopic.includes("forest") || qRawTopic.includes("national park"))) {
        return true;
      }
      if ((rawTitle.includes("soil") || rawTitle.includes("agriculture") || rawTitle.includes("mineral") || rawTitle.includes("mine")) && (qRawTopic.includes("soil") || qRawTopic.includes("mineral"))) {
        return true;
      }
      if ((rawTitle.includes("transport") || rawTitle.includes("highway") || rawTitle.includes("waterway") || rawTitle.includes("port") || rawTitle.includes("railway")) && (qRawTopic.includes("transport") || qRawTopic.includes("highway"))) {
        return true;
      }
      if ((rawTitle.includes("demographic") || rawTitle.includes("census") || rawTitle.includes("population")) && (qRawTopic.includes("demographic") || qRawTopic.includes("census"))) {
        return true;
      }
      if (rawTitle.includes("geograph") && (qRawTopic.includes("geograph") || q.heading_id === "geography")) {
        return true;
      }
      if ((rawTitle.includes("basic") || rawTitle.includes("environment")) && (qRawTopic.includes("basic") || q.heading_id === "environment" && rawTitle.includes("basic"))) {
        return true;
      }
      if ((rawTitle.includes("biodiversity") || rawTitle.includes("conservation")) && (qRawTopic.includes("biodiversity") || qRawTopic.includes("conservation"))) {
        return true;
      }
      if ((rawTitle.includes("scheme") || rawTitle.includes("initiative") || rawTitle.includes("treaty") || rawTitle.includes("mission")) && (qRawTopic.includes("scheme") || qRawTopic.includes("initiative"))) {
        return true;
      }
      if (rawTitle.includes("environment") && (qRawTopic.includes("environment") || q.heading_id === "environment")) {
        return true;
      }
      if (rawTitle.includes("cell") && (qRawTopic.includes("cell") || q.heading_id === "biology" && rawTitle.includes("cell"))) {
        return true;
      }
      if ((rawTitle.includes("botany") || rawTitle.includes("plant") || rawTitle.includes("kingdom") || rawTitle.includes("growth") || rawTitle.includes("hormone")) && (qRawTopic.includes("botany") || qRawTopic.includes("plant") || qRawTopic.includes("kingdom"))) {
        return true;
      }
      if ((rawTitle.includes("physio") || rawTitle.includes("human") || rawTitle.includes("tissue") || rawTitle.includes("circulat") || rawTitle.includes("nervous") || rawTitle.includes("excret") || rawTitle.includes("organ") || rawTitle.includes("digest")) && (qRawTopic.includes("human") || qRawTopic.includes("physio"))) {
        return true;
      }
      if ((rawTitle.includes("disease") || rawTitle.includes("nutrient") || rawTitle.includes("vitamin") || rawTitle.includes("enzyme")) && (qRawTopic.includes("disease") || qRawTopic.includes("nutrient") || qRawTopic.includes("enzyme"))) {
        return true;
      }
      if ((rawTitle.includes("genetic") || rawTitle.includes("hered") || rawTitle.includes("evolut")) && (qRawTopic.includes("genetic") || qRawTopic.includes("hered") || qRawTopic.includes("evolut"))) {
        return true;
      }
      if ((rawTitle.includes("bio") || rawTitle.includes("living")) && (qRawTopic.includes("bio") || q.heading_id === "biology")) {
        return true;
      }
      if ((rawTitle.includes("chem") || rawTitle.includes("matter") || rawTitle.includes("reaction")) && (qRawTopic.includes("chem") || q.heading_id === "chemistry")) {
        return true;
      }
      if (rawTitle.includes("motion") && !rawTitle.includes("force") && !rawTitle.includes("law") && (qRawTopic === "motion" || q.heading_id === "physics" && qRawTopic.includes("motion"))) {
        return true;
      }
      if ((rawTitle.includes("force") || rawTitle.includes("law")) && (qRawTopic.includes("force") || qRawTopic.includes("law"))) {
        return true;
      }
      if ((rawTitle.includes("gravit") || rawTitle.includes("work") || rawTitle.includes("energy") || rawTitle.includes("power") || rawTitle.includes("kepler") || rawTitle.includes("bernoulli")) && (qRawTopic.includes("gravit") || qRawTopic.includes("work") || qRawTopic.includes("energy"))) {
        return true;
      }
      if ((rawTitle.includes("sound") || rawTitle.includes("doppler") || rawTitle.includes("wave") || rawTitle.includes("acoust")) && (qRawTopic.includes("sound") || q.heading_id === "physics" && rawTitle.includes("sound"))) {
        return true;
      }
      if ((rawTitle.includes("reflect") || rawTitle.includes("refract") || rawTitle.includes("mirror") || rawTitle.includes("lens") && !rawTitle.includes("eye")) && (qRawTopic.includes("reflect") || qRawTopic.includes("refract"))) {
        return true;
      }
      if ((rawTitle.includes("eye") || rawTitle.includes("vision") || rawTitle.includes("electr") || rawTitle.includes("ohm") || rawTitle.includes("resist")) && (qRawTopic.includes("eye") || qRawTopic.includes("electr") || qRawTopic.includes("vision"))) {
        return true;
      }
      if ((rawTitle.includes("heat") || rawTitle.includes("thermo") || rawTitle.includes("carnot") || rawTitle.includes("steam") || rawTitle.includes("gas law")) && (qRawTopic.includes("heat") || qRawTopic.includes("thermo"))) {
        return true;
      }
      if ((rawTitle.includes("modern") || rawTitle.includes("nuclear") || rawTitle.includes("photoelectric") || rawTitle.includes("bohr") || rawTitle.includes("decay") || rawTitle.includes("fission") || rawTitle.includes("alpha") || rawTitle.includes("beta")) && (qRawTopic.includes("modern") || qRawTopic.includes("nuclear"))) {
        return true;
      }
      if ((rawTitle.includes("modern") || rawTitle.includes("space")) && (qRawTopic.includes("modern") || qRawTopic.includes("nuclear") || q.heading_id === "physics" && rawTitle.includes("modern"))) {
        return true;
      }
      if (rawTitle.includes("physic") && (qRawTopic.includes("physic") || q.heading_id === "physics")) {
        return true;
      }
      if (q.heading_id === "current-affairs" || headingId === "current-affairs") {
        if ((rawTitle.includes("scheme") || rawTitle.includes("portal") || rawTitle.includes("yojana")) && qRawTopic.includes("scheme")) return true;
        if ((rawTitle.includes("defence") || rawTitle.includes("defense") || rawTitle.includes("military") || rawTitle.includes("exercise")) && qRawTopic.includes("defence")) return true;
        if ((rawTitle.includes("appoint") || rawTitle.includes("official") || rawTitle.includes("person")) && qRawTopic.includes("appoint")) return true;
        if ((rawTitle.includes("internat") || rawTitle.includes("summit") || rawTitle.includes("bilateral")) && qRawTopic.includes("internat")) return true;
        if ((rawTitle.includes("sports ca") || rawTitle.includes("sport") || rawTitle.includes("olympic") || rawTitle.includes("medal") || rawTitle.includes("game")) && (qRawTopic.includes("sports ca") || qRawTopic.includes("sport"))) return true;
        if ((rawTitle.includes("state") || rawTitle.includes("national")) && qRawTopic.includes("state")) return true;
        if ((rawTitle.includes("sci") || rawTitle.includes("tech") || rawTitle.includes("isro") || rawTitle.includes("space")) && (qRawTopic.includes("sci") || qRawTopic.includes("tech"))) return true;
        if ((rawTitle.includes("report") || rawTitle.includes("rank") || rawTitle.includes("index") || rawTitle.includes("indices")) && qRawTopic.includes("report")) return true;
        if ((rawTitle.includes("bill") || rawTitle.includes("act") || rawTitle.includes("law") || rawTitle.includes("misc")) && qRawTopic.includes("bill")) return true;
        if (rawTitle.includes("current") && qRawTopic.includes("current")) return true;
      }
      if (q.subject_id === "english" || q.subjectId === "english" || subjectId === "english") {
        if ((rawTitle.includes("synonym") || rawTitle.includes("similar word")) && qRawTopic.includes("synonym")) return true;
        if ((rawTitle.includes("antonym") || rawTitle.includes("opposite")) && qRawTopic.includes("antonym")) return true;
        if ((rawTitle.includes("homonym") || rawTitle.includes("confus")) && qRawTopic.includes("homonym")) return true;
        if ((rawTitle.includes("spelling") || rawTitle.includes("misspelt") || rawTitle.includes("spell")) && qRawTopic.includes("spelling")) return true;
        if ((rawTitle.includes("one word") || rawTitle.includes("substitution")) && (qRawTopic.includes("one-word") || qRawTopic.includes("substitution"))) return true;
        if ((rawTitle.includes("idiom") || rawTitle.includes("phrase")) && (qRawTopic.includes("idiom") || qRawTopic.includes("phrase"))) return true;
        if (rawTitle.includes("phrasal verb") && qRawTopic.includes("phrasal")) return true;
        if ((rawTitle.includes("part of speech") || rawTitle.includes("noun") || rawTitle.includes("pronoun") || rawTitle.includes("verb")) && qRawTopic.includes("parts of speech")) return true;
        if ((rawTitle.includes("article") || rawTitle.includes("determiner")) && (qRawTopic.includes("article") || qRawTopic.includes("determiner"))) return true;
        if (rawTitle.includes("preposition") && qRawTopic.includes("preposition")) return true;
        if ((rawTitle.includes("subject-verb") || rawTitle.includes("agreement") || rawTitle.includes("concord")) && (qRawTopic.includes("agreement") || qRawTopic.includes("concord"))) return true;
        if (rawTitle.includes("tense") && qRawTopic.includes("tense")) return true;
        if ((rawTitle.includes("adjective") || rawTitle.includes("adverb")) && (qRawTopic.includes("adjective") || qRawTopic.includes("adverb"))) return true;
        if (rawTitle.includes("degree") && qRawTopic.includes("degree")) return true;
        if ((rawTitle.includes("conjunction") || rawTitle.includes("connector")) && (qRawTopic.includes("conjunction") || qRawTopic.includes("connector"))) return true;
        if (rawTitle.includes("fill in the blank") && qRawTopic.includes("fill in the blank")) return true;
        if ((rawTitle.includes("cloze") || rawTitle.includes("cloze test")) && qRawTopic.includes("cloze")) return true;
        if ((rawTitle.includes("jumble") || rawTitle.includes("para jumble") || rawTitle.includes("sentence rearrangement") || rawTitle.includes("rearrangement")) && (qRawTopic.includes("jumble") || qRawTopic.includes("rearrangement"))) return true;
        if ((rawTitle.includes("reading comprehension") || rawTitle.includes("comprehension") || rawTitle.includes("passage")) && (qRawTopic.includes("comprehension") || qRawTopic.includes("reading skills"))) return true;
        if ((rawTitle.includes("error") || rawTitle.includes("spotting error") || rawTitle.includes("error detection")) && (qRawTopic.includes("error") || qRawTopic.includes("detection"))) return true;
        if ((rawTitle.includes("sentence improvement") || rawTitle.includes("improvement") || rawTitle.includes("phrase substitution")) && qRawTopic.includes("improvement")) return true;
        if ((rawTitle.includes("voice") || rawTitle.includes("active") || rawTitle.includes("passive")) && qRawTopic.includes("voice")) return true;
        if ((rawTitle.includes("narration") || rawTitle.includes("direct") || rawTitle.includes("indirect") || rawTitle.includes("speech")) && (qRawTopic.includes("narration") || qRawTopic.includes("speech") || qRawTopic.includes("direct"))) return true;
      }
      if (q.subject_id === "reasoning" || q.subjectId === "reasoning" || subjectId === "reasoning") {
        const qHeadingId = q.heading_id || q.headingId || "";
        if (headingId && qHeadingId && headingId !== qHeadingId) return false;
        if (rawTitle.includes("coding") && !qRawTopic.includes("coding")) return false;
        if (!rawTitle.includes("coding") && qRawTopic.includes("coding")) return false;
        if (rawTitle.includes("word coding") && !qRawTopic.includes("word coding")) return false;
        if (!rawTitle.includes("word coding") && qRawTopic.includes("word coding") && (rawTitle.includes("alphabet") || rawTitle.includes("number & symbol") || rawTitle.includes("mixed coding"))) return false;
        if (rawTitle.includes("mixed coding") && !qRawTopic.includes("mixed coding")) return false;
        if (!rawTitle.includes("mixed coding") && qRawTopic.includes("mixed coding") && (rawTitle.includes("word coding") || rawTitle.includes("alphabet") || rawTitle.includes("number & symbol"))) return false;
        if ((rawTitle.includes("alphabet") || rawTitle.includes("number & symbol") || rawTitle.includes("number / symbol")) && rawTitle.includes("coding") && !(qRawTopic.includes("alphabet") || qRawTopic.includes("number & symbol") || qRawTopic.includes("number / symbol"))) return false;
        if (!(rawTitle.includes("alphabet") || rawTitle.includes("number & symbol") || rawTitle.includes("number / symbol")) && rawTitle.includes("coding") && (qRawTopic.includes("alphabet") || qRawTopic.includes("number & symbol") || qRawTopic.includes("number / symbol")) && (rawTitle.includes("word coding") || rawTitle.includes("mixed coding"))) return false;
        if (rawTitle.includes("series") && !qRawTopic.includes("series")) return false;
        if (!rawTitle.includes("series") && qRawTopic.includes("series")) return false;
        if (rawTitle.includes("analogy") && !qRawTopic.includes("analogy")) return false;
        if (!rawTitle.includes("analogy") && qRawTopic.includes("analogy")) return false;
        if (rawTitle.includes("semantic analogy") && !qRawTopic.includes("semantic analogy")) return false;
        if (!rawTitle.includes("semantic analogy") && qRawTopic.includes("semantic analogy")) return false;
        if ((rawTitle.includes("symbolic") || rawTitle.includes("number analogy")) && !(qRawTopic.includes("symbolic") || qRawTopic.includes("number analogy"))) return false;
        if (!(rawTitle.includes("symbolic") || rawTitle.includes("number analogy")) && (qRawTopic.includes("symbolic") || qRawTopic.includes("number analogy"))) return false;
        if ((rawTitle.includes("alphabet") || rawTitle.includes("word analogy")) && !(qRawTopic.includes("alphabet") || qRawTopic.includes("word analogy"))) return false;
        if (!(rawTitle.includes("alphabet") || rawTitle.includes("word analogy")) && (qRawTopic.includes("alphabet") || qRawTopic.includes("word analogy"))) return false;
        if (rawTitle.includes("classification") && !qRawTopic.includes("classification")) return false;
        if (!rawTitle.includes("classification") && qRawTopic.includes("classification")) return false;
        if (rawTitle.includes("blood relation") && !qRawTopic.includes("blood relation")) return false;
        if (rawTitle.includes("ranking") && !qRawTopic.includes("ranking")) return false;
        if (rawTitle.includes("seating") && !qRawTopic.includes("seating")) return false;
        if (rawTitle.includes("address") && !qRawTopic.includes("address")) return false;
        if (!rawTitle.includes("address") && qRawTopic.includes("address")) return false;
        if (rawTitle.includes("word formation") && !qRawTopic.includes("word formation")) return false;
        if (!rawTitle.includes("word formation") && qRawTopic.includes("word formation")) return false;
        if (rawTitle.includes("scheduling") && !qRawTopic.includes("scheduling")) return false;
        if (!rawTitle.includes("scheduling") && qRawTopic.includes("scheduling")) return false;
        if (rawTitle.includes("indexing") && !qRawTopic.includes("indexing")) return false;
        if (!rawTitle.includes("indexing") && qRawTopic.includes("indexing")) return false;
        if (rawTitle.includes("arithmetic word problems") && !qRawTopic.includes("arithmetic word problems")) return false;
        if (!rawTitle.includes("arithmetic word problems") && qRawTopic.includes("arithmetic word problems")) return false;
        if (rawTitle.includes("operator interchange") && !qRawTopic.includes("operator interchange")) return false;
        if (!rawTitle.includes("operator interchange") && qRawTopic.includes("operator interchange")) return false;
        if (rawTitle.includes("symbolic operator") && !qRawTopic.includes("symbolic operator")) return false;
        if (!rawTitle.includes("symbolic operator") && qRawTopic.includes("symbolic operator")) return false;
        if ((rawTitle.includes("word & general knowledge") || rawTitle.includes("semantic classification")) && !(qRawTopic.includes("word & general knowledge") || qRawTopic.includes("semantic classification"))) return false;
        if (!(rawTitle.includes("word & general knowledge") || rawTitle.includes("semantic classification")) && (qRawTopic.includes("word & general knowledge") || qRawTopic.includes("semantic classification"))) return false;
        if ((rawTitle.includes("number & mathematical") || rawTitle.includes("number classification")) && !(qRawTopic.includes("number & mathematical") || qRawTopic.includes("number classification"))) return false;
        if (!(rawTitle.includes("number & mathematical") || rawTitle.includes("number classification")) && (qRawTopic.includes("number & mathematical") || qRawTopic.includes("number classification"))) return false;
        if ((rawTitle.includes("letter & alphanumeric") || rawTitle.includes("alphanumeric classification")) && !(qRawTopic.includes("letter & alphanumeric") || qRawTopic.includes("alphanumeric classification"))) return false;
        if (!(rawTitle.includes("letter & alphanumeric") || rawTitle.includes("alphanumeric classification")) && (qRawTopic.includes("letter & alphanumeric") || qRawTopic.includes("alphanumeric classification"))) return false;
        if ((rawTitle.includes("syllogism") || rawTitle.includes("syllogistic")) && !(qRawTopic.includes("syllogism") || qRawTopic.includes("syllogistic"))) return false;
        if (!(rawTitle.includes("syllogism") || rawTitle.includes("syllogistic")) && (qRawTopic.includes("syllogism") || qRawTopic.includes("syllogistic"))) return false;
        if (rawTitle.includes("conclusion") && !qRawTopic.includes("conclusion")) return false;
        if (!rawTitle.includes("conclusion") && qRawTopic.includes("conclusion")) return false;
        if (rawTitle.includes("assumption") && !qRawTopic.includes("assumption")) return false;
        if (!rawTitle.includes("assumption") && qRawTopic.includes("assumption")) return false;
        if ((rawTitle.includes("address matching") || rawTitle.includes("address")) && (qRawTopic.includes("address matching") || qRawTopic.includes("address"))) return true;
        if ((rawTitle.includes("word formation") || rawTitle.includes("letter operations")) && (qRawTopic.includes("word formation") || qRawTopic.includes("letter operations"))) return true;
        if ((rawTitle.includes("scheduling") || rawTitle.includes("day / date / time")) && (qRawTopic.includes("scheduling") || qRawTopic.includes("day / date / time"))) return true;
        if ((rawTitle.includes("indexing") || rawTitle.includes("data arrangement")) && (qRawTopic.includes("indexing") || qRawTopic.includes("data arrangement"))) return true;
        if ((rawTitle.includes("arithmetic word problems") || rawTitle.includes("commercial mathematics")) && (qRawTopic.includes("arithmetic word problems") || qRawTopic.includes("commercial mathematics"))) return true;
        if ((rawTitle.includes("operator interchange") || rawTitle.includes("mathematical operator interchange")) && (qRawTopic.includes("operator interchange") || qRawTopic.includes("mathematical operator interchange"))) return true;
        if ((rawTitle.includes("symbolic operator") || rawTitle.includes("symbolic operator substitution")) && (qRawTopic.includes("symbolic operator") || qRawTopic.includes("symbolic operator substitution"))) return true;
        if ((rawTitle.includes("mathematical operation") || rawTitle.includes("mathematical operations")) && (qRawTopic.includes("mathematical operation") || qRawTopic.includes("mathematical operations"))) return true;
        if ((rawTitle.includes("symbolic operation") || rawTitle.includes("symbolic operations")) && (qRawTopic.includes("symbolic operation") || qRawTopic.includes("symbolic operations"))) return true;
        if ((rawTitle.includes("arithmetic & numerical") || rawTitle.includes("arithmetic and numerical") || rawTitle.includes("arithmetic operations") || rawTitle.includes("numerical operations")) && (qRawTopic.includes("arithmetic") || qRawTopic.includes("numerical") || qRawTopic.includes("mathematical") || qRawTopic.includes("symbolic"))) return true;
        if (rawTitle.includes("word coding") && qRawTopic.includes("word coding")) return true;
        if ((rawTitle.includes("alphabet coding") || rawTitle.includes("letter-number") || rawTitle.includes("alphabet / letter-number")) && (qRawTopic.includes("alphabet / letter-number") || qRawTopic.includes("alphabet coding") || qRawTopic.includes("letter-number"))) return true;
        if ((rawTitle.includes("number & symbol") || rawTitle.includes("number / symbol") || rawTitle.includes("number-symbol") || rawTitle.includes("symbol coding")) && (qRawTopic.includes("number / symbol") || qRawTopic.includes("symbol coding") || qRawTopic.includes("number & symbol"))) return true;
        if (rawTitle.includes("mixed coding") && qRawTopic.includes("mixed coding")) return true;
        if ((rawTitle.includes("coding & decoding") || rawTitle.includes("coding-decoding")) && qRawTopic.includes("coding")) return true;
        if ((rawTitle.includes("conclusion") || rawTitle.includes("statement & conclusion") || rawTitle.includes("statement-conclusion")) && (qRawTopic.includes("conclusion") || qRawTopic.includes("statement & conclusion"))) return true;
        if ((rawTitle.includes("assumption") || rawTitle.includes("statement & assumption") || rawTitle.includes("statement-assumption")) && (qRawTopic.includes("assumption") || qRawTopic.includes("statement & assumption") || qRawTopic.includes("statement & assumptions"))) return true;
        if ((rawTitle.includes("syllogism") || rawTitle.includes("syllogistic")) && (qRawTopic.includes("syllogism") || qRawTopic.includes("syllogistic"))) return true;
        if ((rawTitle.includes("problem solving") || rawTitle.includes("decision making") || rawTitle.includes("problem-solving")) && (qRawTopic.includes("problem solving") || qRawTopic.includes("problem-solving") || qRawTopic.includes("decision making"))) return true;
        if (rawTitle.includes("number series") && qRawTopic.includes("number series")) return true;
        if (rawTitle.includes("alphabet series") && qRawTopic.includes("alphabet series")) return true;
        if (rawTitle.includes("semantic analogy") && qRawTopic.includes("semantic analogy")) return true;
        if ((rawTitle.includes("symbolic") || rawTitle.includes("number analogy")) && (qRawTopic.includes("symbolic") || qRawTopic.includes("number analogy"))) return true;
        if ((rawTitle.includes("alphabet analogy") || rawTitle.includes("word analogy") || rawTitle.includes("analogy") && (rawTitle.includes("alphabet") || rawTitle.includes("word"))) && (qRawTopic.includes("alphabet analogy") || qRawTopic.includes("word analogy") || qRawTopic.includes("analogy") && (qRawTopic.includes("alphabet") || qRawTopic.includes("word")))) return true;
        if ((rawTitle.includes("word & general knowledge") || rawTitle.includes("semantic classification")) && (qRawTopic.includes("word & general knowledge") || qRawTopic.includes("semantic classification"))) return true;
        if ((rawTitle.includes("number & mathematical") || rawTitle.includes("symbolic") || rawTitle.includes("number classification")) && (qRawTopic.includes("number & mathematical") || qRawTopic.includes("symbolic") || qRawTopic.includes("number classification"))) return true;
        if ((rawTitle.includes("letter & alphanumeric") || rawTitle.includes("alphanumeric classification") || rawTitle.includes("number pattern groups")) && (qRawTopic.includes("letter & alphanumeric") || qRawTopic.includes("alphanumeric classification") || qRawTopic.includes("number pattern groups"))) return true;
        if ((rawTitle.includes("blood relation") || rawTitle.includes("blood relations")) && (qRawTopic.includes("blood relation") || qRawTopic.includes("blood relations"))) return true;
      }
      return false;
    });
  }
  if (_countOnly) {
    return found || null;
  }
  if (found && found._isStub) {
    ensureSubjectBankLoaded(found.subject_id || found.subjectId || subjectId, "cgl", found.heading_id || headingId);
  }

  let result = null;
  if (found) {
    const baseQuestions = Array.isArray(found.questions) && found.questions.length > 0
      ? deepMergeOverrides(found.questions).map((q) => normalizeCglQuestion(q))
      : [];

    const isGaQuiz =
      found.subject_id === "ga" ||
      found.subjectId === "ga" ||
      normReqSub === "ga";

    const isQuantQuiz =
      found.subject_id === "quant" ||
      found.subjectId === "quant" ||
      found.subject_id === "maths" ||
      found.subjectId === "maths" ||
      normReqSub === "quant";

    let extra2026Questions = [];
    if (isGaQuiz && _gk2026Module) {
      const matched2026 = _gk2026Module.getGk2026QuestionsByTopic({
        quizId: found.id,
        topicTitle: found.topic || found.topicName || topicTitle,
        headingId: found.heading_id || found.headingId || headingId,
      });
      if (Array.isArray(matched2026) && matched2026.length > 0) {
        extra2026Questions = deepMergeOverrides(matched2026).map((q) => normalizeCglQuestion(q));
      }
    } else if (isQuantQuiz && _maths2026Module) {
      const matched2026 = _maths2026Module.getMaths2026QuestionsByTopic({
        quizId: found.id,
        topicTitle: found.topic || found.topicName || topicTitle,
        headingId: found.heading_id || found.headingId || headingId,
      });
      if (Array.isArray(matched2026) && matched2026.length > 0) {
        extra2026Questions = deepMergeOverrides(matched2026).map((q) => normalizeCglQuestion(q));
      }
    }

    // Deduplicate by globally unique key while keeping 2026 FIRST, then 2025
    const seenKeys = new Set();
    const combinedQuestions = [];
    for (const q of [...extra2026Questions, ...baseQuestions]) {
      if (!q) continue;
      const dedupKey = q.year === 2026 ? String(q.id) : `2025::${q.quesId || q.id || q.question}`;
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);
      combinedQuestions.push(q);
    }

    const isReasoningQuiz =
      found.subject_id === "reasoning" ||
      found.subjectId === "reasoning" ||
      normReqSub === "reasoning";

    const isEnglishQuiz =
      found.subject_id === "english" ||
      found.subjectId === "english" ||
      normReqSub === "english";

    const sortedQuestions = isQuantQuiz
      ? orderMathsQuestionsByModelAndDifficulty(
          combinedQuestions,
          found.topic || found.topicName || topicTitle
        )
      : isReasoningQuiz || isEnglishQuiz
        ? orderNonQuantQuestionsByType(
            combinedQuestions,
            isReasoningQuiz ? "reasoning" : "english",
            found.topic || found.topicName || topicTitle
          )
        : sortQuestionsByYearDesc(combinedQuestions);

    result = {
      ...found,
      exam: "SSC CGL",
      examId: "cgl",
      total_questions: sortedQuestions.length > 0 ? sortedQuestions.length : found.total_questions,
      questions: sortedQuestions,
      prepared: sortedQuestions,
    };
  }

  if (
    result &&
    !found?._isStub &&
    (!isGaSubject(subjectId) || Boolean(_gk2026Module)) &&
    (!isQuantSubject(subjectId) || Boolean(_maths2026Module))
  ) {
    _topicQuizCache.set(cacheKey, result);
  }
  return result;
}

function isGaSubject(subjectId) {
  const s = String(subjectId || "").toLowerCase();
  return (
    s === "ga" ||
    s === "general-awareness" ||
    ["polity", "history", "geography", "environment", "biology", "chemistry", "physics", "current-affairs", "static-gk", "economy"].includes(s)
  );
}

function isQuantSubject(subjectId) {
  const s = String(subjectId || "").toLowerCase();
  return ["quant", "maths", "math", "quantitative-aptitude", "quantitative_aptitude"].includes(s);
}

function getTopicQuestionCount({ subjectId, topicTitle, headingId, topicId }) {
  if (subjectId === "full_mock" && (headingId === "2026_pyq" || parse2026ShiftMeta(topicTitle))) {
    if (!_gk2026Module) {
      loadGk2026Bank().catch(() => {});
    }
    if (!_maths2026Module) {
      loadMaths2026Bank().catch(() => {});
    }
    const slotData = buildCombined2026ShiftSlotData(topicTitle);
    return slotData?.counts?.total || 0;
  }

  if (isGaSubject(subjectId) && !_gk2026Module) {
    loadGk2026Bank().catch(() => {});
  }
  if (isQuantSubject(subjectId) && !_maths2026Module) {
    loadMaths2026Bank().catch(() => {});
  }

  const cacheKey = `${subjectId || ""}__${topicTitle || ""}__${headingId || ""}__${topicId || ""}`;
  if (_topicCountCache.has(cacheKey)) {
    return _topicCountCache.get(cacheKey);
  }
  if (_topicQuizCache.has(cacheKey)) {
    const cachedQuiz = _topicQuizCache.get(cacheKey);
    const cachedCount = Array.isArray(cachedQuiz?.questions) && cachedQuiz.questions.length > 0
      ? cachedQuiz.questions.length
      : (typeof cachedQuiz?.total_questions === "number" ? cachedQuiz.total_questions : 0);
    _topicCountCache.set(cacheKey, cachedCount);
    return cachedCount;
  }
  const quiz = getDefaultQuizForTopic({ subjectId, topicTitle, headingId, topicId, _countOnly: true });
  const base2025Count = Array.isArray(quiz?.questions) && quiz.questions.length > 0
    ? quiz.questions.length
    : (typeof quiz?.total_questions === "number" ? quiz.total_questions : 0);

  let extra2026Count = 0;
  if ((isGaSubject(subjectId) || quiz?.subject_id === "ga" || quiz?.subjectId === "ga") && _gk2026Module) {
    extra2026Count = _gk2026Module.getGk2026CountByTopic({
      quizId: quiz?.id,
      topicTitle: quiz?.topic || quiz?.topicName || topicTitle,
      headingId: quiz?.heading_id || quiz?.headingId || headingId,
    });
  } else if (
    (isQuantSubject(subjectId) || isQuantSubject(quiz?.subject_id) || isQuantSubject(quiz?.subjectId)) &&
    _maths2026Module
  ) {
    extra2026Count = _maths2026Module.getMaths2026CountByTopic({
      quizId: quiz?.id,
      topicTitle: quiz?.topic || quiz?.topicName || topicTitle,
      headingId: quiz?.heading_id || quiz?.headingId || headingId,
    });
  }

  const count = base2025Count + extra2026Count;
  if ((!isGaSubject(subjectId) || _gk2026Module) && (!isQuantSubject(subjectId) || _maths2026Module)) {
    _topicCountCache.set(cacheKey, count);
  }
  return count;
}

function getHeadingQuestionCount({ subjectId, heading, headingId, topics }) {
  const tList = Array.isArray(topics) ? topics : Array.isArray(heading?.topics) ? heading.topics : [];
  const hId = headingId || heading?.id;
  let total = 0;
  for (let i = 0; i < tList.length; i++) {
    const topicTitle = typeof tList[i] === "string" ? tList[i] : (tList[i]?.title || tList[i]?.name);
    const topicId = typeof tList[i] === "object" ? tList[i]?.id : undefined;
    total += getTopicQuestionCount({ subjectId, topicTitle, headingId: hId, topicId });
  }
  return total;
}

function getAllQuestionsForSubject(subjectId) {
  ensureSubjectBankLoaded(subjectId);
  const cacheKey = `cgl_${subjectId || "all"}`;
  if (_subjectQuestionsCache.has(cacheKey)) {
    const cached = _subjectQuestionsCache.get(cacheKey);
    if (cached.length > 0) return sortQuestionsByYearDesc(deepMergeOverrides(cached).map((q) => normalizeCglQuestion(q)));
  }
  const seen2 = new Set();
  const list = [];

  // Include 2026 G.K. questions FIRST when searching G.K. or All subjects
  const shouldIncludeGk2026 = !subjectId || isGaSubject(subjectId) || subjectId === "full_mock";
  if (shouldIncludeGk2026 && _gk2026Module && Array.isArray(_gk2026Module.GK_2026_QUESTIONS)) {
    for (let i = 0; i < _gk2026Module.GK_2026_QUESTIONS.length; i++) {
      const q = _gk2026Module.GK_2026_QUESTIONS[i];
      if (!q) continue;
      const uniqueKey = String(q.id);
      if (!seen2.has(uniqueKey)) {
        seen2.add(uniqueKey);
        list.push(
          normalizeCglQuestion({
            ...q,
            exam: "SSC CGL",
            examId: "cgl",
            subject_id: "ga",
          })
        );
      }
    }
  }

  // Include 2026 Maths questions FIRST when searching Quant/Maths or All subjects
  const shouldIncludeMaths2026 = !subjectId || isQuantSubject(subjectId) || subjectId === "full_mock";
  if (shouldIncludeMaths2026 && _maths2026Module && Array.isArray(_maths2026Module.MATHS_2026_QUESTIONS)) {
    for (let i = 0; i < _maths2026Module.MATHS_2026_QUESTIONS.length; i++) {
      const q = _maths2026Module.MATHS_2026_QUESTIONS[i];
      if (!q) continue;
      const uniqueKey = String(q.id);
      if (!seen2.has(uniqueKey)) {
        seen2.add(uniqueKey);
        list.push(
          normalizeCglQuestion({
            ...q,
            exam: "SSC CGL",
            examId: "cgl",
            subject_id: "quant",
          })
        );
      }
    }
  }

  const allPools = DEFAULT_TOPIC_QUIZZES;
  for (let i = 0; i < allPools.length; i++) {
    const qz = allPools[i];
    if (!qz) continue;
    const isSubMatch = !subjectId || qz.subject_id === subjectId || qz.subjectId === subjectId || ((subjectId === "quant" || subjectId === "maths" || subjectId === "math") && (qz.subject_id === "quant" || qz.subject_id === "maths"));
    if (isSubMatch && Array.isArray(qz.questions)) {
      for (let j = 0; j < qz.questions.length; j++) {
        const q = qz.questions[j];
        const uniqueKey = `cgl_2025_${q.quesId || q.id || q.question}`;
        if (!seen2.has(uniqueKey)) {
          seen2.add(uniqueKey);
          list.push(
            normalizeCglQuestion({
              ...q,
              exam: "SSC CGL",
              examId: "cgl",
              topic: q.topic || qz.topic || qz.topicName,
              topic_id: q.topic_id || qz.topic_id,
              quizTitle: qz.title,
              quizId: qz.id,
              heading: q.heading || qz.heading || qz.heading_title,
              heading_id: q.heading_id || qz.heading_id,
              subject_id: q.subject_id || qz.subject_id,
            })
          );
        }
      }
    }
  }
  const sorted = sortQuestionsByYearDesc(list);
  if (
    sorted.length > 0 &&
    (!shouldIncludeGk2026 || Boolean(_gk2026Module)) &&
    (!shouldIncludeMaths2026 || Boolean(_maths2026Module))
  ) {
    _subjectQuestionsCache.set(cacheKey, sorted);
  }
  return sortQuestionsByYearDesc(deepMergeOverrides(sorted).map((q) => normalizeCglQuestion(q)));
}

export async function getTopicQuizAsync({ subjectId, topicTitle, headingId, topicId, shiftCode, shiftSlot }) {
  const s = String(subjectId || "").toLowerCase();
  if (s === "full_mock" && (headingId === "2026_pyq" || shiftCode || parse2026ShiftMeta(topicTitle))) {
    await Promise.all([loadGk2026Bank(), loadMaths2026Bank()]);
    return get2026ShiftQuiz({ shiftCodeOrLabel: shiftCode || topicTitle, slot: shiftSlot || "all" });
  }
  if (s === "quant" || s === "maths" || s === "math") await Promise.all([loadMathsTopicQuizzes(), loadMaths2026Bank()]);
  else if (s === "reasoning") await loadReasoningTopicQuizzes();
  else if (s === "english") await loadEnglishTopicQuizzes();
  else await Promise.all([loadGaTopicQuizzes(), loadGk2026Bank()]);
  return getDefaultQuizForTopic({ subjectId, topicTitle, headingId, topicId, shiftCode, shiftSlot });
}

export async function getAllQuestionsForSubjectAsync(subjectId) {
  const s = String(subjectId || "").toLowerCase();
  if (s === "quant" || s === "maths" || s === "math") await Promise.all([loadMathsTopicQuizzes(), loadMaths2026Bank()]);
  else if (s === "reasoning") await loadReasoningTopicQuizzes();
  else if (s === "english") await loadEnglishTopicQuizzes();
  else if (s === "ga") await Promise.all([loadGaTopicQuizzes(), loadGk2026Bank()]);
  else if (s === "full_mock") await Promise.all([loadGk2026Bank(), loadMaths2026Bank()]);
  else {
    await Promise.all([
      loadMathsTopicQuizzes(),
      loadMaths2026Bank(),
      loadReasoningTopicQuizzes(),
      loadEnglishTopicQuizzes(),
      loadGaTopicQuizzes(),
      loadGk2026Bank(),
    ]);
  }
  return getAllQuestionsForSubject(subjectId);
}

export async function preloadAllQuestionBanks() {
  try {
    await Promise.all([loadGk2026Bank(), loadMaths2026Bank()]);
    await loadMathsTopicQuizzes();
    await loadReasoningTopicQuizzes();
    await loadEnglishTopicQuizzes();
    await loadGaTopicQuizzes();
  } catch (err) {
    console.debug("[OfflinePrefetcher] Question bank background warm-up note:", err);
  }
}

export {
  ALL_BIOLOGY_QUESTIONS,
  ALL_CHEMISTRY_QUESTIONS,
  ALL_CURRENT_AFFAIRS_QUESTIONS,
  ALL_ENGLISH_QUESTIONS,
  ALL_ENVIRONMENT_QUESTIONS,
  ALL_GEOGRAPHY_QUESTIONS,
  ALL_MATHS_QUESTIONS,
  ALL_PHYSICS_QUESTIONS,
  ALL_POLITY_QUESTIONS,
  ALL_REASONING_QUESTIONS,
  BIOLOGY_TOPIC_QUIZZES,
  CHEMISTRY_TOPIC_QUIZZES,
  CURRENT_AFFAIRS_TOPIC_QUIZZES,
  DEFAULT_TOPIC_QUIZZES,
  ENGLISH_TOPIC_QUIZZES,
  ENVIRONMENT_TOPIC_QUIZZES,
  GEOGRAPHY_TOPIC_QUIZZES,
  MATHS_TOPIC_QUIZZES,
  PHYSICS_TOPIC_QUIZZES,
  POLITY_TOPIC_QUIZZES,
  REASONING_TOPIC_QUIZZES,
  getAllQuestionsForSubject,
  getDefaultQuizForTopic,
  getHeadingQuestionCount,
  getTopicQuestionCount,
  normalizeCglQuestion
};

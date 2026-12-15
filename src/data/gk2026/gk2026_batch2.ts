import type { Raw2026QuestionInput } from "../../types/question";

/**
 * SSC CGL Tier 1 2026 — G.K. Batch 2 (English-only, 487 expert-verified PYQs from 2.pdf).
 * Sections included:
 * - Geography Part 2 (41 Qs, Q141–Q181)
 * - Environment & Ecology (44 Qs)
 * - Indian Polity (210 Qs)
 * - Indian Economy (151 Qs)
 * - Physics (41 Qs)
 *
 * Includes expert Testbook/NCERT/CPCB/RBI verification (correcting PDF key errors in
 * Environment Q4 [Benzene C₆H₆] and Economics Q56 [M3 = M1 + net time deposits]),
 * restored KaTeX math & chemical notation, and concise topic-specific explanations.
 */
export const GK_2026_BATCH_2: Raw2026QuestionInput[] = [
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "5OS3",
    "shiftLabel": "5 Oct Shift 3",
    "examDateLabel": "05 Oct 2026 · Shift 3",
    "question": "Match the following rivers with their originating states:\nList I (River) List II (State)\nA. Mahanadi 1. Karnataka\nB. Kaveri 2. Madhya Pradesh\nC. Krishna 3. Chhattisgarh\nD. Narmada 4. Maharashtra",
    "options": [
      "A–3, B–1, C–4, D–2",
      "A-2, B-3, C-1, D-4",
      "A-3, B-1, C-2, D-4",
      "A-4, B-2, C-3, D-1"
    ],
    "answer": 0,
    "explanation": "Mahanadi originates in Sihawa (Chhattisgarh), Kaveri at Talakaveri in Brahmagiri hills (Karnataka), Krishna near Mahabaleshwar (Maharashtra), and Narmada at Amarkantak Plateau (Madhya Pradesh). Hence the correct match is A–3, B–1, C–4, D–2."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "Which continent is located to the west of the Indian Ocean?",
    "options": [
      "Asia",
      "Australia",
      "Africa",
      "Antarctica"
    ],
    "answer": 2,
    "explanation": "The Indian Ocean is bounded by Asia to the north, Australia to the east, the Southern Ocean to the south, and Africa to the west."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "Which statement best reflects a major paradox associated with industrialization?",
    "options": [
      "Industrialisation decreases urban migration and reduces population concentration.",
      "Economic growth may occur and be accompanied by ecological damage and inequality.",
      "Industrial development reduces consumerism and limits material consumption.",
      "Urban centres are self-sufficient and function as independent ecosystems."
    ],
    "answer": 1,
    "explanation": "While industrialization accelerates economic growth and employment, unmanaged industrial expansion often triggers pollution, resource depletion, and widening socioeconomic inequality."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Which South Asian country is known as the \"Land of Thunder Dragon\"?",
    "options": [
      "Bhutan",
      "Maldives",
      "Bangladesh",
      "Nepal"
    ],
    "answer": 0,
    "explanation": "Bhutan is known locally as 'Druk Yul' ('Land of the Thunder Dragon'), named after the violent Himalayan thunderstorms and the Drukpa Kagyu lineage."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "24OS3",
    "shiftLabel": "24 Oct Shift 3",
    "examDateLabel": "24 Oct 2026 · Shift 3",
    "question": "Rapeseed and mustard are grown in:",
    "options": [
      "April - June",
      "June - September",
      "October - March",
      "April - August"
    ],
    "answer": 2,
    "explanation": "Rapeseed and mustard are major Rabi (winter) oilseed crops in India, sown around October–December and harvested between February and April."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "Why are thermal power plants in India commonly established close to coal mining areas?",
    "options": [
      "For safety considerations",
      "To minimize water consumption",
      "To reduce environmental pollution",
      "To lower transport costs"
    ],
    "answer": 3,
    "explanation": "Coal is a bulky, weight-losing raw material; locating thermal power stations near coalfields minimizes heavy freight and transportation costs."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "Which physiographic division of India is an irregular triangular region rising from about 150 m above the river plains to an elevation of 600–900 m?",
    "options": [
      "Northern Plains",
      "Himalayan Mountains",
      "Peninsular Plateau",
      "Coastal Plains"
    ],
    "answer": 2,
    "explanation": "Rising from about 150 m above the river plains to an elevation of 600–900 m, the Peninsular Plateau forms an irregular triangle bounded by the Delhi Ridge, Rajmahal Hills, Gir Range, and Cardamom Hills."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "Which of the following crops serves both as a food crop and a fodder crop?",
    "options": [
      "Maize",
      "Tea",
      "Rubber",
      "Sugarcane"
    ],
    "answer": 0,
    "explanation": "Maize is grown in India both as a staple food grain and as high-energy green/dry fodder for livestock, thriving in temperatures of 21°C–27°C in old alluvial soil."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "Which of the following crops is commonly cultivated in both northern and southern states during the Kharif season?",
    "options": [
      "Wheat",
      "Barley",
      "Rice",
      "Mustard"
    ],
    "answer": 2,
    "explanation": "Rice is a staple Kharif (monsoon) crop cultivated extensively across both northern plains and southern river deltas during the southwest monsoon."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "Which of the following crop-season combinations is incorrectly matched?",
    "options": [
      "Rice – Kharif",
      "Wheat – Rabi",
      "Cotton – Zaid",
      "Mustard – Rabi"
    ],
    "answer": 2,
    "explanation": "Cotton is a Kharif crop requiring high temperature, light rainfall, and 210 frost-free days (sown in monsoon, harvested in autumn), not a Zaid summer crop."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "Which South Asian country is known for its significant textile industry, particularly jute production?",
    "options": [
      "Bangladesh",
      "Pakistan",
      "Nepal",
      "Sri Lanka"
    ],
    "answer": 0,
    "explanation": "Bangladesh's fertile Ganga–Brahmaputra delta produces high-grade raw jute ('Golden Fibre'), and textiles/ready-made garments form the backbone of its export economy."
  },
  {
    "topic": "India & Its Location, Himalayas",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_india_location_himalayas",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "Consider the following statements regarding the river Brahmaputra:\n1. It originates in the Chemayungdung glacier of the Kailash range.\n2. It enters India near the Namcha Barwa peak.\nWhich of the statements given above is/are correct?",
    "options": [
      "Only 1",
      "Only2",
      "Both 1 and 2",
      "Neither 1 nor 2"
    ],
    "answer": 2,
    "explanation": "Both statements are correct: the Brahmaputra originates from the Chemayungdung Glacier near Mount Kailash in Tibet (as Yarlung Tsangpo) and takes a U-turn around Namcha Barwa to enter Arunachal Pradesh."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "28OS3",
    "shiftLabel": "28 Oct Shift 3",
    "examDateLabel": "28 Oct 2026 · Shift 3",
    "question": "Through which group of Indian states does the River Kaveri flow?",
    "options": [
      "Madhya Pradesh, Maharashtra, and Gujarat",
      "Bihar, Odisha, and West Bengal",
      "Madhya Pradesh, Gujarat, and Rajasthan",
      "Karnataka, Kerala, and Tamil Nadu"
    ],
    "answer": 3,
    "explanation": "Originating at Talakaveri in Karnataka, the Kaveri river basin spans Karnataka, Kerala, and Tamil Nadu (along with Puducherry) before draining into the Bay of Bengal."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "Which BRICS nation uses the Ruble as its official currency?",
    "options": [
      "China",
      "India",
      "Russia",
      "South Africa"
    ],
    "answer": 2,
    "explanation": "Russia, a founding member of BRICS, uses the Russian Ruble (RUB) as its official currency."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "5OS3",
    "shiftLabel": "5 Oct Shift 3",
    "examDateLabel": "05 Oct 2026 · Shift 3",
    "question": "Which of the following is considered the largest river system among the Deccan rivers in India?",
    "options": [
      "Cauvery",
      "Krishna",
      "Godavari",
      "Mahanadi"
    ],
    "answer": 2,
    "explanation": "The Godavari (about 1,465 km long), originating at Trimbakeshwar in Nashik (Maharashtra), is the largest peninsular river system and is called 'Dakshin Ganga'."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "28OS3",
    "shiftLabel": "28 Oct Shift 3",
    "examDateLabel": "28 Oct 2026 · Shift 3",
    "question": "Which of the following crops is classified as a Rabi crop in the northern states of India?",
    "options": [
      "Rice",
      "Cotton",
      "Wheat",
      "Jowar"
    ],
    "answer": 2,
    "explanation": "Wheat is the premier Rabi crop of northern and northwestern India, sown in winter (October–December) and harvested in spring (March–April)."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "What is the main form of transportation that will be used within the IMEC (India-Middle East-Europe Economic Corridor) corridor?",
    "options": [
      "Air travel",
      "Maritime and Rail",
      "Solely road transport",
      "Solely space travel"
    ],
    "answer": 1,
    "explanation": "The India–Middle East–Europe Economic Corridor (IMEC) integrates maritime shipping routes with cross-border railway networks linking India, the Arabian Gulf, and Europe."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "The Mozambique Channel is located between which two places?",
    "options": [
      "Madagascar and Mozambique",
      "Indonesia and Malaysia",
      "Oman and Iran",
      "India and Sri Lanka"
    ],
    "answer": 0,
    "explanation": "The Mozambique Channel is an arm of the Indian Ocean lying between the island nation of Madagascar to the east and Mozambique on mainland Southeast Africa to the west."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Which planning approach is essential for ensuring sustainable development of heritage and tourism towns according to the Urban and Regional Development Plans Formulation and Implementation (URDPFI) Guidelines?",
    "options": [
      "Military zoning",
      "Carrying capacity evaluation",
      "Defence mapping",
      "Export regulation"
    ],
    "answer": 1,
    "explanation": "The URDPFI Guidelines emphasize carrying capacity evaluation for heritage, hill, and tourism towns to ensure visitor and infrastructure loads do not exceed ecological and civic limits."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "The highest amount of sugarcane is produced in:",
    "options": [
      "Uttar Pradesh",
      "Andhra Pradesh",
      "Haryana",
      "Punjab"
    ],
    "answer": 0,
    "explanation": "Uttar Pradesh is India's largest producer of sugarcane, benefiting from fertile Gangetic alluvial soils, canal/tubewell irrigation, and subtropical growing conditions."
  },
  {
    "topic": "Forests, Grasslands & National Parks",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_forests_grasslands_parks",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "Kuno National Park, which was visited by the President of India, Droupadi Murmu, in June 2026, is located in which state?",
    "options": [
      "Rajasthan",
      "Madhya Pradesh",
      "Andhra Pradesh",
      "Maharashtra"
    ],
    "answer": 1,
    "explanation": "Kuno National Park is located in Sheopur district of Madhya Pradesh and is famous as the primary reintroduction site for cheetahs under Project Cheetah."
  },
  {
    "topic": "Geomorphology & Landforms",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_geomorphology_landforms",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "Fill in the blank:\nThe point on the Earth's surface vertically above the 'Focus' (Hypocentre) where an earthquake originates is called the __________.",
    "options": [
      "Isocentre",
      "Epicenter",
      "Seismic Core",
      "Fault Plane"
    ],
    "answer": 1,
    "explanation": "The epicenter is the point on Earth's surface directly vertically above the underground earthquake focus (hypocenter), where seismic shaking is typically strongest."
  },
  {
    "topic": "Atmosphere, Winds, Ocean, Monsoon & Climate",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_atmosphere_winds_oceans_monsoon_climate",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "Fill in the blank:\nThe ________ effect describes the deflection of moving objects (like winds and ocean currents) to the right in the Northern Hemisphere due to Earth's rotation.",
    "options": [
      "Doppler",
      "Coriolis",
      "Greenhouse",
      "Tyndall"
    ],
    "answer": 1,
    "explanation": "Due to Earth's rotation, the Coriolis force deflects moving air masses and ocean currents to the right in the Northern Hemisphere and to the left in the Southern Hemisphere."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "5OS3",
    "shiftLabel": "5 Oct Shift 3",
    "examDateLabel": "05 Oct 2026 · Shift 3",
    "question": "If a region has a Net Sown Area (NSA) of 80,000 hectares and a Gross Cropped Area (GCA) of 120,000 hectares, what is the cropping intensity?",
    "options": [
      "125%",
      "150%",
      "160%",
      "180%"
    ],
    "answer": 1,
    "explanation": "Cropping Intensity $= \\frac{\\text{Gross Cropped Area}}{\\text{Net Sown Area}} \\times 100 = \\frac{120,000}{80,000} \\times 100 = 150\\%$."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "15OS1",
    "shiftLabel": "15 Oct Shift 1",
    "examDateLabel": "15 Oct 2026 · Shift 1",
    "question": "Which one of the following industries uses limestone as a principal raw material?",
    "options": [
      "Aluminium",
      "Cement",
      "Fertiliser",
      "Ferromanganese"
    ],
    "answer": 1,
    "explanation": "Limestone (calcium carbonate) is the principal raw material for the cement industry, combined with clay/shale and gypsum during clinker manufacturing."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "Which BRICS (Brazil, Russia, India, China, and South Africa) country has the strongest demographic advantage because of its large youthful population?",
    "options": [
      "China",
      "Russia",
      "Brazil",
      "India"
    ],
    "answer": 3,
    "explanation": "Among BRICS nations, India holds the strongest demographic dividend with the largest share of young, working-age population."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "24OS3",
    "shiftLabel": "24 Oct Shift 3",
    "examDateLabel": "24 Oct 2026 · Shift 3",
    "question": "Thimphu is the capital of:",
    "options": [
      "Sri Lanka",
      "Nepal",
      "Maldives",
      "Bhutan"
    ],
    "answer": 3,
    "explanation": "Thimphu is the capital and largest city of Bhutan, located in the western central valley of the country."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Which river in India is notorious for the frequent shifting of its course, often causing devastating floods in the state of Bihar?",
    "options": [
      "Ganga",
      "Kosi",
      "Damodar",
      "Brahmaputra"
    ],
    "answer": 1,
    "explanation": "The Kosi river carries heavy Himalayan silt and frequently shifts its braided channels across the North Bihar plains, earning it the title 'Sorrow of Bihar'."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "Which technology is primarily emphasized in the URDPFI (Urban and Regional Development Plans Formulation and Implementation) Guidelines for improving the speed and efficiency of urban planning and spatial analysis?",
    "options": [
      "Remote Sensing and GIS (Geographic Information System)",
      "Blockchain",
      "Robotics",
      "IoT (Internet of Things)"
    ],
    "answer": 0,
    "explanation": "The URDPFI Guidelines highlight Remote Sensing and Geographic Information Systems (GIS) for accurate base-mapping, land-use planning, and urban spatial monitoring."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "Which of the following population trends is most likely to occur in a region with a high birth rate and a rapidly declining death rate?",
    "options": [
      "Population stagnation",
      "Negative growth",
      "Population explosion",
      "Zero growth"
    ],
    "answer": 2,
    "explanation": "During Stage 2 of the Demographic Transition, death rates fall sharply due to better healthcare while birth rates remain high, causing rapid natural increase (population explosion)."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "Which of the following is reflected in the knowledge dimension of the Human Development Index (HDI)?",
    "options": [
      "Population growth",
      "Educational attainment",
      "Internet connectivity only",
      "Technological patents only"
    ],
    "answer": 1,
    "explanation": "The knowledge dimension of the Human Development Index (HDI) measures educational attainment using Mean Years of Schooling and Expected Years of Schooling."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "What does IMEC stand for?",
    "options": [
      "Indian Maritime Economic Council",
      "India-Middle East-Europe Economic Corridor",
      "International Monetary Economic Committee",
      "Indo-Mediterranean Export Corporation"
    ],
    "answer": 1,
    "explanation": "IMEC stands for the India–Middle East–Europe Economic Corridor, announced during the 2023 G20 New Delhi Summit to boost multimodal trade and clean-energy connectivity."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "Which of the two countries are separated by the 'Palk Strait'?",
    "options": [
      "India and China",
      "India and Sri Lanka",
      "Pakistan and China",
      "India and Nepal"
    ],
    "answer": 1,
    "explanation": "The Palk Strait is a narrow strait between Tamil Nadu (India) and the Mannar/Jaffna district of northern Sri Lanka, connecting the Bay of Bengal with the Palk Bay."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "Mortality, fertility, and migration together primarily determine which of the following characteristics of a population?",
    "options": [
      "Inflation trends and price levels",
      "Population size and composition",
      "Gross domestic product growth",
      "Fiscal stability and public expenditure"
    ],
    "answer": 1,
    "explanation": "Population size, growth rate, and age-sex composition are governed by three core demographic processes: fertility (births), mortality (deaths), and migration."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "What is the primary objective of smart mobility initiatives in smart cities?",
    "options": [
      "Increase road congestion and travel delays",
      "Improve the efficiency and safety of urban transport",
      "Reduce public transport usage and accessibility",
      "Promote private vehicles and discourage shared mobility"
    ],
    "answer": 1,
    "explanation": "Smart mobility leverages intelligent transport systems, multimodal transit, and digital traffic management to make urban movement safer, cleaner, and more efficient."
  },
  {
    "topic": "Transport",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_transport",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "The IMEC (India-Middle East-Europe Economic Corridor) project is designed to increase __________ between the participating nations.",
    "options": [
      "economic integration",
      "military alliances",
      "population exchanges",
      "cultural uniformity"
    ],
    "answer": 0,
    "explanation": "IMEC is designed to deepen economic integration across Asia, the Middle East, and Europe through faster freight transit, energy pipelines, and digital cables."
  },
  {
    "topic": "Soil, Agriculture & Mineral Resources",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_soil_agriculture_minerals",
    "shiftCode": "28OS3",
    "shiftLabel": "28 Oct Shift 3",
    "examDateLabel": "28 Oct 2026 · Shift 3",
    "question": "Which individual is widely known as the 'Father of the Green Revolution in India' and later served in leadership roles in international agricultural and food-security organizations?",
    "options": [
      "M.S. Swaminathan",
      "Norman Borlaug",
      "Verghese Kurien",
      "A. P. J. Abdul Kalam"
    ],
    "answer": 0,
    "explanation": "Dr. M.S. Swaminathan is hailed as the Father of the Green Revolution in India for leading the introduction and adaptation of high-yielding wheat and rice varieties in the 1960s."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "The Indian Ocean is significant for global:",
    "options": [
      "Air travel",
      "Trade routes",
      "Freshwater reserves",
      "Wildlife sanctuaries"
    ],
    "answer": 1,
    "explanation": "The Indian Ocean hosts vital global maritime chokepoints (Hormuz, Bab el-Mandeb, Malacca) carrying a major share of the world's oil and containerized trade routes."
  },
  {
    "topic": "Demographics",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_demographics",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "Literacy is considered essential for human development because it enables people to:",
    "options": [
      "Acquire industrial knowledge, skills, and awareness",
      "Acquire import related knowledge, skills, and awareness",
      "Acquire knowledge, skills, and awareness",
      "Acquire taxation related knowledge, skills, and awareness"
    ],
    "answer": 2,
    "explanation": "Literacy equips individuals with foundational reading, numeracy, skills, and civic awareness needed for lifelong learning and socioeconomic participation."
  },
  {
    "topic": "Solar System, Earth's Interior & World Geography",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_solar_earth_world",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "Which among the following is/are the motion(s) of the Earth:\n1. Revolution\n2. Rotation\n3. Reflection\nWhich of the given option is/are correct?",
    "options": [
      "1 and 2",
      "1 and 3",
      "3 only",
      "1, 2 and 3"
    ],
    "answer": 0,
    "explanation": "Earth undergoes two primary astronomical motions: rotation on its axis (causing day and night) and revolution around the Sun (causing seasons). Reflection is an optical phenomenon, not an Earth motion."
  },
  {
    "topic": "Northern Plains, Peninsular Plateau, Dams & Waterfalls",
    "subTopic": "Geography",
    "headingId": "geography",
    "targetQuizId": "default_ga_geo_northern_plains_peninsular_plateau_dams",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "Which of the following rivers flows through Pakistan and India?",
    "options": [
      "Indus River",
      "Ganges River",
      "Brahmaputra River",
      "Kabul River"
    ],
    "answer": 0,
    "explanation": "Originating near Lake Mansarovar in Tibet, the Indus River flows northwest through Ladakh (India) before entering Pakistan and emptying into the Arabian Sea."
  },
  {
    "topic": "Government Schemes & International Initiatives",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_govt_schemes_initiatives",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "Approximately how many Indians live in regions less than 1 meter above sea level, as per The Lancet?",
    "options": [
      "4 million",
      "8 million",
      "12 million",
      "18 million"
    ],
    "answer": 3,
    "explanation": "According to The Lancet Countdown on Health and Climate Change, approximately 18 million people in India live in low-lying coastal regions less than 1 meter above sea level, facing acute sea-level rise risks."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "Under the U.S. (United States) EPA (Environmental Protection Agency) Air Quality Index system, how is the overall Air Quality Index value for a day determined?",
    "options": [
      "By considering only the AQI (Air Quality Index)value for ozone",
      "By selecting the lowest AQI (Air Quality Index)value among the monitored pollutants",
      "By selecting the highest AQI (Air Quality Index)value among the monitored pollutants",
      "By calculating the average AQI (Air Quality Index)value of all monitored pollutants"
    ],
    "answer": 2,
    "explanation": "Under the US EPA Air Quality Index framework, the overall daily AQI is determined by the highest individual sub-index value among the monitored criteria pollutants."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "A region experiences rapid deforestation followed by irregular river flow, floods during monsoon, and drought afterward. Which ecological principle does this most strongly demonstrate?",
    "options": [
      "Competitive exclusion among species for water resources",
      "Ecological succession after water related disturbance",
      "Regulation of water flow within watersheds",
      "Stabilisation of energy pyramids in water based ecosystems"
    ],
    "answer": 2,
    "explanation": "Forest canopies and root systems slow surface runoff and promote groundwater recharge; deforestation disrupts watershed water-flow regulation, causing alternating monsoon floods and dry-season droughts."
  },
  {
    "topic": "Government Schemes & International Initiatives",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_govt_schemes_initiatives",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "Which of the following pollutants has only an annual National Ambient Air Quality Standard and is therefore not included in India's routine Air Quality Index (AQI) calculation?",
    "options": [
      "Ammonia (NH₃)",
      "Ozone (O₃)",
      "Carbon monoxide (CO)",
      "Benzene (C₆H₆)"
    ],
    "answer": 3,
    "explanation": "Under India's CPCB National Ambient Air Quality Standards (NAAQS 2009), Benzene ($\\text{C}_6\\text{H}_6$) has only an annual standard ($5\\ \\mu\\text{g/m}^3$) and is excluded from India's 8-pollutant National AQI (which includes $\\text{PM}_{10}, \\text{PM}_{2.5}, \\text{NO}_2, \\text{SO}_2, \\text{CO}, \\text{O}_3, \\text{NH}_3$, and $\\text{Pb}$). Note: Ammonia ($\\text{NH}_3$) has a 24-hour standard and IS part of India's AQI."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "What is the name of the system that provides location-specific air quality and weather forecasting?",
    "options": [
      "NAMASTE",
      "SAFAR",
      "VARSHA",
      "MAUSAM"
    ],
    "answer": 1,
    "explanation": "SAFAR (System of Air Quality and Weather Forecasting And Research), developed by IITM Pune under the Ministry of Earth Sciences, provides location-specific air quality and weather forecasts in Indian metros."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "What is a major challenge in accurately assessing the Air Quality Index (AQI) in remote areas?",
    "options": [
      "Inadequate monitoring equipment",
      "Difficulty in sensor calibration",
      "Limited accessibility for station maintenance",
      "Inconsistent data reporting"
    ],
    "answer": 0,
    "explanation": "Remote and rural regions lack dense continuous ambient air quality monitoring stations (CAAQMS), making real-time AQI measurement difficult."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "How many categories does the USA Air Quality Index (AQI) use to classify air quality?",
    "options": [
      "4",
      "5",
      "6",
      "8"
    ],
    "answer": 2,
    "explanation": "The US EPA AQI divides air quality into 6 colour-coded categories: Good, Moderate, Unhealthy for Sensitive Groups, Unhealthy, Very Unhealthy, and Hazardous."
  },
  {
    "topic": "Government Schemes & International Initiatives",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_govt_schemes_initiatives",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "Under India's National Air Quality Index framework, data for at least how many pollutants are required to calculate the Air Quality Index?",
    "options": [
      "Two pollutants",
      "Three pollutants",
      "Five pollutants",
      "Seven pollutants"
    ],
    "answer": 1,
    "explanation": "India's National AQI calculation requires measurement data for a minimum of 3 out of the 8 specified pollutants, of which at least one must be $\\text{PM}_{2.5}$ or $\\text{PM}_{10}$."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "24OS3",
    "shiftLabel": "24 Oct Shift 3",
    "examDateLabel": "24 Oct 2026 · Shift 3",
    "question": "Natural capital is often compared to money deposited in a bank. Which of the following best explains the implication of this analogy?",
    "options": [
      "Natural resources can always regenerate if managed by governments.",
      "Sustainable use means utilizing only the regenerative capacity of resources.",
      "Non-renewable resources are equivalent to fixed deposits.",
      "Economic growth depends entirely on resource extraction."
    ],
    "answer": 1,
    "explanation": "Treating natural capital like a bank account means living off the sustainable 'interest' (annual regenerative yield) without depleting the underlying ecological 'principal' (resource stock)."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "16OS2",
    "shiftLabel": "16 Oct Shift 2",
    "examDateLabel": "16 Oct 2026 · Shift 2",
    "question": "A wetland ecosystem is invaded by aquatic weeds after nutrient enrichment from fertilizers. Which sequence correctly describes the ecological process?",
    "options": [
      "Oxygen enrichment → fish proliferation → reduced decomposition → algal decline",
      "Nutrient loading → eutrophication → oxygen depletion → aquatic mortality",
      "Weed invasion → salinity increase → coral bleaching → reef degradation",
      "Nutrient reduction → increased decomposition → oxygen depletion → fish extinction"
    ],
    "answer": 1,
    "explanation": "Excess nitrogen and phosphorus runoff triggers nutrient loading, causing algal blooms (eutrophication); decomposition of dead algae depletes dissolved oxygen (hypoxia), resulting in fish and aquatic mortality."
  },
  {
    "topic": "Government Schemes & International Initiatives",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_govt_schemes_initiatives",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "According to India's National Air Quality Index classification, which category corresponds to an Air Quality Index (AQI) range of 301–400?",
    "options": [
      "Severe",
      "Moderate",
      "Very Poor",
      "Poor"
    ],
    "answer": 2,
    "explanation": "India's National AQI classifies 301–400 as 'Very Poor' (0–50 Good, 51–100 Satisfactory, 101–200 Moderate, 201–300 Poor, 301–400 Very Poor, 401–500 Severe)."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "Which species is considered an indicator of healthy Indian grassland ecosystems?",
    "options": [
      "Indian bullfrog",
      "Great Indian bustard",
      "Olive Ridley turtle",
      "Rock python"
    ],
    "answer": 1,
    "explanation": "The Great Indian Bustard (Critically Endangered) is a flagship indicator species of healthy, undisturbed arid and semi-arid grassland ecosystems in India."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "16OS2",
    "shiftLabel": "16 Oct Shift 2",
    "examDateLabel": "16 Oct 2026 · Shift 2",
    "question": "Which statement best distinguishes abiotic components from biotic components in an ecosystem?",
    "options": [
      "Soil bacteria are abiotic because they are microscopic.",
      "Organic compounds belong exclusively to biotic components.",
      "Temperature and topography affect species distribution.",
      "Producers are abiotic because they convert solar energy."
    ],
    "answer": 2,
    "explanation": "Abiotic factors (non-living elements such as temperature, rainfall, soil, and topography) directly govern where living (biotic) species can survive and thrive."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "15OS1",
    "shiftLabel": "15 Oct Shift 1",
    "examDateLabel": "15 Oct 2026 · Shift 1",
    "question": "The concept of \"secondary pollutants\" in the Air Quality Index (AQI) is best illustrated by:",
    "options": [
      "Direct emissions of particulate matter from industrial sources.",
      "Sulfur dioxide emitted from power plants.",
      "Ozone formed from the interaction of NOx and VOCs.",
      "Carbon monoxide from vehicle exhaust."
    ],
    "answer": 2,
    "explanation": "Ground-level ozone ($\\text{O}_3$) is a secondary pollutant—it is not emitted directly, but forms through photochemical reactions between nitrogen oxides ($\\text{NO}_x$) and volatile organic compounds (VOCs) in sunlight."
  },
  {
    "topic": "Government Schemes & International Initiatives",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_govt_schemes_initiatives",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "According to the Urban and Regional Development Plans Formulation and Implementation (URDPFI) Guidelines, 2014, which of the following concepts is associated with climate change mitigation?",
    "options": [
      "Compact Housing",
      "Green Building",
      "Vertical Zoning",
      "Transit Housing"
    ],
    "answer": 1,
    "explanation": "The URDPFI Guidelines (2014) promote Green Building norms (energy efficiency, water conservation, low-carbon materials) as a core urban climate-change mitigation strategy."
  },
  {
    "topic": "Government Schemes & International Initiatives",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_govt_schemes_initiatives",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "Which ecological goal is not a primary aim of the Aravalli Green Wall Initiative?",
    "options": [
      "Combat desertification",
      "Sequester atmospheric carbon",
      "Enhance groundwater recharge",
      "Promote monoculture farming"
    ],
    "answer": 3,
    "explanation": "The Aravalli Green Wall Initiative restores degraded land with native multi-species vegetation to combat desertification and recharge groundwater; promoting monoculture farming is contrary to its ecological goals."
  },
  {
    "topic": "Biodiversity & Conservation",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_biodiversity_conservation",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "Which statement best distinguishes ecosystem diversity from species diversity.",
    "options": [
      "Ecosystem diversity measures aquatic habitats and water-based processes.",
      "Species diversity includes different species and their relative abundance.",
      "Ecosystem diversity includes varied habitats and ecological processes.",
      "Species diversity is unrelated to ecological interactions and ecosystem functions."
    ],
    "answer": 2,
    "explanation": "While species diversity counts the variety of organisms, ecosystem diversity encompasses the broader variety of habitats, biological communities, and ecological processes across a landscape."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "In a pond ecosystem, pesticide exposure causes a substantial decline in the population of fish that help regulate aquatic insect populations. After some time, the mosquito population increases rapidly. What is the most likely ecological explanation for this increase?",
    "options": [
      "Reduced competition among mosquito larvae for aquatic resources",
      "Increased reproductive activity of mosquitoes due to pesticide exposure",
      "Reduced predation on mosquito larvae following the decline in fish population",
      "Decreased water temperature leading to greater mosquito survival"
    ],
    "answer": 2,
    "explanation": "Fish are natural predators of mosquito larvae; when pesticides wipe out pond fish, loss of top-down predation allows mosquito larvae populations to surge."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "23OS3",
    "shiftLabel": "23 Oct Shift 3",
    "examDateLabel": "23 Oct 2026 · Shift 3",
    "question": "Which plant is used as a bio-indicator to detect pollution from automobile exhaust?",
    "options": [
      "Tulsi",
      "Neem",
      "Lichen",
      "Lettuce"
    ],
    "answer": 2,
    "explanation": "Lichens are highly sensitive to air pollutants—especially sulphur dioxide ($\\text{SO}_2$) and vehicular exhaust—making them classic biological indicators of air quality."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "Which statement best describes the ecological importance of protozoa and zooplankton in aquatic ecosystems?",
    "options": [
      "They are top carnivores in aquatic ecosystems.",
      "They form the base of aquatic food chains.",
      "They are responsible for coral bleaching.",
      "They only exist in marine ecosystems."
    ],
    "answer": 1,
    "explanation": "Protozoa and zooplankton act as primary consumers grazing on phytoplankton, transferring energy to higher trophic levels and forming the foundation of aquatic food chains."
  },
  {
    "topic": "Government Schemes & International Initiatives",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_govt_schemes_initiatives",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "Under India's National Air Quality Index framework, at least one of the pollutants used for calculating Air Quality Index (AQI) must be which of the following?",
    "options": [
      "Ammonia (NH₃) or lead (Pb)",
      "Carbon monoxide (CO) or ozone (O₃)",
      "Sulphur dioxide (SO₂) or nitrogen dioxide (NO₂)",
      "Particulate matter (PM₂.₅) or particulate matter (PM₁₀)"
    ],
    "answer": 3,
    "explanation": "Under CPCB's National AQI rules, a valid AQI value requires at least 3 of the 8 pollutants, mandatorily including either $\\text{PM}_{2.5}$ or $\\text{PM}_{10}$."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "Which of the following best describes the primary ecological function of a food web within a natural habitat?",
    "options": [
      "It shows a series of branching lines of interconnected food chains",
      "It shows the seasonal migration routes of various animal species in a region",
      "It estimates the total biomass of producers present at a given trophic level",
      "It identifies the dominant predators that control the population sizes of other species"
    ],
    "answer": 0,
    "explanation": "A food web depicts a complex branching network of interconnected food chains, illustrating multiple feeding pathways and energy flow within an ecosystem."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "With reference to Earth's biosphere, consider the following statements and choose the correct option:\n1. Photosynthesis is the primary process responsible for oxygen production.\n2. Forests are the only natural source of oxygen on Earth.\n3. Marine ecosystems play a major role in maintaining atmospheric oxygen levels.\nWhich of the statements above is/are correct?",
    "options": [
      "Only 1",
      "1 and 3 are correct",
      "2 and 3 are correct",
      "1, 2 and 3 all are correct"
    ],
    "answer": 1,
    "explanation": "Statements 1 and 3 are correct: photosynthesis is Earth's primary oxygen-producing process, and marine ecosystems (phytoplankton) generate over half of global oxygen, so forests are NOT the only natural source (making statement 2 false)."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "Which of the following strategies is the most ecologically sustainable for long-term water-resource management?",
    "options": [
      "Mega-dam construction, river diversion, and centralised water storage.",
      "Groundwater extraction, deep-well expansion, and emergency pumping.",
      "Rainwater harvesting, afforestation, and local catchment management.",
      "Canal expansion, cash-crop irrigation, and increased water diversion."
    ],
    "answer": 2,
    "explanation": "Rainwater harvesting, afforestation, and local catchment restoration recharge aquifers naturally and preserve hydrological balance without ecological destruction."
  },
  {
    "topic": "Biodiversity & Conservation",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_biodiversity_conservation",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "In biodiversity conservation, why is the preservation of wild relatives of crop plants considered strategically important?",
    "options": [
      "They are aesthetically valuable tourist attractions.",
      "They reduce dependence on forests for timber.",
      "They provide useful genes for crop improvement.",
      "They stabilize marine food chains."
    ],
    "answer": 2,
    "explanation": "Crop wild relatives carry valuable genetic traits such as drought tolerance, pest resistance, and disease immunity that breeders use to strengthen cultivated crops."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "In Air Quality Index (AQI) health guidance, which type of outdoor activity is classified as heavy exertion?",
    "options": [
      "An intense activity that causes a person to breathe hard",
      "A light activity that causes little or no physical exertion",
      "A sedentary activity that involves sitting outdoors for an extended period",
      "An indoor activity that is performed exclusively inside a building"
    ],
    "answer": 0,
    "explanation": "In AQI health advisories, 'heavy exertion' refers to vigorous outdoor physical activity that causes rapid, deep breathing and higher inhalation of airborne pollutants."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "Which of the following is a significant environmental concern in the Indian Ocean?",
    "options": [
      "Melting polar ice caps",
      "Desertification",
      "Coral reef bleaching",
      "Deforestation"
    ],
    "answer": 2,
    "explanation": "Rising sea surface temperatures and ocean acidification in the Indian Ocean trigger widespread coral reef bleaching (expulsion of symbiotic zooxanthellae algae)."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "What does the term \"PM₂.₅\" mean in the context of air pollution?",
    "options": [
      "Particulate matter with a diameter of 2.5 millimeters",
      "Particulate matter with a diameter of 2.5 micrometers",
      "Particulate matter with a diameter of 3.5 millimeters",
      "Particulate matter with a diameter of 3.5 micrometers"
    ],
    "answer": 1,
    "explanation": "$\\text{PM}_{2.5}$ denotes fine inhalable particulate matter with an aerodynamic diameter of $2.5\\ \\mu\\text{m}$ (micrometers) or less, capable of penetrating deep into the lungs and bloodstream."
  },
  {
    "topic": "Biodiversity & Conservation",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_biodiversity_conservation",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Which of the following situations best demonstrates the \"option value\" of nature?",
    "options": [
      "Exploiting forests rapidly and prioritising short term economic gains.",
      "Establishing industries near wetlands and maximising employment opportunities.",
      "Conserving biodiversity and retaining its potential future benefits and uses.",
      "Replacing natural forests entirely and converting the land into agricultural plantations."
    ],
    "answer": 2,
    "explanation": "Option value refers to preserving biodiversity and ecosystems today so humanity retains the potential to discover unknown future benefits (such as new medicines or genetic resources)."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "Which of the following situations most clearly demonstrates environmental injustice?",
    "options": [
      "Urban communities depending on rivers while receiving adequate water supplies",
      "Tribal communities disproportionately displaced by dams despite limited benefits",
      "Increased hydropower generation in industrial regions",
      "Farming communities adopting drip irrigation to conserve water"
    ],
    "answer": 1,
    "explanation": "Environmental injustice occurs when marginalized groups—such as tribal communities displaced by large dams—bear disproportionate ecological and social costs while receiving minimal project benefits."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "Large-scale environmental degradation in modern societies resulted primarily from which of the following?",
    "options": [
      "Rejecting all forms of traditional environmental knowledge.",
      "Using technological innovations that produced no economic benefits.",
      "Economic growth was pursued without considering ecological consequences.",
      "Establishing wildlife sanctuaries that restricted industrial development."
    ],
    "answer": 2,
    "explanation": "Modern environmental degradation has largely stemmed from development models that prioritized rapid economic output without accounting for ecological limits and externalities."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Which of the following types of tourism is most directly promoted in India to support the conservation of cultural and natural heritage?",
    "options": [
      "Industrial tourism",
      "Adventure tourism",
      "Medical tourism",
      "Sustainable Tourism"
    ],
    "answer": 3,
    "explanation": "Sustainable tourism balances visitor activity with active preservation of biodiversity, local ecosystems, and cultural heritage for future generations."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "A region experiences deforestation, soil erosion, altered river flow, and local climate shifts. Which conclusion reflects the most integrated ecosystem perspective?",
    "options": [
      "Only the carbon cycle is affected.",
      "Ecosystem degradation disrupts interconnected cycles.",
      "Soil erosion occurs independently of biodiversity loss.",
      "Abiotic components recover instantly after disturbance."
    ],
    "answer": 1,
    "explanation": "Deforestation triggering erosion, altered hydrology, and microclimate shifts illustrates how degrading one component of an ecosystem cascades through interconnected natural cycles."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Under what condition can renewable natural resources become depleted?",
    "options": [
      "Renewable natural resources regenerate only through artificial means.",
      "Population growth has no effect on renewable natural resources.",
      "Human consumption of renewable natural resources may exceed their rate of natural regeneration.",
      "Renewable natural resources are immune to environmental degradation."
    ],
    "answer": 2,
    "explanation": "Even renewable resources (forests, groundwater, fisheries) become depleted whenever human extraction rates exceed their natural rate of regeneration."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "27OS3",
    "shiftLabel": "27 Oct Shift 3",
    "examDateLabel": "27 Oct 2026 · Shift 3",
    "question": "Which pollutant is primarily responsible for the formation of acid rain?",
    "options": [
      "Carbon dioxide",
      "Sulfur dioxide",
      "Methane",
      "Ozone"
    ],
    "answer": 1,
    "explanation": "Sulphur dioxide ($\\text{SO}_2$) and nitrogen oxides ($\\text{NO}_x$) react with atmospheric moisture to form sulphuric and nitric acids, falling as acid rain."
  },
  {
    "topic": "Biodiversity & Conservation",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_biodiversity_conservation",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "Which of the following conclusions can be inferred from India's traditional practices of respecting and conserving nature?",
    "options": [
      "Conservation in India is solely the responsibility of governments.",
      "Human survival in India is independent of ecosystem functioning.",
      "Environmental ethics are deeply rooted in Indian traditions.",
      "Urbanisation in India completely disconnects people from nature."
    ],
    "answer": 2,
    "explanation": "India's sacred groves, reverence for rivers, and community wildlife protection demonstrate that environmental ethics are deeply embedded in traditional Indian culture."
  },
  {
    "topic": "Biodiversity & Conservation",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_biodiversity_conservation",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "Which statement most accurately captures the relationship between biodiversity and human survival described?",
    "options": [
      "Biodiversity has aesthetic value but no economic importance.",
      "Human societies function independently of ecosystems.",
      "Biodiversity provides essential ecosystem services.",
      "Only domesticated species support human welfare."
    ],
    "answer": 2,
    "explanation": "Biodiversity underpins essential ecosystem services—clean air, water purification, pollination, nutrient cycling, and climate regulation—on which human survival directly depends."
  },
  {
    "topic": "Government Schemes & International Initiatives",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_govt_schemes_initiatives",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "What was the main goal of the Mangrove Co-Management Committee formed in Navghar under the climate resilience project?",
    "options": [
      "To promote seasonal fishing and crab collection",
      "To protect mangroves and revive local livelihoods",
      "To increase tourism in coastal Maharashtra",
      "To replace mangroves with modern aquaculture farms"
    ],
    "answer": 1,
    "explanation": "Formed under the Mangrove Conservation and Livelihood Generation programme in Maharashtra, the Navghar Mangrove Co-Management Committee conserves coastal mangroves while reviving sustainable local livelihoods."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "28OS3",
    "shiftLabel": "28 Oct Shift 3",
    "examDateLabel": "28 Oct 2026 · Shift 3",
    "question": "Which of the following best explains why ecosystems are considered interdependent systems?",
    "options": [
      "Every ecosystem contains equal numbers of organisms.",
      "Abiotic components function independently of living organisms.",
      "Disturbance in one environmental sphere affects the functioning of others.",
      "Ecosystems depend only on climatic conditions."
    ],
    "answer": 2,
    "explanation": "Because the atmosphere, hydrosphere, lithosphere, and biosphere are tightly linked, a disturbance in one sphere inevitably disrupts functioning across the others."
  },
  {
    "topic": "Biodiversity & Conservation",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_biodiversity_conservation",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "Which of the following is a major cause of amphibian decline in India?",
    "options": [
      "Expansion of natural wetlands and suitable habitats",
      "Habitat loss, climate change and environmental pollution",
      "Increased breeding habitats and resource availability",
      "Absence of invasive species and ecological competition"
    ],
    "answer": 1,
    "explanation": "Amphibians possess permeable skin and dual aquatic-terrestrial life cycles, making them acutely vulnerable to habitat loss, climate change, and chemical pollution."
  },
  {
    "topic": "Biodiversity & Conservation",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_biodiversity_conservation",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "Which statement best explains how biodiversity contributes to food security?",
    "options": [
      "Food security depends only on increasing fertilizer use.",
      "Conserving wild relatives of crops is essential for future agricultural resilience.",
      "Genetic diversity decreases agricultural adaptability.",
      "Protected areas have no role in food security."
    ],
    "answer": 1,
    "explanation": "Preserving crop wild relatives maintains the genetic reservoir needed to breed climate-resilient, disease-resistant crops, safeguarding long-term food security."
  },
  {
    "topic": "Biodiversity & Conservation",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_biodiversity_conservation",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "Why are pollinators such as insects, birds, and bats considered ecologically important?",
    "options": [
      "They are more economically valuable than entire forest ecosystems.",
      "They demonstrate the ecological interdependence between forests and agriculture.",
      "They are the primary species threatened by tourism.",
      "They directly support industrial manufacturing processes."
    ],
    "answer": 1,
    "explanation": "Wild pollinators (insects, birds, bats) depend on forest habitats and pollinate agricultural crops, directly linking forest health to agricultural productivity."
  },
  {
    "topic": "Biodiversity & Conservation",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_biodiversity_conservation",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "A prey population increases from 400 individuals to 600 individuals over one year. What is the percentage growth in the population during this period?",
    "options": [
      "25%",
      "33%",
      "60%",
      "50%"
    ],
    "answer": 3,
    "explanation": "Percentage growth $= \\frac{\\text{Final} - \\text{Initial}}{\\text{Initial}} \\times 100 = \\frac{600 - 400}{400} \\times 100 = \\frac{200}{400} \\times 100 = 50\\%$."
  },
  {
    "topic": "Basics of Environment",
    "subTopic": "Environment & Ecology",
    "headingId": "environment",
    "targetQuizId": "default_environment_basics",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "What is the primary purpose of the Air Quality Index (AQI)?",
    "options": [
      "Communicate earthquake predictions in simplified form",
      "Communicate soil fertility status in simplified form",
      "Communicate water contamination status in simplified form",
      "Communicate air quality status in simplified form"
    ],
    "answer": 3,
    "explanation": "The Air Quality Index (AQI) translates complex concentrations of multiple air pollutants into a single colour-coded number and health category for easy public understanding."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "A disciplinary authority conducting departmental arbitration proceedings records witness testimony and admits electronic evidence. One party argues that the Bharatiya Sakshya Adhiniyam 2023, in India automatically applies because evidence is being taken. Which of the following statements is legally correct?",
    "options": [
      "The Adhiniyam applies because all proceedings involving evidence are covered.",
      "The Adhiniyam applies only to criminal proceedings.",
      "The Adhiniyam does not apply to proceedings before an arbitrator.",
      "The Adhiniyam applies only if both parties consent."
    ],
    "answer": 2,
    "explanation": "Under Section 1(2) of the Bharatiya Sakshya Adhiniyam (BSA), 2023, the Act applies to all judicial proceedings in or before any Court, but expressly excludes affidavits presented to any Court/officer and proceedings before an arbitrator."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "During a trial, the court concludes that a fact is so highly probable that a prudent person would act on the assumption that it exists, although there is no absolute certainty. Under the Bharatiya Sakshya Adhiniyam 2023, in India such a fact is classified as:",
    "options": [
      "Disproved",
      "Not proved",
      "Proved",
      "Conclusive proof"
    ],
    "answer": 2,
    "explanation": "Under Section 2(1)(j) of the BSA, 2023, a fact is 'proved' when, after considering the matters before it, the Court either believes it to exist or considers its existence so probable that a prudent man ought to act upon the supposition that it exists."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "A Judicial Magistrate of First Class (JMFC) sentences an accused to three years' imprisonment (the maximum within his sentencing power) and a fine of ₹50,000. In default of payment of the fine, the court further directs that the accused shall undergo one year of imprisonment. Which of the following is most accurate under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "Valid, because default imprisonment is separate from substantive punishment.",
      "Invalid, because default imprisonment cannot exceed one-fourth of substantive imprisonment competence.",
      "Invalid, because a Magistrate First Class cannot award imprisonment once maximum substantive imprisonment is imposed.",
      "Valid only if approved by the Sessions Court."
    ],
    "answer": 1,
    "explanation": "Under Section 24(1)(b) of the BNSS, 2023, imprisonment awarded in default of fine cannot exceed one-fourth of the maximum term the Magistrate is competent to inflict. Since a JMFC's limit is 3 years, the default ceiling is 9 months, making a 1-year default sentence invalid."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "When did the British first accept, in principle, the demand for an Indian Constituent Assembly?",
    "options": [
      "August Offer (1940)",
      "Cripps Proposals (1942)",
      "Cabinet Mission (1946)",
      "Mountbatten Plan (1947)"
    ],
    "answer": 0,
    "explanation": "In the August Offer of 1940, Viceroy Lord Linlithgow accepted in principle for the first time that framing India's Constitution should primarily be the responsibility of Indians via a representative body after World War II."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "An offense is punishable with imprisonment up to two years only. The prosecution treats it as a warrant case because of the seriousness of the allegations. Which of the following is legally correct under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "It is a warrant case because seriousness determines classification.",
      "It is a summons case because punishment does not exceed two years.",
      "It becomes a warrant case if police file a charge sheet.",
      "The magistrate may classify it either way."
    ],
    "answer": 1,
    "explanation": "Under Sections 2(1)(x) and 2(1)(z) of the BNSS, 2023, a warrant-case relates to an offence punishable with death, life imprisonment, or imprisonment exceeding two years, whereas a summons-case relates to an offence not being a warrant-case (up to 2 years)."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "A sees B attempting to kidnap C into a vehicle. A shoots B dead to prevent the kidnapping. Which of the following is the strongest legal justification under the Bharatiya Nyaya Sanhita, 2023 in India?",
    "options": [
      "The act would be justified only if B were armed.",
      "The act exceeds private defence because kidnapping is not punishable by death.",
      "Private defence extends to death in kidnapping assaults.",
      "A may only use non-lethal force unless C is actually abducted."
    ],
    "answer": 2,
    "explanation": "Under Section 38(e) of the Bharatiya Nyaya Sanhita (BNS), 2023 (formerly Section 100 IPC), the right of private defence of the body extends to voluntarily causing death against an assault committed with the intention of kidnapping or abducting."
  },
  {
    "topic": "State Legislature & Local Government",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_state_legislature_local_gov",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "Under Article 3 of the Constitution of India, what is the time period within which the President must refer a Bill affecting the area, boundaries, or name of a State to the concerned State Legislature for its views?",
    "options": [
      "A constitutionally fixed period of six months",
      "A period specified by Parliament",
      "One session of the state legislature",
      "Such a period as the president may specify"
    ],
    "answer": 3,
    "explanation": "Under the proviso to Article 3 of the Constitution, before a Bill altering a State's area, boundaries, or name is introduced in Parliament, the President refers it to the concerned State Legislature to express its views within such period as specified in the reference (or extended by the President)."
  },
  {
    "topic": "State Legislature & Local Government",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_state_legislature_local_gov",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "Under which article of the Indian Constitution is it mandatory to constitute a District Planning Committee (DPC) in every State?",
    "options": [
      "Article 243ZA",
      "Article 243ZB",
      "Article 243ZC",
      "Article 243ZD"
    ],
    "answer": 3,
    "explanation": "Article 243ZD (inserted by the 74th Constitutional Amendment Act, 1992) mandates the constitution of a District Planning Committee in every district to consolidate plans prepared by Panchayats and Municipalities."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "A villager becomes aware of a planned offence falling under one of the categories listed in Section 33 of the Bharatiya Nyaya Sanhita, 2023 in India. He deliberately withholds the information and later contends that the prosecution must prove the absence of a reasonable excuse for such non-disclosure. Which of the following statements is legally correct?",
    "options": [
      "The prosecution must prove the absence of a reasonable excuse beyond reasonable doubt.",
      "The burden lies on the accused to prove a reasonable excuse for non-disclosure.",
      "Silence alone cannot attract legal consequences under BNSS (Bharatiya Nagarik Suraksha Sanhita).",
      "The burden shifts to the magistrate conducting the inquiry."
    ],
    "answer": 1,
    "explanation": "Under Section 33(1) of the BNSS, 2023 (formerly Section 39 CrPC; cited as BNS in the exam stem), any person aware of specified serious offences must inform the nearest Magistrate or police officer unless there is a reasonable excuse, and the burden of proving such reasonable excuse lies on the person so aware."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "Who was the first Chairman of the Union Public Service Commission (UPSC)?",
    "options": [
      "Rose Millian Bathew",
      "Ross Barker",
      "Manoj Soni",
      "Preeti Sudan"
    ],
    "answer": 1,
    "explanation": "Sir Ross Barker was appointed as the first Chairman of the Public Service Commission of India (precursor to UPSC) upon its establishment on 1 October 1926 under the Government of India Act, 1919."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Under which Article of the Indian Constitution deals with the ancillary powers of the Supreme Court?",
    "options": [
      "Article 140",
      "Article 141",
      "Article 142",
      "Article 145"
    ],
    "answer": 0,
    "explanation": "Article 140 empowers Parliament by law to confer on the Supreme Court such supplemental (ancillary) powers as are not inconsistent with the Constitution to enable it to exercise its jurisdiction more effectively."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "In which month was Pitt's India Act of 1784 passed?",
    "options": [
      "June",
      "August",
      "September",
      "March"
    ],
    "answer": 1,
    "explanation": "Pitt's India Act was enacted by the British Parliament in August 1784 (13 August 1784) to bring the East India Company's administration in India under closer control of the British Crown."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "16OS2",
    "shiftLabel": "16 Oct Shift 2",
    "examDateLabel": "16 Oct 2026 · Shift 2",
    "question": "A was earlier convicted under Chapter XVII with imprisonment for 4 years. After release, A again commits another offence under the same chapter punishable with imprisonment for 4 years. Which of the following is legally correct under the Bharatiya Nyaya Sanhita, 2023 in India?",
    "options": [
      "A must necessarily be sentenced to life imprisonment.",
      "A cannot be sentenced beyond 4 years because punishment cannot exceed that prescribed for the offence.",
      "A becomes liable to either life imprisonment or imprisonment up to 10 years.",
      "The previous conviction is irrelevant unless both offences are identical."
    ],
    "answer": 2,
    "explanation": "Under Section 13 of the BNS, 2023 (formerly Section 75 IPC), a person previously convicted of specified offences (Chapters XII or XVII) punishable with 3 years or more who commits a subsequent offence is liable to imprisonment for life or imprisonment up to 10 years."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "24OS3",
    "shiftLabel": "24 Oct Shift 3",
    "examDateLabel": "24 Oct 2026 · Shift 3",
    "question": "In a dispute over whether villagers have a right to use a pond, the court considers the following:\n(i) testimony of elderly villagers\n(ii) written government notification denying such right Which is legally correct under Section 42 of the Bharatiya Sakshya Adhiniyam, 2023, in India?",
    "options": [
      "Only government notification is relevant.",
      "Only elderly villagers' opinions are relevant.",
      "Both are irrelevant because customs cannot be proved by opinion.",
      "Elderly villagers' opinions are relevant as they likely know the custom."
    ],
    "answer": 3,
    "explanation": "Under Section 42 of the BSA, 2023 (formerly Section 48 IEA), when the Court must form an opinion as to the existence of any general custom or right, the opinions of persons who would be likely to know of its existence are relevant."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "Which article of the Indian Constitution empowers Parliament to determine the salaries and allowances of its members?",
    "options": [
      "Article 102",
      "Article 104",
      "Article 106",
      "Article 108"
    ],
    "answer": 2,
    "explanation": "Article 106 provides that Members of either House of Parliament shall receive such salaries and allowances as may from time to time be determined by Parliament by law."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "23OS3",
    "shiftLabel": "23 Oct Shift 3",
    "examDateLabel": "23 Oct 2026 · Shift 3",
    "question": "The Supreme Court's decision in Supriyo v. Union of India (2023) concerned:",
    "options": [
      "Data protection and privacy",
      "Same-sex marriage",
      "Electoral funding",
      "Article 370"
    ],
    "answer": 1,
    "explanation": "In Supriyo @ Supriya Chakraborty v. Union of India (October 2023), a five-judge Constitution Bench of the Supreme Court examined petitions seeking legal recognition of same-sex marriage under the Special Marriage Act, 1954."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "A police officer receives a warrant to arrest \"R\". After conducting a reasonable inquiry and acting in good faith, he arrests S, believing S to be R. Later it is discovered that S was entirely innocent, and the warrant never applied to him. Which of the following is the most accurate legal position under the Bharatiya Nyaya Sanhita, 2023 in India?",
    "options": [
      "The officer is liable because wrongful arrest always constitutes an offence.",
      "The officer is protected only if the court issuing the warrant has jurisdiction.",
      "The officer is protected because of a mistake of fact made in good faith.",
      "The officer is liable because identity mistakes are mistakes of law."
    ],
    "answer": 2,
    "explanation": "Under Section 14 of the BNS, 2023 (formerly Section 76 IPC), nothing is an offence if done by a person who is bound by law—or by mistake of fact in good faith believes himself bound by law—to do it (e.g., an officer arresting Y in good faith believing Y to be Z after due inquiry)."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "16OS2",
    "shiftLabel": "16 Oct Shift 2",
    "examDateLabel": "16 Oct 2026 · Shift 2",
    "question": "A statute authorizes a \"magistrate\" to suspend licences for public safety reasons. The function is purely administrative and involves no adjudication of guilt or appreciation of evidence. Under Section 3 of the Bharatiya Nagarik Suraksha Sanhita, 2023 in India, who should ordinarily exercise this power?",
    "options": [
      "Judicial magistrate only",
      "Executive magistrate only",
      "High Court",
      "Police Commissioner automatically"
    ],
    "answer": 1,
    "explanation": "Under Section 3(3)(a) of the BNSS, 2023, where a Magistrate's functions are administrative or executive in nature—such as granting, suspending, or cancelling a licence without appreciating evidence—they are exercisable by an Executive Magistrate."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "Which Article of the Indian Constitution prohibits Parliament from discussing the conduct of a Supreme Court or High Court judge in the discharge of their duties?",
    "options": [
      "Article 119",
      "Article 120",
      "Article 121",
      "Article 122"
    ],
    "answer": 2,
    "explanation": "Article 121 bars any discussion in Parliament regarding the conduct of any Judge of the Supreme Court or a High Court in the discharge of duties, except upon a motion for presenting an address to the President for the Judge's removal."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "A Sessions Judge sentences an accused to death. Before the sentence is confirmed by the High Court, the convict files an appeal, contending that the sentence is already executable because a Sessions Judge is empowered to pass \"any sentence authorized by law.\" Which of the following is correct under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "Correct, because session judges possess complete sentencing authority.",
      "Incorrect, because High Court must confirm all death sentences.",
      "Correct only if the offense is against the state.",
      "Incorrect only when the trial was conducted by an additional sessions judge."
    ],
    "answer": 1,
    "explanation": "Under Section 22(2) and Section 407 of the BNSS, 2023, a Sessions Judge or Additional Sessions Judge may pass any sentence authorised by law, but any sentence of death passed by them is subject to confirmation by the High Court."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "During whose viceroyalty was the portfolio system introduced in British India?",
    "options": [
      "Lord Canning",
      "Lord Mayo",
      "Lord Ripon",
      "Lord Curzon"
    ],
    "answer": 0,
    "explanation": "Lord Canning introduced the portfolio system in 1859 (later given statutory recognition by the Indian Councils Act, 1861), placing individual Executive Council members in charge of specific government departments."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Which Article of the Indian Constitution states that the validity of proceedings in Parliament cannot be questioned in any court?",
    "options": [
      "Article 110",
      "Article 120",
      "Article 121",
      "Article 122"
    ],
    "answer": 3,
    "explanation": "Article 122 prohibits courts from inquiring into the validity of any proceedings in Parliament on the ground of any alleged irregularity of procedure."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "According to the Bharatiya Sakshya Adhiniyam (BSA), which of the following principles regarding conclusive proof is TRUE?",
    "options": [
      "It requires two eyewitnesses",
      "It applies only in civil cases",
      "It is final and cannot be disputed in court",
      "It can be rebutted by expert testimony"
    ],
    "answer": 2,
    "explanation": "Under Section 2(1)(b) of the BSA, 2023, when one fact is declared by the Act to be 'conclusive proof' of another, the Court must regard that other fact as proved and shall not allow evidence to disprove it."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "How many members constituted the Board of Control under Pitt's India Act?",
    "options": [
      "Four members",
      "Five members",
      "Six members",
      "Seven members"
    ],
    "answer": 2,
    "explanation": "Pitt's India Act of 1784 established a six-member Board of Control (comprising the Chancellor of the Exchequer, a Secretary of State, and four Privy Councillors) to supervise the East India Company's political and administrative affairs."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "What does the Bharatiya Nagarik Suraksha Sanhita (BNSS), prescribe regarding \"mercy petitions\" in death sentence cases?",
    "options": [
      "No mercy petitions allowed post-trial",
      "The President alone decides without input from states",
      "Multiple petitions allowed across jurisdictions",
      "Clear timelines for filing and disposal"
    ],
    "answer": 3,
    "explanation": "Section 472 of the BNSS, 2023 introduces strict statutory timelines for filing mercy petitions in death sentence cases (30 days to the Governor / 60 days to the President after communication of dismissal of appeal/SLP) to curb undue delays."
  },
  {
    "topic": "Making, Features, Preamble & Sources of the Constitution",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_making_features_preamble",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "Under which Article of the Indian Constitution can the Union government issue directions to States in certain matters?",
    "options": [
      "Article 250",
      "Article 254",
      "Article 256",
      "Article 258"
    ],
    "answer": 2,
    "explanation": "Article 256 obligates every State to exercise its executive power to ensure compliance with laws made by Parliament and empowers the Union to issue necessary directions to a State for that purpose."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "Consider the following statements:\n1. India is a federal state as it has a written constitution.\n2. The term 'quasi-federal' was used by K.C. Wheare to describe India's federalism.\nWhich of the statements is/are correct?",
    "options": [
      "Only 1",
      "Only 2",
      "Both 1 and 2",
      "Neither 1 nor 2"
    ],
    "answer": 1,
    "explanation": "Only Statement 2 is correct: K.C. Wheare famously termed the Indian Constitution 'quasi-federal'. Statement 1 is incorrect because a written constitution alone does not make a state federal (several unitary states have written constitutions, and Article 1 describes India as a 'Union of States')."
  },
  {
    "topic": "Making, Features, Preamble & Sources of the Constitution",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_making_features_preamble",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "Under the Constitution of India, in which list of the Seventh Schedule does \"Public Order\" fall?",
    "options": [
      "Residuary powers",
      "Concurrent List",
      "State List",
      "Union List"
    ],
    "answer": 2,
    "explanation": "'Public Order' (excluding use of naval, military, or air forces of the Union) is listed under Entry 1 of List II (State List) in the Seventh Schedule of the Constitution."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "28OS3",
    "shiftLabel": "28 Oct Shift 3",
    "examDateLabel": "28 Oct 2026 · Shift 3",
    "question": "The colonial approach to personal laws in India was primarily based on:",
    "options": [
      "Codification of uniform civil laws for all communities",
      "Complete absence of legal intervention in society",
      "Non-interference in religious personal laws",
      "Abolition of customary practices"
    ],
    "answer": 2,
    "explanation": "Beginning with Warren Hastings' Judicial Plan of 1772 and reiterated in Queen Victoria's Proclamation of 1858, British colonial policy generally avoided codifying religious personal laws, applying Hindu and Islamic laws to family and succession matters."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "10OS2",
    "shiftLabel": "10 Oct Shift 2",
    "examDateLabel": "10 Oct 2026 · Shift 2",
    "question": "Under the provisions of the Bharatiya Sakshya Adhiniyam 2023 in India, A is accused of committing a crime in Bengaluru. The defence proves that A was in Delhi at the exact time of commission of the crime. This fact is:",
    "options": [
      "Relevant as a fact forming part of the same transaction",
      "Relevant as an exception under Section 10",
      "Relevant because it is inconsistent with the fact in issue.",
      "Irrelevant unless corroborated by confession"
    ],
    "answer": 2,
    "explanation": "Under Section 9 of the BSA, 2023 (formerly Section 11 IEA, 'plea of alibi'), facts not otherwise relevant become relevant if they are inconsistent with any fact in issue or relevant fact—such as the accused being in another city at the time of the crime."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "28OS3",
    "shiftLabel": "28 Oct Shift 3",
    "examDateLabel": "28 Oct 2026 · Shift 3",
    "question": "Which provision of the Regulating Act of 1773 was later found inadequate and led to the passing of the Amending Act of 1781?",
    "options": [
      "Creation of Governor-General's office",
      "Establishment of Supreme Court jurisdiction",
      "Abolition of Company trade",
      "Introduction of local self-government"
    ],
    "answer": 1,
    "explanation": "The Amending Act of 1781 (Act of Settlement) rectified defects in the Regulating Act of 1773 by clearly demarcating the Supreme Court's jurisdiction at Calcutta and exempting the Governor-General, Council, and revenue matters from its control."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "Under Article 358 of the Indian Constitution, the suspension of Article 19 during a National Emergency operates only when the Emergency is proclaimed on which ground?",
    "options": [
      "External aggression or war",
      "Financial instability or economic crisis",
      "Constitutional breakdown or failure of governance",
      "Armed rebellion or internal disturbance"
    ],
    "answer": 0,
    "explanation": "Under Article 358 (as amended by the 44th Amendment Act, 1978), Fundamental Rights under Article 19 are automatically suspended only when a National Emergency is declared on grounds of war or external aggression—not armed rebellion."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "A prosecution relates to an offence punishable with imprisonment for life. Which authority under the Directorate of Prosecution has the primary statutory duty to monitor such cases and advise on filing appeals under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "Assistant Director of Prosecution",
      "Deputy Director of Prosecution",
      "Director of Prosecution",
      "District Magistrate"
    ],
    "answer": 2,
    "explanation": "Under Section 20(7) of the BNSS, 2023, the Director of Prosecution is specifically tasked with monitoring cases involving offences punishable with 10 years or more, life imprisonment, or death, and advising on filing appeals."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "At trial, the defendant admits liability in written pleadings but later attempts to withdraw the admission. The plaintiff argues that no further evidence is required. What is the correct legal position under the Bharatiya Sakshya Adhiniyam, 2023, in India?",
    "options": [
      "Admission is conclusive and cannot be ignored.",
      "The court is bound by admission and cannot require proof.",
      "The court may still require proof despite admission.",
      "Admission is irrelevant unless repeated in court orally."
    ],
    "answer": 2,
    "explanation": "Under the proviso to Section 53 of the BSA, 2023 (formerly Section 58 IEA), while admitted facts generally need not be proved, the Court retains discretion to require admitted facts to be proved otherwise than by such admissions."
  },
  {
    "topic": "Union Territory & Citizenship",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_territory_citizenship",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "In the Constitution of India, what does the phrase \"Union of States\" signify?",
    "options": [
      "India follows a presidential form of government.",
      "Complete unitary system.",
      "States created the Union.",
      "Federation is not the result of an agreement among states."
    ],
    "answer": 3,
    "explanation": "Dr. B.R. Ambedkar explained in the Constituent Assembly that India was termed a 'Union of States' (Article 1) because the Indian federation is not the result of an agreement among states and no state has the right to secede."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "The power of the Supreme Court of India to pass orders for doing \"complete justice\" is provided under which Article of the Constitution of India?",
    "options": [
      "Article 136",
      "Article 137",
      "Article 141",
      "Article 142"
    ],
    "answer": 3,
    "explanation": "Article 142 empowers the Supreme Court, in the exercise of its jurisdiction, to pass such decree or make such order as is necessary for doing 'complete justice' in any cause or matter pending before it."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "A is accused of robbery. Immediately after the incident, A runs away, and a witness hears someone shouting, \"The robber escaped.\" Which of the following statements is correct under the Bharatiya Sakshya Adhiniyam, 2023 in India?",
    "options": [
      "The shout is irrelevant hearsay.",
      "The shout and flight are irrelevant because they are not facts in issue.",
      "The shout is relevant only as confession.",
      "Both are relevant as conduct under Section 6"
    ],
    "answer": 3,
    "explanation": "Under Section 6 of the BSA, 2023 (formerly Section 8 IEA), subsequent conduct of a party—such as fleeing immediately upon hearing of a police investigation—and statements accompanying and explaining that conduct are relevant."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "Which Article of the Indian Constitution specifies that a law for the abolition or creation of a Legislative Council is not to be treated as a formal amendment under Article 368?",
    "options": [
      "Article 167",
      "Article 172(1)",
      "Article 165(1)",
      "Article 169(3)"
    ],
    "answer": 3,
    "explanation": "Article 169(3) expressly declares that a parliamentary law providing for the abolition or creation of a State Legislative Council shall not be deemed an amendment of the Constitution for the purposes of Article 368."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "Which Article of the Indian Constitution specifies the languages to be used for transacting business in Parliament?",
    "options": [
      "Article 110",
      "Article 120",
      "Article 121",
      "Article 122"
    ],
    "answer": 1,
    "explanation": "Article 120 governs the language to be used in Parliament (Hindi or English, with the presiding officer empowered to permit a member to address the House in their mother tongue)."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "What is the specific ground for the removal of a Supreme Court Judge under Article 124(4) of the Indian Constitution?",
    "options": [
      "Violation of the Constitution or conviction for a criminal offence",
      "Proved misbehaviour or permanent incapacity",
      "Failure to maintain judicial records",
      "Accepting an office of profit"
    ],
    "answer": 1,
    "explanation": "Under Article 124(4), a Supreme Court Judge can be removed by the President only after an address by both Houses of Parliament passed by special majority on grounds of 'proved misbehaviour or incapacity'."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "What is the subject matter of Article 126 of the Indian Constitution?",
    "options": [
      "Appointment of Supreme Court judges",
      "Powers of the Chief Justice of India",
      "Appointment of Acting Chief Justice",
      "Retirement of judges of the Supreme Court"
    ],
    "answer": 2,
    "explanation": "Article 126 authorizes the President to appoint one of the other Judges of the Supreme Court as Acting Chief Justice of India when the office of CJI is vacant or the CJI is unable to perform duties."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "24OS3",
    "shiftLabel": "24 Oct Shift 3",
    "examDateLabel": "24 Oct 2026 · Shift 3",
    "question": "The Cabinet Mission Plan of 1946, while rejecting an outright separate state of Pakistan, instead proposed which alternative constitutional arrangement?",
    "options": [
      "A loose three-tier federal structure with grouped provinces",
      "Complete Dominion status without any partition",
      "Continuation of separate electorates indefinitely",
      "A unitary state with no provincial powers at all"
    ],
    "answer": 0,
    "explanation": "The Cabinet Mission Plan (1946) rejected partition and proposed a loose three-tier federal Union (Centre limited to defence, foreign affairs, and communications; provincial groups A, B, and C; and individual provinces)."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "In India, a law made by Parliament under Article 249 on a subject in the State List remains in force:",
    "options": [
      "Permanently unless repealed by Parliament",
      "Only during the validity of the Rajya Sabha resolution",
      "For six months after the resolution ceases to be in force",
      "Till the concerned state legislature repeals it"
    ],
    "answer": 2,
    "explanation": "Under Article 249(2), a law enacted by Parliament on a State List matter in the national interest ceases to have effect on the expiration of six months after the Rajya Sabha resolution ceases to be in force."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "The office of sessions judge in a sessions division suddenly becomes vacant. An urgent bail application is pending. There is no additional sessions judge available in that division. Who may legally dispose of the application under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "Only the High Court",
      "Chief Judicial Magistrate",
      "Executive Magistrate",
      "District Magistrate"
    ],
    "answer": 1,
    "explanation": "Under Section 8(7) of the BNSS, 2023, when the Sessions Judge's office is vacant and no Additional Sessions Judge is available, an urgent application may be disposed of by the Chief Judicial Magistrate (CJM)."
  },
  {
    "topic": "State Legislature & Local Government",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_state_legislature_local_gov",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "What must the Legislative Assembly do, according to Article 178 of the Indian Constitution, if the office of the Speaker or Deputy Speaker becomes vacant?",
    "options": [
      "Request the Governor to appoint a temporary officer",
      "Leave the post vacant until the next general election",
      "Choose another Assembly member to fill the vacancy",
      "Transfer the duties to the Chairman of the Council"
    ],
    "answer": 2,
    "explanation": "Article 178 mandates that every State Legislative Assembly shall choose two of its members to be Speaker and Deputy Speaker, and choose another member whenever either office becomes vacant."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "In a murder trial, A claims that at the time of the act he was incapable of understanding the nature of his conduct due to unsoundness of mind. Which category does this circumstance primarily fall under the Bharatiya Nyaya Sanhita, 2023 in India?",
    "options": [
      "Relevant fact only",
      "Fact in issue",
      "Documentary evidence",
      "Conclusive proof"
    ],
    "answer": 1,
    "explanation": "Under Section 2(1)(g) of the BSA, 2023 (cited as BNS in the exam stem), any fact from which, either by itself or in connection with other facts, the existence or extent of any right or liability necessarily follows—such as whether A suffered unsoundness of mind at the time of killing B—is a 'fact in issue'."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "Which of the following best describes the political consequence of the Supreme Court of India's judgment in the Shah Bano case (1985)?",
    "options": [
      "Strengthening of judicial independence",
      "Weakening of minority identity politics",
      "Electoral backlash leading to legislative reversal of the judgment",
      "Abolition of criminal maintenance laws"
    ],
    "answer": 2,
    "explanation": "Following the Supreme Court's 1985 Shah Bano judgment granting maintenance under Section 125 CrPC, political pressure led Parliament to enact the Muslim Women (Protection of Rights on Divorce) Act, 1986, overriding the ruling."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "A statute declares that registration of a document shall be \"conclusive proof\" of its execution. During trial, the opposing party seeks to adduce oral evidence denying execution despite the document being duly registered. What should the court do under the Bharatiya Sakshya Adhiniyam, 2023?",
    "options": [
      "Allow rebuttal because every presumption is rebuttable.",
      "Reject the evidence because conclusive proof bars disproving evidence.",
      "Treat the matter as merely \"may presume.\"",
      "Permit rebuttal only through documentary evidence."
    ],
    "answer": 1,
    "explanation": "Under Section 2(1)(b) of the BSA, 2023, when a statute declares a fact to be 'conclusive proof' of another, the Court must treat the latter as proved and bar any evidence to disprove it."
  },
  {
    "topic": "Constitutional & Non-Constitutional Bodies",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_bodies",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "In India, which Article of the Constitution empowers Parliament to exclude the jurisdiction of the Supreme Court in matters relating to inter-State water disputes?",
    "options": [
      "Article 262",
      "Article 263",
      "Article 356",
      "Article 131"
    ],
    "answer": 0,
    "explanation": "Article 262 empowers Parliament to provide by law for the adjudication of inter-state river water disputes and to bar the Supreme Court or any other court from exercising jurisdiction over such disputes."
  },
  {
    "topic": "State Legislature & Local Government",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_state_legislature_local_gov",
    "shiftCode": "23OS3",
    "shiftLabel": "23 Oct Shift 3",
    "examDateLabel": "23 Oct 2026 · Shift 3",
    "question": "Name of the tribal panchayat in Kerala?",
    "options": [
      "Attappady",
      "Sholayur",
      "Edamalakkudy",
      "Amboori"
    ],
    "answer": 2,
    "explanation": "Edamalakkudy in Idukki district, created in 2010 for the Muthuvan tribal community, is Kerala's first and only tribal Gram Panchayat."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "Who among the following is the longest serving Prime Minister of India?",
    "options": [
      "Manmohan Singh",
      "Jawaharlal Nehru",
      "Narendra Modi",
      "Indira Gandhi"
    ],
    "answer": 1,
    "explanation": "Jawaharlal Nehru served as India's first Prime Minister from 15 August 1947 to 27 May 1964 (16 years and 286 days), making him the longest-serving Prime Minister in Indian history."
  },
  {
    "topic": "Constitutional & Non-Constitutional Bodies",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_bodies",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "The power of superintendence and control of elections is vested in which Article?",
    "options": [
      "Article 324 of the Indian Constitution",
      "Article 325 of the Indian Constitution",
      "Article 326 of the Indian Constitution",
      "Article 327 of the Indian Constitution"
    ],
    "answer": 0,
    "explanation": "Article 324 vests the superintendence, direction, and control of the preparation of electoral rolls and the conduct of elections to Parliament, State Legislatures, President, and Vice-President in the Election Commission of India."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "A attacks Z under grave and sudden provocation, reducing the offence to culpable homicide not amounting to murder. B, who secretly hated Z and was not provoked, joins A and intentionally helps kill Z. What is the correct legal position under Section 3(9) of the Bharatiya Nyaya Sanhita, 2023 in India?",
    "options": [
      "Both A and B are guilty only of culpable homicide.",
      "Both A and B are guilty of murder because they acted together.",
      "A is guilty of culpable homicide, while B is guilty of murder.",
      "A is innocent due to provocation, while B alone is guilty of murder."
    ],
    "answer": 2,
    "explanation": "Under Section 3(9) of the BNS, 2023 (formerly Section 38 IPC), persons jointly engaged in a criminal act may be guilty of different offences depending on their individual intent/state of mind: A acting under grave and sudden provocation commits culpable homicide not amounting to murder, whereas B acting with premeditated malice commits murder."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "10OS2",
    "shiftLabel": "10 Oct Shift 2",
    "examDateLabel": "10 Oct 2026 · Shift 2",
    "question": "A Judicial Magistrate who was exercising jurisdiction throughout District A is transferred to an equivalent post in another area within the same State. No fresh order conferring judicial powers is issued after the transfer. Can the Magistrate continue to exercise the same judicial powers under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "No, because fresh conferment is mandatory after every transfer.",
      "Yes, unless the high court or state government directs otherwise.",
      "Yes, but only for administrative powers, not judicial powers.",
      "No, because powers lapse automatically upon transfer."
    ],
    "answer": 1,
    "explanation": "Under Section 29 of the BNSS, 2023 (formerly Section 35 CrPC), when an officer with powers under the Sanhita is transferred to an equal or higher office of the same nature within the same State, those powers continue unless the High Court or State Government directs otherwise."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "What major administrative change was introduced by the Charter Act of 1853?",
    "options": [
      "Created provincial assemblies with elected Indian members",
      "Introduced bicameral legislature in British India",
      "Separated legislative and executive functions of the Council",
      "Gave voting rights to landed Indians"
    ],
    "answer": 2,
    "explanation": "The Charter Act of 1853 separated, for the first time, the legislative and executive functions of the Governor-General's Council by adding six new legislative councillors (Indian Central Legislative Council)."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "23OS3",
    "shiftLabel": "23 Oct Shift 3",
    "examDateLabel": "23 Oct 2026 · Shift 3",
    "question": "________ was the first Comptroller and Auditor General of India.",
    "options": [
      "Rajendra Prasad",
      "V. Narahari Rao",
      "George Mathai",
      "Vilasrao Deshmukh"
    ],
    "answer": 1,
    "explanation": "V. Narahari Rao served as the first Comptroller and Auditor General (CAG) of independent India from 1948 to 1954."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "16OS3",
    "shiftLabel": "16 Oct Shift 3",
    "examDateLabel": "16 Oct 2026 · Shift 3",
    "question": "Consider the following statements:\n1.As per Article 343 of the Indian Constitution, the Hindi language, written in the Devanagari script, is recognised as the \"official language of the Central Government\".\n2. The Constitution permits the continuation of English for official purposes indefinitely and does not mention any Commission or Committee on Official Language.\nWhich of the above statements is/are correct?",
    "options": [
      "Only 1",
      "Only 2",
      "Both 1 and 2",
      "Neither 1 nor 2"
    ],
    "answer": 0,
    "explanation": "Only Statement 1 is correct: Article 343(1) designates Hindi in Devanagari script as the official language of the Union. Statement 2 is false because Article 344 explicitly provides for a Commission and Parliamentary Committee to review the progressive use of Hindi."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "16OS3",
    "shiftLabel": "16 Oct Shift 3",
    "examDateLabel": "16 Oct 2026 · Shift 3",
    "question": "Which Amendment transferred education from the State List to the Concurrent List?",
    "options": [
      "42nd Amendment",
      "44th Amendment",
      "73rd Amendment",
      "86th Amendment"
    ],
    "answer": 0,
    "explanation": "The 42nd Constitutional Amendment Act, 1976 transferred five subjects—including Education, Forests, Weights & Measures, Protection of Wild Animals & Birds, and Administration of Justice—from the State List to the Concurrent List."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "What is the difference between a bailable and non-bailable offence under BNSS?",
    "options": [
      "Non-bailable offences can be compounded by the police",
      "Bailable offences are not punishable",
      "Bailable offences are listed in the First Schedule",
      "Non-bailable offences can be granted bail by any officer"
    ],
    "answer": 2,
    "explanation": "Under Section 2(1)(c) of the BNSS, 2023, a 'bailable offence' is one shown as bailable in the First Schedule or made bailable by any other law in force, where bail can be claimed as a matter of right."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "By which Constitutional Amendment Act was Article 246A inserted into the Constitution of India?",
    "options": [
      "100th Constitutional Amendment Act, 2015",
      "101st Constitutional Amendment Act, 2016",
      "102nd Constitutional Amendment Act, 2018",
      "103rd Constitutional Amendment Act, 2019"
    ],
    "answer": 1,
    "explanation": "Article 246A, granting simultaneous legislative power to Parliament and State Legislatures to make laws with respect to Goods and Services Tax (GST), was inserted by the 101st Constitutional Amendment Act, 2016."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "Consider the following statements regarding the Charter Acts passed by the British Parliament and choose the correct option:\n1. The Charter Act of 1813 completely ended the East India Company's trade monopoly in India, including its exclusive trade in tea and trade with China.\n2. The Charter Act of 1833 added a Law Member to the Governor-General's Council, with Lord Macaulay being the first person appointed to this post.",
    "options": [
      "Only 1",
      "Only 2",
      "Both 1 and 2 are correct",
      "Neither 1 nor 2 is correct"
    ],
    "answer": 1,
    "explanation": "Only Statement 2 is correct: the Charter Act of 1833 added a fourth Law Member (Lord Macaulay) to the Governor-General's Council. Statement 1 is false because the Charter Act of 1813 retained the Company's monopoly over tea and trade with China (abolished only in 1833)."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "24OS3",
    "shiftLabel": "24 Oct Shift 3",
    "examDateLabel": "24 Oct 2026 · Shift 3",
    "question": "Under the Dyarchy system introduced by the Government of India Act 1919, provincial subjects were divided into 'Reserved' subjects and which other category?",
    "options": [
      "Federal subjects",
      "Transferred subjects",
      "Concurrent subjects",
      "Residuary subjects"
    ],
    "answer": 1,
    "explanation": "The Government of India Act, 1919 introduced Dyarchy in the provinces, dividing provincial subjects into 'Reserved' (administered by the Governor and Executive Council) and 'Transferred' (administered with Indian ministers responsible to the legislature)."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "A state government issues a notification applying only Chapters IX and XI of the BNSS (Bharatiya Nagarik Suraksha Sanhita), 2023 to certain tribal areas previously excluded under Section 1(2). A lawyer argues that such notification is invalid because excluded areas can never be brought within BNSS applicability. Which option is legally correct?",
    "options": [
      "The lawyer is correct because tribal areas are permanently exempt.",
      "The notification is invalid unless Parliament separately approves it.",
      "BNSS (Bharatiya Nagarik Suraksha Sanhita) provisions can be applied by state notification with changes.",
      "Only the central government may extend BNSS (Bharatiya Nagarik Suraksha Sanhita) to tribal areas."
    ],
    "answer": 2,
    "explanation": "Under the proviso to Section 1(2) of the BNSS, 2023, while most chapters do not automatically extend to Nagaland and specified tribal areas (except Chapters IX, XI, and XII), the State Government may by notification apply any provisions with necessary modifications."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "What powers does the Supreme Court possess as a \"Court of Record\" under Article 129 of the Indian Constitution?",
    "options": [
      "Power to punish for contempt",
      "Power to appoint lower judges",
      "Power to create federal laws",
      "Power to dissolve the Parliament"
    ],
    "answer": 0,
    "explanation": "Article 129 declares the Supreme Court to be a 'Court of Record' with all the powers of such a court, including the power to punish for contempt of itself."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "The state government creates a special court of judicial magistrates first class for cyber fraud cases in a city. Later, a regular judicial magistrate first class in the same area takes cognizance of a cyber fraud case and begins trial proceedings. Which of the following is legally correct under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "The regular magistrate can proceed because all judicial magistrates have concurrent jurisdiction.",
      "The regular magistrate can proceed only with sessions judge approval.",
      "The regular magistrate lacks jurisdiction if the case falls within the class assigned to the special court.",
      "The Special Court can hear only appeals, not trials."
    ],
    "answer": 2,
    "explanation": "Under the proviso to Section 9(1) of the BNSS, 2023, when the State Government establishes a Special Court of JMFC for a particular class of cases, no other Magistrate in that local area has jurisdiction to try cases of that class."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "Under which Constitutional Amendment Act was Article 243ZI, concerning the incorporation of co-operative societies, inserted into the Indian Constitution?",
    "options": [
      "The 74th Constitutional Amendment Act, 1992",
      "The 91st Constitutional Amendment Act, 2003",
      "The 97th Constitutional Amendment Act, 2011",
      "The 101st Constitutional Amendment Act, 2016"
    ],
    "answer": 2,
    "explanation": "The 97th Constitutional Amendment Act, 2011 inserted Part IXB (Articles 243ZH–243ZT), including Article 243ZI on the incorporation, regulation, and winding up of co-operative societies."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "Under Article 111 of the Indian Constitution, what does the President's \"Suspensive Veto\" power allow him to do in relation to a Bill passed by Parliament?",
    "options": [
      "Withhold the Bill indefinitely",
      "Return the Bill for reconsideration",
      "Reject the Bill permanently",
      "Refer the Bill to the Supreme Court"
    ],
    "answer": 1,
    "explanation": "Under Article 111, the President exercises a Suspensive Veto by returning a non-Money Bill to Parliament for reconsideration; if Parliament passes it again (with or without amendments), the President must give assent."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "Under the Tenth Schedule of the Constitution of India, which authority decides questions relating to the disqualification of Members of Parliament on the ground of defection?",
    "options": [
      "Speaker /Chairman",
      "Chief Election / Election Commissioner",
      "Supreme / High Court",
      "President / Vice President"
    ],
    "answer": 0,
    "explanation": "Under Paragraph 6 of the Tenth Schedule (Anti-Defection Law), questions of disqualification on the ground of defection are decided by the presiding officer—the Speaker (Lok Sabha/Assembly) or Chairman (Rajya Sabha/Council)."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "Consider the following statements:\n1. Rajya Sabha can allow Parliament to make laws on State List.\n2. Rajya Sabha can amend Money Bills and delay them for 14 days.\nWhich of the above statements is/are correct?",
    "options": [
      "Only 1",
      "Only 2",
      "Both 1 and 2",
      "Neither 1 nor 2"
    ],
    "answer": 0,
    "explanation": "Only Statement 1 is correct: under Article 249, Rajya Sabha can empower Parliament to legislate on a State List subject in the national interest. Statement 2 is false because under Article 109, Rajya Sabha cannot amend or reject a Money Bill; it can only make recommendations within 14 days."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "Which legislative authority was granted under the Regulating Act of 1773?",
    "options": [
      "Only the Court of Directors could issue laws.",
      "Governor General and Council could make rules for Fort William.",
      "Civil regulations could only be passed by the British Parliament.",
      "Military laws required Crown approval."
    ],
    "answer": 1,
    "explanation": "The Regulating Act of 1773 empowered the Governor-General and his four-member Council at Fort William (Calcutta) to make rules, ordinances, and regulations for civil government, subject to registration by the Supreme Court."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "Which of the following changes the Bharatiya Sakshya Adhiniyam (BSA), introduced in relation to electronic evidence, compared to the Indian Evidence Act?",
    "options": [
      "Rejects metadata as hearsay",
      "Recognizes electronic records as equivalent to oral statements",
      "Only printed emails are admissible",
      "Broadens scope to include blockchain, cloud logs, and forensic audit trails"
    ],
    "answer": 3,
    "explanation": "The Bharatiya Sakshya Adhiniyam (BSA), 2023 modernizes evidentiary rules by explicitly recognizing electronic and digital records—including server logs, cloud data, emails, and digital audit trails—on par with documentary primary evidence."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "Under which Constitutional Amendment Act was Article 243ZD, relating to the Committee for District Planning, inserted into the Indian Constitution?",
    "options": [
      "The 72nd Constitutional Amendment Act, 1992",
      "The 73rd Constitutional Amendment Act, 1992",
      "The 74th Constitutional Amendment Act, 1992",
      "The 75th Constitutional Amendment Act, 1993"
    ],
    "answer": 2,
    "explanation": "Article 243ZD (District Planning Committee) was inserted into Part IXA of the Constitution by the 74th Constitutional Amendment Act, 1992."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "Which of the following correctly describes the structure introduced by Pitt's India Act?",
    "options": [
      "Only the Governor-General had full authority.",
      "Board of Control had three directors and reported to the Company.",
      "Board of Control included cabinet ministers and supervised Indian governance.",
      "A royal commission was sent to directly govern India."
    ],
    "answer": 2,
    "explanation": "Pitt's India Act of 1784 instituted a double-government system where a six-member Board of Control—including British cabinet ministers—supervised the East India Company's civil, military, and revenue administration."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "16OS2",
    "shiftLabel": "16 Oct Shift 2",
    "examDateLabel": "16 Oct 2026 · Shift 2",
    "question": "Whose previous consent is mandatory for the appointment of an ad hoc Judge under Article 127 of the Indian Constitution?",
    "options": [
      "The Prime Minister of India",
      "The President of India",
      "The Union Law Minister",
      "The Collegium of Supreme Court"
    ],
    "answer": 1,
    "explanation": "Under Article 127(1), the Chief Justice of India can request a qualified High Court Judge to sit as an ad hoc Judge of the Supreme Court only with the previous consent of the President and after consultation with the concerned High Court Chief Justice."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "A is attacked by a violent mob attempting to murder him. Young children are mixed within the mob. He can save himself only by firing into the crowd, though this creates risk to the children. A fire and one child die. Which of the following is correct under the Bharatiya Nyaya Sanhita, 2023 in India?",
    "options": [
      "A is guilty because innocent persons can never be harmed in private defence.",
      "A is guilty because children were present.",
      "A remains protected because private defence allows unavoidable risk in such assaults.",
      "A is protected only if no innocent person is actually injured."
    ],
    "answer": 2,
    "explanation": "Under Section 44 of the BNS, 2023 (formerly Section 106 IPC), if a defender facing a deadly assault cannot exercise the right of private defence without risk of harm to an innocent person (such as firing into a violent mob containing children), the right extends to running that risk."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "Which Constitutional Amendment Act inserted Article 239AA, providing special provisions for the Union Territory of Delhi?",
    "options": [
      "61st Amendment Act, 1988",
      "69th Amendment Act, 1991",
      "73rd Amendment Act, 1992",
      "91st Amendment Act, 2003"
    ],
    "answer": 1,
    "explanation": "Article 239AA, giving Delhi special status as the National Capital Territory (NCT) with a Legislative Assembly and Council of Ministers, was inserted by the 69th Constitutional Amendment Act, 1991."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "Under the Bharatiya Nyaya Sanhita, 2023 in India, which of the following would not amount to an \"offence\" as defined under Section 2(24)?",
    "options": [
      "An act committed by a person under seven years of age",
      "An act punishable under BNS (Bharatiya Nyaya Sanhita) with imprisonment",
      "An act punishable under a local law with six months' imprisonment",
      "An act causing harm due to negligence"
    ],
    "answer": 0,
    "explanation": "Under Section 20 of the BNS, 2023 (doli incapax), nothing is an offence done by a child under 7 years of age; hence a 6-year-old child is completely immune from criminal liability for the act."
  },
  {
    "topic": "Fundamental Rights, DPSPs & Fundamental Duties",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_fundamental_rights_dpsp_duties",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "__________ is NOT covered under Article 20 of the Indian Constitution.",
    "options": [
      "Protection against self-incrimination",
      "Principle of double jeopardy",
      "Principle of ex-post facto laws",
      "Principle of legitimate expectation"
    ],
    "answer": 3,
    "explanation": "Article 20 provides three protections: against ex post facto criminal laws [20(1)], double jeopardy [20(2)], and self-incrimination [20(3)]. The doctrine of legitimate expectation is a principle of administrative law, not covered under Article 20."
  },
  {
    "topic": "Making, Features, Preamble & Sources of the Constitution",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_making_features_preamble",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "The term \"constitution\" originates from the Latin word constituere. What does constituere mean?",
    "options": [
      "To rule or govern",
      "To divide or separate",
      "To establish or set up",
      "To protect or defend"
    ],
    "answer": 2,
    "explanation": "The English word 'Constitution' derives from the Latin verb 'constituere', meaning 'to establish', 'set up', or 'frame'."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "What is the minimum age required to become a member of the Rajya Sabha as per the Article 84 of the Indian Constitution?",
    "options": [
      "Twenty-five years of age",
      "Thirty years of age",
      "Thirty-five years of age",
      "Twenty-one years of age"
    ],
    "answer": 1,
    "explanation": "Under Article 84(b) of the Constitution, a citizen must be at least 30 years of age to qualify for membership of the Council of States (Rajya Sabha), and 25 years for the Lok Sabha."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "Which of the following key changes is introduced in the Bharatiya Nyaya Sanhita, 2023, replacing the Indian Penal Code (IPC) of 1860?",
    "options": [
      "Introduction of Community Service as a form of punishment",
      "Replacement of all criminal laws with a common civil code",
      "Removal of Sedition Law without any replacement",
      "Complete abolition of capital punishment"
    ],
    "answer": 0,
    "explanation": "Section 4(f) of the Bharatiya Nyaya Sanhita (BNS), 2023 formally introduces 'Community Service' as a new form of punishment for specified petty offences."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "Under Article 113 of the Indian Constitution, which House of Parliament has the exclusive power to assent to or refuse any demand for a grant of expenditure?",
    "options": [
      "The Rajya Sabha",
      "The Lok Sabha",
      "The Joint Parliamentary Committee",
      "The Cabinet Committee on Political Affairs"
    ],
    "answer": 1,
    "explanation": "Under Article 113(2), demands for grants from the Consolidated Fund of India are submitted exclusively to the Lok Sabha, which alone has the power to assent to, refuse, or reduce any demand."
  },
  {
    "topic": "Fundamental Rights, DPSPs & Fundamental Duties",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_fundamental_rights_dpsp_duties",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "Under which Article of the Indian Constitution are safeguards against arbitrary arrest and detention provided?",
    "options": [
      "Article 17",
      "Article 20",
      "Article 22",
      "Article 32"
    ],
    "answer": 2,
    "explanation": "Article 22 grants protection against arbitrary arrest and detention, including the right to be informed of grounds of arrest, consult a lawyer, and be produced before a Magistrate within 24 hours."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "Under the Bharatiya Nyaya Sanhita, 2023 in India, which of the following correctly distinguishes \"dishonestly\" from \"fraudulently\"?",
    "options": [
      "\"Dishonestly\" requires deception, while \"fraudulently\" requires wrongful gain or loss.",
      "\"Fraudulently\" requires intention to defraud, while \"dishonestly\" concerns wrongful gain or wrongful loss.",
      "Both terms are legally identical in all contexts.",
      "\"Fraudulently\" applies only to property offences, while \"dishonestly\" applies only to bodily offences."
    ],
    "answer": 1,
    "explanation": "Under the BNS, 2023, 'dishonestly' [Section 2(7)] requires the intention of causing wrongful gain or wrongful loss, whereas 'fraudulently' [Section 2(9)] means doing a thing with intent to defraud (involving deceit and injury, not necessarily financial gain/loss)."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "Which article of the Constitution of India explicitly states that Union Ministers shall hold office during the pleasure of the President?",
    "options": [
      "Article 71",
      "Article 78",
      "Article 75",
      "Article 81"
    ],
    "answer": 2,
    "explanation": "Under Article 75(2), Union Ministers hold office during the pleasure of the President (representing individual responsibility, while Article 75(3) establishes collective responsibility to the Lok Sabha)."
  },
  {
    "topic": "Constitutional & Non-Constitutional Bodies",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_bodies",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Which Article of the Indian Constitution provides for the resolution of disputes concerning inter-state river waters?",
    "options": [
      "Article 255",
      "Article 260",
      "Article 262",
      "Article 265"
    ],
    "answer": 2,
    "explanation": "Article 262 empowers Parliament by law to provide for the adjudication of disputes or complaints relating to the use, distribution, or control of waters of inter-state rivers or river valleys."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "Which of the following was a key feature of the Regulating Act of 1773?",
    "options": [
      "It granted complete autonomy to the East India Company.",
      "It made the Governor of Bombay the supreme authority in India.",
      "It limited the British Parliament's power over Company affairs.",
      "It introduced Parliamentary supervision over the Company's administration."
    ],
    "answer": 3,
    "explanation": "The Regulating Act of 1773 was the first step by the British Parliament to regulate and exercise parliamentary supervision over the East India Company's political and administrative affairs in India."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "Which Article of the Indian Constitution provides constitutional protection to the President and Governors from certain court proceedings during their term of office?",
    "options": [
      "Article 359",
      "Article 356",
      "Article 360",
      "Article 361"
    ],
    "answer": 3,
    "explanation": "Article 361 grants constitutional immunity to the President and Governors: they are not answerable to any court for the exercise of official powers and are protected from criminal proceedings during their term."
  },
  {
    "topic": "Making, Features, Preamble & Sources of the Constitution",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_making_features_preamble",
    "shiftCode": "28OS3",
    "shiftLabel": "28 Oct Shift 3",
    "examDateLabel": "28 Oct 2026 · Shift 3",
    "question": "Which constitutional proposal recommended a three-tier constitutional structure consisting of the Centre, Provinces and Groups of Provinces?",
    "options": [
      "August Offer",
      "Cripps Mission",
      "Wavell Plan",
      "Cabinet Mission Plan"
    ],
    "answer": 3,
    "explanation": "The Cabinet Mission Plan of 1946 proposed a three-tier constitutional structure comprising the Union Centre, Groups of Provinces (A, B, C), and individual Provinces."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "Under which specific provision of the Indian Constitution is the executive power vested in the President to act as the Supreme Commander of the Defence Forces?",
    "options": [
      "Article 61(1)",
      "Article 58(1)",
      "Article 53(2)",
      "Article 56(2)"
    ],
    "answer": 2,
    "explanation": "Article 53(2) explicitly vests the supreme command of the Defence Forces of the Union in the President of India, its exercise being regulated by law."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "What is a key difficulty in establishing efficient Alternative Dispute Resolution (ADR) processes to boost business operations in regions with fragile legal systems?",
    "options": [
      "Limited access to experienced ADR professionals and problems with enforcing arbitration rulings.",
      "Strong dependence on traditional court systems for resolving trade-related disputes.",
      "Extensive use of common international arbitration standards.",
      "Widespread reliance on informal methods of conflict resolution."
    ],
    "answer": 0,
    "explanation": "In fragile legal systems, Alternative Dispute Resolution (ADR) mechanisms are mainly hindered by a shortage of trained arbitrators/mediators and weak institutional capacity to enforce arbitral awards."
  },
  {
    "topic": "Fundamental Rights, DPSPs & Fundamental Duties",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_fundamental_rights_dpsp_duties",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "Under Article 20(1) of the Indian Constitution, protection against ex post facto laws applies primarily to:",
    "options": [
      "Constitutional amendments only",
      "Taxation laws only",
      "Criminal laws only",
      "Civil liability only"
    ],
    "answer": 2,
    "explanation": "Article 20(1) prohibits retrospective (ex post facto) imposition of criminal liability or enhanced penalties; it applies solely to criminal laws and does not bar retrospective civil or tax legislation."
  },
  {
    "topic": "Making, Features, Preamble & Sources of the Constitution",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_making_features_preamble",
    "shiftCode": "27OS3",
    "shiftLabel": "27 Oct Shift 3",
    "examDateLabel": "27 Oct 2026 · Shift 3",
    "question": "Which part of the Indian Constitution deals with the official language of the Union?",
    "options": [
      "Part XII",
      "Part XV",
      "Part XVII",
      "Part XIX"
    ],
    "answer": 2,
    "explanation": "Part XVII of the Constitution (Articles 343 to 351) deals with Official Language, including the official language of the Union, regional languages, and languages of the courts."
  },
  {
    "topic": "Constitutional & Non-Constitutional Bodies",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_bodies",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "The Inter-State Council is established under which Article of the Constitution?",
    "options": [
      "Article 262 of the Indian Constitution",
      "Article 263 of the Indian Constitution",
      "Article 280 of the Indian Constitution",
      "Article 243 of the Indian Constitution"
    ],
    "answer": 1,
    "explanation": "Article 263 empowers the President to establish an Inter-State Council to inquire into inter-state disputes and promote policy coordination between the Union and the States."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "The real executive power in the Indian Union is exercised by:",
    "options": [
      "The President",
      "The Prime Minister",
      "The Chief Justice",
      "The Parliament"
    ],
    "answer": 1,
    "explanation": "In India's parliamentary system, while the President is the nominal (de jure) executive head, real (de facto) executive authority is exercised by the Prime Minister and the Council of Ministers."
  },
  {
    "topic": "Constitutional & Non-Constitutional Bodies",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_bodies",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "Which Article provides for the establishment of the Union Public Service Commission?",
    "options": [
      "Article 315 of the Indian Constitution",
      "Article 320 of the Indian Constitution",
      "Article 323 of the Indian Constitution",
      "Article 324 of the Indian Constitution"
    ],
    "answer": 0,
    "explanation": "Article 315 provides for the establishment of a Public Service Commission for the Union (UPSC) and a Public Service Commission for each State (SPSC)."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "Under the Charter Act of 1793, for how many years was the Company's Charter renewed?",
    "options": [
      "Ten years",
      "Fifteen years",
      "Twenty years",
      "Thirty years"
    ],
    "answer": 2,
    "explanation": "The Charter Act of 1793 extended the East India Company's commercial privileges and administrative charter in India for a further period of twenty years."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "In India, residuary legislative powers are vested in which of the following?",
    "options": [
      "President",
      "States",
      "Concurrent jurisdiction",
      "Parliament"
    ],
    "answer": 3,
    "explanation": "Under Article 248 and Entry 97 of the Union List, residuary powers of legislation—over subjects not listed in the Union, State, or Concurrent Lists—are vested exclusively in Parliament."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "Article 131A was repealed and previously gave exclusive jurisdiction to _____.",
    "options": [
      "District Courts",
      "High Courts",
      "Supreme Court",
      "Election Commission"
    ],
    "answer": 2,
    "explanation": "Article 131A (inserted by the 42nd Amendment, 1976 and repealed by the 43rd Amendment, 1977) had vested exclusive jurisdiction in the Supreme Court to determine the constitutional validity of Central laws."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "A warrant is issued for execution by a private person (not a police officer). During its execution, nearby civilians voluntarily assist because the person executing the warrant is actively pursuing the accused. Which of the following statements is legally correct under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "Civilians cannot assist because only police may execute warrants.",
      "Assistance is lawful if the person to whom the warrant is directed is near at hand and acting in execution.",
      "Civilian assistance requires prior magistrate approval.",
      "Only executive magistrates may assist in non-police warrant execution."
    ],
    "answer": 1,
    "explanation": "Under Section 32 of the BNSS, 2023 (formerly Section 38 CrPC), any person may lawfully aid a non-police officer executing a warrant if the person to whom the warrant is directed is near at hand and actively executing it."
  },
  {
    "topic": "Making, Features, Preamble & Sources of the Constitution",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_making_features_preamble",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "What does the concept of \"Republic\" in the Preamble to the Indian Constitution imply?",
    "options": [
      "States possess sovereignty",
      "India has a written Constitution",
      "Head of State is elected",
      "Judiciary is independent"
    ],
    "answer": 2,
    "explanation": "In the Preamble, 'Republic' means India has an elected Head of State (the President), chosen indirectly for a fixed five-year term rather than a hereditary monarch."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "Under which Article of the Constitution of India does Parliament have the power to alter the name, area, or boundaries of a State?",
    "options": [
      "Article 1",
      "Article 2",
      "Article 3",
      "Article 4"
    ],
    "answer": 2,
    "explanation": "Article 3 empowers Parliament by law to form a new State or increase, diminish, or alter the boundaries or name of any existing State."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "A police inspector investigated a criminal case. Later, due to the non-availability of prosecutors, the district magistrate appoints the same inspector as assistant public prosecutor for that case. Which of the following is correct under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "Valid: because an inspector satisfies the rank requirement.",
      "Invalid: investigating officer cannot act as assistant public prosecutor in the same case.",
      "Invalid: if the accused consents.",
      "Valid: because the appointment is temporary."
    ],
    "answer": 1,
    "explanation": "Under the proviso to Section 19(3) of the BNSS, 2023, a police officer cannot be appointed as an Assistant Public Prosecutor if he has taken any part in the investigation into the offence or is below the rank of Inspector."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "Which of the following best describes the role of the B.N. Rau Committee (1941) in Indian legal history?",
    "options": [
      "It directly drafted the Uniform Civil Code.",
      "It focused exclusively on Muslim law reforms.",
      "It aimed to codify Hindu law with focus on gender equality.",
      "It rejected all forms of codified personal laws."
    ],
    "answer": 2,
    "explanation": "Appointed in 1941, the B.N. Rau Committee (Hindu Law Committee) recommended codifying Hindu personal law into a unified Hindu Code with stronger property, marriage, and inheritance rights for women."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "In which case did the Supreme Court declare that the Preamble is a part of the Constitution?",
    "options": [
      "Minerva Mills",
      "Berubari Union",
      "Kesavananda Bharati",
      "Golaknath Case"
    ],
    "answer": 2,
    "explanation": "In Kesavananda Bharati v. State of Kerala (1973), the Supreme Court overruled the Berubari Union (1960) opinion and held that the Preamble is an integral part of the Constitution."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "A Chief Judicial Magistrate issues an administrative order redistributing criminal cases among the Judicial Magistrates subordinate to him. One of the Magistrates challenges the order, arguing that only the Sessions Judge has the authority to distribute judicial business. Which of the following is correct under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "Only the sessions judge may distribute magistrate business.",
      "Chief Judicial Magistrate empowered to distribute work among Judicial Magistrates.",
      "Business distribution requires approval of the executive magistrate.",
      "The High Court alone may allocate all criminal cases."
    ],
    "answer": 1,
    "explanation": "Under Section 13(2) of the BNSS, 2023 (formerly Section 15(2) CrPC), the Chief Judicial Magistrate may make rules or give special orders consistent with the Sanhita for the distribution of business among subordinate Judicial Magistrates."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "A private citizen witnesses a police officer struggling to prevent the escape of an accused who has been lawfully arrested in connection with a robbery offence. The police officer reasonably requests the citizen's assistance, but the citizen refuses.\nWhich of the following statements is most accurate under the Bharatiya Nyaya Sanhita, 2023?",
    "options": [
      "The citizen has complete discretion whether to assist.",
      "Assistance is mandatory only for government servants.",
      "Duty to assist in preventing escape of arrested person when reasonably required.",
      "Assistance becomes mandatory only after written orders from a magistrate."
    ],
    "answer": 2,
    "explanation": "Under Section 31 of the BNSS, 2023, every person is bound to assist a Magistrate or police officer reasonably demanding aid in taking or preventing the escape of a person authorised to be arrested; intentional omission is punishable under Section 222 of the BNS, 2023."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "According to BSA, if a person refuses to answer a material question in court what are the consequences?",
    "options": [
      "Adverse inference may be drawn",
      "They are held guilty automatically",
      "Their evidence is expunged",
      "The case is dismissed"
    ],
    "answer": 0,
    "explanation": "Under Section 119 of the BSA, 2023 (formerly Section 114(h) IEA), if a person refuses to answer a material question which they are not compelled to answer by law, the Court may draw an adverse inference that the answer, if given, would be unfavourable."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "23OS3",
    "shiftLabel": "23 Oct Shift 3",
    "examDateLabel": "23 Oct 2026 · Shift 3",
    "question": "The scrapping of the IPC, CrPC, and Evidence Act is seen as a step toward:",
    "options": [
      "Strengthening colonial rule",
      "Enhancing presidential powers",
      "Decolonization of laws",
      "Centralizing the judiciary"
    ],
    "answer": 2,
    "explanation": "Replacing the colonial-era IPC (1860), CrPC (1973/1898), and Indian Evidence Act (1872) with the BNS, BNSS, and BSA (2023) reflects the goal of decolonizing India's criminal justice system and shifting focus from punishment to justice."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "Who must be notified during the arrest of a person under Bharatiya Nagarik suraksha Samhita(BNSS)?",
    "options": [
      "None",
      "Public Prosecutor",
      "Family member or friend",
      "Nearest MP"
    ],
    "answer": 2,
    "explanation": "Under Section 48 of the BNSS, 2023 (formerly Section 50A CrPC), a police officer making an arrest must forthwith inform a relative, friend, or other nominated person about the arrest and the place where the arrested person is being held."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "In India, which writ is issued by a higher court to prevent a lower court or tribunal from exceeding its jurisdiction?",
    "options": [
      "Quo Warranto",
      "Habeas Corpus",
      "Mandamus",
      "Prohibition"
    ],
    "answer": 3,
    "explanation": "The writ of Prohibition (Articles 32 and 226) is issued by a higher court to a lower court or tribunal to prevent it from exceeding its jurisdiction or usurping jurisdiction it does not possess."
  },
  {
    "topic": "Constitutional & Non-Constitutional Bodies",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_bodies",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "Which Article of Indian Constitution provides for the formation of an Inter-State Council in India?",
    "options": [
      "Article 261",
      "Article 263",
      "Article 265",
      "Article 267"
    ],
    "answer": 1,
    "explanation": "Article 263 provides for the establishment of an Inter-State Council by the President to coordinate policy and investigate disputes between States and the Union."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "Which amendment introduced Article 246A to the Constitution?",
    "options": [
      "100th Amendment",
      "101st Amendment",
      "97th Amendment",
      "99th Amendment"
    ],
    "answer": 1,
    "explanation": "The 101st Constitutional Amendment Act, 2016 inserted Article 246A, empowering both Parliament and State Legislatures to legislate on Goods and Services Tax (GST)."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "Who is the 15th President of India?",
    "options": [
      "Droupadi Murmu",
      "Pranab Mukherjee",
      "Ram Nath Kovind",
      "Pratibha Patil"
    ],
    "answer": 0,
    "explanation": "Droupadi Murmu took office on 25 July 2022 as the 15th President of India, becoming the first tribal woman and the second woman overall to hold the office."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "A clerk employed temporarily for a single day to carry confidential court files intentionally destroys one of the files. Which of the following is the most legally accurate statement under the Bharatiya Nyaya Sanhita, 2023 in India?",
    "options": [
      "He is not considered a clerk because his employment was temporary.",
      "He is considered a public servant only if formally appointed by the government.",
      "He may still fall within the meaning of 'clerk' or 'servant' under the general explanations.",
      "He cannot be punished because temporary workers are excluded from criminal liability."
    ],
    "answer": 2,
    "explanation": "Under the Explanation to Section 2(28) of the BNS, 2023 (formerly Section 27 IPC), property in the possession of a person's clerk or servant on account of that person is in that person's possession, and a person employed temporarily or on a particular occasion as a clerk or servant is included within the term."
  },
  {
    "topic": "Union Territory & Citizenship",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_territory_citizenship",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "The concept of a \"Union of States\" under Article 1 of the Constitution of India implies that:",
    "options": [
      "States possess a constitutional right to secede",
      "The Indian federation originated through agreement among sovereign states.",
      "The Union is indestructible, though States may be reorganized.",
      "States have equal sovereignty with the union."
    ],
    "answer": 2,
    "explanation": "Under Article 1, calling India a 'Union of States' reflects an 'indestructible Union of destructible States'—Parliament can reorganize States under Article 3, but no State has the right to secede from the Union."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "As per Article 75 of the Constitution of India, the Council of Ministers holds collective responsibility to which institution?",
    "options": [
      "President",
      "Rajya Sabha",
      "Lok Sabha",
      "Supreme Court"
    ],
    "answer": 2,
    "explanation": "Article 75(3) establishes the bedrock of India's parliamentary system: the Union Council of Ministers is collectively responsible to the House of the People (Lok Sabha)."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "In the Indian parliamentary system, which statement best describes the doctrine of collective responsibility?",
    "options": [
      "President controls the Cabinet",
      "Judiciary supervises ministers",
      "Ministers are individually appointed",
      "Cabinet decisions bind all ministers"
    ],
    "answer": 3,
    "explanation": "Collective responsibility means all ministers stand or fall together—Cabinet decisions are binding on every minister, and a minister who cannot publicly defend a Cabinet decision must resign."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "As per Article 72 of the Indian Constitution, what is the meaning of the 'commutation' power granted to the President of India?",
    "options": [
      "Postponing the execution",
      "Temporary suspension of sentence",
      "Substituting a lighter punishment form",
      "Complete acquittal of the convict"
    ],
    "answer": 2,
    "explanation": "Under Article 72, 'Commutation' denotes substituting one form of punishment for a lighter form (for instance, commuting a death sentence to rigorous imprisonment or life imprisonment)."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "Which constitutional amendment accorded constitutional status to cooperative societies in India?",
    "options": [
      "91st Amendment",
      "97th Amendment",
      "101st Amendment",
      "103rd Amendment"
    ],
    "answer": 1,
    "explanation": "The 97th Constitutional Amendment Act, 2011 granted constitutional status and protection to co-operative societies by adding Part IXB, Article 43B, and the right to form co-operative societies under Article 19(1)(c)."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "Who presides over the joint sitting of the Parliament?",
    "options": [
      "President of India",
      "Speaker of Lok Sabha",
      "Chairman of Rajya Sabha",
      "Vice President"
    ],
    "answer": 1,
    "explanation": "Under Article 118(4), the Speaker of the Lok Sabha presides over a joint sitting of both Houses of Parliament (summoned by the President under Article 108 to resolve a legislative deadlock)."
  },
  {
    "topic": "State Legislature & Local Government",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_state_legislature_local_gov",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "Under which article of the Indian Constitution is the State Legislature empowered to make provisions for the maintenance and auditing of Panchayat accounts?",
    "options": [
      "Article 239B",
      "Article 224A",
      "Article 243J",
      "Article 279A"
    ],
    "answer": 2,
    "explanation": "Article 243J empowers State Legislatures to make provisions by law with respect to the maintenance of accounts by Panchayats and the auditing of such accounts."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "Under the Indian Independence Act, full legislative authority in each Dominion was vested in which body?",
    "options": [
      "British Parliament",
      "Governor General",
      "Constituent Assembly",
      "Secretary of State"
    ],
    "answer": 2,
    "explanation": "The Indian Independence Act, 1947 abolished British parliamentary authority over India and vested full sovereign legislative power in the Constituent Assembly of each Dominion."
  },
  {
    "topic": "Constitutional & Non-Constitutional Bodies",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_bodies",
    "shiftCode": "24OS3",
    "shiftLabel": "24 Oct Shift 3",
    "examDateLabel": "24 Oct 2026 · Shift 3",
    "question": "Which constitutional authority in India is referred to as the \"guardian of the public purse\"?",
    "options": [
      "Finance Secretary",
      "Comptroller and Auditor General (CAG)",
      "Governor of Reserve Bank of India (RBI)",
      "Attorney General of India (AG)"
    ],
    "answer": 1,
    "explanation": "Dr. B.R. Ambedkar called the Comptroller and Auditor General (CAG, Article 148) the most important officer under the Constitution and the 'guardian of the public purse' who ensures executive financial accountability."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "In India, under which situation can Parliament legislate on a subject in the State List without declaring a national emergency?",
    "options": [
      "When the Lok Sabha passes a resolution by simple majority.",
      "Rajya Sabha passes a resolution with a two-thirds majority of members present and voting.",
      "When the President issues an ordinance.",
      "When the Supreme Court advises the union government."
    ],
    "answer": 1,
    "explanation": "Under Article 249, Parliament can legislate on a State List matter in the national interest if the Rajya Sabha passes a resolution supported by not less than two-thirds of members present and voting."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "Which of the following plans formed the immediate basis of the Indian Independence Act, 1947?",
    "options": [
      "Wavell Plan",
      "Cripps Proposal",
      "Mountbatten Plan",
      "August Offer"
    ],
    "answer": 2,
    "explanation": "The Indian Independence Act, 1947 gave statutory effect to the Mountbatten Plan (3 June 1947 Plan), which laid out the partition of British India into the Dominions of India and Pakistan."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "16OS3",
    "shiftLabel": "16 Oct Shift 3",
    "examDateLabel": "16 Oct 2026 · Shift 3",
    "question": "The term \"cognizable offence\" refers to an offence where:",
    "options": [
      "An FIR cannot be registered",
      "The Magistrate has to permit arrest",
      "The police officer can arrest without warrant",
      "A person can only be summoned"
    ],
    "answer": 2,
    "explanation": "Under Section 2(1)(g) of the BNSS, 2023, a 'cognizable offence' is an offence for which a police officer may arrest without a warrant in accordance with the First Schedule or any other law in force."
  },
  {
    "topic": "Union Territory & Citizenship",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_territory_citizenship",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "According to Article 39(b) of the Indian Constitution, what is the primary objective of distributing the ownership and control of material resources?",
    "options": [
      "National defence",
      "Private profit",
      "Common good",
      "Judicial power"
    ],
    "answer": 2,
    "explanation": "Article 39(b) (a Directive Principle of State Policy) directs the State to ensure that the ownership and control of the material resources of the community are so distributed as best to subserve the 'common good'."
  },
  {
    "topic": "Fundamental Rights, DPSPs & Fundamental Duties",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_fundamental_rights_dpsp_duties",
    "shiftCode": "5OS3",
    "shiftLabel": "5 Oct Shift 3",
    "examDateLabel": "05 Oct 2026 · Shift 3",
    "question": "Consider the below statements:\n1. Promotion of international peace is a part of DPSP.\n2. The DPSPs are enforceable by courts.\n3. Protection of monuments is a fundamental right. Which is/are true?",
    "options": [
      "Only 1",
      "1 and 2 only",
      "2 and 3 only",
      "1,2 and 3 all"
    ],
    "answer": 0,
    "explanation": "Only Statement 1 is correct: Article 51 (DPSP) directs the State to promote international peace and security. Statement 2 is false because DPSPs are non-justiciable (Article 37), and Statement 3 is false because Article 49 (protection of monuments) is a DPSP, not a Fundamental Right."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "The Vice-President is the second-highest constitutional authority of India under which Part of the Indian Constitution?",
    "options": [
      "Part IV",
      "Part V",
      "Part VI",
      "Part III"
    ],
    "answer": 1,
    "explanation": "The office of the Vice-President of India is provided for in Part V (The Union), Chapter I (The Executive), covering Articles 63 to 71."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "10OS2",
    "shiftLabel": "10 Oct Shift 2",
    "examDateLabel": "10 Oct 2026 · Shift 2",
    "question": "According to the Urban and Regional Development Plans Formulation and Implementation (URDPFI) Guidelines, which constitutional amendment granted constitutional status to Urban Local Bodies in India?",
    "options": [
      "42nd Constitutional Amendment",
      "44th Constitutional Amendment",
      "52nd Constitutional Amendment",
      "74th Constitutional Amendment"
    ],
    "answer": 3,
    "explanation": "The 74th Constitutional Amendment Act, 1992 added Part IXA (Articles 243P–243ZG) and the 12th Schedule, granting constitutional status to Urban Local Bodies (Municipalities)."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "Under Article 110 of the Indian Constitution, whose decision is final on the question of whether a Bill is a \"Money Bill\" or not?",
    "options": [
      "President of India",
      "Finance Minister of India",
      "Speaker of the Lok Sabha",
      "Chairman of the Rajya Sabha"
    ],
    "answer": 2,
    "explanation": "Under Article 110(3), if any question arises whether a Bill is a Money Bill or not, the decision of the Speaker of the Lok Sabha thereon is final."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "Financial Emergency in India comes under which Article of the Constitution?",
    "options": [
      "Article 352",
      "Article 356",
      "Article 360",
      "Article 368"
    ],
    "answer": 2,
    "explanation": "Article 360 empowers the President to proclaim a Financial Emergency if satisfied that a situation has arisen whereby the financial stability or credit of India or any part thereof is threatened."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "Which Supreme Court case held that the Preamble is a part of the Indian Constitution?",
    "options": [
      "S.R. Bommai Case",
      "Golaknath Case",
      "Berubari Union Case",
      "Kesavananda Bharati Case"
    ],
    "answer": 3,
    "explanation": "In Kesavananda Bharati v. State of Kerala (1973), a 13-judge Constitution Bench ruled that the Preamble is part of the Constitution and can be amended subject to the Basic Structure doctrine."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "5OS3",
    "shiftLabel": "5 Oct Shift 3",
    "examDateLabel": "05 Oct 2026 · Shift 3",
    "question": "The procedure for impeachment of the President of India is laid down under Article _________ of the Indian Constitution.",
    "options": [
      "59",
      "60",
      "61",
      "62"
    ],
    "answer": 2,
    "explanation": "Article 61 prescribes the formal procedure for the impeachment of the President of India for 'violation of the Constitution' by a special majority of two-thirds of the total membership of both Houses."
  },
  {
    "topic": "Constitutional & Non-Constitutional Bodies",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_bodies",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Which Commission was appointed to examine Center-State relations in 1983?",
    "options": [
      "The Sarkaria Commission",
      "The Mandal Commission",
      "The Kothari Commission",
      "The Shah Commission"
    ],
    "answer": 0,
    "explanation": "Constituted in 1983 under Justice R.S. Sarkaria, the Sarkaria Commission reviewed Centre–State relations and submitted its landmark 1988 report recommending cooperative federalism and an Inter-State Council."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "Article 54 of the Indian Constitution deals with the:",
    "options": [
      "Term of the President",
      "Election of the President",
      "Impeachment of the President",
      "Oath of the President"
    ],
    "answer": 1,
    "explanation": "Article 54 provides for the election of the President by an electoral college consisting of elected members of both Houses of Parliament and elected members of the Legislative Assemblies of States (and NCT Delhi & Puducherry)."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "Which article of the Constitution of India states that a person must have completed the age of 35 years to be eligible for election as President?",
    "options": [
      "Article 52",
      "Article 66",
      "Article 58",
      "Article 84"
    ],
    "answer": 2,
    "explanation": "Article 58(1)(b) lays down the qualifications for election as President of India, including being a citizen of India, having completed 35 years of age, and being qualified for election to the Lok Sabha."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "Under the Constitution of India, which authority has the power to enlarge the jurisdiction and powers of the Supreme Court with respect to matters in the Union List?",
    "options": [
      "Rajya Sabha alone",
      "Chief Justice of India",
      "Parliament of India",
      "President of India"
    ],
    "answer": 2,
    "explanation": "Under Article 138(1), Parliament may by law enlarge the jurisdiction and powers of the Supreme Court with respect to any of the matters in the Union List."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "27OS3",
    "shiftLabel": "27 Oct Shift 3",
    "examDateLabel": "27 Oct 2026 · Shift 3",
    "question": "Which was the first district in India to implement the third tier of Panchayati Raj governance?",
    "options": [
      "Bidar, Karnataka",
      "Nagaur, Rajasthan",
      "Nadia, West Bengal",
      "Palakkad, Kerala"
    ],
    "answer": 1,
    "explanation": "Rajasthan became the first state to adopt Panchayati Raj when Prime Minister Jawaharlal Nehru inaugurated the three-tier system at Nagaur district on 2 October 1959."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Which of the following reforms first introduced separate electorates in British India through statutory provisions?",
    "options": [
      "Charter Act, 1833",
      "Regulating Act, 1773",
      "Government of India Act, 1935",
      "Morley Minto Reforms, 1909"
    ],
    "answer": 3,
    "explanation": "The Indian Councils Act, 1909 (Morley–Minto Reforms) introduced communal representation by creating separate electorates for Muslims for the first time in India."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Which Article under the Indian Constitution lays down the establishment and composition of the Supreme Court?",
    "options": [
      "Article 123",
      "Article 124",
      "Article 125",
      "Article 126"
    ],
    "answer": 1,
    "explanation": "Article 124 provides for the establishment, composition, appointment, qualifications, tenure, and removal of Judges of the Supreme Court of India."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "Under which article of the Indian Constitution is the office of the President of India established?",
    "options": [
      "Article 50",
      "Article 51",
      "Article 52",
      "Article 54"
    ],
    "answer": 2,
    "explanation": "Article 52 establishes the office of the President of India, stating simply: 'There shall be a President of India.'"
  },
  {
    "topic": "State Legislature & Local Government",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_state_legislature_local_gov",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "What specific restriction is placed on a Minister or the Advocate-General when they participate in the proceedings of a House under Article 177 of the Indian Constitution?",
    "options": [
      "They are prohibited from speaking in the Legislative Council",
      "They cannot participate in committee meetings",
      "They are not entitled to vote by virtue of this article",
      "They cannot address the House in their mother tongue"
    ],
    "answer": 2,
    "explanation": "Under Article 177, every Minister and the Advocate-General of a State has the right to speak and take part in proceedings of the State Legislature and its committees, but is NOT entitled to vote in a House of which they are not a member."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "A judicial magistrate's local jurisdiction extends partly into another district where he does not ordinarily hold court. A legal provision refers to \"the Court of Session having jurisdiction\". How should this expression be interpreted under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "It refers only to the sessions court where the magistrate physically sits.",
      "It refers to the Sessions Court exercising jurisdiction over the concerned area.",
      "It automatically refers to the High Court.",
      "It refers to any sessions court chosen by the state government."
    ],
    "answer": 1,
    "explanation": "Under Section 12(3) of the BNSS, 2023 (formerly Section 14(3) CrPC), where local jurisdiction extends to an area beyond the district, references to 'Court of Session' mean the Court of Session exercising jurisdiction over that concerned area."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "Which dispute falls under the 'Original Jurisdiction' of the Supreme Court under Article 131 of Indian constitution?",
    "options": [
      "Dispute between two private citizens",
      "Dispute between Center and States",
      "Dispute regarding the local elections",
      "Dispute involving the criminal appeals"
    ],
    "answer": 1,
    "explanation": "Under Article 131, the Supreme Court exercises exclusive Original Jurisdiction over federal disputes between the Government of India and one or more States, or between two or more States."
  },
  {
    "topic": "State Legislature & Local Government",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_state_legislature_local_gov",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "What is the primary objective of the Metropolitan Planning Committee under Article 243ZE of the Indian Constitution?",
    "options": [
      "To collect taxes from the metropolitan residents",
      "To prepare a draft development plan for the metro area",
      "To manage the police force within the metropolitan limits",
      "To adjudicate disputes between different Municipalities"
    ],
    "answer": 1,
    "explanation": "Article 243ZE mandates constituting a Metropolitan Planning Committee (MPC) in every metropolitan area to prepare a draft development plan for the metropolitan area as a whole."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "The High Court appoints a retired government officer and confers upon him the powers of a Judicial Magistrate First Class for the purpose of dealing with specified environmental cases for a period of one year. Which of the following is most accurate under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "The appointment is invalid because only serving judicial officers may exercise magistrate powers.",
      "The appointment is valid if the officer possesses qualifications or legal experience prescribed by the High Court.",
      "Such appointment requires approval of Parliament.",
      "The officer automatically becomes a permanent judicial magistrate."
    ],
    "answer": 1,
    "explanation": "Under Section 11 of the BNSS, 2023 (formerly Section 13 CrPC), the High Court may confer powers of a Special Judicial Magistrate on a retired or serving government officer possessing prescribed legal qualifications/experience for a term not exceeding one year at a time."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "In which landmark case was the \"Basic Structure\" doctrine propounded?",
    "options": [
      "The Golaknath versus State of Punjab case",
      "The Kesavananda Bharati versus State of Kerala",
      "The Minerva Mills versus Union of India",
      "The Waman Rao versus Union of India"
    ],
    "answer": 1,
    "explanation": "The Basic Structure doctrine—holding that Parliament's amending power under Article 368 cannot alter the Constitution's essential features—was propounded in Kesavananda Bharati v. State of Kerala (1973)."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "A tribunal consisting of three officers gives a legally binding judgement which becomes final unless appealed. Under the Bharatiya Nyaya Sanhita, 2023 in India, these officers would collectively be regarded as:",
    "options": [
      "Arbitrators only",
      "Witnesses",
      "A court and its members as judges while acting judicially",
      "Administrative authorities with no judicial status"
    ],
    "answer": 2,
    "explanation": "Under Sections 2(5) and 2(16) of the BNS, 2023, a body of persons empowered by law to give a definitive judgment in a legal proceeding acts as a 'Court', and its members are 'Judges' while acting judicially."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "In a dispute over the genuineness of a will under the Bharatiya Sakshya Adhiniyam, 2023 (BSA), a party introduces evidence that the deceased consulted a lawyer and prepared multiple earlier wills before finalising the disputed will. This evidence is relevant because:",
    "options": [
      "It proves fraud directly.",
      "It is relevant as preparation and conduct under Section 6.",
      "It is conclusive proof of execution.",
      "It is irrelevant since it is prior in time."
    ],
    "answer": 1,
    "explanation": "Under Section 6 of the BSA, 2023 (formerly Section 8 IEA), previous conduct and preparation—such as consulting lawyers and drafting earlier wills—are relevant facts when the genuineness of a disputed will is in issue."
  },
  {
    "topic": "Constitutional & Non-Constitutional Bodies",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_bodies",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "According to Article 76(1) of the Indian Constitution, a person appointed as Attorney-General for India must be qualified to be appointed as a:",
    "options": [
      "District Judge",
      "High Court Judge",
      "Supreme Court Judge",
      "Member of Parliament"
    ],
    "answer": 2,
    "explanation": "Under Article 76(1), the President appoints a person who is qualified to be appointed a Judge of the Supreme Court to be the Attorney-General for India."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "Which constitutional amendment reduced the voting age in India from 21 years to 18 years?",
    "options": [
      "42nd Amendment",
      "44th Amendment",
      "61st Amendment",
      "73rd Amendment"
    ],
    "answer": 2,
    "explanation": "The 61st Constitutional Amendment Act, 1988 (effective March 1989) amended Article 326 to lower the voting age for Lok Sabha and State Assembly elections from 21 years to 18 years."
  },
  {
    "topic": "Constitutional & Non-Constitutional Bodies",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_bodies",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "The Finance Commission of India is constituted by the President under which Article?",
    "options": [
      "Article 280",
      "Article 148",
      "Article 324",
      "Article 315"
    ],
    "answer": 0,
    "explanation": "Article 280 mandates the President to constitute a Finance Commission every five years (or earlier) to recommend tax devolution and grants-in-aid between the Union and the States."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "Arrange the following developments in federal structure chronologically:\n1. Formation of Inter-State Council\n2. 73rd Constitutional Amendment\n3. GST Council formation",
    "options": [
      "1-2-3",
      "3-2-1",
      "2-3-1",
      "1-3-2"
    ],
    "answer": 0,
    "explanation": "Chronological order: Inter-State Council established in May 1990 (1) → 73rd Constitutional Amendment enacted in December 1992 (2) → GST Council established in September 2016 under the 101st Amendment (3). Sequence: 1–2–3."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "According to Article 64 of the Indian Constitution, the Vice-President of India is the ex officio Chairman of the:",
    "options": [
      "Lok Sabha",
      "Legislative Assembly",
      "Council of States",
      "Council of Ministers"
    ],
    "answer": 2,
    "explanation": "Under Article 64, the Vice-President of India is the ex-officio Chairman of the Council of States (Rajya Sabha) and does not hold any other office of profit."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "Under the Bharatiya Nyaya Sanhita, 2023, what is the punishment for cyber stalking?",
    "options": [
      "Imprisonment for life",
      "Imprisonment up to 1 year",
      "Imprisonment up to 3 years and a fine",
      "A fine of ₹1 lakh"
    ],
    "answer": 2,
    "explanation": "Under Section 78(2) of the BNS, 2023 (stalking, including monitoring electronic/digital communication), a first conviction carries imprisonment up to 3 years and a fine (and up to 5 years with fine on subsequent conviction)."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "Article 124 of the Constitution of India details the establishment and composition of which constitutional body?",
    "options": [
      "High Court",
      "Supreme Court",
      "Election Commission",
      "Finance Commission"
    ],
    "answer": 1,
    "explanation": "Article 124 establishes the Supreme Court of India, prescribing its composition, appointment of Judges, and removal procedure."
  },
  {
    "topic": "State Legislature & Local Government",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_state_legislature_local_gov",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "Under which Article of the Indian Constitution is the Metropolitan Planning Committee provided?",
    "options": [
      "Article 243ZD",
      "Article 243ZE",
      "Article 243ZF",
      "Article 243ZG"
    ],
    "answer": 1,
    "explanation": "Article 243ZE (inserted by the 74th Constitutional Amendment Act, 1992) provides for the constitution of a Committee for Metropolitan Planning in every metropolitan area."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "The doctrine of Basic Structure of the Constitution was propounded in which case and relates to which Article?",
    "options": [
      "Kesavananda Bharati Case; Article 368",
      "Golaknath Case; Article 21",
      "Maneka Gandhi Case; Article 14",
      "Minerva Mills Case; Article 356"
    ],
    "answer": 0,
    "explanation": "In Kesavananda Bharati v. State of Kerala (1973), the Supreme Court held that while Parliament can amend any part of the Constitution under Article 368, it cannot destroy its Basic Structure."
  },
  {
    "topic": "Supreme Court & High Court",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_judiciary",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "Which article of the Constitution of India empowers a High Court to issue writs?",
    "options": [
      "Article 226",
      "Article 32",
      "Article 132",
      "Article 270"
    ],
    "answer": 0,
    "explanation": "Article 226 empowers High Courts to issue writs (Habeas Corpus, Mandamus, Prohibition, Certiorari, Quo Warranto) for enforcing both Fundamental Rights and any other legal rights."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "Which Article empowers the President to promulgate Ordinances during recess of Parliament?",
    "options": [
      "Article 123 of the Indian Constitution",
      "Article 213 of the Indian Constitution",
      "Article 110 of the Indian Constitution",
      "Article 108 of the Indian Constitution"
    ],
    "answer": 0,
    "explanation": "Article 123 empowers the President to promulgate Ordinances during the recess of Parliament when immediate legislative action is necessary."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "Which Home Affairs Minister has also been the 1st Minister of Co-operation since July 2021?",
    "options": [
      "Amit Shah",
      "J.P. Nadda",
      "Nitin Gadkari",
      "Rajnath Singh"
    ],
    "answer": 0,
    "explanation": "Amit Shah has served as Union Minister of Home Affairs since May 2019 and became India's first Minister of Co-operation when the new Ministry was created in July 2021."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "27OS3",
    "shiftLabel": "27 Oct Shift 3",
    "examDateLabel": "27 Oct 2026 · Shift 3",
    "question": "What is the primary objective of the Bharatiya Sakshya Adhiniyam, 2023?",
    "options": [
      "To regulate the conduct of civil trials",
      "To consolidate and amend the law relating to evidence",
      "To reform criminal sentencing procedures",
      "To establish fast-track courts"
    ],
    "answer": 1,
    "explanation": "As stated in its Long Title, the Bharatiya Sakshya Adhiniyam (BSA), 2023 was enacted 'to consolidate and to provide for general rules and principles of evidence for fair trial', replacing the Indian Evidence Act, 1872."
  },
  {
    "topic": "Constitutional & Non-Constitutional Bodies",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_bodies",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "Under which Article of the Indian Constitution provides for the formation of the Finance Commission?",
    "options": [
      "Article 263",
      "Article 280",
      "Article 285",
      "Article 324"
    ],
    "answer": 1,
    "explanation": "Article 280 provides for the establishment of the Finance Commission as a quasi-judicial body to recommend vertical and horizontal distribution of tax revenues between the Centre and States."
  },
  {
    "topic": "State Legislature & Local Government",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_state_legislature_local_gov",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "Which Schedule of the Indian Constitution contains provisions related to the Panchayati Raj system?",
    "options": [
      "9th Schedule",
      "10th Schedule",
      "11th Schedule",
      "12th Schedule"
    ],
    "answer": 2,
    "explanation": "Added by the 73rd Constitutional Amendment Act, 1992, the Eleventh Schedule lists 29 functional matters over which Panchayati Raj Institutions exercise powers and responsibilities."
  },
  {
    "topic": "Fundamental Rights, DPSPs & Fundamental Duties",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_fundamental_rights_dpsp_duties",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "Which of the following is not a Directive Principle of State Policy under Part IV of the Indian Constitution?",
    "options": [
      "Protection of environment",
      "Right to constitutional remedies",
      "Equal pay for equal work",
      "Promotion of village panchayats"
    ],
    "answer": 1,
    "explanation": "Right to Constitutional Remedies (Article 32) is a Fundamental Right under Part III of the Constitution, not a Directive Principle of State Policy (Part IV, Articles 36–51)."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "What does the Bharatiya Nyaya Sanhita (BNS), 2023 propose regarding the role of digital evidence in criminal cases?",
    "options": [
      "Digital evidence can only be used if it is manually compiled",
      "Digital evidence is not admissible in court without physical copies",
      "Digital evidence must be verified and authenticated for it to be used in court",
      "All digital evidence is automatically accepted in legal proceedings"
    ],
    "answer": 2,
    "explanation": "Under India's new criminal laws (BSA Section 63 alongside BNS/BNSS), electronic and digital evidence must be properly verified and authenticated (with hash value and statutory certificate) to be admissible in court."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "Under the Bharatiya Nyaya Sanhita, 2023 in India, which of the following actions does not satisfy the requirement of \"good faith\"?",
    "options": [
      "Acting honestly after careful verification of facts",
      "Taking a decision after exercising due care and attention",
      "Acting honestly but recklessly without proper inquiry",
      "Believing information after reasonable investigation"
    ],
    "answer": 2,
    "explanation": "Under Section 2(11) of the BNS, 2023, 'nothing is said to be done or believed in good faith which is done or believed without due care and attention'; therefore, acting recklessly without proper inquiry does NOT qualify as good faith."
  },
  {
    "topic": "Making, Features, Preamble & Sources of the Constitution",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_making_features_preamble",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Which Schedule lists the subjects under the Union, State, and Concurrent Lists?",
    "options": [
      "The Sixth Schedule of the Indian Constitution",
      "The Seventh Schedule of the Indian Constitution",
      "The Eighth Schedule of the Indian Constitution",
      "The Fifth Schedule of the Indian Constitution"
    ],
    "answer": 1,
    "explanation": "The Seventh Schedule (under Article 246) distributes legislative subjects between the Union and States across three lists: List I (Union), List II (State), and List III (Concurrent)."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "15OS1",
    "shiftLabel": "15 Oct Shift 1",
    "examDateLabel": "15 Oct 2026 · Shift 1",
    "question": "As per Article 83(2), what is the normal duration of the House of the People (Lok Sabha) from the date of its first meeting?",
    "options": [
      "Four years from its first meeting",
      "Five years from its first meeting",
      "Six years from its first meeting",
      "It is a permanent body of Parliament"
    ],
    "answer": 1,
    "explanation": "Under Article 83(2), the Lok Sabha, unless sooner dissolved, continues for five years from the date appointed for its first meeting."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "A sees a child trapped inside a burning house. To save the child, A throws the child from the roof onto a blanket held below, knowing the fall could kill the child. The child dies from the fall. Which is the strongest legal conclusion under the Bharatiya Nyaya Sanhita, 2023 in India?",
    "options": [
      "A is guilty because he knowingly caused death.",
      "A is guilty because the child did not consent.",
      "A is protected because the act was done in good faith for the child's benefit with the possibility of obtaining consent.",
      "A is protected only if the child survives."
    ],
    "answer": 2,
    "explanation": "Under Section 30 of the BNS, 2023 (formerly Section 92 IPC, Illustration a), an act done in good faith for a person's benefit without consent—when circumstances make obtaining consent impossible (e.g., dropping a child from a burning house onto a blanket)—is not an offence."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "Article 63 of the Indian Constitution provides for the office of the:",
    "options": [
      "President",
      "Prime Minister",
      "Vice-President",
      "Speaker"
    ],
    "answer": 2,
    "explanation": "Article 63 establishes the office of the Vice-President of India ('There shall be a Vice-President of India')."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "According to Article 60 of the Indian Constitution, who administers the oath of office to the President of India?",
    "options": [
      "Prime Minister",
      "Vice President",
      "Chief Justice of India",
      "Speaker of the Lok Sabha"
    ],
    "answer": 2,
    "explanation": "Under Article 60, the oath or affirmation of office to the President of India is administered by the Chief Justice of India (or, in their absence, the senior-most Judge of the Supreme Court available)."
  },
  {
    "topic": "Making, Features, Preamble & Sources of the Constitution",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_making_features_preamble",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "Which historical document significantly influenced the extensive length of the Indian Constitution?",
    "options": [
      "Government of India Act of 1919",
      "Indian Independence Act of 1947",
      "Government of India Act of 1935",
      "Regulating Act of 1773"
    ],
    "answer": 2,
    "explanation": "The bulky, detailed structure of the Indian Constitution drew heavily from the Government of India Act, 1935, which supplied its federal scheme, office of Governor, judiciary, public service commissions, and administrative details."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "15OS1",
    "shiftLabel": "15 Oct Shift 1",
    "examDateLabel": "15 Oct 2026 · Shift 1",
    "question": "What is the maximum number of members nominated by the President to the Rajya Sabha according to Article 80 of the Indian Constitution?",
    "options": [
      "Ten members of the Council",
      "Twelve members of the Council",
      "Fourteen members of the Council",
      "Fifteen members of the Council"
    ],
    "answer": 1,
    "explanation": "Under Article 80(1)(a) and 80(3), the President nominates 12 members to the Rajya Sabha having special knowledge or practical experience in literature, science, art, and social service."
  },
  {
    "topic": "State Legislature & Local Government",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_state_legislature_local_gov",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "Which one of the following Chief Ministers of West Bengal was sworn in May 2011?",
    "options": [
      "Mamata Banerjee",
      "Suvendu Adhikari",
      "Partha Chatterjee",
      "Abhishek Banerjee"
    ],
    "answer": 0,
    "explanation": "Mamata Banerjee (All India Trinamool Congress) was first sworn in as Chief Minister of West Bengal on 20 May 2011 and has remained in office through consecutive electoral victories."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "16OS2",
    "shiftLabel": "16 Oct Shift 2",
    "examDateLabel": "16 Oct 2026 · Shift 2",
    "question": "The provisions relating to anti-defection are contained in which Schedule of the Indian Constitution?",
    "options": [
      "Eighth Schedule",
      "Ninth Schedule",
      "Tenth Schedule",
      "Eleventh Schedule"
    ],
    "answer": 2,
    "explanation": "Added by the 52nd Constitutional Amendment Act, 1985, the Tenth Schedule contains provisions for disqualification of legislators on the ground of defection (Anti-Defection Law)."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "16OS3",
    "shiftLabel": "16 Oct Shift 3",
    "examDateLabel": "16 Oct 2026 · Shift 3",
    "question": "Which of the following is a benefit received by a retired President of India?",
    "options": [
      "Lifetime free international travel for self and spouse",
      "Appointment as Governor of a State with Cabinet rank benefits",
      "Rent-free furnished bungalow, personal staff, and ₹2.5 lakh monthly pension",
      "Membership to the Rajya Sabha for life"
    ],
    "answer": 2,
    "explanation": "Under the President's Emoluments and Pension Act, 1951 (as amended), a retired President receives a monthly pension equal to 50% of the President's ₹5 lakh salary (₹2.5 lakh/month), a rent-free furnished residence, personal staff, medical care, and free travel."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "16OS3",
    "shiftLabel": "16 Oct Shift 3",
    "examDateLabel": "16 Oct 2026 · Shift 3",
    "question": "The Bharatiya Nyaya Sanhita (BNS) replaces which of the following?",
    "options": [
      "Code of Civil Procedure",
      "Indian Penal Code",
      "Criminal Procedure Code",
      "Indian Evidence Act"
    ],
    "answer": 1,
    "explanation": "Effective 1 July 2024, the Bharatiya Nyaya Sanhita (BNS), 2023 replaced the colonial-era Indian Penal Code (IPC), 1860 as India's substantive criminal code."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "Which constitutional amendment introduced the Goods and Services Tax (GST) in India?",
    "options": [
      "97th Amendment",
      "99th Amendment",
      "101st Amendment",
      "102nd Amendment"
    ],
    "answer": 2,
    "explanation": "The 101st Constitutional Amendment Act, 2016 established the constitutional framework for the Goods and Services Tax (GST), inserting Articles 246A, 269A, and 279A."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "As per Article 53 of the Indian Constitution, in whom does the executive authority of the Union formally reside?",
    "options": [
      "Prime Minister of India",
      "Council of Ministers",
      "President of India",
      "Parliament of India"
    ],
    "answer": 2,
    "explanation": "Under Article 53(1), the executive power of the Union is formally vested in the President of India and exercised either directly or through subordinate officers in accordance with the Constitution."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "In India, which constitutional authority can recommend the imposition of President's Rule in a State by sending a report to the President under Article 356?",
    "options": [
      "Election Commission",
      "Chief Minister of the State",
      "Governor of the State",
      "Chief Justice of India"
    ],
    "answer": 2,
    "explanation": "Under Article 356, the President may proclaim President's Rule in a State on receipt of a report from the Governor of the State (or otherwise) if satisfied that constitutional machinery has failed."
  },
  {
    "topic": "Parliament",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_parliament",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "The Rajya Sabha in the Constitution of India represents:",
    "options": [
      "The people of India directly",
      "The local bodies of India",
      "The judiciary of India",
      "The States and Union Territories of India"
    ],
    "answer": 3,
    "explanation": "Rajya Sabha (Council of States) is the upper chamber of Parliament representing the States and Union Territories of India (currently Delhi, Puducherry, and Jammu & Kashmir)."
  },
  {
    "topic": "Fundamental Rights, DPSPs & Fundamental Duties",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_fundamental_rights_dpsp_duties",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Fundamental Rights are contained in which part of the Indian Constitution?",
    "options": [
      "Part II",
      "Part III",
      "Part IV",
      "Part I"
    ],
    "answer": 1,
    "explanation": "Fundamental Rights are enshrined in Part III of the Constitution of India (Articles 12 to 35), often described as the Magna Carta of India."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "Match the following Constitutional Articles (List I) with their provisions (List II) and select the correct option:\nList I (Articles) List II (Provisions)\nI. Article 140 1. Formation of the Finance Commission\nII. Article 280 2. Provision for President's Rule\nIII. Article 356 3. Ancillary powers of the Supreme Court",
    "options": [
      "I-1, II-2, III-3",
      "I-3, II-1, III-2",
      "I-2, II-3, III-1",
      "I-3, II-2, III-1"
    ],
    "answer": 1,
    "explanation": "Article 140 provides for ancillary powers of the Supreme Court (3); Article 280 provides for the Finance Commission (1); and Article 356 provides for President's Rule in States (2). Correct match: I–3, II–1, III–2."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "A and B jointly decide to starve prisoner Z to death. A withholds food during the first three days, and B continues the omission during the next three days, causing Z's death. Under Section 3(8) of the Bharatiya Nyaya Sanhita, 2023 in India, which of the following best describes their liability?",
    "options": [
      "Only B is guilty because his omission directly caused death.",
      "Only A is guilty because he initiated the act.",
      "Both A and B are guilty of murder through intentional cooperation.",
      "Neither is guilty because omission alone cannot constitute murder."
    ],
    "answer": 2,
    "explanation": "Under Section 3(8) of the BNS, 2023 (formerly Section 37 IPC, Illustration c), when an offence is committed by means of several acts, whoever intentionally cooperates by doing any one of those acts commits that offence; hence both jailers A and B who intentionally starved Z to death are guilty of murder."
  },
  {
    "topic": "Making, Features, Preamble & Sources of the Constitution",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_making_features_preamble",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "Which document is known as the 'Identity Card' of the Indian Constitution?",
    "options": [
      "The Preamble",
      "The Directive Principles of State Policy",
      "The Seventh Schedule",
      "The Fundamental Rights"
    ],
    "answer": 0,
    "explanation": "Eminent jurist N.A. Palkhivala famously called the Preamble the 'Identity Card of the Constitution' because it encapsulates its core philosophy and objectives."
  },
  {
    "topic": "Making, Features, Preamble & Sources of the Constitution",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_making_features_preamble",
    "shiftCode": "27OS3",
    "shiftLabel": "27 Oct Shift 3",
    "examDateLabel": "27 Oct 2026 · Shift 3",
    "question": "__________ falls exclusively under the Union List.",
    "options": [
      "Forests",
      "Foreign Affairs",
      "Labour",
      "Public Welfare"
    ],
    "answer": 1,
    "explanation": "Foreign Affairs (Entry 10) is exclusively in the Union List (List I), whereas Forests (Entry 17A) and Labour Welfare (Entry 24) are in the Concurrent List and Public Health (Entry 6) is in the State List."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "A surgeon performs a risky operation on Z with Z's valid consent. The surgeon knows death is likely but acts in good faith solely to cure Z, without intending death. Z dies during surgery. Which of the following best reflects the legal principle under the Bharatiya Nyaya Sanhita, 2023 in India?",
    "options": [
      "The surgeon is guilty because knowledge of likely death always creates liability.",
      "The Surgeon protected as act was in good faith with Z's consent for Z's benefit.",
      "The surgeon is protected only if death was impossible to foresee.",
      "Consent is irrelevant where death occurs."
    ],
    "answer": 1,
    "explanation": "Under Section 26 of the BNS, 2023 (formerly Section 88 IPC), a surgeon who performs a risky operation in good faith for the patient's benefit with valid consent, without intending to cause death, commits no offence even if the operation proves fatal."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "Who has been India's 30th Minister of External Affairs since May 2019?",
    "options": [
      "Subrahmanyam Jaishankar",
      "Smriti Irani",
      "Hardeep Singh Puri",
      "Nirmala Sitharaman"
    ],
    "answer": 0,
    "explanation": "Dr. Subrahmanyam Jaishankar took office in May 2019 as India's 30th Minister of External Affairs and continued in the role following the 2024 general election."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "A victim in a serious criminal case wants her privately chosen advocate to actively assist the prosecution alongside the special public prosecutor appointed by the state. Which of the following is correct under the Bharatiya Nagarik Suraksha Sanhita, 2023 in India?",
    "options": [
      "Victims have no role once prosecution begins.",
      "A victim's advocate may assist the prosecution if the court permits.",
      "Only the Public Prosecutor may appear in criminal trials.",
      "Victim participation is allowed only in magistrate courts."
    ],
    "answer": 1,
    "explanation": "Under the proviso to Section 18(8) of the BNSS, 2023 (formerly Section 24(8) CrPC), the Court may permit the victim to engage an advocate of their choice to assist the prosecution."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "As per Article 62(2) of the Constitution, if the office of the President falls vacant due to death, resignation, or removal, what is the maximum time limit prescribed for holding the election to fill that vacancy?",
    "options": [
      "Three months of vacancy",
      "Six months of vacancy",
      "Nine months of vacancy",
      "One year of vacancy"
    ],
    "answer": 1,
    "explanation": "Under Article 62(2), an election to fill a vacancy in the office of President caused by death, resignation, or removal must be held as soon as possible and in no case later than six months from the date of the vacancy."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "Which of the following digital elements are now admissible as primary evidence under the Bharatiya Sakshya Adhiniyam, 2023?",
    "options": [
      "Only CCTV footage",
      "Only emails",
      "Emails, SMS, WhatsApp chats, and cloud data",
      "Only SMS"
    ],
    "answer": 2,
    "explanation": "Under Section 57 (and Section 61) of the BSA, 2023, electronic and digital records—including emails, SMS, WhatsApp messages, server logs, and cloud data—are accorded primary evidentiary status on par with paper documents."
  },
  {
    "topic": "Fundamental Rights, DPSPs & Fundamental Duties",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_fundamental_rights_dpsp_duties",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "The Father of the Indian Constitution, Dr. B.R. Ambedkar, termed which right as the \"Heart and Soul\" of the Constitution?",
    "options": [
      "Right to economic and social equality",
      "Right to freedom",
      "Right to constitutional remedies",
      "Right to religious freedom"
    ],
    "answer": 2,
    "explanation": "Dr. B.R. Ambedkar described Article 32 (Right to Constitutional Remedies) as the 'Heart and Soul of the Constitution' because it makes all other Fundamental Rights enforceable."
  },
  {
    "topic": "State Legislature & Local Government",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_state_legislature_local_gov",
    "shiftCode": "5OS3",
    "shiftLabel": "5 Oct Shift 3",
    "examDateLabel": "05 Oct 2026 · Shift 3",
    "question": "Match the following Schedules with their subject matter:\nColumn A (Schedule) Column B (Subject Matter)\nA. Seventh Schedule 1. Languages recognized by the Constitution\nB. Eighth Schedule 2. Distribution of powers between Union and States\nC. Eleventh Schedule 3. Municipalities: Functional items\nD. Twelfth Schedule 4. Panchayats: Functional items",
    "options": [
      "A–1, B–2, C–3, D–4",
      "A–2, B–1, C–4, D–3",
      "A–4, B–3, C–1, D–2",
      "A–3, B–4, C–2, D–1"
    ],
    "answer": 1,
    "explanation": "Seventh Schedule: Union/State/Concurrent power distribution (2); Eighth Schedule: 22 recognized languages (1); Eleventh Schedule: Panchayats' 29 functional items (4); Twelfth Schedule: Municipalities' 18 functional items (3). Match: A–2, B–1, C–4, D–3."
  },
  {
    "topic": "Making, Features, Preamble & Sources of the Constitution",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_making_features_preamble",
    "shiftCode": "23OS3",
    "shiftLabel": "23 Oct Shift 3",
    "examDateLabel": "23 Oct 2026 · Shift 3",
    "question": "The Constitution is described as:",
    "options": [
      "A rigid, ceremonial text",
      "A purely legal code without moral content",
      "A moral compass and embodiment of people's aspirations",
      "A relic of colonial rule"
    ],
    "answer": 2,
    "explanation": "Beyond being a legal document, the Constitution serves as India's moral compass, embodying its citizens' democratic values, justice, liberty, equality, and fraternity."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "Under which Article of the Indian Constitution was the Emergency of 1975 declared?",
    "options": [
      "Article 152",
      "Article 252",
      "Article 286",
      "Article 352"
    ],
    "answer": 3,
    "explanation": "The National Emergency of June 1975 was proclaimed by President Fakhruddin Ali Ahmed under Article 352 on the ground of 'internal disturbance' (later replaced with 'armed rebellion' by the 44th Amendment, 1978)."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "What does the First Schedule of the Indian Constitution contain?",
    "options": [
      "State names",
      "Oath forms",
      "Salary scales",
      "Rajya Sabha"
    ],
    "answer": 0,
    "explanation": "The First Schedule of the Constitution lists the names and territorial extents of all States and Union Territories of India (corresponding to Articles 1 and 4)."
  },
  {
    "topic": "Emergency & Constitutional Amendments",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_emergency_amendments",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "In India, which Constitutional Amendment Act is popularly known as the \"Mini-Constitution\"?",
    "options": [
      "7th Amendment Act",
      "42nd Amendment Act",
      "44th Amendment Act",
      "73rd Amendment Act"
    ],
    "answer": 1,
    "explanation": "The 42nd Constitutional Amendment Act, 1976 introduced sweeping changes across the Preamble, Fundamental Duties, DPSPs, Parliament, and Judiciary, earning it the title 'Mini-Constitution'."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "A catches B committing simple theft of a bicycle. B begins running away without violence. A shoots and kills B solely to recover the bicycle. Which of the following is correct under the Bharatiya Nyaya Sanhita, 2023 in India?",
    "options": [
      "A is justified because private defence of property always includes killing a thief.",
      "A is justified because the theft had already occurred.",
      "A is not justified since the right didn't extend to causing death here.",
      "A is justified because the property had not yet been recovered."
    ],
    "answer": 2,
    "explanation": "Under Section 41 of the BNS, 2023 (formerly Section 103 IPC), the right of private defence of property extends to causing death only in grave offences like robbery, house-breaking at night, or arson—not against simple non-violent theft where no danger of death or grievous hurt exists."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "Which of the following best defines a \"document\" under the Bharatiya Sakshya Adhiniyam, 2023?",
    "options": [
      "Only written paper records signed by parties",
      "Only electronic records generated by computers",
      "Any matter recorded by letters, figures, marks, or electronic or digital means intended for recording matter",
      "Only officially certified records"
    ],
    "answer": 2,
    "explanation": "Section 2(1)(d) of the BSA, 2023 expands the definition of 'document' to expressly include electronic and digital records alongside written matter."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "Under the Bharatiya Sakshya Adhiniyam, which of the following is considered a primary source of evidence in the digital era?",
    "options": [
      "Printouts of WhatsApp chats without digital signature verification",
      "Newspaper reports about a digital crime",
      "Certified copies of electronic records with hash value authentication",
      "Oral confessions made to a police officer"
    ],
    "answer": 2,
    "explanation": "Section 63 of the BSA, 2023 governs admissibility of electronic records, requiring proper authentication via a statutory certificate (including hash value verification) to prove integrity and prevent tampering."
  },
  {
    "topic": "Fundamental Rights, DPSPs & Fundamental Duties",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_fundamental_rights_dpsp_duties",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "Which article of the Constitution is called the 'Heart and Soul' by Dr. B.R. Ambedkar?",
    "options": [
      "Article 20",
      "Article 19",
      "Article 32",
      "Article 14"
    ],
    "answer": 2,
    "explanation": "Article 32 (Right to Constitutional Remedies) was termed the 'Heart and Soul of the Constitution' by Dr. B.R. Ambedkar for empowering citizens to directly approach the Supreme Court for enforcement of Fundamental Rights."
  },
  {
    "topic": "Fundamental Rights, DPSPs & Fundamental Duties",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_fundamental_rights_dpsp_duties",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "Which of the following best reflects the intent of Article 44 of the Indian Constitution regarding the Uniform Civil Code (UCC)?",
    "options": [
      "It is impossible due to diversity.",
      "It is already fully implemented.",
      "It requires balanced, inclusive, and gradual implementation.",
      "It should be rejected completely."
    ],
    "answer": 2,
    "explanation": "Article 44 (a Directive Principle) directs the State to endeavour to secure a Uniform Civil Code (UCC) across India, envisioning balanced, inclusive, and consensus-driven reform rather than abrupt imposition."
  },
  {
    "topic": "State Legislature & Local Government",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_state_legislature_local_gov",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "A State Legislature in India is said to be bicameral when it consists of:",
    "options": [
      "Legislative Assembly and Legislative Council",
      "Governor and Council of Ministers",
      "High Court and Assembly",
      "Governor and Assembly"
    ],
    "answer": 0,
    "explanation": "Under Article 168, a bicameral State Legislature consists of the Governor and two Houses: the Legislative Assembly (Vidhan Sabha) and the Legislative Council (Vidhan Parishad)."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "What of the following is a major reform in the Bharatiya Nagarik Suraksha Sanhita regarding FIRs (First Information Reports)?",
    "options": [
      "FIRs can no longer be filed",
      "FIRs will now require court approval first",
      "FIRs can be filed online and via electronic communication",
      "FIRs must be handwritten only"
    ],
    "answer": 2,
    "explanation": "Section 173 of the BNSS, 2023 modernizes FIR registration by introducing e-FIR (filing via electronic communication, signed within 3 days) and Zero FIR (filing at any police station regardless of jurisdiction)."
  },
  {
    "topic": "President, Vice President & Council of Ministers",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_union_executive",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "Under Article 65 of the Constitution of India, who acts as President when a vacancy occurs due to death, resignation, or removal of the President?",
    "options": [
      "Prime Minister",
      "Chief Justice of India",
      "Vice-President",
      "Speaker of Lok Sabha"
    ],
    "answer": 2,
    "explanation": "Under Article 65(1), when a vacancy occurs in the office of President due to death, resignation, or removal, the Vice-President acts as President until a new President is elected."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "5OS3",
    "shiftLabel": "5 Oct Shift 3",
    "examDateLabel": "05 Oct 2026 · Shift 3",
    "question": "According to BNSS, what does the term \"bail\" mean?",
    "options": [
      "Arrest under judicial supervision",
      "Police custody under specific terms",
      "Release from custody on conditions imposed by Court or officer",
      "Removal of charges before trial"
    ],
    "answer": 2,
    "explanation": "Section 2(1)(b) of the BNSS, 2023 formally defines 'bail' for the first time as the release of a person accused or suspected of an offence from legal custody upon conditions imposed by an officer or Court on execution of a bond or bail bond."
  },
  {
    "topic": "Important Acts & New Laws",
    "subTopic": "Polity",
    "headingId": "indian-polity",
    "targetQuizId": "default_ga_polity_important_acts_criminal_laws",
    "shiftCode": "23OS3",
    "shiftLabel": "23 Oct Shift 3",
    "examDateLabel": "23 Oct 2026 · Shift 3",
    "question": "What does the term \"audio-video electronic means\" include under BNSS, 2023?",
    "options": [
      "Telephonic conversations only",
      "Written correspondence through post",
      "Video conferencing and electronic communication devices",
      "Telegram or fax only"
    ],
    "answer": 2,
    "explanation": "Section 2(1)(a) of the BNSS, 2023 defines 'audio-video electronic means' to include video conferencing, recording of processes, and electronic communication devices for digital trials and hearings."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "The Break-event Chart portrays the relationship between:",
    "options": [
      "Price, cost, profit",
      "Cost, volume, profit",
      "Price, sales, profit",
      "Cost, sales, production"
    ],
    "answer": 1,
    "explanation": "A break-even chart depicts Cost–Volume–Profit (CVP) relationships, showing the exact output volume where total revenue equals total cost (zero profit/loss)."
  },
  {
    "topic": "Money & Banking",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_money_banking",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "Which development during the post-1991 reform period enabled services such as accounting, banking, music recording, film editing and clinical advice to be outsourced to India?",
    "options": [
      "Expansion of digital communication networks",
      "Liberalisation of foreign trade policies",
      "Improvement in telecommunication links",
      "Growth of public sector enterprises"
    ],
    "answer": 2,
    "explanation": "Rapid expansion of telecommunication and IT links after 1991—combined with low wage rates and skilled English-speaking manpower—made India a premier global destination for outsourcing."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Which of the following sectors was declared the \"prime moving force\" of the Indian economy under the Tenth Five-Year Plan (2002–2007)?",
    "options": [
      "Industrial sector",
      "Agriculture sector",
      "Service sector",
      "External trade sector"
    ],
    "answer": 1,
    "explanation": "The Tenth Five-Year Plan (2002–2007) explicitly declared the Agriculture sector as the 'prime moving force' of the Indian economy to achieve inclusive 8% GDP growth."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "Which of the following was the primary stabilisation measures taken under the New Economic Policy (NEP) of 1991?",
    "options": [
      "Long-term measures to improve efficiency",
      "Short-term measures to control inflation",
      "Measures to increase international competitiveness",
      "Measures to remove rigidities in the economy"
    ],
    "answer": 1,
    "explanation": "Under the New Economic Policy (1991), stabilisation measures were short-term steps aimed at correcting the balance of payments deficit and bringing inflation under control, whereas structural reforms were long-term."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "Quantitative restrictions introduced in 1991 reforms on imports on manufactured consumer goods and agricultural products, were fully removed in which year?",
    "options": [
      "April 1991",
      "April 1996",
      "April 2001",
      "April 2004"
    ],
    "answer": 2,
    "explanation": "Following commitments under the WTO, India fully removed quantitative restrictions (import quotas) on manufactured consumer goods and agricultural products in April 2001."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "The shift from an officially administered exchange-rate system to a market-determined exchange-rate system is an example of which type of reform?",
    "options": [
      "Industrial exchange policy reform",
      "Public-sector exchange ownership reform",
      "Fiscal exchange policy reform",
      "Foreign exchange reform"
    ],
    "answer": 3,
    "explanation": "Moving from an administered (fixed) exchange rate regime to a market-determined exchange rate formed the core of India's 1991–93 foreign exchange reforms."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "Which of the following areas experienced limits on public expenditure during the economic reforms introduced in India in 1991?",
    "options": [
      "Defence, transport and communication services",
      "Industry, trade and commerce",
      "Education, health and rural development",
      "Banking, life insurance and finance"
    ],
    "answer": 2,
    "explanation": "Post-1991 fiscal consolidation curbed public expenditure growth, particularly constraining outlays on social and rural sectors such as education, health, and rural development."
  },
  {
    "topic": "National Income",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_national_income",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "What were the specific targeted growth rates for Real GDP and the agriculture sector established under the Twelfth Five- Year Plan (2012–2017)?",
    "options": [
      "Real GDP: 9.0%, Agriculture: 3.7%",
      "Real GDP: 8.0%, Agriculture: 4.0%",
      "Real GDP: 7.6%, Agriculture: 4.5%",
      "Real GDP: 6.5%, Agriculture: 3.5%"
    ],
    "answer": 1,
    "explanation": "The Twelfth Five-Year Plan (2012–2017) targeted an annual average real GDP growth rate of 8.0% and an agricultural sector growth rate of 4.0%."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "Which committee was appointed in 1993 to examine insurance sector reforms following the 1991 economic reforms?",
    "options": [
      "Chelliah Committee",
      "Malhotra Committee",
      "Tandon Committee",
      "Rajan Committee"
    ],
    "answer": 1,
    "explanation": "The Malhotra Committee (chaired by former RBI Governor R.N. Malhotra, 1993) recommended opening India's insurance sector to private participation and establishing an independent regulator (IRDA)."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "If the price of the commodity decreases from Rs. 100 to Rs. 105, and the quantity demanded decreases from 100 to 115, then what is the value of the price elasticity?",
    "options": [
      "0.33",
      "3",
      "0.91",
      "1.09"
    ],
    "answer": 1,
    "explanation": "Price elasticity of demand $E_d = \\frac{\\%\\Delta Q}{\\%\\Delta P} = \\frac{15/100}{5/100} = \\frac{15\\%}{5\\%} = 3$."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "Which of the following would cause a movement along a supply curve rather than a shift in the supply curve?",
    "options": [
      "An improvement in production technology",
      "An increase in the number of producers",
      "An increase in the commodity's own price",
      "An increase in input prices"
    ],
    "answer": 2,
    "explanation": "A movement along the same supply curve (expansion or contraction of supply) is caused solely by a change in the commodity's own price, holding all other factors constant."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "In the Third Five-Year Plan, which trade policy approach was primarily adopted to enhance the nation's foreign exchange earnings?",
    "options": [
      "Promotion of import-intensive industries",
      "Trade liberalization",
      "Implementation of currency devaluation measures",
      "Export promotion"
    ],
    "answer": 3,
    "explanation": "The Third Five-Year Plan (1961–1966) emphasized export promotion alongside import substitution to boost foreign exchange earnings and support self-reliant industrial growth."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "28OS3",
    "shiftLabel": "28 Oct Shift 3",
    "examDateLabel": "28 Oct 2026 · Shift 3",
    "question": "Fill in the blank:\nTax reforms under 1991 economic reforms were concerned with____.",
    "options": [
      "fiscal policy only",
      "monetary policy only",
      "industrial policy only",
      "trade policy only"
    ],
    "answer": 0,
    "explanation": "Tax reforms (rationalising direct and indirect tax rates and broadening the tax base) relate to government revenue and expenditure—the core of fiscal policy."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "What is the central idea of the Harrod-Domar model of economic growth?",
    "options": [
      "Fiscal policy interventions drive growth trajectories",
      "Growth is driven by a foreign trade surplus",
      "Growth is determined by the interaction of savings and investment",
      "Factor endowments, particularly land and labor, constrain growth possibilities"
    ],
    "answer": 2,
    "explanation": "The Harrod–Domar growth model states that economic growth rate depends directly on the national savings/investment rate ($s$) and inversely on the capital–output ratio ($v$): $g = s/v$."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "In money supply, M3 refers to which of the following?",
    "options": [
      "M1 + savings deposits with post office savings banks",
      "M1 - savings deposits with post office savings banks",
      "M1 + net time deposits of banks",
      "M1 - net time deposits of banks"
    ],
    "answer": 2,
    "explanation": "In RBI's monetary aggregates, $M_3$ (Broad Money) $= M_1 + \\text{Net time deposits of commercial banks}$."
  },
  {
    "topic": "Money & Banking",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_money_banking",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Who served as the Deputy Governor of the Reserve Bank of India alongside Governor S. Venkitaramanan during the 1991 economic crisis?",
    "options": [
      "Manmohan Singh",
      "I.G. Patel",
      "C. Rangarajan",
      "Montek Singh Ahluwalia"
    ],
    "answer": 2,
    "explanation": "During the 1991 balance of payments crisis, Dr. C. Rangarajan served as RBI Deputy Governor alongside Governor S. Venkitaramanan before succeeding him as RBI Governor in 1992."
  },
  {
    "topic": "Money & Banking",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_money_banking",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "The foreign investment limit in banks was raised to around what percentage under the 1991 reform policies?",
    "options": [
      "49%",
      "51%",
      "74%",
      "100%"
    ],
    "answer": 2,
    "explanation": "Under post-1991 financial sector reforms, the foreign investment limit in Indian private sector banks was progressively raised to 74% to infuse capital and modern banking technology."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "Which institution was envisaged to play a greater role in the planning process under the Tenth Five-Year Plan to promote balanced development?",
    "options": [
      "Reserve Bank of India",
      "Panchayati Raj Institutions",
      "International Monetary Fund",
      "Central Public Sector Enterprises"
    ],
    "answer": 1,
    "explanation": "The Tenth Five-Year Plan (2002–2007) emphasized strengthening Panchayati Raj Institutions (PRIs) to ensure decentralized planning and balanced regional development."
  },
  {
    "topic": "Money & Banking",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_money_banking",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "Which of the following refers to the purchase of government bonds by the central bank to finance the spending needs of the government?",
    "options": [
      "Primary deficit",
      "Monetised deficit",
      "Capital deficit",
      "Fiscal deficit"
    ],
    "answer": 1,
    "explanation": "Monetised deficit represents the net increase in the RBI's holdings of government securities—i.e., fiscal deficit financed directly through central bank money creation."
  },
  {
    "topic": "National Income",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_national_income",
    "shiftCode": "23OS3",
    "shiftLabel": "23 Oct Shift 3",
    "examDateLabel": "23 Oct 2026 · Shift 3",
    "question": "Which region showed a per capita income increase from 55% to 89% of the national average between 2001 and 2024?",
    "options": [
      "Bihar",
      "Uttar Pradesh",
      "Odisha",
      "Chhattisgarh"
    ],
    "answer": 2,
    "explanation": "According to the EAC-PM report 'Relative Economic Performance of Indian States: 1960–61 to 2023–24', Odisha's relative per capita income rose sharply from 55% of the national average in 2001 to 89% in 2024."
  },
  {
    "topic": "National Income",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_national_income",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "Which of the following statement regarding nominal and real GDP (Gross Domestic Product) is correct?",
    "options": [
      "Real GDP is calculated using current-year prices whereas nominal GDP uses base-year prices.",
      "Real GDP and nominal GDP always remain equal in every accounting year.",
      "Real GDP removes the effect of price changes through constant-base-year prices.",
      "Real GDP excludes services while nominal GDP includes both goods and services."
    ],
    "answer": 2,
    "explanation": "Nominal GDP values output at current market prices (reflecting both output and inflation), whereas Real GDP values output at constant base-year prices to isolate true volume growth."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "Which of the following is the correct explanation of a consumer surplus?",
    "options": [
      "What the consumer pays (-) what it is worth",
      "What the consumer is ready to pay (-) what they actually pay",
      "What the seller quotes as the price (-) what the consumer actually pays",
      "What the seller quotes as the price (-) cost of manufacturing to the seller"
    ],
    "answer": 1,
    "explanation": "Consumer surplus measures the extra benefit a buyer receives: the maximum price a consumer is willing to pay minus the actual market price paid."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "The country rankings in the World Happiness Report are based on respondents' answers to which type of measure?",
    "options": [
      "Average life evaluation scores",
      "Human Development Index scores",
      "Happiness Quotient scores",
      "Gross domestic product growth rates"
    ],
    "answer": 0,
    "explanation": "World Happiness Report rankings are derived from Gallup World Poll average life evaluation scores using the Cantril Ladder (0 to 10 scale)."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "A leftward shift in the demand curve of a commodity indicates:",
    "options": [
      "Decrease in quantity demanded",
      "Increase in demand",
      "Decrease in demand",
      "Increase in quantity demanded"
    ],
    "answer": 2,
    "explanation": "A leftward shift of the entire demand curve signifies a decrease in demand—meaning consumers buy less at every given price due to non-price factors."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "Which indicator is used to measure the standard-of-living dimension of the Human Development Index (HDI)?",
    "options": [
      "Gross National Income (GNI) per capita Purchasing Power Parity (PPP)",
      "Gross Domestic Product (GDP) per capita Purchasing Power Parity (PPP)",
      "Net National Product (NNP) per capita Purchasing Power Parity (PPP)",
      "Disposable income per capita Purchasing Power Parity (PPP)"
    ],
    "answer": 0,
    "explanation": "In the UNDP Human Development Index (HDI), the 'decent standard of living' dimension is measured by Gross National Income (GNI) per capita adjusted for Purchasing Power Parity (PPP)."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "28OS3",
    "shiftLabel": "28 Oct Shift 3",
    "examDateLabel": "28 Oct 2026 · Shift 3",
    "question": "What does a consumption combination lying below the consumer's budget line indicate?",
    "options": [
      "Some portion of the consumer's utility remains unattained.",
      "Some portion of the required expenditure exceeds the consumer's income.",
      "Some portion of the consumer's income remains unspent.",
      "Some portion of the maximum possible utility remains unattained."
    ],
    "answer": 2,
    "explanation": "Points lying strictly below (inside) the budget line are affordable bundles whose total cost is less than the consumer's available income, leaving part of the income unspent."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "Who among the following economists explained the substitution and the income effect?",
    "options": [
      "Hicks and Allen",
      "Lionel Robbins",
      "Ursula Webb",
      "Abba Lerner"
    ],
    "answer": 0,
    "explanation": "J.R. Hicks and R.G.D. Allen (1934) developed ordinal utility and indifference curve analysis, decomposing the price effect into the substitution effect and the income effect."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "What is the primary objective of the Central Inspection System under the Business Reforms Action Plan?",
    "options": [
      "Introduce inspection free regulatory procedures",
      "Introduce privately managed inspection procedures",
      "Introduce more frequent inspection procedures",
      "Introduce integrated risk based inspections"
    ],
    "answer": 3,
    "explanation": "Under the Business Reforms Action Plan (BRAP), the Central Inspection System (CIS) integrates regulatory inspections across departments using transparent, computerised risk-based selection."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "Which committee highlighted the potential of small-scale industries for rural development in 1955?",
    "options": [
      "Narasimham Committee",
      "Gadgil Committee",
      "Karve Committee",
      "Roy Committee"
    ],
    "answer": 2,
    "explanation": "Appointed in 1955, the Village and Small-Scale Industries Committee—popularly known as the Karve Committee—recommended promoting small-scale industries to generate rural employment and decentralize growth."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "Which of the following factors does NOT determine demand?",
    "options": [
      "Price of the commodity",
      "Disposable income of the consumer",
      "Price of factors of production",
      "Price of related goods"
    ],
    "answer": 2,
    "explanation": "Prices of factors of production (wages, rent, raw materials) affect production costs and are determinants of supply, not consumer demand."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "Why is the demand for transportation regarded as a derived demand?",
    "options": [
      "Transport demand arises from independent activities.",
      "Transport demand arises from other activities.",
      "Transport demand arises from luxury activities.",
      "Transport demand arises from government policies."
    ],
    "answer": 1,
    "explanation": "Transport is rarely demanded for its own sake; it is a 'derived demand' arising from the need to commute for work, education, tourism, or moving goods to markets."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "What major policy action was taken during the \"Three Annual Plans\" of India (1966–1969), colloquially called the \"Plan Holiday\"?",
    "options": [
      "Nationalization of major commercial banks",
      "Implementation of new agricultural strategies",
      "Initiation of structural economic reforms",
      "Mandatory implementation of population restrictions"
    ],
    "answer": 1,
    "explanation": "During the Plan Holiday (1966–1969, three Annual Plans), India launched the Green Revolution—adopting high-yielding variety (HYV) seeds, chemical fertilizers, and expanded irrigation to achieve food self-sufficiency."
  },
  {
    "topic": "Money & Banking",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_money_banking",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "Who was the Governor of the Reserve Bank of India (RBI) during the 1991 balance of payments crisis?",
    "options": [
      "C. Rangarajan",
      "I.G. Patel",
      "Manmohan Singh",
      "S. Venkitaramanan"
    ],
    "answer": 3,
    "explanation": "S. Venkitaramanan served as the 18th Governor of the Reserve Bank of India (December 1990 – December 1992), steering monetary and forex management through the 1991 balance of payments crisis."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "The Twenty-Point Programme (TPP) was introduced during the _________ Five-Year Plan.",
    "options": [
      "6th",
      "7th",
      "8th",
      "5th"
    ],
    "answer": 3,
    "explanation": "The Twenty-Point Programme (TPP) was first launched in July 1975 during the Fifth Five-Year Plan (1974–1979) to eradicate poverty and improve living standards."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Which of the following correctly distinguishes movement along a demand curve from a shift in the demand curve?",
    "options": [
      "Both are caused only by price changes.",
      "Movement occurs due to income changes and shifts due to price changes.",
      "Movement occurs due to own price changes, shift due to other determinants.",
      "A shift means only a change in quantity demanded."
    ],
    "answer": 2,
    "explanation": "A movement along a demand curve occurs strictly due to a change in the good's own price, whereas a shift of the demand curve is triggered by non-price determinants (income, tastes, related goods' prices)."
  },
  {
    "topic": "National Income",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_national_income",
    "shiftCode": "15OS1",
    "shiftLabel": "15 Oct Shift 1",
    "examDateLabel": "15 Oct 2026 · Shift 1",
    "question": "The Human Development Index (HDI) uses logarithmic transformation for Gross National Income (GNI) per capita, and aims to:",
    "options": [
      "Reduce the impact of extremely high incomes.",
      "Give more weight to higher incomes.",
      "Exclude income from natural resource extraction.",
      "Adjust for inflation."
    ],
    "answer": 0,
    "explanation": "HDI applies a natural logarithm to GNI per capita to capture the diminishing marginal utility of income—preventing extremely high incomes from disproportionately inflating a country's score."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "Which of the following is a Maharatna Central Public Sector Enterprise?",
    "options": [
      "Hindustan Aeronautics Limited",
      "Mahanagar Telephone Nigam Limited",
      "Indian Oil Corporation Limited",
      "Bharat Sanchar Nigam Limited"
    ],
    "answer": 2,
    "explanation": "Indian Oil Corporation Limited (IOCL) has been a flagship Maharatna CPSE since 2010 (first batch), whereas MTNL and BSNL are not Maharatnas. (Note: HAL was later upgraded to Maharatna status in October 2024; SSC follows the standard textbook list where IOCL is the canonical Maharatna.)"
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "Which government department coordinates the Business Reforms Action Plan (BRAP) exercise in India?",
    "options": [
      "Department for Promotion of Industry and Internal Trade",
      "Department for National Planning and Institutional Transformation",
      "Department for Securities Regulation and Investor Protection",
      "Department for Banking Regulation and Monetary Policy"
    ],
    "answer": 0,
    "explanation": "The Department for Promotion of Industry and Internal Trade (DPIIT), under the Ministry of Commerce and Industry, coordinates the Business Reforms Action Plan (BRAP) across States and UTs."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "7OS3",
    "shiftLabel": "7 Oct Shift 3",
    "examDateLabel": "07 Oct 2026 · Shift 3",
    "question": "Which committee/commission was appointed in 1921 to look into the separation of Railway Finances from General Finances?",
    "options": [
      "Hilton Young Commission",
      "Acworth Committee",
      "Strachey Committee",
      "Hunter Commission"
    ],
    "answer": 1,
    "explanation": "The Acworth Committee (1920–21, chaired by Sir William Acworth) recommended separating the Railway Budget from the General Budget, implemented in 1924 (and merged back in 2017)."
  },
  {
    "topic": "National Income",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_national_income",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "What is the formula for net investment?",
    "options": [
      "Gross investment - taxes",
      "Gross investment - interest expense",
      "Gross investment - depreciation",
      "Gross investment - dividend"
    ],
    "answer": 2,
    "explanation": "Net Investment $= \\text{Gross Investment} - \\text{Depreciation}$ (consumption of fixed capital), representing the actual net addition to an economy's capital stock."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "What was the primary objective of token privatisation or disinvestment under the economic reforms of 1991?",
    "options": [
      "Expanding public ownership across industries",
      "Obtaining revenue to reduce budget deficits",
      "Increasing industrial licensing requirements nationally",
      "Promoting administrative control over prices"
    ],
    "answer": 1,
    "explanation": "In the early post-1991 phase, minority/token disinvestment of PSU shares primarily aimed to raise non-debt capital receipts to bridge central fiscal and budget deficits."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "Which factor constrained industrial expansion in several sectors following the economic reforms introduced in India in 1991?",
    "options": [
      "Excessive growth in export demand",
      "Declining use of foreign technology",
      "Restrictions on private participation",
      "Inadequate investment in infrastructure"
    ],
    "answer": 3,
    "explanation": "Despite delicensing after 1991, inadequate investment in physical infrastructure—especially power supply, highways, and ports—bottlenecked rapid industrial expansion."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "As a result of post-1991 agricultural reforms, Indian policy encouraged a shift away from food grain production for domestic consumption. Under these new policy strategies, which of the following became the primary market for agricultural production?",
    "options": [
      "Domestic consumer market",
      "International export market",
      "Regulated wholesale market",
      "Cooperative procurement market"
    ],
    "answer": 1,
    "explanation": "Post-1991 trade and agricultural liberalisation encouraged commercial cultivation of export-oriented cash crops aimed at international markets rather than solely domestic food grains."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Which of the following is the best example of dynamic economic analysis?",
    "options": [
      "Examining consumer demand at a particular point in time",
      "Comparing the inflation rates of two countries during the same year",
      "Analysing how consumer demand changes over several years",
      "Examining an economy while assuming that all variables remain unchanged"
    ],
    "answer": 2,
    "explanation": "Dynamic economic analysis tracks how economic variables (such as consumer demand or growth) evolve over multiple time periods, unlike static analysis which examines a single snapshot."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "In the context of economic reforms since 1991, which form of privatisation involves transferring ownership of public enterprises entirely to the private sector?",
    "options": [
      "Cooperative ownership",
      "Joint sector partnership",
      "Total denationalisation",
      "Partial disinvestment"
    ],
    "answer": 2,
    "explanation": "Transferring 100% ownership and management control of a public sector enterprise to private buyers is termed total denationalisation (complete privatisation)."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "Adult literacy rate was replaced in Human Development Index (HDI) methodology mainly because:",
    "options": [
      "It did not receive adequate acceptance from most countries.",
      "It did not adequately reflect the education dimension.",
      "It did not adequately capture differences in educational attainment.",
      "It did not provide reliable calculations for developing countries."
    ],
    "answer": 2,
    "explanation": "In 2010, UNDP replaced adult literacy rate with Mean Years of Schooling and Expected Years of Schooling because simple literacy failed to differentiate higher levels of educational attainment across countries."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "Which aspect of agriculture witnessed a decline after the economic reforms of 1991?",
    "options": [
      "Public investment in agricultural infrastructure",
      "Private investment in agricultural development",
      "Agricultural exports in international markets",
      "Production of commercial agricultural crops"
    ],
    "answer": 0,
    "explanation": "As noted in NCERT Indian Economic Development, post-1991 fiscal compression led to a sharp decline in public investment in agricultural infrastructure (irrigation, rural roads, power, and research)."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "As an outcome of the economic reforms initiated in 1991, which sector recorded the highest average annual growth rate during 2007–12?",
    "options": [
      "Agriculture sector",
      "Industrial sector",
      "Services sector",
      "Domestic sector"
    ],
    "answer": 2,
    "explanation": "During the Eleventh Five-Year Plan (2007–2012), the Services sector recorded the highest average annual growth rate (~9.7%), driving India's overall GDP expansion."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "10OS2",
    "shiftLabel": "10 Oct Shift 2",
    "examDateLabel": "10 Oct 2026 · Shift 2",
    "question": "Which of the following best explains how Foreign Direct Investment (FDI) differs from Foreign Institutional Investment (FII)?",
    "options": [
      "Foreign Direct Investment (FDI) cannot be made in developing economies and is limited to developed countries",
      "Foreign Direct Investment (FDI) consists only of funds invested by foreign governments and excludes private investors",
      "Foreign Direct Investment (FDI) mainly involves short-term investment and trading in financial securities",
      "Foreign Direct Investment (FDI) creates a lasting interest and significant managerial influence in an enterprise"
    ],
    "answer": 3,
    "explanation": "Foreign Direct Investment (FDI) involves long-term equity investment with lasting managerial interest and technology transfer, whereas FII (Foreign Institutional Investment) is short-term portfolio capital."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "Which of the following was a specific, monitorable social target set out in India's Eleventh Five-Year Plan (2007–2012)?",
    "options": [
      "Reducing child malnutrition",
      "Expanding defence production",
      "Increasing customs revenue",
      "Privatising public enterprises"
    ],
    "answer": 0,
    "explanation": "The Eleventh Five-Year Plan (2007–2012) set 27 monitorable socioeconomic targets across six categories, prominently including halving child malnutrition among children aged 0–3 years."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "During which of the following was the enactment of the Industrial Development and Regulation Act (IDRA) of 1951, aimed at regulating India's industrial sector?",
    "options": [
      "First Five-Year Plan",
      "Second Five-Year Plan",
      "Third Five-Year Plan",
      "Fourth Five-Year Plan"
    ],
    "answer": 0,
    "explanation": "The Industries (Development and Regulation) Act (IDRA) was enacted in 1951—the opening year of the First Five-Year Plan (1951–1956)—to establish industrial licensing and regulate key industries."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "14OS3",
    "shiftLabel": "14 Oct Shift 3",
    "examDateLabel": "14 Oct 2026 · Shift 3",
    "question": "The improvement in food demand after the 1991 reforms was mainly attributed to:",
    "options": [
      "Higher economic growth",
      "Increased farm subsidies",
      "Higher import duties",
      "Expanded irrigation"
    ],
    "answer": 0,
    "explanation": "Faster post-1991 GDP growth raised household per capita incomes, strengthening effective demand for food and diversified nutritional items."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "Following the economic reforms introduced in India in 1991, why did many domestic industries face stronger competition in the Indian market?",
    "options": [
      "Due to expansion of public sector manufacturing enterprises",
      "Due to greater availability of cheaper imported goods",
      "Due to increase in industrial licensing requirements",
      "Due to higher minimum support prices nationwide"
    ],
    "answer": 1,
    "explanation": "Lowering customs tariffs and lifting import quotas after 1991 exposed domestic manufacturers to stiffer competition from cheaper, higher-quality foreign imports."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "Under the economic reforms introduced since 1991, which of the following pairs of Central Public Sector Enterprises (CPSEs) has been granted Maharatna status?",
    "options": [
      "Indian Oil Corporation Limited and Steel Authority of India Limited",
      "Hindustan Aeronautics Limited and Mahanagar Telephone Nigam Limited",
      "Bharat Sanchar Nigam Limited and Airports Authority of India",
      "Tourism Corporation Limited and Mahanagar Telephone Nigam Limited"
    ],
    "answer": 0,
    "explanation": "Both Indian Oil Corporation Limited (IOCL) and Steel Authority of India Limited (SAIL) are Maharatna CPSEs (both conferred Maharatna status in May 2010), whereas MTNL and BSNL are not."
  },
  {
    "topic": "National Income",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_national_income",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "Which of the following statement regarding Net Domestic Product (NDP) at market prices is correct? (GDP =Gross Domestic Product)",
    "options": [
      "Net Domestic Product at market prices exceeds GDP at market prices by the amount of depreciation.",
      "Net Domestic Product at market prices equals GDP at market prices after deducting depreciation.",
      "Net Domestic Product at market prices equals GDP at market prices after adding indirect taxes.",
      "Net Domestic Product at market prices excludes both depreciation and net factor income abroad."
    ],
    "answer": 1,
    "explanation": "Net Domestic Product at market prices is obtained by subtracting depreciation (consumption of fixed capital) from Gross Domestic Product at market prices: $\\text{NDP}_{MP} = \\text{GDP}_{MP} - \\text{Depreciation}$."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "10OS2",
    "shiftLabel": "10 Oct Shift 2",
    "examDateLabel": "10 Oct 2026 · Shift 2",
    "question": "In money supply, M3 refers to which of the following?",
    "options": [
      "M1 + savings deposits with post office savings banks",
      "M1 + net time deposits of banks",
      "M1 - savings deposits with post office savings banks",
      "M1 - net time deposits of banks"
    ],
    "answer": 1,
    "explanation": "In RBI's money supply measures, $M_3$ (Broad Money) $= M_1 + \\text{net time deposits of commercial banks}$. (Note: $M_1 + \\text{savings deposits with post office savings banks}$ is $M_2$, not $M_3$.)"
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "15OS1",
    "shiftLabel": "15 Oct Shift 1",
    "examDateLabel": "15 Oct 2026 · Shift 1",
    "question": "Which of the following constituted the core thrust areas of the Rolling Plan (1978–1980), which superseded the Fifth Five- Year Plan in its policy orientation?",
    "options": [
      "Rural development and social welfare programme",
      "Space technology development",
      "Strategic disinvestment and privatization of state-owned enterprises",
      "Promotion of outward-looking, export-driven economic strategies"
    ],
    "answer": 0,
    "explanation": "Introduced by the Janata Party government (1978–1980), the Rolling Plan shifted focus toward decentralized rural development, employment generation, and social welfare programmes."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "During the first Five-Year Plan, which of the following most accurately represents the trade balance scenario?",
    "options": [
      "India consistently maintained a trade surplus driven by robust export performance",
      "Trade data is unavailable for this period",
      "The trade balance remained neutral, with exports and imports being roughly equal",
      "India generally experienced trade deficits due to large-scale imports for industrialization"
    ],
    "answer": 3,
    "explanation": "During the First Five-Year Plan (1951–1956), India generally ran merchandise trade deficits due to heavy imports of food grains, machinery, and capital goods needed for early development."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "One of the key objectives of the Chelliah Committee during the 1991 economic reforms was to make India's taxation system:",
    "options": [
      "Centralised and uniform",
      "Broad-based and fair",
      "State-controlled only",
      "Export-oriented only"
    ],
    "answer": 1,
    "explanation": "The Tax Reforms Committee (1991), chaired by Dr. Raja J. Chelliah, recommended rationalising tax slabs, lowering rates, and simplifying compliance to make India's tax system broad-based and fair."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "During the 1991 economic crisis, India's foreign exchange reserves dropped to a level that was sufficient to finance imports for only how long?",
    "options": [
      "One month",
      "Two weeks",
      "One week",
      "Three months"
    ],
    "answer": 1,
    "explanation": "At the peak of the 1991 balance of payments crisis, India's foreign exchange reserves plunged to about $1.1 billion—barely enough to finance two weeks of essential imports."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "The economic liberalisation reforms in India were introduced during which Five-Year Plan?",
    "options": [
      "Seventh Five-Year Plan",
      "Eighth Five-Year Plan",
      "Ninth Five-Year Plan",
      "Tenth Five-Year Plan"
    ],
    "answer": 1,
    "explanation": "While the 1991 reforms began during the 1990–92 Annual Plans, full-fledged economic liberalisation and indicative planning were formally integrated into the Eighth Five-Year Plan (1992–1997)."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "Which statement accurately describes the actual growth outcomes of the First Five-Year Plan?",
    "options": [
      "Actual growth 4.3%",
      "Actual growth 3.6%",
      "Actual growth 2.8%",
      "Actual growth 3.3%"
    ],
    "answer": 1,
    "explanation": "The First Five-Year Plan (1951–1956), based on the Harrod–Domar model, outperformed its 2.1% target by achieving an actual annual GDP growth rate of 3.6%."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "The concept of a socialist economy was propounded by:",
    "options": [
      "Adam Smith",
      "Alfred Marshall",
      "Karl Marx",
      "David Ricardo"
    ],
    "answer": 2,
    "explanation": "Karl Marx (with Friedrich Engels) propounded the theoretical foundation of a socialist/communist economy advocating social ownership of the means of production and central planning."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "An example of a direct tax is:",
    "options": [
      "Goods and services tax",
      "Excise duty",
      "Corporate tax",
      "Central sales tax"
    ],
    "answer": 2,
    "explanation": "Corporate tax is a direct tax because both its impact (legal liability) and incidence (final burden) fall directly on the company's profits and cannot be shifted like GST or customs duty."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "The growth of Business Process Outsourcing (BPO) in India is mainly associated with which 1991 economic reform?",
    "options": [
      "Globalisation reform",
      "Privatisation reform",
      "Liberalisation reform",
      "Disinvestment reform"
    ],
    "answer": 0,
    "explanation": "The rapid growth of Business Process Outsourcing (BPO) in India is a hallmark of globalisation—integrating domestic service talent with global corporate value chains."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "Which of the following best describes the Business Reform Action Plan (BRAP)?",
    "options": [
      "A framework for assessing business related judicial reforms implemented by States and Union Territories",
      "A framework for assessing business related taxation reforms implemented by States and Union Territories",
      "A framework for assessing business related constitutional reforms implemented by States and Union Territories",
      "A framework for assessing business regulatory reforms implemented by States and Union Territories"
    ],
    "answer": 3,
    "explanation": "The Business Reforms Action Plan (BRAP) is DPIIT's national framework evaluating States and Union Territories on Ease of Doing Business regulatory reforms and user feedback."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "If the selling price of milk rises sharply, what is the most likely effect on the supply of butter, assuming milk can either be sold directly or used to produce butter?",
    "options": [
      "Butter supply increases.",
      "Butter supply decreases.",
      "Butter supply remains unchanged.",
      "Butter supply changes only temporarily."
    ],
    "answer": 1,
    "explanation": "Because liquid milk is the primary input for butter, a sharp rise in milk prices raises butter production costs and incentivises farmers to sell milk directly, shifting butter's supply curve left (decreasing supply)."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "In money supply, M2 refers to which of the following?",
    "options": [
      "M1 + savings deposits with post office savings banks",
      "M1 + net time deposits of banks",
      "M1 - savings deposits with post office savings banks",
      "M1 - net time deposits of banks"
    ],
    "answer": 0,
    "explanation": "In RBI's monetary aggregates, $M_2 = M_1 + \\text{savings deposits with post office savings banks}$."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "Politically administered prices were replaced under which economic reform strategy?",
    "options": [
      "Cooperative pricing",
      "Dual pricing",
      "Public pricing",
      "Market determined pricing"
    ],
    "answer": 3,
    "explanation": "Market-determined pricing replaced politically administered pricing across most commodities under the 1991 reforms, allowing prices to reflect real demand and supply."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "In open market operations, the RBI buys and sells __________ to regulate the money supply.",
    "options": [
      "shares",
      "debentures",
      "government securities",
      "bonds"
    ],
    "answer": 2,
    "explanation": "Open Market Operations (OMO) refer to the RBI's buying and selling of government securities (G-Secs) in the open market to inject or absorb banking-system liquidity."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "Which of the following policy shifts characterized the Tenth Five-Year Plan (2002–2007) in terms of target setting?",
    "options": [
      "Phasing out centrally sponsored schemes",
      "Introducing eleven core monitorable targets",
      "Restricting foreign direct investment",
      "Eliminating fiscal deficit targets entirely"
    ],
    "answer": 1,
    "explanation": "The Tenth Five-Year Plan (2002–2007) pioneered explicit accountability by introducing 11 core monitorable targets covering poverty, literacy, infant/maternal mortality, and forest cover."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "What was the main goal of the indirect tax reforms introduced as part of India's 1991 economic liberalisation?",
    "options": [
      "To promote public sector enterprises",
      "To facilitate a common national market",
      "To increase agricultural subsidies",
      "To reduce foreign investment inflows"
    ],
    "answer": 1,
    "explanation": "Indirect tax reforms initiated in 1991 aimed to simplify multiple cascading levies and unify India into a common national market (eventually culminating in GST)."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "24OS3",
    "shiftLabel": "24 Oct Shift 3",
    "examDateLabel": "24 Oct 2026 · Shift 3",
    "question": "If a consumer's income increases, resulting in greater consumption of good X and lower consumption of good Y, which of the following is correct?",
    "options": [
      "Both X and Y are inferior goods.",
      "X is an inferior good, while Y is a normal good.",
      "X is a normal good, while Y is an inferior good.",
      "Both X and Y are normal goods."
    ],
    "answer": 2,
    "explanation": "A normal good experiences higher demand when consumer income rises (Good X), whereas an inferior good experiences lower demand as consumers switch to superior substitutes when income rises (Good Y)."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "What specific subtitle and core theme were officially adopted for India's Twelfth Five-Year Plan (2012–2017)?",
    "options": [
      "Growth with Social Justice and Regional Equality",
      "Towards Faster and More Inclusive Growth",
      "Faster, More Inclusive and Sustainable Growth",
      "Growth, Economic Stability and Self-Reliance"
    ],
    "answer": 2,
    "explanation": "The Twelfth Five-Year Plan (2012–2017) adopted the official theme 'Faster, More Inclusive and Sustainable Growth'."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "Under India's economic reforms since 1991, disinvestment was undertaken mainly to achieve which of the following objectives?",
    "options": [
      "Improve financial discipline and facilitate modernisation",
      "Expand industrial licensing and increase public ownership",
      "Promote import substitution and restrict private investment",
      "Increase budgetary support and reduce market competition"
    ],
    "answer": 0,
    "explanation": "Disinvestment of Public Sector Enterprises aimed to instil market-driven financial discipline, attract private capital/managerial expertise, and facilitate technological modernisation."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "What was the primary objective of granting Maharatna, Navratna and Miniratna status to selected Central Public Sector Enterprises under the post-1991 economic reforms?",
    "options": [
      "To increase Government ownership in all sectors",
      "To expand industrial licensing and price regulation",
      "To replace private investment with public investment",
      "To enhance autonomy and improve competitiveness"
    ],
    "answer": 3,
    "explanation": "Granting Maharatna, Navratna, and Miniratna status empowers top-performing CPSEs with greater board-level autonomy to expand globally and boost competitiveness."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "Which of the following sectors was intended to increase its international competitiveness through the trade and investment policy reforms introduced under the Economic Reforms of 1991?",
    "options": [
      "Agricultural production and rural employment",
      "Industrial production and foreign technology",
      "Public sector production and domestic investment",
      "Agricultural exports and public investment"
    ],
    "answer": 1,
    "explanation": "Trade and investment policy reforms of 1991 dismantled quantitative restrictions and high tariffs specifically to improve the international competitiveness of Indian industrial production and attract foreign technology."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "The economic reforms initiated in 1991 promoted which of the following policy combinations?",
    "options": [
      "Industrial licensing and import restrictions",
      "Market based pricing and industrial dereservation",
      "Public ownership and centralised price fixation",
      "Export controls and mandatory production quotas"
    ],
    "answer": 1,
    "explanation": "The 1991 economic reforms dismantled the License Raj by promoting industrial dereservation (opening most sectors to private enterprise) and market-based pricing."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "Which of the following economic approaches best reflects the principle of 'minimum government, maximum governance'?",
    "options": [
      "Economic import substitution",
      "Extensive licensing",
      "State monopoly",
      "Economic liberalisation"
    ],
    "answer": 3,
    "explanation": "'Minimum government, maximum governance' aligns with economic liberalisation—streamlining state intervention, cutting red tape, and enabling transparent, efficient market and civic functioning."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "What was the primary expected outcome of abolishing import licensing requirements under India's economic reforms?",
    "options": [
      "Increased efficiency and competition",
      "Complete elimination of imports and foreign goods",
      "Increased government control and regulation over trade",
      "Restriction of foreign competition and market access"
    ],
    "answer": 0,
    "explanation": "Abolishing import licensing removed artificial scarcity and bureaucratic delays, exposing Indian firms to global benchmarks to spur efficiency and competition."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "Following the economic reforms introduced in India in 1991, which production shift was encouraged by export-oriented agricultural policies?",
    "options": [
      "From horticultural crops to pulses",
      "From pulses to horticultural crops",
      "From food grains to cash crops",
      "From cash crops to food grains"
    ],
    "answer": 2,
    "explanation": "Post-1991 export-oriented agricultural policies encouraged farmers to diversify from traditional food grains toward higher-value commercial cash crops for global markets."
  },
  {
    "topic": "Money & Banking",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_money_banking",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "The banking sector reforms introduced after the 1991 economic reforms were implemented under the regulatory oversight of:",
    "options": [
      "Insurance Regulatory Development Authority of India",
      "Reserve Bank of India",
      "National Bank for Agriculture and Rural Development",
      "State Bank of India"
    ],
    "answer": 1,
    "explanation": "Financial sector reforms after 1991 repositioned the Reserve Bank of India (RBI) from a rigid micro-regulator to a modern supervisory facilitator overseeing commercial banks."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "Which of the following Indian institutions established during the 6th Five-Year Plan was tasked with strengthening external trade financing?",
    "options": [
      "State Bank of India (SBI)",
      "Small Industries Development Bank of India (SIDBI)",
      "Insurance Regulatory and Development Authority of India (IRDA )",
      "The Export-Import Bank of India (EXIM Bank)"
    ],
    "answer": 3,
    "explanation": "Established in January 1982 during the Sixth Five-Year Plan (1980–1985), the Export–Import Bank of India (EXIM Bank) serves as the apex institution for financing and promoting India's foreign trade."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "Which of the following constitutes foreign investment in India after the introduction of the New Economic Policy (1991)?",
    "options": [
      "Foreign Institutional Investment and Bilateral Development Finance",
      "Foreign Direct Investment and Official Development Assistance",
      "Foreign Portfolio Investment and External Commercial Borrowings",
      "Foreign Direct Investment and Foreign Institutional Investment"
    ],
    "answer": 3,
    "explanation": "Under the New Economic Policy of 1991, India opened its capital markets and industries to both Foreign Direct Investment (FDI) and Foreign Institutional Investment (FII)."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "What economic crisis prompted India to introduce the New Economic Policy (NEP) in 1991?",
    "options": [
      "Fiscal deficit financing crisis",
      "Balance of payments crisis",
      "Inflationary pressure crisis",
      "Foreign borrowing crisis"
    ],
    "answer": 1,
    "explanation": "An acute balance of payments (BoP) crisis—marked by dwindling forex reserves, soaring oil import bills, and high fiscal deficits—prompted the 1991 New Economic Policy."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "Which international Institutions provided financial assistance to India to overcome the severe balance of payments crisis in 1991?",
    "options": [
      "World Trade Organization and World Bank",
      "Asian Development Bank and World Trade Organization",
      "World Bank and International Monetary Fund",
      "International Monetary Fund and Asian Development Bank"
    ],
    "answer": 2,
    "explanation": "In 1991, India secured a $7 billion structural adjustment loan from the World Bank (IBRD) and the International Monetary Fund (IMF) to overcome the BoP crisis."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "Under which constitutional provision of the Constitution of India is the Goods and Services Tax (GST) Council established?",
    "options": [
      "Article 246A",
      "Article 269A",
      "Article 279A",
      "Article 280"
    ],
    "answer": 2,
    "explanation": "Article 279A (inserted by the 101st Constitutional Amendment Act, 2016) establishes the GST Council as a joint federal forum of the Union and States to recommend GST rates and rules."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "Fill in the blank:\nPrivatisation of public sector enterprises by selling off part of the equity of Public Sector Enterprise (PSE) to the public is known as____.",
    "options": [
      "nationalisation",
      "globalisation",
      "disinvestment",
      "investment"
    ],
    "answer": 2,
    "explanation": "Selling a portion of the government's equity shareholding in Public Sector Enterprises (PSEs) to the public or private investors is called disinvestment."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "As part of the post-1991 economic reforms, what type of autonomy was granted to Maharatna, Navratna and Miniratna public sector enterprises?",
    "options": [
      "Commercial, diplomatic and regulatory autonomy",
      "Administrative, judicial and legislative autonomy",
      "Financial, political and constitutional autonomy",
      "Financial, managerial and operational autonomy"
    ],
    "answer": 3,
    "explanation": "The Maharatna, Navratna, and Miniratna classifications grant eligible CPSE boards graded financial, managerial, and operational autonomy to make investment and joint-venture decisions without prior government approval."
  },
  {
    "topic": "Money & Banking",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_money_banking",
    "shiftCode": "9OS3",
    "shiftLabel": "9 Oct Shift 3",
    "examDateLabel": "09 Oct 2026 · Shift 3",
    "question": "Which committee was appointed in 1991 to recommend reforms in India's banking and financial sector?",
    "options": [
      "Chelliah Committee",
      "Rangrajan Committee",
      "Malhotra Committee",
      "Narasimham Committee"
    ],
    "answer": 3,
    "explanation": "The Narasimham Committee (1991 on Financial System and 1998 on Banking Sector Reforms) laid the blueprint for modernizing India's banking sector, reducing SLR/CRR, and introducing prudential norms."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "After the 1991 reforms, which sector continued to remain reserved for the public sector?",
    "options": [
      "Consumer goods and Railway Transport",
      "Atomic energy and Railway Transport",
      "Textile industry and Automobile sector",
      "Automobile sector and Atomic energy"
    ],
    "answer": 1,
    "explanation": "Following post-1991 industrial dereservation, only two strategic sectors remain reserved for the public sector: Atomic Energy and core Railway Transport operations."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "Devaluation of the rupee in 1991 led to which of the following outcomes?",
    "options": [
      "Decrease in exports of goods",
      "Increase in foreign exchange inflow",
      "Decrease in foreign investment",
      "Increase in import restrictions"
    ],
    "answer": 1,
    "explanation": "Devaluing the Indian Rupee in July 1991 made Indian exports cheaper and imports costlier, helping boost export earnings and increase foreign exchange inflows."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "Why is a reduction in public investment in social sectors considered a concern for economic development?",
    "options": [
      "Worsens inequities in education and healthcare",
      "Eliminates regional disparities and social inequalities",
      "Increases human capability and productivity automatically",
      "Improves equality and access to services"
    ],
    "answer": 0,
    "explanation": "Curbing public spending on health, nutrition, and public schooling disproportionately harms lower-income households, widening socioeconomic inequities in education and healthcare."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "Which dimension of Human Development Index (HDI) is most directly linked with longevity?",
    "options": [
      "Knowledge",
      "Income",
      "Employment",
      "Health"
    ],
    "answer": 3,
    "explanation": "In the HDI, longevity—measured by Life Expectancy at Birth—represents the Health dimension of human development."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "Which of the following best describes a limitation of open planning in India?",
    "options": [
      "It prevents foreign investment",
      "It encourages dictatorial decision-making",
      "It complicates forming an optimal development strategy",
      "It excludes citizens from policy formation"
    ],
    "answer": 2,
    "explanation": "In an open, globally integrated economy, external shocks (exchange-rate swings, global demand cycles, volatile capital flows) make designing a fixed optimal domestic plan more complex."
  },
  {
    "topic": "National Income",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_national_income",
    "shiftCode": "16OS2",
    "shiftLabel": "16 Oct Shift 2",
    "examDateLabel": "16 Oct 2026 · Shift 2",
    "question": "Which structural change in the sectoral composition of India's national income is most consistent with the post-1991 reform period?",
    "options": [
      "Decline in industry's and services' shares, rise in agriculture's share",
      "Equalisation of agriculture's, industry's, and services' shares",
      "Rise in agriculture's share, decline in industry's and services' shares",
      "Decline in agriculture's share, rise in industry and services"
    ],
    "answer": 3,
    "explanation": "After 1991, India underwent a classic structural shift: agriculture's share in GDP declined steadily while the services and industrial sectors expanded to dominate national output."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "Which of the following effects does a rise in the price of goods have on consumer surplus?",
    "options": [
      "Reduces",
      "Increases",
      "Neutral",
      "No effect"
    ],
    "answer": 0,
    "explanation": "Consumer surplus is the gap between willingness to pay and market price; when the market price rises, that gap narrows, reducing consumer surplus."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "Which of the following industries continued to remain under industrial licensing even after the economic reforms initiated in 1991?",
    "options": [
      "Automobile and textile industries",
      "Alcohol and hazardous chemicals",
      "Cement and chemical fertiliser",
      "Sugar and paper manufacturing"
    ],
    "answer": 1,
    "explanation": "Post-1991 industrial delicensing retained compulsory licensing for only a small list of sensitive industries—including alcohol, cigarettes, hazardous chemicals, industrial explosives, and defence/aerospace."
  },
  {
    "topic": "National Income",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_national_income",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "The Human Development Index (HDI) focuses on Gross National Income (GNI) per capita, rather than Gross Domestic Product (GDP) per capita, and aims to:",
    "options": [
      "Exclude foreign income earned within a country.",
      "Include income earned by a country's residents abroad.",
      "Measure only government revenue.",
      "Focus solely on manufacturing output."
    ],
    "answer": 1,
    "explanation": "HDI uses GNI per capita rather than GDP per capita because GNI captures net factor income earned by a country's residents abroad (remittances/investment income) while excluding foreign repatriated profits."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "Indian planning was inspired by",
    "options": [
      "U.S. model",
      "Soviet model",
      "British model",
      "Chinese model"
    ],
    "answer": 1,
    "explanation": "India's Five-Year Plan architecture (launched in 1951) was directly inspired by the centralized planning model of the former Soviet Union (USSR)."
  },
  {
    "topic": "Money & Banking",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_money_banking",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "Which of the following represents the most comprehensive institutional reform underpinning the \"Resolving Insolvency\" component in the Ease of Doing Business Index?",
    "options": [
      "Debt Recovery Tribunal Act, 1993",
      "SEBI (Listing Obligations) Regulations, 2015",
      "IBC (Insolvency and Bankruptcy Code), 2016",
      "SICA (Sick Industrial Companies Act), 1985"
    ],
    "answer": 2,
    "explanation": "Enacted in 2016, the Insolvency and Bankruptcy Code (IBC) consolidated fragmented bankruptcy laws into a time-bound resolution process, significantly boosting India's 'Resolving Insolvency' Ease of Doing Business score."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "7OS2",
    "shiftLabel": "7 Oct Shift 2",
    "examDateLabel": "07 Oct 2026 · Shift 2",
    "question": "Which of the following was an outcome of the devaluation of the rupee under India's foreign exchange reforms of 1991?",
    "options": [
      "Decline in foreign exchange inflows.",
      "Increase in the inflow of foreign exchange.",
      "Complete abolition of exchange controls.",
      "Replacement of the rupee by a foreign currency."
    ],
    "answer": 1,
    "explanation": "The July 1991 devaluation of the Rupee improved India's export competitiveness and stimulated foreign exchange inflows to stabilize the balance of payments."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "What is the primary objective of introducing risk-based inspection systems?",
    "options": [
      "Focus inspections on higher-risk entities while reducing unnecessary inspections",
      "Focus risk-based inspections equally on all business entities",
      "Focus risk-based inspections on increasing the frequency of inspections",
      "Focus risk-based inspections on replacing digital governance systems"
    ],
    "answer": 0,
    "explanation": "Risk-based inspection systems allocate regulatory visits toward high-risk establishments while sparing compliant low-risk firms from redundant, arbitrary inspections."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "13OS2",
    "shiftLabel": "13 Oct Shift 2",
    "examDateLabel": "13 Oct 2026 · Shift 2",
    "question": "Which of the following is commonly cited as a major advantage of privatisation?",
    "options": [
      "It guarantees the achievement of all social-welfare objectives and equitable outcomes",
      "It removes competition from the market and reduces market rivalry",
      "It eliminates every form of market failure and economic inefficiency",
      "It may improve organisational accountability and operational efficiency"
    ],
    "answer": 3,
    "explanation": "Privatisation exposes enterprises to market competition and profit/loss discipline, which tends to improve managerial accountability and operational efficiency."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "Which of the following trade policy measure was taken as part of India's liberalisation policy in 1991?",
    "options": [
      "Trade tariffs were reduced.",
      "Trade tariffs were increased.",
      "Exports were reduced.",
      "Exports were increased."
    ],
    "answer": 0,
    "explanation": "A cornerstone of 1991 trade liberalisation was progressively slashing peak customs tariffs and removing import licensing restrictions."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "What is the primary objective of the Business Reforms Action Plan (BRAP)?",
    "options": [
      "Improve the defence business regulatory environment in States and Union Territories",
      "Improve the business regulatory environment in States and Union Territories",
      "Improve the agricultural business regulatory environment in States and Union Territories",
      "Improve the banking business regulatory environment in States and Union Territories"
    ],
    "answer": 1,
    "explanation": "The Business Reforms Action Plan (BRAP) aims to foster competitive federalism among States and Union Territories to create a transparent, investor-friendly business regulatory environment."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "In the Human Development Index (HDI), the dimension of a decent standard of living is primarily measured by which of the following?",
    "options": [
      "Access to Transportation (AT) per capita",
      "Population Density (PD) per square kilometer",
      "Availability of Housing (AH) per household",
      "Gross National Income (GNI) per capita"
    ],
    "answer": 3,
    "explanation": "In UNDP's HDI, the standard of living component is measured by Gross National Income (GNI) per capita (in PPP USD)."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "In the calculation of the Human Development Index (HDI), purchasing power parity (PPP) is primarily used to:",
    "options": [
      "Compare income levels across countries after accounting for differences in the cost of living",
      "Compare unemployment levels across countries after accounting for differences in labour-force participation",
      "Compare population growth rates across countries after accounting for differences in demographic trends",
      "Compare literacy levels across countries after accounting for differences in educational systems"
    ],
    "answer": 0,
    "explanation": "Purchasing Power Parity (PPP) adjusts exchange rates for differences in local price levels, enabling accurate cross-country comparisons of real purchasing power and living standards."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "What is meant by disinvestment of public sector enterprises in India?",
    "options": [
      "Merging two loss-making public sector companies",
      "Nationalising a private sector company",
      "Selling off part of the equity of PSEs to the public",
      "Closing down a public sector enterprise permanently"
    ],
    "answer": 2,
    "explanation": "Disinvestment is the sale or liquidation of a part of the government's equity stake in Public Sector Enterprises (PSEs) to the public or private investors."
  },
  {
    "topic": "Money & Banking",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_money_banking",
    "shiftCode": "24OS3",
    "shiftLabel": "24 Oct Shift 3",
    "examDateLabel": "24 Oct 2026 · Shift 3",
    "question": "As part of the 1991 economic reforms, the Narasimham Committee recommended a four-tier structure for which sector?",
    "options": [
      "Insurance sector",
      "Banking sector",
      "Energy sector",
      "Telecom sector"
    ],
    "answer": 1,
    "explanation": "The Narasimham Committee (1991) proposed restructuring India's banking sector into a four-tier hierarchy: international banks, national banks, regional banks, and rural/local banks."
  },
  {
    "topic": "Money & Banking",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_money_banking",
    "shiftCode": "1OS3",
    "shiftLabel": "1 Oct Shift 3",
    "examDateLabel": "01 Oct 2026 · Shift 3",
    "question": "What is the main objective of RBI's (Reserve Bank of India) Unified Lending Interface (ULI) initiative in India?",
    "options": [
      "To replace UPI for digital payments",
      "To enable inclusive and frictionless access to credit",
      "To regulate global cryptocurrency transactions",
      "To manage central bank recruitment"
    ],
    "answer": 1,
    "explanation": "Launched by the RBI, the Unified Lending Interface (ULI) is a digital public infrastructure platform designed to streamline consent-based data sharing and deliver frictionless, inclusive credit—especially to farmers and MSMEs."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "A university raises its tuition fee by 20%. As a result, student enrolment decreases by 30%, while all other factors remain unchanged. Which of the following statements correctly describes the price elasticity of demand and the resulting change in the university's total tuition revenue?",
    "options": [
      "Demand is inelastic, and total tuition revenue increases.",
      "Demand is elastic, and total tuition revenue decreases.",
      "Demand is unit elastic, and total tuition revenue remains unchanged.",
      "Demand is perfectly elastic, and total tuition revenue becomes zero."
    ],
    "answer": 1,
    "explanation": "Price elasticity $|E_d| = \\frac{\\%\\Delta Q}{\\%\\Delta P} = \\frac{30\\%}{20\\%} = 1.5 > 1$, so demand is elastic. With elastic demand, a price hike reduces total revenue ($1.20 \\times 0.70 = 0.84$, a $16\\%$ drop)."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "Which reform under globalisation reduces custom duties, quotas and quantitative restrictions to facilitate the free flow of goods and services?",
    "options": [
      "Trade liberalisation",
      "Industrial licensing",
      "Fiscal consolidation",
      "Financial regulation"
    ],
    "answer": 0,
    "explanation": "Cutting customs duties, dismantling import quotas, and eliminating quantitative restrictions (QRs) are classic measures of trade liberalisation."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "Why does the fundamental economic problem of scarcity arise?",
    "options": [
      "Because governments intentionally limit all production",
      "Because wants exceed available resources",
      "Because firms always attempt to maximise profits",
      "Because the prices of all goods remain high"
    ],
    "answer": 1,
    "explanation": "Scarcity is the fundamental economic problem arising because human wants are unlimited while productive resources (land, labour, capital) are finite."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "Ease of Doing Business (EoDB) reforms seek to enhance India's attractiveness as an investment destination for which of the following?",
    "options": [
      "Domestic investors while excluding foreign investors",
      "Foreign investors while excluding domestic investors",
      "Both domestic and foreign investors",
      "Government agencies rather than private investors"
    ],
    "answer": 2,
    "explanation": "Streamlining approvals, reducing compliance costs, and strengthening contract enforcement under Ease of Doing Business reforms attract both domestic entrepreneurs and foreign investors."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "Which of the following best describes the key feature of a Single Window System?",
    "options": [
      "Providing integrated access to multiple approvals and clearances through a unified interface",
      "Requiring applicants to obtain clearances through separate departmental portals",
      "Transferring licensing functions from government agencies to private authorities",
      "Requiring applicants to approach different departments independently for approvals"
    ],
    "answer": 0,
    "explanation": "A Single Window System (such as India's NSWS) provides businesses with one unified digital portal to apply for, track, and obtain multiple central and state regulatory approvals."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "Under which article of the Indian Constitution are both Parliament and State Legislatures granted the simultaneous power to make laws with respect to Goods and Services Tax (GST)?",
    "options": [
      "Article 243B",
      "Article 246A",
      "Article 248",
      "Article 254"
    ],
    "answer": 1,
    "explanation": "Article 246A (inserted by the 101st Amendment Act, 2016) grants Parliament and State Legislatures simultaneous (concurrent) power to make laws regarding GST."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "28OS1",
    "shiftLabel": "28 Oct Shift 1",
    "examDateLabel": "28 Oct 2026 · Shift 1",
    "question": "India's Ease of Doing Business reform agenda primarily emphasizes which of the following?",
    "options": [
      "The use of manual procedures for granting business approvals.",
      "The use of centralized physical offices for issuing business licences.",
      "The digitization and online delivery of business related regulatory services.",
      "The use of physical documentation for completing business compliance procedures."
    ],
    "answer": 2,
    "explanation": "Ease of Doing Business initiatives emphasize end-to-end digitization and online delivery of business registrations, licences, and filings to eliminate physical touchpoints and delays."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "Why is the demand for salt generally less price-elastic than the demand for branded chocolates?",
    "options": [
      "Salt has more close substitutes than branded chocolates.",
      "Salt accounts for a larger proportion of consumers' income.",
      "Salt is a necessity and has relatively few close substitutes.",
      "Branded chocolates are inferior goods."
    ],
    "answer": 2,
    "explanation": "Salt is a daily necessity with virtually no close substitutes and takes up a tiny fraction of household budgets, making its demand highly price-inelastic compared to branded chocolates."
  },
  {
    "topic": "Money & Banking",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_money_banking",
    "shiftCode": "5OS3",
    "shiftLabel": "5 Oct Shift 3",
    "examDateLabel": "05 Oct 2026 · Shift 3",
    "question": "Under PMMY, a business planning to start a tailoring shop should approach which financial body for credit?",
    "options": [
      "RBI",
      "MUDRA Bank",
      "NABARD",
      "SEBI"
    ],
    "answer": 1,
    "explanation": "Under the Pradhan Mantri Mudra Yojana (PMMY, 2015), MUDRA (Micro Units Development & Refinance Agency) provides refinance support for collateral-free micro-enterprise loans (Shishu, Kishor, Tarun, Tarun Plus)."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "The significant devaluation of the Indian rupee in 1966 (from ₹4.76 to ₹7.50 per USD) was largely a result of the economic challenges and policy failures associated with the _________ Five-Year Plan.",
    "options": [
      "First",
      "Second",
      "Third",
      "Fourth"
    ],
    "answer": 2,
    "explanation": "Following the Third Five-Year Plan (1961–1966)—marked by wars and severe drought—India devalued the Rupee by 36.5% in June 1966 (from ₹4.76 to ₹7.50 per USD)."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "Which of the following was a key objective of the Fifth Five-Year Plan in the industrial sector?",
    "options": [
      "Complete privatization of industries",
      "Expansion of public sector enterprises",
      "Elimination of heavy industries",
      "Focus solely on small-scale industries"
    ],
    "answer": 1,
    "explanation": "The Fifth Five-Year Plan (1974–1979) emphasized self-reliance and poverty removal ('Garibi Hatao') alongside expanding core public sector enterprises."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "Which of the following is the strongest criticism of excessive reliance on market forces in India after the 1991 economic reforms?",
    "options": [
      "Markets generally reduce productivity",
      "Markets may neglect marginalized groups without state support",
      "Markets usually prevent innovation",
      "Markets always ensure equitable outcomes"
    ],
    "answer": 1,
    "explanation": "Unchecked reliance on free markets distributes goods by purchasing power rather than need, risking neglect of poor and marginalized groups without targeted state welfare support."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "Ease of Doing Business reforms are most closely associated with which broader constitutional goal?",
    "options": [
      "Promoting judicial review and constitutional accountability",
      "Promoting emergency governance and constitutional stability",
      "Promoting a welfare state and socioeconomic development",
      "Promoting electoral representation and constitutional participation"
    ],
    "answer": 2,
    "explanation": "In India, Ease of Doing Business reforms align with constitutional Directive Principles by stimulating investment, employment, and revenue needed to fund a welfare state and socioeconomic progress."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "India approached which institution for financial assistance during the 1991 economic crisis?",
    "options": [
      "World Trade Organisation",
      "European Central Bank",
      "International Monetary Fund",
      "Asian Development Bank"
    ],
    "answer": 2,
    "explanation": "During the 1991 balance of payments crisis, India sought emergency balance-of-payments financing from the International Monetary Fund (IMF) alongside World Bank structural loans."
  },
  {
    "topic": "Demand & Supply",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_demand_supply",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "Which of the following factors would increase the demand for laptops and shift their demand curve to the right?",
    "options": [
      "An increase in the price of laptops",
      "A decrease in consumer income, assuming laptops are normal goods",
      "An increase in the price of internet services used with laptops",
      "An increase in consumers' preference for online education"
    ],
    "answer": 3,
    "explanation": "A stronger consumer preference for online education boosts willingness to buy laptops at every price, shifting the entire demand curve for laptops to the right."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "What primary mandate was given to the Planning Commission of India upon its establishment in March 1950?",
    "options": [
      "Conducting national demographic census surveys",
      "Managing direct foreign investment flows",
      "Formulating balanced national resource utilization",
      "Operating basic and heavy industries"
    ],
    "answer": 2,
    "explanation": "Set up by a Cabinet resolution in March 1950, the Planning Commission was mandated to assess national resources and formulate Five-Year Plans for balanced, effective resource utilization."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "12OS3",
    "shiftLabel": "12 Oct Shift 3",
    "examDateLabel": "12 Oct 2026 · Shift 3",
    "question": "Under Article 112 of the Indian Constitution, what is the official constitutional term used for the document commonly known as the \"Budget\"?",
    "options": [
      "Annual Budgetary Report",
      "Annual Financial Statement",
      "National Revenue Estimate",
      "Yearly Expenditure Plan"
    ],
    "answer": 1,
    "explanation": "The word 'Budget' does not appear in the Constitution; Article 112 formally refers to the Union Budget as the 'Annual Financial Statement'."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "9OS2",
    "shiftLabel": "9 Oct Shift 2",
    "examDateLabel": "09 Oct 2026 · Shift 2",
    "question": "Why is Indian planning considered a democratic political process?",
    "options": [
      "Because only elected officials approve the budget",
      "Because the planning process is secretive and efficient",
      "Because it is driven by market forces, not politics",
      "Because it undergoes parliamentary presentation and public input"
    ],
    "answer": 3,
    "explanation": "Indian economic planning functioned through democratic institutions—reviewed by the National Development Council, debated in Parliament, and shaped by public and state inputs rather than authoritarian diktat."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "The \"Fiscal Responsibility and Budget Management (FRBM) Act\" was enacted in India with the aim of bringing about fiscal discipline. Which of the following is a key target or provision of the FRBM Act?",
    "options": [
      "To ensure a fixed exchange rate for the Indian Rupee.",
      "To set limits on the government's borrowing and mandate the reduction of fiscal deficit and revenue deficit.",
      "To establish a national planning commission for economic development.",
      "To regulate the flow of foreign portfolio investment into the country."
    ],
    "answer": 1,
    "explanation": "Enacted in 2003, the Fiscal Responsibility and Budget Management (FRBM) Act establishes institutional fiscal discipline by capping government borrowing and mandating phased reductions in fiscal and revenue deficits."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "The human development approach underlying the Human Development Index (HDI) is primarily concerned with which of the following?",
    "options": [
      "Promotion of trade liberalization",
      "Acceleration of urbanization",
      "Expansion of military power",
      "Expansion of human capabilities"
    ],
    "answer": 3,
    "explanation": "Pioneered by Mahbub ul Haq and Amartya Sen, the Human Development approach evaluates progress by the expansion of human capabilities, freedoms, and choices rather than GDP growth alone."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "In 1991, what was the primary aim of introducing liberalisation?",
    "options": [
      "Restricting more sectors of economy",
      "Opening up various sectors of economy",
      "Nationalising more industries",
      "Reducing foreign investment"
    ],
    "answer": 1,
    "explanation": "Economic liberalisation in 1991 aimed to remove licensing barriers, deregulate industries, and open previously restricted sectors of the Indian economy to private and global participation."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "The \"Goods and Services Tax (GST)\" council is responsible for making recommendations on various aspects of GST. Who chairs this council?",
    "options": [
      "The President of India",
      "The Prime Minister of India",
      "The Union Finance Minister",
      "The Governor of the Reserve Bank of India"
    ],
    "answer": 2,
    "explanation": "Under Article 279A(2), the Union Finance Minister serves as the ex-officio Chairperson of the Goods and Services Tax (GST) Council."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "Which of the following is a key principle underlying Ease of Doing Business (EoDB) reforms?",
    "options": [
      "Promoting transparency and efficiency in regulatory processes",
      "Promoting secrecy and inefficiency in regulatory processes",
      "Promoting complexity and delays in regulatory processes",
      "Promoting multiple approvals and duplication in regulatory processes"
    ],
    "answer": 0,
    "explanation": "Ease of Doing Business focuses on transparent rules, predictable timelines, and streamlined digital processes to lower compliance friction for enterprises."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "Who was appointed as the Finance Minister of India in June 1991 to lead the economic reforms?",
    "options": [
      "I.G. Patel",
      "Pranab Mukherjee",
      "Manmohan Singh",
      "C. Rangarajan"
    ],
    "answer": 2,
    "explanation": "Dr. Manmohan Singh was appointed Union Finance Minister in June 1991 under Prime Minister P.V. Narasimha Rao and spearheaded India's landmark LPG (Liberalisation, Privatisation, Globalisation) reforms."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "Why were higher domestic saving and investment rates important for India's economic growth after the 1991 reforms?",
    "options": [
      "They increase fiscal deficits and weaken financial stability",
      "They discourage entrepreneurship-and limit business expansion",
      "They enhance capital formation and long-term growth potential",
      "They reduce productive capacity and constrain economic growth"
    ],
    "answer": 2,
    "explanation": "Higher domestic savings supply the investible funds needed for capital formation (machinery, infrastructure, technology), directly boosting an economy's long-term growth capacity."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "Which structural shift marked the initiation of the Second Five-Year Plan in India (1956–1961)?",
    "options": [
      "Maximizing rural employment opportunities",
      "Prioritizing heavy basic industries",
      "Achieving absolute food self-sufficiency",
      "Reducing complete reliance on imports"
    ],
    "answer": 1,
    "explanation": "While the First Plan focused on agriculture, the Second Five-Year Plan (1956–1961, Mahalanobis model) shifted priority sharply toward developing heavy and basic capital-goods industries."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "What does Overseas Direct Investment (ODI) by Indian firms primarily indicate?",
    "options": [
      "Decline in competitiveness",
      "Restriction on capital flows",
      "Expansion of corporate presence abroad",
      "Dependence solely on domestic markets"
    ],
    "answer": 2,
    "explanation": "Outbound Direct Investment (ODI) reflects Indian corporations acquiring assets, subsidiaries, or joint ventures overseas to expand their global market presence."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "12OS1",
    "shiftLabel": "12 Oct Shift 1",
    "examDateLabel": "12 Oct 2026 · Shift 1",
    "question": "Which sector was accorded the highest priority under the Second Five-Year Plan?",
    "options": [
      "Heavy and basic industries",
      "Agriculture and irrigation",
      "Foreign trade promotion",
      "School education sector"
    ],
    "answer": 0,
    "explanation": "The Second Five-Year Plan (1956–1961) accorded highest priority to rapid industrialization via heavy and basic industries (steel plants at Bhilai, Durgapur, Rourkela)."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "Which of the following is the primary cause of the major breakdown and eventual failure of the Third Five-Year Plan to reach its targets?",
    "options": [
      "Runaway international crude oil price spikes",
      "External conflicts and severe droughts",
      "Political instability at the central government",
      "Implementation of massive pay commission awards"
    ],
    "answer": 1,
    "explanation": "The Third Five-Year Plan (1961–1966) failed to meet its 5.6% growth target (achieving 2.8%) due to the 1962 Sino-Indian War, 1965 Indo-Pak War, and consecutive severe droughts in 1965–66."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "What does the increased contribution of the service sector after India's 1991 economic reforms primarily indicate?",
    "options": [
      "A structural collapse of the agricultural sector",
      "A structural decline in the industrial sector",
      "A structural reduction in labour productivity",
      "A structural transformation of the economy"
    ],
    "answer": 3,
    "explanation": "The surge in the Services sector's share of GDP after 1991—outpacing agriculture and industry—signifies a major structural transformation of the Indian economy."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "According to the Seventh Five-Year Plan (1985-1990), why was the railway system considered vital to the Indian economy?",
    "options": [
      "It was the only mode of transport available",
      "It reduced the need for road transport",
      "It primarily supported urban development",
      "It was the backbone of the country's transport infrastructure"
    ],
    "answer": 3,
    "explanation": "The Seventh Five-Year Plan (1985–1990) recognized Indian Railways as the backbone of national freight and passenger transport infrastructure, emphasizing modernization and electrification."
  },
  {
    "topic": "Five-Year Plans & Industrial Policy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_five_year_plans",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "The Second Five-Year Plan was based on which economic model, and what was its primary objective?",
    "options": [
      "Mahalanobis model; Rapid industrialization",
      "Harrod–Domar model; Agricultural development",
      "Keynesian model; Demand management",
      "Classical model; Trade expansion"
    ],
    "answer": 0,
    "explanation": "The Second Five-Year Plan (1956–1961) was built on the P.C. Mahalanobis four-sector model with the overarching objective of rapid industrialization through heavy industries."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "10OS2",
    "shiftLabel": "10 Oct Shift 2",
    "examDateLabel": "10 Oct 2026 · Shift 2",
    "question": "What can the Human Development Index (HDI) be used to compare?",
    "options": [
      "Human development outcomes across countries",
      "Military capabilities across countries",
      "Human development outcomes only in Asian countries",
      "Human development outcomes only in developed countries"
    ],
    "answer": 0,
    "explanation": "Published annually by UNDP, the Human Development Index (HDI) benchmarks and compares countries across three core human development dimensions: health, education, and standard of living."
  },
  {
    "topic": "National Income",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_national_income",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "Which country has the highest GDP in South Asia?",
    "options": [
      "India",
      "Pakistan",
      "Bangladesh",
      "Sri Lanka"
    ],
    "answer": 0,
    "explanation": "India is by far the largest economy in South Asia (accounting for roughly 80% of the region's total GDP) and one of the world's top five economies."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "9OS1",
    "shiftLabel": "9 Oct Shift 1",
    "examDateLabel": "09 Oct 2026 · Shift 1",
    "question": "What was the primary objective of reducing import duties after the 1991 economic reforms?",
    "options": [
      "Integrate the Indian economy with the global market",
      "Eliminate exports",
      "Increase monopoly power of Indian firms",
      "Protect domestic industries from competition"
    ],
    "answer": 0,
    "explanation": "Slashing import duties after 1991 lowered trade barriers to integrate India's domestic economy with global supply chains and international markets."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "In which year did India face a balance-of-payments crisis that led to the introduction of economic reforms?",
    "options": [
      "1988",
      "1984",
      "1991",
      "1999"
    ],
    "answer": 2,
    "explanation": "India faced its severe Balance of Payments (BoP) crisis in 1991, triggering structural economic reforms under the New Economic Policy."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "23OS1",
    "shiftLabel": "23 Oct Shift 1",
    "examDateLabel": "23 Oct 2026 · Shift 1",
    "question": "The Human Development Index (HDI) primarily encourages public debate about which of the following?",
    "options": [
      "Government taxation priorities",
      "Government development priorities",
      "Government electoral priorities",
      "Government defence priorities"
    ],
    "answer": 1,
    "explanation": "By ranking nations on health and education alongside income, the HDI stimulates public debate on how effectively governments allocate resources toward human development priorities."
  },
  {
    "topic": "Balance of Payments, Poverty & International Trade",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_bop_trade",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "Fill in the blank:\nIntegration of the economy of the country with the world economy is known as____.",
    "options": [
      "Globalisation",
      "Nationalisation",
      "Disinvestment",
      "Liberalisation"
    ],
    "answer": 0,
    "explanation": "Globalisation refers to the growing integration and interdependence of a domestic economy with the world economy through cross-border trade, capital flows, technology, and services."
  },
  {
    "topic": "Basics of Economy",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_basics",
    "shiftCode": "30SS2",
    "shiftLabel": "30 Sep Shift 2",
    "examDateLabel": "30 Sep 2026 · Shift 2",
    "question": "What is a key goal of the Human Development Index (HDI)?",
    "options": [
      "To shift the focus from solely economic development to human development.",
      "To only measure economic growth.",
      "To only measure military strength.",
      "To only measure environmental impact."
    ],
    "answer": 0,
    "explanation": "The core goal of the Human Development Index (HDI) is to shift policy attention from narrow income/GDP growth alone to holistic human well-being (health, knowledge, and living standards)."
  },
  {
    "topic": "Budget & Taxation",
    "subTopic": "Economics",
    "headingId": "indian-economy",
    "targetQuizId": "default_ga_econ_budget_taxation",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "Which of the following ministries prepared the budget in India?",
    "options": [
      "Commerce and Industry",
      "Finance",
      "Planning",
      "Corporate affairs"
    ],
    "answer": 1,
    "explanation": "The Union Budget is prepared by the Budget Division of the Department of Economic Affairs under the Ministry of Finance."
  },
  {
    "topic": "Gravitation, Work, Energy & Power",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_gravitation_work_energy",
    "shiftCode": "14OS2",
    "shiftLabel": "14 Oct Shift 2",
    "examDateLabel": "14 Oct 2026 · Shift 2",
    "question": "A particle performs simple harmonic motion with amplitude $A$. When its displacement from the mean position is $\\frac{A}{2}$, what percentage of its total mechanical energy is kinetic energy?",
    "options": [
      "25% of total",
      "50% of total",
      "75% of total",
      "100% of total"
    ],
    "answer": 2,
    "explanation": "In SHM, total energy $E = \\frac{1}{2}kA^2$ and kinetic energy $KE = \\frac{1}{2}k(A^2 - x^2)$. At $x = \\frac{A}{2}$, $KE = \\frac{1}{2}k\\left(A^2 - \\frac{A^2}{4}\\right) = \\frac{3}{4}E = 75\\%$ of total mechanical energy."
  },
  {
    "topic": "Force & Laws of Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_force_laws",
    "shiftCode": "27OS2",
    "shiftLabel": "27 Oct Shift 2",
    "examDateLabel": "27 Oct 2026 · Shift 2",
    "question": "A solid disc and a ring are released simultaneously from rest at the same height on the same inclined plane. Both objects roll without slipping. Which of the following reaches the bottom of the incline first?",
    "options": [
      "The ring",
      "The solid disc",
      "The solid disc and the ring simultaneously",
      "The solid disc or the ring, depending on their masses"
    ],
    "answer": 1,
    "explanation": "Rolling acceleration down an incline is $a = \\frac{g\\sin\\theta}{1 + I/(mR^2)}$. For a solid disc ($I = \\frac{1}{2}mR^2$), $a = \\frac{2}{3}g\\sin\\theta$; for a ring ($I = mR^2$), $a = \\frac{1}{2}g\\sin\\theta$. Since the disc has greater acceleration, it reaches the bottom first."
  },
  {
    "topic": "Gravitation, Work, Energy & Power",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_gravitation_work_energy",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "A 2 kg block moving at 6 m/s collides head-on with a stationary 4 kg block. The two blocks stick together after the collision. Assuming no external horizontal force acts on the system, what fraction of the initial kinetic energy is lost?",
    "options": [
      "$\\frac{1}{3}$",
      "$\\frac{1}{4}$",
      "$\\frac{1}{2}$",
      "$\\frac{2}{3}$"
    ],
    "answer": 3,
    "explanation": "By conservation of momentum: $v_f = \\frac{2 \\times 6 + 4 \\times 0}{2 + 4} = 2\\text{ m/s}$. Initial $KE_i = \\frac{1}{2}(2)(6^2) = 36\\text{ J}$; final $KE_f = \\frac{1}{2}(6)(2^2) = 12\\text{ J}$. Fraction lost $= \\frac{36 - 12}{36} = \\frac{24}{36} = \\frac{2}{3}$."
  },
  {
    "topic": "Gravitation, Work, Energy & Power",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_gravitation_work_energy",
    "shiftCode": "5OS1",
    "shiftLabel": "5 Oct Shift 1",
    "examDateLabel": "05 Oct 2026 · Shift 1",
    "question": "A wire of length L and diameter d extends under a tensile force F. If both its length and diameter are doubled while the same force is applied, what will be its new extension relative to the original extension? Assume that the material remains unchanged and the wire is within its elastic limit.",
    "options": [
      "The same",
      "Half",
      "One-fourth",
      "One-eighth"
    ],
    "answer": 1,
    "explanation": "Extension $\\Delta L = \\frac{FL}{AY} = \\frac{4FL}{\\pi d^2 Y} \\propto \\frac{L}{d^2}$. Doubling both $L$ and $d$ gives $\\Delta L' = \\frac{2L}{(2d)^2} = \\frac{2}{4}\\Delta L = \\frac{1}{2}\\Delta L$ (half)."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "The capacitance of a capacitor is doubled, while the potential difference across it is reduced to half its initial value. By what factor does the energy stored in the capacitor change?",
    "options": [
      "1",
      "$\\frac{1}{3}$",
      "$\\frac{1}{4}$",
      "$\\frac{1}{2}$"
    ],
    "answer": 3,
    "explanation": "Energy stored in a capacitor is $U = \\frac{1}{2}CV^2$. With $C' = 2C$ and $V' = \\frac{V}{2}$, new energy $U' = \\frac{1}{2}(2C)\\left(\\frac{V}{2}\\right)^2 = \\frac{1}{2}\\left(\\frac{1}{2}CV^2\\right) = \\frac{1}{2}U$."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "12OS2",
    "shiftLabel": "12 Oct Shift 2",
    "examDateLabel": "12 Oct 2026 · Shift 2",
    "question": "An ideal 12 V (volt) battery is connected across two resistors of 3 Ω (Omega) and 6 Ω (Omega) connected in series. What is the power dissipated in the 6 Ω (Omega) resistor?",
    "options": [
      "6 W (watt)",
      "10 W (watt)",
      "10.7 W (watt)",
      "24 W (watt)"
    ],
    "answer": 2,
    "explanation": "Total series resistance $R_{eq} = 3 + 6 = 9\\ \\Omega$. Circuit current $I = \\frac{V}{R_{eq}} = \\frac{12}{9} = \\frac{4}{3}\\text{ A}$. Power in the $6\\ \\Omega$ resistor $= I^2 R = \\left(\\frac{4}{3}\\right)^2 \\times 6 = \\frac{32}{3} \\approx 10.7\\text{ W}$."
  },
  {
    "topic": "Force & Laws of Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_force_laws",
    "shiftCode": "28OS2",
    "shiftLabel": "28 Oct Shift 2",
    "examDateLabel": "28 Oct 2026 · Shift 2",
    "question": "A ring and a solid sphere of equal mass and radius are released from rest on the same inclined plane. If both objects roll without slipping, which one has greater linear acceleration?",
    "options": [
      "The ring has greater linear acceleration",
      "The solid sphere has greater linear acceleration",
      "Both have equal linear acceleration",
      "Their linear acceleration depends only on the angle of inclination"
    ],
    "answer": 1,
    "explanation": "Rolling acceleration $a = \\frac{g\\sin\\theta}{1 + k^2/R^2}$. For a solid sphere ($\\frac{k^2}{R^2} = \\frac{2}{5}$), $a = \\frac{5}{7}g\\sin\\theta$; for a ring ($\\frac{k^2}{R^2} = 1$), $a = \\frac{1}{2}g\\sin\\theta$. Thus, the solid sphere has greater linear acceleration."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "Excessive curvature of the eye lens causes which defect?",
    "options": [
      "Presbyopia",
      "Hypermetropia",
      "Myopia",
      "Night blindness"
    ],
    "answer": 2,
    "explanation": "Myopia (nearsightedness) is caused by excessive curvature of the eye lens or elongation of the eyeball, forming images of distant objects in front of the retina; it is corrected using a concave lens."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "10OS1",
    "shiftLabel": "10 Oct Shift 1",
    "examDateLabel": "10 Oct 2026 · Shift 1",
    "question": "What is the SI unit of magnetic flux density?",
    "options": [
      "Tesla",
      "Weber",
      "Henry",
      "Gauss"
    ],
    "answer": 0,
    "explanation": "The SI unit of magnetic flux density (magnetic field strength $B$) is the Tesla ($\\text{T} = \\text{Wb/m}^2$). Weber is for magnetic flux, Henry for inductance, and Gauss is a CGS unit."
  },
  {
    "topic": "Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_motion",
    "shiftCode": "7OS1",
    "shiftLabel": "7 Oct Shift 1",
    "examDateLabel": "07 Oct 2026 · Shift 1",
    "question": "Which of the following pairs correctly matches the physical quantity with its SI unit?",
    "options": [
      "Magnetic flux density – Weber",
      "Magnetic flux – Tesla",
      "Inductance – Henry",
      "Electric charge – Volt"
    ],
    "answer": 2,
    "explanation": "Inductance is correctly matched with its SI unit Henry (H). Magnetic flux density is measured in Tesla, magnetic flux in Weber, and electric charge in Coulomb."
  },
  {
    "topic": "Gravitation, Work, Energy & Power",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_gravitation_work_energy",
    "shiftCode": "6OS2",
    "shiftLabel": "6 Oct Shift 2",
    "examDateLabel": "06 Oct 2026 · Shift 2",
    "question": "If the amplitude of an object undergoing simple harmonic motion is doubled while all other system parameters remain unchanged, how does its total mechanical energy change?",
    "options": [
      "It remains the same",
      "It becomes twice its original value",
      "It becomes four times its original value",
      "It becomes eight times its original value"
    ],
    "answer": 2,
    "explanation": "Total mechanical energy in SHM is $E = \\frac{1}{2}m\\omega^2 A^2 \\propto A^2$. Doubling the amplitude ($2A$) increases total energy by $2^2 = 4$ times."
  },
  {
    "topic": "Force & Laws of Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_force_laws",
    "shiftCode": "13OS1",
    "shiftLabel": "13 Oct Shift 1",
    "examDateLabel": "13 Oct 2026 · Shift 1",
    "question": "Fill in the blank:\nKinetic friction is generally _______ than the maximum static friction.",
    "options": [
      "greater",
      "equal",
      "less",
      "unrelated"
    ],
    "answer": 2,
    "explanation": "Once relative motion begins, microscopic surface interlocking is weaker than at rest, so the coefficient of kinetic friction is generally less than maximum static friction ($\\mu_k < \\mu_s$)."
  },
  {
    "topic": "Reflection & Refraction",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_reflection_refraction",
    "shiftCode": "8OS2",
    "shiftLabel": "8 Oct Shift 2",
    "examDateLabel": "08 Oct 2026 · Shift 2",
    "question": "An object is placed 30 cm (centimeter) in front of a thin converging lens whose focal length is 15 cm (centimeter). What is the distance of the image from the lens?",
    "options": [
      "10 (centimeter)",
      "15 (centimeter)",
      "30 (centimeter)",
      "Infinity"
    ],
    "answer": 2,
    "explanation": "Using the thin lens formula $\\frac{1}{f} = \\frac{1}{v} - \\frac{1}{u}$ with $f = +15\\text{ cm}$ and $u = -30\\text{ cm}$ (object at $2f$): $\\frac{1}{v} = \\frac{1}{15} - \\frac{1}{30} = \\frac{1}{30} \\implies v = 30\\text{ cm}$."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "15OS1",
    "shiftLabel": "15 Oct Shift 1",
    "examDateLabel": "15 Oct 2026 · Shift 1",
    "question": "The magnetic flux through a single-turn conducting loop changes uniformly from 8 Wb(weber) to 2 Wb(weber) in 0.5 s (second). What is the magnitude of the average induced emf (electromotive force) in the loop?",
    "options": [
      "3 (Volt)",
      "6 (Volt)",
      "12 (Volt)",
      "18 (Volt)"
    ],
    "answer": 2,
    "explanation": "By Faraday's law of electromagnetic induction, average induced emf $|\\varepsilon| = \\left|\\frac{\\Delta \\Phi}{\\Delta t}\\right| = \\frac{|2 - 8|}{0.5} = \\frac{6}{0.5} = 12\\text{ V}$."
  },
  {
    "topic": "Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_motion",
    "shiftCode": "10OS3",
    "shiftLabel": "10 Oct Shift 3",
    "examDateLabel": "10 Oct 2026 · Shift 3",
    "question": "Which physical quantity is represented by the area under a velocity-time graph?",
    "options": [
      "Force",
      "Speed",
      "Displacement",
      "Acceleration"
    ],
    "answer": 2,
    "explanation": "Since velocity is the rate of change of displacement ($v = \\frac{ds}{dt}$), integrating velocity over time—the area under a velocity–time graph—gives displacement."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "15OS2",
    "shiftLabel": "15 Oct Shift 2",
    "examDateLabel": "15 Oct 2026 · Shift 2",
    "question": "Ampere-second is a unit of which physical quantity?",
    "options": [
      "Electric current",
      "Electric potential",
      "Electric charge",
      "Electric resistance"
    ],
    "answer": 2,
    "explanation": "Electric charge $Q = I \\times t$; hence $1\\text{ Ampere-second (A}\\cdot\\text{s)} = 1\\text{ Coulomb (C)}$, the SI unit of electric charge."
  },
  {
    "topic": "Modern & Nuclear Physics",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_modern_nuclear",
    "shiftCode": "1OS1",
    "shiftLabel": "1 Oct Shift 1",
    "examDateLabel": "01 Oct 2026 · Shift 1",
    "question": "The half-life of a radionuclide is 4 hours. If its initial mass is 160 g (gram), what mass of the radionuclide will remain undecayed after 12 hours?",
    "options": [
      "20 (gram)",
      "40 (gram)",
      "80 (gram)",
      "10 (gram)"
    ],
    "answer": 0,
    "explanation": "Number of half-lives $n = \\frac{12\\text{ h}}{4\\text{ h}} = 3$. Remaining mass $m = \\frac{m_0}{2^n} = \\frac{160}{2^3} = \\frac{160}{8} = 20\\text{ g}$."
  },
  {
    "topic": "Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_motion",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "What physical quantity does an odometer measure in a vehicle?",
    "options": [
      "Speed of the vehicle",
      "Distance travelled",
      "Time elapsed",
      "Acceleration rate"
    ],
    "answer": 1,
    "explanation": "An odometer records the total distance travelled by a vehicle, whereas a speedometer indicates its instantaneous speed."
  },
  {
    "topic": "Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_motion",
    "shiftCode": "27OS1",
    "shiftLabel": "27 Oct Shift 1",
    "examDateLabel": "27 Oct 2026 · Shift 1",
    "question": "A body is projected vertically upward with an initial speed of 20 m/s (meters per second). Neglecting air resistance and taking $g$ (gravity) = $10\\text{ m/s}^2$ (meters per second squared), what maximum height does it reach above the point of projection?",
    "options": [
      "10 (meter)",
      "15 (meter)",
      "20 (meter)",
      "25 (meter)"
    ],
    "answer": 2,
    "explanation": "At maximum height $v = 0$. Using $v^2 = u^2 - 2gH \\implies H = \\frac{u^2}{2g} = \\frac{20^2}{2 \\times 10} = \\frac{400}{20} = 20\\text{ m}$."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "5OS2",
    "shiftLabel": "5 Oct Shift 2",
    "examDateLabel": "05 Oct 2026 · Shift 2",
    "question": "Two identical point charges separated by a distance $d$ exert an electrostatic force $F$ on each other. If the distance between them is reduced to $\\frac{d}{3}$, while the charges and the surrounding medium remain unchanged, what will be the new electrostatic force?",
    "options": [
      "$3F$",
      "$6F$",
      "$9F$",
      "$27F$"
    ],
    "answer": 2,
    "explanation": "By Coulomb's Law, $F \\propto \\frac{1}{r^2}$. Reducing the distance from $d$ to $\\frac{d}{3}$ increases the electrostatic force by $3^2 = 9$ times ($9F$)."
  },
  {
    "topic": "Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_motion",
    "shiftCode": "16OS2",
    "shiftLabel": "16 Oct Shift 2",
    "examDateLabel": "16 Oct 2026 · Shift 2",
    "question": "Which physical quantity is represented by the slope of a line on a velocity-time graph?",
    "options": [
      "Speed",
      "Distance",
      "Acceleration",
      "Displacement"
    ],
    "answer": 2,
    "explanation": "The slope of a velocity–time graph equals $\\frac{\\Delta v}{\\Delta t}$, which is the acceleration of the object."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "15OS3",
    "shiftLabel": "15 Oct Shift 3",
    "examDateLabel": "15 Oct 2026 · Shift 3",
    "question": "Which of the following is the SI unit of electrical capacitance?",
    "options": [
      "Weber",
      "Farad",
      "Tesla",
      "Ohm"
    ],
    "answer": 1,
    "explanation": "The SI unit of electrical capacitance ($C = Q/V$) is the Farad (F), equal to 1 Coulomb per Volt."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "14OS1",
    "shiftLabel": "14 Oct Shift 1",
    "examDateLabel": "14 Oct 2026 · Shift 1",
    "question": "How many joules (J) are equivalent to 1 kilowatt hour (kWh)?",
    "options": [
      "$3.6 \\times 10^3\\text{ J}$",
      "$3.6 \\times 10^4\\text{ J}$",
      "$3.6 \\times 10^5\\text{ J}$",
      "$3.6 \\times 10^6\\text{ J}$"
    ],
    "answer": 3,
    "explanation": "$1\\text{ kWh} = 1000\\text{ W} \\times 3600\\text{ s} = 3.6 \\times 10^6\\text{ J}$."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "30SS3",
    "shiftLabel": "30 Sep Shift 3",
    "examDateLabel": "30 Sep 2026 · Shift 3",
    "question": "Which of the following is the SI unit of magnetic flux?",
    "options": [
      "Farad",
      "Henry",
      "Pascal",
      "Weber"
    ],
    "answer": 3,
    "explanation": "The SI unit of magnetic flux ($\\Phi = B \\cdot A$) is the Weber (Wb), equivalent to $1\\text{ T}\\cdot\\text{m}^2$."
  },
  {
    "topic": "Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_motion",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "When velocity is constant, what is the value of acceleration?",
    "options": [
      "Maximum",
      "Zero",
      "Negative",
      "Constant"
    ],
    "answer": 1,
    "explanation": "Acceleration is the rate of change of velocity ($a = \\frac{\\Delta v}{\\Delta t}$). When velocity is constant, $\\Delta v = 0$, so acceleration is zero."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "1OS2",
    "shiftLabel": "1 Oct Shift 2",
    "examDateLabel": "01 Oct 2026 · Shift 2",
    "question": "Which of the following is the SI unit of resistivity?",
    "options": [
      "Ohm-meter",
      "Ohm",
      "Coulomb",
      "Ampere-meter"
    ],
    "answer": 0,
    "explanation": "From $R = \\rho\\frac{l}{A}$, resistivity $\\rho = \\frac{RA}{l}$, giving SI units of $\\frac{\\Omega \\cdot \\text{m}^2}{\\text{m}} = \\text{Ohm-meter } (\\Omega\\cdot\\text{m})$."
  },
  {
    "topic": "Sound",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_sound",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "In which of the following mediums do sound waves travel fastest at a given temperature?",
    "options": [
      "Solid materials",
      "Liquid substances",
      "Gaseous mediums",
      "A perfect vacuum"
    ],
    "answer": 0,
    "explanation": "Sound waves are longitudinal mechanical waves whose speed increases with medium elasticity ($v = \\sqrt{E/\\rho}$); solids have the highest elasticity and tightest particle packing, so sound travels fastest in solids."
  },
  {
    "topic": "Sound",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_sound",
    "shiftCode": "22OS1",
    "shiftLabel": "22 Oct Shift 1",
    "examDateLabel": "22 Oct 2026 · Shift 1",
    "question": "Which of the following is the frequency range of infrasonic sound waves?",
    "options": [
      "Less than 10 Hertz only",
      "Less than 20 Hertz only",
      "Less than 30 Hertz only",
      "More than 20 Hertz only"
    ],
    "answer": 1,
    "explanation": "Human audible range is $20\\text{ Hz}$ to $20,000\\text{ Hz}$. Sound waves below $20\\text{ Hz}$ are infrasonic, and those above $20,000\\text{ Hz}$ are ultrasonic."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "13OS3",
    "shiftLabel": "13 Oct Shift 3",
    "examDateLabel": "13 Oct 2026 · Shift 3",
    "question": "Which of the following is equivalent to the SI unit of electrical resistance?",
    "options": [
      "Joule/Coulomb",
      "Volt/Ampere",
      "Ampere/Volt",
      "Coulomb/Joule"
    ],
    "answer": 1,
    "explanation": "By Ohm's Law, electrical resistance $R = \\frac{V}{I}$, so its SI unit Ohm ($\\Omega$) is equivalent to Volt/Ampere."
  },
  {
    "topic": "Gravitation, Work, Energy & Power",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_gravitation_work_energy",
    "shiftCode": "6OS1",
    "shiftLabel": "6 Oct Shift 1",
    "examDateLabel": "06 Oct 2026 · Shift 1",
    "question": "Which physical quantity is given by the product of force and the displacement in the direction of that force?",
    "options": [
      "Work",
      "Momentum",
      "Impulse",
      "Power"
    ],
    "answer": 0,
    "explanation": "Mechanical work is defined as the product of the force component along the direction of motion and displacement: $W = F \\cdot s\\cos\\theta$."
  },
  {
    "topic": "Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_motion",
    "shiftCode": "5OS3",
    "shiftLabel": "5 Oct Shift 3",
    "examDateLabel": "05 Oct 2026 · Shift 3",
    "question": "Which of the following is a scalar quantity?",
    "options": [
      "Displacement",
      "Velocity",
      "Acceleration",
      "Speed"
    ],
    "answer": 3,
    "explanation": "Speed has magnitude only and no direction, making it a scalar quantity; displacement, velocity, and acceleration all have both magnitude and direction (vectors)."
  },
  {
    "topic": "Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_motion",
    "shiftCode": "24OS2",
    "shiftLabel": "24 Oct Shift 2",
    "examDateLabel": "24 Oct 2026 · Shift 2",
    "question": "Two trains of equal length are moving on parallel tracks in opposite directions at speeds of 62 km/h (kilometers per hour) and 208 km/h (kilometers per hour). A passenger sitting in one train observes the other train pass completely in 15 seconds. What is the length of each train?",
    "options": [
      "750 (meters)",
      "900 (meters)",
      "1,125 (meters)",
      "1,250 (meters)"
    ],
    "answer": 2,
    "explanation": "Relative speed in opposite directions $= 62 + 208 = 270\\text{ km/h} = 270 \\times \\frac{5}{18} = 75\\text{ m/s}$. Since a passenger sitting in one train sees the other train pass completely in $15\\text{ s}$, the train length $L = 75 \\times 15 = 1,125\\text{ m}$."
  },
  {
    "topic": "Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_motion",
    "shiftCode": "16OS1",
    "shiftLabel": "16 Oct Shift 1",
    "examDateLabel": "16 Oct 2026 · Shift 1",
    "question": "Which physical quantity is represented by the slope of a distance-time graph?",
    "options": [
      "Speed",
      "Force",
      "Acceleration",
      "Displacement"
    ],
    "answer": 0,
    "explanation": "The slope of a distance–time graph equals $\\frac{\\Delta d}{\\Delta t}$, representing the speed of the moving object."
  },
  {
    "topic": "Gravitation, Work, Energy & Power",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_gravitation_work_energy",
    "shiftCode": "23OS2",
    "shiftLabel": "23 Oct Shift 2",
    "examDateLabel": "23 Oct 2026 · Shift 2",
    "question": "Mechanical energy is the sum of kinetic energy and which of the following forms of energy?",
    "options": [
      "Heat energy only",
      "Chemical energy only",
      "Potential energy only",
      "Nuclear energy only"
    ],
    "answer": 2,
    "explanation": "Total mechanical energy of a system is the sum of its kinetic energy (due to motion) and potential energy (due to position or configuration)."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "22OS3",
    "shiftLabel": "22 Oct Shift 3",
    "examDateLabel": "22 Oct 2026 · Shift 3",
    "question": "What is the commercial unit used for measuring electrical energy?",
    "options": [
      "Kilowatt second",
      "Calorie",
      "Kilowatt hour",
      "Joule"
    ],
    "answer": 2,
    "explanation": "The kilowatt-hour (kWh), commonly called 1 'unit' of electricity, is the commercial unit of electrical energy ($1\\text{ kWh} = 3.6 \\times 10^6\\text{ J}$)."
  },
  {
    "topic": "Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_motion",
    "shiftCode": "24OS1",
    "shiftLabel": "24 Oct Shift 1",
    "examDateLabel": "24 Oct 2026 · Shift 1",
    "question": "Which of the following statements is correct regarding the speed of an object in uniform circular motion?",
    "options": [
      "Always changing its value",
      "Constant throughout motion",
      "Zero at all points",
      "Negative at all times"
    ],
    "answer": 1,
    "explanation": "In uniform circular motion, the object covers equal arc lengths in equal intervals so its speed stays constant, while its velocity continuously changes due to changing direction."
  },
  {
    "topic": "Force & Laws of Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_force_laws",
    "shiftCode": "8OS1",
    "shiftLabel": "8 Oct Shift 1",
    "examDateLabel": "08 Oct 2026 · Shift 1",
    "question": "What is the term for the natural tendency of an object to resist any change in its state of rest or uniform motion?",
    "options": [
      "Force applied",
      "Acceleration",
      "Inertia of the object",
      "Momentum of an object"
    ],
    "answer": 2,
    "explanation": "Inertia (Newton's First Law of Motion) is the inherent property of matter to resist any change in its state of rest or uniform motion in a straight line."
  },
  {
    "topic": "Human Eye, Vision & Electricity",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_human_eye_electricity",
    "shiftCode": "8OS3",
    "shiftLabel": "8 Oct Shift 3",
    "examDateLabel": "08 Oct 2026 · Shift 3",
    "question": "What is the SI unit of electric current?",
    "options": [
      "Volt",
      "Ohm",
      "Ampere",
      "Watt"
    ],
    "answer": 2,
    "explanation": "The Ampere (A) is the SI base unit of electric current, representing a flow of 1 Coulomb of charge per second."
  },
  {
    "topic": "Reflection & Refraction",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_reflection_refraction",
    "shiftCode": "6OS3",
    "shiftLabel": "6 Oct Shift 3",
    "examDateLabel": "06 Oct 2026 · Shift 3",
    "question": "For which of the following physical quantities is the SI unit the candela?",
    "options": [
      "Impulse",
      "Velocity",
      "Magnetic permeability",
      "Luminous intensity"
    ],
    "answer": 3,
    "explanation": "The candela (cd) is the SI base unit of luminous intensity, measuring the light power emitted in a given direction."
  },
  {
    "topic": "Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_motion",
    "shiftCode": "22OS2",
    "shiftLabel": "22 Oct Shift 2",
    "examDateLabel": "22 Oct 2026 · Shift 2",
    "question": "Which quantity is calculated by dividing the total distance travelled by the total time interval?",
    "options": [
      "Average speed",
      "Average velocity",
      "Average acceleration",
      "Instantaneous speed"
    ],
    "answer": 0,
    "explanation": "Average speed is defined as total distance travelled divided by total time taken ($\\text{Average speed} = \\frac{\\text{Total distance}}{\\text{Total time}}$)."
  },
  {
    "topic": "Force & Laws of Motion",
    "subTopic": "Physics",
    "headingId": "physics",
    "targetQuizId": "default_physics_force_laws",
    "shiftCode": "16OS2",
    "shiftLabel": "16 Oct Shift 2",
    "examDateLabel": "16 Oct 2026 · Shift 2",
    "question": "Which physical reaction occurs in passengers inside a moving bus when it suddenly comes to a halt?",
    "options": [
      "They fall forward abruptly",
      "They fall backwards abruptly",
      "They move upward abruptly",
      "They move sideways abruptly"
    ],
    "answer": 0,
    "explanation": "When a moving bus brakes suddenly, the lower body stops with the bus while the upper body tends to continue moving forward due to inertia of motion, causing passengers to lurch forward."
  }
];

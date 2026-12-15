import type { Raw2026QuestionInput } from "../../types/question";
import {
  buildBarGraphSvg,
  buildDualBarPanelSvg,
  buildFrequencyPolygonSvg,
  buildGroupedBarSvg,
  buildHistogramSvg,
  buildPieChartSvg,
} from "./maths2026_di_charts";

/**
 * SSC CGL 2026 Tier 1 — Quantitative Aptitude (Maths)
 * Batch 3E:
 *   - 27 Oct 2026 • 01:30 PM (Shift-2) [27OS2]: Q1–Q25 (25 Qs)
 *   - 27 Oct 2026 • 05:00 PM (Shift-3) [27OS3]: Q1–Q25 (25 Qs)
 *   - 28 Oct 2026 • 10:00 AM (Shift-1) [28OS1]: Q1–Q25 (25 Qs)
 *   - 28 Oct 2026 • 01:30 PM (Shift-2) [28OS2]: Q1–Q25 (25 Qs)
 *   - 28 Oct 2026 • 05:00 PM (Shift-3) [28OS3]: Q1–Q25 (25 Qs)
 * Total: 125 verified questions.
 */

const META_27OS2 = {
  shiftCode: "27OS2",
  shiftLabel: "27 Oct Shift 2",
  examDateLabel: "27 Oct 2026 • 01:30 PM (Shift-2)",
};
const META_27OS3 = {
  shiftCode: "27OS3",
  shiftLabel: "27 Oct Shift 3",
  examDateLabel: "27 Oct 2026 • 05:00 PM (Shift-3)",
};
const META_28OS1 = {
  shiftCode: "28OS1",
  shiftLabel: "28 Oct Shift 1",
  examDateLabel: "28 Oct 2026 • 10:00 AM (Shift-1)",
};
const META_28OS2 = {
  shiftCode: "28OS2",
  shiftLabel: "28 Oct Shift 2",
  examDateLabel: "28 Oct 2026 • 01:30 PM (Shift-2)",
};
const META_28OS3 = {
  shiftCode: "28OS3",
  shiftLabel: "28 Oct Shift 3",
  examDateLabel: "28 Oct 2026 • 05:00 PM (Shift-3)",
};

const SVG_27OS2_Q1 = buildFrequencyPolygonSvg({
  title: "Number of Households",
  xLabel: "Class Interval",
  yLabel: "Number of Households",
  points: [
    { label: "0 - 20", value: 12 },
    { label: "20 - 40", value: 28 },
    { label: "40 - 60", value: 35 },
    { label: "60 - 80", value: 20 },
    { label: "80 - 100", value: 10 },
  ],
  yMax: 40,
  yStep: 5,
  hideValues: true,
});

const SVG_27OS2_Q14 = buildPieChartSvg({
  title: "Participation (%)",
  slices: [
    { label: "Cricket", value: 30 },
    { label: "Football", value: 25 },
    { label: "Badminton", value: 20 },
    { label: "Basketball", value: 15 },
    { label: "Others", value: 10 },
  ],
});

const SVG_27OS2_Q22 = buildBarGraphSvg({
  title: "Annualized Return by Asset Class",
  xLabel: "Asset Class",
  yLabel: "Annualized Return (%)",
  bars: [
    { label: "Asset A", value: 18 },
    { label: "Asset B", value: 14 },
    { label: "Asset C", value: 28 },
    { label: "Asset D", value: 9 },
    { label: "Asset E", value: 19 },
  ],
  yMax: 35,
  yStep: 5,
  barColor: "#334155",
});

const SVG_27OS3_HIST_WEIGHTS = buildHistogramSvg({
  title: "Histogram of Weights of 45 People in a Fitness Club",
  xLabel: "Weight (kg)",
  yLabel: "Number of People",
  bars: [
    { label: "40-45", value: 5 },
    { label: "45-50", value: 8 },
    { label: "50-55", value: 12 },
    { label: "55-60", value: 10 },
    { label: "60-65", value: 7 },
    { label: "65-70", value: 3 },
  ],
  yMax: 12,
  yStep: 2,
  barColor: "#64748b",
  hideValues: true,
});

const SVG_27OS3_Q24 = buildBarGraphSvg({
  title: "Number of Graduates by Department - 2024, Zenith National University",
  xLabel: "Academic Department",
  yLabel: "Number of Graduates",
  bars: [
    { label: "Engineering", value: 320 },
    { label: "Medicine", value: 210 },
    { label: "Law", value: 160 },
    { label: "Arts", value: 280 },
    { label: "Commerce", value: 230 },
  ],
  yMax: 320,
  yStep: 50,
  barColor: "#4b5563",
});

const SVG_27OS3_Q25 = buildPieChartSvg({
  title: "Production Share (%)",
  slices: [
    { label: "Wheat", value: 32 },
    { label: "Rice", value: 28 },
    { label: "Maize", value: 15 },
    { label: "Pulses", value: 15 },
    { label: "Others", value: 10 },
  ],
});

const SVG_28OS1_Q1 = buildFrequencyPolygonSvg({
  title: "Number of Students",
  xLabel: "Interval",
  yLabel: "Number of Students",
  points: [
    { label: "0 - 2", value: 10 },
    { label: "2 - 4", value: 22 },
    { label: "4 - 6", value: 18 },
    { label: "6 - 8", value: 15 },
    { label: "8 - 10", value: 8 },
    { label: "10 - 12", value: 5 },
  ],
  yMax: 25,
  yStep: 5,
  hideValues: true,
});

const SVG_28OS1_Q13 = buildPieChartSvg({
  title: "Consumption (%)",
  slices: [
    { label: "Coal", value: 30 },
    { label: "Natural Gas", value: 20 },
    { label: "Petroleum", value: 20 },
    { label: "Hydroelectric", value: 15 },
    { label: "Solar & Wind", value: 15 },
  ],
});

const SVG_28OS1_Q22 = buildGroupedBarSvg({
  title: "Node A Data Recovery vs Node B Data Recovery",
  xLabel: "Testing Scenario",
  yLabel: "Data Recovery (Terabytes/hr)",
  series: [
    { name: "Node A Data Recovery", color: "#4b5563" },
    { name: "Node B Data Recovery", color: "#cbd5e1" },
  ],
  groups: [
    { label: "Scenario 1", values: [40, 35] },
    { label: "Scenario 2", values: [55, 60] },
    { label: "Scenario 3", values: [30, 45] },
    { label: "Scenario 4", values: [65, 50] },
  ],
  yMax: 80,
  yStep: 10,
});

const SVG_28OS3_Q19 = buildHistogramSvg({
  title: "EV Battery Lifespan Distribution",
  xLabel: "Lifespan (Hours) →",
  yLabel: "Battery Units ↑",
  bars: [
    { label: "200-250", value: 10 },
    { label: "250-300", value: 25 },
    { label: "300-350", value: 40 },
    { label: "350-400", value: 20 },
    { label: "400-450", value: 5 },
  ],
  yMax: 50,
  yStep: 5,
  barColor: "#334155",
  hideValues: true,
});

const SVG_28OS3_Q22 = buildDualBarPanelSvg({
  left: {
    title: "Number of Freelancers Hired",
    xLabel: "Quarter",
    yLabel: "Number of Freelancers Hired",
    bars: [
      { label: "Q1", value: 12 },
      { label: "Q2", value: 18 },
      { label: "Q3", value: 25 },
      { label: "Q4", value: 15 },
    ],
    yMax: 30,
    yStep: 5,
    barColor: "#f8fafc",
  },
  right: {
    title: "Payment made to each Freelancer (Rs.)",
    xLabel: "Quarter",
    yLabel: "Payment (Rs.)",
    bars: [
      { label: "Q1", value: 4000 },
      { label: "Q2", value: 3500 },
      { label: "Q3", value: 4500 },
      { label: "Q4", value: 5000 },
    ],
    yMax: 6000,
    yStep: 1000,
    barColor: "#64748b",
  },
});

export const MATHS_2026_BATCH_3E: Raw2026QuestionInput[] = [
  // ======================== 27 Oct 2026 Shift 2 (27OS2) ========================
  {
    ...META_27OS2,
    questionId: "27OS2.Q1",
    headingId: "data-interpretation",
    topic: "Frequency Polygon & Line Graph",
    diagram: SVG_27OS2_Q1,
    question: "Examine the frequency polygon below to answer the following question.\nWhat is the total number of households represented in this data?",
    options: ["100", "105", "110", "115"],
    answer: 1,
    explanation:
      "**Quick Sum:**\nAdd frequencies across all five intervals:\n$$12 + 28 + 35 + 20 + 10 = 105$$\n**Final Answer:** 105",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q2",
    headingId: "number-system",
    topic: "Decimals",
    question: "The product of two decimals is 0.768. If one of the numbers is 1.6, find the other number.",
    options: ["0.35", "0.78", "0.45", "0.48"],
    answer: 3,
    explanation:
      "**Quick Division:**\n$$\\text{Other number} = \\frac{0.768}{1.6} = \\frac{7.68}{16} = 0.48$$\n**Final Answer:** 0.48",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q3",
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    question: "A vehicle has a running speed of 88 km/h, but due to frequent halts, its average speed reduces to 66 km/h. Find the time it stops in one hour.",
    options: ["8 minutes", "10 minutes", "12 minutes", "15 minutes"],
    answer: 3,
    explanation:
      "**Quick Stoppage Formula:**\n$$\\text{Stoppage/hr} = \\frac{v_{\\text{run}} - v_{\\text{avg}}}{v_{\\text{run}}} \\times 60 = \\frac{88 - 66}{88} \\times 60 = \\frac{1}{4} \\times 60 = 15\\text{ minutes}$$\n**Final Answer:** 15 minutes",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q4",
    headingId: "number-system",
    topic: "Simplification",
    question: "Evaluate: $\\frac{(0.98)^3 - (0.02)^3}{0.9604 + 0.0196 + 0.0004}$.",
    options: ["0.24", "0.45", "0.66", "0.96"],
    answer: 3,
    explanation:
      "**Quick Identity:**\nUsing $\\frac{a^3 - b^3}{a^2 + ab + b^2} = a - b$ with $a = 0.98$, $b $= 0.02 :\n$$0.98 - 0.02 = 0.96$$\n**Final Answer:** 0.96",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q5",
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    question: "If the 6-digit number $15x1y2$ is divisible by $44$, then find the value of $(x + y)$.",
    options: ["8", "7", "6", "9"],
    answer: 1,
    explanation:
      "**Quick Divisibility (4 & 11):**\n- Divisible by $4$: last two digits $y2$ is divisible by $4 \\implies y \\in \\{1, 3, 5, 7, 9\\}$.\n- Divisible by $11$: alternating sum $(1 + x + y) - (5 + 1 + 2) = x + y - 7$ must be divisible by $11$.\nSince $x \\ge 0$ and $y \\ge 1$, the smallest valid sum is $x + y $= 7 *(or$18$, not in options)*.\n**Final Answer:** 7",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q6",
    headingId: "arithmetic",
    topic: "Partnership",
    question: "A and B are partners in a business. A contributes $\\frac{1}{3}$ of the capital for 9 months and B receives $\\frac{2}{5}$ of the total profit. For how long was B's money used in the business?",
    options: ["4 months", "6 months", "3 months", "5 months"],
    answer: 2,
    explanation:
      "**Quick Ratio Trick:**\nCapitals: $A : B = 1 : 2$. Profits: $A : B = 3 : 2$ (since $B = \\frac{2}{5} \\implies A = \\frac{3}{5}$).\n$$\\frac{1 \\times 9}{2 \\times t_B} = \\frac{3}{2} \\implies 6t_B = 18 \\implies t_B = 3\\text{ months}$$\n**Final Answer:** 3 months",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q7",
    headingId: "arithmetic",
    topic: "Averages",
    question: "The average weight of 8 persons increases by 2.5 kg when a new person comes in place of one of them weighing 65 kg. What is the weight of the new person?",
    options: ["75 kg", "85 kg", "65 kg", "45 kg"],
    answer: 1,
    explanation:
      "**Quick Replacement Trick:**\n$$\\text{New weight} = 65 + 8 \\times 2.5 = 65 + 20 = 85\\text{ kg}$$\n**Final Answer:** 85 kg",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q8",
    headingId: "algebra",
    topic: "Coordinate Geometry",
    question: "A line cuts the x-axis at A and the y-axis at B. If the midpoint of AB is $(3, -2)$, what is the equation of the line?",
    options: [
      "$2x - 3y = 12$",
      "$3x - 2y = 6$",
      "$2x + 3y = 12$",
      "$3x + 2y = 6$",
    ],
    answer: 0,
    explanation:
      "**Quick Intercept Form:**\nIf midpoint of $(a, 0)$ and $(0, b)$ is $(3, -2)$, then $a = 6$ and $b = -4$.\n$$\\frac{x}{6} + \\frac{y}{-4} = 1 \\xrightarrow{\\times 12} 2x - 3y = 12$$\n**Final Answer:** 2x - 3y = 12",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q9",
    headingId: "mensuration",
    topic: "Cuboid",
    question: "A cube with a diagonal of $20\\sqrt{3}$ cm is melted into a cuboid. If the length of the cuboid is equal to the side of the cube and the breadth is 10 cm, find its height.",
    options: ["20 cm", "16 cm", "28 cm", "40 cm"],
    answer: 3,
    explanation:
      "**Quick Volume Equating:**\nSide of cube $a = \\frac{20\\sqrt{3}}{\\sqrt{3}} = 20\\text{ cm}$.\n$$20^3 = 20 \\times 10 \\times h \\implies h = \\frac{400}{10} = 40\\text{ cm}$$\n**Final Answer:** 40 cm",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q10",
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    question: "A fan rotates at $120\\pi$ radians per second. Find the number of revolutions in one minute.",
    options: ["3000", "3200", "3800", "3600"],
    answer: 3,
    explanation:
      "**Quick Conversion:**\n$1$ revolution $= 2\\pi$ radians.\nRevolutions per second $= \\frac{120\\pi}{2\\pi} = 60$.\nIn $1$ minute ($60\\text{ s}$): $60 \\times 60 = 3600$.\n**Final Answer:** 3600",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q11",
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    question: "If $\\sec \\theta = \\frac{13}{12}$ and $\\theta$ is an acute angle, find the value of $\\operatorname{cosec} \\theta - \\cot \\theta$.",
    options: ["$\\frac{12}{5}$", "$\\frac{5}{13}$", "$\\frac{1}{5}$", "$\\frac{1}{12}$"],
    answer: 2,
    explanation:
      "**Quick Triplet $(5, 12, 13)$:**\n$H = 13,\\; B = 12 \\implies P = 5$.\n$$\\operatorname{cosec}\\theta - \\cot\\theta = \\frac{13}{5} - \\frac{12}{5} = \\frac{1}{5}$$\n**Final Answer:** 1/5",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q12",
    headingId: "algebra",
    topic: "Surds",
    question: "Find the value of $\\sqrt{11 - 2\\sqrt{30}} - \\frac{1}{\\sqrt{11 - 2\\sqrt{30}}}$.",
    options: ["-$2\\sqrt{5}$", "$2\\sqrt{5}$", "-$2\\sqrt{6}$", "$2\\sqrt{6}$"],
    answer: 0,
    explanation:
      "**Quick Surd Identity:**\n$11 - 2\\sqrt{30} = (\\sqrt{6} - \\sqrt{5})^2 \\implies x = \\sqrt{6} - \\sqrt{5}$.\nThen $\\frac{1}{x} = \\sqrt{6} + \\sqrt{5}$.\n$$x - \\frac{1}{x} = (\\sqrt{6} - \\sqrt{5}) - (\\sqrt{6} + \\sqrt{5}) = -2\\sqrt{5}$$\n**Final Answer:** -2√5",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q13",
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    question: "Tea worth ₹120 per kg and ₹140 per kg are mixed with a third variety in the ratio 1: 1: 2. If the mixture costs ₹150 per kg, find the price per kg of the third variety.",
    options: ["₹135 per kg", "₹150 per kg", "₹185 per kg", "₹170 per kg"],
    answer: 3,
    explanation:
      "**Quick Weighted Average:**\n$$1(120) + 1(140) + 2x = (1 + 1 + 2)(150) = 600$$\n$$260 + 2x = 600 \\implies 2x = 340 \\implies x = ₹170\\text{ per kg}$$\n**Final Answer:** ₹170 per kg",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q14",
    headingId: "data-interpretation",
    topic: "Pie Chart",
    diagram: SVG_27OS2_Q14,
    question: "The pie chart displays the percentage distribution of students participating in five different sports categories at a school academy. Study the following pie chart carefully to answer the question that follows.\nDue to ground maintenance, the academy temporarily suspends the Basketball program. All students currently in the Basketball sector are transferred to other sports:\n1. $\\frac{2}{3}$ of the Basketball students are moved to Cricket.\n2. The remaining Basketball students are moved to Badminton.\nAfter this structural shift is complete, what will be the new ratio of the total number of students in Cricket to the total number of students in Badminton?",
    options: ["7:8", "8:5", "4:9", "9:7"],
    answer: 1,
    explanation:
      "**Quick Percentage Reallocation:**\nBasketball share $= 15\\%$.\n- Moved to Cricket: $\\frac{2}{3} \\times 15\\% = 10\\% \\implies \\text{Cricket} = 30 + 10 = 40\\%$.\n- Moved to Badminton: $5\\% \\implies \\text{Badminton} = 20 + 5 = 25\\%$.\n$$\\text{New Ratio} = 40 : 25 = 8 : 5$$\n**Final Answer:** 8:5",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q15",
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    question: "If $\\tan A = 2\\tan B$ and both A and B are acute angles, what is the value of $\\frac{\\tan A}{\\tan B}$?",
    options: ["$\\frac{1}{2}$", "2", "3", "$\\frac{1}{3}$"],
    answer: 1,
    explanation:
      "**Quick Step:**\nDivide both sides of $\\tan A = 2\\tan B$ by $\\tan B$:\n$$\\frac{\\tan A}{\\tan B} = 2$$\n**Final Answer:** 2",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q16",
    headingId: "arithmetic",
    topic: "Time & Work",
    question: "Maya does 60% of a work in 18 days. She then calls Puja and both together finish the rest of the work in 6 days. How many days would Puja alone take to complete the whole work?",
    options: ["20 days", "24 days", "25 days", "30 days"],
    answer: 3,
    explanation:
      "**Quick Rate Subtraction:**\n- Maya does $60\\%$ in $18$ days $\\implies 100\\%$ in $\\frac{18}{0.6} = 30$ days.\n- Remaining $40\\%$ is done by Maya + Puja in $6$ days $\\implies 100\\%$ together in $\\frac{6}{0.4} = 15$ days.\n- Puja alone $= \\frac{30 \\times 15}{30 - 15} = 30\\text{ days}$.\n**Final Answer:** 30 days",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q17",
    headingId: "trigonometry",
    topic: "Complementary Angles",
    question: "Evaluate: $\\tan 3^\\circ \\cdot \\tan 15^\\circ \\cdot \\tan 27^\\circ \\cdot \\tan 39^\\circ \\cdot \\tan 45^\\circ \\cdot \\tan 51^\\circ \\cdot \\tan 63^\\circ \\cdot \\tan 75^\\circ \\cdot \\tan 87^\\circ$",
    options: ["$-1$", "0", "1", "$\\sqrt{3}$"],
    answer: 2,
    explanation:
      "**Quick Complementary Pairing ($\tan\\theta \\tan(90^\\circ-\\theta)=1$):**\nPair $(3^\\circ, 87^\\circ)$, $(15^\\circ, 75^\\circ)$, $(27^\\circ, 63^\\circ)$, $(39^\\circ, 51^\\circ)$, each $= 1$, and $\\tan 45^\\circ = 1$.\n$$1 \\times 1 \\times 1 \\times 1 \\times 1 = 1$$\n**Final Answer:** 1",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q18",
    headingId: "algebra",
    topic: "Algebraic Identities",
    question: "If $a - b = 13$ and $a^2 - b^2 = 65$, what is the value of $2a + 2b$?",
    options: ["26", "78", "5", "10"],
    answer: 3,
    explanation:
      "**Quick Identity:**\n$$a + b = \\frac{a^2 - b^2}{a - b} = \\frac{65}{13} = 5$$\n$$2a + 2b = 2(a + b) = 2(5) = 10$$\n**Final Answer:** 10",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q19",
    headingId: "geometry",
    topic: "Triangle",
    question: "In △ABC, the side lengths are $AB = 10$ units and $BC = 12$ units. The median drawn from vertex A meets the side BC at point D. The interior angle bisector of ∠B intersects the segment AD at point E. What is the ratio $AE : ED$?",
    options: ["5 : 3", "3 : 2", "4 : 3", "5 : 4"],
    answer: 0,
    explanation:
      "**Quick Angle Bisector Theorem:**\nSince $AD$ is the median to $BC$, $BD = \\frac{12}{2} = 6$ units.\nIn $\\triangle ABD$, $BE$ bisects $\\angle ABD$:\n$$\\frac{AE}{ED} = \\frac{AB}{BD} = \\frac{10}{6} = 5 : 3$$\n**Final Answer:** 5 : 3",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q20",
    headingId: "algebra",
    topic: "Surds",
    question: "A student claims that $\\sqrt{8} + \\sqrt{18} = \\sqrt{26}$. Which of the following explains why the claim is incorrect?",
    options: [
      "Square roots cannot be added.",
      "$\\sqrt{a} + \\sqrt{b} \\neq \\sqrt{a + b}$ in general.",
      "$\\sqrt{8}$ is rational.",
      "$\\sqrt{18}$ is rational.",
    ],
    answer: 1,
    explanation:
      "**Quick Concept:**\nSquare roots only combine when radicands match ($\\sqrt{8}+\\sqrt{18} = 2\\sqrt{2}+3\\sqrt{2} = 5\\sqrt{2} = \\sqrt{50} \\neq \\sqrt{26}$), because **$\\sqrt{a} + \\sqrt{b} \\neq \\sqrt{a + b}$ in general.**\n**Final Answer:** √a + √b ≠ √(a + b) in general.",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q21",
    headingId: "geometry",
    topic: "Tangents",
    question: "Two coplanar circles have radii r and 3r. For these circles to have exactly 3 common tangents, the distance between their centers must be:",
    options: ["2r", "3r", "4r", "5r"],
    answer: 2,
    explanation:
      "**Quick External Tangency Rule:**\nTwo circles have **exactly $3$ common tangents** iff they touch **externally**, so distance between centers $= r + 3r = 4r$.\n**Final Answer:** 4r",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q22",
    headingId: "data-interpretation",
    topic: "Bar Graph",
    diagram: SVG_27OS2_Q22,
    question: "Nayana invests a total of Rs. 50,000 across five different assets, namely A, B, C, D, and E. She puts exactly 36% of the total investment amount into Asset A, and the remaining money is divided equally among the other four assets. The annualized return percentages of the different assets over a single year are illustrated in the bar graph below:\nCalculate the total amount of profit Nayana makes at the end of the year across her entire portfolio.",
    options: ["Rs. 8400", "Rs. 8480", "Rs. 8800", "Rs. 8840"],
    answer: 3,
    explanation:
      "**Quick Allocation & Return:**\n- Investment in A $= 36\\%$ of $50000 = \\text{Rs. } 18,000$ at $18\\% \\rightarrow 3,240$.\n- Remaining $\\text{Rs. } 32,000$ equally into B, C, D, E $= \\text{Rs. } 8,000$each.\n- Return from B, C, D, E $= 8000 \\times (14\\% + 28\\% + 9\\% + 19\\%) = 8000 \\times 70\\% = 5,600$.\n$$\\text{Total Profit} = 3240 + 5600 = \\text{Rs. } 8840$$\n**Final Answer:** Rs. 8840",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q23",
    headingId: "arithmetic",
    topic: "Compound Interest",
    question: "Ria invests ₹$P$ in Scheme A, which offers simple interest at 15% per annum for 4 years and ₹$(P + 1,680)$ in Scheme B, which offers compound interest at 25% per annum for 2 years, compounded annually. If the ratio of the amounts received from Scheme A and Scheme B is 4 : 5, what is the value of $P$?",
    options: ["₹6,000", "₹5,600", "₹6,400", "₹7,200"],
    answer: 0,
    explanation:
      "**Quick Amount Ratio Trick:**\n- Scheme A amount $= P(1 + 0.60) = 1.6P = \\frac{8}{5}P$.\n- Scheme B amount $= (P + 1680)(1.25)^2 = \\frac{25}{16}(P + 1680)$.\n$$\\frac{\\frac{8}{5}P}{\\frac{25}{16}(P + 1680)} = \\frac{4}{5} \\implies \\frac{128P}{125(P + 1680)} = \\frac{4}{5}$$\n$$32P = 25(P + 1680) \\implies 7P = 25 \\times 1680 \\implies P = 25 \\times 240 = ₹6,000$$\n**Final Answer:** ₹6,000",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q24",
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    question: "The monthly incomes of A, B and C are in the ratio 4 : 9 : 11, while their expenditures are in the ratio 5 : 7 : 8. A earns ₹32,000 and saves ₹12,000. What is the combined monthly saving of B and C?",
    options: ["₹1,00,000", "₹96,000", "₹98,000", "₹1,02,000"],
    answer: 0,
    explanation:
      "**Quick Ratio Scaling:**\n- Income unit $= \\frac{32000}{4} = ₹8,000 \\implies B+C$ income $= (9+11) \\times 8000 = ₹1,60,000$.\n- A's expenditure $= 32000 - 12000 = ₹20,000 \\implies$ Expense unit $= \\frac{20000}{5} = ₹4,000$.\n- $B+C$ expenditure $= (7+8) \\times 4000 = ₹60,000$.\n$$\\text{Combined Savings} = 1,60,000 - 60,000 = ₹1,00,000$$\n**Final Answer:** ₹1,00,000",
  },
  {
    ...META_27OS2,
    questionId: "27OS2.Q25",
    headingId: "arithmetic",
    topic: "Simple Interest",
    question: "Person A borrows ₹18,000 at $13\\frac{1}{3}$ % per annum simple interest and person B borrows ₹24,000 at $8\\frac{1}{3}$ % per annum simple interest on the same date. At the instant when their payable amounts become equal, what is the total simple interest payable by A and B together?",
    options: ["₹60,000", "₹62,000", "₹64,000", "₹66,000"],
    answer: 3,
    explanation:
      "**Quick Annual-Interest Trick:**\n- Annual interest of $A $= 18000 \\times \\frac{40}{300} = ₹2,400 /yr.\n- Annual interest of$B $= 24000 \\times \\frac{25}{300} = ₹2,000 /yr.\nPrincipal $gap = 24000 - 18000 = ₹6,000$; catch-up $= 2400 - $2000 = ₹400 /yr.\n$$t = \\frac{6000}{400} = 15\\text{ years}$$\nTotal SI $= 15 \\times (2400 + 2000) = 15 \\times 4400 = ₹66,000$.\n**Final Answer:** ₹66,000",
  },

  // ======================== 27 Oct 2026 Shift 3 (27OS3) ========================
  {
    ...META_27OS3,
    questionId: "27OS3.Q1",
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    question: "Which value of m gives a Pythagorean triplet where the difference between the hypotenuse and the middle number is 2?",
    options: ["3", "4", "5", "6"],
    answer: 0,
    explanation:
      "**Quick Triplet Check:**\nUsing the parametric triplet $(2m,\\; m^2 - 1,\\; m^2 + 1)$, for $m $= 3 :\n$$(6,\\; 8,\\; 10) \\implies 10 - 8 = 2$$\n*(Smallest integer value $m = 3$ yields the fundamental triplet $6, 8, 10$.)*\n**Final Answer:** 3",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q2",
    headingId: "arithmetic",
    topic: "Compound Interest",
    question: "A flat valued at ₹5,00,000 appreciates annually at a rate of 8% compound interest. In how many full years will its value become at least ₹6,80,250?",
    options: ["3 years", "4 years", "5 years", "6 years"],
    answer: 1,
    explanation:
      "**Quick Ratio Check:**\n$$\\frac{680250}{500000} = 1.3605$$\nCheck $(1.08)^3 = 1.2597 < 1.3605$, while $(1.08)^4 = 1.36048896 \\approx 1.3605$.\nThus it reaches $\\ge ₹6,80,250$ in **4 years**.\n**Final Answer:** 4 years",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q3",
    headingId: "arithmetic",
    topic: "Compound Interest",
    question: "A vendor invests the same cost price in two items, each costing ₹40,000. He sells one item at a 25% profit and the other at a 25% loss. The average selling price of the two items becomes the principal invested in a 2-year compound interest scheme at 10% per annum. Using algebraic identities, what is the compound interest earned on this investment?",
    options: ["₹8,500", "₹8,000", "₹8,025", "₹8,400"],
    answer: 3,
    explanation:
      "**Quick Cancellation Trick:**\nAverage SP $= \\frac{40000(1.25) + 40000(0.75)}{2} = ₹40,000$.\n2-year CI at $10\\% = 10 + 10 + \\frac{100}{100} = 21\\%$.\n$$\\text{CI} = 21\\% \\text{ of } 40000 = ₹8,400$$\n**Final Answer:** ₹8,400",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q4",
    headingId: "geometry",
    topic: "Triangle",
    question: "Consider a triangle ABC with vertices $A(0, 0)$, $B(8, 0)$, and $C(4, 6)$. Which of the following statements about its centers is false?",
    options: [
      "The centroid is located at $(4, 2)$.",
      "The orthocenter lies inside the triangle.",
      "The circumcenter is equidistant from A, B, and C.",
      "The incenter is equidistant from the midpoints of the sides AB, BC, and CA.",
    ],
    answer: 3,
    explanation:
      "**Quick Geometric Fact:**\nThe **incenter** is equidistant from the **sides** (perpendicular distances = inradius $r$), NOT from the midpoints of the sides.\nAlso note $AC = BC = \\sqrt{52}$, $AB = 8$ (acute triangle since $52 + 52 > 64$), and centroid $= \\left(\\frac{0+8+4}{3}, \\frac{0+0+6}{3}\\right) = (4, 2)$.\n**Final Answer:** The incenter is equidistant from the midpoints of the sides AB, BC, and CA.",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q5",
    headingId: "algebra",
    topic: "Algebraic Identities",
    question: "If $x^3 + y^3 + z^3 = 3xyz + 6$, and let $L = x - y - z$, $M = y - z - x$, $N = z - x - y$, then find the value of $L^3 + M^3 + N^3 - 3LMN$.",
    options: ["$-24$", "$-18$", "24", "18"],
    answer: 0,
    explanation:
      "**Quick Zero-Substitution Trick:**\nPut $x = 0,\\; y = 0$ so $z^3 = 6$.\nThen $L $= -z,\\; M = -z,\\; N = z :\n$$L^3 + M^3 + N^3 - 3LMN = -z^3 - z^3 + z^3 - 3(-z)(-z)(z) = -4z^3 = -4(6) = -24$$\n**Final Answer:** -24",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q6",
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    question: "Due to headwind, a drone took 2 hours to fly from City A to City B and 3 hours to return. If 72 km/h was the average speed for the entire journey, what was the distance (one way) between the two cities?",
    options: ["160 km", "170 km", "180 km", "200 km"],
    answer: 2,
    explanation:
      "**Quick Total-Distance Step:**\nTotal time $= 2 + 3 = 5\\text{ hours}$.\nTotal distance $= 72 \\times 5 = 360\\text{ km}$.\n$$\\text{One-way distance} = \\frac{360}{2} = 180\\text{ km}$$\n**Final Answer:** 180 km",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q7",
    headingId: "arithmetic",
    topic: "Time & Work",
    question: "A can finish 30% of a task in 9 days, B can complete $\\frac{2}{5}$ of the same task in 10 days, C can do $\\frac{1}{6}$ of it in 5 days, and D can complete 50% of the task in 12 days. Who among them is the fastest to complete the entire work individually?",
    options: ["A", "B", "C", "D"],
    answer: 3,
    explanation:
      "**Quick Full-Time Comparison:**\n- $A : \\frac{9}{0.3} = 30$ days\n- $B : 10 \\times \\frac{5}{2} = 25$ days\n- $C : 5 \\times 6 = 30$ days\n- $D : 12 \\times 2 = 24$ days (Fastest!)\n**Final Answer:** D",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q8",
    headingId: "arithmetic",
    topic: "Time & Work",
    question: "A textile factory has two machines, M1 and M2, that process fabric rolls. M1 can complete a batch in 18 days, and M2 in 12 days. Both machines are scheduled to work alternate days, starting with M1 on Day 1. Due to quality checks, only 80% of M1's work and 90% of M2's work is accepted.\nAssuming the cycle continues until the entire batch (LCM of their working days) is accepted, in how many total days will the work be completed?",
    options: ["17 days", "18 days", "19 days", "20 days"],
    answer: 0,
    explanation:
      "**Quick LCM & Acceptance Rate:**\nBatch $= \\operatorname{LCM}(18, 12) = 36$ units.\n- Accepted output/day: $M_1 = 0.8 \\times 2 = 1.6$ units; $M_2 = 0.9 \\times 3 = 2.7$ units.\n- $2$-day cycle $= 1.6 + 2.7 = 4.3$ units.\n- In $8$ cycles ($16$ days): $8 \\times 4.3 = 34.4$ units.\n- Remaining $= 36 - 34.4 = 1.6$ units, completed by $M_1$ in exactly $1$ day on Day $17$.\n**Final Answer:** 17 days",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q9",
    headingId: "geometry",
    topic: "Tangents",
    question: "A tangent is drawn to a circle at point T. From a point A on the circle, a chord AB is drawn parallel to the tangent. If the length of the chord $AB = 16$ cm and the radius of the circle is 10 cm, find the distance from point T to the chord AB.",
    options: ["21 cm", "3 cm", "7 cm", "4 cm"],
    answer: 3,
    explanation:
      "**Quick Triplet:**\nRadius $OT \\perp$ tangent $\\implies OT \\perp AB$.\nHalf-chord $= 8\\text{ cm}$, $r = 10\\text{ cm} \\implies$ distance from centre to $AB = \\sqrt{10^2 - 8^2} = 6\\text{ cm}$.\n$$\\text{Shortest distance from } T \\text{ to } AB = 10 - 6 = 4\\text{ cm}$$\n**Final Answer:** 4 cm",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q10",
    headingId: "mensuration",
    topic: "Cylinder",
    question: "For a cylinder with a radius to height ratio of 5:6, if its curved surface area is $660\\pi$, find the radius.",
    options: ["$5\\sqrt{10}$ cm", "$5\\sqrt{11}$ cm", "$6\\sqrt{11}$ cm", "$6\\sqrt{10}$ cm"],
    answer: 1,
    explanation:
      "**Quick Ratio Formula:**\nLet $r = 5k$, $h = 6k$.\n$$2\\pi(5k)(6k) = 660\\pi \\implies 60k^2 = 660 \\implies k^2 = 11 \\implies k = \\sqrt{11}$$\n$$r = 5\\sqrt{11}\\text{ cm}$$\n**Final Answer:** 5√11cm",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q11",
    headingId: "mensuration",
    topic: "Right Regular Pyramid",
    question: "An equilateral triangle, having a side measurement of 6 cm, forms the base of a regular right pyramid. Calculate the apothem's length for this base triangle.",
    options: ["$\\sqrt{3}$ cm", "$2\\sqrt{3}$ cm", "$3\\sqrt{3}$ cm", "$6\\sqrt{3}$ cm"],
    answer: 0,
    explanation:
      "**Quick Inradius Formula:**\nThe apothem of an equilateral triangle equals its inradius:\n$$r = \\frac{a}{2\\sqrt{3}} = \\frac{6}{2\\sqrt{3}} = \\sqrt{3}\\text{ cm}$$\n**Final Answer:** √3 cm",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q12",
    headingId: "mensuration",
    topic: "Right Prism",
    question: "The base of a right prism is a trapezoid with parallel sides 12 cm, 20 cm and height 9 cm. If the volume is 3888 cm³, the prism's height?",
    options: ["29 cm", "35 cm", "25 cm", "27 cm"],
    answer: 3,
    explanation:
      "**Quick Volume Formula:**\n$$\\text{Base Area} = \\frac{12 + 20}{2} \\times 9 = 16 \\times 9 = 144\\text{ cm}^2$$\n$$\\text{Prism Height} = \\frac{3888}{144} = 27\\text{ cm}$$\n**Final Answer:** 27 cm",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q13",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "Simplify: $\\frac{\\sin \\theta + \\cos \\theta}{\\cos \\theta}$",
    options: ["$\\sec \\theta$", "$\\tan \\theta + 1$", "$\\sin \\theta + 1$", "$\\cos \\theta + 1$"],
    answer: 1,
    explanation:
      "**Quick Split:**\n$$\\frac{\\sin\\theta}{\\cos\\theta} + \\frac{\\cos\\theta}{\\cos\\theta} = \\tan\\theta + 1$$\n**Final Answer:** tanθ+1",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q14",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "If $\\frac{\\cos \\theta}{1 - \\sin \\theta} + \\frac{\\cos \\theta}{1 + \\sin \\theta} = 4$, then what is the value of $\\theta$ (in degrees) where $0^\\circ<\\theta<90^\\circ$?",
    options: ["45°", "60°", "75°", "90°"],
    answer: 1,
    explanation:
      "**Quick Identity:**\n$$\\frac{\\cos\\theta(1+\\sin\\theta + 1-\\sin\\theta)}{1 - \\sin^2\\theta} = \\frac{2\\cos\\theta}{\\cos^2\\theta} = 2\\sec\\theta = 4$$\n$$\\sec\\theta = 2 \\implies \\cos\\theta = \\frac{1}{2} \\implies \\theta = 60^\\circ$$\n**Final Answer:** 60°",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q15",
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    question: "A container holds 12 litres of pure honey. First, 3 litres are removed and replaced with water. Then, again 3 litres of the new mixture are removed and replaced with water. What is the ratio of honey left in the container to the original quantity?",
    options: ["9 : 16", "4 : 9", "16 : 25", "25 : 36"],
    answer: 0,
    explanation:
      "**Quick Replacement Formula:**\nFraction removed each time $= \\frac{3}{12} = \\frac{1}{4}$.\n$$\\frac{\\text{Honey left}}{\\text{Original}} = \\left(1 - \\frac{1}{4}\\right)^2 = \\left(\\frac{3}{4}\\right)^2 = \\frac{9}{16} \\implies 9 : 16$$\n**Final Answer:** 9 : 16",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q16",
    headingId: "trigonometry",
    topic: "Heights & Distances",
    question: "The ratio between the height of the tower and the point at some distance is $5\\sqrt{3}:5$. What will be the angle of elevation?",
    options: ["40°", "60°", "15°", "90°"],
    answer: 1,
    explanation:
      "**Quick Tangent Ratio:**\n$$\\tan\\theta = \\frac{5\\sqrt{3}}{5} = \\sqrt{3} \\implies \\theta = 60^\\circ$$\n**Final Answer:** 60°",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q17",
    headingId: "algebra",
    topic: "Coordinate Geometry",
    question: "The graph of which equation passes through the origin?",
    options: ["$x + y = 1$", "$x - y = 0$", "$2x + 3 = 0$", "$x = 5$"],
    answer: 1,
    explanation:
      "**Quick Origin Check:**\nPlug $(0, 0)$ into each option: only $0 - 0 = 0$ is satisfied.\n**Final Answer:** x–y=0",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q18",
    headingId: "algebra",
    topic: "Algebraic Identities",
    question: "Factorise: $x^3 + 8$",
    options: [
      "($x + 2$)$(x^2 + 2x + 4)$",
      "($x + 2$)$(x^2 - 2x + 4)$",
      "($x - 2$)$(x^2 + 2x + 4)$",
      "($x - 2$)$(x^2 - 2x + 4)$",
    ],
    answer: 1,
    explanation:
      "**Quick Sum of Cubes Formula:**\n$$x^3 + 2^3 = (x + 2)(x^2 - 2x + 4)$$\n**Final Answer:** (x + 2)(x² - 2x + 4)",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q19",
    headingId: "number-system",
    topic: "Decimals",
    question: "Which of the following decimals represents the fraction $\\frac{11}{20}$?",
    options: ["0.55", "0.65", "0.75", "0.45"],
    answer: 0,
    explanation:
      "**Quick Base-100 Trick:**\n$$\\frac{11}{20} = \\frac{11 \\times 5}{20 \\times 5} = \\frac{55}{100} = 0.55$$\n**Final Answer:** 0.55",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q20",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "If $\\cot \\theta = 1$, what is $\\operatorname{cosec}^2 \\theta$?",
    options: ["1", "4", "3", "2"],
    answer: 3,
    explanation:
      "**Quick Identity:**\n$$\\operatorname{cosec}^2\\theta = 1 + \\cot^2\\theta = 1 + 1^2 = 2$$\n**Final Answer:** 2",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q21",
    headingId: "mensuration",
    topic: "Right Regular Pyramid",
    question: "The height of a square pyramid is 24 cm and slant height is 25 cm. Find the lateral surface area if base side is unknown.",
    options: ["700 cm²", "500 cm²", "520 cm²", "540 cm²"],
    answer: 0,
    explanation:
      "**Quick $(7, 24, 25)$ Triplet:**\nHalf base side $= \\sqrt{25^2 - 24^2} = 7\\text{ cm} \\implies$ Base side $a = 14\\text{ cm}$, perimeter $P = 56\\text{ cm}$.\n$$\\text{LSA} = \\frac{1}{2} \\times P \\times l = \\frac{1}{2} \\times 56 \\times 25 = 700\\text{ cm}^2$$\n**Final Answer:** 700 cm²",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q22",
    headingId: "data-interpretation",
    topic: "Histogram",
    diagram: SVG_27OS3_HIST_WEIGHTS,
    question: "This histogram represents the weights (in kg) of 45 people in a fitness club.\nIf the club wants to create two groups, light (below 55 kg) and heavy (55 kg and above), how many people fall into each group?",
    options: [
      "Light: 25, Heavy: 20",
      "Light: 20, Heavy: 25",
      "Light: 30, Heavy: 15",
      "Light: 15, Heavy: 30",
    ],
    answer: 0,
    explanation:
      "**Quick Bar Sum:**\n- Light ($40\\text{-}45$, $45\\text{-}50$, $50\\text{-}55$): $5 + 8 + 12 = 25$.\n- Heavy ($55\\text{-}60$, $60\\text{-}65$, $65\\text{-}70$): $10 + 7 + 3 = 20$.\n**Final Answer:** Light: 25, Heavy: 20",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q23",
    headingId: "data-interpretation",
    topic: "Histogram",
    diagram: SVG_27OS3_HIST_WEIGHTS,
    question: "This histogram represents the weights (in kg) of 45 people in a fitness club.\nIf the club decides to award a prize to the weight interval with people closest to the average weight of the group, which class interval is most likely to receive the prize?",
    options: ["45-50 kg", "50-55 kg", "55-60 kg", "60-65 kg"],
    answer: 1,
    explanation:
      "**Quick Grouped Mean:**\n$$\\bar{x} = \\frac{5(42.5) + 8(47.5) + 12(52.5) + 10(57.5) + 7(62.5) + 3(67.5)}{45} = \\frac{2402.5}{45} \\approx 53.39\\text{ kg}$$\nThis mean lies squarely inside the **50-55 kg** modal interval.\n**Final Answer:** 50-55 kg",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q24",
    headingId: "data-interpretation",
    topic: "Bar Graph",
    diagram: SVG_27OS3_Q24,
    question: "At Zenith National University, the academic year 2023–2024 concluded with a significant graduation ceremony across its five major departments: Engineering, Medicine, Law, Arts, and Commerce.\nIf each graduate from Commerce contributes ₹5,000 to the alumni fund, and graduates from other departments contribute ₹4,000 each, what is the total fund collected?",
    options: ["₹50,00,000", "₹50,30,000", "₹49,50,000", "₹51,00,000"],
    answer: 1,
    explanation:
      "**Quick Sum:**\nTotal graduates $= 320 + 210 + 160 + 280 + 230 = 1200$.\nIf all gave ₹4,000: $1200 \\times 4000 = ₹48,00,000$.\nExtra ₹1,000 from $230$ Commerce grads $= ₹2,30,000$.\n$$\\text{Total} = 48,00,000 + 2,30,000 = ₹50,30,000$$\n**Final Answer:** ₹50,30,000",
  },
  {
    ...META_27OS3,
    questionId: "27OS3.Q25",
    headingId: "data-interpretation",
    topic: "Pie Chart",
    diagram: SVG_27OS3_Q25,
    question: "The following pie-chart presents the percentage distribution of the production share of five different crops. Study the pie-chart carefully and answer the question based on the provided data.\nA market analyst wants to re-cluster the chart into three primary economic sectors:\n1. Sector I (Cereals): Wheat + Rice + Maize\n2. Sector II (Proteins): Pulses\n3. Sector III (Miscellaneous): Others\nProblem: What is the difference between the central angle of Sector I and the combined central angles of Sector II and Sector III?",
    options: ["90°", "180°", "120°", "45°"],
    answer: 1,
    explanation:
      "**Quick Percentage Difference:**\n- Sector I $= 32\\% + 28\\% + 15\\% = 75\\%$\n- Sector II + Sector III $= 15\\% + 10\\% = 25\\%$\n$$\\text{Angle difference} = (75\\% - 25\\%) \\times 360^\\circ = 50\\% \\times 360^\\circ = 180^\\circ$$\n**Final Answer:** 180°",
  },

  // ======================== 28 Oct 2026 Shift 1 (28OS1) ========================
  {
    ...META_28OS1,
    questionId: "28OS1.Q1",
    headingId: "data-interpretation",
    topic: "Frequency Polygon & Line Graph",
    diagram: SVG_28OS1_Q1,
    question: "Examine the frequency polygon below to answer the following question.\nWhat is the total number of students represented in this data?",
    options: ["78", "80", "75", "88"],
    answer: 0,
    explanation:
      "**Quick Sum:**\nAdd student frequencies across the six intervals:\n$$10 + 22 + 18 + 15 + 8 + 5 = 78$$\n**Final Answer:** 78",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q2",
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    question: "A man travels to his destination at 60% of his normal walking speed and arrives 1 hour 40 minutes later than usual. Find his normal time (in hours) taken to reach the destination.",
    options: ["2.5 hours", "3.5 hours", "4.5 hours", "5.5 hours"],
    answer: 0,
    explanation:
      "**Quick Ratio Trick:**\nSpeed ratio $S_{\\text{new}} : S_{\\text{normal}} = 3 : 5 \\implies$Time ratio $= 5 : 3$.\nDifference $= 2$ parts $= 1\\text{ hr } 40\\text{ min} = \\frac{5}{3}\\text{ hrs} \\implies 1\\text{ part} = \\frac{5}{6}\\text{ hr}$.\n$$\\text{Normal time} = 3 \\times \\frac{5}{6} = 2.5\\text{ hours}$$\n**Final Answer:** 2.5 hours",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q3",
    headingId: "number-system",
    topic: "Decimals",
    question: "If $0.13 \\div p = 13$, what is the value of p?",
    options: ["0.25", "0.01", "1.78", "0.05"],
    answer: 1,
    explanation:
      "**Quick Step:**\n$$p = \\frac{0.13}{13} = 0.01$$\n**Final Answer:** 0.01",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q4",
    headingId: "number-system",
    topic: "Simplification",
    question: "Evaluate: $\\frac{0.001 - 0.008}{0.01 + 0.02 + 0.04}$.",
    options: ["0.2", "$-0.1$", "$-0.3$", "0.4"],
    answer: 1,
    explanation:
      "**Quick Identity:**\nNote $0.001 = (0.1)^3$ and $0.008 = (0.2)^3$.\n$$\\frac{(0.1)^3 - (0.2)^3}{(0.1)^2 + (0.1)(0.2) + (0.2)^2} = 0.1 - 0.2 = -0.1$$\n**Final Answer:** -0.1",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q5",
    headingId: "number-system",
    topic: "HCF, LCM, Series & Proportionality",
    question: "Determine the number of integers between 1 and 500 that are divisible by 3, 4, and 5.",
    options: ["7", "8", "9", "10"],
    answer: 1,
    explanation:
      "**Quick LCM Trick:**\n$\\operatorname{LCM}(3, 4, 5) = 60$.\nCount of multiples up to $500$:\n$$\\left\\lfloor \\frac{500}{60} \\right\\rfloor = 8$$\n**Final Answer:** 8",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q6",
    headingId: "arithmetic",
    topic: "Partnership",
    question: "In a partnership, A invests ₹4,000 for the whole year. B starts at ₹6,000 and increases to ₹8,000 after 4 months. C joins after 9 months with ₹10,000. What is the ratio by which the annual profit should be divided?",
    options: ["12 : 19 : 15", "24 : 44 : 15", "12 : 22 : 15", "24 : 38 : 15"],
    answer: 1,
    explanation:
      "**Quick Investment-Time Product (in ₹1,000s):**\n- $A = 4 \\times 12 = 48 - B = (6 \\times 4) + (8 \\times 8) = 24 + 64 = 88 - C = 10 \\times (12 - 9) = 30$\nDivide by $2$:\n$$48 : 88 : 30 = 24 : 44 : 15$$\n**Final Answer:** 24 : 44 : 15",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q7",
    headingId: "arithmetic",
    topic: "Averages",
    question: "Given that the average of four consecutive even numbers is 15, determine the second largest number in the sequence.",
    options: ["12", "16", "14", "18"],
    answer: 1,
    explanation:
      "**Quick Middle-Number Trick:**\nAverage of $4$ consecutive even numbers ($15$) sits right between the $2$nd and $3$rd numbers $\\implies$ sequence is $12, 14, 16, 18$.\nSecond largest $= 16$.\n**Final Answer:** 16",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q8",
    headingId: "algebra",
    topic: "Graph of Linear Equations",
    question: "If the lines represented by $x + y = 1$, $x - y = 5$, and $3x + 4y = k$ are concurrent (passing through the same point), find the value of ($k + 5$).",
    options: ["6", "1", "0", "7"],
    answer: 0,
    explanation:
      "**Quick Intersection:**\nAdd $x+y=1$ and $x-y=5 \\implies 2x = 6 \\implies x = 3,\\; y = -2$.\nPlug into $3x + 4y = k : k = 3(3) + 4(-2) = 9 - 8 = 1$.\n$$k + 5 = 1 + 5 = 6$$\n**Final Answer:** 6",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q9",
    headingId: "mensuration",
    topic: "Cuboid",
    question: "A hollow cuboid has a length of 25 cm, a breadth of 20 cm, and a height of 15 cm, with a wall thickness of 2 cm. Find the volume of the solid material.",
    options: ["4312 cm³", "3170 cm³", "3804 cm³", "4978 cm³"],
    answer: 2,
    explanation:
      "**Quick Outer Minus Inner Volume:**\nOuter $= 25 \\times 20 \\times 15 = 7500\\text{ cm}^3$.\nInner dimensions (subtract $2 \\times 2 = 4\\text{ cm}$ each): $(21) \\times (16) \\times (11) = 3696\\text{ cm}^3$.\n$$V_{\\text{solid}} = 7500 - 3696 = 3804\\text{ cm}^3$$\n**Final Answer:** 3804 cm³",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q10",
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    question: "A wheel rotates at $50\\pi$ radians per second. How many revolutions does it make in one minute?",
    options: ["1200", "1900", "1500", "1800"],
    answer: 2,
    explanation:
      "**Quick Conversion:**\nRevolutions per second $= \\frac{50\\pi}{2\\pi} = 25$.\nIn $1$ minute ($60\\text{ s}$): $25 \\times 60 = 1500$.\n**Final Answer:** 1500",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q11",
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    question: "If $\\sec \\theta = \\frac{17}{15}$ and $\\theta$ is an acute angle, find $2(\\operatorname{cosec} \\theta - \\cot \\theta)$.",
    options: ["$\\frac{1}{4}$", "$\\frac{1}{2}$", "$\\frac{2}{3}$", "$\\frac{3}{4}$"],
    answer: 1,
    explanation:
      "**Quick Triplet $(8, 15, 17)$:**\n$H = 17,\\; B = 15 \\implies P = 8$.\n$$2(\\operatorname{cosec}\\theta - \\cot\\theta) = 2\\left(\\frac{17}{8} - \\frac{15}{8}\\right) = 2 \\times \\frac{2}{8} = \\frac{1}{2}$$\n**Final Answer:** 1/2",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q12",
    headingId: "algebra",
    topic: "Surds",
    question: "Find the value of $\\sqrt{7 - 4\\sqrt{3}} - \\frac{1}{\\sqrt{7 - 4\\sqrt{3}}}$.",
    options: ["$-2\\sqrt{3}$", "$2\\sqrt{3}$", "$-4$", "4"],
    answer: 0,
    explanation:
      "**Quick Surd Identity:**\n$7 - 4\\sqrt{3} = (2 - \\sqrt{3})^2 \\implies x = 2 - \\sqrt{3}$, and $\\frac{1}{x} = 2 + \\sqrt{3}$.\n$$x - \\frac{1}{x} = (2 - \\sqrt{3}) - (2 + \\sqrt{3}) = -2\\sqrt{3}$$\n**Final Answer:** -2√3",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q13",
    headingId: "data-interpretation",
    topic: "Pie Chart",
    diagram: SVG_28OS1_Q13,
    question: "The following pie-chart shows the percentage distribution of energy consumption from various sources. Study the pie-chart carefully and answer the question based on it.\nIf the government mandates a transition where 50% of the 'Coal' consumption is replaced by 'Solar & Wind', what will be the new percentage share of 'Solar & Wind' in the total energy mix?",
    options: ["25%", "35%", "20%", "30%"],
    answer: 3,
    explanation:
      "**Quick Share Transfer:**\n$50\\%$ of Coal $= 50\\%$ of $30\\% = 15\\%$.\n$$\\text{New Solar \\& Wind share} = 15\\% + 15\\% = 30\\%$$\n**Final Answer:** 30%",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q14",
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    question: "If $2\\sin \\theta - 1 = 0$, what is the value of the acute angle $\\theta$?",
    options: ["30°", "45°", "60°", "90°"],
    answer: 0,
    explanation:
      "**Quick Standard Angle:**\n$$\\sin\\theta = \\frac{1}{2} \\implies \\theta = 30^\\circ$$\n**Final Answer:** 30°",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q15",
    headingId: "arithmetic",
    topic: "Time & Work",
    question: "Machine A and Machine B working together can print a batch of books in 12 hours. If Machine A works at half of its normal speed and Machine B operates at three times its normal speed, both together complete the same work in 8 hours. How long would it take Machine A, working at its normal speed alone, to print the entire batch?",
    options: ["20 hrs", "18 hrs", "21 hrs", "24 hrs"],
    answer: 0,
    explanation:
      "**Quick Rate Equations:**\nLet rates be $a, b$ (take Total Work $= 24$ units):\n- $a + b = \\frac{24}{12} = 2 - \\frac{a}{2} + 3b = \\frac{24}{8} = 3 \\implies a + 6b = 6$\nSubtracting: $5b = 4 \\implies b = 0.8 \\implies a = 1.2$ units/hr.\n$$\\text{Time for A alone} = \\frac{24}{1.2} = 20\\text{ hrs}$$\n**Final Answer:** 20 hrs",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q16",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "Evaluate: $\\tan 30^\\circ$ $\\tan 60^\\circ - \\sec 30^\\circ$ $\\operatorname{cosec} 60^\\circ + \\sin^2 30^\\circ + \\sin^2 60^\\circ$",
    options: ["$\\frac{4}{3}$", "$\\frac{2}{3}$", "1", "$\\frac{5}{3}$"],
    answer: 1,
    explanation:
      "**Quick Standard Values:**\n- $\\tan 30^\\circ \\tan 60^\\circ = 1 - \\sec 30^\\circ \\operatorname{cosec} 60^\\circ = \\frac{2}{\\sqrt{3}} \\times \\frac{2}{\\sqrt{3}} = \\frac{4}{3} - \\sin^2 30^\\circ + \\sin^2 60^\\circ = \\sin^2 30^\\circ + \\cos^2 30^\\circ = 1$\n$$1 - \\frac{4}{3} + 1 = 2 - \\frac{4}{3} = \\frac{2}{3}$$\n**Final Answer:** 2/3",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q17",
    headingId: "number-system",
    topic: "Simplification",
    question: "What is the exact value of the expression $(8.35)^2 - (1.45)^2$?",
    options: ["47.61", "63.92", "67.62", "71.83"],
    answer: 2,
    explanation:
      "**Quick Difference of Squares:**\n$$(8.35 - 1.45)(8.35 + 1.45) = 6.90 \\times 9.80 = 67.62$$\n**Final Answer:** 67.62",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q18",
    headingId: "geometry",
    topic: "Triangle",
    question: "In △ABC, the interior angle bisectors of ∠B and ∠C intersect at point I. A line passing through I is parallel to BC and intersects the segments AB and AC at points P and Q respectively. If $AB = 12$ units and $AC = 15$ units, what is the perimeter of triangle APQ?",
    options: ["20 units", "22 units", "24 units", "27 units"],
    answer: 3,
    explanation:
      "**Quick Isosceles Symmetry Trick:**\nSince $PQ \\parallel BC$ and $BI, CI$ bisect $\\angle B, \\angle C : PI = PB$ and $QI = QC$.\n$$\\text{Perimeter}(\\triangle APQ) = AP + (PI + IQ) + AQ = (AP + PB) + (AQ + QC) = AB + AC = 12 + 15 = 27\\text{ units}$$\n**Final Answer:** 27 units",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q19",
    headingId: "set-theory-higher-math",
    topic: "Real Analysis & Number Systems",
    question: "If $\\sqrt{a} + \\sqrt{b} = \\sqrt{c} + \\sqrt{d}$, where a, b, c, and d are distinct prime numbers, which of the following statements must be true?",
    options: [
      "The primes a, b, c, and d must be in arithmetic progression.",
      "$a + b = c + d$ and $ab = cd$.",
      "No four distinct prime numbers can satisfy this equation.",
      "Infinitely many combinations of such distinct primes exist.",
    ],
    answer: 2,
    explanation:
      "**Quick Irrationality Proof:**\nSquaring: $a + b + 2\\sqrt{ab} = c + d + 2\\sqrt{cd}$.\nSince $a,b,c,d$ are distinct primes, $\\sqrt{ab}$ and $\\sqrt{cd}$ are distinct square-free irrationals, which are linearly independent over $\\mathbb{Q}$ (and $ab = cd$ is impossible for distinct primes).\nHence **no four distinct prime numbers can satisfy this equation.**\n**Final Answer:** No four distinct prime numbers can satisfy this equation.",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q20",
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    question: "An alloy of zinc, copper, and tin contains 70% zinc and 20% copper by weight. A second alloy containing only zinc and tin is melted and mixed with the first alloy. The resulting mixture contains 56% zinc and 14% copper by weight. Find the percentage of zinc in the second alloy.",
    options: ["21.33%", "22.33%", "23.33%", "24.33%"],
    answer: 2,
    explanation:
      "**Quick Copper-Conservation Trick:**\nCopper only comes from Alloy 1 ($20\\%$ in Alloy 1, $0\\%$ in Alloy 2) $\\rightarrow 14\\%$in mix.\nBy alligation, Alloy 1 : Alloy 2 $= 14 : (20 - 14) = 14 : 6 = 7 : 3$.\nNow alligate Zinc ($70\\%$, $x\\%$, mix $56\\%$) in weight ratio $7:3$:\n$$7(70) + 3x = 10(56) \\implies 490 + 3x = 560 \\implies x = \\frac{70}{3} = 23.33\\%$$\n**Final Answer:** 23.33%",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q21",
    headingId: "geometry",
    topic: "Tangents",
    question: "Two distinct coplanar circles touch each other internally. How many common tangents can be drawn to these two circles?",
    options: ["1", "2", "3", "4"],
    answer: 0,
    explanation:
      "**Quick Circle Tangency Rule:**\nWhen two circles touch **internally**, they share **exactly $1$** common tangent at their point of contact.\n**Final Answer:** 1",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q22",
    headingId: "data-interpretation",
    topic: "Bar Graph",
    diagram: SVG_28OS1_Q22,
    question: "A regional network operator measures the data recovery success speed of two distinct server nodes (Node A and Node B) across four testing scenarios. The findings are given in the following bar-graph:\nIn how many scenarios did Node A outperform Node B by a margin equivalent to more than 15% of Node B's performance in that specific scenario?",
    options: ["0", "1", "2", "3"],
    answer: 1,
    explanation:
      "**Quick Scenario Check ($A > 1.15 B$):**\n- Scenario 1: $40$ vs $35 \\implies 1.15(35) = 40.25$(No, + 14$.3\\%$)\n- Scenario 2: $55 < 60$ (No)\n- Scenario 3: $30 < 45$ (No)\n- Scenario 4: $65$ vs $50 \\implies 1.15(50) = 57.5 < 65$ (Yes, $+30\\%$)\nCount $= 1$.\n**Final Answer:** 1",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q23",
    headingId: "arithmetic",
    topic: "Compound Interest",
    question: "A total of ₹12,000 is divided between Scheme A and Scheme B. ₹P is invested in A at $12\\frac{1}{2}$ % simple interest per annum for 3 years and ₹(12,000 − P) in B at 20% compound interest per annum for 2 years. If Scheme B earns ₹64 more interest than Scheme A, find P.",
    options: ["₹6,000", "₹6,400", "₹6,800", "₹7,200"],
    answer: 1,
    explanation:
      "**Quick Effective Rate Trick:**\n- Scheme A SI $= 3 \\times 12.5\\% = 37.5\\% = \\frac{3}{8}$ of $P$.\n- Scheme B CI $= 20 + 20 + 4 = 44\\% = \\frac{11}{25}$ of $(12000 - P)$.\n$$0.44(12000 - P) - 0.375P = 64$$\n$$5280 - 0.815P = 64 \\implies 0.815P = 5216 \\implies P = \\frac{5216}{0.815} = ₹6,400$$\n**Final Answer:** ₹6,400",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q24",
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    question: "The total wages paid to all technicians and all assistants are in the ratio 7 : 9, while the wage per technician and per assistant is in the ratio 5 : 6. If there are 203 employees altogether, how many are technicians?",
    options: ["98", "91", "105", "112"],
    answer: 0,
    explanation:
      "**Quick Ratio Division:**\n$$\\text{Count ratio (Tech : Asst)} = \\frac{7}{5} : \\frac{9}{6} = \\frac{7}{5} : \\frac{3}{2} = 14 : 15$$\nTotal parts $= 14 + 15 = 29$.\n$$\\text{Technicians} = \\frac{14}{29} \\times 203 = 14 \\times 7 = 98$$\n**Final Answer:** 98",
  },
  {
    ...META_28OS1,
    questionId: "28OS1.Q25",
    headingId: "arithmetic",
    topic: "Simple Interest",
    question: "A person divides ₹47,200 into three parts and invests all three at $6\\frac{1}{4}$ % per annum simple interest for 4 years, 8 years and 16 years respectively. If the amounts received at the end of the respective periods are equal, what is the difference between the part invested for 4 years and the part invested for 16 years?",
    options: ["₹6,400", "₹6,800", "₹7,000", "₹7,200"],
    answer: 3,
    explanation:
      "**Quick Inverse-Amount Ratio:**\n$R = 6.25\\% = \\frac{1}{16}$. Multipliers $(1 + RT)$:\n- 4 yrs: $1 + \\frac{4}{16} = \\frac{5}{4} - 8$ yrs: $1 + \\frac{8}{16} = \\frac{3}{2} - 16$ yrs: $1 + \\frac{16}{16} = 2$\nPrincipal ratio $= \\frac{4}{5} : \\frac{2}{3} : \\frac{1}{2} = 24 : 20 : 15$ (Total $= 59$ parts).\nSince $59 \\text{ parts} = 47200 \\implies 1\\text{ part} = ₹800$.\n$$\\text{Difference } (4\\text{ yr} - 16\\text{ yr}) = (24 - 15) \\times 800 = 9 \\times 800 = ₹7,200$$\n**Final Answer:** ₹7,200",
  },

  // ======================== 28 Oct 2026 Shift 2 (28OS2) ========================
  {
    ...META_28OS2,
    questionId: "28OS2.Q1",
    headingId: "mensuration",
    topic: "Hemisphere",
    question: "What will be the total surface area of a hemispherical bowl of radius 14 cm?",
    options: ["3488 cm²", "1788 cm²", "1848 cm²", "2848 cm²"],
    answer: 2,
    explanation:
      "**Quick Formula:**\nFor a solid hemisphere, $\\text{TSA} $= 3\\pi r^2 :\n$$3 \\times \\frac{22}{7} \\times 14 \\times 14 = 3 \\times 44 \\times 14 = 1848\\text{ cm}^2$$\n**Final Answer:** 1848 cm²",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q2",
    headingId: "mensuration",
    topic: "Cuboid",
    question: "The number of vertices in a rectangular parallelepiped is:",
    options: ["6", "8", "12", "10"],
    answer: 1,
    explanation:
      "**Quick Solid Fact:**\nA rectangular parallelepiped (cuboid) has $6$ faces, $12$ edges, and **$8$ vertices**.\n**Final Answer:** 8",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q3",
    headingId: "geometry",
    topic: "Triangle",
    question: "The sides of a triangle are in the ratio 3:4:5. If the perimeter is 36 cm, what is its area?",
    options: ["54 cm²", "60 cm²", "72 cm²", "108 cm²"],
    answer: 0,
    explanation:
      "**Quick Scaling:**\nRatio sum $= 3+4+5 = 12 \\implies k = \\frac{36}{12} = 3$.\nRight triangle sides = 9$, 12, 15\\text{ cm}$.\n$$\\text{Area} = \\frac{1}{2} \\times 9 \\times 12 = 54\\text{ cm}^2$$\n**Final Answer:** 54 cm²",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q4",
    headingId: "number-system",
    topic: "Squares & Cubes",
    question: "Find the sum of cubes of first 10 odd natural numbers",
    options: ["21800", "19900", "24200", "19800"],
    answer: 1,
    explanation:
      "**Quick Standard Formula:**\nSum of cubes of first $n$ odd natural numbers $= n^2(2n^2 - 1)$.\nFor $n $= 10 :\n$$10^2(2(100) - 1) = 100 \\times 199 = 19900$$\n**Final Answer:** 19900",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q5",
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    question: "A student goes to coaching at 6 km/hr and returns at 4 km/hr. If the total journey takes 4 hours, find the distance between home and coaching center.",
    options: ["6.5 km", "9.6 km", "10.50 km", "12.45 km"],
    answer: 1,
    explanation:
      "**Quick Formula:**\n$$d = \\frac{6 \\times 4}{6 + 4} \\times 4 = \\frac{24}{10} \\times 4 = 9.6\\text{ km}$$\n**Final Answer:** 9.6 km",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q6",
    headingId: "number-system",
    topic: "Decimals",
    question: "What is the simplified value of $\\frac{3.6 \\times 0.48 \\times 2.5}{0.12 \\times 0.09 \\times 0.5}$ ?",
    options: ["500", "800", "600", "200"],
    answer: 1,
    explanation:
      "**Quick Decimal Balance:**\nNumerator decimals: $1+2+1 = 4$; Denominator decimals: $2+2+1 = 5$ (extra $10^1$ on top).\n$$\\frac{36 \\times 48 \\times 25 \\times 10}{12 \\times 9 \\times 5} = 4 \\times 4 \\times 5 \\times 10 = 800$$\n**Final Answer:** 800",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q7",
    headingId: "number-system",
    topic: "Fraction & Simplification",
    question: "For what value of x is the statement $\\frac{x}{12}\\frac{x}{48} = 1$ true?",
    options: ["34", "36", "24", "26"],
    answer: 2,
    explanation:
      "**Quick Step:**\n$$x^2 = 12 \\times 48 = 12 \\times 12 \\times 4 \\implies x = 12 \\times 2 = 24$$\n**Final Answer:** 24",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q8",
    headingId: "geometry",
    topic: "Triangle",
    question: "In △PQR, the medians intersect at centroid G. If the segment PG is 15 cm, what is the total length of the median PD?",
    options: ["22.5 cm", "19.5 cm", "27 cm", "17 cm"],
    answer: 0,
    explanation:
      "**Quick Centroid Property:**\n$$PG = \\frac{2}{3}PD \\implies PD = \\frac{3}{2} \\times 15 = 22.5\\text{ cm}$$\n**Final Answer:** 22.5 cm",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q9",
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    question: "If the number 483x7 is divisible by 3, what is the smallest possible value for x?",
    options: ["1", "0", "2", "3"],
    answer: 2,
    explanation:
      "**Quick Divisibility by 3:**\nDigit sum $= 4 + 8 + 3 + x + 7 = 22 + x$.\nSmallest digit $x \\ge 0$ making $22 + x$ a multiple of $3$ is $x = 2$ ($24$).\n**Final Answer:** 2",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q10",
    headingId: "number-system",
    topic: "HCF, LCM, Series & Proportionality",
    question: "How many numbers between 100 and 400 are divisible by 13?",
    options: ["56", "23", "45", "65"],
    answer: 1,
    explanation:
      "**Quick Count:**\n$$\\left\\lfloor \\frac{400}{13} \\right\\rfloor - \\left\\lfloor \\frac{100}{13} \\right\\rfloor = 30 - 7 = 23$$\n**Final Answer:** 23",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q11",
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    question: "A train travels a certain distance at a uniform speed. If the speed of the train is increased by 10 km/h, it takes 2 hours less than the scheduled time. If the speed of the train is further increased by another 10 km/h, it takes a further 45 minutes less than the reduced time. Find the distance (in km) covered by the train.",
    options: ["48.5 km", "52.8 km", "58.6 km", "60.5 km"],
    answer: 1,
    explanation:
      "**Quick Equation:**\nLet usual speed $= v$, usual time $= t$.\n1. $(v+10)(t-2) = vt \\implies 10t - 2v = 20 \\implies v = 5t - 10$.\n2. $(v+20)(t-2.75) = vt \\implies 20t - 2.75v = 55$.\nSubstitute $v = 5t - 10 : 20t - 2.75(5t - 10) = 55 \\implies 6.25t = 27.5 \\implies t = 4.4\\text{ hrs}$.\nThen $v = 5(4.4) - 10 = 12\\text{ km/h}$, so:\n$$\\text{Distance} = 12 \\times 4.4 = 52.8\\text{ km}$$\n**Final Answer:** 52.8 km",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q12",
    headingId: "mensuration",
    topic: "Cone",
    question: "The height of a right circular cone is 8 cm and its slant height is 10 cm. Find its curved surface area.",
    options: ["$75\\pi\\text{ cm}^2$", "$70\\pi\\text{ cm}^2$", "$60\\pi\\text{ cm}^2$", "$65\\pi\\text{ cm}^2$"],
    answer: 2,
    explanation:
      "**Quick Triplet $(6, 8, 10)$:**\nRadius $r = \\sqrt{10^2 - 8^2} = 6\\text{ cm}$.\n$$\\text{CSA} = \\pi r l = \\pi (6)(10) = 60\\pi\\text{ cm}^2$$\n**Final Answer:** 60π cm²",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q13",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "If $A + B = C$, find the value of $\\tan A$ $\\tan B$ $\\tan C + \\tan A + \\tan B$.",
    options: [
      "$\\tan C$",
      "$\\tan A + \\tan B$",
      "$\\frac{1}{\\tan C}$",
      "$\\frac{1}{\\tan A + \\tan B}$",
    ],
    answer: 0,
    explanation:
      "**Quick $\\tan(A+B)$ Identity:**\n$$\\tan C = \\frac{\\tan A + \\tan B}{1 - \\tan A \\tan B} \\implies \\tan C - \\tan A\\tan B\\tan C = \\tan A + \\tan B$$\n$$\\implies \\tan A\\tan B\\tan C + \\tan A + \\tan B = \\tan C$$\n**Final Answer:** tan C",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q14",
    headingId: "algebra",
    topic: "Algebraic Identities",
    question: "If $x + \\frac{1}{x} = 5$, then find the value of $\\frac{x^2 - 1}{x}$.",
    options: ["$\\pm \\sqrt{21}$", "$\\pm \\sqrt{31}$", "$\\pm \\sqrt{41}$", "$\\pm \\sqrt{51}$"],
    answer: 0,
    explanation:
      "**Quick Identity:**\n$\\frac{x^2 - 1}{x} = x - \\frac{1}{x}$.\n$$x - \\frac{1}{x} = \\pm\\sqrt{\\left(x + \\frac{1}{x}\\right)^2 - 4} = \\pm\\sqrt{25 - 4} = \\pm\\sqrt{21}$$\n**Final Answer:** ±√21",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q15",
    headingId: "geometry",
    topic: "Circle & Chords",
    question: "A circle has a radius of 10 cm. A chord is drawn at a distance of 6 cm from the center. What is the length of the chord?",
    options: ["8 cm", "12 cm", "14 cm", "16 cm"],
    answer: 3,
    explanation:
      "**Quick Triplet $(6, 8, 10)$:**\nHalf-chord $= \\sqrt{10^2 - 6^2} = 8\\text{ cm}$.\n$$\\text{Chord length} = 2 \\times 8 = 16\\text{ cm}$$\n**Final Answer:** 16 cm",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q16",
    headingId: "mensuration",
    topic: "Sphere",
    question: "A solid metallic hemisphere has a total surface area of 166.32 cm². If it is melted and recast into a solid sphere, what will be the approximate radius of the resulting sphere? (Use $\\pi = \\frac{22}{7}$)",
    options: ["2.1 cm", "4.2 cm", "3.3 cm", "5.6 cm"],
    answer: 2,
    explanation:
      "**Quick Recasting Relation:**\n$3\\pi r^2 = 166.32 \\implies r^2 = \\frac{166.32 \\times 7}{66} = 17.64 \\implies r = 4.2\\text{ cm}$.\nEquating volumes: $\\frac{4}{3}\\pi R^3 = \\frac{2}{3}\\pi r^3 \\implies R = \\frac{r}{\\sqrt[3]{2}} \\approx \\frac{4.2}{1.26} \\approx 3.33 \\approx 3.3\\text{ cm}$.\n**Final Answer:** 3.3 cm",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q17",
    headingId: "geometry",
    topic: "Tangents",
    question: "PA and PB are two tangents from an external point P to a circle with center O. If $\\angle APB = 70^\\circ$ what is the measure of ∠OAB?",
    options: ["15°", "25°", "35°", "55°"],
    answer: 2,
    explanation:
      "**Quick Standard Property:**\n$$\\angle OAB = \\frac{1}{2}\\angle APB = \\frac{70^\\circ}{2} = 35^\\circ$$\n*(Since $\\angle AOB = 180^\\circ - 70^\\circ = 110^\\circ$ and $\\triangle OAB$ is isosceles.)*\n**Final Answer:** 35°",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q18",
    headingId: "mensuration",
    topic: "Circle",
    question: "If the minute hand of a clock is 14 cm long. What area (in $\\text{cm}^2$) does it sweep in 20 minutes? (Use $\\pi = \\frac{22}{7}$)",
    options: ["106.8 cm²", "154.2 cm²", "205.3 cm²", "250.7 cm²"],
    answer: 2,
    explanation:
      "**Quick Sector Formula:**\nIn $20$ minutes, minute hand sweeps $\\frac{20}{60} = \\frac{1}{3}$ of a circle.\n$$\\text{Area} = \\frac{1}{3} \\times \\frac{22}{7} \\times 14 \\times 14 = \\frac{616}{3} = 205.33 \\approx 205.3\\text{ cm}^2$$\n**Final Answer:** 205.3 cm²",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q19",
    headingId: "arithmetic",
    topic: "Time & Work",
    question: "Vrinda takes half of the time taken by Raunaq to finish a particular task. Raunaq takes thrice the time taken by Vrinda and Parul working together to complete the task. If Raunaq takes 4.5 days more than that taken by the three of them working together to complete the task, how many days are required by Parul to complete the task alone?",
    options: ["7 days", "6 days", "5.5 days", "4.5 days"],
    answer: 1,
    explanation:
      "**Quick Efficiency Ratio:**\n- Let Raunaq's rate $= 1 \\implies$ Vrinda's rate $= 2$.\n- $(V + P) = 3R = 3 \\implies$Parul's rate $= 3 - 2 = 1$.\nCombined rate $(V + R + P) = 4$.\nTime of $(V+R+P)$ is $\\frac{1}{4}$ of $R$'s time, so gap $= \\frac{3}{4}$ of $R$'s time = 4$.5$ days $\\implies R = 6$ days.\nSince Parul's rate equals Raunaq's ($1$), Parul alone takes **6 days**.\n**Final Answer:** 6 days",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q20",
    headingId: "arithmetic",
    topic: "Time & Work",
    question: "Ritesh can complete a piece of work in 20 days and Genelia can complete it in 30 days. They work on alternate days starting with Ritesh on the first day. However, on every third day of the overall working schedule, it is noticed that whoever is working on that day feels fatigued and works at exactly half of their normal efficiency. How many days will it take them to complete the work?",
    options: ["25 days", "27.5 days", "28.5 days", "30 days"],
    answer: 2,
    explanation:
      "**Quick 6-Day Cycle Trick:**\nTake Total Work $= 60$ units $\\implies R = 3$, $G = 2$.\nEvery 3rd day has half efficiency ($D_3: R/2=1.5$, $D_6: G/2=1$):\n- 6-day cycle $= 3 + 2 + 1.5 + 2 + 3 + 1 = 12.5$ units.\n- $4$ cycles ($24$ days) $= 50$ units.\n- Days $25 - 28 : +3 + 2 + 1.5 + 2 = 8.5$ units $\\implies 58.5$ units.\n- Remaining $1.5$ units done by Ritesh ($3$/day) on Day $29$ in $0.5$ day $\\implies 28.5\\text{ days}$.\n**Final Answer:** 28.5 days",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q21",
    headingId: "trigonometry",
    topic: "Complementary Angles",
    question: "If $\\tan A + \\cot B = 2$ and $A + B = 90^\\circ$, find A.",
    options: ["90°", "30°", "60°", "45°"],
    answer: 3,
    explanation:
      "**Quick Complementary Step:**\nSince $B = 90^\\circ - A$, $\\cot B = \\tan A$.\n$$2\\tan A = 2 \\implies \\tan A = 1 \\implies A = 45^\\circ$$\n**Final Answer:** 45°",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q22",
    headingId: "algebra",
    topic: "Algebraic Identities",
    question: "If $p - q = 13$ and $pq = 27$, find $(p + q)^2$.",
    options: ["40", "168", "277", "312"],
    answer: 2,
    explanation:
      "**Quick Identity:**\n$$(p + q)^2 = (p - q)^2 + 4pq = 13^2 + 4(27) = 169 + 108 = 277$$\n**Final Answer:** 277",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q23",
    headingId: "number-system",
    topic: "Fraction & Simplification",
    question: "Evaluate: $\\left(3\\frac{2}{7}\\right) \\times \\left(2 \\frac{1}{3}\\right) \\div \\left(1 \\frac{5}{6}\\right)$. Express as a mixed number.",
    options: ["$4\\frac{4}{11}$", "$4\\frac{2}{3}$", "$4\\frac{2}{11}$", "$3\\frac{22}{33}$"],
    answer: 2,
    explanation:
      "**Quick Improper Fractions:**\n$$\\frac{23}{7} \\times \\frac{7}{3} \\times \\frac{6}{11} = \\frac{23 \\times 2}{11} = \\frac{46}{11} = 4\\frac{2}{11}$$\n**Final Answer:** 4 2/11",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q24",
    headingId: "trigonometry",
    topic: "Heights & Distances",
    question: "A vertical building stands on horizontal ground. From a point A, the angle of elevation of the top of the building is 30°. After walking 50 m towards the building to a point B, the angle of elevation becomes 45°. From point B, the angle of elevation of the top of a vertical antenna fixed on top of the building is 60°.\nFind the height of the antenna.",
    options: ["25 m", "50 m", "$50\\sqrt{2}$ m", "25($\\sqrt{3} + 1$) m"],
    answer: 1,
    explanation:
      "**Quick Trigonometric Steps:**\nLet building height $= h$ and distance from $B$ to base $= x$.\nAt $B$, $\\tan 45^\\circ = 1 \\implies x = h$.\nAt $A$, $\\tan 30^\\circ = \\frac{h}{h + 50} = \\frac{1}{\\sqrt{3}} \\implies h = \\frac{50}{\\sqrt{3} - 1} = 25(\\sqrt{3} + 1)$.\nTop of antenna from $B$: total height $= x\\tan 60^\\circ = h\\sqrt{3}$.\n$$\\text{Antenna height} = h(\\sqrt{3} - 1) = 50\\text{ m}$$\n**Final Answer:** 50 m",
  },
  {
    ...META_28OS2,
    questionId: "28OS2.Q25",
    headingId: "geometry",
    topic: "Tangents",
    question: "Two circles with radii 10 cm and 6 cm intersect at two distinct points. What is the total number of common tangents that can be drawn to these circles?",
    options: ["3", "2", "4", "1"],
    answer: 1,
    explanation:
      "**Quick Intersection Rule:**\nTwo circles intersecting at two distinct points have **exactly $2$** direct common tangents (and $0$ transverse tangents).\n**Final Answer:** 2",
  },

  // ======================== 28 Oct 2026 Shift 3 (28OS3) ========================
  {
    ...META_28OS3,
    questionId: "28OS3.Q1",
    headingId: "number-system",
    topic: "Fraction & Simplification",
    question: "Find the value of $2 + \\frac{1}{2 + \\frac{1}{2 - \\frac{1}{2}}}$.",
    options: ["$\\frac{5}{6}$", "$\\frac{19}{8}$", "$\\frac{17}{5}$", "$\\frac{6}{7}$"],
    answer: 1,
    explanation:
      "**Quick Bottom-Up Evaluation:**\n$2 - \\frac{1}{2} = \\frac{3}{2} \\implies 2 + \\frac{2}{3} = \\frac{8}{3} \\implies 2 + \\frac{3}{8} = \\frac{19}{8}$.\n**Final Answer:** 19/8",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q2",
    headingId: "algebra",
    topic: "Coordinate Geometry",
    question: "What is the equation of the line passing through the origin and the point of intersection of $x + 2y = 7$ and $2x - y = 4$?",
    options: ["$y = x$", "$2x = 3y$", "$3x = 2y$", "$y = 2x$"],
    answer: 1,
    explanation:
      "**Quick Intersection:**\nMultiply $2x - y = 4$ by $2 : 4x - 2y = 8$. Add to $x + 2y = 7 \\implies 5x = 15 \\implies x = 3,\\; y = 2$.\nLine through $(0, 0)$ and $(3, 2)$ is $\\frac{y}{x} = \\frac{2}{3} \\implies 2x = 3y$.\n**Final Answer:** 2x = 3y",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q3",
    headingId: "algebra",
    topic: "Graph of Linear Equations",
    question: "The graphs of the equations $3x - 2y = 8$ and $4x + 3y = 5$ intersect at the point $P(a, b)$. What is the value of (2a - b)?",
    options: ["3", "5", "4", "6"],
    answer: 1,
    explanation:
      "**Quick Elimination:**\nMultiply by $3$ and $2 : (9x - 6y) + (8x + 6y) = 24 + 10 \\implies 17x = 34 \\implies a = 2,\\; b = -1$.\n$$2a - b = 2(2) - (-1) = 5$$\n**Final Answer:** 5",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q4",
    headingId: "trigonometry",
    topic: "Heights & Distances",
    question: "From a point exactly midway between two towers X and Y, the angles of elevation of their tops are 60° and 45° respectively. Find the ratio of the height of X to that of Y.",
    options: ["$\\sqrt{3} : 1$", "$\\sqrt{3} : 2$", "$2 : \\sqrt{3}$", "$1 : \\sqrt{3}$"],
    answer: 0,
    explanation:
      "**Quick Ratio:**\n$$h_X : h_Y = \\tan 60^\\circ : \\tan 45^\\circ = \\sqrt{3} : 1$$\n**Final Answer:** √3 : 1",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q5",
    headingId: "mensuration",
    topic: "Cuboid",
    question: "The dimensions of a cuboidal vessel are in the ratio 1:3:4. If the total capacity of the vessel is 96 liters, what is the length(in cm) of the shortest side?",
    options: ["15 cm", "18 cm", "20 cm", "23 cm"],
    answer: 2,
    explanation:
      "**Quick Volume Conversion:**\n$96\\text{ liters} = 96,000\\text{ cm}^3$.\n$$1k \\cdot 3k \\cdot 4k = 12k^3 = 96000 \\implies k^3 = 8000 \\implies k = 20\\text{ cm}$$\nShortest side $= 1k = 20\\text{ cm}$.\n**Final Answer:** 20 cm",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q6",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "Simplify: $\\sqrt{\\frac{1 + \\sin A}{1 - \\sin A}}$.",
    options: [
      "$\\sin A + \\cos A$",
      "$\\sin A + \\cot A$",
      "$\\cos A + \\tan A$",
      "$\\sec A + \\tan A$",
    ],
    answer: 3,
    explanation:
      "**Quick Rationalization:**\n$$\\sqrt{\\frac{(1+\\sin A)^2}{1 - \\sin^2 A}} = \\frac{1 + \\sin A}{\\cos A} = \\sec A + \\tan A$$\n**Final Answer:** sec A + tan A",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q7",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "If $0^\\circ < \\theta < 90^\\circ$, find the value of $\\sqrt{\\frac{1 - \\cos \\theta}{1 + \\cos \\theta}} + \\cot \\theta$.",
    options: ["$\\operatorname{cosec} \\theta$", "$\\cos \\theta$", "$\\sec \\theta$", "$\\tan \\theta$"],
    answer: 0,
    explanation:
      "**Quick Rationalization:**\n$$\\sqrt{\\frac{(1 - \\cos\\theta)^2}{\\sin^2\\theta}} + \\cot\\theta = \\frac{1 - \\cos\\theta}{\\sin\\theta} + \\frac{\\cos\\theta}{\\sin\\theta} = \\frac{1}{\\sin\\theta} = \\operatorname{cosec}\\theta$$\n**Final Answer:** cosecθ",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q8",
    headingId: "mensuration",
    topic: "Right Prism",
    question: "The height of a right triangular prism is 18 cm and the ratio of the sides of its base is 3 : 4 : 5. If the total area of the three lateral surfaces is 432 cm², then what is the volume of the prism in cubic centimeters?",
    options: ["512 cm³", "432 cm³", "384 cm³", "468 cm³"],
    answer: 1,
    explanation:
      "**Quick Prism Trick:**\n$\\text{LSA} = \\text{Base Perimeter} \\times h \\implies 12k \\times 18 = 432 \\implies k = 2$.\nBase is a right triangle $(6, 8, 10)$, so Base Area $= \\frac{1}{2}(6)(8) = 24\\text{ cm}^2$.\n$$\\text{Volume} = 24 \\times 18 = 432\\text{ cm}^3$$\n**Final Answer:** 432 cm³",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q9",
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    question: "If $\\cot \\theta = \\frac{x}{y}$, then find the value of $\\frac{x \\cos \\theta - y \\sin \\theta}{x \\cos \\theta + y \\sin \\theta} - \\frac{x^2 - y^2}{x^2 + y^2} + 2$.",
    options: ["$\\frac{x}{y}$", "0", "$\\frac{y}{x}$", "2"],
    answer: 3,
    explanation:
      "**Quick Ratio Substitution:**\n$\\frac{\\cos\\theta}{\\sin\\theta} = \\frac{x}{y} \\implies$ substitute $\\cos\\theta = x$, $\\sin\\theta $= y :\n$$\\frac{x^2 - y^2}{x^2 + y^2} - \\frac{x^2 - y^2}{x^2 + y^2} + 2 = 2$$\n**Final Answer:** 2",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q10",
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    question: "Liquid A is available in 750 ml containers and contains 9% of a chemical substance. Liquid B is available in 500 ml containers and contains 14% of the same chemical substance. If 2 containers of Liquid A and 3 containers of Liquid B are mixed, what is the percentage of the chemical substance in the resulting mixture?",
    options: ["12.5%", "10.5%", "13.5%", "11.5%"],
    answer: 3,
    explanation:
      "**Quick Equal-Volume Trick:**\n$2$containers of A $= 2 \\times 750 = 1500\\text{ ml}$ ($9\\%$).\n$3$containers of B $= 3 \\times 500 = 1500\\text{ ml}$ ($14\\%$).\nEqual volumes $\\implies$ simple mean $= \\frac{9\\% + 14\\%}{2} = 11.5\\%$.\n**Final Answer:** 11.5%",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q11",
    headingId: "arithmetic",
    topic: "Discount",
    question: "A man buys a shirt at a discount of 15%. If he had received a discount of 25%, he would have paid ₹200 less. What is the marked price of the shirt?",
    options: ["₹1500", "₹1700", "₹2000", "₹2800"],
    answer: 2,
    explanation:
      "**Quick Unitary Method:**\nDiscount difference $= 25\\% - 15\\% = 10\\%$ of MP $= ₹200$.\n$$\\text{MP} = 200 \\times 10 = ₹2000$$\n**Final Answer:** ₹2000",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q12",
    headingId: "mensuration",
    topic: "Cylinder",
    question: "A cylindrical tank is 18 m high. If four times the area of its two circular ends equals six times its curved surface area, find the radius of the tank (in m).",
    options: ["18 m", "21 m", "24 m", "27 m"],
    answer: 3,
    explanation:
      "**Quick Equation:**\n$$4(2\\pi r^2) = 6(2\\pi rh) \\implies 4r = 6h = 6(18) = 108 \\implies r = 27\\text{ m}$$\n**Final Answer:** 27 m",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q13",
    headingId: "number-system",
    topic: "Squares & Cubes",
    question: "The square of a two-digit number has 6 at its unit place. How many possible values exist for the unit digit of the square root of that square?",
    options: ["1", "2", "3", "4"],
    answer: 1,
    explanation:
      "**Quick Unit-Digit Check:**\nOnly digits $4$ ($4^2=16$) and $6$ ($6^2=36$) have $6$ at the unit place of their squares $\\implies$ **$2$ possible values**.\n**Final Answer:** 2",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q14",
    headingId: "arithmetic",
    topic: "Compound Interest",
    question: "A sum of ₹50,000 is invested for 3 years. For the first year, the interest is 10% per annum compounded annually; for the second year, it is 20% per annum compounded half-yearly; and for the final year, it is 20% per annum compounded quarterly. Find the approximate total amount after 3 years (Round your answer to the nearest rupee). (Take $1.05^4$ ≈ 1.2155)",
    options: ["₹99,280", "₹80,311", "₹80,892", "₹1,11,372"],
    answer: 2,
    explanation:
      "**Quick Multiplier Chain:**\n- Year 1 ($10\\%$ annual): $\\times 1.1$\n- Year 2 ($10\\%$ half-yearly $\\times 2$): $\\times 1.21$\n- Year 3 ($5\\%$ quarterly $\\times 4$): $\\times 1.2155$\n$$50000 \\times 1.1 \\times 1.21 \\times 1.2155 = 66550 \\times 1.2155 = 80891.525 \\approx ₹80,892$$\n**Final Answer:** ₹80,892",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q15",
    headingId: "arithmetic",
    topic: "Simple Interest",
    question: "A person invested ₹1,20,000. Two years later, he invested another ₹80,000 at the same simple interest rate. Eight years after the first investment, the combined interest from both investments was ₹1,08,000. Find the rate of interest.",
    options: ["8.5%", "5.5%", "6.5%", "7.5%"],
    answer: 3,
    explanation:
      "**Quick SI Balance:**\nFirst lot runs for $8$ yrs; second lot runs for $8 - 2 = 6$ yrs.\n$$\\frac{120000 \\times R \\times 8}{100} + \\frac{80000 \\times R \\times 6}{100} = 108000$$\n$$9600R + 4800R = 14400R = 108000 \\implies R = \\frac{1080}{144} = 7.5\\%$$\n**Final Answer:** 7.5%",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q16",
    headingId: "arithmetic",
    topic: "Time & Work",
    question: "Restorer M can clean an ancient fresco in 16 days, while restorer N can do it in 24 days. To avoid crowding the scaffolding, they decide to alternate working days, starting with restorer M on Day 1. How much time do they need to clean exactly 75% of the fresco?",
    options: ["$14\\frac{1}{3}$ days", "$14\\frac{1}{2}$ days", "$15\\frac{1}{3}$ days", "$15\\frac{3}{4}$ days"],
    answer: 0,
    explanation:
      "**Quick Alternate-Day Trick:**\nTotal Work $= 48$ units $\\implies M = 3$, $N = 2$.\nTarget ($75\\%$) $= 36$ units.\n- $2$-day cycle $= 5$ units.\n- $7$ cycles ($14$ days) $= 35$ units.\n- Remaining $1$ unit done by $M$ on Day $15$ in $\\frac{1}{3}$ day $\\implies 14\\frac{1}{3}\\text{ days}$.\n**Final Answer:** 14 1/3 days",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q17",
    headingId: "trigonometry",
    topic: "Complementary Angles",
    question: "Solve for acute $\\theta$: $\\sin (\\theta + 30^\\circ) = \\cos (\\theta - 18^\\circ)$",
    options: ["36°", "42°", "39°", "45°"],
    answer: 2,
    explanation:
      "**Quick Sum = 90° Rule:**\n$$(\\theta + 30^\\circ) + (\\theta - 18^\\circ) = 90^\\circ \\implies 2\\theta + 12^\\circ = 90^\\circ \\implies \\theta = 39^\\circ$$\n**Final Answer:** 39°",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q18",
    headingId: "mensuration",
    topic: "Square",
    question: "A square courtyard is to be paved with tiles. The courtyard is inscribed inside a circular boundary of radius 26 m, so that all four corners of the square touch the circle. The contractor wants to know the exact area of the square to order tiles.",
    options: ["1352 m²", "1333 m²", "1300 m²", "1250 m²"],
    answer: 0,
    explanation:
      "**Quick Inscribed-Square Formula:**\nDiagonal $d = 2r = 52\\text{ m}$.\n$$\\text{Area} = \\frac{d^2}{2} = \\frac{52^2}{2} = \\frac{2704}{2} = 1352\\text{ m}^2$$\n**Final Answer:** 1352 m²",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q19",
    headingId: "data-interpretation",
    topic: "Histogram",
    diagram: SVG_28OS3_Q19,
    question: "Study the graph and answer.\nOne battery is chosen at random from the group of all prototype batteries that lasted less than 350 hours. What is the probability that this chosen battery failed within the first 250 hours?",
    options: ["$\\frac{1}{10}$", "$\\frac{2}{15}$", "$\\frac{1}{5}$", "$\\frac{2}{5}$"],
    answer: 1,
    explanation:
      "**Quick Conditional Count:**\n- Units lasting $< 350$ hrs: $10 + 25 + 40 = 75$.\n- Units failing within first $250$ hrs ($200\\text{-}250$): $10$.\n$$P = \\frac{10}{75} = \\frac{2}{15}$$\n**Final Answer:** 2/15",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q20",
    headingId: "trigonometry",
    topic: "Heights & Distances",
    question: "A drone is flying at a constant height. At a certain instant, it is attached to a point O on the ground by a taut cable of length 50 m, and the angle of elevation of the drone from point O is 30°. The drone then moves horizontally towards point O until the angle of elevation becomes 60°. Find the total horizontal distance traveled by the drone.",
    options: ["$100\\sqrt{3}$ m", "$\\frac{50\\sqrt{3}}{3}$ m", "$25\\sqrt{3}$ m", "$50(\\sqrt{3} - 1)$ m"],
    answer: 1,
    explanation:
      "**Quick Step:**\nConstant height $h = 50\\sin 30^\\circ = 25\\text{ m}$.\n$$d = h(\\cot 30^\\circ - \\cot 60^\\circ) = 25\\left(\\sqrt{3} - \\frac{1}{\\sqrt{3}}\\right) = 25 \\cdot \\frac{2}{\\sqrt{3}} = \\frac{50\\sqrt{3}}{3}\\text{ m}$$\n**Final Answer:** 50√3/3 m",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q21",
    headingId: "algebra",
    topic: "Surds",
    question: "Expand the following expression completely: $(\\sqrt{5} + \\sqrt{2})^3$",
    options: [
      "$11\\sqrt{5} + 13\\sqrt{2}$",
      "$7\\sqrt{5} + 17\\sqrt{2}$",
      "$11\\sqrt{5} + 17\\sqrt{2}$",
      "$11\\sqrt{5} + 15\\sqrt{2}$",
    ],
    answer: 2,
    explanation:
      "**Quick Binomial Expansion:**\n$$(a+b)^3 = a(a^2+3b^2) + b(3a^2+b^2)$$\nWith $a=\\sqrt{5}, b=\\sqrt{2}$:\n$$\\sqrt{5}(5 + 6) + \\sqrt{2}(15 + 2) = 11\\sqrt{5} + 17\\sqrt{2}$$\n**Final Answer:** 11√5 + 17√2",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q22",
    headingId: "data-interpretation",
    topic: "Bar Graph",
    diagram: SVG_28OS3_Q22,
    question: "A startup company hires freelancers for different assignments on a quarterly basis (Q1 to Q4). The number of freelancers hired and the flat payment made per freelancer in each quarter are shown in the bar graphs below.\nWhat is the approximate weighted average payment made per freelancer hired across the entire year?",
    options: ["Rs. 4156.92", "Rs. 4210.75", "Rs. 4225.50", "Rs. 4264.29"],
    answer: 3,
    explanation:
      "**Quick Weighted Average:**\n- Total freelancers $= 12 + 18 + 25 + 15 = 70$.\n- Total payout $= 12(4000) + 18(3500) + 25(4500) + 15(5000) = 48000 + 63000 + 112500 + 75000 = 2,98,500$.\n$$\\text{Weighted Avg} = \\frac{298500}{70} \\approx \\text{Rs. } 4264.29$$\n**Final Answer:** Rs. 4264.29",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q23",
    headingId: "algebra",
    topic: "Algebraic Identities",
    question: "If $a + b + c = 0$ and $a^2 + b^2 + c^2 = 42$, what is the value of $(a + b)^4 + (b + c)^4 + (c + a)^4$?",
    options: ["840", "861", "882", "903"],
    answer: 2,
    explanation:
      "**Quick Symmetric Identity:**\nSince $a+b = -c$, $b+c = -a$, $c+a = -b$, expression $= a^4 + b^4 + c^4$.\nWhen $a+b+c = 0$, $a^4 + b^4 + c^4 $= \\frac{1}{2}(a^2 + b^2 + c^2)^2 :\n$$= \\frac{1}{2}(42)^2 = \\frac{1764}{2} = 882$$\n**Final Answer:** 882",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q24",
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    question: "Warehouses A and B initially contain items in the ratio 5 : 7, with defect rates of 4% and 10%, respectively. One-fifth of B's entire stock is transferred to A and the transferred stock retains B's defect composition. What is the ratio of non-defective items in A to those remaining in B?",
    options: ["84 : 101", "101 : 86", "202 : 169", "101 : 84"],
    answer: 3,
    explanation:
      "**Quick Scaling Trick:**\nTake $A = 500$, $B = 700$.\n- Initial non-defective: $A = 96\\%$ of $500 = 480$; $B = 90\\%$ of $700 = 630$.\n- Transferred $\\frac{1}{5}$ of $B = 140$ items ($90\\%$ non-defective $= 126$).\n- Final non-defective: $A = 480 + 126 = 606$; $B = 630 - 126 = 504$.\n$$606 : 504 = 101 : 84$$\n**Final Answer:** 101 : 84",
  },
  {
    ...META_28OS3,
    questionId: "28OS3.Q25",
    headingId: "mensuration",
    topic: "Square",
    question: "A designer is creating a square glass panel whose side length is $(3 + \\sqrt{7})$ metres. Before ordering the glass, the designer needs to calculate the exact area of the panel. What is the area in simplified surd form?",
    options: [
      "16 + $6\\sqrt{7}$ m²",
      "16 + $3\\sqrt{7}$ m²",
      "9 + $7\\sqrt{7}$ m²",
      "22 + $6\\sqrt{7}$ m²",
    ],
    answer: 0,
    explanation:
      "**Quick Square Identity:**\n$$\\text{Area} = (3 + \\sqrt{7})^2 = 9 + 7 + 6\\sqrt{7} = 16 + 6\\sqrt{7}\\text{ m}^2$$\n**Final Answer:** 16 + 6√7 m²",
  },
];

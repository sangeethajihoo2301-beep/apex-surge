import type { Raw2026QuestionInput } from "../../types/question";
import {
  buildFrequencyPolygonSvg,
  buildGroupedBarSvg,
  buildHistogramSvg,
  buildPieChartSvg,
} from "./maths2026_di_charts";

/**
 * SSC CGL 2026 Tier 1 — Quantitative Aptitude (Maths)
 * Batch 3C:
 *   - 22 Oct 2026 • 05:00 PM (Shift-3) [22OS3]: Q1–Q25 (25 Qs)
 *   - 23 Oct 2026 • 10:00 AM (Shift-1) [23OS1]: Q1–Q25 (25 Qs)
 *   - 23 Oct 2026 • 01:30 PM (Shift-2) [23OS2]: Q1–Q25 (25 Qs)
 *   - 23 Oct 2026 • 05:00 PM (Shift-3) [23OS3]: Q1–Q25 (25 Qs)
 * Total: 100 verified questions.
 */

const META_22OS3 = {
  shiftCode: "22OS3",
  shiftLabel: "22 Oct Shift 3",
  examDateLabel: "22 Oct 2026 • 05:00 PM (Shift-3)",
};
const META_23OS1 = {
  shiftCode: "23OS1",
  shiftLabel: "23 Oct Shift 1",
  examDateLabel: "23 Oct 2026 • 10:00 AM (Shift-1)",
};
const META_23OS2 = {
  shiftCode: "23OS2",
  shiftLabel: "23 Oct Shift 2",
  examDateLabel: "23 Oct 2026 • 01:30 PM (Shift-2)",
};
const META_23OS3 = {
  shiftCode: "23OS3",
  shiftLabel: "23 Oct Shift 3",
  examDateLabel: "23 Oct 2026 • 05:00 PM (Shift-3)",
};

const SVG_23OS1_Q1 = buildFrequencyPolygonSvg({
  title: "Number of Participants (Updated Frequency Polygon)",
  xLabel: "Age Group",
  yLabel: "Number of Participants",
  points: [
    { label: "20-30", value: 15 },
    { label: "30-40", value: 25 },
    { label: "40-50", value: 20 },
    { label: "50-60", value: 10 },
    { label: "60-70", value: 5 },
    { label: "70-80", value: 0 },
  ],
  yMax: 25,
  yStep: 5,
  hideValues: true,
});

const SVG_23OS1_Q13 = buildHistogramSvg({
  title: "Number of Employees",
  xLabel: "Class Interval(time in minutes)",
  yLabel: "Frequency (Number of employees)",
  bars: [
    { label: "8-9", value: 20 },
    { label: "9-13", value: 28 },
    { label: "13-18", value: 15 },
    { label: "18-24", value: 20 },
    { label: "24-31", value: 8 },
    { label: "31-40", value: 15 },
    { label: "40-50", value: 14 },
  ],
  yMax: 30,
  yStep: 5,
  barColor: "#475569",
});

const SVG_23OS1_Q15 = buildPieChartSvg({
  title: "Share (%)",
  slices: [
    { label: "Tropical Evergreen", value: 30 },
    { label: "Deciduous", value: 35 },
    { label: "Mangrove", value: 10 },
    { label: "Alpine", value: 15 },
    { label: "Scrub", value: 10 },
  ],
});

const SVG_23OS1_Q23 = buildGroupedBarSvg({
  title: "EV Production vs ICE Production",
  xLabel: "Year",
  yLabel: "Production (in thousands)",
  series: [
    { name: "EV Production", color: "#0f172a" },
    { name: "ICE Production", color: "#cbd5e1" },
  ],
  groups: [
    { label: "2023", values: [40, 160] },
    { label: "2024", values: [70, 140] },
    { label: "2025", values: [112, 120] },
  ],
  yMax: 180,
  yStep: 25,
});

const SVG_23OS3_Q3 = buildPieChartSvg({
  title: "TECHNOLOGY IN EDUCATION SECTOR PERCENTAGE",
  slices: [
    { label: "EdTech", value: 40 },
    { label: "AR/VR Learning", value: 25 },
    { label: "Online Tutors", value: 15 },
    { label: "Exam Portals", value: 10 },
    { label: "Skill Platforms", value: 10 },
  ],
});

const SVG_23OS3_Q11 = buildGroupedBarSvg({
  title: "Website Traffic Sources (Desktop vs. Mobile)",
  xLabel: "Traffic Source",
  yLabel: "Visitors ('000s)",
  series: [
    { name: "Desktop Visitors (000s)", color: "#e2e8f0" },
    { name: "Mobile Visitors (000s)", color: "#0f172a" },
  ],
  groups: [
    { label: "Organic Search", values: [250, 350] },
    { label: "Social Media", values: [75, 170] },
    { label: "Paid Ads", values: [120, 85] },
    { label: "Direct Traffic", values: [100, 70] },
    { label: "Referral", values: [50, 75] },
  ],
  yMax: 400,
  yStep: 50,
  hideValues: true,
});

const SVG_23OS3_WEIGHTS = buildHistogramSvg({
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

export const MATHS_2026_BATCH_3C: Raw2026QuestionInput[] = [
  // =========================================================================
  // 22 Oct 2026 • 05:00 PM (Shift-3) [22OS3] — Q1 to Q25
  // =========================================================================
  {
    questionId: "22OS3.Q1",
    question:
      "The digits of a two-digit number have a ratio of $2 : 3$, and when the digits are swapped, the resulting number is 27 greater than the original number. What is the original number?",
    options: ["46", "69", "22", "14"],
    answer: 1,
    ...META_22OS3,
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    explanation:
      "**Concept / Formula:** Reversing a two-digit number $10a + b$ increases it by $9(b - a)$.\n**Step-by-Step Calculation:**\n- Let digits be $2k$ and $3k$ ($k \\ge 1$). Swapping increases value by $9(3k - 2k) = 9k = 27 \\Rightarrow k = 3$.\n- Digits are $6$ and $9$, so original number $= 69$.\n**Final Answer:** $69$.",
  },
  {
    questionId: "22OS3.Q2",
    question:
      "A right square pyramid of volume $500\\text{ cm}^3$ is scaled up by 20% in all dimensions. What is its new volume?",
    options: ["$720\\text{ cm}^3$", "$915\\text{ cm}^3$", "$864\\text{ cm}^3$", "$908\\text{ cm}^3$"],
    answer: 2,
    ...META_22OS3,
    headingId: "mensuration",
    topic: "Right Regular Pyramid",
    explanation:
      "**Concept / Formula:** Scaling all linear dimensions by factor $k$ scales volume by $k^3$.\n**Step-by-Step Calculation:**\n- $V_{\\text{new}} = 500 \\times (1.2)^3 = 500 \\times 1.728 = 864\\text{ cm}^3$.\n**Final Answer:** $864\\text{ cm}^3$.",
  },
  {
    questionId: "22OS3.Q3",
    question: "Convert $-90^\\circ$ to radians.",
    options: ["$-\\frac{\\pi}{2}$", "$-\\pi$", "$-\\frac{\\pi}{7}$", "$-\\frac{\\pi}{42}$"],
    answer: 0,
    ...META_22OS3,
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    explanation:
      "**Concept / Formula:** $\\text{Radians} = \\text{Degrees} \\times \\frac{\\pi}{180^\\circ}$.\n**Step-by-Step Calculation:**\n- $-90^\\circ \\times \\frac{\\pi}{180^\\circ} = -\\frac{\\pi}{2}$.\n**Final Answer:** $-\\pi/2$.",
  },
  {
    questionId: "22OS3.Q4",
    question: "What is the value of $(1 + \\tan^2\\theta) \\times \\cos^2\\theta$?",
    options: ["1", "$\\sin^2\\theta$", "$\\sec^2\\theta$", "$\\tan^2\\theta$"],
    answer: 0,
    ...META_22OS3,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $1 + \\tan^2\\theta = \\sec^2\\theta = \\frac{1}{\\cos^2\\theta}$.\n**Step-by-Step Calculation:**\n- $\\sec^2\\theta \\times \\cos^2\\theta = 1$.\n**Final Answer:** $1$.",
  },
  {
    questionId: "22OS3.Q5",
    question:
      "If the 6-digit number $5z3x4y$ is divisible by 7, 11, and 13, then what is the value of $(x + y - z)$?",
    options: ["1", "2", "8", "4"],
    answer: 3,
    ...META_22OS3,
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    explanation:
      "**Concept / Formula:** $7 \\times 11 \\times 13 = 1001$, and any 6-digit multiple of $1001$ has the repeating block form $abcabc$.\n**Step-by-Step Calculation:**\n- Comparing `5z3` with `x4y`: $x = 5$, $z = 4$, $y = 3$.\n- $x + y - z = 5 + 3 - 4 = 4$.\n**Final Answer:** $4$.",
  },
  {
    questionId: "22OS3.Q6",
    question: "If $x : y : z = 3 : 5 : 7$ and $x + y + z = 75$, find the value of $y$.",
    options: ["35", "20", "40", "25"],
    answer: 3,
    ...META_22OS3,
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    explanation:
      "**Concept / Formula:** $y = \\frac{\\text{share}_y}{\\text{total shares}} \\times (x + y + z)$.\n**Step-by-Step Calculation:**\n- $y = \\frac{5}{3 + 5 + 7} \\times 75 = \\frac{5}{15} \\times 75 = 25$.\n**Final Answer:** $25$.",
  },
  {
    questionId: "22OS3.Q7",
    question:
      "The value of a sum of ₹6,400 increases to ₹8,100 in 2 years under compound interest. Calculate the rate of interest per annum.",
    options: ["15.5%", "8.5%", "12.5%", "5.5%"],
    answer: 2,
    ...META_22OS3,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** $1 + \\frac{r}{100} = \\sqrt{\\frac{A}{P}}$ for 2 years.\n**Step-by-Step Calculation:**\n- $\\sqrt{\\frac{8100}{6400}} = \\frac{9}{8} = 1.125 \\Rightarrow r = 12.5\\%$.\n**Final Answer:** $12.5\\%$.",
  },
  {
    questionId: "22OS3.Q8",
    question:
      "A building is 150 m high. The angles of depression of two points on the same line are $45^\\circ$ and $60^\\circ$. Find the approximate distance between them. Use($\\sqrt{3}=1.732$)",
    options: ["69 m", "56 m", "63 m", "72 m"],
    answer: 2,
    ...META_22OS3,
    headingId: "trigonometry",
    topic: "Heights & Distances",
    explanation:
      "**Concept / Formula:** $d = h(\\cot 45^\\circ - \\cot 60^\\circ) = h\\left(1 - \\frac{1}{\\sqrt{3}}\\right)$.\n**Step-by-Step Calculation:**\n- $d = 150\\left(1 - \\frac{1}{1.732}\\right) \\approx 150(1 - 0.5774) = 150 \\times 0.4226 = 63.4\\text{ m} \\approx 63\\text{ m}$.\n**Final Answer:** $63\\text{ m}$.",
  },
  {
    questionId: "22OS3.Q9",
    question:
      "In a trapezium, the lengths of the parallel sides are in the ratio 3:2. If the area of the trapezium is $450\\text{ cm}^2$ and the height between the parallel sides is 15 cm, find the difference between the lengths of the parallel sides.",
    options: ["12 cm", "15 cm", "18 cm", "24 cm"],
    answer: 0,
    ...META_22OS3,
    headingId: "mensuration",
    topic: "Trapezium",
    explanation:
      "**Concept / Formula:** $\\text{Area} = \\frac{1}{2}(a + b)h$.\n**Step-by-Step Calculation:**\n- Let parallel sides be $3k$ and $2k : \\frac{1}{2}(5k)(15) = 450 \\Rightarrow 5k = 60 \\Rightarrow k = 12\\text{ cm}$.\n- Difference $= 3k - 2k = k = 12\\text{ cm}$.\n**Final Answer:** $12\\text{ cm}$.",
  },
  {
    questionId: "22OS3.Q10",
    question: "Solve for $x$: $\\frac{\\sqrt{a+x} + \\sqrt{a-x}}{\\sqrt{a+x} - \\sqrt{a-x}} = k$",
    options: [
      "$\\frac{2ak}{k^2+1}$",
      "$\\frac{2ak}{k^2-1}$",
      "$\\frac{ak}{k^2+1}$",
      "$\\frac{ak}{k^2-1}$",
    ],
    answer: 0,
    ...META_22OS3,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Apply Componendo and Dividendo, square both sides, and apply C&D again.\n**Step-by-Step Calculation:**\n- $\\frac{\\sqrt{a+x}}{\\sqrt{a-x}} = \\frac{k+1}{k-1} \\Rightarrow \\frac{a+x}{a-x} = \\frac{(k+1)^2}{(k-1)^2} = \\frac{k^2+1+2k}{k^2+1-2k}$.\n- By C&D: $\\frac{x}{a} = \\frac{2k}{k^2+1} \\Rightarrow x = \\frac{2ak}{k^2+1}$.\n**Final Answer:** $\\frac{2ak}{k^2+1}$.",
  },
  {
    questionId: "22OS3.Q11",
    question: "If $\\frac{\\sqrt{x+1} + \\sqrt{x-1}}{\\sqrt{x+1} - \\sqrt{x-1}} = 3$, then find the value of $x$.",
    options: ["$\\frac{1}{2}$", "$\\frac{5}{3}$", "$\\frac{3}{4}$", "$\\frac{7}{8}$"],
    answer: 1,
    ...META_22OS3,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Apply Componendo and Dividendo.\n**Step-by-Step Calculation:**\n- $\\frac{\\sqrt{x+1}}{\\sqrt{x-1}} = \\frac{3+1}{3-1} = 2 \\Rightarrow \\frac{x+1}{x-1} = 4$.\n- $x + 1 = 4x - 4 \\Rightarrow 3x = 5 \\Rightarrow x = \\frac{5}{3}$.\n**Final Answer:** $\\frac{5}{3}$.",
  },
  {
    questionId: "22OS3.Q12",
    question:
      "A perpendicular of length 12 cm is drawn from the centre of a circle to a chord of length 70 cm. Find the diameter of the circle.",
    options: ["28 cm", "35 cm", "37 cm", "74 cm"],
    answer: 3,
    ...META_22OS3,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** Use the $(12, 35, 37)$ Pythagorean triplet with half-chord $= 35\\text{ cm}$.\n**Step-by-Step Calculation:**\n- Radius $r = \\sqrt{12^2 + 35^2} = \\sqrt{144 + 1225} = \\sqrt{1369} = 37\\text{ cm}$.\n- Diameter $= 2 \\times 37 = 74\\text{ cm}$.\n**Final Answer:** $74\\text{ cm}$.",
  },
  {
    questionId: "22OS3.Q13",
    question:
      "A hemispherical dome is to be covered with gold leaf at the rate of ₹5 per $100\\text{ cm}^2$. The circumference of the base is 44 m. Find the cost of gilding. (Use $\\pi = \\frac{22}{7}$)",
    options: ["₹1,76,100", "₹1,54,000", "₹1,64,250", "₹1,47,100"],
    answer: 1,
    ...META_22OS3,
    headingId: "mensuration",
    topic: "Hemisphere",
    explanation:
      "**Concept / Formula:** $C = 2\\pi r \\Rightarrow r$, then $\\text{CSA} = 2\\pi r^2$. Convert $\\text{m}^2$ to $\\text{cm}^2$ ($\\times 10^4$).\n**Step-by-Step Calculation:**\n- $2 \\times \\frac{22}{7} \\times r = 44 \\Rightarrow r = 7\\text{ m}$.\n- $\\text{CSA} = 2 \\times \\frac{22}{7} \\times 7^2 = 308\\text{ m}^2 = 30,80,000\\text{ cm}^2$.\n- Cost $= \\frac{30,80,000}{100} \\times 5 = 30,800 \\times 5 = ₹1,54,000$.\n**Final Answer:** $₹1,54,000$.",
  },
  {
    questionId: "22OS3.Q14",
    question: "The set of computable real numbers is:",
    options: [
      "Equal to R",
      "Equal to Q",
      "A countable dense subfield of R",
      "An uncountable proper subset of R",
    ],
    answer: 2,
    ...META_22OS3,
    headingId: "set-theory-higher-math",
    topic: "Real Analysis & Number Systems",
    explanation:
      "**Concept / Formula:** Each computable real number corresponds to a finite Turing machine / algorithm, so there are only countably many, yet they contain all rationals $\\mathbb{Q}$ and are closed under $+, -, \\times, \\div$.\n**Step-by-Step Calculation:**\n- Since it contains $\\mathbb{Q}$, it is dense in $\\mathbb{R}$; since algorithms are finite strings, it is countable; and arithmetic operations preserve computability, making it a subfield of $\\mathbb{R}$.\n**Final Answer:** A countable dense subfield of R.",
  },
  {
    questionId: "22OS3.Q15",
    question: "A certain positive number equals 0.9801 when squared. What is the number?",
    options: ["0.975", "0.95", "0.99", "1.01"],
    answer: 2,
    ...META_22OS3,
    headingId: "number-system",
    topic: "Decimals",
    explanation:
      "**Concept / Formula:** Check $99^2 = 9801$.\n**Step-by-Step Calculation:**\n- $\\sqrt{0.9801} = 0.99$.\n**Final Answer:** $0.99$.",
  },
  {
    questionId: "22OS3.Q16",
    question:
      "A shipping company invested ₹25,00,000. One-fifth was invested at 8% simple interest per annum, two-fifths at 10% simple interest per annum, and the remainder at 12% simple interest per annum. Find the total interest generated over 7 years.",
    options: ["₹17,30,000", "₹18,20,000", "₹16,25,000", "₹15,50,000"],
    answer: 1,
    ...META_22OS3,
    headingId: "arithmetic",
    topic: "Simple Interest",
    explanation:
      "**Concept / Formula:** Compute the weighted average annual rate first.\n**Step-by-Step Calculation:**\n- Weighted rate $= \\frac{1}{5}(8\\%) + \\frac{2}{5}(10\\%) + \\frac{2}{5}(12\\%) = 1.6\\% + 4\\% + 4.8\\% = 10.4\\%$p.a.\n- 7-year SI = 25$,00,000 \\times \\frac{10.4 \\times 7}{100} = 25,000 \\times 72.8 = ₹18,20,000$.\n**Final Answer:** $₹18,20,000$.",
  },
  {
    questionId: "22OS3.Q17",
    question:
      "Basket A contains chits of four different colours - pink, violet, green and blue in the ratio $2 : 3 : 7 : 9$, respectively, while basket B contains chits in the ratio $5 : 6 : 3 : 10$ (colours being in the same mentioned order), respectively. All the chits in these two baskets are mixed and kept in a third basket C. If there are 54 green chits and 42 violet chits in C, find the number of pink chits in basket A and the number of blue chits in basket B before the transfer, respectively.",
    options: ["20, 54", "20, 40", "12, 54", "12, 40"],
    answer: 3,
    ...META_22OS3,
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    explanation:
      "**Concept / Formula:** Assign multipliers $a$ for basket A and $b$ for basket B and solve two linear equations for green and violet totals.\n**Step-by-Step Calculation:**\n- Green: $7a + 3b = 54$; Violet: $3a + 6b = 42 \\Rightarrow a + 2b = 14 \\Rightarrow a = 14 - 2b$.\n- $7(14 - 2b) + 3b = 54 \\Rightarrow 98 - 11b = 54 \\Rightarrow 11b = 44 \\Rightarrow b = 4, a = 6$.\n- Pink in A $= 2a = 12$; Blue in B $= 10b = 40$.\n**Final Answer:** $12, 40$.",
  },
  {
    questionId: "22OS3.Q18",
    question: "If $A$ and $B$ are acute angles such that $\\tan A \\cdot \\tan B = 1$, what is the value of $A + B$?",
    options: ["$0^\\circ$", "$90^\\circ$", "$180^\\circ$", "$270^\\circ$"],
    answer: 1,
    ...META_22OS3,
    headingId: "trigonometry",
    topic: "Complementary Angles",
    explanation:
      "**Concept / Formula:** $\\tan A = \\frac{1}{\\tan B} = \\cot B = \\tan(90^\\circ - B)$.\n**Step-by-Step Calculation:**\n- For acute $A, B : A = 90^\\circ - B \\Rightarrow A + B = 90^\\circ$.\n**Final Answer:** $90^\\circ$.",
  },
  {
    questionId: "22OS3.Q19",
    question: "A wheel rotates through $4\\frac{2}{3}$ revolutions. Express this total rotation in degrees.",
    options: ["$840^\\circ$", "$1560^\\circ$", "$1680^\\circ$", "$1920^\\circ$"],
    answer: 2,
    ...META_22OS3,
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    explanation:
      "**Concept / Formula:** $1\\text{ revolution} = 360^\\circ$.\n**Step-by-Step Calculation:**\n- $4\\frac{2}{3} \\times 360^\\circ = \\frac{14}{3} \\times 360^\\circ = 14 \\times 120^\\circ = 1680^\\circ$.\n**Final Answer:** $1680^\\circ$.",
  },
  {
    questionId: "22OS3.Q20",
    question: "Simplify: $\\cot A + \\tan(90^\\circ - A)$",
    options: ["$\\tan^2 A$", "$2\\cot A$", "$\\cot A$", "$\\tan A$"],
    answer: 1,
    ...META_22OS3,
    headingId: "trigonometry",
    topic: "Complementary Angles",
    explanation:
      "**Concept / Formula:** $\\tan(90^\\circ - A) = \\cot A$.\n**Step-by-Step Calculation:**\n- $\\cot A + \\cot A = 2\\cot A$.\n**Final Answer:** $2\\cot A$.",
  },
  {
    questionId: "22OS3.Q21",
    question: "If $x^2 + y^2 = 29$ and $x + y = 7$, what is the value of $(x - y)^2$?",
    options: ["5", "9", "25", "49"],
    answer: 1,
    ...META_22OS3,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $(x + y)^2 + (x - y)^2 = 2(x^2 + y^2)$.\n**Step-by-Step Calculation:**\n- $7^2 + (x - y)^2 = 2(29) = 58 \\Rightarrow (x - y)^2 = 58 - 49 = 9$.\n**Final Answer:** $9$.",
  },
  {
    questionId: "22OS3.Q22",
    question:
      "Two tangents drawn from an external point to a circle form an angle of $110^\\circ$. The angle subtended at the center by the radii through the points of contact is:",
    options: ["$40^\\circ$", "$60^\\circ$", "$70^\\circ$", "$90^\\circ$"],
    answer: 2,
    ...META_22OS3,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** The angle between external tangents and the central angle between the two contact radii are supplementary ($180^\\circ$).\n**Step-by-Step Calculation:**\n- Central angle $= 180^\\circ - 110^\\circ = 70^\\circ$.\n**Final Answer:** $70^\\circ$.",
  },
  {
    questionId: "22OS3.Q23",
    question:
      "In $\\triangle ABC$, AD and BE are medians intersecting at G. A line is drawn through G parallel to AC, meeting AB at P and BC at Q. If $AC = 18\\text{ units}$, find the length of PQ.",
    options: ["9 units", "10 units", "12 units", "15 units"],
    answer: 2,
    ...META_22OS3,
    headingId: "geometry",
    topic: "Triangle",
    explanation:
      "**Concept / Formula:** Centroid G divides median BE in the ratio $BG : GE = 2 : 1$, so by similarity ($PQ \\parallel AC$), $\\frac{PQ}{AC} = \\frac{2}{3}$.\n**Step-by-Step Calculation:**\n- $PQ = \\frac{2}{3} \\times 18 = 12\\text{ units}$.\n**Final Answer:** $12\\text{ units}$.",
  },
  {
    questionId: "22OS3.Q24",
    question:
      "A conveyor belt runs tightly around two circular wheels in an open configuration. The radii of the wheels are 15 cm and 6 cm, while the distance between their centers is 41 cm. Find the length of the straight section of the belt between the two wheels.",
    options: ["40 cm", "41 cm", "35 cm", "60 cm"],
    answer: 0,
    ...META_22OS3,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** An open belt straight segment is a Direct Common Tangent: $\\text{DCT} = \\sqrt{d^2 - (r_1 - r_2)^2}$.\n**Step-by-Step Calculation:**\n- $\\text{DCT} = \\sqrt{41^2 - (15 - 6)^2} = \\sqrt{41^2 - 9^2} = \\sqrt{1681 - 81} = \\sqrt{1600} = 40\\text{ cm}$.\n**Final Answer:** $40\\text{ cm}$.",
  },
  {
    questionId: "22OS3.Q25",
    question:
      "Forty workers working 6 hours a day complete one-fifth of a work in the first 7 days. Work then stops completely for 3 days. When work resumes, only 28 of the original workers return. Every returning or newly added worker is 25% more efficient than during the first stage and works 8 hours a day. How many new workers must be added so that the work is completed by the original 22-day deadline?",
    options: ["24 workers", "26 workers", "28 workers", "30 workers"],
    answer: 2,
    ...META_22OS3,
    headingId: "arithmetic",
    topic: "Time & Work",
    explanation:
      "**Concept / Formula:** Compute total work in baseline worker-hours, find remaining days and upgraded output per worker-day.\n**Step-by-Step Calculation:**\n- $\\frac{1}{5}$work $= 40 \\times 6 \\times 7 = 1,680$ units $\\Rightarrow$ remaining $\\frac{4}{5}$work $= 4 \\times 1,680 = 6,720$ units.\n- Remaining days $= 22 - (7 + 3) = 12\\text{ days}$.\n- Each upgraded worker produces $1.25 \\times 8 = 10\\text{ units/day}$, i.e., $120\\text{ units}$ in 12 days.\n- Workers needed $= \\frac{6,720}{120} = 56$. Since 28 returned, add $56 - 28 = 28\\text{ workers}$.\n**Final Answer:** $28\\text{ workers}$.",
  },

  // =========================================================================
  // 23 Oct 2026 • 10:00 AM (Shift-1) [23OS1] — Q1 to Q25
  // =========================================================================
  {
    questionId: "23OS1.Q1",
    question:
      "Examine the frequency polygon below to answer the following question.\nWhat is the total number of participants?",
    options: ["75", "85", "90", "73"],
    answer: 0,
    ...META_23OS1,
    headingId: "data-interpretation",
    topic: "Frequency Polygon & Line Graph",
    diagram: SVG_23OS1_Q1,
    explanation:
      "**Concept / Formula:** Add the plotted y-values across all age-group points.\n**Step-by-Step Calculation:**\n- Total $= 15 + 25 + 20 + 10 + 5 + 0 = 75$.\n**Final Answer:** $75$.",
  },
  {
    questionId: "23OS1.Q2",
    question:
      "A and B invested in a business in the ratio 3:2. If 5% of total profit is donated to a relief fund and A's share of profit is ₹4,275, find the total profit.",
    options: ["₹7,000", "₹7,500", "₹8,200", "₹8,000"],
    answer: 1,
    ...META_23OS1,
    headingId: "arithmetic",
    topic: "Partnership",
    explanation:
      "**Concept / Formula:** Distributable profit $= 95\\%$ of total profit $P$, shared in ratio $3 : 2$.\n**Step-by-Step Calculation:**\n- A's share $= \\frac{3}{5} \\times 0.95 P = 0.57 P = ₹4,275$.\n- $P = \\frac{4275}{0.57} = ₹7,500$.\n**Final Answer:** $₹7,500$.",
  },
  {
    questionId: "23OS1.Q3",
    question:
      "A plane travels from point A to point B in 21 hours. If the plane's speed decreases by 220 km/h, the travel time for the same distance increases to 26 hours. What is the total distance between A and B in kilometers?",
    options: ["23624 km", "20540 km", "24024 km", "20800 km"],
    answer: 2,
    ...META_23OS1,
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    explanation:
      "**Concept / Formula:** Fixed distance $\\Rightarrow S_1 : S_2 = T_2 : T_1 = 26 : 21$.\n**Step-by-Step Calculation:**\n- Speed drop $= 26 - 21 = 5\\text{ units} = 220\\text{ km/h} \\Rightarrow 1\\text{ unit} = 44\\text{ km/h}$.\n- $S_1 = 26 \\times 44 = 1,144\\text{ km/h}$.\n- Distance $= 1,144 \\times 21 = 24,024\\text{ km}$.\n**Final Answer:** $24024\\text{ km}$.",
  },
  {
    questionId: "23OS1.Q4",
    question: "The area of a regular hexagon is made of how many equilateral triangles?",
    options: ["6", "4", "1", "3"],
    answer: 0,
    ...META_23OS1,
    headingId: "geometry",
    topic: "Regular Polygons",
    explanation:
      "**Concept / Formula:** Connecting the center of a regular hexagon to all 6 vertices forms 6 congruent central angles of $\\frac{360^\\circ}{6} = 60^\\circ$.\n**Step-by-Step Calculation:**\n- Each triangle has equal radii forming the sides around a $60^\\circ$ vertex, hence all 6 triangles are equilateral.\n**Final Answer:** $6$.",
  },
  {
    questionId: "23OS1.Q5",
    question:
      "The average of 20 numbers was calculated as 35. It was later discovered that a number 85 was misread as 45. What is the correct average?",
    options: ["54", "37", "24", "47"],
    answer: 1,
    ...META_23OS1,
    headingId: "arithmetic",
    topic: "Averages",
    explanation:
      "**Concept / Formula:** $\\text{Correct Avg} = \\text{Old Avg} + \\frac{\\text{Correct} - \\text{Wrong}}{N}$.\n**Step-by-Step Calculation:**\n- $\\text{Correct Avg} = 35 + \\frac{85 - 45}{20} = 35 + \\frac{40}{20} = 37$.\n**Final Answer:** $37$.",
  },
  {
    questionId: "23OS1.Q6",
    question:
      "A trader sells a cabinet at a profit of 15%. If he had purchased it for 20% less and sold it for ₹40 less, he would have gained 30%. Calculate the approximate cost price.",
    options: ["₹545", "₹364", "₹234", "₹654"],
    answer: 1,
    ...META_23OS1,
    headingId: "arithmetic",
    topic: "Profit & Loss",
    explanation:
      "**Concept / Formula:** Set original $CP = 100$ units and equate the selling price difference.\n**Step-by-Step Calculation:**\n- Original $SP_1 = 115$; new $CP = 80$, new $SP_2 = 80 \\times 1.30 = 104$.\n- Difference $= 115 - 104 = 11\\text{ units} = ₹40$.\n- $CP = \\frac{40}{11} \\times 100 = \\frac{4000}{11} \\approx ₹363.64 \\approx ₹364$.\n**Final Answer:** $₹364$.",
  },
  {
    questionId: "23OS1.Q7",
    question:
      "In $\\triangle PBC$, $\\angle P = 66^\\circ$ and $\\angle B = 50^\\circ$. If the bisectors of $\\angle B$ and $\\angle C$ meet at T, then find the value of $\\angle BTC - \\angle TCP$?",
    options: ["$83^\\circ$", "$76^\\circ$", "$97^\\circ$", "$91^\\circ$"],
    answer: 3,
    ...META_23OS1,
    headingId: "geometry",
    topic: "Triangle",
    explanation:
      "**Concept / Formula:** Incentre angle theorem: $\\angle BTC = 90^\\circ + \\frac{\\angle P}{2}$.\n**Step-by-Step Calculation:**\n- $\\angle BTC = 90^\\circ + \\frac{66^\\circ}{2} = 123^\\circ$.\n- $\\angle C = 180^\\circ - (66^\\circ + 50^\\circ) = 64^\\circ \\Rightarrow \\angle TCP = \\frac{\\angle C}{2} = 32^\\circ$.\n- $\\angle BTC - \\angle TCP = 123^\\circ - 32^\\circ = 91^\\circ$.\n**Final Answer:** $91^\\circ$.",
  },
  {
    questionId: "23OS1.Q8",
    question:
      "A balloon rises vertically. From a point 50 m away, the angle of elevation changes from $30^\\circ$ to $60^\\circ$ in 10 seconds. Find the approximate height gained and vertical speed.",
    options: ["49.75 m,7.78 m/s", "47.75 m,5.78 m/s", "57.75 m,5.78 m/s", "50.75 m,6.78 m/s"],
    answer: 2,
    ...META_23OS1,
    headingId: "trigonometry",
    topic: "Heights & Distances",
    explanation:
      "**Concept / Formula:** Height gained $= d(\\tan 60^\\circ - \\tan 30^\\circ)$.\n**Step-by-Step Calculation:**\n- $\\Delta h = 50\\left(\\sqrt{3} - \\frac{1}{\\sqrt{3}}\\right) = \\frac{100}{\\sqrt{3}} \\approx \\frac{100}{1.732} \\approx 57.74\\text{ m}$ (rounded in options to $57.75\\text{ m}$).\n- Vertical speed $= \\frac{57.75}{10} = 5.775 \\approx 5.78\\text{ m/s}$.\n**Final Answer:** $57.75\\text{ m}, 5.78\\text{ m/s}$.",
  },
  {
    questionId: "23OS1.Q9",
    question:
      "A rhombus has a perimeter of 104 cm and one of its diagonals measures 48 cm. A rectangle has its sides equal to the two diagonals of this rhombus. Find the area of the rectangle (in $\\text{cm}^2$).",
    options: ["$1020\\text{ cm}^2$", "$790\\text{ cm}^2$", "$960\\text{ cm}^2$", "$857\\text{ cm}^2$"],
    answer: 2,
    ...META_23OS1,
    headingId: "mensuration",
    topic: "Rectangle",
    explanation:
      "**Concept / Formula:** Use the $(10, 24, 26)$Pythagorean triplet $(= 2 \\times (5, 12, 13))$ to find the second diagonal.\n**Step-by-Step Calculation:**\n- Side $= \\frac{104}{4} = 26\\text{ cm}$, half of $d_1 = 24\\text{ cm} \\Rightarrow$ half of $d_2 = 10\\text{ cm} \\Rightarrow d_2 = 20\\text{ cm}$.\n- Rectangle area $= d_1 \\times d_2 = 48 \\times 20 = 960\\text{ cm}^2$.\n**Final Answer:** $960\\text{ cm}^2$.",
  },
  {
    questionId: "23OS1.Q10",
    question: "If $\\operatorname{cosec}\\theta + \\cot\\theta = 3$, find the value of $\\sin\\theta$.",
    options: ["$\\frac{10}{3}$", "$\\frac{2}{5}$", "$\\frac{3}{5}$", "$\\frac{1}{3}$"],
    answer: 2,
    ...META_23OS1,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** Add $\\operatorname{cosec}\\theta + \\cot\\theta = k$ and $\\operatorname{cosec}\\theta - \\cot\\theta = \\frac{1}{k}$.\n**Step-by-Step Calculation:**\n- $2\\operatorname{cosec}\\theta = 3 + \\frac{1}{3} = \\frac{10}{3} \\Rightarrow \\operatorname{cosec}\\theta = \\frac{5}{3}$.\n- $\\sin\\theta = \\frac{1}{\\operatorname{cosec}\\theta} = \\frac{3}{5}$.\n**Final Answer:** $\\frac{3}{5}$.",
  },
  {
    questionId: "23OS1.Q11",
    question: "If $5\\cot\\theta = 12$, find the value of $\\frac{5\\cos\\theta - \\sin\\theta}{5\\cos\\theta + \\sin\\theta}$.",
    options: ["$\\frac{6}{13}$", "$\\frac{7}{13}$", "$\\frac{11}{13}$", "$\\frac{12}{13}$"],
    answer: 2,
    ...META_23OS1,
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    explanation:
      "**Concept / Formula:** Divide numerator and denominator by $\\sin\\theta$ to rewrite directly in terms of $5\\cot\\theta$.\n**Step-by-Step Calculation:**\n- $\\frac{5\\cot\\theta - 1}{5\\cot\\theta + 1} = \\frac{12 - 1}{12 + 1} = \\frac{11}{13}$.\n**Final Answer:** $\\frac{11}{13}$.",
  },
  {
    questionId: "23OS1.Q12",
    question:
      "If $x = \\sqrt{\\frac{4+\\sqrt{15}}{4-\\sqrt{15}}}$, then what is the value of $x + \\frac{1}{x}$?",
    options: ["2", "4", "6", "8"],
    answer: 3,
    ...META_23OS1,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Since $4^2 - (\\sqrt{15})^2 = 1$, rationalizing inside the square root gives a direct square.\n**Step-by-Step Calculation:**\n- $x = \\sqrt{(4 + \\sqrt{15})^2} = 4 + \\sqrt{15}$, and $\\frac{1}{x} = 4 - \\sqrt{15}$.\n- $x + \\frac{1}{x} = 4 + \\sqrt{15} + 4 - \\sqrt{15} = 8$.\n**Final Answer:** $8$.",
  },
  {
    questionId: "23OS1.Q13",
    question:
      "Read the following histogram which represents the time in minutes on x-axis and number of employees on y-axis and answer the following question:\nThe difference between the employees in the 9–13 and 24–31 intervals is approximate what percentage of the total number of employees?",
    options: ["15%", "17%", "18%", "22%"],
    answer: 1,
    ...META_23OS1,
    headingId: "data-interpretation",
    topic: "Histogram",
    diagram: SVG_23OS1_Q13,
    explanation:
      "**Concept / Formula:** $\\frac{\\text{Difference in counts}}{\\text{Total employees}} \\times 100\\%$.\n**Step-by-Step Calculation:**\n- Total employees $= 20 + 28 + 15 + 20 + 8 + 15 + 14 = 120$.\n- Difference $= 28 - 8 = 20$.\n- Percentage $= \\frac{20}{120} \\times 100\\% = 16.67\\% \\approx 17\\%$.\n**Final Answer:** $17\\%$.",
  },
  {
    questionId: "23OS1.Q14",
    question:
      "An item is marked at 80% above its cost price. If it is sold at a 30% discount, what is the profit percentage?",
    options: ["22%", "26%", "30%", "32%"],
    answer: 1,
    ...META_23OS1,
    headingId: "arithmetic",
    topic: "Profit & Loss",
    explanation:
      "**Concept / Formula:** Successive percentage change: $+m - d - \\frac{md}{100}$.\n**Step-by-Step Calculation:**\n- $\\text{Profit\\%} = 80 - 30 - \\frac{80 \\times 30}{100} = 50 - 24 = 26\\%$.\n**Final Answer:** $26\\%$.",
  },
  {
    questionId: "23OS1.Q15",
    question:
      "The following pie-chart presents the percentage distribution of different forest types within a specific geographical area. Analyse the data provided and answer the following question based on the chart.\nIf the region plans to consolidate the 'Tropical Evergreen' sector, which is 30%, with the 'Scrub' sector, which is 10%, and designate all the 'Alpine' forests, which make up 15%, under the 'Deciduous' category, then what will be the percentage of the 'Deciduous' category?",
    options: ["35%", "40%", "45%", "50%"],
    answer: 3,
    ...META_23OS1,
    headingId: "data-interpretation",
    topic: "Pie Chart",
    diagram: SVG_23OS1_Q15,
    explanation:
      "**Concept / Formula:** Add the reassigned Alpine share directly to the Deciduous share.\n**Step-by-Step Calculation:**\n- New Deciduous share $= 35\\% + 15\\% = 50\\%$.\n**Final Answer:** $50\\%$.",
  },
  {
    questionId: "23OS1.Q16",
    question:
      "Three people, namely Tanistha, Lisa and Tarini start a garment business in partnership. Tanistha invests $\\frac{1}{5}^{\\text{th}}$ of the capital for $\\frac{2}{5}^{\\text{th}}$ of the total time, Lisa invests $\\frac{2}{5}^{\\text{th}}$ of the capital for $\\frac{1}{4}^{\\text{th}}$ of the total time and Tarini invests the rest for the entire time. If the total profit from this business is Rs. 8062, find out Lisa's share in the profit.",
    options: ["Rs. 1112", "Rs. 1390", "Rs. 1410", "Rs. 1468"],
    answer: 1,
    ...META_23OS1,
    headingId: "arithmetic",
    topic: "Partnership",
    explanation:
      "**Concept / Formula:** Profit share $\\propto \\text{Capital Fraction} \\times \\text{Time Fraction}$.\n**Step-by-Step Calculation:**\n- Tarini's capital $= 1 - \\frac{1}{5} - \\frac{2}{5} = \\frac{2}{5}$ for $1$ unit of time.\n- Ratio $= \\left(\\frac{1}{5}\\cdot\\frac{2}{5}\\right) : \\left(\\frac{2}{5}\\cdot\\frac{1}{4}\\right) : \\left(\\frac{2}{5}\\cdot 1\\right) = \\frac{2}{25} : \\frac{1}{10} : \\frac{2}{5} = 4 : 5 : 20$ (sum $= 29$).\n- Lisa's share $= \\frac{5}{29} \\times 8062 = 5 \\times 278 = \\text{Rs. } 1390$.\n**Final Answer:** $\\text{Rs. } 1390$.",
  },
  {
    questionId: "23OS1.Q17",
    question:
      "If $Q$ is dense in $R$ and $R \\setminus Q$ (the irrationals) is also dense in $R$, which conclusion follows directly from the density of the irrationals in $R$?",
    options: [
      "Between any two irrationals there is no rational.",
      "Every open interval in $R$ contains uncountably many irrationals and countably many rational numbers.",
      "The closure of R \\ Q in R is R itself.",
      "$Q$ and $R \\setminus Q$ have the same cardinality.",
    ],
    answer: 2,
    ...META_23OS1,
    headingId: "set-theory-higher-math",
    topic: "Real Analysis & Number Systems",
    explanation:
      "**Concept / Formula:** By topological definition, a subset $A \\subseteq \\mathbb{R}$ is dense in $\\mathbb{R}$ if and only if its closure equals $\\mathbb{R}$ ($\\overline{A} = \\mathbb{R}$).\n**Step-by-Step Calculation:**\n- Since $\\mathbb{R} \\setminus \\mathbb{Q}$ is dense in $\\mathbb{R}$, every real number is a limit point of irrationals, so $\\overline{\\mathbb{R} \\setminus \\mathbb{Q}} = \\mathbb{R}$.\n**Final Answer:** The closure of R \\ Q in R is R itself.",
  },
  {
    questionId: "23OS1.Q18",
    question: "Which of the following numbers is divisible by 11 and also a perfect square?",
    options: ["1936", "2025", "2401", "2809"],
    answer: 0,
    ...META_23OS1,
    headingId: "number-system",
    topic: "Squares & Cubes",
    explanation:
      "**Concept / Formula:** A perfect square divisible by 11 must be divisible by $11^2 = 121$. Check alternating digit sum for 11.\n**Step-by-Step Calculation:**\n- $1936 = 44^2$, and $(1 + 3) - (9 + 6) = 4 - 15 = -11$ (divisible by 11).\n**Final Answer:** $1936$.",
  },
  {
    questionId: "23OS1.Q19",
    question:
      "Three vessels X, Y and Z contain distinct mixtures of absolute alcohol and pure water in the ratios 3:2, 4:1 and 7:3, respectively. Pranita extracts liquid from vessels X, Y and Z in the volume ratio $a:b:c$ and mixes them together in another vessel P. The resulting mixture in P contains alcohol and water in a 3:1 ratio. If the volume of the liquid taken out from Z is exactly 2.5 times that taken out from X, determine $a:b:c$.",
    options: ["2:9:11", "2:11:5", "3:9:4", "3:4:7"],
    answer: 1,
    ...META_23OS1,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Express alcohol concentrations ($X=60\\%, Y=80\\%, Z=70\\%$, target $P=75\\%$) and enforce $c = 2.5a$ ($a:c = 2:5$).\n**Step-by-Step Calculation:**\n- Set $a = 2, c = 5$ and equate total alcohol to $75\\%$ of $(2 + b + 5)$:\n- $0.6(2) + 0.8b + 0.7(5) = 0.75(b + 7) \\Rightarrow 4.7 + 0.8b = 0.75b + 5.25$.\n- $0.05b = 0.55 \\Rightarrow b = 11$.\n- Hence $a : b : c = 2 : 11 : 5$.\n**Final Answer:** $2:11:5$.",
  },
  {
    questionId: "23OS1.Q20",
    question:
      "A merchant prices an item such that after offering two successive discounts of $x\\%$ and $2x\\%$ on the marked price, they secure a net profit percentage equal to x% of the cost price. If the ratio of the marked price to the cost price is exactly $5 : 2$, what is the value of $x$?",
    options: ["25%", "20%", "40%", "16%"],
    answer: 1,
    ...META_23OS1,
    headingId: "arithmetic",
    topic: "Discount",
    explanation:
      "**Concept / Formula:** Equate discounted selling price to profit selling price: $MP\\left(1 - \\frac{x}{100}\\right)\\left(1 - \\frac{2x}{100}\\right) = CP\\left(1 + \\frac{x}{100}\\right)$.\n**Step-by-Step Calculation:**\n- Put $\\frac{MP}{CP} = \\frac{5}{2} = 2.5$ and test $x $= 20 :\n-$2.5(1 - 0.20)(1 - 0.40) = 2.5 \\times 0.8 \\times 0.6 = 1.2 = 1 + 0.20$. Exact match!\n**Final Answer:** $20\\%$.",
  },
  {
    questionId: "23OS1.Q21",
    question: "If $x + \\frac{1}{x} = 11$, where $x \\neq 0$, what is the value of $x^3 + \\frac{1}{x^3}$ ?",
    options: ["1108", "1298", "1331", "1492"],
    answer: 1,
    ...META_23OS1,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $x^3 + \\frac{1}{x^3} = k^3 - 3k$.\n**Step-by-Step Calculation:**\n- $11^3 - 3(11) = 1331 - 33 = 1298$.\n**Final Answer:** $1298$.",
  },
  {
    questionId: "23OS1.Q22",
    question:
      "The average of 5 consecutive multiples of 7 is 84. What is the largest multiple in this sequence?",
    options: ["70", "91", "98", "105"],
    answer: 2,
    ...META_23OS1,
    headingId: "arithmetic",
    topic: "Averages",
    explanation:
      "**Concept / Formula:** For an odd number of evenly spaced terms, the average equals the middle term.\n**Step-by-Step Calculation:**\n- 3rd term $= 84$. Largest (5th) term $= 84 + 2(7) = 98$.\n**Final Answer:** $98$.",
  },
  {
    questionId: "23OS1.Q23",
    question:
      "An automobile manufacturer tracks the production of Electric Vehicles (EVs) and Internal Combustion Engine (ICE) vehicles over three consecutive years. The relevant data is illustrated in the bar graph given below:\nWhat is the percentage increase in EV production from the year 2023 to 2025, and what is the percentage decrease in ICE production from the year 2023 to 2024, respectively?",
    options: ["180%, 25%", "75%, 25%", "75%, 12.5%", "180%, 12.5%"],
    answer: 3,
    ...META_23OS1,
    headingId: "data-interpretation",
    topic: "Bar Graph",
    diagram: SVG_23OS1_Q23,
    explanation:
      "**Concept / Formula:** Compute percentage change $\\frac{\\Delta}{\\text{Initial}} \\times 100\\%$ for both series.\n**Step-by-Step Calculation:**\n- EV (2023 to 2025): $\\frac{112 - 40}{40} \\times 100\\% = \\frac{72}{40} \\times 100\\% = 180\\%$.\n- ICE (2023 to 2024): $\\frac{160 - 140}{160} \\times 100\\% = \\frac{20}{160} \\times 100\\% = 12.5\\%$.\n**Final Answer:** $180\\%, 12.5\\%$.",
  },
  {
    questionId: "23OS1.Q24",
    question: "If $a + b + c = 0$ and $abc = 24$, what is the value of $(a + b)(b + c)(c + a)$?",
    options: ["$-48$", "$-24$", "24", "48"],
    answer: 1,
    ...META_23OS1,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** When $a + b + c = 0$, $a + b = -c$, $b + c = -a$, $c + a = -b$.\n**Step-by-Step Calculation:**\n- $(a + b)(b + c)(c + a) = (-c)(-a)(-b) = -abc = -24$.\n**Final Answer:** $-24$.",
  },
  {
    questionId: "23OS1.Q25",
    question:
      "A family initially allocates $28\\%$ of its income to food, $24\\%$ to housing, $12\\%$ to transport, $16\\%$ to other expenses and saves the rest. Its income then rises by $25\\%$; food expense rises by $15\\%$, housing expense by $12.5\\%$, transport expense falls by $10\\%$ and the amount saved rises by $50\\%$. If the entire new income is accounted for, by what percentage does the amount spent on other expenses rise?",
    options: ["52.25% increase", "55% increase", "56.25% increase", "60% increase"],
    answer: 2,
    ...META_23OS1,
    headingId: "arithmetic",
    topic: "Percentage",
    explanation:
      "**Concept / Formula:** Take initial income $= 100$ and balance total net change ($+25$) across all categories.\n**Step-by-Step Calculation:**\n- Initial savings $= 100 - (28 + 24 + 12 + 16) = 20$.\n- Changes in the other 4 items: Food $+ 4.2$, Housing $+ 3.0$, Transport $- 1.2$, Savings + 10.0$ \\Rightarrow \\text{Sum} = +16.0$.\n- Remaining increase for 'other expenses' $= 25 - 16 = +9$ on $16$.\n- Percentage rise $= \\frac{9}{16} \\times 100\\% = 56.25\\%$.\n**Final Answer:** $56.25\\%$ increase.",
  },

  // =========================================================================
  // 23 Oct 2026 • 01:30 PM (Shift-2) [23OS2] — Q1 to Q25
  // =========================================================================
  {
    questionId: "23OS2.Q1",
    question: "The value of $\\sqrt{2} + \\sqrt{8}$ is:",
    options: ["Rational", "Irrational", "Integer", "Whole number"],
    answer: 1,
    ...META_23OS2,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Simplify like surds before classifying.\n**Step-by-Step Calculation:**\n- $\\sqrt{2} + \\sqrt{8} = \\sqrt{2} + 2\\sqrt{2} = 3\\sqrt{2}$, which is a non-zero rational multiple of $\\sqrt{2}$, hence irrational.\n**Final Answer:** Irrational.",
  },
  {
    questionId: "23OS2.Q2",
    question:
      "If the height of a regular right square pyramid is increased by 25% and the base side length is increased by 10%, by what percentage does the volume increase?",
    options: ["51.25%", "46.28%", "22.54%", "55.84%"],
    answer: 0,
    ...META_23OS2,
    headingId: "mensuration",
    topic: "Right Regular Pyramid",
    explanation:
      "**Concept / Formula:** Volume $V = \\frac{1}{3}a^2 h \\Rightarrow$ multiply scaling factors $1.1^2 \\times 1.25$.\n**Step-by-Step Calculation:**\n- $V_{\\text{new}} = (1.10)^2 \\times 1.25 = 1.21 \\times 1.25 = 1.5125 \\Rightarrow +51.25\\%$.\n**Final Answer:** $51.25\\%$.",
  },
  {
    questionId: "23OS2.Q3",
    question: "Convert $\\frac{\\pi}{6}$ radians to degrees.",
    options: ["$60^\\circ$", "$45^\\circ$", "$30^\\circ$", "$90^\\circ$"],
    answer: 2,
    ...META_23OS2,
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    explanation:
      "**Concept / Formula:** $\\text{Degrees} = \\text{Radians} \\times \\frac{180^\\circ}{\\pi}$.\n**Step-by-Step Calculation:**\n- $\\frac{\\pi}{6} \\times \\frac{180^\\circ}{\\pi} = 30^\\circ$.\n**Final Answer:** $30^\\circ$.",
  },
  {
    questionId: "23OS2.Q4",
    question: "If $A : B = 3 : 5$ and $A : C = 6 : 7$, then $B : C$ is:",
    options: ["7:10", "5:7", "10:7", "7:5"],
    answer: 2,
    ...META_23OS2,
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    explanation:
      "**Concept / Formula:** Equalize the common term $A$ ($\\text{LCM}(3, 6) = 6$).\n**Step-by-Step Calculation:**\n- $A : B = 6 : 10$ and $A : C = 6 : 7 \\Rightarrow B : C = 10 : 7$.\n**Final Answer:** $10:7$.",
  },
  {
    questionId: "23OS2.Q5",
    question:
      "A sum of money doubles itself in 5 years at compound interest. Find the approximate rate of interest per annum.",
    options: ["10.87%", "14.87%", "21.87%", "19.87%"],
    answer: 1,
    ...META_23OS2,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** $\\left(1 + \\frac{r}{100}\\right)^5 = 2 \\Rightarrow \\frac{r}{100} = 2^{1/5} - 1$.\n**Step-by-Step Calculation:**\n- Using the Rule of 72 estimate ($72/5 \\approx 14.4\\%$) and exact value $2^{0.2} \\approx 1.1487 \\Rightarrow r \\approx 14.87\\%$.\n**Final Answer:** $14.87\\%$.",
  },
  {
    questionId: "23OS2.Q6",
    question:
      "A tower is 90 m high. The angles of depression of two ships are $30^\\circ$ and $45^\\circ$. Find the approximate distance between the ships. Use ($\\sqrt{3}=1.732$)",
    options: ["60 m", "56 m", "66 m", "62 m"],
    answer: 2,
    ...META_23OS2,
    headingId: "trigonometry",
    topic: "Heights & Distances",
    explanation:
      "**Concept / Formula:** Distance between ships $= h(\\cot 30^\\circ - \\cot 45^\\circ) = h(\\sqrt{3} - 1)$.\n**Step-by-Step Calculation:**\n- $d = 90(1.732 - 1) = 90 \\times 0.732 = 65.88\\text{ m} \\approx 66\\text{ m}$.\n**Final Answer:** $66\\text{ m}$.",
  },
  {
    questionId: "23OS2.Q7",
    question:
      "A wire in the form of a circle of radius 21 cm is cut and bent into a rectangle whose sides are in the ratio $6 : 5$. Find the area of the rectangle (Take $\\pi = \\frac{22}{7}$).",
    options: ["$1020\\text{ cm}^2$", "$1050\\text{ cm}^2$", "$1080\\text{ cm}^2$", "$1120\\text{ cm}^2$"],
    answer: 2,
    ...META_23OS2,
    headingId: "mensuration",
    topic: "Rectangle",
    explanation:
      "**Concept / Formula:** Wire length stays constant: $2\\pi r = 2(l + b)$.\n**Step-by-Step Calculation:**\n- Circumference $= 2 \\times \\frac{22}{7} \\times 21 = 132\\text{ cm}$.\n- Semi-perimeter $6k + 5k = 66 \\Rightarrow 11k = 66 \\Rightarrow k = 6$.\n- Sides are $36\\text{ cm}$ and $30\\text{ cm} \\Rightarrow \\text{Area} = 36 \\times 30 = 1080\\text{ cm}^2$.\n**Final Answer:** $1080\\text{ cm}^2$.",
  },
  {
    questionId: "23OS2.Q8",
    question: "If $\\cos\\theta + \\cos^2\\theta = 1$, find the value of $\\sin^2\\theta + \\sin^4\\theta$.",
    options: ["0", "2", "1", "$-1$"],
    answer: 2,
    ...META_23OS2,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $\\cos\\theta = 1 - \\cos^2\\theta = \\sin^2\\theta$.\n**Step-by-Step Calculation:**\n- Substitute $\\sin^2\\theta = \\cos\\theta : \\sin^2\\theta + \\sin^4\\theta = \\cos\\theta + \\cos^2\\theta = 1$.\n**Final Answer:** $1$.",
  },
  {
    questionId: "23OS2.Q9",
    question: "If $\\frac{\\sqrt{12+q} + \\sqrt{12-q}}{\\sqrt{12+q} - \\sqrt{12-q}} = 3$, then find the value of $q$.",
    options: ["$\\frac{3}{4}$", "$\\frac{1}{2}$", "$\\frac{36}{5}$", "$\\frac{56}{9}$"],
    answer: 2,
    ...META_23OS2,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Apply Componendo and Dividendo.\n**Step-by-Step Calculation:**\n- $\\frac{\\sqrt{12+q}}{\\sqrt{12-q}} = \\frac{3+1}{3-1} = 2 \\Rightarrow \\frac{12+q}{12-q} = 4$.\n- $12 + q = 48 - 4q \\Rightarrow 5q = 36 \\Rightarrow q = \\frac{36}{5}$.\n**Final Answer:** $\\frac{36}{5}$.",
  },
  {
    questionId: "23OS2.Q10",
    question: "Find the value of $\\sqrt{17 - 2\\sqrt{72}} - \\frac{1}{\\sqrt{17 - 2\\sqrt{72}}}$.",
    options: ["0", "$\\sqrt{2}$", "$-4\\sqrt{2}$", "1"],
    answer: 2,
    ...META_23OS2,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Since $9 + 8 = 17$ and $9 \\times 8 = 72$, $\\sqrt{17 - 2\\sqrt{72}} = 3 - 2\\sqrt{2}$.\n**Step-by-Step Calculation:**\n- Reciprocal $= 3 + 2\\sqrt{2}$.\n- $(3 - 2\\sqrt{2}) - (3 + 2\\sqrt{2}) = -4\\sqrt{2}$.\n**Final Answer:** $-4\\sqrt{2}$.",
  },
  {
    questionId: "23OS2.Q11",
    question:
      "A tent, 17 m high, is shaped as a frustum of a cone topped with a hemisphere. The diameters of the top and bottom circular ends of the frustum are 16 m and 40 m, respectively. Calculate the surface area of the cloth required to make the tent, ignoring any wastage. (Use $\\pi = \\frac{22}{7}$)",
    options: ["$1810.34\\text{ m}^2$", "$1936.12\\text{ m}^2$", "$1722.29\\text{ m}^2$", "$1614.46\\text{ m}^2$"],
    answer: 2,
    ...META_23OS2,
    headingId: "mensuration",
    topic: "Hemisphere",
    explanation:
      "**Concept / Formula:** $\\text{Cloth Area} = \\pi l(R + r) + 2\\pi r^2$, where frustum height $h = 17 - r$.\n**Step-by-Step Calculation:**\n- $r = 8\\text{ m}, R = 20\\text{ m} \\Rightarrow h = 17 - 8 = 9\\text{ m}$.\n- Frustum slant height $l = \\sqrt{9^2 + (20 - 8)^2} = \\sqrt{81 + 144} = 15\\text{ m}$.\n- Area $= \\frac{22}{7}\\left[15(20 + 8) + 2(8)^2\\right] = \\frac{22}{7}(420 + 128) = \\frac{22 \\times 548}{7} = 1722.29\\text{ m}^2$.\n**Final Answer:** $1722.29\\text{ m}^2$.",
  },
  {
    questionId: "23OS2.Q12",
    question:
      "A perpendicular of length 15 cm is drawn from the centre of a circle to a chord of length 40 cm. Find the radius of the circle.",
    options: ["20 cm", "22 cm", "25 cm", "27 cm"],
    answer: 2,
    ...META_23OS2,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** Use the $(15, 20, 25)$ Pythagorean triplet with half-chord $= 20\\text{ cm}$.\n**Step-by-Step Calculation:**\n- $r = \\sqrt{15^2 + 20^2} = 25\\text{ cm}$.\n**Final Answer:** $25\\text{ cm}$.",
  },
  {
    questionId: "23OS2.Q13",
    question: "The algebraic numbers A form a subfield of C. What is the cardinality of A?",
    options: [
      "Finite.",
      "Countably infinite.",
      "Uncountably infinite, same cardinality as R.",
      "Strictly between $|N|$ and $|R|$.",
    ],
    answer: 1,
    ...META_23OS2,
    headingId: "set-theory-higher-math",
    topic: "Set Theory & Cardinality",
    explanation:
      "**Concept / Formula:** Each algebraic number is a root of a finite-degree polynomial with integer coefficients, and each polynomial has only finitely many roots.\n**Step-by-Step Calculation:**\n- The set of integer polynomials $\\mathbb{Z}[x]$ is countably infinite, and a countable union of finite sets is countably infinite ($\\aleph_0$).\n**Final Answer:** Countably infinite.",
  },
  {
    questionId: "23OS2.Q14",
    question: "Consider the field extension $\\mathbb{Q}(\\sqrt{2}, \\sqrt{3}) / \\mathbb{Q}$. Its degree $[\\mathbb{Q}(\\sqrt{2}, \\sqrt{3}) : \\mathbb{Q}]$ equals:",
    options: ["2", "3", "4", "8"],
    answer: 2,
    ...META_23OS2,
    headingId: "set-theory-higher-math",
    topic: "Abstract Algebra & Field Theory",
    explanation:
      "**Concept / Formula:** Tower Law: $[L : \\mathbb{Q}] = [L : K][K : \\mathbb{Q}]$.\n**Step-by-Step Calculation:**\n- $[\\mathbb{Q}(\\sqrt{2}) : \\mathbb{Q}] = 2$, and $\\sqrt{3} \\notin \\mathbb{Q}(\\sqrt{2})$, so $[\\mathbb{Q}(\\sqrt{2}, \\sqrt{3}) : \\mathbb{Q}(\\sqrt{2})] = 2$.\n- Total degree $= 2 \\times 2 = 4$.\n**Final Answer:** $4$.",
  },
  {
    questionId: "23OS2.Q15",
    question: "Simplify the expression: $\\sqrt{16 + 6\\sqrt{2} + 6\\sqrt{5} + 2\\sqrt{10}}$",
    options: [
      "$\\sqrt{2} + \\sqrt{5} + 3$",
      "$\\sqrt{2} + \\sqrt{5} - 3$",
      "$\\sqrt{2} - \\sqrt{5} + 3$",
      "$\\sqrt{2} - \\sqrt{5} - 3$",
    ],
    answer: 0,
    ...META_23OS2,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Match $\\sqrt{a + b + c + 2\\sqrt{ab} + 2\\sqrt{bc} + 2\\sqrt{ca}} = \\sqrt{a} + \\sqrt{b} + \\sqrt{c}$.\n**Step-by-Step Calculation:**\n- Notice $2 + 5 + 9 = 16$, $2\\sqrt{2\\cdot 9} = 6\\sqrt{2}$, $2\\sqrt{5\\cdot 9} = 6\\sqrt{5}$, $2\\sqrt{2\\cdot 5} = 2\\sqrt{10}$.\n- Expression $= \\sqrt{2} + \\sqrt{5} + \\sqrt{9} = \\sqrt{2} + \\sqrt{5} + 3$.\n**Final Answer:** $\\sqrt{2} + \\sqrt{5} + 3$.",
  },
  {
    questionId: "23OS2.Q16",
    question:
      "A farmer borrows ₹2,00,000 at simple interest. After 9 years, he repays a total amount of ₹2,88,000 to fully settle the loan. If another farmer borrows ₹3,00,000 at the same rate for 15 years, how much more interest would he pay compared to the first farmer?",
    options: ["₹1,32,000", "₹1,34,000", "₹1,39,000", "₹1,44,000"],
    answer: 0,
    ...META_23OS2,
    headingId: "arithmetic",
    topic: "Simple Interest",
    explanation:
      "**Concept / Formula:** Compare $P \\times T$ since the interest rate $R$is the same.\n**Step-by-Step Calculation:**\n- First farmer's interest = 2$,88,000 - 2,00,000 = ₹88,000$ on $P_1 T_1 = 2\\text{ lakh} \\times 9 = 18$.\n- Second farmer has $P_2 T_2 = 3\\text{ lakh} \\times 15 = 45 = 2.5 \\times 18$.\n- Second farmer's interest $= 2.5 \\times 88,000 = ₹2,20,000$.\n- Difference = 2$,20,000 - 88,000 = ₹1,32,000$.\n**Final Answer:** $₹1,32,000$.",
  },
  {
    questionId: "23OS2.Q17",
    question:
      "Three liquids A, B and C are mixed in a vessel in the ratio $7 : 8 : 11$, respectively. $\\frac{1}{3}$rd of the mixture is then taken out of the vessel and kept aside for an experiment. $\\frac{1}{2}$ of the remaining quantity in the vessel gets accidentally spilled. Then, some quantity of liquid B is again added to the vessel so that the ratio of the three liquids in this new mixture becomes $7 : 12 : 11$, respectively. If the quantity of the new mixture in the vessel is 60 ml, what was the quantity of the original mixture in the vessel at the beginning?",
    options: ["156 ml", "160 ml", "164 ml", "180 ml"],
    answer: 0,
    ...META_23OS2,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Work backward from the final $60\\text{ ml}$ mixture ($7 : 12 : 11$).\n**Step-by-Step Calculation:**\n- Total final parts $= 7 + 12 + 11 = 30\\text{ parts} = 60\\text{ ml} \\Rightarrow 1\\text{ part} = 2\\text{ ml}$.\n- Before adding B, the remaining ratio was $7 : 8 : 11 = 26\\text{ parts} = 52\\text{ ml}$.\n- After removing $\\frac{1}{3}$ and spilling $\\frac{1}{2}$ of the rest, fraction left $= \\frac{2}{3} \\times \\frac{1}{2} = \\frac{1}{3}$.\n- Original quantity $= 3 \\times 52 = 156\\text{ ml}$.\n**Final Answer:** $156\\text{ ml}$.",
  },
  {
    questionId: "23OS2.Q18",
    question:
      "If $\\sin\\theta + \\operatorname{cosec}\\theta = 2$, what is the value of $\\sin^n\\theta + \\operatorname{cosec}^n\\theta$ for any positive integer $n$?",
    options: ["2", "$2^n$", "$2^{n-1}$", "0"],
    answer: 0,
    ...META_23OS2,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $x + \\frac{1}{x} = 2 \\Rightarrow x = 1$.\n**Step-by-Step Calculation:**\n- $\\sin\\theta = 1$ and $\\operatorname{cosec}\\theta = 1$, so $\\sin^n\\theta + \\operatorname{cosec}^n\\theta = 1^n + 1^n = 2$.\n**Final Answer:** $2$.",
  },
  {
    questionId: "23OS2.Q19",
    question:
      "A mechanical arm in a robotic assembly line rotates through an angle of $\\frac{3\\pi}{4}$ radians during a precise welding operation. What is the measure of this rotation angle in degrees?",
    options: ["$120^\\circ$", "$135^\\circ$", "$145^\\circ$", "$150^\\circ$"],
    answer: 1,
    ...META_23OS2,
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    explanation:
      "**Concept / Formula:** $\\text{Degrees} = \\text{Radians} \\times \\frac{180^\\circ}{\\pi}$.\n**Step-by-Step Calculation:**\n- $\\frac{3\\pi}{4} \\times \\frac{180^\\circ}{\\pi} = 3 \\times 45^\\circ = 135^\\circ$.\n**Final Answer:** $135^\\circ$.",
  },
  {
    questionId: "23OS2.Q20",
    question: "Simplify: $\\frac{\\sin 75^\\circ - \\sin 15^\\circ}{\\cos 15^\\circ - \\cos 75^\\circ}$",
    options: ["1", "0", "$\\sin 60^\\circ$", "$\\cos 60^\\circ$"],
    answer: 0,
    ...META_23OS2,
    headingId: "trigonometry",
    topic: "Complementary Angles",
    explanation:
      "**Concept / Formula:** Use $\\sin 75^\\circ = \\cos 15^\\circ$ and $\\sin 15^\\circ = \\cos 75^\\circ$.\n**Step-by-Step Calculation:**\n- Numerator $= \\cos 15^\\circ - \\cos 75^\\circ =$ Denominator, so ratio $= 1$.\n**Final Answer:** $1$.",
  },
  {
    questionId: "23OS2.Q21",
    question: "If $(a + b)^2 = 196$ and $(a - b)^2 = 36$, find $ab$.",
    options: ["32", "160", "40", "80"],
    answer: 2,
    ...META_23OS2,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $4ab = (a + b)^2 - (a - b)^2$.\n**Step-by-Step Calculation:**\n- $ab = \\frac{196 - 36}{4} = \\frac{160}{4} = 40$.\n**Final Answer:** $40$.",
  },
  {
    questionId: "23OS2.Q22",
    question:
      "From an external point P which is at a distance of 6 cm from the center O of a circle of radius 3 cm, a pair of tangents are drawn. Find the angle $\\theta$ between the two tangents.",
    options: ["$30^\\circ$", "$45^\\circ$", "$60^\\circ$", "$90^\\circ$"],
    answer: 2,
    ...META_23OS2,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** In right triangle $OAP$, $\\sin\\left(\\frac{\\theta}{2}\\right) = \\frac{\\text{Radius}}{OP}$.\n**Step-by-Step Calculation:**\n- $\\sin\\left(\\frac{\\theta}{2}\\right) = \\frac{3}{6} = \\frac{1}{2} \\Rightarrow \\frac{\\theta}{2} = 30^\\circ \\Rightarrow \\theta = 60^\\circ$.\n**Final Answer:** $60^\\circ$.",
  },
  {
    questionId: "23OS2.Q23",
    question:
      "In $\\triangle ABC$, D is the midpoint of side BC and E is the midpoint of side AC. The segments BE and AD intersect at point G. If the area of $\\triangle BDG$ is 5 square units, find the area of $\\triangle ABC$.",
    options: ["30 square units", "45 square units", "60 square units", "75 square units"],
    answer: 0,
    ...META_23OS2,
    headingId: "geometry",
    topic: "Triangle",
    explanation:
      "**Concept / Formula:** The three medians divide a triangle into 6 smaller triangles of equal area around centroid G.\n**Step-by-Step Calculation:**\n- $\\text{Area}(\\triangle ABC) = 6 \\times \\text{Area}(\\triangle BDG) = 6 \\times 5 = 30\\text{ square units}$.\n**Final Answer:** $30\\text{ square units}$.",
  },
  {
    questionId: "23OS2.Q24",
    question:
      "Two separate circles have radii of 8 cm and 2 cm. If the distance between their centers is 13 cm, find the length of their transverse common tangent.",
    options: ["$\\approx 8.31\\text{ cm}$", "$\\approx 11.5\\text{ cm}$", "$\\approx 13.21\\text{ cm}$", "$\\approx 14.4\\text{ cm}$"],
    answer: 0,
    ...META_23OS2,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** $\\text{TCT} = \\sqrt{d^2 - (r_1 + r_2)^2}$.\n**Step-by-Step Calculation:**\n- $\\text{TCT} = \\sqrt{13^2 - (8 + 2)^2} = \\sqrt{169 - 100} = \\sqrt{69} \\approx 8.31\\text{ cm}$.\n**Final Answer:** $\\approx 8.31\\text{ cm}$.",
  },
  {
    questionId: "23OS2.Q25",
    question:
      "$A, B, C$ and $D$ can complete a work individually in $16$ days, $24$ days, $48$ days and $32$ days, respectively. All four work together for $4$ days. Thereafter $A$ works at $75\\%$ of his original efficiency, $B$ at $150\\%$, $C$ at $250\\%$ and $D$ at $80\\%$. How much total time, from the start, is required to complete the work?",
    options: [
      "$5\\frac{173}{179}\\text{ days}$",
      "6 days",
      "$6\\frac{1}{179}\\text{ days}$",
      "$6\\frac{2}{179}\\text{ days}$",
    ],
    answer: 3,
    ...META_23OS2,
    headingId: "arithmetic",
    topic: "Time & Work",
    explanation:
      "**Concept / Formula:** Take total work $= \\text{LCM}(16, 24, 48, 32) = 96\\text{ units}$.\n**Step-by-Step Calculation:**\n- Initial rates: $A = 6, B = 4, C = 2, D = 3$ (sum $= 15/\\text{day}$).\n- First 4 days: $4 \\times 15 = 60\\text{ units}$ done; remaining $= 36\\text{ units}$.\n- New rates: $A = 4.5, B = 6, C = 5, D = 2.4 \\Rightarrow \\text{sum} = 17.9/\\text{day}$.\n- Extra days $= \\frac{36}{17.9} = \\frac{360}{179} = 2\\frac{2}{179}\\text{ days}$.\n- Total time $= 4 + 2\\frac{2}{179} = 6\\frac{2}{179}\\text{ days}$.\n**Final Answer:** $6\\frac{2}{179}\\text{ days}$.",
  },

  // =========================================================================
  // 23 Oct 2026 • 05:00 PM (Shift-3) [23OS3] — Q1 to Q25
  // =========================================================================
  {
    questionId: "23OS3.Q1",
    question:
      "A remote district had a population of 2,50,000 which grew to 2,81,382 over a span of few years. If the average annual population growth rate was 4%, approximately how many years did it take to reach the new population?",
    options: ["2 years", "3 years", "4 years", "5 years"],
    answer: 1,
    ...META_23OS3,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** $P_n = P_0(1.04)^n$.\n**Step-by-Step Calculation:**\n- Ratio $= \\frac{2,81,382}{2,50,000} \\approx 1.1255$.\n- $(1.04)^3 = 1.124864$, closely matching $1.1255$, so $n \\approx 3\\text{ years}$.\n**Final Answer:** $3\\text{ years}$.",
  },
  {
    questionId: "23OS3.Q2",
    question:
      "A retailer borrows ₹2,00,000 from a bank at a 10% compound interest rate per annum for 2 years to set up a delivery system. After 2 years, the total amount paid includes a 15% service tax on the compound interest. He then distributes this total cost equally across 1000 deliveries. Estimate the average delivery cost (in ₹), rounded to the nearest rupee?",
    options: ["₹250", "₹254", "₹248", "₹262"],
    answer: 2,
    ...META_23OS3,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** 2-year CI at $10\\%$ is $21\\%$. Add $15\\%$ tax on CI only.\n**Step-by-Step Calculation:**\n- $\\text{CI} = 21\\%\\text{ of }2,00,000 = ₹42,000$.\n- Tax $= 15\\%\\text{ of }42,000 = ₹6,300$.\n- Total cost = 2$,00,000 + 42,000 + 6,300 = ₹2,48,300$.\n- Cost per delivery $= \\frac{2,48,300}{1000} = ₹248.30 \\approx ₹248$.\n**Final Answer:** $₹248$.",
  },
  {
    questionId: "23OS3.Q3",
    question:
      "Using the information in the pie chart, answer the following question.\nAn investor initially allocated ₹12,00,000 based on the sector-wise percentages shown. In the next year, he decided to increase his investment in Online Tutors by 20% and decrease investment in AR/VR Learning by 10%, while keeping all other sector allocations the same. What is the new amount invested in Online Tutors?",
    options: ["₹2,00,000", "₹2,16,000", "₹2,10,000", "₹2,25,000"],
    answer: 1,
    ...META_23OS3,
    headingId: "data-interpretation",
    topic: "Pie Chart",
    diagram: SVG_23OS3_Q3,
    explanation:
      "**Concept / Formula:** Find Online Tutors' initial investment ($15\\%$) and apply a $20\\%$ increase.\n**Step-by-Step Calculation:**\n- Initial Online Tutors $= 15\\%\\text{ of }12,00,000 = ₹1,80,000$.\n- New amount = 1$,80,000 \\times 1.20 = ₹2,16,000$.\n**Final Answer:** $₹2,16,000$.",
  },
  {
    questionId: "23OS3.Q4",
    question:
      "A triangle ABC has its vertices at $A(1, 1)$, $B(5, 1)$, and $C(3, 1 + 2\\sqrt{3})$. If a point P within the triangle is such that its perpendicular distance to AB, BC, and CA are all equal, which of the following is true about point P?",
    options: [
      "P is the centroid of triangle ABC.",
      "P is the orthocenter of triangle ABC, and it lies on the line $x = 3$.",
      "P is the circumcenter of triangle ABC, and it is located outside the triangle.",
      "P is the incenter of triangle ABC, and triangle ABC is equilateral.",
    ],
    answer: 3,
    ...META_23OS3,
    headingId: "algebra",
    topic: "Coordinate Geometry",
    explanation:
      "**Concept / Formula:** A point equidistant from all three sides of a triangle is its incenter; compute side lengths using the distance formula.\n**Step-by-Step Calculation:**\n- $AB = 5 - 1 = 4$.\n- $AC = \\sqrt{(3 - 1)^2 + (2\\sqrt{3})^2} = \\sqrt{4 + 12} = 4$.\n- $BC = \\sqrt{(3 - 5)^2 + (2\\sqrt{3})^2} = \\sqrt{4 + 12} = 4$.\n- Thus $\\triangle ABC$ is equilateral, and P is its incenter.\n**Final Answer:** P is the incenter of triangle ABC, and triangle ABC is equilateral.",
  },
  {
    questionId: "23OS3.Q5",
    question:
      "A crane operator moves along two base edges of a cubical container (volume = $1000\\text{ m}^3$), then ascends vertically to the top. If speeds along the base are in the ratio $2:1$ and it takes 6 seconds to move along the slower side, and the crane ascends vertically at $0.5\\text{ m/s}$, what is the total distance and time?",
    options: ["30 m; 28 s", "30 m; 29 s", "32 m; 30 s", "34 m; 31 s"],
    answer: 1,
    ...META_23OS3,
    headingId: "mensuration",
    topic: "Cuboid",
    explanation:
      "**Concept / Formula:** Cube edge $a = \\sqrt[3]{\\text{Volume}}$; total distance $= 3a$ across three edges.\n**Step-by-Step Calculation:**\n- Edge $a = \\sqrt[3]{1000} = 10\\text{ m} \\Rightarrow \\text{total distance} = 10 + 10 + 10 = 30\\text{ m}$.\n- Slower base edge $= 6\\text{ s}$, faster base edge (speed $2\\times$) $= 3\\text{ s}$, vertical climb $= \\frac{10}{0.5} = 20\\text{ s}$.\n- Total time $= 6 + 3 + 20 = 29\\text{ s}$.\n**Final Answer:** $30\\text{ m}; 29\\text{ s}$.",
  },
  {
    questionId: "23OS3.Q6",
    question:
      "A group of workers working individually can complete the project in 60 days. On the first day, only one worker starts the work. Each subsequent day, one more worker joins the team. That is 1 worker on day 1, 2 workers on day 2, 3 workers on day 3, and so on. Assuming every worker contributes equally and continuously from the day they join, estimate in how many days will the project be completed?",
    options: ["10.5", "10", "9.5", "9"],
    answer: 0,
    ...META_23OS3,
    headingId: "arithmetic",
    topic: "Time & Work",
    explanation:
      "**Concept / Formula:** Total work $= 60\\text{ worker-days}$; total work done in $n$ days $= 1 + 2 + \\dots + n = \\frac{n(n + 1)}{2}$.\n**Step-by-Step Calculation:**\n- After $10$ days: $\\frac{10 \\times 11}{2} = 55\\text{ worker-days}$ completed.\n- On day 11, $11$ workers finish the remaining $5$ worker-days in $\\frac{5}{11} \\approx 0.45\\text{ day}$.\n- Total time = 10.45$ \\approx 10.5\\text{ days}$.\n**Final Answer:** $10.5$.",
  },
  {
    questionId: "23OS3.Q7",
    question:
      "If the base edge of a regular square pyramid is 8 cm and its height is 3 cm, what is the slant height?",
    options: ["5 cm", "$\\sqrt{73}\\text{ cm}$", "$\\sqrt{41}\\text{ cm}$", "$\\sqrt{7}\\text{ cm}$"],
    answer: 0,
    ...META_23OS3,
    headingId: "mensuration",
    topic: "Right Regular Pyramid",
    explanation:
      "**Concept / Formula:** Slant height $l = \\sqrt{h^2 + \\left(\\frac{a}{2}\\right)^2}$.\n**Step-by-Step Calculation:**\n- $l = \\sqrt{3^2 + 4^2} = 5\\text{ cm}$.\n**Final Answer:** $5\\text{ cm}$.",
  },
  {
    questionId: "23OS3.Q8",
    question:
      "A regular right pyramid has an equilateral triangle with 12 cm sides as its base. If each lateral edge is 13 cm long, what's the pyramid's volume?",
    options: ["$132\\sqrt{3}\\text{ cm}^3$", "$132\\text{ cm}^3$", "$102\\sqrt{13}\\text{ cm}^3$", "$15\\sqrt{3}\\text{ cm}^3$"],
    answer: 0,
    ...META_23OS3,
    headingId: "mensuration",
    topic: "Right Regular Pyramid",
    explanation:
      "**Concept / Formula:** Base circumradius $R = \\frac{a}{\\sqrt{3}}$, height $h = \\sqrt{e^2 - R^2}$, volume $= \\frac{1}{3} \\times \\frac{\\sqrt{3}}{4}a^2 \\times h$.\n**Step-by-Step Calculation:**\n- $R = \\frac{12}{\\sqrt{3}} = 4\\sqrt{3}\\text{ cm}$.\n- $h = \\sqrt{13^2 - (4\\sqrt{3})^2} = \\sqrt{169 - 48} = \\sqrt{121} = 11\\text{ cm}$.\n- $\\text{Volume} = \\frac{1}{3} \\times \\frac{\\sqrt{3}}{4}(144) \\times 11 = 12\\sqrt{3} \\times 11 = 132\\sqrt{3}\\text{ cm}^3$.\n**Final Answer:** $132\\sqrt{3}\\text{ cm}^3$.",
  },
  {
    questionId: "23OS3.Q9",
    question: "If $\\tan A + \\cot A = 2$, then $\\tan^2 A + \\cot^2 A = ?$",
    options: ["4", "5", "6", "2"],
    answer: 3,
    ...META_23OS3,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $\\tan^2 A + \\cot^2 A = (\\tan A + \\cot A)^2 - 2$.\n**Step-by-Step Calculation:**\n- $2^2 - 2 = 2$.\n**Final Answer:** $2$.",
  },
  {
    questionId: "23OS3.Q10",
    question: "What is the value of $\\sin^2 10^\\circ + \\sin^2 20^\\circ + \\sin^2 30^\\circ + \\dots + \\sin^2 80^\\circ$",
    options: ["1", "2", "3", "4"],
    answer: 3,
    ...META_23OS3,
    headingId: "trigonometry",
    topic: "Complementary Angles",
    explanation:
      "**Concept / Formula:** Pair complementary angles: $\\sin^2\\theta + \\sin^2(90^\\circ - \\theta) = \\sin^2\\theta + \\cos^2\\theta = 1$.\n**Step-by-Step Calculation:**\n- Four complementary pairs: $(10^\\circ, 80^\\circ), (20^\\circ, 70^\\circ), (30^\\circ, 60^\\circ), (40^\\circ, 50^\\circ)$.\n- Sum $= 1 + 1 + 1 + 1 = 4$.\n**Final Answer:** $4$.",
  },
  {
    questionId: "23OS3.Q11",
    question:
      "The given bar graph illustrates Website Traffic Sources (Desktop vs. Mobile). Answer the following questions based on this bar graph.\nThe website's total visitors from all sources (desktop + mobile) is 1,230,000. Given the data in the bar graph, calculate the exact number of visitors from Organic Search (both desktop and mobile). If 5% of the Organic Search visitors bounce off the website immediately, how many visitors remain engaged? Round your answer to the nearest whole number.",
    options: ["558000", "561000", "570,000", "579000"],
    answer: 2,
    ...META_23OS3,
    headingId: "data-interpretation",
    topic: "Bar Graph",
    diagram: SVG_23OS3_Q11,
    explanation:
      "**Concept / Formula:** Read Organic Search bars directly from the graph (in '000s), sum them, and keep $95\\%$ after a $5\\%$ bounce rate.\n**Step-by-Step Calculation:**\n- Organic Search $= 250\\text{k (Desktop)} + 350\\text{k (Mobile)} = 600\\text{k} = 600,000$.\n- Engaged visitors $= 600,000 \\times (1 - 0.05) = 600,000 \\times 0.95 = 570,000$.\n**Final Answer:** $570,000$.",
  },
  {
    questionId: "23OS3.Q12",
    question:
      "From the top of a lighthouse of height 100 m, the angle of depression of a ship is $45^\\circ$. How far is the ship from the lighthouse base?",
    options: ["100m", "200m", "150m", "250m"],
    answer: 0,
    ...META_23OS3,
    headingId: "trigonometry",
    topic: "Heights & Distances",
    explanation:
      "**Concept / Formula:** At $45^\\circ$, horizontal distance equals height.\n**Step-by-Step Calculation:**\n- Distance = 100$ \\cot 45^\\circ = 100\\text{ m}$.\n**Final Answer:** $100\\text{ m}$.",
  },
  {
    questionId: "23OS3.Q13",
    question: "The lines :\n$L_1 = 2x + 1$ and $L_2 = 2x - 3$ are:",
    options: ["Parallel", "Perpendicular", "Coincident", "Intersecting at one point"],
    answer: 0,
    ...META_23OS3,
    headingId: "algebra",
    topic: "Coordinate Geometry",
    explanation:
      "**Concept / Formula:** Compare slopes $m_1, m_2$ and y-intercepts $c_1, c_2$ in $y = mx + c$.\n**Step-by-Step Calculation:**\n- $m_1 = m_2 = 2$ and $c_1 = 1 \\neq -3 = c_2$, so the lines are distinct and parallel.\n**Final Answer:** Parallel.",
  },
  {
    questionId: "23OS3.Q14",
    question: "What is the value of $(x + 2)^3 - (x - 2)^3$?",
    options: ["$24x^2 + 18$", "$12x^2 + 16$", "$24x^2 - 16$", "$24x^2$"],
    answer: 1,
    ...META_23OS3,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $(x + a)^3 - (x - a)^3 = 2\\left(3x^2 a + a^3\\right)$.\n**Step-by-Step Calculation:**\n- With $a = 2 : 2\\left(3x^2(2) + 8\\right) = 12x^2 + 16$.\n**Final Answer:** $12x^2 + 16$.",
  },
  {
    questionId: "23OS3.Q15",
    question: "Find the value of $(3x + 2y)^2 - (3x - 2y)^2$.",
    options: ["12xy", "24xy", "6xy", "36xy"],
    answer: 1,
    ...META_23OS3,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $(A + B)^2 - (A - B)^2 = 4AB$.\n**Step-by-Step Calculation:**\n- $4(3x)(2y) = 24xy$.\n**Final Answer:** $24xy$.",
  },
  {
    questionId: "23OS3.Q16",
    question:
      "A 25-litre solution contains acid and water in the ratio 3:2.\nHow much acid must be added to make the ratio 4:1?",
    options: ["10 litres", "15 litres", "18 litres", "25 litres"],
    answer: 3,
    ...META_23OS3,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Water quantity stays constant while only acid is added.\n**Step-by-Step Calculation:**\n- Initial: Acid $= 15\\text{ L}$, Water $= 10\\text{ L}$.\n- For new ratio $4 : 1$ with $10\\text{ L}$water, required acid $= 4 \\times 10 = 40\\text{ L}$.\n- Acid to add $= 40 - 15 = 25\\text{ litres}$.\n**Final Answer:** $25\\text{ litres}$.",
  },
  {
    questionId: "23OS3.Q17",
    question:
      "The length of a chord is 24 cm and the radius of the circle is 13 cm.\nFind the distance of the chord from the centre.",
    options: ["7 cm", "6 cm", "9 cm", "5 cm"],
    answer: 3,
    ...META_23OS3,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** Use the $(5, 12, 13)$ Pythagorean triplet with half-chord $= 12\\text{ cm}$.\n**Step-by-Step Calculation:**\n- $d = \\sqrt{13^2 - 12^2} = 5\\text{ cm}$.\n**Final Answer:** $5\\text{ cm}$.",
  },
  {
    questionId: "23OS3.Q18",
    question:
      "Calculate the curved surface area (in square centimetres) of a cylinder with radius 3.5 cm and height 12 cm.\n(Use $\\pi = \\frac{22}{7}$)",
    options: ["270", "268", "264", "277"],
    answer: 2,
    ...META_23OS3,
    headingId: "mensuration",
    topic: "Cylinder",
    explanation:
      "**Concept / Formula:** $\\text{CSA} = 2\\pi r h$.\n**Step-by-Step Calculation:**\n- $\\text{CSA} = 2 \\times \\frac{22}{7} \\times 3.5 \\times 12 = 22 \\times 12 = 264\\text{ cm}^2$.\n**Final Answer:** $264$.",
  },
  {
    questionId: "23OS3.Q19",
    question: "The decimal $0.333..$ (with 3 repeating) can be written as which fraction?",
    options: ["$\\frac{3}{10}$", "$\\frac{1}{3}$", "$\\frac{3}{12}$", "$\\frac{1}{9}$"],
    answer: 1,
    ...META_23OS3,
    headingId: "number-system",
    topic: "Decimals",
    explanation:
      "**Concept / Formula:** $0.\\overline{a} = \\frac{a}{9}$.\n**Step-by-Step Calculation:**\n- $0.\\overline{3} = \\frac{3}{9} = \\frac{1}{3}$.\n**Final Answer:** $1/3$.",
  },
  {
    questionId: "23OS3.Q20",
    question: "If $\\tan\\theta = 1$, find $\\sec^2\\theta$.",
    options: ["2", "0", "1", "3"],
    answer: 0,
    ...META_23OS3,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $\\sec^2\\theta = 1 + \\tan^2\\theta$.\n**Step-by-Step Calculation:**\n- $\\sec^2\\theta = 1 + 1^2 = 2$.\n**Final Answer:** $2$.",
  },
  {
    questionId: "23OS3.Q21",
    question:
      "A farmer wants to fence a square plot whose area is 1225 square metres.\nWhat will be the length of each side of the plot?",
    options: ["30 metres", "45 metres", "35 metres", "40 metres"],
    answer: 2,
    ...META_23OS3,
    headingId: "mensuration",
    topic: "Square",
    explanation:
      "**Concept / Formula:** $\\text{Side} = \\sqrt{\\text{Area}}$. Trick for numbers ending in 25: $(n5)^2 = n(n+1)25$.\n**Step-by-Step Calculation:**\n- $12 = 3 \\times 4 \\Rightarrow \\sqrt{1225} = 35\\text{ metres}$.\n**Final Answer:** $35\\text{ metres}$.",
  },
  {
    questionId: "23OS3.Q22",
    question:
      "Two pipes, A and B, can fill a tank in 1 and 3 hours, respectively.\nIf both pipes are opened together, how long will it take to fill the tank?",
    options: ["50 minutes", "40 minutes", "35 minutes", "45 minutes"],
    answer: 3,
    ...META_23OS3,
    headingId: "arithmetic",
    topic: "Pipes, Cistern, Race",
    explanation:
      "**Concept / Formula:** Combined time $= \\frac{A \\times B}{A + B}$.\n**Step-by-Step Calculation:**\n- $\\text{Time} = \\frac{1 \\times 3}{1 + 3} = \\frac{3}{4}\\text{ hour} = 45\\text{ minutes}$.\n**Final Answer:** $45\\text{ minutes}$.",
  },
  {
    questionId: "23OS3.Q23",
    question:
      "The lateral surface area of a right prism is $180\\text{ cm}^2$. If the perimeter of the base is 30 cm, find its height.",
    options: ["5cm", "6cm", "7cm", "8cm"],
    answer: 1,
    ...META_23OS3,
    headingId: "mensuration",
    topic: "Right Prism",
    explanation:
      "**Concept / Formula:** $\\text{LSA} = \\text{Base Perimeter} \\times h$.\n**Step-by-Step Calculation:**\n- $h = \\frac{180}{30} = 6\\text{ cm}$.\n**Final Answer:** $6\\text{ cm}$.",
  },
  {
    questionId: "23OS3.Q24",
    question:
      "This histogram represents the weights (in kg) of 45 people in a fitness club.\nWhat percentage of people weigh between 55 and 65 kg?",
    options: ["37.8%", "40%", "44.5%", "50%"],
    answer: 0,
    ...META_23OS3,
    headingId: "data-interpretation",
    topic: "Histogram",
    diagram: SVG_23OS3_WEIGHTS,
    explanation:
      "**Concept / Formula:** Add frequencies for `55-60` and `60-65` and divide by 45.\n**Step-by-Step Calculation:**\n- Count in 55–65 kg $= 10 + 7 = 17$.\n- Percentage $= \\frac{17}{45} \\times 100\\% = 37.78\\% \\approx 37.8\\%$.\n**Final Answer:** $37.8\\%$.",
  },
  {
    questionId: "23OS3.Q25",
    question:
      "This histogram represents the weights (in kg) of 45 people in a fitness club.\nWhat is the approximate mid-point of the class interval with the least number of people?",
    options: ["42.5", "67.5", "62.5", "72.5"],
    answer: 1,
    ...META_23OS3,
    headingId: "data-interpretation",
    topic: "Histogram",
    diagram: SVG_23OS3_WEIGHTS,
    explanation:
      "**Concept / Formula:** Find the shortest bar and compute its class midpoint.\n**Step-by-Step Calculation:**\n- Least frequency is $3$ in the `65-70` interval.\n- Midpoint $= \\frac{65 + 70}{2} = 67.5$.\n**Final Answer:** $67.5$.",
  },
];

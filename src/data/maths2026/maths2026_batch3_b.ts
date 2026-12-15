import type { Raw2026QuestionInput } from "../../types/question";
import {
  buildBarGraphSvg,
  buildFrequencyPolygonSvg,
  buildHistogramSvg,
  buildPieChartSvg,
} from "./maths2026_di_charts";

/**
 * SSC CGL 2026 Tier 1 — Quantitative Aptitude (Maths)
 * Batch 3B:
 *   - 16 Oct 2026 • 01:30 PM (Shift-2) [16OS2]: Q1–Q25 (25 Qs)
 *   - 16 Oct 2026 • 05:00 PM (Shift-3) [16OS3]: Q1–Q25 (25 Qs)
 *   - 22 Oct 2026 • 10:00 AM (Shift-1) [22OS1]: Q1–Q25 (25 Qs)
 *   - 22 Oct 2026 • 01:30 PM (Shift-2) [22OS2]: Q1–Q25 (25 Qs)
 * Total: 100 verified questions.
 */

const META_16OS2 = {
  shiftCode: "16OS2",
  shiftLabel: "16 Oct Shift 2",
  examDateLabel: "16 Oct 2026 • 01:30 PM (Shift-2)",
};
const META_16OS3 = {
  shiftCode: "16OS3",
  shiftLabel: "16 Oct Shift 3",
  examDateLabel: "16 Oct 2026 • 05:00 PM (Shift-3)",
};
const META_22OS1 = {
  shiftCode: "22OS1",
  shiftLabel: "22 Oct Shift 1",
  examDateLabel: "22 Oct 2026 • 10:00 AM (Shift-1)",
};
const META_22OS2 = {
  shiftCode: "22OS2",
  shiftLabel: "22 Oct Shift 2",
  examDateLabel: "22 Oct 2026 • 01:30 PM (Shift-2)",
};

const SVG_16OS3_SALARIES = buildHistogramSvg({
  title: "Salary (INR '000s)",
  xLabel: "Salary Range (INR '000s)",
  yLabel: "Number of Employees",
  bars: [
    { label: "200 - 299", value: 10 },
    { label: "300 - 399", value: 25 },
    { label: "400 - 499", value: 35 },
    { label: "500 - 599", value: 20 },
    { label: "600 - 699", value: 10 },
    { label: "700 - 799", value: 5 },
  ],
  yMax: 40,
  yStep: 5,
  barColor: "#475569",
  hideValues: true,
});

const SVG_22OS2_Q1 = buildFrequencyPolygonSvg({
  title: "Number of Students (Frequency)",
  xLabel: "Math Test Score",
  yLabel: "Number of Students (Frequency)",
  points: [
    { label: "0 - 15", value: 2 },
    { label: "15 - 30", value: 5 },
    { label: "30 - 45", value: 10 },
    { label: "45 - 60", value: 18 },
    { label: "60 - 75", value: 15 },
    { label: "75 - 90", value: 7 },
    { label: "90 - 100", value: 3 },
  ],
  yMax: 20,
  yStep: 2,
  hideValues: true,
});

const SVG_22OS2_Q14 = buildPieChartSvg({
  title: "Staff Share (%)",
  slices: [
    { label: "Engineering", value: 35 },
    { label: "Sales", value: 25 },
    { label: "Marketing", value: 15 },
    { label: "HR", value: 10 },
    { label: "Operations", value: 15 },
  ],
});

const SVG_22OS2_Q22 = buildBarGraphSvg({
  title: "Coordination Errors vs Number of Participants",
  xLabel: "Coordination Errors",
  yLabel: "Number of Participants",
  bars: [
    { label: "0", value: 8 },
    { label: "1", value: 15 },
    { label: "2", value: 22 },
    { label: "3", value: 30 },
    { label: "4", value: 17 },
    { label: "5", value: 8 },
  ],
  yMax: 35,
  yStep: 5,
  barColor: "#64748b",
});

export const MATHS_2026_BATCH_3B: Raw2026QuestionInput[] = [
  // =========================================================================
  // 16 Oct 2026 • 01:30 PM (Shift-2) [16OS2] — Q1 to Q25
  // =========================================================================
  {
    questionId: "16OS2.Q1",
    question:
      "If a nine-digit number $489x6378y$ is divisible by 72, then the value of $\\sqrt{8x + 6y}$ will be:",
    options: ["8", "4", "6", "2"],
    answer: 0,
    ...META_16OS2,
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    explanation:
      "**Concept / Formula:** Divisibility by $72 $= 8 \\times 9 : last 3 digits$78y$ divisible by $8$ and sum of digits divisible by $9$.\n**Step-by-Step Calculation:**\n- $784 \\div 8 = 98 \\Rightarrow y = 4$.\n- Digit sum $= 4 + 8 + 9 + x + 6 + 3 + 7 + 8 + 4 = 49 + x$. Next multiple of $9$ is $54 \\Rightarrow x = 5$.\n- $\\sqrt{8(5) + 6(4)} = \\sqrt{40 + 24} = \\sqrt{64} = 8$.\n**Final Answer:** $8$.",
  },
  {
    questionId: "16OS2.Q2",
    question: "Convert $3\\pi$ radians to degrees.",
    options: ["$540^\\circ$", "$50^\\circ$", "$510^\\circ$", "$70^\\circ$"],
    answer: 0,
    ...META_16OS2,
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    explanation:
      "**Concept / Formula:** $\\text{Degrees} = \\text{Radians} \\times \\frac{180^\\circ}{\\pi}$.\n**Step-by-Step Calculation:**\n- $3\\pi \\times \\frac{180^\\circ}{\\pi} = 540^\\circ$.\n**Final Answer:** $540^\\circ$.",
  },
  {
    questionId: "16OS2.Q3",
    question: "If $\\tan\\theta + \\cot\\theta = 2$, then what is the value of $\\tan^2\\theta + \\cot^2\\theta$?",
    options: ["2", "4", "6", "8"],
    answer: 0,
    ...META_16OS2,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $\\tan\\theta + \\cot\\theta = 2 \\Rightarrow \\tan\\theta = \\cot\\theta = 1$, or use $k^2 - 2$.\n**Step-by-Step Calculation:**\n- $\\tan^2\\theta + \\cot^2\\theta = 2^2 - 2 = 2$.\n**Final Answer:** $2$.",
  },
  {
    questionId: "16OS2.Q4",
    question:
      "The total surface area of a cone is $616\\text{ cm}^2$, and its radius is 7 cm. Find the height of the cone.",
    options: ["15 cm", "19.8 cm", "20.50 cm", "24.6 cm"],
    answer: 1,
    ...META_16OS2,
    headingId: "mensuration",
    topic: "Cone",
    explanation:
      "**Concept / Formula:** $\\text{TSA} = \\pi r(l + r)$ and $h = \\sqrt{l^2 - r^2}$.\n**Step-by-Step Calculation:**\n- $\\frac{22}{7} \\times 7 \\times (l + 7) = 616 \\Rightarrow l + 7 = \\frac{616}{22} = 28 \\Rightarrow l = 21\\text{ cm}$.\n- $h = \\sqrt{21^2 - 7^2} = \\sqrt{441 - 49} = \\sqrt{392} = 14\\sqrt{2} \\approx 19.8\\text{ cm}$.\n**Final Answer:** $19.8\\text{ cm}$.",
  },
  {
    questionId: "16OS2.Q5",
    question: "If $a : b : c = 3 : 4 : 5$ and $a + 2b + c = 48$, find the value of $c$.",
    options: ["10", "12", "15", "18"],
    answer: 2,
    ...META_16OS2,
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    explanation:
      "**Concept / Formula:** Set $a = 3k, b = 4k, c = 5k$.\n**Step-by-Step Calculation:**\n- $3k + 2(4k) + 5k = 16k = 48 \\Rightarrow k = 3$.\n- $c = 5k = 5 \\times 3 = 15$.\n**Final Answer:** $15$.",
  },
  {
    questionId: "16OS2.Q6",
    question:
      "Sixty per cent of Anil's monthly income is equal to seventy-five per cent of Sunil's monthly income. If Anil's income is reduced by ₹300 while Sunil's income remains unchanged, the ratio of their new incomes becomes 7: 6. Find Sunil's monthly income.",
    options: ["₹2900", "₹5000", "₹3600", "₹4200"],
    answer: 2,
    ...META_16OS2,
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    explanation:
      "**Concept / Formula:** Convert the percentage equality into an income ratio.\n**Step-by-Step Calculation:**\n- $0.60A = 0.75S \\Rightarrow \\frac{A}{S} = \\frac{75}{60} = \\frac{5}{4}$. Let $A = 5x, S = 4x$.\n- $\\frac{5x - 300}{4x} = \\frac{7}{6} \\Rightarrow 30x - 1800 = 28x \\Rightarrow 2x = 1800 \\Rightarrow x = 900$.\n- Sunil's income $= 4x = 4 \\times 900 = ₹3600$.\n**Final Answer:** $₹3600$.",
  },
  {
    questionId: "16OS2.Q7",
    question:
      "Determine the number of integers between 200 and 600 that are divisible by both 5 and 7.",
    options: ["10", "11", "12", "13"],
    answer: 2,
    ...META_16OS2,
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    explanation:
      "**Concept / Formula:** Divisible by both 5 and 7 means divisible by $\\text{LCM}(5, 7) = 35$.\n**Step-by-Step Calculation:**\n- First multiple $> 200 : 35 \\times 6 = 210$.\n- Last multiple $< 600 : 35 \\times 17 = 595$.\n- Count $= 17 - 6 + 1 = 12$.\n**Final Answer:** $12$.",
  },
  {
    questionId: "16OS2.Q8",
    question:
      "A certain sum of money amounts to ₹5,832 in 2 years at 8% per annum compound interest. Find the principal.",
    options: ["₹4000", "₹4700", "₹5000", "₹5500"],
    answer: 2,
    ...META_16OS2,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** $A = P\\left(1 + \\frac{r}{100}\\right)^2$, with $8\\% = \\frac{2}{25} \\Rightarrow$ factor $\\frac{27}{25}$.\n**Step-by-Step Calculation:**\n- $P \\times \\left(\\frac{27}{25}\\right)^2 = 5832 \\Rightarrow P \\times \\frac{729}{625} = 5832$.\n- Since $729 \\times 8 = 5832$, $P = 8 \\times 625 = ₹5000$.\n**Final Answer:** $₹5000$.",
  },
  {
    questionId: "16OS2.Q9",
    question:
      "A tower of height 210 m observes two points on the same line at angles of depression $30^\\circ$ and $60^\\circ$. Find the approximate distance between the points. (Use $\\sqrt{3}=1.732$)",
    options: ["248 m", "252 m", "242 m", "239 m"],
    answer: 2,
    ...META_16OS2,
    headingId: "trigonometry",
    topic: "Heights & Distances",
    explanation:
      "**Concept / Formula:** Distance between the two points $= h(\\cot 30^\\circ - \\cot 60^\\circ)$.\n**Step-by-Step Calculation:**\n- $d = 210\\left(\\sqrt{3} - \\frac{1}{\\sqrt{3}}\\right) = 210 \\times \\frac{2}{\\sqrt{3}} = 140\\sqrt{3}$.\n- $d = 140 \\times 1.732 = 242.48\\text{ m} \\approx 242\\text{ m}$.\n**Final Answer:** $242\\text{ m}$.",
  },
  {
    questionId: "16OS2.Q10",
    question:
      "A rhombus has a perimeter of 52 cm, and one of its diagonals measures 10 cm. Calculate the area of the rhombus.",
    options: ["$120\\text{ cm}^2$", "$130\\text{ cm}^2$", "$240\\text{ cm}^2$", "$260\\text{ cm}^2$"],
    answer: 0,
    ...META_16OS2,
    headingId: "geometry",
    topic: "Quadrilaterals",
    explanation:
      "**Concept / Formula:** Diagonals of a rhombus bisect each other at $90^\\circ$; use triplet $(5, 12, 13)$.\n**Step-by-Step Calculation:**\n- Side $= \\frac{52}{4} = 13\\text{ cm}$, half of $d_1 = 5\\text{ cm} \\Rightarrow$ half of $d_2 = 12\\text{ cm} \\Rightarrow d_2 = 24\\text{ cm}$.\n- $\\text{Area} = \\frac{1}{2} \\times 10 \\times 24 = 120\\text{ cm}^2$.\n**Final Answer:** $120\\text{ cm}^2$.",
  },
  {
    questionId: "16OS2.Q11",
    question: "Find the value of $\\sqrt{5 - 2\\sqrt{6}} - \\frac{1}{\\sqrt{5 - 2\\sqrt{6}}}$.",
    options: ["$-2\\sqrt{2}$", "$2\\sqrt{2}$", "$-2\\sqrt{3}$", "$2\\sqrt{3}$"],
    answer: 0,
    ...META_16OS2,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Simplify $\\sqrt{(a+b) - 2\\sqrt{ab}} = \\sqrt{a} - \\sqrt{b}$ ($a > b$).\n**Step-by-Step Calculation:**\n- $\\sqrt{5 - 2\\sqrt{6}} = \\sqrt{3} - \\sqrt{2}$, and its reciprocal is $\\sqrt{3} + \\sqrt{2}$.\n- $(\\sqrt{3} - \\sqrt{2}) - (\\sqrt{3} + \\sqrt{2}) = -2\\sqrt{2}$.\n**Final Answer:** $-2\\sqrt{2}$.",
  },
  {
    questionId: "16OS2.Q12",
    question: "Find the value of $\\sqrt{15 - 2\\sqrt{56}} - \\frac{1}{\\sqrt{15 - 2\\sqrt{56}}}$.",
    options: ["$-2\\sqrt{7}$", "$2\\sqrt{7}$", "$-2\\sqrt{8}$", "$2\\sqrt{8}$"],
    answer: 0,
    ...META_16OS2,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Notice $8 + 7 = 15$ and $8 \\times 7 = 56$.\n**Step-by-Step Calculation:**\n- $\\sqrt{15 - 2\\sqrt{56}} = \\sqrt{8} - \\sqrt{7}$, and its reciprocal is $\\sqrt{8} + \\sqrt{7}$.\n- $(\\sqrt{8} - \\sqrt{7}) - (\\sqrt{8} + \\sqrt{7}) = -2\\sqrt{7}$.\n**Final Answer:** $-2\\sqrt{7}$.",
  },
  {
    questionId: "16OS2.Q13",
    question:
      "A hemisphere is carved out of a wooden block of side 14 cm. What is the maximum possible surface area of the resulting solid?",
    options: ["$1176\\text{ cm}^2$", "$1330\\text{ cm}^2$", "$1078\\text{ cm}^2$", "$1232\\text{ cm}^2$"],
    answer: 1,
    ...META_16OS2,
    headingId: "mensuration",
    topic: "Hemisphere",
    explanation:
      "**Concept / Formula:** Maximum hemisphere has diameter $= a = 14\\text{ cm}$ ($r = 7\\text{ cm}$). $\\text{SA} = 6a^2 - \\pi r^2 + 2\\pi r^2 = 6a^2 + \\pi r^2$.\n**Step-by-Step Calculation:**\n- $\\text{SA} = 6(14)^2 + \\frac{22}{7}(7)^2 = 1176 + 154 = 1330\\text{ cm}^2$.\n**Final Answer:** $1330\\text{ cm}^2$.",
  },
  {
    questionId: "16OS2.Q14",
    question:
      "A chord of length 12 cm is at a distance of 8 cm from the center of a circle. What is the radius of the circle?",
    options: ["5 cm", "8 cm", "10 cm", "12 cm"],
    answer: 2,
    ...META_16OS2,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** Use Pythagoras with half-chord and perpendicular distance ($6, 8, 10$ triplet).\n**Step-by-Step Calculation:**\n- $r = \\sqrt{6^2 + 8^2} = \\sqrt{36 + 64} = 10\\text{ cm}$.\n**Final Answer:** $10\\text{ cm}$.",
  },
  {
    questionId: "16OS2.Q15",
    question:
      "Let $f : \\mathbb{Q} \\to \\mathbb{Q}$ be a field automorphism. How many such automorphisms exist?",
    options: [
      "Uncountably many",
      "Exactly 2 (identity and negation)",
      "Exactly 1 (the identity)",
      "Countably infinitely many",
    ],
    answer: 2,
    ...META_16OS2,
    headingId: "set-theory-higher-math",
    topic: "Abstract Algebra & Field Theory",
    explanation:
      "**Concept / Formula:** Any field automorphism maps the multiplicative identity $1$ to $1$ ($f(1) = 1$) and preserves addition and division.\n**Step-by-Step Calculation:**\n- $f(n) = n \\cdot f(1) = n$ for all integers $n$, and $f\\left(\\frac{p}{q}\\right) = \\frac{f(p)}{f(q)} = \\frac{p}{q}$ for all rationals.\n- Thus $f(x) = x$ is the unique field automorphism on $\\mathbb{Q}$.\n**Final Answer:** Exactly 1 (the identity).",
  },
  {
    questionId: "16OS2.Q16",
    question: "What is the difference between the squares of the consecutive numbers 51 and 50?",
    options: ["99", "100", "101", "111"],
    answer: 2,
    ...META_16OS2,
    headingId: "number-system",
    topic: "Squares & Cubes",
    explanation:
      "**Concept / Formula:** $(n + 1)^2 - n^2 = (n + 1) + n$.\n**Step-by-Step Calculation:**\n- $51^2 - 50^2 = 51 + 50 = 101$.\n**Final Answer:** $101$.",
  },
  {
    questionId: "16OS2.Q17",
    question:
      "A textile trader borrowed ₹1,25,000 and agreed to repay the loan under simple interest terms. After 4 years, he repaid ₹1,65,000. If he had borrowed ₹2,00,000 at the same rate for 7 years, calculate the amount he would have repaid.",
    options: ["₹3,12,000", "₹3,55,000", "₹3,88,000", "₹3,19,000"],
    answer: 0,
    ...META_16OS2,
    headingId: "arithmetic",
    topic: "Simple Interest",
    explanation:
      "**Concept / Formula:** Find the annual rate $R$ from the first loan, then apply $A = P\\left(1 + \\frac{RT}{100}\\right)$.\n**Step-by-Step Calculation:**\n- 4-year SI = 1$,65,000 - 1,25,000 = ₹40,000 \\Rightarrow ₹10,000/\\text{yr}$.\n- $R = \\frac{10,000}{1,25,000} \\times 100\\% = 8\\%$ p.a.\n- For 7 years at $8\\%$: interest $= 56\\%$, so Amount = 2$,00,000 \\times 1.56 = ₹3,12,000$.\n**Final Answer:** $₹3,12,000$.",
  },
  {
    questionId: "16OS2.Q18",
    question:
      "If $\\sec^2 x + \\operatorname{cosec}^2 x = 4$, what is the value of $\\sin x \\cos x$? (Assume $x$ is an acute angle.)",
    options: ["$\\frac{1}{4}$", "$\\frac{1}{2}$", "1", "2"],
    answer: 1,
    ...META_16OS2,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $\\sec^2 x + \\operatorname{cosec}^2 x = \\sec^2 x \\cdot \\operatorname{cosec}^2 x = \\frac{1}{\\sin^2 x \\cos^2 x}$.\n**Step-by-Step Calculation:**\n- $\\frac{1}{\\sin^2 x \\cos^2 x} = 4 \\Rightarrow \\sin^2 x \\cos^2 x = \\frac{1}{4}$.\n- Since $x$ is acute, $\\sin x \\cos x = \\frac{1}{2}$.\n**Final Answer:** $\\frac{1}{2}$.",
  },
  {
    questionId: "16OS2.Q19",
    question:
      "Mechanics X, Y and Z can assemble an engine alone in 15 days, 20 days and 30 days, respectively. A floor supervisor D does no physical assembling. However, due to her expertise, X's efficiency increases by 20%, that of Y increases by 25% and that of Z increases by 50%, whenever D supervises them individually. D can supervise only one person at a time, but all the three mechanics work simultaneously from start to end. Find out who should D supervise so that the assembling gets completed in the absolute minimum number of days and find the time required in that case, respectively.",
    options: [
      "D should supervise X; 5 days",
      "D should supervise Y; 6 days",
      "D should supervise Z; 6 days",
      "D can supervise any of the three; 4 days",
    ],
    answer: 2,
    ...META_16OS2,
    headingId: "arithmetic",
    topic: "Time & Work",
    explanation:
      "**Concept / Formula:** Choose total work $= \\text{LCM}(15, 20, 30) = 60\\text{ units}$ and maximize the absolute efficiency gain.\n**Step-by-Step Calculation:**\n- Base rates: $X = 4$, $Y = 3$, $Z = 2$ (sum $= 9\\text{ units/day}$).\n- Gains: $+20\\%\\text{ of }4 = 0.8$; $+25\\%\\text{ of }3 = 0.75$; $+50\\%\\text{ of }2 = 1.0$.\n- Supervising Z gives maximum combined rate $= 9 + 1.0 = 10\\text{ units/day}$.\n- Minimum days $= \\frac{60}{10} = 6\\text{ days}$.\n**Final Answer:** D should supervise Z; 6 days.",
  },
  {
    questionId: "16OS2.Q20",
    question:
      "If the radii of two circles are in the ratio 2:3 and arcs of equal length on them subtend angles $\\theta_1$ and $\\theta_2$ at their centers, find $\\frac{\\theta_1}{\\theta_2}$.",
    options: ["$\\frac{3}{2}$", "$\\frac{2}{3}$", "1", "$\\frac{4}{9}$"],
    answer: 0,
    ...META_16OS2,
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    explanation:
      "**Concept / Formula:** Arc length $s = r\\theta \\Rightarrow r_1\\theta_1 = r_2\\theta_2$.\n**Step-by-Step Calculation:**\n- $\\frac{\\theta_1}{\\theta_2} = \\frac{r_2}{r_1} = \\frac{3}{2}$.\n**Final Answer:** $\\frac{3}{2}$.",
  },
  {
    questionId: "16OS2.Q21",
    question: "If $A + B = 90^\\circ$, what is $\\tan A \\cdot \\tan B$ equal to?",
    options: ["2", "0", "1", "$\\cot^2 A$"],
    answer: 2,
    ...META_16OS2,
    headingId: "trigonometry",
    topic: "Complementary Angles",
    explanation:
      "**Concept / Formula:** Since $B = 90^\\circ - A$, $\\tan B = \\cot A$.\n**Step-by-Step Calculation:**\n- $\\tan A \\cdot \\tan B = \\tan A \\cdot \\cot A = 1$.\n**Final Answer:** $1$.",
  },
  {
    questionId: "16OS2.Q22",
    question: "If $x^2 + \\frac{1}{x^2} = 62$, what is the positive value of $x + \\frac{1}{x}$?",
    options: ["7", "8", "9", "10"],
    answer: 1,
    ...META_16OS2,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $\\left(x + \\frac{1}{x}\\right)^2 = x^2 + \\frac{1}{x^2} + 2$.\n**Step-by-Step Calculation:**\n- $x + \\frac{1}{x} = \\sqrt{62 + 2} = \\sqrt{64} = 8$.\n**Final Answer:** $8$.",
  },
  {
    questionId: "16OS2.Q23",
    question:
      "A circle is inscribed in a quadrilateral ABCD touching all its sides. If the line segments joining the center O to the vertices A and B form $\\triangle AOB$, and the consecutive angles satisfy ($\\angle C + \\angle D = 180^\\circ$) (a trapezium configuration), what is the measure of $\\angle AOB$?",
    options: ["$45^\\circ$", "$60^\\circ$", "$90^\\circ$", "$120^\\circ$"],
    answer: 2,
    ...META_16OS2,
    headingId: "geometry",
    topic: "Quadrilaterals",
    explanation:
      "**Concept / Formula:** $OA$ and $OB$ bisect $\\angle A$ and $\\angle B$ respectively.\n**Step-by-Step Calculation:**\n- Since $\\angle C + \\angle D = 180^\\circ$, $\\angle A + \\angle B = 360^\\circ - 180^\\circ = 180^\\circ$.\n- $\\angle OAB + \\angle OBA = \\frac{\\angle A + \\angle B}{2} = 90^\\circ$.\n- Hence $\\angle AOB = 180^\\circ - 90^\\circ = 90^\\circ$.\n**Final Answer:** $90^\\circ$.",
  },
  {
    questionId: "16OS2.Q24",
    question:
      "In $\\triangle ABC$, $AB = AC = 10\\text{ units}$ and $BC = 12\\text{ units}$. A line is drawn through the centroid G parallel to BC, meeting AB at P and AC at Q. Find the length of PQ.",
    options: ["6 units", "7 units", "8 units", "9 units"],
    answer: 2,
    ...META_16OS2,
    headingId: "geometry",
    topic: "Triangle",
    explanation:
      "**Concept / Formula:** The centroid divides the median from A in the ratio $2 : 1$, so by similarity $\\frac{PQ}{BC} = \\frac{2}{3}$.\n**Step-by-Step Calculation:**\n- $PQ = \\frac{2}{3} \\times BC = \\frac{2}{3} \\times 12 = 8\\text{ units}$.\n**Final Answer:** $8\\text{ units}$.",
  },
  {
    questionId: "16OS2.Q25",
    question:
      "Two coplanar circles with radii 2 cm and 5 cm have their centers 11 cm apart. How many common tangents can be drawn to these circles?",
    options: ["0", "1", "2", "4"],
    answer: 3,
    ...META_16OS2,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** Compare center distance $d$ with $r_1 + r_2$.\n**Step-by-Step Calculation:**\n- $r_1 + r_2 = 2 + 5 = 7\\text{ cm} < 11\\text{ cm} = d$.\n- Disjoint circles have 2 direct and 2 transverse common tangents $= 4$.\n**Final Answer:** $4$.",
  },

  // =========================================================================
  // 16 Oct 2026 • 05:00 PM (Shift-3) [16OS3] — Q1 to Q25
  // =========================================================================
  {
    questionId: "16OS3.Q1",
    question:
      "A jacket, originally priced at ₹5,000, is sold with a 20% discount. The shopkeeper then faces two possibilities with the money he receives:\nPossibility 1 (75% chance): He invests the money for 2 years at a 10% annual compound interest rate.\nPossibility 2 (25% chance): He uses the money for other purposes, and it doesn't earn any interest.\nConsidering these possibilities and their likelihood, what is the average amount of money the shopkeeper can expect to have after 2 years as a result of this jacket sale?",
    options: ["₹4,430", "₹4,730", "₹4,530", "₹4,630"],
    answer: 3,
    ...META_16OS3,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** Expected value $= P_1 A_1 + P_2 A_2$on the discounted sale proceeds.\n**Step-by-Step Calculation:**\n- Sale price $= 5000 \\times 0.80 = ₹4,000$.\n- Possibility 1 amount $= 4000 \\times (1.1)^2 = ₹4,840$; Possibility 2 amount $= ₹4,000$.\n- Expected amount = 0$.75(4840) + 0.25(4000) = 3630 + 1000 = ₹4,630$.\n**Final Answer:** $₹4,630$.",
  },
  {
    questionId: "16OS3.Q2",
    question:
      "In a right square pyramid, the length of a lateral edge is 20 cm. The height of the pyramid is 16 cm. Find the ratio of the slant height to the base side of the pyramid.",
    options: ["$\\sqrt{40}:16$", "$\\sqrt{41}:46$", "$\\sqrt{41}:6$", "$\\sqrt{41}:26$"],
    answer: 2,
    ...META_16OS3,
    headingId: "mensuration",
    topic: "Right Regular Pyramid",
    explanation:
      "**Concept / Formula:** Use the height, half-diagonal $\\frac{d}{2} = \\frac{a}{\\sqrt{2}}$, and lateral edge $e$ to find base side $a$, then slant height $l = \\sqrt{h^2 + (a/2)^2}$.\n**Step-by-Step Calculation:**\n- $\\frac{d}{2} = \\sqrt{20^2 - 16^2} = 12\\text{ cm} \\Rightarrow d = 24\\text{ cm} \\Rightarrow a = \\frac{24}{\\sqrt{2}} = 12\\sqrt{2}\\text{ cm}$.\n- $l = \\sqrt{16^2 + (6\\sqrt{2})^2} = \\sqrt{256 + 72} = \\sqrt{328} = 2\\sqrt{82}\\text{ cm}$.\n- Ratio $\\frac{l}{a} = \\frac{2\\sqrt{82}}{12\\sqrt{2}} = \\frac{\\sqrt{41}}{6} \\Rightarrow \\sqrt{41}:6$.\n**Final Answer:** $\\sqrt{41}:6$.",
  },
  {
    questionId: "16OS3.Q3",
    question:
      "A right prism with a pentagonal base has lateral surface area $900\\text{ cm}^2$. If the height is 15 cm, find the perimeter of the base.",
    options: ["55 cm", "60 cm", "57 cm", "69 cm"],
    answer: 1,
    ...META_16OS3,
    headingId: "mensuration",
    topic: "Right Prism",
    explanation:
      "**Concept / Formula:** $\\text{LSA} = \\text{Base Perimeter} \\times h$.\n**Step-by-Step Calculation:**\n- $\\text{Perimeter} = \\frac{900}{15} = 60\\text{ cm}$.\n**Final Answer:** $60\\text{ cm}$.",
  },
  {
    questionId: "16OS3.Q4",
    question:
      "The angle of elevation of the top of a tower from a point on the ground is $30^\\circ$. If the height of the tower is 50m. Determine the distance from the point to the base of the tower.",
    options: ["$25\\sqrt{3}\\text{ m}$", "$50\\sqrt{3}\\text{ m}$", "$\\frac{50}{\\sqrt{3}}$", "100 m"],
    answer: 1,
    ...META_16OS3,
    headingId: "trigonometry",
    topic: "Heights & Distances",
    explanation:
      "**Concept / Formula:** $\\tan 30^\\circ = \\frac{h}{d}$.\n**Step-by-Step Calculation:**\n- $d = h \\cot 30^\\circ = 50\\sqrt{3}\\text{ m}$.\n**Final Answer:** $50\\sqrt{3}\\text{ m}$.",
  },
  {
    questionId: "16OS3.Q5",
    question: "Find the x-intercept of the line $5x - 2y = 10$:",
    options: ["2", "3", "$-2$", "1"],
    answer: 0,
    ...META_16OS3,
    headingId: "algebra",
    topic: "Coordinate Geometry",
    explanation:
      "**Concept / Formula:** Set $y = 0$ to find the x-intercept.\n**Step-by-Step Calculation:**\n- $5x - 2(0) = 10 \\Rightarrow x = 2$.\n**Final Answer:** $2$.",
  },
  {
    questionId: "16OS3.Q6",
    question:
      "Given below is the distribution of annual salaries (in thousands of INR) for 105 employees at a medium-sized company, answer the following questions based on this histogram.\nWhat percentage of employees earn between ₹300,000 and ₹499,999?",
    options: ["50%", "60%", "57.14%", "80.67%"],
    answer: 2,
    ...META_16OS3,
    headingId: "data-interpretation",
    topic: "Histogram",
    diagram: SVG_16OS3_SALARIES,
    explanation:
      "**Concept / Formula:** Add frequencies for `300 - 399` and `400 - 499` and divide by 105.\n**Step-by-Step Calculation:**\n- Employees in ₹300k–₹499k $= 25 + 35 = 60$.\n- Percentage $= \\frac{60}{105} \\times 100\\% = \\frac{400}{7}\\% \\approx 57.14\\%$.\n**Final Answer:** $57.14\\%$.",
  },
  {
    questionId: "16OS3.Q7",
    question:
      "Given below is the distribution of annual salaries (in thousands of INR) for 100 employees at a medium-sized company,answer the following questions based on this histogram.\nIf 5 employees from the ₹400,000 - ₹499,999 range get promoted to the ₹500,000 - ₹599,999 range, what will be the new percentage of employees earning ₹500,000 or more?",
    options: ["32.38%", "35.71%", "38.1%", "40%"],
    answer: 2,
    ...META_16OS3,
    headingId: "data-interpretation",
    topic: "Histogram",
    diagram: SVG_16OS3_SALARIES,
    explanation:
      "**Concept / Formula:** Add the promoted employees to the $\\ge 500$ brackets and divide by the histogram's actual bar total ($10 + 25 + 35 + 20 + 10 + 5 = 105$, despite \"100\" in the official stem).\n**Step-by-Step Calculation:**\n- Initial count $\\ge 500 = 20 + 10 + 5 = 35$.\n- New count $\\ge 500 = 35 + 5 = 40$.\n- New percentage $= \\frac{40}{105} \\times 100\\% \\approx 38.1\\%$.\n**Final Answer:** $38.1\\%$.",
  },
  {
    questionId: "16OS3.Q8",
    question: "Given $(a + b)^2 = 25$ and $(a - b)^2 = 9$, find $a^2 - b^2$.",
    options: ["15", "12", "7", "10"],
    answer: 0,
    ...META_16OS3,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $a^2 - b^2 = (a + b)(a - b)$.\n**Step-by-Step Calculation:**\n- Taking positive roots: $a + b = 5$ and $a - b = 3$.\n- $a^2 - b^2 = 5 \\times 3 = 15$.\n**Final Answer:** $15$.",
  },
  {
    questionId: "16OS3.Q9",
    question: "If $(x + y)^3 = 27$ and $x - y = 1$, find the value of $xy$.",
    options: ["5", "4", "2", "3"],
    answer: 2,
    ...META_16OS3,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $4xy = (x + y)^2 - (x - y)^2$.\n**Step-by-Step Calculation:**\n- $x + y = \\sqrt[3]{27} = 3$.\n- $xy = \\frac{3^2 - 1^2}{4} = \\frac{8}{4} = 2$.\n**Final Answer:** $2$.",
  },
  {
    questionId: "16OS3.Q10",
    question:
      "A sum of ₹80,000 is invested at a compound interest rate of 7% per annum compounded quarterly.\nWhat is the amount after 1 year?",
    options: ["≈ ₹85,816.30", "≈ ₹85,600", "≈ ₹85,748.72", "≈ ₹85,900.62"],
    answer: 2,
    ...META_16OS3,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** Quarterly rate $= \\frac{7}{4}\\% = 1.75\\% = 0.0175$ for $n = 4$ quarters.\n**Step-by-Step Calculation:**\n- $A = 80000 \\times (1.0175)^4 \\approx 80000 \\times 1.071859 = ₹85,748.72$.\n**Final Answer:** $\\approx ₹85,748.72$.",
  },
  {
    questionId: "16OS3.Q11",
    question:
      "A chord of length 10 cm is 6 cm away from the centre of a circle.\nWhat is the radius of the circle?",
    options: ["$\\sqrt{62}\\text{ cm}$", "$\\sqrt{63}\\text{ cm}$", "$\\sqrt{65}\\text{ cm}$", "$\\sqrt{61}\\text{ cm}$"],
    answer: 3,
    ...META_16OS3,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** $r = \\sqrt{\\left(\\frac{\\text{chord}}{2}\\right)^2 + d^2}$.\n**Step-by-Step Calculation:**\n- $r = \\sqrt{5^2 + 6^2} = \\sqrt{25 + 36} = \\sqrt{61}\\text{ cm}$.\n**Final Answer:** $\\sqrt{61}\\text{ cm}$.",
  },
  {
    questionId: "16OS3.Q12",
    question:
      "The distance between the centroid and the circumcentre of an equilateral triangle with a side of 6 cm is:",
    options: ["0 cm", "3 cm", "6 cm", "9 cm"],
    answer: 0,
    ...META_16OS3,
    headingId: "geometry",
    topic: "Triangle",
    explanation:
      "**Concept / Formula:** In an equilateral triangle, the centroid, circumcentre, incentre, and orthocentre all coincide at the exact same point.\n**Step-by-Step Calculation:**\n- Distance $= 0\\text{ cm}$.\n**Final Answer:** $0\\text{ cm}$.",
  },
  {
    questionId: "16OS3.Q13",
    question: "A square pyramid has a base edge of 5 cm and a height of 8 cm.\nWhat is its volume in cubic cm?",
    options: ["62.67", "64.67", "68", "66.67"],
    answer: 3,
    ...META_16OS3,
    headingId: "mensuration",
    topic: "Right Regular Pyramid",
    explanation:
      "**Concept / Formula:** $V = \\frac{1}{3} \\times \\text{Base Area} \\times h$.\n**Step-by-Step Calculation:**\n- $V = \\frac{1}{3} \\times 5^2 \\times 8 = \\frac{200}{3} \\approx 66.67\\text{ cm}^3$.\n**Final Answer:** $66.67$.",
  },
  {
    questionId: "16OS3.Q14",
    question:
      "The radius of a cylinder is 10 cm and the height is 14 cm.\nFind the curved surface area in square centimetres.\n(Use $\\pi = \\frac{22}{7}$)",
    options: ["880", "940", "900", "720"],
    answer: 0,
    ...META_16OS3,
    headingId: "mensuration",
    topic: "Cylinder",
    explanation:
      "**Concept / Formula:** $\\text{CSA} = 2\\pi r h$.\n**Step-by-Step Calculation:**\n- $\\text{CSA} = 2 \\times \\frac{22}{7} \\times 10 \\times 14 = 880\\text{ cm}^2$.\n**Final Answer:** $880$.",
  },
  {
    questionId: "16OS3.Q15",
    question:
      "A village health centre recorded the number of patients attending over six days in a bar diagram: 120, 150, 130, 140, 110, and 160.\nBased on this data, what is the average number of patients per day?",
    options: ["145", "140", "135", "130"],
    answer: 2,
    ...META_16OS3,
    headingId: "data-interpretation",
    topic: "Bar Graph",
    explanation:
      "**Concept / Formula:** $\\text{Average} = \\frac{\\text{Sum of observations}}{\\text{Number of days}}$.\n**Step-by-Step Calculation:**\n- $\\text{Average} = \\frac{120 + 150 + 130 + 140 + 110 + 160}{6} = \\frac{810}{6} = 135$.\n**Final Answer:** $135$.",
  },
  {
    questionId: "16OS3.Q16",
    question:
      "A pie chart represents the sales of 4 different crops in a village.\nIf the angle for wheat is $108^\\circ$, what fraction of total sales does wheat represent?",
    options: ["$\\frac{3}{10}$", "$\\frac{3}{8}$", "$\\frac{3}{7}$", "$\\frac{3}{5}$"],
    answer: 0,
    ...META_16OS3,
    headingId: "data-interpretation",
    topic: "Pie Chart",
    explanation:
      "**Concept / Formula:** $\\text{Fraction} = \\frac{\\text{Central Angle}}{360^\\circ}$.\n**Step-by-Step Calculation:**\n- $\\frac{108^\\circ}{360^\\circ} = \\frac{3}{10}$.\n**Final Answer:** $3/10$.",
  },
  {
    questionId: "16OS3.Q17",
    question: "If $\\cos\\theta = 1$, what is $\\sin^2\\theta$?",
    options: ["2", "1", "0", "$-1$"],
    answer: 2,
    ...META_16OS3,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $\\sin^2\\theta = 1 - \\cos^2\\theta$.\n**Step-by-Step Calculation:**\n- $\\sin^2\\theta = 1 - 1^2 = 0$.\n**Final Answer:** $0$.",
  },
  {
    questionId: "16OS3.Q18",
    question: "A student notes $\\tan\\theta = \\frac{3}{4}$.\nWhat is the value of $\\sec^2\\theta$?",
    options: ["$\\frac{25}{16}$", "$\\frac{11}{25}$", "$\\frac{16}{25}$", "$\\frac{9}{25}$"],
    answer: 0,
    ...META_16OS3,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $\\sec^2\\theta = 1 + \\tan^2\\theta$.\n**Step-by-Step Calculation:**\n- $\\sec^2\\theta = 1 + \\left(\\frac{3}{4}\\right)^2 = 1 + \\frac{9}{16} = \\frac{25}{16}$.\n**Final Answer:** $25/16$.",
  },
  {
    questionId: "16OS3.Q19",
    question: "It is given that $\\sin\\theta = \\frac{3}{5}$.\nIf $\\theta$ is acute, find $\\cos^2\\theta$.",
    options: ["$\\frac{16}{25}$", "$\\frac{18}{25}$", "$\\frac{25}{16}$", "$\\frac{14}{25}$"],
    answer: 0,
    ...META_16OS3,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $\\cos^2\\theta = 1 - \\sin^2\\theta$.\n**Step-by-Step Calculation:**\n- $\\cos^2\\theta = 1 - \\left(\\frac{3}{5}\\right)^2 = 1 - \\frac{9}{25} = \\frac{16}{25}$.\n**Final Answer:** $16/25$.",
  },
  {
    questionId: "16OS3.Q20",
    question:
      "A library has 1521 books. The librarian arranges them equally on square racks.\nHow many books should be on each side of a square rack?",
    options: ["41", "31", "49", "39"],
    answer: 3,
    ...META_16OS3,
    headingId: "number-system",
    topic: "Squares & Cubes",
    explanation:
      "**Concept / Formula:** Side $= \\sqrt{\\text{Total books}}$.\n**Step-by-Step Calculation:**\n- $39^2 = 1521 \\Rightarrow \\sqrt{1521} = 39$.\n**Final Answer:** $39$.",
  },
  {
    questionId: "16OS3.Q21",
    question:
      "A 240 m long train passes a man walking at 6 km/h in the opposite direction in 12 seconds.\nFind the train's speed.",
    options: ["60 km/h", "62 km/h", "66 km/h", "72 km/h"],
    answer: 2,
    ...META_16OS3,
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    explanation:
      "**Concept / Formula:** Opposite direction relative speed $= S_{\\text{train}} + S_{\\text{man}} = \\frac{\\text{Length}}{\\text{Time}} \\times \\frac{18}{5}$.\n**Step-by-Step Calculation:**\n- $S_{\\text{rel}} = \\frac{240}{12} \\times \\frac{18}{5} = 20 \\times \\frac{18}{5} = 72\\text{ km/h}$.\n- $S_{\\text{train}} = 72 - 6 = 66\\text{ km/h}$.\n**Final Answer:** $66\\text{ km/h}$.",
  },
  {
    questionId: "16OS3.Q22",
    question:
      "A job is completed by 3 workers in 12 days.\nHow many days will it take for 9 workers to complete the same job?",
    options: ["6 days", "3 days", "4 days", "5 days"],
    answer: 2,
    ...META_16OS3,
    headingId: "arithmetic",
    topic: "Time & Work",
    explanation:
      "**Concept / Formula:** $M_1 D_1 = M_2 D_2$.\n**Step-by-Step Calculation:**\n- $3 \\times 12 = 9 \\times D_2 \\Rightarrow D_2 = 4\\text{ days}$.\n**Final Answer:** $4\\text{ days}$.",
  },
  {
    questionId: "16OS3.Q23",
    question:
      "A typist can type 30 pages in 6 hours.\nHow many pages can 4 typists type in 3 hours, assuming uniform speed?",
    options: ["70", "90", "80", "60"],
    answer: 3,
    ...META_16OS3,
    headingId: "arithmetic",
    topic: "Time & Work",
    explanation:
      "**Concept / Formula:** Work $\\propto \\text{Typists} \\times \\text{Hours}$.\n**Step-by-Step Calculation:**\n- Rate per typist $= \\frac{30}{6} = 5\\text{ pages/hr}$.\n- Pages $= 4 \\times 3 \\times 5 = 60$.\n**Final Answer:** $60$.",
  },
  {
    questionId: "16OS3.Q24",
    question: "A shopkeeper reduces the price from ₹12.75 to ₹9.6. What is the exact discount in rupees?",
    options: ["₹3.05", "₹3.15", "₹3.25", "₹3.1"],
    answer: 1,
    ...META_16OS3,
    headingId: "arithmetic",
    topic: "Discount",
    explanation:
      "**Concept / Formula:** $\\text{Discount} = \\text{Marked Price} - \\text{Selling Price}$.\n**Step-by-Step Calculation:**\n- $12.75 - 9.60 = ₹3.15$.\n**Final Answer:** $₹3.15$.",
  },
  {
    questionId: "16OS3.Q25",
    question:
      "A shopkeeper mixes 20 kg of sugar at Rs. 30/kg with 40 kg at Rs. 50/kg. Find the price per kg of the mixture.",
    options: ["43.33", "40", "42", "44"],
    answer: 0,
    ...META_16OS3,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Weighted average $= \\frac{q_1 p_1 + q_2 p_2}{q_1 + q_2}$.\n**Step-by-Step Calculation:**\n- $\\text{Price} = \\frac{20(30) + 40(50)}{20 + 40} = \\frac{600 + 2000}{60} = \\frac{2600}{60} = 43.33$.\n**Final Answer:** $43.33$.",
  },

  // =========================================================================
  // 22 Oct 2026 • 10:00 AM (Shift-1) [22OS1] — Q1 to Q25
  // =========================================================================
  {
    questionId: "22OS1.Q1",
    question:
      "When a number is divided by 3, it gives a remainder of 2. Additionally, when the resulting quotient is divided by 7, the remainder is 5. What will the remainder be when the original number is divided by 21?",
    options: ["13", "17", "18", "19"],
    answer: 1,
    ...META_22OS1,
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    explanation:
      "**Concept / Formula:** Successive division formula: $N = d_1(d_2 k + r_2) + r_1 = d_1 d_2 k + (d_1 r_2 + r_1)$.\n**Step-by-Step Calculation:**\n- Remainder by $21 = (3 \\times 5) + 2 = 15 + 2 = 17$.\n**Final Answer:** $17$.",
  },
  {
    questionId: "22OS1.Q2",
    question:
      "A regular right pyramid has an equilateral triangular base with side length 8 cm and height 10 cm. Find the volume of the pyramid.",
    options: ["$56.37\\text{ cm}^3$", "$82.56\\text{ cm}^3$", "$92.37\\text{ cm}^3$", "$72.56\\text{ cm}^3$"],
    answer: 2,
    ...META_22OS1,
    headingId: "mensuration",
    topic: "Right Regular Pyramid",
    explanation:
      "**Concept / Formula:** $V = \\frac{1}{3} \\times \\frac{\\sqrt{3}}{4}a^2 \\times h$.\n**Step-by-Step Calculation:**\n- $V = \\frac{1}{3} \\times \\frac{\\sqrt{3}}{4}(64) \\times 10 = \\frac{160\\sqrt{3}}{3} \\approx \\frac{160 \\times 1.732}{3} \\approx 92.37\\text{ cm}^3$.\n**Final Answer:** $92.37\\text{ cm}^3$.",
  },
  {
    questionId: "22OS1.Q3",
    question: "Convert $20^\\circ$ to radians.",
    options: ["$\\frac{\\pi}{9}$", "$\\frac{5\\pi}{6}$", "$\\frac{\\pi}{6}$", "$\\frac{11\\pi}{6}$"],
    answer: 0,
    ...META_22OS1,
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    explanation:
      "**Concept / Formula:** $\\text{Radians} = \\text{Degrees} \\times \\frac{\\pi}{180^\\circ}$.\n**Step-by-Step Calculation:**\n- $20^\\circ \\times \\frac{\\pi}{180^\\circ} = \\frac{\\pi}{9}$.\n**Final Answer:** $\\pi/9$.",
  },
  {
    questionId: "22OS1.Q4",
    question: "If $\\tan\\theta = \\frac{3}{4}$, then find $\\sec\\theta$.",
    options: ["$\\frac{4}{3}$", "$\\frac{5}{4}$", "$\\frac{5}{3}$", "$\\frac{5}{2}$"],
    answer: 1,
    ...META_22OS1,
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    explanation:
      "**Concept / Formula:** Use the $(3, 4, 5)$ right triangle: $\\sec\\theta = \\sqrt{1 + \\tan^2\\theta}$.\n**Step-by-Step Calculation:**\n- $\\sec\\theta = \\sqrt{1 + \\frac{9}{16}} = \\frac{5}{4}$.\n**Final Answer:** $5/4$.",
  },
  {
    questionId: "22OS1.Q5",
    question:
      "The variable $x$ is inversely proportional to the square of $y$. If $x = 45$ when $y = 3$, find the value of $x$ when $y = 9$.",
    options: ["10", "12", "6", "5"],
    answer: 3,
    ...META_22OS1,
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    explanation:
      "**Concept / Formula:** $x y^2 = \\text{constant}$.\n**Step-by-Step Calculation:**\n- $x_2 \\times 9^2 = 45 \\times 3^2 \\Rightarrow x_2 = \\frac{45 \\times 9}{81} = 5$.\n**Final Answer:** $5$.",
  },
  {
    questionId: "22OS1.Q6",
    question:
      "The sum of seven consecutive natural numbers is K. If the next three natural numbers are also included, the new sum becomes $K + 93$. What is the largest of the original seven numbers?",
    options: ["31", "29", "34", "36"],
    answer: 1,
    ...META_22OS1,
    headingId: "number-system",
    topic: "HCF, LCM, Series & Proportionality",
    explanation:
      "**Concept / Formula:** The middle of the 3 added consecutive numbers is their average.\n**Step-by-Step Calculation:**\n- Average of the next 3 numbers $= \\frac{93}{3} = 31$, so those 3 numbers are $30, 31, 32$.\n- Largest of the original seven numbers $= 30 - 1 = 29$.\n**Final Answer:** $29$.",
  },
  {
    questionId: "22OS1.Q7",
    question:
      "Find the annual rate of compound interest at which a sum of ₹8,000 becomes ₹9,261 in 3 years.",
    options: ["2%", "5%", "8%", "10%"],
    answer: 1,
    ...META_22OS1,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** $1 + \\frac{r}{100} = \\left(\\frac{A}{P}\\right)^{1/3}$.\n**Step-by-Step Calculation:**\n- $\\left(\\frac{9261}{8000}\\right)^{1/3} = \\frac{21}{20} = 1.05 \\Rightarrow r = 5\\%$.\n**Final Answer:** $5\\%$.",
  },
  {
    questionId: "22OS1.Q8",
    question:
      "A square field of side 40 m has a 2 m wide path running inside it along the boundary. What is the ratio of the area of the path to the area of the remaining field?",
    options: ["19:81", "21:79", "36:83", "44:51"],
    answer: 0,
    ...META_22OS1,
    headingId: "mensuration",
    topic: "Square",
    explanation:
      "**Concept / Formula:** Inner side $= a - 2w$.\n**Step-by-Step Calculation:**\n- Inner side $= 40 - 2(2) = 36\\text{ m}$.\n- $\\text{Inner Area} = 36^2 = 1296\\text{ m}^2$; $\\text{Path Area} = 40^2 - 36^2 = 1600 - 1296 = 304\\text{ m}^2$.\n- Ratio $= 304 : 1296 = 19 : 81$ (dividing by 16).\n**Final Answer:** $19:81$.",
  },
  {
    questionId: "22OS1.Q9",
    question:
      "Points P and Q are on the same side of a tower. The angles of elevation are $30^\\circ$ and $45^\\circ$. The distance between them is 56 m. Find the height of the tower. Use($\\sqrt{3} = 1.732$)",
    options: ["70.5 m", "70.2 m", "79.2 m", "76.5 m"],
    answer: 3,
    ...META_22OS1,
    headingId: "trigonometry",
    topic: "Heights & Distances",
    explanation:
      "**Concept / Formula:** $d = h(\\cot 30^\\circ - \\cot 45^\\circ) = h(\\sqrt{3} - 1)$.\n**Step-by-Step Calculation:**\n- $h = \\frac{56}{\\sqrt{3} - 1} = \\frac{56}{0.732} \\approx 76.5\\text{ m}$.\n**Final Answer:** $76.5\\text{ m}$.",
  },
  {
    questionId: "22OS1.Q10",
    question: "Solve: $\\frac{1}{\\sqrt{3} - \\sqrt{2}} - \\frac{1}{\\sqrt{4} - \\sqrt{3}}$",
    options: ["$\\sqrt{2} - 2$", "$\\sqrt{3} - 2$", "$\\sqrt{2} + 2$", "0"],
    answer: 0,
    ...META_22OS1,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Rationalize each denominator using conjugates.\n**Step-by-Step Calculation:**\n- $\\frac{1}{\\sqrt{3} - \\sqrt{2}} - \\frac{1}{\\sqrt{4} - \\sqrt{3}} = (\\sqrt{3} + \\sqrt{2}) - (2 + \\sqrt{3}) = \\sqrt{2} - 2$.\n**Final Answer:** $\\sqrt{2} - 2$.",
  },
  {
    questionId: "22OS1.Q11",
    question: "Find the value of $\\sqrt{13 - 2\\sqrt{42}} - \\frac{1}{\\sqrt{13 - 2\\sqrt{42}}}$.",
    options: ["$-2\\sqrt{6}$", "$2\\sqrt{6}$", "$-2\\sqrt{7}$", "$2\\sqrt{7}$"],
    answer: 0,
    ...META_22OS1,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** $7 + 6 = 13$ and $7 \\times 6 = 42$, so $\\sqrt{13 - 2\\sqrt{42}} = \\sqrt{7} - \\sqrt{6}$.\n**Step-by-Step Calculation:**\n- $(\\sqrt{7} - \\sqrt{6}) - (\\sqrt{7} + \\sqrt{6}) = -2\\sqrt{6}$.\n**Final Answer:** $-2\\sqrt{6}$.",
  },
  {
    questionId: "22OS1.Q12",
    question:
      "A cubical block with side length 6 cm has a hemispherical cavity of diameter 2 cm removed from each of its faces. Calculate the approximate surface area of the resulting solid. (Use $\\pi = \\frac{22}{7}$)",
    options: ["$357.12\\text{ cm}^2$", "$378.18\\text{ cm}^2$", "$256.95\\text{ cm}^2$", "$234.86\\text{ cm}^2$"],
    answer: 3,
    ...META_22OS1,
    headingId: "mensuration",
    topic: "Hemisphere",
    explanation:
      "**Concept / Formula:** On each of the 6 faces, removing a circular disk ($-\\pi r^2$) and exposing a hemisphere ($+2\\pi r^2$) adds $+\\pi r^2$ per face.\n**Step-by-Step Calculation:**\n- Side $a = 6\\text{ cm}$, $r = 1\\text{ cm}$.\n- $\\text{TSA} = 6a^2 + 6\\pi r^2 = 6(36) + 6 \\times \\frac{22}{7}(1)^2 = 216 + 18.86 = 234.86\\text{ cm}^2$.\n**Final Answer:** $234.86\\text{ cm}^2$.",
  },
  {
    questionId: "22OS1.Q13",
    question:
      "A chord of length 40 cm is at a distance of 21 cm from the center of a circle. What is the radius of the circle?",
    options: ["10.5 cm", "20 cm", "18.5 cm", "29 cm"],
    answer: 3,
    ...META_22OS1,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** Use the $(20, 21, 29)$ Pythagorean triplet with half-chord $= 20\\text{ cm}$.\n**Step-by-Step Calculation:**\n- $r = \\sqrt{20^2 + 21^2} = \\sqrt{400 + 441} = \\sqrt{841} = 29\\text{ cm}$.\n**Final Answer:** $29\\text{ cm}$.",
  },
  {
    questionId: "22OS1.Q14",
    question: "The decimal expansion of a real number is eventually periodic if and only if the number is:",
    options: ["Irrational", "Algebraic", "Rational", "Transcendental"],
    answer: 2,
    ...META_22OS1,
    headingId: "number-system",
    topic: "Decimals",
    explanation:
      "**Concept / Formula:** A decimal expansion terminates or repeats periodically if and only if the number can be written as $\\frac{p}{q}$ ($q \\neq 0$).\n**Step-by-Step Calculation:**\n- Irrational and transcendental numbers have non-terminating, non-repeating decimals; eventually periodic decimals characterize all rational numbers.\n**Final Answer:** Rational.",
  },
  {
    questionId: "22OS1.Q15",
    question:
      "The side of a square is increased by 4 cm, causing its area to increase by $80\\text{ cm}^2$. What was the original side length?",
    options: ["1 cm", "2 cm", "4 cm", "8 cm"],
    answer: 3,
    ...META_22OS1,
    headingId: "mensuration",
    topic: "Square",
    explanation:
      "**Concept / Formula:** $(x + 4)^2 - x^2 = 8x + 16$.\n**Step-by-Step Calculation:**\n- $8x + 16 = 80 \\Rightarrow 8x = 64 \\Rightarrow x = 8\\text{ cm}$.\n**Final Answer:** $8\\text{ cm}$.",
  },
  {
    questionId: "22OS1.Q16",
    question:
      "A trader invested ₹8,40,000. One-third was invested for 12 years, one-fourth for 10 years, and the remainder for 8 years. All investments earned 10% per annum simple interest. Find the total interest.",
    options: ["₹8,00,000", "₹8,29,000", "₹8,26,000", "₹8,20,000"],
    answer: 2,
    ...META_22OS1,
    headingId: "arithmetic",
    topic: "Simple Interest",
    explanation:
      "**Concept / Formula:** Compute weighted average time $\\sum f_i t_i$, then multiply by $10\\%$ of $P$.\n**Step-by-Step Calculation:**\n- Remainder fraction $= 1 - \\frac{1}{3} - \\frac{1}{4} = \\frac{5}{12}$.\n- Effective time $= \\frac{1}{3}(12) + \\frac{1}{4}(10) + \\frac{5}{12}(8) = 4 + 2.5 + \\frac{10}{3} = \\frac{59}{6}\\text{ years}$.\n- $\\text{SI} = 8,40,000 \\times 0.10 \\times \\frac{59}{6} = 14,000 \\times 59 = ₹8,26,000$.\n**Final Answer:** $₹8,26,000$.",
  },
  {
    questionId: "22OS1.Q17",
    question:
      "In a chemistry lab, there are two glass beakers labeled as X and Y. X is filled with a certain volume of chemical 'M' while Y is filled with an equal volume of chemical 'N'. It is known that 'M' and 'N' do not react with one another instantly to form any other compounds. Netra transfers $\\frac{1}{2}$ of the content of X to Y, at first. She then transfers $\\frac{7}{10}$ of the content of Y to X. Finally, she transfers $\\frac{4}{5}$ of the content of X to Y. All these transfers are consecutive. Find the ratio of M to N (by volume) in Y, after the final transfer.",
    options: ["17:14", "23:27", "41:49", "83:86"],
    answer: 3,
    ...META_22OS1,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Assume an initial volume of 100 units each in X and Y and track $(M, N)$ after each transfer.\n**Step-by-Step Calculation:**\n- Start: $X = (100, 0)$, $Y = (0, 100)$.\n- Transfer 1 ($\\frac{1}{2}X \\to Y$): $X = (50, 0)$, $Y = (50, 100)$.\n- Transfer 2 ($\\frac{7}{10}Y \\to X$ moves $(35, 70)$): $X = (85, 70)$, $Y = (15, 30)$.\n- Transfer 3 ($\\frac{4}{5}X \\to Y$ moves $(68, 56)$): $Y = (15 + 68, 30 + 56) = (83, 86)$.\n- Ratio $M : N$ in $Y = 83 : 86$.\n**Final Answer:** $83:86$.",
  },
  {
    questionId: "22OS1.Q18",
    question: "In a right-angled triangle ABC right-angled at C, what is the value of $\\tan A \\cdot \\tan B$?",
    options: ["0", "1", "2", "$-1$"],
    answer: 1,
    ...META_22OS1,
    headingId: "trigonometry",
    topic: "Complementary Angles",
    explanation:
      "**Concept / Formula:** Right-angled at $C \\Rightarrow A + B = 90^\\circ$, so $\\tan B = \\cot A$.\n**Step-by-Step Calculation:**\n- $\\tan A \\cdot \\tan B = \\tan A \\cdot \\cot A = 1$.\n**Final Answer:** $1$.",
  },
  {
    questionId: "22OS1.Q19",
    question:
      "The angles of a quadrilateral are in arithmetic progression. If the smallest angle measures $15^\\circ$, find the largest angle in degrees.",
    options: ["$175^\\circ$", "$155^\\circ$", "$165^\\circ$", "$145^\\circ$"],
    answer: 2,
    ...META_22OS1,
    headingId: "geometry",
    topic: "Quadrilaterals",
    explanation:
      "**Concept / Formula:** In a 4-term AP, $\\text{Smallest} + \\text{Largest} = \\frac{\\text{Sum}}{2} = \\frac{360^\\circ}{2} = 180^\\circ$.\n**Step-by-Step Calculation:**\n- Largest angle $= 180^\\circ - 15^\\circ = 165^\\circ$.\n**Final Answer:** $165^\\circ$.",
  },
  {
    questionId: "22OS1.Q20",
    question: "Evaluate: $\\operatorname{cosec} 31^\\circ - \\sec 59^\\circ$",
    options: ["2", "1", "$-1$", "0"],
    answer: 3,
    ...META_22OS1,
    headingId: "trigonometry",
    topic: "Complementary Angles",
    explanation:
      "**Concept / Formula:** $\\operatorname{cosec}(90^\\circ - \\theta) = \\sec\\theta$.\n**Step-by-Step Calculation:**\n- $\\operatorname{cosec} 31^\\circ - \\sec 59^\\circ = \\sec 59^\\circ - \\sec 59^\\circ = 0$.\n**Final Answer:** $0$.",
  },
  {
    questionId: "22OS1.Q21",
    question:
      "If $(x + y)^2 = 121$ and $(x - y)^2 = 9$, what is the exact numerical value of the product $xy$?",
    options: ["14", "56", "130", "28"],
    answer: 3,
    ...META_22OS1,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $4xy = (x + y)^2 - (x - y)^2$.\n**Step-by-Step Calculation:**\n- $xy = \\frac{121 - 9}{4} = \\frac{112}{4} = 28$.\n**Final Answer:** $28$.",
  },
  {
    questionId: "22OS1.Q22",
    question:
      "From an external point T, two tangents TP and TQ are drawn to a circle. A third tangent line is drawn intersecting TP at point A and TQ at point B such that it touches the circle at point M. If the perimeter of $\\triangle TAB$ is 24 cm, what is the length of the tangent segment TP?",
    options: ["6 cm", "9 cm", "12 cm", "16 cm"],
    answer: 2,
    ...META_22OS1,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** $AM = AP$ and $BM = BQ$, so $\\text{Perimeter}(\\triangle TAB) = TA + AM + BM + TB = TP + TQ = 2TP$.\n**Step-by-Step Calculation:**\n- $TP = \\frac{24}{2} = 12\\text{ cm}$.\n**Final Answer:** $12\\text{ cm}$.",
  },
  {
    questionId: "22OS1.Q23",
    question:
      "In $\\triangle ABC$, $AB = 15\\text{ units}$, $AC = 12\\text{ units}$, and $BC = 18\\text{ units}$. A point D lies on BC such that $BD:DC = 2:1$. A line through D parallel to AB meets AC at E. Find the length of AE.",
    options: ["2 units", "4 units", "6 units", "8 units"],
    answer: 3,
    ...META_22OS1,
    headingId: "geometry",
    topic: "Congruence & Similarity",
    explanation:
      "**Concept / Formula:** By Basic Proportionality Theorem ($DE \\parallel AB$), $\\frac{AE}{EC} = \\frac{BD}{DC}$.\n**Step-by-Step Calculation:**\n- $AE : EC = 2 : 1 \\Rightarrow AE = \\frac{2}{3} \\times AC = \\frac{2}{3} \\times 12 = 8\\text{ units}$.\n**Final Answer:** $8\\text{ units}$.",
  },
  {
    questionId: "22OS1.Q24",
    question:
      "Two distinct coplanar circles can have exactly two common tangents in which of the following cases?",
    options: [
      "The circles are completely separate from each other.",
      "The circles touch each other externally.",
      "The circles intersect at two distinct points.",
      "One circle lies completely inside the other without touching it.",
    ],
    answer: 2,
    ...META_22OS1,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** Separate $= 4$, external touch $= 3$, intersecting at 2 points $= 2$, internal touch $= 1$, nested/concentric $= 0$.\n**Step-by-Step Calculation:**\n- Exactly 2 common tangents occur when the circles intersect at two distinct points.\n**Final Answer:** The circles intersect at two distinct points.",
  },
  {
    questionId: "22OS1.Q25",
    question:
      "A and B together can complete a work in 10 days, B and C together in 15 days and C and A together in 20 days. D is three times as efficient as C. All four work together for 3 days. Then A and C work together for 5 days. Finally B and D complete the remaining work. If ₹30,000 is divided according to actual work done, what is B's share?",
    options: ["₹12,000", "₹12,600", "₹13,200", "₹13,800"],
    answer: 1,
    ...META_22OS1,
    headingId: "arithmetic",
    topic: "Time & Work",
    explanation:
      "**Concept / Formula:** Take total work $= \\text{LCM}(10, 15, 20) = 60\\text{ units}$ and compute B's actual units of work.\n**Step-by-Step Calculation:**\n- $A+B = 6$, $B+C = 4$, $C+A = 3 \\Rightarrow A+B+C = 6.5 \\Rightarrow B = 3.5, C = 0.5, A = 2.5, D = 3C = 1.5$.\n- 3 days (all four): $3 \\times (6.5 + 1.5) = 24\\text{ units}$; 5 days ($A+C$): $5 \\times 3 = 15\\text{ units}$.\n- Remaining $= 60 - 39 = 21\\text{ units}$, done by $B + D$ (rate $3.5 + 1.5 = 5$) in $\\frac{21}{5} = 4.2\\text{ days}$.\n- B works $3 + 4.2 = 7.2\\text{ days} \\Rightarrow 7.2 \\times 3.5 = 25.2\\text{ units}$.\n- B's share $= \\frac{25.2}{60} \\times 30,000 = ₹12,600$.\n**Final Answer:** $₹12,600$.",
  },

  // =========================================================================
  // 22 Oct 2026 • 01:30 PM (Shift-2) [22OS2] — Q1 to Q25
  // =========================================================================
  {
    questionId: "22OS2.Q1",
    question:
      "Examine the frequency polygon showing student scores on a Math Test (out of 100). Answer the following question.\nWhat is the midpoint of the class interval with the highest frequency in this data set?",
    options: ["52.5", "52", "45.2", "60.5"],
    answer: 0,
    ...META_22OS2,
    headingId: "data-interpretation",
    topic: "Frequency Polygon & Line Graph",
    diagram: SVG_22OS2_Q1,
    explanation:
      "**Concept / Formula:** Identify the peak point on the polygon and take the midpoint of its class interval.\n**Step-by-Step Calculation:**\n- Highest frequency $= 18$ at interval `45 - 60`.\n- Midpoint $= \\frac{45 + 60}{2} = 52.5$.\n**Final Answer:** $52.5$.",
  },
  {
    questionId: "22OS2.Q2",
    question:
      "Which of the following is the correct fractional representation of the recurring decimal $0.12\\overline{3}$?",
    options: ["$\\frac{111}{990}$", "$\\frac{123}{999}$", "$\\frac{41}{333}$", "$\\frac{37}{300}$"],
    answer: 3,
    ...META_22OS2,
    headingId: "number-system",
    topic: "Decimals",
    explanation:
      "**Concept / Formula:** $0.ab\\overline{c} = \\frac{abc - ab}{900}$.\n**Step-by-Step Calculation:**\n- $0.12\\overline{3} = \\frac{123 - 12}{900} = \\frac{111}{900} = \\frac{37}{300}$.\n**Final Answer:** $\\frac{37}{300}$.",
  },
  {
    questionId: "22OS2.Q3",
    question:
      "A bus runs at 40 km/h and reaches its destination 18 minutes late. When its speed is increased to 50 km/h, it reaches 6 minutes early. Find the distance covered by the bus.",
    options: ["60 km", "80 km", "100 km", "120 km"],
    answer: 1,
    ...META_22OS2,
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    explanation:
      "**Concept / Formula:** $D = \\frac{S_1 \\times S_2}{S_2 - S_1} \\times \\Delta t$.\n**Step-by-Step Calculation:**\n- $\\Delta t = 18 + 6 = 24\\text{ min} = \\frac{2}{5}\\text{ h}$.\n- $D = \\frac{40 \\times 50}{50 - 40} \\times \\frac{2}{5} = 200 \\times \\frac{2}{5} = 80\\text{ km}$.\n**Final Answer:** $80\\text{ km}$.",
  },
  {
    questionId: "22OS2.Q4",
    question:
      "Find the value of $\\frac{(2.3)^3 - (0.3)^3}{(2.3)^2 + 0.69 + (0.3)^2}$.",
    options: ["4", "2", "6", "8"],
    answer: 1,
    ...META_22OS2,
    headingId: "number-system",
    topic: "Decimals",
    explanation:
      "**Concept / Formula:** Since $2.3 \\times 0.3 = 0.69$, apply $\\frac{a^3 - b^3}{a^2 + ab + b^2} = a - b$.\n**Step-by-Step Calculation:**\n- Value $= 2.3 - 0.3 = 2$.\n**Final Answer:** $2$.",
  },
  {
    questionId: "22OS2.Q5",
    question: "How many numbers are there from 100 to 300 which are divisible by both 4 and 6?",
    options: ["16", "17", "18", "20"],
    answer: 1,
    ...META_22OS2,
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    explanation:
      "**Concept / Formula:** Divisible by both 4 and 6 means divisible by $\\text{LCM}(4, 6) = 12$.\n**Step-by-Step Calculation:**\n- First multiple $\\ge 100 : 12 \\times 9 = 108$.\n- Last multiple $\\le 300 : 12 \\times 25 = 300$.\n- Count $= 25 - 9 + 1 = 17$.\n**Final Answer:** $17$.",
  },
  {
    questionId: "22OS2.Q6",
    question:
      "A, B, and C are partners in a business. A invested a certain amount for 6 months and claims $\\frac{1}{8}$ of the profit. B invested a certain amount for 9 months and claims $\\frac{1}{3}$ of the profit. C invested ₹1,560 for 12 months. Find the amount invested by A.",
    options: ["₹800", "₹780", "₹720", "₹640"],
    answer: 2,
    ...META_22OS2,
    headingId: "arithmetic",
    topic: "Partnership",
    explanation:
      "**Concept / Formula:** Profit ratio $= \\text{Capital} \\times \\text{Time}$; find C's profit fraction first.\n**Step-by-Step Calculation:**\n- C's profit share $= 1 - \\frac{1}{8} - \\frac{1}{3} = \\frac{13}{24}$.\n- $\\frac{\\text{Profit}_A}{\\text{Profit}_C} = \\frac{1/8}{13/24} = \\frac{3}{13}$.\n- $\\frac{C_A \\times 6}{1560 \\times 12} = \\frac{3}{13} \\Rightarrow C_A = \\frac{3}{13} \\times 1560 \\times 2 = 3 \\times 120 \\times 2 = ₹720$.\n**Final Answer:** $₹720$.",
  },
  {
    questionId: "22OS2.Q7",
    question:
      "If the average temperature for Monday, Tuesday, and Wednesday was $40^\\circ C$. The average for Tuesday, Wednesday, and Thursday was $40^\\circ C$. If the temperature on Thursday was $40^\\circ C$, what was the temperature on Monday?",
    options: ["$50^\\circ\\text{C}$", "$40^\\circ\\text{C}$", "$30^\\circ\\text{C}$", "$20^\\circ\\text{C}$"],
    answer: 1,
    ...META_22OS2,
    headingId: "arithmetic",
    topic: "Averages",
    explanation:
      "**Concept / Formula:** $(M + T + W) - (T + W + Th) = M - Th$.\n**Step-by-Step Calculation:**\n- $M - Th = 3(40) - 3(40) = 0 \\Rightarrow M = Th = 40^\\circ\\text{C}$.\n**Final Answer:** $40^\\circ\\text{C}$.",
  },
  {
    questionId: "22OS2.Q8",
    question:
      "A line L has a slope of $-1$ and passes through the point $(4, 4)$. What is the area of the triangle formed by this line and the coordinate axes?",
    options: ["24 square units", "32 square units", "16 square units", "64 square units"],
    answer: 1,
    ...META_22OS2,
    headingId: "algebra",
    topic: "Graph of Linear Equations",
    explanation:
      "**Concept / Formula:** Area with axes $= \\frac{1}{2}|x\\text{-intercept} \\times y\\text{-intercept}|$.\n**Step-by-Step Calculation:**\n- Line equation: $y - 4 = -1(x - 4) \\Rightarrow x + y = 8$.\n- Intercepts are $a = 8, b = 8 \\Rightarrow \\text{Area} = \\frac{1}{2} \\times 8 \\times 8 = 32\\text{ square units}$.\n**Final Answer:** $32\\text{ square units}$.",
  },
  {
    questionId: "22OS2.Q9",
    question:
      "A cube with diagonal $30\\sqrt{3}\\text{ cm}$ is melted to make a cuboid. The length of the cuboid is equal to the side of the cube and the breadth is 15 cm. Find the height.",
    options: ["38 cm", "60 cm", "45 cm", "52 cm"],
    answer: 1,
    ...META_22OS2,
    headingId: "mensuration",
    topic: "Cuboid",
    explanation:
      "**Concept / Formula:** Cube diagonal $= a\\sqrt{3}$; equate volumes: $a^3 = a \\cdot b \\cdot h$.\n**Step-by-Step Calculation:**\n- $a = 30\\text{ cm}$.\n- $30^3 = 30 \\times 15 \\times h \\Rightarrow h = \\frac{900}{15} = 60\\text{ cm}$.\n**Final Answer:** $60\\text{ cm}$.",
  },
  {
    questionId: "22OS2.Q10",
    question:
      "A machine rotates at $30\\pi$ radians per second. Find the number of revolutions it makes in one minute.",
    options: ["400", "600", "500", "900"],
    answer: 3,
    ...META_22OS2,
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    explanation:
      "**Concept / Formula:** $1\\text{ revolution} = 2\\pi\\text{ radians}$.\n**Step-by-Step Calculation:**\n- Revolutions per second $= \\frac{30\\pi}{2\\pi} = 15$.\n- In 1 minute (60 s): $15 \\times 60 = 900$.\n**Final Answer:** $900$.",
  },
  {
    questionId: "22OS2.Q11",
    question:
      "If $\\sin\\theta = \\frac{8}{17}$ and $\\theta$ is an acute angle, find the value of $6(\\operatorname{cosec}\\theta - \\cot\\theta)$.",
    options: ["$\\frac{1}{3}$", "$\\frac{3}{2}$", "$\\frac{4}{3}$", "$\\frac{5}{2}$"],
    answer: 1,
    ...META_22OS2,
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    explanation:
      "**Concept / Formula:** Use the $(8, 15, 17)$ Pythagorean triplet ($P = 8, B = 15, H = 17$).\n**Step-by-Step Calculation:**\n- $6\\left(\\frac{17}{8} - \\frac{15}{8}\\right) = 6 \\times \\frac{2}{8} = \\frac{3}{2}$.\n**Final Answer:** $\\frac{3}{2}$.",
  },
  {
    questionId: "22OS2.Q12",
    question:
      "If $\\frac{\\sqrt{10+y} + \\sqrt{10-y}}{\\sqrt{10+y} - \\sqrt{10-y}} = 4$, then find the value of $y$.",
    options: ["$\\frac{1}{2}$", "$\\frac{80}{17}$", "$\\frac{40}{19}$", "$\\frac{3}{4}$"],
    answer: 1,
    ...META_22OS2,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Apply Componendo and Dividendo twice.\n**Step-by-Step Calculation:**\n- $\\frac{\\sqrt{10+y}}{\\sqrt{10-y}} = \\frac{4 + 1}{4 - 1} = \\frac{5}{3} \\Rightarrow \\frac{10 + y}{10 - y} = \\frac{25}{9}$.\n- Applying C&D again: $\\frac{10}{y} = \\frac{25 + 9}{25 - 9} = \\frac{34}{16} = \\frac{17}{8} \\Rightarrow y = \\frac{80}{17}$.\n**Final Answer:** $\\frac{80}{17}$.",
  },
  {
    questionId: "22OS2.Q13",
    question:
      "Tea costing ₹126 per kg and ₹135 per kg are mixed with a third variety in the ratio 1: 1: 2. If the resulting mixture is valued at ₹153 per kg, find the price per kg of the third variety.",
    options: ["₹167.50 per kg", "₹170 per kg", "₹175.50 per kg", "₹180 per kg"],
    answer: 2,
    ...META_22OS2,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Weighted average equation for $1 : 1 : 2$ total $4\\text{ kg}$.\n**Step-by-Step Calculation:**\n- $126(1) + 135(1) + 2p = 4 \\times 153 = 612$.\n- $2p = 612 - 261 = 351 \\Rightarrow p = ₹175.50\\text{ per kg}$.\n**Final Answer:** $₹175.50\\text{ per kg}$.",
  },
  {
    questionId: "22OS2.Q14",
    question:
      "The pie chart shows the percentage distribution of corporate staff members across different functional departments in an organization. Study the following pie chart carefully and answer the question that follows.\nIf the total number of employees in the HR department is 120, what is the difference between the combined number of employees in the Engineering and Sales departments and the combined number of employees in the Marketing and Operations departments?",
    options: ["240", "360", "480", "560"],
    answer: 1,
    ...META_22OS2,
    headingId: "data-interpretation",
    topic: "Pie Chart",
    diagram: SVG_22OS2_Q14,
    explanation:
      "**Concept / Formula:** Compute the difference in percentages first, then convert using $10\\%\\text{ (HR)} = 120$.\n**Step-by-Step Calculation:**\n- $(\\text{Engineering} + \\text{Sales}) - (\\text{Marketing} + \\text{Operations}) = (35\\% + 25\\%) - (15\\% + 15\\%) = 30\\%$.\n- Since $10\\% = 120$, $30\\% = 3 \\times 120 = 360$.\n**Final Answer:** $360$.",
  },
  {
    questionId: "22OS2.Q15",
    question:
      "If $\\sin\\theta + \\cos\\theta = \\sqrt{2}\\cos\\theta$ for an acute angle $\\theta$, then what is the value of $\\cos\\theta - \\sin\\theta$?",
    options: ["$\\sqrt{2}\\sin\\theta$", "$\\sqrt{2}\\cos\\theta$", "$\\frac{1}{\\sqrt{2}}\\sin\\theta$", "$\\sqrt{3}\\cos\\theta$"],
    answer: 0,
    ...META_22OS2,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** Square the relation: $(\\sin\\theta + \\cos\\theta)^2 + (\\cos\\theta - \\sin\\theta)^2 = 2$.\n**Step-by-Step Calculation:**\n- $(\\sqrt{2}\\cos\\theta)^2 + (\\cos\\theta - \\sin\\theta)^2 = 2 \\Rightarrow (\\cos\\theta - \\sin\\theta)^2 = 2 - 2\\cos^2\\theta = 2\\sin^2\\theta$.\n- Taking the positive acute root: $\\cos\\theta - \\sin\\theta = \\sqrt{2}\\sin\\theta$.\n**Final Answer:** $\\sqrt{2}\\sin\\theta$.",
  },
  {
    questionId: "22OS2.Q16",
    question:
      "Machine X can purify a batch of chemicals in 12 hours. Machine Y can purify the same batch in 16 hours. A lab technician turns on Machine X and leaves the room. She returns after 5 hours and turns on Machine Y also to assist. From that point, how many hours will it take to complete purifying the rest of the batch?",
    options: ["4 hrs", "6 hrs", "8 hrs", "9 hrs"],
    answer: 0,
    ...META_22OS2,
    headingId: "arithmetic",
    topic: "Time & Work",
    explanation:
      "**Concept / Formula:** Take total work $= \\text{LCM}(12, 16) = 48\\text{ units}$.\n**Step-by-Step Calculation:**\n- Rates: $X = 4\\text{ units/hr}$, $Y = 3\\text{ units/hr}$.\n- Work done by X in 5 hours $= 5 \\times 4 = 20\\text{ units}$. Remaining $= 48 - 20 = 28\\text{ units}$.\n- Together ($X + Y = 7$): time $= \\frac{28}{7} = 4\\text{ hrs}$.\n**Final Answer:** $4\\text{ hrs}$.",
  },
  {
    questionId: "22OS2.Q17",
    question: "If $x = A\\sin\\theta$ and $y = A\\cos\\theta$, find $x^2 + y^2$.",
    options: ["A", "$A^2$", "$2A^2$", "0"],
    answer: 1,
    ...META_22OS2,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $\\sin^2\\theta + \\cos^2\\theta = 1$.\n**Step-by-Step Calculation:**\n- $x^2 + y^2 = A^2(\\sin^2\\theta + \\cos^2\\theta) = A^2$.\n**Final Answer:** $A^2$.",
  },
  {
    questionId: "22OS2.Q18",
    question: "If $a + b = 12$, $ab = 20$, find $a^4 + b^4$.",
    options: ["10000", "10816", "10016", "11616"],
    answer: 2,
    ...META_22OS2,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** Square twice using $x^2 + y^2 = (x + y)^2 - 2xy$.\n**Step-by-Step Calculation:**\n- $a^2 + b^2 = 12^2 - 2(20) = 144 - 40 = 104$.\n- $a^4 + b^4 = 104^2 - 2(20)^2 = 10816 - 800 = 10016$.\n**Final Answer:** $10016$.",
  },
  {
    questionId: "22OS2.Q19",
    question:
      "In $\\triangle ABC$, the angle bisector of $\\angle A$ is also a median of the triangle. Which of the following statements must always be true?",
    options: ["$AB = AC$", "$\\angle A = 90^\\circ$", "$BC = 2AB$", "$AB = 2AC$"],
    answer: 0,
    ...META_22OS2,
    headingId: "geometry",
    topic: "Triangle",
    explanation:
      "**Concept / Formula:** By the Angle Bisector Theorem, $\\frac{AB}{AC} = \\frac{BD}{DC}$.\n**Step-by-Step Calculation:**\n- Since $AD$ is a median, $BD = DC \\Rightarrow \\frac{AB}{AC} = 1 \\Rightarrow AB = AC$.\n**Final Answer:** $AB = AC$.",
  },
  {
    questionId: "22OS2.Q20",
    question: "Simplify the following expression completely:\n$(\\sqrt{7} + \\sqrt{3})^2 - (\\sqrt{7} - \\sqrt{3})^2$",
    options: ["0", "$2\\sqrt{21}$", "$6\\sqrt{21}$", "$4\\sqrt{21}$"],
    answer: 3,
    ...META_22OS2,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** $(a + b)^2 - (a - b)^2 = 4ab$.\n**Step-by-Step Calculation:**\n- $4 \\times \\sqrt{7} \\times \\sqrt{3} = 4\\sqrt{21}$.\n**Final Answer:** $4\\sqrt{21}$.",
  },
  {
    questionId: "22OS2.Q21",
    question:
      "Two concentric coplanar circles have radii 4 cm and 9 cm. How many common tangents can be drawn to these circles?",
    options: ["0", "1", "2", "4"],
    answer: 0,
    ...META_22OS2,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** Concentric circles of distinct radii have one completely inside the other ($d = 0 < |r_1 - r_2|$).\n**Step-by-Step Calculation:**\n- Any tangent to the outer circle stays strictly outside the inner circle, so $0$ common tangents exist.\n**Final Answer:** $0$.",
  },
  {
    questionId: "22OS2.Q22",
    question:
      "A psychological research study analyzes the frequency distribution of spatial-coordination errors made by participants using a complex flight simulator layout. The observations are illustrated in the bar graph below:\nFind the absolute difference between the median value and the arithmetic (weighted) mean of the given distribution.",
    options: ["0.36", "0.43", "0.55", "0.60"],
    answer: 1,
    ...META_22OS2,
    headingId: "data-interpretation",
    topic: "Bar Graph",
    diagram: SVG_22OS2_Q22,
    explanation:
      "**Concept / Formula:** Find the weighted mean $\\frac{\\sum f_i x_i}{\\sum f_i}$ and the middle value at $\\frac{N}{2}$.\n**Step-by-Step Calculation:**\n- Total $N = 8 + 15 + 22 + 30 + 17 + 8 = 100$.\n- Cumulative frequencies: $8, 23, 45, 75, 92, 100 \\Rightarrow$ 50th and 51st terms both lie at error $= 3$, so Median $= 3$.\n- Mean $= \\frac{0(8) + 1(15) + 2(22) + 3(30) + 4(17) + 5(8)}{100} = \\frac{257}{100} = 2.57$.\n- Difference $= |3 - 2.57| = 0.43$.\n**Final Answer:** $0.43$.",
  },
  {
    questionId: "22OS2.Q23",
    question:
      "Anurag and Bhavya have equal savings. Anurag invests all his savings at $10\\%$ compound interest per annum for $2$ years. Bhavya invests $66\\frac{2}{3}\\%$ of her savings at $R\\%$ simple interest per annum and the remaining $33\\frac{1}{3}\\%$ at $6\\%$ simple interest per annum, both for $2$ years. If their interests are equal, what is $R + 7\\frac{1}{4}$?",
    options: ["20%", "18%", "21%", "22%"],
    answer: 0,
    ...META_22OS2,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** Express both interests as percentages of the equal savings $P$.\n**Step-by-Step Calculation:**\n- Anurag's 2-year CI at $10\\%$ $= 10 + 10 + \\frac{100}{100} = 21\\%$.\n- Bhavya's 2-year SI $= \\frac{2}{3}(2R) + \\frac{1}{3}(2 \\times 6) = \\frac{4R}{3} + 4$.\n- Equating: $\\frac{4R}{3} + 4 = 21 \\Rightarrow \\frac{4R}{3} = 17 \\Rightarrow R = \\frac{51}{4} = 12\\frac{3}{4}\\%$.\n- $R + 7\\frac{1}{4} = 12\\frac{3}{4}\\% + 7\\frac{1}{4}\\% = 20\\%$.\n**Final Answer:** $20\\%$.",
  },
  {
    questionId: "22OS2.Q24",
    question:
      "A prize fund is divided among P, Q and R directly in proportion to the squares of their scores and inversely in proportion to their ages. Their scores are in the ratio $2 : 3 : 4$ and their ages in the ratio $3 : 4 : 5$. If R receives ₹33,600 more than P, how much does Q receive?",
    options: ["₹ 38,400", "₹39,600", "₹40,000", "₹40,500"],
    answer: 3,
    ...META_22OS2,
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    explanation:
      "**Concept / Formula:** Share $\\propto \\frac{\\text{Score}^2}{\\text{Age}}$.\n**Step-by-Step Calculation:**\n- $P : Q : R = \\frac{4}{3} : \\frac{9}{4} : \\frac{16}{5}$. Multiply by $\\text{LCM}(3, 4, 5) = 60 : 80 : 135 : 192$.\n- $R - P = 192 - 80 = 112\\text{ units} = ₹33,600 \\Rightarrow 1\\text{ unit} = ₹300$.\n- $Q = 135 \\times 300 = ₹40,500$.\n**Final Answer:** $₹40,500$.",
  },
  {
    questionId: "22OS2.Q25",
    question:
      "A loan of ₹18,000 is repaid in 11 equal monthly instalments of ₹1,800 each, payable at the end of successive months starting from the first month. If interest is simple, what annual rate of interest is implied by these instalments under the standard average-due-date method?",
    options: ["20%", "18%", "22%", "24%"],
    answer: 0,
    ...META_22OS2,
    headingId: "arithmetic",
    topic: "Simple Interest",
    explanation:
      "**Concept / Formula:** Under the average-due-date method, 11 equal end-of-month payments have an average period of $\\frac{1 + 11}{2} = 6\\text{ months} = 0.5\\text{ year}$.\n**Step-by-Step Calculation:**\n- Total paid $= 11 \\times 1,800 = ₹19,800 \\Rightarrow \\text{Interest} = 19,800 - 18,000 = ₹1,800$.\n- $1,800 = \\frac{18,000 \\times R \\times 0.5}{100} = 90R \\Rightarrow R = 20\\%$.\n**Final Answer:** $20\\%$.",
  },
];

import type { Raw2026QuestionInput } from "../../types/question";
import {
  buildBarGraphSvg,
  buildDualFrequencyPolygonSvg,
  buildFrequencyPolygonSvg,
  buildGroupedBarSvg,
  buildHistogramSvg,
  buildPieChartSvg,
} from "./maths2026_di_charts";

/**
 * SSC CGL 2026 Tier 1 — Quantitative Aptitude (Maths)
 * Batch 3A:
 *   - 15 Oct 2026 • 10:00 AM (Shift-1) [15OS1]: Q21–Q25 (5 Qs; completes 15OS1)
 *   - 15 Oct 2026 • 01:30 PM (Shift-2) [15OS2]: Q1–Q25 (25 Qs)
 *   - 15 Oct 2026 • 05:00 PM (Shift-3) [15OS3]: Q1–Q25 (25 Qs)
 *   - 16 Oct 2026 • 10:00 AM (Shift-1) [16OS1]: Q1–Q25 (25 Qs)
 * Total: 80 verified questions.
 */

const META_15OS1 = {
  shiftCode: "15OS1",
  shiftLabel: "15 Oct Shift 1",
  examDateLabel: "15 Oct 2026 • 10:00 AM (Shift-1)",
};
const META_15OS2 = {
  shiftCode: "15OS2",
  shiftLabel: "15 Oct Shift 2",
  examDateLabel: "15 Oct 2026 • 01:30 PM (Shift-2)",
};
const META_15OS3 = {
  shiftCode: "15OS3",
  shiftLabel: "15 Oct Shift 3",
  examDateLabel: "15 Oct 2026 • 05:00 PM (Shift-3)",
};
const META_16OS1 = {
  shiftCode: "16OS1",
  shiftLabel: "16 Oct Shift 1",
  examDateLabel: "16 Oct 2026 • 10:00 AM (Shift-1)",
};

const SVG_15OS2_Q15 = buildPieChartSvg({
  title: "Percentage (%)",
  slices: [
    { label: "Public Bus", value: 40 },
    { label: "Metro Rail", value: 20 },
    { label: "Personal Car", value: 15 },
    { label: "Two-Wheeler", value: 15 },
    { label: "Walking/Cycling", value: 10 },
  ],
});

const SVG_15OS2_Q16 = buildDualFrequencyPolygonSvg({
  title: "Mall Store Footfall: Weekdays vs. Weekends",
  xLabel: "Time Spent in Mall (Minutes)",
  yLabel: "Number of Visitors",
  labels: ["0-30", "30-60", "60-90", "90-120", "120-150", "150-180", "180-210"],
  seriesA: { name: "Weekday Frequency", values: [0, 34, 100, 85, 30, 22, 0], color: "#2563eb" },
  seriesB: { name: "Weekend Frequency", values: [0, 20, 65, 120, 95, 31, 0], color: "#dc2626" },
  yMax: 140,
  yStep: 20,
});

const SVG_15OS2_Q20 = buildHistogramSvg({
  title: "Daily Mobile Usage of 100 Students",
  xLabel: "Hours",
  yLabel: "Number of Students",
  bars: [
    { label: "0-1", value: 8 },
    { label: "1-2", value: 15 },
    { label: "2-3", value: 22 },
    { label: "3-4", value: 25 },
    { label: "4-5", value: 18 },
    { label: "5-6", value: 9 },
    { label: "6-7", value: 3 },
  ],
  yMax: 25,
  yStep: 6,
  barColor: "#64748b",
});

const SVG_15OS2_Q24 = buildBarGraphSvg({
  title: "Number of Components Produced by Shift (Baseline)",
  xLabel: "Shift: Baseline",
  yLabel: "Number of Components Produced",
  bars: [
    { label: "Shift 1", value: 60 },
    { label: "Shift 2", value: 75 },
    { label: "Shift 3", value: 60 },
    { label: "Shift 4", value: 101 },
    { label: "Shift 5", value: 83 },
    { label: "Shift 6", value: 61 },
  ],
  yMax: 120,
  yStep: 20,
  barColor: "#64748b",
});

const SVG_15OS3_Q15 = buildHistogramSvg({
  title: "Number of Employees",
  xLabel: "Class Interval (time in minutes)",
  yLabel: "Frequency (Number of employees)",
  bars: [
    { label: "8-9", value: 16 },
    { label: "9-13", value: 18 },
    { label: "13-18", value: 23 },
    { label: "18-24", value: 20 },
    { label: "24-31", value: 11 },
    { label: "31-40", value: 12 },
    { label: "40-50", value: 10 },
  ],
  yMax: 25,
  yStep: 5,
  barColor: "#475569",
});

const SVG_15OS3_Q16 = buildFrequencyPolygonSvg({
  title: "Daily steps walked in Hundreds",
  xLabel: "Steps walked",
  yLabel: "Number of people",
  points: [
    { label: "0-20", value: 0 },
    { label: "20-40", value: 3 },
    { label: "40-60", value: 7 },
    { label: "60-80", value: 14 },
    { label: "80-100", value: 20 },
    { label: "100-120", value: 11 },
    { label: "120-140", value: 5 },
    { label: "140-160", value: 0 },
  ],
  yMax: 25,
  yStep: 5,
});

const SVG_15OS3_Q22 = buildPieChartSvg({
  title: "Allocation (%)",
  slices: [
    { label: "Equity", value: 40 },
    { label: "Debt Funds", value: 30 },
    { label: "Gold", value: 15 },
    { label: "Real Estate", value: 10 },
    { label: "Cash", value: 5 },
  ],
});

const SVG_15OS3_Q25 = buildGroupedBarSvg({
  title: "Node A Data Recovery vs Node B Data Recovery",
  xLabel: "Testing Scenario",
  yLabel: "Data Recovery (Terabytes/hr)",
  series: [
    { name: "Node A Data Recovery", color: "#475569" },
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

const SVG_16OS1_Q1 = buildFrequencyPolygonSvg({
  title: "Number of Days",
  xLabel: "Class Interval",
  yLabel: "Number of Days",
  points: [
    { label: "0 - 50", value: 4 },
    { label: "50 - 100", value: 10 },
    { label: "100 - 150", value: 18 },
    { label: "150 - 200", value: 12 },
    { label: "200 - 250", value: 6 },
  ],
  yMax: 20,
  yStep: 2,
  hideValues: true,
});

const SVG_16OS1_Q3 = buildGroupedBarSvg({
  title: "CITY-WISE ZONE DATA",
  xLabel: "City",
  yLabel: "Value",
  series: [
    { name: "Zone A", color: "#94a3b8" },
    { name: "Zone B", color: "#cbd5e1" },
    { name: "Zone C", color: "#475569" },
  ],
  groups: [
    { label: "Delhi", values: [320, 310, 330] },
    { label: "Mumbai", values: [220, 210, 215] },
    { label: "Kolkata", values: [290, 280, 275] },
    { label: "Chennai", values: [250, 240, 245] },
    { label: "Lucknow", values: [310, 305, 315] },
  ],
  yMin: 150,
  yMax: 350,
  yStep: 20,
  hideValues: true,
});

const SVG_16OS1_Q16 = buildPieChartSvg({
  title: "Budget Allocation (%)",
  slices: [
    { label: "Salaries", value: 25 },
    { label: "Marketing", value: 25 },
    { label: "Research & Development", value: 20 },
    { label: "Infrastructure", value: 20 },
    { label: "Miscellaneous", value: 10 },
  ],
});

export const MATHS_2026_BATCH_3A: Raw2026QuestionInput[] = [
  // =========================================================================
  // 15 Oct 2026 • 10:00 AM (Shift-1) [15OS1] — Q21 to Q25
  // =========================================================================
  {
    questionId: "15OS1.Q21",
    question:
      "Tangents PA and PB are drawn to a circle with center O from point P outside the circle. If the angle between the tangents $\\angle APB = 60^\\circ$ and the radius $OA = 10\\text{ cm}$, find the length of the chord AB.",
    options: ["$10\\sqrt{3}\\text{ cm}$", "12 cm", "$14\\sqrt{3}\\text{ cm}$", "18 cm"],
    answer: 0,
    ...META_15OS1,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** Tangents from an external point are equal ($PA = PB$). Since $\\angle APB = 60^\\circ$, $\\triangle PAB$ is equilateral ($AB = PA$).\n**Step-by-Step Calculation:**\n- $OP$ bisects $\\angle APB$, so $\\angle APO = 30^\\circ$ and $\\angle OAP = 90^\\circ$.\n- In right $\\triangle OAP$, $\\tan 30^\\circ = \\frac{OA}{PA} \\Rightarrow PA = \\frac{10}{1/\\sqrt{3}} = 10\\sqrt{3}\\text{ cm}$.\n- Since $\\triangle PAB$ is equilateral, $AB = PA = 10\\sqrt{3}\\text{ cm}$.\n**Final Answer:** $10\\sqrt{3}\\text{ cm}$.",
  },
  {
    questionId: "15OS1.Q22",
    question:
      "A pendulum of length 75 cm swings through an angle of $24^\\circ$. What is the length of the arc traced by its bob? (Use $\\pi = 3.14$)",
    options: ["25.6 cm", "28.4 cm", "31.4 cm", "38.6 cm"],
    answer: 2,
    ...META_15OS1,
    headingId: "mensuration",
    topic: "Circle",
    explanation:
      "**Concept / Formula:** $\\text{Arc length} = 2\\pi r \\times \\frac{\\theta}{360^\\circ}$.\n**Step-by-Step Calculation:**\n- $\\text{Arc} = 2 \\times 3.14 \\times 75 \\times \\frac{24^\\circ}{360^\\circ} = 6.28 \\times 75 \\times \\frac{1}{15} = 6.28 \\times 5 = 31.4\\text{ cm}$.\n**Final Answer:** $31.4\\text{ cm}$.",
  },
  {
    questionId: "15OS1.Q23",
    question:
      "Two circles of different radii intersect at two points, A and B. A direct common tangent touches the circles at points P and Q. If the extension of the common chord AB meets the tangent line PQ at point X, and $PX = 6\\text{ cm}$, find the length of the segment PQ in centimeters.",
    options: ["9 cm", "10 cm", "12 cm", "16 cm"],
    answer: 2,
    ...META_15OS1,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** By the tangent-secant theorem on both circles, $XP^2 = XA \\cdot XB$ and $XQ^2 = XA \\cdot XB$, so the radical axis bisects the common tangent ($PX = XQ$).\n**Step-by-Step Calculation:**\n- $XQ = PX = 6\\text{ cm}$.\n- $PQ = PX + XQ = 6 + 6 = 12\\text{ cm}$.\n**Final Answer:** $12\\text{ cm}$.",
  },
  {
    questionId: "15OS1.Q24",
    question: "Given that $m - n = 7$ and $mn = 18$, find the value of $(m + n)^2$.",
    options: ["49", "324", "72", "121"],
    answer: 3,
    ...META_15OS1,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $(m + n)^2 = (m - n)^2 + 4mn$.\n**Step-by-Step Calculation:**\n- $(m + n)^2 = 7^2 + 4(18) = 49 + 72 = 121$.\n**Final Answer:** $121$.",
  },
  {
    questionId: "15OS1.Q25",
    question:
      "A tank initially contains 200 litres of a mixture of alcohol and water in the ratio 9:11. A certain volume of the mixture is removed and replaced with an equal volume of pure alcohol, making the new ratio of alcohol to water 3:2. Approximately how many litres of the mixture were replaced (rounded to two decimal places)?",
    options: ["54.55 litres", "51.25 litres", "67.05 litres", "35.55 litres"],
    answer: 0,
    ...META_15OS1,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Track the component NOT being added (water): $\\frac{\\text{Final Water}}{\\text{Initial Water}} = 1 - \\frac{x}{V}$.\n**Step-by-Step Calculation:**\n- Initial water share $= \\frac{11}{9 + 11} = \\frac{11}{20}$; final water share $= \\frac{2}{3 + 2} = \\frac{2}{5} = \\frac{8}{20}$.\n- $1 - \\frac{x}{200} = \\frac{8}{11} \\Rightarrow \\frac{x}{200} = \\frac{3}{11} \\Rightarrow x = \\frac{600}{11} \\approx 54.55\\text{ litres}$.\n**Final Answer:** $54.55\\text{ litres}$.",
  },

  // =========================================================================
  // 15 Oct 2026 • 01:30 PM (Shift-2) [15OS2] — Q1 to Q25
  // =========================================================================
  {
    questionId: "15OS2.Q1",
    question:
      "A car's speed is decreased by 20%, and it reaches its destination 15 minutes later than the scheduled time. What is the usual time (in minutes) taken by the car to cover the journey.",
    options: ["40 minutes", "60 minutes", "80 minutes", "100 minutes"],
    answer: 1,
    ...META_15OS2,
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    explanation:
      "**Concept / Formula:** For fixed distance, $S \\propto \\frac{1}{T}$. Speed ratio $5 : 4 \\Rightarrow$ Time ratio $4 : 5$.\n**Step-by-Step Calculation:**\n- Time increases by $5 - 4 = 1\\text{ unit} = 15\\text{ minutes}$.\n- Usual time $= 4 \\times 15 = 60\\text{ minutes}$.\n**Final Answer:** $60\\text{ minutes}$.",
  },
  {
    questionId: "15OS2.Q2",
    question:
      "Akhil can complete a work in 24 days. Shyam can complete the same work in 12 days. If both of them work together, in how many days can they complete the same work?",
    options: ["4 days", "6 days", "8 days", "10 days"],
    answer: 2,
    ...META_15OS2,
    headingId: "arithmetic",
    topic: "Time & Work",
    explanation:
      "**Concept / Formula:** Combined time $= \\frac{A \\times B}{A + B}$.\n**Step-by-Step Calculation:**\n- $\\text{Days} = \\frac{24 \\times 12}{24 + 12} = \\frac{288}{36} = 8\\text{ days}$.\n**Final Answer:** $8\\text{ days}$.",
  },
  {
    questionId: "15OS2.Q3",
    question:
      "A man traveling at 24 km/h reaches his destination 5 minutes late. If he increases his speed to 30 km/h, he arrives 4 minutes before the scheduled time. Find the time taken (in minutes) by him to cover the same distance at a speed of 27 km/h.",
    options: ["20 minutes", "55 minutes", "35 minutes", "40 minutes"],
    answer: 3,
    ...META_15OS2,
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    explanation:
      "**Concept / Formula:** $D = \\frac{S_1 \\times S_2}{S_2 - S_1} \\times \\Delta t$.\n**Step-by-Step Calculation:**\n- $\\Delta t = 5 + 4 = 9\\text{ min} = \\frac{9}{60}\\text{ h}$.\n- $D = \\frac{24 \\times 30}{30 - 24} \\times \\frac{9}{60} = 120 \\times \\frac{9}{60} = 18\\text{ km}$.\n- Time at $27\\text{ km/h} = \\frac{18}{27} \\times 60 = 40\\text{ minutes}$.\n**Final Answer:** $40\\text{ minutes}$.",
  },
  {
    questionId: "15OS2.Q4",
    question:
      "The line described by the equation $y = mx + c$ passes through the points $(1, 4)$ and $(-2, -5)$. Determine the values of $m$ and $c$.",
    options: ["$m = 3$, $c = 1$", "$m = 1$, $c = 3$", "$m = 3$, $c = -1$", "$m = -3$, $c = 7$"],
    answer: 0,
    ...META_15OS2,
    headingId: "algebra",
    topic: "Coordinate Geometry",
    explanation:
      "**Concept / Formula:** Slope $m = \\frac{y_2 - y_1}{x_2 - x_1}$, then substitute a point to find $c$.\n**Step-by-Step Calculation:**\n- $m = \\frac{-5 - 4}{-2 - 1} = \\frac{-9}{-3} = 3$.\n- From $(1, 4) : 4 = 3(1) + c \\Rightarrow c = 1$.\n**Final Answer:** $m = 3, c = 1$.",
  },
  {
    questionId: "15OS2.Q5",
    question:
      "Find the area of the region bounded by the graphs $y = 2x + 4$, $y = -x + 7$, and the y-axis.",
    options: ["1.5 sq. units", "2.5 sq. units", "3.5 sq. units", "4.5 sq. units"],
    answer: 0,
    ...META_15OS2,
    headingId: "algebra",
    topic: "Graph of Linear Equations",
    explanation:
      "**Concept / Formula:** Find the y-intercepts (base along y-axis) and the $x$-coordinate of intersection (height).\n**Step-by-Step Calculation:**\n- On y-axis ($x = 0$): $y_1 = 4$ and $y_2 = 7 \\Rightarrow \\text{base} = 7 - 4 = 3$.\n- Intersection: $2x + 4 = -x + 7 \\Rightarrow 3x = 3 \\Rightarrow x = 1$ (height $= 1$).\n- $\\text{Area} = \\frac{1}{2} \\times 3 \\times 1 = 1.5\\text{ sq. units}$.\n**Final Answer:** $1.5\\text{ sq. units}$.",
  },
  {
    questionId: "15OS2.Q6",
    question:
      "A chord of a circle subtends an angle of $70^\\circ$ at the centre. What angle does the same chord subtend at a point on the circumference lying in the opposite segment of the circle?",
    options: ["$140^\\circ$", "$35^\\circ$", "$125^\\circ$", "$55^\\circ$"],
    answer: 1,
    ...META_15OS2,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** The angle subtended by a chord at any point on the circumference in the major segment (opposite the centre-side minor arc) is half the central angle.\n**Step-by-Step Calculation:**\n- $\\theta = \\frac{1}{2} \\times 70^\\circ = 35^\\circ$.\n**Final Answer:** $35^\\circ$.",
  },
  {
    questionId: "15OS2.Q7",
    question:
      "From the top of a building 50 m high, the angles of depression of the top and bottom of a tower are $45^\\circ$ and $60^\\circ$ respectively. Find the approximate height of the tower.",
    options: ["16 m", "31 m", "21 m", "29 m"],
    answer: 2,
    ...META_15OS2,
    headingId: "trigonometry",
    topic: "Heights & Distances",
    explanation:
      "**Concept / Formula:** Let horizontal distance be $d$ and height difference be $50 - h$. At $45^\\circ$, $50 - h = d$; at $60^\\circ$, $\\tan 60^\\circ = \\frac{50}{d}$.\n**Step-by-Step Calculation:**\n- $d = \\frac{50}{\\sqrt{3}} \\approx \\frac{50}{1.732} \\approx 28.87\\text{ m}$.\n- $h = 50 - 28.87 = 21.13\\text{ m} \\approx 21\\text{ m}$.\n**Final Answer:** $21\\text{ m}$.",
  },
  {
    questionId: "15OS2.Q8",
    question:
      "The volume of a cube is increased to 172.8%. By what percentage is the side of the cube increased?",
    options: ["14.5%", "17%", "11.5%", "20%"],
    answer: 3,
    ...META_15OS2,
    headingId: "mensuration",
    topic: "Cuboid",
    explanation:
      "**Concept / Formula:** $\\frac{V_{\\text{new}}}{V_{\\text{old}}} = \\left(\\frac{a_{\\text{new}}}{a_{\\text{old}}}\\right)^3$.\n**Step-by-Step Calculation:**\n- $\\left(\\frac{a_{\\text{new}}}{a_{\\text{old}}}\\right)^3 = 1.728 = (1.2)^3 \\Rightarrow \\frac{a_{\\text{new}}}{a_{\\text{old}}} = 1.2$.\n- Percentage increase $= (1.2 - 1) \\times 100\\% = 20\\%$.\n**Final Answer:** $20\\%$.",
  },
  {
    questionId: "15OS2.Q9",
    question:
      "The perimeter of a rhombus is 40 cm and one of its angles is $60^\\circ$. Find the area of the rhombus.",
    options: ["$50\\sqrt{3}\\text{ cm}^2$", "$25\\sqrt{3}\\text{ cm}^2$", "$75\\sqrt{3}\\text{ cm}^2$", "$60\\sqrt{3}\\text{ cm}^2$"],
    answer: 0,
    ...META_15OS2,
    headingId: "geometry",
    topic: "Quadrilaterals",
    explanation:
      "**Concept / Formula:** Area of a rhombus $= a^2 \\sin\\theta$.\n**Step-by-Step Calculation:**\n- Side $a = \\frac{40}{4} = 10\\text{ cm}$.\n- $\\text{Area} = 10^2 \\sin 60^\\circ = 100 \\times \\frac{\\sqrt{3}}{2} = 50\\sqrt{3}\\text{ cm}^2$.\n**Final Answer:** $50\\sqrt{3}\\text{ cm}^2$.",
  },
  {
    questionId: "15OS2.Q10",
    question:
      "If $\\frac{(7\\sin\\theta + 4\\cos\\theta)}{(9\\sin\\theta - 2\\cos\\theta)} = \\frac{5}{4}$, then the value of $\\frac{(\\tan^2\\theta + 5)}{(\\tan^2\\theta - 5)}$.",
    options: ["$-\\frac{2121}{769}$", "$\\frac{2121}{769}$", "$\\frac{769}{2121}$", "$-\\frac{769}{2121}$"],
    answer: 0,
    ...META_15OS2,
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    explanation:
      "**Concept / Formula:** Divide numerator and denominator by $\\cos\\theta$ to solve for $\\tan\\theta$.\n**Step-by-Step Calculation:**\n- $\\frac{7\\tan\\theta + 4}{9\\tan\\theta - 2} = \\frac{5}{4} \\Rightarrow 28\\tan\\theta + 16 = 45\\tan\\theta - 10 \\Rightarrow 17\\tan\\theta = 26 \\Rightarrow \\tan\\theta = \\frac{26}{17}$.\n- $\\tan^2\\theta = \\frac{676}{289}$.\n- $\\frac{\\frac{676}{289} + 5}{\\frac{676}{289} - 5} = \\frac{676 + 1445}{676 - 1445} = -\\frac{2121}{769}$.\n**Final Answer:** $-\\frac{2121}{769}$.",
  },
  {
    questionId: "15OS2.Q11",
    question:
      "A right prism has a regular hexagonal base. The capacity of the prism is $405\\sqrt{3}\\text{ cm}^3$ and its height is 15 cm. What is the total lateral surface area of this hexagonal prism (in $\\text{cm}^2$)?",
    options: ["$270\\sqrt{2}\\text{ cm}^2$", "$190\\sqrt{2}\\text{ cm}^2$", "$310\\sqrt{3}\\text{ cm}^2$", "$210\\sqrt{3}\\text{ cm}^2$"],
    answer: 0,
    ...META_15OS2,
    headingId: "mensuration",
    topic: "Right Prism",
    explanation:
      "**Concept / Formula:** $\\text{Volume} = \\text{Base Area} \\times h = \\frac{3\\sqrt{3}}{2}a^2 h$ and $\\text{LSA} = 6ah$.\n**Step-by-Step Calculation:**\n- $\\frac{3\\sqrt{3}}{2}a^2 \\times 15 = 405\\sqrt{3} \\Rightarrow a^2 = \\frac{405 \\times 2}{45} = 18 \\Rightarrow a = 3\\sqrt{2}\\text{ cm}$.\n- $\\text{LSA} = 6 \\times 3\\sqrt{2} \\times 15 = 270\\sqrt{2}\\text{ cm}^2$.\n**Final Answer:** $270\\sqrt{2}\\text{ cm}^2$.",
  },
  {
    questionId: "15OS2.Q12",
    question:
      "In a society, men, women and children live. The average ages of men, women, and children are 48, 42, and 12, respectively. The average age of men and women is 46, while the average age of women and children is 30. So what will be the average age of children and men?",
    options: ["24 years", "39 years", "42 years", "45 years"],
    answer: 1,
    ...META_15OS2,
    headingId: "arithmetic",
    topic: "Averages",
    explanation:
      "**Concept / Formula:** Use alligation pairwise to find the ratio $M : W : C$, then compute weighted average of $M$ and $C$.\n**Step-by-Step Calculation:**\n- $M : W = (46 - 42) : (48 - 46) = 4 : 2 = 2 : 1 = 6 : 3$.\n- $W : C = (30 - 12) : (42 - 30) = 18 : 12 = 3 : 2$.\n- Combined $M : W : C = 6 : 3 : 2$.\n- Average of $C$ and $M = \\frac{6(48) + 2(12)}{6 + 2} = \\frac{288 + 24}{8} = \\frac{312}{8} = 39\\text{ years}$.\n**Final Answer:** $39\\text{ years}$.",
  },
  {
    questionId: "15OS2.Q13",
    question:
      "Two right circular cylinders have equal volumes. If the ratio of their radii is 3: 5, find the ratio of their heights.",
    options: ["9:25", "25:9", "9:20", "20:9"],
    answer: 1,
    ...META_15OS2,
    headingId: "mensuration",
    topic: "Cylinder",
    explanation:
      "**Concept / Formula:** Equal volumes $\\Rightarrow r_1^2 h_1 = r_2^2 h_2 \\Rightarrow \\frac{h_1}{h_2} = \\left(\\frac{r_2}{r_1}\\right)^2$.\n**Step-by-Step Calculation:**\n- $\\frac{h_1}{h_2} = \\left(\\frac{5}{3}\\right)^2 = \\frac{25}{9} \\Rightarrow 25:9$.\n**Final Answer:** $25:9$.",
  },
  {
    questionId: "15OS2.Q14",
    question:
      "A shopkeeper earns a profit of ₹60 after giving a discount of 10% on an article. If his profit percentage is 20%, what is the marked price of the article?",
    options: ["₹320", "₹440", "₹400", "₹350"],
    answer: 2,
    ...META_15OS2,
    headingId: "arithmetic",
    topic: "Discount",
    explanation:
      "**Concept / Formula:** $20\\%$ of $CP = \\text{Profit}$, and $SP = MP \\times (1 - d\\%)$.\n**Step-by-Step Calculation:**\n- $20\\%\\text{ of }CP = ₹60 \\Rightarrow CP = ₹300$.\n- $SP = 300 + 60 = ₹360$.\n- $MP = \\frac{360}{0.9} = ₹400$.\n**Final Answer:** $₹400$.",
  },
  {
    questionId: "15OS2.Q15",
    question:
      "The pie-chart presented below illustrates the percentage-wise distribution of various transportation modes used. Analyse the chart carefully and answer the question that follows.\nSuppose the city intends to increase the share of 'Metro Rail' by 5% while decreasing the share of 'Public Bus' by 5%, keeping all other modes of transport unchanged. What will be the resulting ratio of 'Metro Rail' users to 'Walking/Cycling' users?",
    options: ["2:1", "5:2", "4:1", "3:2"],
    answer: 1,
    ...META_15OS2,
    headingId: "data-interpretation",
    topic: "Pie Chart",
    diagram: SVG_15OS2_Q15,
    explanation:
      "**Concept / Formula:** Adjust the given percentage share of Metro Rail directly and take the ratio.\n**Step-by-Step Calculation:**\n- New Metro Rail share $= 20\\% + 5\\% = 25\\%$.\n- Walking/Cycling share $= 10\\%$(unchanged).\n- Ratio $= 25 : 10 = 5 : 2$.\n**Final Answer:** $5:2$.",
  },
  {
    questionId: "15OS2.Q16",
    question:
      "Read the following frequency polygon which represents class interval (Time Spent in Mall (Minutes)) on the x-axis and frequency (Number of Visitors) on the y-axis, and answer the following question:\nSuppose the mall management charges a dynamic parking fee based on the time spent by visitors: ₹50 for under 60 minutes, ₹100 for 60–120 minutes, and ₹200 for over 120 minutes. What is the ratio of the total revenue collected on the Weekend compared to Weekdays from these mapped cohorts?",
    options: ["$\\frac{139}{102}$", "$\\frac{149}{102}$", "$\\frac{149}{155}$", "$\\frac{139}{155}$"],
    answer: 1,
    ...META_15OS2,
    headingId: "data-interpretation",
    topic: "Frequency Polygon & Line Graph",
    diagram: SVG_15OS2_Q16,
    explanation:
      "**Concept / Formula:** Sum visitors in each fee bracket ($<60$, $60\\text{-}120$, $>120$) and multiply by ₹50, ₹100, and ₹200 respectively.\n**Step-by-Step Calculation:**\n- **Weekend:** $(0 + 20)\\times 50 + (65 + 120)\\times 100 + (95 + 31 + 0)\\times 200 = 1000 + 18500 + 25200 = ₹44,700$.\n- **Weekday:** $(0 + 34)\\times 50 + (100 + 85)\\times 100 + (30 + 22 + 0)\\times 200 = 1700 + 18500 + 10400 = ₹30,600$.\n- Ratio $= \\frac{44700}{30600} = \\frac{149}{102}$.\n**Final Answer:** $\\frac{149}{102}$.",
  },
  {
    questionId: "15OS2.Q17",
    question:
      "₹40,000 is invested with annual compounding. The interest rate is 8% for the first year, 12% for the second year, and 10% for the third year. Find the compound interest earned.",
    options: ["₹14,666.90", "₹12,444.40", "₹11,111.20", "₹13,222.40"],
    answer: 3,
    ...META_15OS2,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** $A = P(1 + r_1)(1 + r_2)(1 + r_3)$ and $CI = A - P$.\n**Step-by-Step Calculation:**\n- $A = 40000 \\times 1.08 \\times 1.12 \\times 1.10 = 40000 \\times 1.33056 = ₹53,222.40$.\n- $CI = 53222.40 - 40000 = ₹13,222.40$.\n**Final Answer:** $₹13,222.40$.",
  },
  {
    questionId: "15OS2.Q18",
    question:
      "The difference between the squares of two consecutive even numbers is 84. Find the square root of their sum.",
    options: ["$\\sqrt{20}$", "$\\sqrt{22}$", "$\\sqrt{42}$", "$\\sqrt{45}$"],
    answer: 2,
    ...META_15OS2,
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    explanation:
      "**Concept / Formula:** $b^2 - a^2 = (b - a)(b + a)$. Since consecutive even numbers differ by $2$, $b + a = \\frac{b^2 - a^2}{2}$.\n**Step-by-Step Calculation:**\n- Sum $= \\frac{84}{2} = 42$.\n- Square root of sum $= \\sqrt{42}$.\n**Final Answer:** $\\sqrt{42}$.",
  },
  {
    questionId: "15OS2.Q19",
    question:
      "Pratiksha is preparing the soil for a new batch of strawberry planters and uses two different types of organic potting mix: Mix A contains coco peat and vermicompost in the ratio 3:4, while mix B contains coco peat and vermicompost in the ratio 5:9. If Pratiksha takes equal weights of Mixes A and B to blend them together, what will be the new ratio of coco peat to vermicompost in the final blend?",
    options: ["2:3", "4:11", "11:17", "13:19"],
    answer: 2,
    ...META_15OS2,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Equalize total parts ($7$ and $14 \\Rightarrow \\text{LCM } 14$) before adding.\n**Step-by-Step Calculation:**\n- Mix A ($3:4 = 6:8$, total $14$); Mix B ($5:9$, total $14$).\n- Combined ratio $= (6 + 5) : (8 + 9) = 11 : 17$.\n**Final Answer:** $11:17$.",
  },
  {
    questionId: "15OS2.Q20",
    question:
      "A survey was conducted among 100 students at a senior secondary school to find out the average time they spend on mobile phones each day. The data collected is shown in the graph below:\nA school counsellor randomly selects 1 student from this surveyed group of 100 to discuss screen time habits. What is the probability that the chosen student is a heavy user (spending 4 or more hours daily)?",
    options: ["$\\frac{9}{100}$", "$\\frac{3}{10}$", "$\\frac{7}{10}$", "$\\frac{18}{100}$"],
    answer: 1,
    ...META_15OS2,
    headingId: "data-interpretation",
    topic: "Histogram",
    diagram: SVG_15OS2_Q20,
    explanation:
      "**Concept / Formula:** Sum frequencies for intervals starting from 4 hours ($4\\text{-}5, 5\\text{-}6, 6\\text{-}7$) and divide by 100.\n**Step-by-Step Calculation:**\n- Heavy users $= 18 + 9 + 3 = 30$.\n- Probability $= \\frac{30}{100} = \\frac{3}{10}$.\n**Final Answer:** $\\frac{3}{10}$.",
  },
  {
    questionId: "15OS2.Q21",
    question:
      "In $\\triangle ABD$, the angle bisector of $\\angle B$ meets $AD$ at $E$. If $AB = 10\\text{ units}$ and $BD = 6\\text{ units}$, find the ratio $AE : ED$.",
    options: ["3 : 2", "5 : 3", "4 : 3", "2 : 1"],
    answer: 1,
    ...META_15OS2,
    headingId: "geometry",
    topic: "Triangle",
    explanation:
      "**Concept / Formula:** Internal Angle Bisector Theorem: $\\frac{AE}{ED} = \\frac{AB}{BD}$.\n**Step-by-Step Calculation:**\n- $AE : ED = 10 : 6 = 5 : 3$.\n**Final Answer:** $5 : 3$.",
  },
  {
    questionId: "15OS2.Q22",
    question:
      "Simplify the following decimal radical expression completely:\n$\\sqrt{6.25} - \\sqrt{2.25} + \\sqrt{0.25}$",
    options: ["$\\frac{1}{2}$", "$\\frac{5}{2}$", "$\\frac{7}{2}$", "$\\frac{3}{2}$"],
    answer: 3,
    ...META_15OS2,
    headingId: "number-system",
    topic: "Squares & Cubes",
    explanation:
      "**Concept / Formula:** Evaluate each perfect decimal square root directly.\n**Step-by-Step Calculation:**\n- $\\sqrt{6.25} - \\sqrt{2.25} + \\sqrt{0.25} = 2.5 - 1.5 + 0.5 = 1.5 = \\frac{3}{2}$.\n**Final Answer:** $\\frac{3}{2}$.",
  },
  {
    questionId: "15OS2.Q23",
    question:
      "Let $x = \\sqrt{5} + \\sqrt{3}$ and $y = \\sqrt{5} - \\sqrt{3}$. What is the value of $\\frac{x^2 + y^2}{xy}$ ?",
    options: ["12", "8", "16", "24"],
    answer: 1,
    ...META_15OS2,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** $(\\sqrt{a} + \\sqrt{b})^2 + (\\sqrt{a} - \\sqrt{b})^2 = 2(a + b)$ and $xy = a - b$.\n**Step-by-Step Calculation:**\n- $x^2 + y^2 = 2(5 + 3) = 16$, $xy = 5 - 3 = 2$.\n- $\\frac{x^2 + y^2}{xy} = \\frac{16}{2} = 8$.\n**Final Answer:** $8$.",
  },
  {
    questionId: "15OS2.Q24",
    question:
      "A heavy machinery manufacturing plant closely monitors its factory output volume of essential car components across six consecutive working shifts. The observations are illustrated in the bar graph below:\nThe factory operates under a strict optimization baseline target requiring exactly 80 individual components to be produced during each shift. Shorter tallies introduce a deficit, while output above 80 introduces a surplus that can mitigate existing deficits.\nFind the net final component deficit remaining at the end of all six shifts, expressed as a percentage of the total baseline target for all six shifts combined, rounded to two decimal places.",
    options: ["7.66%", "8.33%", "9.09%", "12.50%"],
    answer: 1,
    ...META_15OS2,
    headingId: "data-interpretation",
    topic: "Bar Graph",
    diagram: SVG_15OS2_Q24,
    explanation:
      "**Concept / Formula:** Net deficit $= (6 \\times 80) - \\text{Total Actual Output}$.\n**Step-by-Step Calculation:**\n- Total output $= 60 + 75 + 60 + 101 + 83 + 61 = 440$.\n- Total baseline $= 6 \\times 80 = 480$.\n- Net deficit $= 480 - 440 = 40 \\Rightarrow \\frac{40}{480} \\times 100\\% = 8.33\\%$.\n**Final Answer:** $8.33\\%$.",
  },
  {
    questionId: "15OS2.Q25",
    question:
      "If $x + y + z = 7$, $xy + yz + zx = 14$ and $xyz = 8$, what is the value of $x^3 + y^3 + z^3$?",
    options: ["67", "71", "73", "77"],
    answer: 2,
    ...META_15OS2,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $x^3 + y^3 + z^3 - 3xyz = (x + y + z)\\left[(x + y + z)^2 - 3(xy + yz + zx)\\right]$.\n**Step-by-Step Calculation:**\n- $x^3 + y^3 + z^3 = 7\\left(7^2 - 3 \\times 14\\right) + 3(8) = 7(49 - 42) + 24 = 49 + 24 = 73$.\n**Final Answer:** $73$.",
  },

  // =========================================================================
  // 15 Oct 2026 • 05:00 PM (Shift-3) [15OS3] — Q1 to Q25
  // =========================================================================
  {
    questionId: "15OS3.Q1",
    question: "If $\\sqrt{1 + \\frac{x}{121}} = \\frac{12}{11}$, find the value of $x$.",
    options: ["11", "20", "23", "18"],
    answer: 2,
    ...META_15OS3,
    headingId: "number-system",
    topic: "Squares & Cubes",
    explanation:
      "**Concept / Formula:** Quick trick when $\\sqrt{1 + \\frac{x}{a^2}} = \\frac{a + 1}{a} : x = (a + 1)^2 - a^2 = 2a + 1$.\n**Step-by-Step Calculation:**\n- With $a = 11 : x = 12^2 - 11^2 = 144 - 121 = 23$.\n**Final Answer:** $23$.",
  },
  {
    questionId: "15OS3.Q2",
    question: "If $x = 0.1\\overline{2}$ and $y = 0.\\overline{12}$, find the value of $x + y$.",
    options: ["$\\frac{1}{9}$", "$\\frac{241}{990}$", "$\\frac{23}{99}$", "$\\frac{71}{297}$"],
    answer: 1,
    ...META_15OS3,
    headingId: "number-system",
    topic: "Decimals",
    explanation:
      "**Concept / Formula:** Convert recurring decimals to fractions ($0.a\\overline{b} = \\frac{ab - a}{90}$, $0.\\overline{ab} = \\frac{ab}{99}$).\n**Step-by-Step Calculation:**\n- $x = \\frac{12 - 1}{90} = \\frac{11}{90}$ and $y = \\frac{12}{99}$.\n- $x + y = \\frac{121 + 120}{990} = \\frac{241}{990}$.\n**Final Answer:** $\\frac{241}{990}$.",
  },
  {
    questionId: "15OS3.Q3",
    question:
      "A tank can be filled in 15 hours under normal conditions. However, due to a leak at the bottom, it takes 20 hours to fill completely. If the tank is already full, how long will the leak alone take to empty it?",
    options: ["60 hours", "40 hours", "50 hours", "70 hours"],
    answer: 0,
    ...META_15OS3,
    headingId: "arithmetic",
    topic: "Pipes, Cistern, Race",
    explanation:
      "**Concept / Formula:** Leak time $= \\frac{T_1 \\times T_2}{T_2 - T_1}$.\n**Step-by-Step Calculation:**\n- $\\text{Time} = \\frac{15 \\times 20}{20 - 15} = \\frac{300}{5} = 60\\text{ hours}$.\n**Final Answer:** $60\\text{ hours}$.",
  },
  {
    questionId: "15OS3.Q4",
    question: "Find the mean proportional between $9 - 3\\sqrt{2}$ and $6 + 2\\sqrt{2}$.",
    options: ["$\\sqrt{53}$", "$\\sqrt{38}$", "$\\sqrt{42}$", "$\\sqrt{61}$"],
    answer: 2,
    ...META_15OS3,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Mean proportional $= \\sqrt{ab}$. Factor common constants first.\n**Step-by-Step Calculation:**\n- $(9 - 3\\sqrt{2})(6 + 2\\sqrt{2}) = 3(3 - \\sqrt{2}) \\cdot 2(3 + \\sqrt{2}) = 6(9 - 2) = 42$.\n- Mean proportional $= \\sqrt{42}$.\n**Final Answer:** $\\sqrt{42}$.",
  },
  {
    questionId: "15OS3.Q5",
    question:
      "The simple interest on a sum of money for 15 years is equal to $\\frac{3}{4}$ of the principal. If the principal is increased by 50% after 10 years, what will be the total interest at the end of the 15-year period?",
    options: [
      "$\\frac{7}{8}$ of the original principal",
      "$\\frac{5}{8}$ of the original principal",
      "$\\frac{1}{8}$ of the original principal",
      "$\\frac{3}{8}$ of the original principal",
    ],
    answer: 0,
    ...META_15OS3,
    headingId: "arithmetic",
    topic: "Simple Interest",
    explanation:
      "**Concept / Formula:** Split the 15 years into $10 + 5$ years and scale the last 5-year SI by $1.5$.\n**Step-by-Step Calculation:**\n- SI per 5 years on $P = \\frac{1}{3} \\times \\frac{3}{4}P = \\frac{1}{4}P$.\n- First 10 years: $2 \\times \\frac{1}{4}P = \\frac{1}{2}P$.\n- Next 5 years (at $1.5P$): $1.5 \\times \\frac{1}{4}P = \\frac{3}{8}P$.\n- Total SI $= \\frac{1}{2}P + \\frac{3}{8}P = \\frac{7}{8}P$.\n**Final Answer:** $\\frac{7}{8}$ of the original principal.",
  },
  {
    questionId: "15OS3.Q6",
    question:
      "Find the equation of the line parallel to $3x - 4y + 8 = 0$ passing through the point $(4, 1)$.",
    options: ["$3x - 4y - 8 = 0$", "$3x - 4y + 12 = 0$", "$4x + 3y - 19 = 0$", "$3x - 4y + 4 = 0$"],
    answer: 0,
    ...META_15OS3,
    headingId: "algebra",
    topic: "Coordinate Geometry",
    explanation:
      "**Concept / Formula:** Parallel lines keep the same $3x - 4y$ coefficients: $3x - 4y + k = 0$.\n**Step-by-Step Calculation:**\n- Substitute $(4, 1) : 3(4) - 4(1) + k = 0 \\Rightarrow 8 + k = 0 \\Rightarrow k = -8$.\n- Equation: $3x - 4y - 8 = 0$.\n**Final Answer:** $3x - 4y - 8 = 0$.",
  },
  {
    questionId: "15OS3.Q7",
    question:
      "₹1,20,000 is deposited at 10% per annum compound interest. After the first year, 50% of the interest is withdrawn. Find the balance at the end of the second year.",
    options: ["₹1,88,600", "₹1,68,600", "₹1,38,600", "₹1,58,600"],
    answer: 2,
    ...META_15OS3,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** Compute Year 1 interest, retain 50%, then apply 10% growth for Year 2.\n**Step-by-Step Calculation:**\n- Year 1 interest $= 10\\%$ of $1,20,000 = ₹12,000$. After withdrawing 50% ($₹6,000$), balance $= ₹1,26,000$.\n- Year 2 balance = 1$,26,000 \\times 1.1 = ₹1,38,600$.\n**Final Answer:** $₹1,38,600$.",
  },
  {
    questionId: "15OS3.Q8",
    question:
      "A cube with a surface area of $216\\text{ cm}^2$ is melted and recast into smaller cubes, each with a surface area of $24\\text{ cm}^2$. Find the number of smaller cubes.",
    options: ["15", "24", "27", "18"],
    answer: 2,
    ...META_15OS3,
    headingId: "mensuration",
    topic: "Cuboid",
    explanation:
      "**Concept / Formula:** Number of cubes $n = \\left(\\frac{SA_{\\text{big}}}{SA_{\\text{small}}}\\right)^{3/2}$.\n**Step-by-Step Calculation:**\n- $\\frac{SA_{\\text{big}}}{SA_{\\text{small}}} = \\frac{216}{24} = 9 \\Rightarrow \\text{side ratio} = 3 : 1$.\n- $n = 3^3 = 27$.\n**Final Answer:** $27$.",
  },
  {
    questionId: "15OS3.Q9",
    question:
      "From the top of a 75 m high lighthouse, the angles of depression of two ships approaching it along the same straight line are $30^\\circ$ and $45^\\circ$. Find the approximate distance between the two ships. (Use $\\sqrt{3}=1.732$)",
    options: ["50 m", "61 m", "59 m", "55 m"],
    answer: 3,
    ...META_15OS3,
    headingId: "trigonometry",
    topic: "Heights & Distances",
    explanation:
      "**Concept / Formula:** Distance between ships $= h(\\cot 30^\\circ - \\cot 45^\\circ) = h(\\sqrt{3} - 1)$.\n**Step-by-Step Calculation:**\n- $d = 75(1.732 - 1) = 75 \\times 0.732 = 54.9\\text{ m} \\approx 55\\text{ m}$.\n**Final Answer:** $55\\text{ m}$.",
  },
  {
    questionId: "15OS3.Q10",
    question:
      "The adjacent sides of a parallelogram are 7 cm and 9 cm. If the length of one diagonal is 8 cm, what is the length of the other diagonal?",
    options: ["12 cm", "13 cm", "14 cm", "15 cm"],
    answer: 2,
    ...META_15OS3,
    headingId: "geometry",
    topic: "Quadrilaterals",
    explanation:
      "**Concept / Formula:** Parallelogram law: $d_1^2 + d_2^2 = 2(a^2 + b^2)$.\n**Step-by-Step Calculation:**\n- $8^2 + d_2^2 = 2(7^2 + 9^2) = 2(49 + 81) = 260$.\n- $d_2^2 = 260 - 64 = 196 \\Rightarrow d_2 = 14\\text{ cm}$.\n**Final Answer:** $14\\text{ cm}$.",
  },
  {
    questionId: "15OS3.Q11",
    question:
      "In a circle, chord XY subtends an angle of $50^\\circ$ at point A on the circumference. What angle will it subtend at another point B situated in the same segment?",
    options: ["$25^\\circ$", "$50^\\circ$", "$65^\\circ$", "$115^\\circ$"],
    answer: 1,
    ...META_15OS3,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** Angles subtended by the same chord in the same segment of a circle are equal.\n**Step-by-Step Calculation:**\n- $\\angle XBY = \\angle XAY = 50^\\circ$.\n**Final Answer:** $50^\\circ$.",
  },
  {
    questionId: "15OS3.Q12",
    question:
      "In a triangle ABC, right-angled at B, if $\\cot A = \\frac{1}{2}$, find the value of $\\frac{\\sin A(\\cos C + \\cos A)}{\\cos C(\\sin C - \\sin A)}$.",
    options: ["2", "$-3$", "$-2$", "3"],
    answer: 1,
    ...META_15OS3,
    headingId: "trigonometry",
    topic: "Complementary Angles",
    explanation:
      "**Concept / Formula:** Since $A + C = 90^\\circ$, $\\cos C = \\sin A$ and $\\sin C = \\cos A$.\n**Step-by-Step Calculation:**\n- $\\frac{\\sin A(\\sin A + \\cos A)}{\\sin A(\\cos A - \\sin A)} = \\frac{\\sin A + \\cos A}{\\cos A - \\sin A} = \\frac{1 + \\cot A}{\\cot A - 1}$.\n- With $\\cot A = \\frac{1}{2} : \\frac{1 + 0.5}{0.5 - 1} = \\frac{1.5}{-0.5} = -3$.\n**Final Answer:** $-3$.",
  },
  {
    questionId: "15OS3.Q13",
    question:
      "The base of a right prism is a right-angled triangle with legs 6 cm and 8 cm. If the height of the prism is 10 cm, find the lateral surface area.",
    options: ["$240\\text{ cm}^2$", "$260\\text{ cm}^2$", "$280\\text{ cm}^2$", "$300\\text{ cm}^2$"],
    answer: 0,
    ...META_15OS3,
    headingId: "mensuration",
    topic: "Right Prism",
    explanation:
      "**Concept / Formula:** $\\text{LSA} = \\text{Base Perimeter} \\times \\text{Height}$.\n**Step-by-Step Calculation:**\n- Hypotenuse $= \\sqrt{6^2 + 8^2} = 10\\text{ cm}$; base perimeter $= 6 + 8 + 10 = 24\\text{ cm}$.\n- $\\text{LSA} = 24 \\times 10 = 240\\text{ cm}^2$.\n**Final Answer:** $240\\text{ cm}^2$.",
  },
  {
    questionId: "15OS3.Q14",
    question:
      "Solve: $\\frac{1}{\\sqrt{5} + \\sqrt{4}} + \\frac{1}{\\sqrt{6} + \\sqrt{5}} + \\frac{1}{\\sqrt{7} + \\sqrt{6}}$",
    options: ["$\\sqrt{7} - 2$", "$\\sqrt{7} + 2$", "$\\sqrt{5} - 2$", "0"],
    answer: 0,
    ...META_15OS3,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Rationalize each term: $\\frac{1}{\\sqrt{n+1} + \\sqrt{n}} = \\sqrt{n+1} - \\sqrt{n}$, creating a telescoping sum.\n**Step-by-Step Calculation:**\n- $(\\sqrt{5} - \\sqrt{4}) + (\\sqrt{6} - \\sqrt{5}) + (\\sqrt{7} - \\sqrt{6}) = \\sqrt{7} - \\sqrt{4} = \\sqrt{7} - 2$.\n**Final Answer:** $\\sqrt{7} - 2$.",
  },
  {
    questionId: "15OS3.Q15",
    question:
      "Read the following histogram which represents the time in minutes on x-axis and number of employees on y-axis and answer the following question:\nCalculate the approximate percentage difference between employees in 13–18 minutes and 24–31 minutes intervals.",
    options: ["11%", "10%", "14%", "17%"],
    answer: 0,
    ...META_15OS3,
    headingId: "data-interpretation",
    topic: "Histogram",
    diagram: SVG_15OS3_Q15,
    explanation:
      "**Concept / Formula:** Compute the difference between the two frequencies as a percentage of total employees across all bars.\n**Step-by-Step Calculation:**\n- Total employees $= 16 + 18 + 23 + 20 + 11 + 12 + 10 = 110$.\n- Difference $= 23 - 11 = 12$.\n- Percentage difference $= \\frac{12}{110} \\times 100\\% = 10.91\\% \\approx 11\\%$.\n**Final Answer:** $11\\%$.",
  },
  {
    questionId: "15OS3.Q16",
    question:
      "Read the following frequency polygon which represents class interval (steps walked in hundreds) on the x-axis and frequency (number of people) on the y-axis, and answer the following question:\nIf the minimum requirement for \"active walkers\" is 80 hundreds of steps, how many people qualify?",
    options: ["25", "36", "49", "55"],
    answer: 1,
    ...META_15OS3,
    headingId: "data-interpretation",
    topic: "Frequency Polygon & Line Graph",
    diagram: SVG_15OS3_Q16,
    explanation:
      "**Concept / Formula:** Add the frequencies of all intervals from `80-100` upwards.\n**Step-by-Step Calculation:**\n- Qualified people $= 20\\text{ (80-100)} + 11\\text{ (100-120)} + 5\\text{ (120-140)} + 0\\text{ (140-160)} = 36$.\n**Final Answer:** $36$.",
  },
  {
    questionId: "15OS3.Q17",
    question:
      "Two congruent circles, each of radius 4 cm, intersect in such a way that the centre of each circle lies on the circumference of the other. Find the length of their common chord.",
    options: ["2 cm", "$2\\sqrt{3}\\text{ cm}$", "4 cm", "$4\\sqrt{3}\\text{ cm}$"],
    answer: 3,
    ...META_15OS3,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** When each circle passes through the other's centre, the common chord length is $\\sqrt{3}r$.\n**Step-by-Step Calculation:**\n- $\\text{Common chord} = 4\\sqrt{3}\\text{ cm}$.\n**Final Answer:** $4\\sqrt{3}\\text{ cm}$.",
  },
  {
    questionId: "15OS3.Q18",
    question:
      "A mango juice is made by mixing water and mango concentrate in the ratio 9:7. If $x$ liters of water and $3x$ liters of mango concentrate is mixed in 160 liters of mango juice, then the new ratio becomes 13:14. What is the quantity of the new mango juice (in liters)?",
    options: ["197 liters", "201 liters", "208 liters", "216 liters"],
    answer: 3,
    ...META_15OS3,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Find initial quantities from $160\\text{ L}$, then solve the ratio equation for $x$.\n**Step-by-Step Calculation:**\n- Initial water $= 90\\text{ L}$, concentrate $= 70\\text{ L}$.\n- $\\frac{90 + x}{70 + 3x} = \\frac{13}{14} \\Rightarrow 1260 + 14x = 910 + 39x \\Rightarrow 25x = 350 \\Rightarrow x = 14$.\n- New quantity $= 160 + x + 3x = 160 + 4(14) = 216\\text{ liters}$.\n**Final Answer:** $216\\text{ liters}$.",
  },
  {
    questionId: "15OS3.Q19",
    question:
      "Two right circular cylinders have equal volumes, and the ratio of their heights is 16: 25. What is the ratio of their radii?",
    options: ["1:2", "5:4", "2:1", "4:5"],
    answer: 1,
    ...META_15OS3,
    headingId: "mensuration",
    topic: "Cylinder",
    explanation:
      "**Concept / Formula:** $\\frac{r_1}{r_2} = \\sqrt{\\frac{h_2}{h_1}}$.\n**Step-by-Step Calculation:**\n- $\\frac{r_1}{r_2} = \\sqrt{\\frac{25}{16}} = \\frac{5}{4} \\Rightarrow 5:4$.\n**Final Answer:** $5:4$.",
  },
  {
    questionId: "15OS3.Q20",
    question:
      "In triangle ABC, points D and E lie on AB and AC, respectively, such that $AD \\times AC = AB \\times AE$. If $\\angle ADE = \\angle ACB + 20^\\circ$ and $\\angle ABC = 70^\\circ$, find $\\angle A$.",
    options: ["$50^\\circ$", "$48^\\circ$", "$54^\\circ$", "$60^\\circ$"],
    answer: 3,
    ...META_15OS3,
    headingId: "geometry",
    topic: "Congruence & Similarity",
    explanation:
      "**Concept / Formula:** $AD \\times AC = AB \\times AE \\Rightarrow \\frac{AD}{AB} = \\frac{AE}{AC}$, so $\\triangle ADE \\sim \\triangle ABC$ by SAS similarity ($DE \\parallel BC$).\n**Step-by-Step Calculation:**\n- Corresponding angles are equal: $\\angle ADE = \\angle ABC = 70^\\circ$.\n- Given $70^\\circ = \\angle ACB + 20^\\circ \\Rightarrow \\angle ACB = 50^\\circ$.\n- $\\angle A = 180^\\circ - (70^\\circ + 50^\\circ) = 60^\\circ$.\n**Final Answer:** $60^\\circ$.",
  },
  {
    questionId: "15OS3.Q21",
    question:
      "During a festive sale, a shop advertises a scheme: \"Buy 11 items while paying only for 8.\" Calculate the percentage discount offered in this deal.",
    options: ["32%", "27.27%", "36.04%", "25%"],
    answer: 1,
    ...META_15OS3,
    headingId: "arithmetic",
    topic: "Discount",
    explanation:
      "**Concept / Formula:** $\\text{Discount\\%} = \\frac{\\text{Free items}}{\\text{Total items}} \\times 100\\%$.\n**Step-by-Step Calculation:**\n- $\\text{Discount\\%} = \\frac{11 - 8}{11} \\times 100\\% = \\frac{300}{11}\\% \\approx 27.27\\%$.\n**Final Answer:** $27.27\\%$.",
  },
  {
    questionId: "15OS3.Q22",
    question:
      "The pie chart shows the percentage distribution of an investor's total financial portfolio across different asset classes. Study the given pie chart carefully and answer the question that follows.\nAn investor decides that the combined valuation of their investment in Equity and Gold must be at least ₹2,20,000. What must be the minimum total value (in ₹) of the entire portfolio to satisfy this condition?",
    options: ["₹4,00,000", "₹4,50,000", "₹5,00,000", "₹5,50,000"],
    answer: 0,
    ...META_15OS3,
    headingId: "data-interpretation",
    topic: "Pie Chart",
    diagram: SVG_15OS3_Q22,
    explanation:
      "**Concept / Formula:** Combined share of Equity and Gold equals ₹2,20,000.\n**Step-by-Step Calculation:**\n- $\\text{Equity} + \\text{Gold} = 40\\% + 15\\% = 55\\%$.\n- Total portfolio $= \\frac{2,20,000}{55} \\times 100 = ₹4,00,000$.\n**Final Answer:** $₹4,00,000$.",
  },
  {
    questionId: "15OS3.Q23",
    question:
      "If $x + \\frac{1}{x} = 23$, then find the value of $x^2 + \\frac{1}{x^2} + x + \\frac{1}{x}$.",
    options: ["517", "527", "550", "570"],
    answer: 2,
    ...META_15OS3,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $x^2 + \\frac{1}{x^2} = k^2 - 2$.\n**Step-by-Step Calculation:**\n- $x^2 + \\frac{1}{x^2} = 23^2 - 2 = 529 - 2 = 527$.\n- Required sum $= 527 + 23 = 550$.\n**Final Answer:** $550$.",
  },
  {
    questionId: "15OS3.Q24",
    question:
      "An airplane flies along the four sides of a square field at speeds of 200 km/h, 400 km/h, 600 km/h, and 800 km/h respectively. What is the average speed of the plane around the entire perimeter?",
    options: ["384 km/h", "400 km/h", "450 km/h", "500 km/h"],
    answer: 0,
    ...META_15OS3,
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    explanation:
      "**Concept / Formula:** For 4 equal sides, $\\text{Avg Speed} = \\frac{4}{\\frac{1}{s_1} + \\frac{1}{s_2} + \\frac{1}{s_3} + \\frac{1}{s_4}}$. Take side $= \\text{LCM}(200, 400, 600, 800) = 2400\\text{ km}$.\n**Step-by-Step Calculation:**\n- Times: $12 + 6 + 4 + 3 = 25\\text{ h}$.\n- $\\text{Avg Speed} = \\frac{4 \\times 2400}{25} = 4 \\times 96 = 384\\text{ km/h}$.\n**Final Answer:** $384\\text{ km/h}$.",
  },
  {
    questionId: "15OS3.Q25",
    question:
      "A regional network operator measures the data recovery success speed of two distinct server nodes (Node A and Node B) across four testing scenarios. The findings are given in the following bar-graph:\nThe operational baseline requires a server node to maintain a data recovery speed strictly greater than 45 Terabytes/hr. Find the total number of individual node-instances across all scenarios that failed to meet this baseline.",
    options: ["6", "5", "4", "3"],
    answer: 2,
    ...META_15OS3,
    headingId: "data-interpretation",
    topic: "Bar Graph",
    diagram: SVG_15OS3_Q25,
    explanation:
      "**Concept / Formula:** Count all node bars with value $\\le 45$ (since strictly $> 45$ is required).\n**Step-by-Step Calculation:**\n- Scenario 1: Node A ($40 \\le 45$), Node B ($35 \\le 45$) $\\rightarrow 2$ failed.\n- Scenario 2: Node A ($55$), Node B ($60$) $\\rightarrow 0$ failed.\n- Scenario 3: Node A ($30 \\le 45$), Node B ($45 \\le 45$) $\\rightarrow 2$ failed.\n- Scenario 4: Node A ($65$), Node B ($50$) $\\rightarrow 0$failed.\n- Total failed $= 2 + 2 = 4$.\n**Final Answer:** $4$.",
  },

  // =========================================================================
  // 16 Oct 2026 • 10:00 AM (Shift-1) [16OS1] — Q1 to Q25
  // =========================================================================
  {
    questionId: "16OS1.Q1",
    question:
      "Examine the frequency polygon below to answer the following question.\nWhat are the x-axis values (class midpoints) used to plot the frequency polygon?",
    options: [
      "0, 50, 100, 150, 200",
      "25, 75, 125, 175, 225",
      "50, 100, 150, 200, 250",
      "10, 30, 50, 70, 90",
    ],
    answer: 1,
    ...META_16OS1,
    headingId: "data-interpretation",
    topic: "Frequency Polygon & Line Graph",
    diagram: SVG_16OS1_Q1,
    explanation:
      "**Concept / Formula:** Class mark (midpoint) $= \\frac{\\text{Lower Limit} + \\text{Upper Limit}}{2}$.\n**Step-by-Step Calculation:**\n- Midpoints of $0\\text{-}50, 50\\text{-}100, 100\\text{-}150, 150\\text{-}200, 200\\text{-}250$ are $25, 75, 125, 175, 225$.\n**Final Answer:** $25, 75, 125, 175, 225$.",
  },
  {
    questionId: "16OS1.Q2",
    question: "Convert $\\pi$ radians to degrees.",
    options: ["$180^\\circ$", "$90^\\circ$", "$360^\\circ$", "$270^\\circ$"],
    answer: 0,
    ...META_16OS1,
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    explanation:
      "**Concept / Formula:** $\\text{Degrees} = \\text{Radians} \\times \\frac{180^\\circ}{\\pi}$.\n**Step-by-Step Calculation:**\n- $\\pi \\times \\frac{180^\\circ}{\\pi} = 180^\\circ$.\n**Final Answer:** $180^\\circ$.",
  },
  {
    questionId: "16OS1.Q3",
    question:
      "Examine the bar graph below to , answer the following question.\nWhich city has the lowest average value across all three zones?",
    options: ["Mumbai", "Chennai", "Kolkata", "Lucknow"],
    answer: 0,
    ...META_16OS1,
    headingId: "data-interpretation",
    topic: "Bar Graph",
    diagram: SVG_16OS1_Q3,
    explanation:
      "**Concept / Formula:** Since every city has 3 zones, the lowest sum across the 3 zones gives the lowest average.\n**Step-by-Step Calculation:**\n- Mumbai's bars ($220, 210, 215$) are all strictly below every bar of Chennai ($250, 240, 245$), Kolkata ($290, 280, 275$), Lucknow, and Delhi.\n- Hence Mumbai has the lowest average ($215$).\n**Final Answer:** Mumbai.",
  },
  {
    questionId: "16OS1.Q4",
    question: "If $\\frac{3}{4}$ of a number is 72, then what is $\\frac{2}{3}$ of that same number?",
    options: ["54", "64", "74", "84"],
    answer: 1,
    ...META_16OS1,
    headingId: "number-system",
    topic: "Fraction & Simplification",
    explanation:
      "**Concept / Formula:** Solve directly: $N = 72 \\times \\frac{4}{3}$, then multiply by $\\frac{2}{3}$.\n**Step-by-Step Calculation:**\n- $N = 24 \\times 4 = 96$.\n- $\\frac{2}{3} \\times 96 = 64$.\n**Final Answer:** $64$.",
  },
  {
    questionId: "16OS1.Q5",
    question:
      "Ramesh travels from his home to college at 40 km/h and arrives 25 minutes late. On the following day, he increases his speed to 50 km/h but is still 10 minutes late. Find the distance between his home and college.",
    options: ["30 km", "40 km", "50 km", "60 km"],
    answer: 2,
    ...META_16OS1,
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    explanation:
      "**Concept / Formula:** $D = \\frac{S_1 \\times S_2}{S_2 - S_1} \\times \\Delta t$.\n**Step-by-Step Calculation:**\n- Both days are late, so $\\Delta t = 25 - 10 = 15\\text{ min} = \\frac{1}{4}\\text{ h}$.\n- $D = \\frac{40 \\times 50}{50 - 40} \\times \\frac{1}{4} = 200 \\times \\frac{1}{4} = 50\\text{ km}$.\n**Final Answer:** $50\\text{ km}$.",
  },
  {
    questionId: "16OS1.Q6",
    question:
      "Find the value of $\\frac{(0.87)^3 - (0.13)^3}{(0.87)^2 + 0.1131 + (0.13)^2}$.",
    options: ["0.48", "0.56", "0.24", "0.74"],
    answer: 3,
    ...META_16OS1,
    headingId: "number-system",
    topic: "Decimals",
    explanation:
      "**Concept / Formula:** Notice $0.87 \\times 0.13 = 0.1131$. Use $\\frac{a^3 - b^3}{a^2 + ab + b^2} = a - b$.\n**Step-by-Step Calculation:**\n- Value $= 0.87 - 0.13 = 0.74$.\n**Final Answer:** $0.74$.",
  },
  {
    questionId: "16OS1.Q7",
    question:
      "If a 6-digit number $4x57y2$ is divisible by 72, then what is the value of $(x + y)$?",
    options: ["8", "9", "10", "7"],
    answer: 1,
    ...META_16OS1,
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    explanation:
      "**Concept / Formula:** Divisibility by $72 $= 8 \\times 9 : last 3 digits$7y2$ divisible by $8$ and sum of digits divisible by $9$.\n**Step-by-Step Calculation:**\n- For $8 : 7y2$ is divisible by $8$ for $y \\in \\{1, 5, 9\\}$.\n- Sum of digits $= 18 + x + y$. Checking $y=1 \\Rightarrow x=8$, $y=5 \\Rightarrow x=4$, $y=9 \\Rightarrow x=0$; each gives $x + y = 9$.\n**Final Answer:** $9$.",
  },
  {
    questionId: "16OS1.Q8",
    question:
      "A, B, and C started a business with capital in the ratio 2:3:5. At the end of 4 months, A increases his capital by 50%, and B decreases his capital by $33\\frac{1}{3}\\%$. Find the profit ratio at the end of the year.",
    options: ["11 : 13 : 20", "14 : 13 : 30", "8 : 7 : 15", "8 : 9 : 15"],
    answer: 2,
    ...META_16OS1,
    headingId: "arithmetic",
    topic: "Partnership",
    explanation:
      "**Concept / Formula:** Profit ratio $= \\sum (\\text{Capital} \\times \\text{Months})$.\n**Step-by-Step Calculation:**\n- $A = 2(4) + 3(8) = 8 + 24 = 32$.\n- $B = 3(4) + 2(8) = 12 + 16 = 28$.\n- $C = 5(12) = 60$.\n- Dividing by $4 : 32 : 28 : 60 = 8 : 7 : 15$.\n**Final Answer:** $8 : 7 : 15$.",
  },
  {
    questionId: "16OS1.Q9",
    question:
      "Given that the average of five numbers is 27, and that excluding one number results in an average of 25 for the remaining four numbers, determine the value of the excluded number.",
    options: ["45", "35", "55", "75"],
    answer: 1,
    ...META_16OS1,
    headingId: "arithmetic",
    topic: "Averages",
    explanation:
      "**Concept / Formula:** Excluded value $= \\text{New Avg} + n_{\\text{old}} \\times (\\text{Old Avg} - \\text{New Avg})$, or difference of sums.\n**Step-by-Step Calculation:**\n- Excluded number $= (5 \\times 27) - (4 \\times 25) = 135 - 100 = 35$.\n**Final Answer:** $35$.",
  },
  {
    questionId: "16OS1.Q10",
    question:
      "Determine the area of the region formed by the graph of the equation $y = |x - 1|$ and the line $y = 3$.",
    options: ["6 sq. units", "12 sq. units", "9 sq. units", "18 sq. units"],
    answer: 2,
    ...META_16OS1,
    headingId: "algebra",
    topic: "Graph of Linear Equations",
    explanation:
      "**Concept / Formula:** $y = |x - 1|$ is a V-shape with vertex $(1, 0)$. Intersecting with $y = 3$ forms a triangle.\n**Step-by-Step Calculation:**\n- At $y = 3 : |x - 1| = 3 \\Rightarrow x = 4$ or $x = -2$.\n- Base $= 4 - (-2) = 6$, height $= 3$.\n- $\\text{Area} = \\frac{1}{2} \\times 6 \\times 3 = 9\\text{ sq. units}$.\n**Final Answer:** $9\\text{ sq. units}$.",
  },
  {
    questionId: "16OS1.Q11",
    question:
      "If a cube has a diagonal of $18\\sqrt{3}\\text{ cm}$ and is melted to form a cuboid, its length is equal to the side of the cube, and its breadth is 9 cm. Find the height of the cuboid.",
    options: ["44 cm", "27 cm", "36 cm", "49 cm"],
    answer: 2,
    ...META_16OS1,
    headingId: "mensuration",
    topic: "Cuboid",
    explanation:
      "**Concept / Formula:** Cube diagonal $= a\\sqrt{3}$; equate volumes: $a^3 = l \\cdot b \\cdot h$.\n**Step-by-Step Calculation:**\n- $a\\sqrt{3} = 18\\sqrt{3} \\Rightarrow a = 18\\text{ cm}$.\n- $18^3 = 18 \\times 9 \\times h \\Rightarrow h = \\frac{18 \\times 18}{9} = 36\\text{ cm}$.\n**Final Answer:** $36\\text{ cm}$.",
  },
  {
    questionId: "16OS1.Q12",
    question: "If $\\operatorname{cosec}\\theta + \\cot\\theta = \\frac{5}{2}$, find the value of $\\tan\\theta$.",
    options: ["$\\frac{20}{21}$", "$\\frac{2}{5}$", "$\\frac{21}{20}$", "$\\frac{5}{2}$"],
    answer: 0,
    ...META_16OS1,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** Use $\\operatorname{cosec}\\theta - \\cot\\theta = \\frac{1}{\\operatorname{cosec}\\theta + \\cot\\theta}$.\n**Step-by-Step Calculation:**\n- $\\operatorname{cosec}\\theta - \\cot\\theta = \\frac{2}{5}$.\n- Subtracting: $2\\cot\\theta = \\frac{5}{2} - \\frac{2}{5} = \\frac{21}{10} \\Rightarrow \\cot\\theta = \\frac{21}{20}$.\n- $\\tan\\theta = \\frac{20}{21}$.\n**Final Answer:** $\\frac{20}{21}$.",
  },
  {
    questionId: "16OS1.Q13",
    question:
      "If $x = \\sqrt{\\frac{\\sqrt{10}+3}{\\sqrt{10}-3}}$, then what is the value of $x^2 + \\frac{1}{x^2}$?",
    options: ["16", "25", "32", "38"],
    answer: 3,
    ...META_16OS1,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Rationalize inside the radical first.\n**Step-by-Step Calculation:**\n- $x = \\sqrt{\\frac{(\\sqrt{10}+3)^2}{10 - 9}} = \\sqrt{10} + 3$, so $\\frac{1}{x} = \\sqrt{10} - 3$.\n- $x + \\frac{1}{x} = 2\\sqrt{10} \\Rightarrow x^2 + \\frac{1}{x^2} = (2\\sqrt{10})^2 - 2 = 40 - 2 = 38$.\n**Final Answer:** $38$.",
  },
  {
    questionId: "16OS1.Q14",
    question:
      "Triangles $\\triangle ABC$ and $\\triangle PQR$ satisfy the conditions $AB = PQ$ and $\\angle B = \\angle Q$. Under what additional condition can we conclude that $\\triangle ABC \\cong \\triangle PQR$ by the SAS congruence criterion?",
    options: ["$BC = QR$", "$AC = PR$", "$AC = QR$", "$BC = PQ$"],
    answer: 0,
    ...META_16OS1,
    headingId: "geometry",
    topic: "Congruence & Similarity",
    explanation:
      "**Concept / Formula:** For SAS congruence, the equal angle must lie between the two pairs of equal sides.\n**Step-by-Step Calculation:**\n- In $\\triangle ABC$, $\\angle B$ is included between $AB$ and $BC$.\n- In $\\triangle PQR$, $\\angle Q$ is included between $PQ$ and $QR$.\n- Hence we require $BC = QR$.\n**Final Answer:** $BC = QR$.",
  },
  {
    questionId: "16OS1.Q15",
    question:
      "A gold biscuit weighing 11 kg contained only 82% gold and the rest copper. If it was alloyed with another gold biscuit and the resulting alloy had a mass of 28 kg and contained 90% gold, then find the approximate percentage of gold in the second biscuit?",
    options: ["90.5%", "92.7%", "94.8%", "95.2%"],
    answer: 3,
    ...META_16OS1,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Use weighted-average / alligation balance around 90%.\n**Step-by-Step Calculation:**\n- Second biscuit mass $= 28 - 11 = 17\\text{ kg}$.\n- Deficit from 90% in first biscuit $= 11 \\times (90 - 82) = 88$.\n- Second biscuit $% = 90 + \\frac{88}{17} \\approx 90 + 5.18 = 95.18\\% \\approx 95.2\\%$.\n**Final Answer:** $95.2\\%$.",
  },
  {
    questionId: "16OS1.Q16",
    question:
      "The following pie-chart shows the percentage distribution of the annual budget allocation across various departments. Study the pie-chart carefully and answer the question based on it.\nIf the company decides to double the budget for 'Research & Development' by reducing the budget for 'Miscellaneous' and 'Infrastructure' equally, what will be the new percentage share of 'Miscellaneous' in the budget?",
    options: ["0%", "5%", "2.5%", "4.5%"],
    answer: 0,
    ...META_16OS1,
    headingId: "data-interpretation",
    topic: "Pie Chart",
    diagram: SVG_16OS1_Q16,
    explanation:
      "**Concept / Formula:** Doubling R&D requires adding an extra $20\\%$, taken equally ($10\\%$ each) from Miscellaneous and Infrastructure.\n**Step-by-Step Calculation:**\n- Reduction from Miscellaneous $= \\frac{20\\%}{2} = 10\\%$.\n- New Miscellaneous share $= 10\\% - 10\\% = 0\\%$.\n**Final Answer:** $0\\%$.",
  },
  {
    questionId: "16OS1.Q17",
    question:
      "An engineer splits an investment of ₹6,00,000 into two equal parts. The first part is invested at an annual simple interest rate of 8%, and the second part is invested at an annual simple interest rate of 11%. If both parts are invested for a duration of 5 years, calculate the total simple interest earned from both investments combined.",
    options: ["₹2,00,000", "₹2,25,000", "₹2,22,000", "₹2,85,000"],
    answer: 3,
    ...META_16OS1,
    headingId: "arithmetic",
    topic: "Simple Interest",
    explanation:
      "**Concept / Formula:** Equal halves give average rate $= \\frac{R_1 + R_2}{2}$.\n**Step-by-Step Calculation:**\n- Each part $= ₹3,00,000$.\n- Total SI = 3$,00,000 \\times \\frac{(8 + 11) \\times 5}{100} = 3000 \\times 95 = ₹2,85,000$.\n**Final Answer:** $₹2,85,000$.",
  },
  {
    questionId: "16OS1.Q18",
    question:
      "If $\\cos A = \\frac{1}{2}$ and $\\sin B = \\frac{1}{2}$, where $A$ and $B$ are acute angles, then find the value of $A - B$.",
    options: ["$30^\\circ$", "$45^\\circ$", "$60^\\circ$", "$90^\\circ$"],
    answer: 0,
    ...META_16OS1,
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    explanation:
      "**Concept / Formula:** Recall standard acute trigonometric values.\n**Step-by-Step Calculation:**\n- $\\cos A = \\frac{1}{2} \\Rightarrow A = 60^\\circ$.\n- $\\sin B = \\frac{1}{2} \\Rightarrow B = 30^\\circ$.\n- $A - B = 60^\\circ - 30^\\circ = 30^\\circ$.\n**Final Answer:** $30^\\circ$.",
  },
  {
    questionId: "16OS1.Q19",
    question:
      "A team of 15 volunteers can plant a plot of saplings in 8 hours. On the day of the project, 5 volunteers do not show up. Assuming all volunteers work at the same pace, how long will it take the remaining team to complete the planting?",
    options: ["12 hrs", "11.5 hrs", "10 hrs", "9.6 hrs"],
    answer: 0,
    ...META_16OS1,
    headingId: "arithmetic",
    topic: "Time & Work",
    explanation:
      "**Concept / Formula:** $M_1 H_1 = M_2 H_2$.\n**Step-by-Step Calculation:**\n- Remaining volunteers $= 15 - 5 = 10$.\n- $15 \\times 8 = 10 \\times H_2 \\Rightarrow H_2 = 12\\text{ hrs}$.\n**Final Answer:** $12\\text{ hrs}$.",
  },
  {
    questionId: "16OS1.Q20",
    question:
      "If $\\tan A = \\cot B$ and $\\cos A = \\sin(90^\\circ - 2B)$ for acute angles, find A and B.",
    options: [
      "$A=30^\\circ, B=60^\\circ$",
      "$A=60^\\circ, B=30^\\circ$",
      "$A=45^\\circ, B=45^\\circ$",
      "$A=50^\\circ, B=40^\\circ$",
    ],
    answer: 1,
    ...META_16OS1,
    headingId: "trigonometry",
    topic: "Complementary Angles",
    explanation:
      "**Concept / Formula:** $\\tan A = \\cot B \\Rightarrow A + B = 90^\\circ$, and $\\sin(90^\\circ - 2B) = \\cos 2B$.\n**Step-by-Step Calculation:**\n- $\\cos A = \\cos 2B \\Rightarrow A = 2B$.\n- Substituting in $A + B = 90^\\circ : 3B = 90^\\circ \\Rightarrow B = 30^\\circ, A = 60^\\circ$.\n**Final Answer:** $A = 60^\\circ, B = 30^\\circ$.",
  },
  {
    questionId: "16OS1.Q21",
    question:
      "If $p + q + r = 24$ and $pq + qr + rp = 65$, then find the value of $p^2 + q^2 + r^2$.",
    options: ["412", "446", "486", "526"],
    answer: 1,
    ...META_16OS1,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $p^2 + q^2 + r^2 = (p + q + r)^2 - 2(pq + qr + rp)$.\n**Step-by-Step Calculation:**\n- $p^2 + q^2 + r^2 = 24^2 - 2(65) = 576 - 130 = 446$.\n**Final Answer:** $446$.",
  },
  {
    questionId: "16OS1.Q22",
    question: "Which of the following is true?",
    options: [
      "$\\sqrt[4]{10} > \\sqrt[3]{6}$",
      "$\\sqrt[3]{6} > \\sqrt[4]{10}$",
      "$\\sqrt[3]{6}$ and $\\sqrt[4]{10}$ cannot be compared",
      "$\\sqrt[3]{6} = \\sqrt[4]{10}$",
    ],
    answer: 1,
    ...META_16OS1,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Raise both surds to the $\\text{LCM}(3, 4) = 12^{\\text{th}}$ power to compare.\n**Step-by-Step Calculation:**\n- $(\\sqrt[3]{6})^{12} = 6^4 = 1296$.\n- $(\\sqrt[4]{10})^{12} = 10^3 = 1000$.\n- Since $1296 > 1000$, $\\sqrt[3]{6} > \\sqrt[4]{10}$.\n**Final Answer:** $\\sqrt[3]{6} > \\sqrt[4]{10}$.",
  },
  {
    questionId: "16OS1.Q23",
    question:
      "Two intersecting circles have a common tangent line and a common chord. The line segment joining the centers of these two circles is always perpendicular to:",
    options: [
      "The common tangent line, only if the two circles have equal radii.",
      "The common chord of the two circles.",
      "The tangent drawn from an external point to only one circle.",
      "The common tangent line, regardless of the radii of the circles.",
    ],
    answer: 1,
    ...META_16OS1,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** By symmetry across the line of centres, the line joining the centres of two intersecting circles is the perpendicular bisector of their common chord.\n**Step-by-Step Calculation:**\n- Both centres are equidistant from each intersection point, so the line of centres is always perpendicular to the common chord.\n**Final Answer:** The common chord of the two circles.",
  },
  {
    questionId: "16OS1.Q24",
    question:
      "A laptop is available for ₹66,550 by cash payment or by paying ₹50,000 as down payment and the balance in three equal annual instalments. If interest is charged at 10% per annum compounded annually, what is the amount of each instalment?",
    options: ["₹6,655", "₹6,500", "₹6,750", "₹6,810"],
    answer: 0,
    ...META_16OS1,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** At $10\\%$, present value factor sum for 3 instalments is $\\frac{10}{11} + \\frac{100}{121} + \\frac{1000}{1331} = \\frac{1210 + 1100 + 1000}{1331} = \\frac{3310}{1331}$.\n**Step-by-Step Calculation:**\n- Loan principal $= 66,550 - 50,000 = ₹16,550$.\n- $I \\times \\frac{3310}{1331} = 16,550 \\Rightarrow I = 5 \\times 1331 = ₹6,655$.\n**Final Answer:** $₹6,655$.",
  },
  {
    questionId: "16OS1.Q25",
    question:
      "Boxes A, B and C initially contain items in the ratio $3 : 4 : 5$. A gives one-third of its items to B; B then gives one-fourth of its new total to C. What is the final ratio $A : B : C$?",
    options: ["8 : 20 : 24", "6 : 15 : 25", "8 : 15 : 25", "8 : 15 : 20"],
    answer: 2,
    ...META_16OS1,
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    explanation:
      "**Concept / Formula:** Scale the initial ratio by 4 so all fractions remain integers.\n**Step-by-Step Calculation:**\n- Start with $(A, B, C) = (12, 16, 20)$.\n- A gives $\\frac{1}{3}$ ($4$) to B $\\Rightarrow (8, 20, 20)$.\n- B gives $\\frac{1}{4}$ of $20$ ($5$) to C $\\Rightarrow (8, 15, 25)$.\n**Final Answer:** $8 : 15 : 25$.",
  },
];

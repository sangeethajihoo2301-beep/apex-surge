import type { Raw2026QuestionInput } from "../../types/question";
import {
  buildBarGraphSvg,
  buildDualFrequencyPolygonSvg,
  buildGroupedBarSvg,
  buildHistogramSvg,
  buildPieChartSvg,
} from "./maths2026_di_charts";

/**
 * SSC CGL 2026 Tier 1 — Quantitative Aptitude (Maths)
 * Batch 2E:
 *   - 14 Oct 2026 • 10:00 AM (Shift-1) [14OS1]: Q1–Q25 (25 Qs)
 *   - 14 Oct 2026 • 01:30 PM (Shift-2) [14OS2]: Q1–Q25 (25 Qs)
 *   - 14 Oct 2026 • 05:00 PM (Shift-3) [14OS3]: Q1–Q25 (25 Qs)
 *   - 15 Oct 2026 • 10:00 AM (Shift-1) [15OS1]: Q1–Q20 (20 Qs; Q21+ continues in Batch 3)
 * Total: 95 verified questions.
 */

const META_14OS1 = {
  shiftCode: "14OS1",
  shiftLabel: "14 Oct Shift 1",
  examDateLabel: "14 Oct 2026 • 10:00 AM (Shift-1)",
};
const META_14OS2 = {
  shiftCode: "14OS2",
  shiftLabel: "14 Oct Shift 2",
  examDateLabel: "14 Oct 2026 • 01:30 PM (Shift-2)",
};
const META_14OS3 = {
  shiftCode: "14OS3",
  shiftLabel: "14 Oct Shift 3",
  examDateLabel: "14 Oct 2026 • 05:00 PM (Shift-3)",
};
const META_15OS1 = {
  shiftCode: "15OS1",
  shiftLabel: "15 Oct Shift 1",
  examDateLabel: "15 Oct 2026 • 10:00 AM (Shift-1)",
};

const SVG_14OS1_Q13 = buildHistogramSvg({
  title: "Number of Cycles",
  xLabel: "Class Interval (Battery Life in Hours)",
  yLabel: "Frequency (Number of cycles)",
  bars: [
    { label: "5.0 - 5.9", value: 3 },
    { label: "6.0 - 6.9", value: 10 },
    { label: "7.0 - 7.9", value: 18 },
    { label: "8.0 - 8.9", value: 16 },
    { label: "9.0 - 9.9", value: 3 },
  ],
  yMax: 20,
  yStep: 2,
});

const SVG_14OS1_Q17 = buildPieChartSvg({
  title: "Population Share (%)",
  slices: [
    { label: "Region A", value: 28 },
    { label: "Region B", value: 22 },
    { label: "Region C", value: 20 },
    { label: "Region D", value: 18 },
    { label: "Region E", value: 12 },
  ],
});

const SVG_14OS1_Q18 = buildDualFrequencyPolygonSvg({
  title: "Mall Store Footfall: Weekdays vs. Weekends",
  xLabel: "Time Spent in Mall (Minutes)",
  yLabel: "Number of Visitors",
  labels: ["0-30", "30-60", "60-90", "90-120", "120-150", "150-180", "180-210"],
  seriesA: { name: "Weekday Frequency", values: [0, 34, 100, 85, 30, 22, 0], color: "#2563eb" },
  seriesB: { name: "Weekend Frequency", values: [0, 20, 65, 120, 95, 31, 0], color: "#dc2626" },
  yMax: 140,
  yStep: 20,
});

const SVG_14OS1_Q24 = buildGroupedBarSvg({
  title: "Node A Data Recovery vs Node B Data Recovery",
  xLabel: "Testing Scenario",
  yLabel: "Data Recovery (Terabytes/hr)",
  series: [
    { name: "Node A", color: "#2563eb" },
    { name: "Node B", color: "#f59e0b" },
  ],
  groups: [
    { label: "Scenario 1", values: [40, 35] },
    { label: "Scenario 2", values: [55, 60] },
    { label: "Scenario 3", values: [30, 45] },
    { label: "Scenario 4", values: [65, 50] },
  ],
  yMax: 70,
  yStep: 10,
});

const SVG_14OS3_Q5 = buildDualFrequencyPolygonSvg({
  title: "Monthly Sales Performance (Product X vs. Product Y)",
  xLabel: "Units Sold per Day",
  yLabel: "Number of Days (Frequency)",
  labels: ["0-10", "11-20", "21-30", "31-40", "41-50"],
  seriesA: { name: "Frequency (Product X)", values: [5, 10, 15, 5, 0], color: "#1e293b" },
  seriesB: { name: "Frequency (Product Y)", values: [5, 5, 15, 10, 5], color: "#64748b" },
  yMax: 20,
  yStep: 5,
});

const SVG_14OS3_Q6 = buildBarGraphSvg({
  title: "Students",
  xLabel: "Class",
  yLabel: "Number of Students",
  bars: [
    { label: "Class I", value: 45 },
    { label: "Class II", value: 50 },
    { label: "Class III", value: 40 },
    { label: "Class IV", value: 60 },
    { label: "Class V", value: 40 },
  ],
  yMax: 70,
  yStep: 10,
  barColor: "#64748b",
});

const SVG_14OS3_Q7 = buildGroupedBarSvg({
  title: "FUEL CONSUMPTION",
  xLabel: "Vehicle Type",
  yLabel: "Fuel (L)",
  series: [
    { name: "Petrol (L)", color: "#cbd5e1" },
    { name: "Diesel (L)", color: "#1e293b" },
  ],
  groups: [
    { label: "Car", values: [45, 60] },
    { label: "Bus", values: [10, 90] },
    { label: "Bike", values: [50, 5] },
    { label: "Truck", values: [15, 100] },
    { label: "Van", values: [30, 60] },
  ],
  yMax: 120,
  yStep: 20,
});

const SVG_14OS3_Q21 = buildHistogramSvg({
  title: "Number of Workers",
  xLabel: "Wages (in ₹)",
  yLabel: "Number of workers (Frequency)",
  bars: [
    { label: "150-160", value: 55 },
    { label: "160-170", value: 80 },
    { label: "170-180", value: 108 },
    { label: "180-190", value: 117 },
    { label: "190-200", value: 150 },
    { label: "200-210", value: 105 },
    { label: "210-220", value: 70 },
  ],
  yMax: 160,
  yStep: 20,
  barColor: "#475569",
});

const SVG_14OS3_Q22 = buildPieChartSvg({
  title: "Percentage",
  slices: [
    { label: "Engineering", value: 35 },
    { label: "Sales", value: 25 },
    { label: "Marketing", value: 15 },
    { label: "HR", value: 10 },
    { label: "Operations", value: 15 },
  ],
});

const SVG_14OS3_Q23 = buildPieChartSvg({
  title: "Water Usage (%)",
  slices: [
    { label: "Canal", value: 45 },
    { label: "Tube Well", value: 30 },
    { label: "Tank", value: 15 },
    { label: "Rainwater Harvesting", value: 10 },
  ],
});

export const MATHS_2026_BATCH_2E: Raw2026QuestionInput[] = [
  // =========================================================================
  // 14 Oct 2026 • 10:00 AM (Shift-1) [14OS1] — Q1 to Q25
  // =========================================================================
  {
    questionId: "14OS1.Q1",
    question:
      "One third of a certain journey is covered at a speed of 24 km/hr, one fourth at a speed of 36 km/hr and the remaining at a speed of 60 km/hr. What will be the average speed for the entire journey?",
    options: ["22 km/h", "30 km/h", "28 km/h", "36 km/h"],
    answer: 3,
    ...META_14OS1,
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    explanation:
      "**Concept / Formula:** Assume a convenient total distance divisible by 3, 4, and the speeds, then use $\\text{Average Speed} = \\frac{\\text{Total Distance}}{\\text{Total Time}}$.\n**Step-by-Step Calculation:**\n- Let total distance $= 720\\text{ km}$.\n- Part 1: $\\frac{1}{3} \\times 720 = 240\\text{ km}$ at $24\\text{ km/h} \\Rightarrow t_1 = 10\\text{ h}$.\n- Part 2: $\\frac{1}{4} \\times 720 = 180\\text{ km}$ at $36\\text{ km/h} \\Rightarrow t_2 = 5\\text{ h}$.\n- Remaining: $720 - 420 = 300\\text{ km}$ at $60\\text{ km/h} \\Rightarrow t_3 = 5\\text{ h}$.\n- $\\text{Avg Speed} = \\frac{720}{10 + 5 + 5} = \\frac{720}{20} = 36\\text{ km/h}$.\n**Final Answer:** $36\\text{ km/h}$.",
  },
  {
    questionId: "14OS1.Q2",
    question:
      "A tank, which can normally be filled in 15 hours, takes 5 additional hours to fill due to a leak at the bottom. If the tank is completely full, how long will the leak alone take to empty it?",
    options: ["30 hours", "40 hours", "50 hours", "60 hours"],
    answer: 3,
    ...META_14OS1,
    headingId: "arithmetic",
    topic: "Pipes, Cistern, Race",
    explanation:
      "**Concept / Formula:** Quick trick: Time for leak alone $= \\frac{T_1 \\times T_2}{T_2 - T_1}$.\n**Step-by-Step Calculation:**\n- Normal filling time $T_1 = 15\\text{ h}$; with leak $T_2 = 15 + 5 = 20\\text{ h}$.\n- $\\text{Leak time} = \\frac{15 \\times 20}{20 - 15} = \\frac{300}{5} = 60\\text{ hours}$.\n**Final Answer:** $60\\text{ hours}$.",
  },
  {
    questionId: "14OS1.Q3",
    question:
      "Two persons, A and B, begin traveling simultaneously from points X and Y toward each other. The speed of A is 20% greater than the speed of B. After they meet at a point on the way, A takes 2.5 hours to reach Y and B takes $a$ hours to reach X. Find the value of $a$.",
    options: ["2.8 hours", "3 hours", "3.6 hours", "4 hours"],
    answer: 2,
    ...META_14OS1,
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    explanation:
      "**Concept / Formula:** After meeting each other, $\\frac{S_A}{S_B} = \\sqrt{\\frac{t_B}{t_A}}$.\n**Step-by-Step Calculation:**\n- $\\frac{S_A}{S_B} = \\frac{120}{100} = \\frac{6}{5}$.\n- $\\frac{6}{5} = \\sqrt{\\frac{a}{2.5}} \\Rightarrow \\frac{36}{25} = \\frac{a}{2.5}$.\n- $a = 2.5 \\times \\frac{36}{25} = 3.6\\text{ hours}$.\n**Final Answer:** $3.6\\text{ hours}$.",
  },
  {
    questionId: "14OS1.Q4",
    question:
      "Find the area of the rectangle formed by the graphs of $x = 0$, $x = 4$, $y = 0$, and $y = 3$.",
    options: ["7 square units", "12 square units", "14 square units", "10 square units"],
    answer: 1,
    ...META_14OS1,
    headingId: "algebra",
    topic: "Graph of Linear Equations",
    explanation:
      "**Concept / Formula:** The vertical lines $x = 0, x = 4$ give width $4$ and the horizontal lines $y = 0, y = 3$ give height $3$.\n**Step-by-Step Calculation:**\n- $\\text{Area} = (4 - 0) \\times (3 - 0) = 4 \\times 3 = 12\\text{ square units}$.\n**Final Answer:** $12\\text{ square units}$.",
  },
  {
    questionId: "14OS1.Q5",
    question:
      "The lines $x - y = 0$, $x + y = 0$, and $y = k$ form a triangle. If the area of this triangle is 25 sq. units, what is the value of $k$?",
    options: ["$k = 5$ or $-5$", "$k = -10$ or 10", "$k = 25$ or $-25$", "$k = -20$ or 20"],
    answer: 0,
    ...META_14OS1,
    headingId: "algebra",
    topic: "Coordinate Geometry",
    explanation:
      "**Concept / Formula:** Find the three vertices: $(0, 0)$, $(k, k)$, and $(-k, k)$.\n**Step-by-Step Calculation:**\n- Base along $y = k$ has length $2|k|$; height from $(0,0)$ is $|k|$.\n- $\\text{Area} = \\frac{1}{2} \\times 2|k| \\times |k| = k^2 = 25 \\Rightarrow k = \\pm 5$.\n**Final Answer:** $k = 5$ or $-5$.",
  },
  {
    questionId: "14OS1.Q6",
    question:
      "A solid metallic cube with a surface area of $96\\text{ cm}^2$ is melted to form smaller cubes with a surface area of $24\\text{ cm}^2$ each. Find the number of smaller cubes.",
    options: ["14", "6", "18", "8"],
    answer: 3,
    ...META_14OS1,
    headingId: "mensuration",
    topic: "Cuboid",
    explanation:
      "**Concept / Formula:** For cubes, $\\text{TSA} = 6a^2$ and $\\text{Number} = \\left(\\frac{a_{\\text{big}}}{a_{\\text{small}}}\\right)^3 = \\left(\\sqrt{\\frac{\\text{TSA}_1}{\\text{TSA}_2}}\\right)^3$.\n**Step-by-Step Calculation:**\n- Ratio of surface areas $= \\frac{96}{24} = 4 \\Rightarrow$ ratio of edges $= \\sqrt{4} = 2$.\n- Number of smaller cubes $= 2^3 = 8$.\n**Final Answer:** $8$.",
  },
  {
    questionId: "14OS1.Q7",
    question:
      "A chord of a circle subtends equal angles of $35^\\circ$ at two points on the same segment of the circle. What is the angle subtended by the same chord at the centre of the circle?",
    options: ["$125^\\circ$", "$70^\\circ$", "$35^\\circ$", "$115^\\circ$"],
    answer: 1,
    ...META_14OS1,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** Angle subtended by a chord at the centre is double the angle subtended at any point on the remaining part of the circle.\n**Step-by-Step Calculation:**\n- $\\text{Central Angle} = 2 \\times 35^\\circ = 70^\\circ$.\n**Final Answer:** $70^\\circ$.",
  },
  {
    questionId: "14OS1.Q8",
    question:
      "A tower is 120 m high. The angles of depression of two points on the same straight line and on the same side of the tower are $30^\\circ$ and $60^\\circ$. Find the distance between the two points.",
    options: ["$80\\sqrt{3}\\text{ m}$", "$70\\sqrt{3}\\text{ m}$", "$100\\sqrt{3}\\text{ m}$", "$120\\sqrt{3}\\text{ m}$"],
    answer: 0,
    ...META_14OS1,
    headingId: "trigonometry",
    topic: "Heights & Distances",
    explanation:
      "**Concept / Formula:** For angles $30^\\circ$ and $60^\\circ$ on the same side, distance between points $d = h(\\cot 30^\\circ - \\cot 60^\\circ) = \\frac{2h}{\\sqrt{3}}$.\n**Step-by-Step Calculation:**\n- $d = \\frac{2 \\times 120}{\\sqrt{3}} = \\frac{240}{\\sqrt{3}} = 80\\sqrt{3}\\text{ m}$.\n**Final Answer:** $80\\sqrt{3}\\text{ m}$.",
  },
  {
    questionId: "14OS1.Q9",
    question:
      "An isosceles trapezium has parallel sides of lengths 18 cm and 30 cm. If the length of each non-parallel side is 10 cm, find the area of the trapezium.",
    options: ["$192\\text{ cm}^2$", "$240\\text{ cm}^2$", "$144\\text{ cm}^2$", "$288\\text{ cm}^2$"],
    answer: 0,
    ...META_14OS1,
    headingId: "mensuration",
    topic: "Trapezium",
    explanation:
      "**Concept / Formula:** Base projection on each side $= \\frac{30 - 18}{2} = 6\\text{ cm}$; use the $(6, 8, 10)$ Pythagorean triplet for height.\n**Step-by-Step Calculation:**\n- Height $h = \\sqrt{10^2 - 6^2} = 8\\text{ cm}$.\n- $\\text{Area} = \\frac{1}{2}(18 + 30) \\times 8 = 24 \\times 8 = 192\\text{ cm}^2$.\n**Final Answer:** $192\\text{ cm}^2$.",
  },
  {
    questionId: "14OS1.Q10",
    question:
      "If $\\tan\\alpha$ and $\\tan\\beta$ are roots of $x^2 - px + q = 0$, find $\\cos^2(\\alpha + \\beta)$.",
    options: [
      "$\\frac{1+q^2}{p^2+(1+q)^2}$",
      "$\\frac{(1+q)^2}{p^2+(1-q)^2}$",
      "$\\frac{1-q^2}{p^2+(1+q)^2}$",
      "$\\frac{(1-q)^2}{p^2+(1-q)^2}$",
    ],
    answer: 3,
    ...META_14OS1,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $\\tan(\\alpha + \\beta) = \\frac{\\tan\\alpha + \\tan\\beta}{1 - \\tan\\alpha\\tan\\beta}$ and $\\cos^2\\theta = \\frac{1}{1 + \\tan^2\\theta}$.\n**Step-by-Step Calculation:**\n- From Vieta's formulas: $\\tan\\alpha + \\tan\\beta = p$ and $\\tan\\alpha\\tan\\beta = q$.\n- $\\tan(\\alpha + \\beta) = \\frac{p}{1 - q}$.\n- $\\cos^2(\\alpha + \\beta) = \\frac{1}{1 + \\frac{p^2}{(1-q)^2}} = \\frac{(1-q)^2}{p^2 + (1-q)^2}$.\n**Final Answer:** $\\frac{(1-q)^2}{p^2+(1-q)^2}$.",
  },
  {
    questionId: "14OS1.Q11",
    question:
      "The base of a right prism is an isosceles triangle whose equal sides are 10 cm each, and the unequal base side is 12 cm. If the ratio of the numerical value of its total surface area to its volume is $2 : 1$, find the altitude of the prism (in cm).",
    options: ["0.5 cm", "1 cm", "1.5 cm", "2 cm"],
    answer: 2,
    ...META_14OS1,
    headingId: "mensuration",
    topic: "Right Prism",
    explanation:
      "**Concept / Formula:** $\\text{TSA} = 2A_{\\text{base}} + P_{\\text{base}} \\cdot h$ and $V = A_{\\text{base}} \\cdot h$.\n**Step-by-Step Calculation:**\n- Triangle altitude $= \\sqrt{10^2 - 6^2} = 8\\text{ cm} \\Rightarrow A_{\\text{base}} = \\frac{1}{2} \\times 12 \\times 8 = 48\\text{ cm}^2$.\n- Perimeter $P_{\\text{base}} = 10 + 10 + 12 = 32\\text{ cm}$.\n- $\\frac{2(48) + 32h}{48h} = 2 \\Rightarrow 96 + 32h = 96h \\Rightarrow 64h = 96 \\Rightarrow h = 1.5\\text{ cm}$.\n**Final Answer:** $1.5\\text{ cm}$.",
  },
  {
    questionId: "14OS1.Q12",
    question:
      "If $x + \\frac{1}{x} = \\sqrt{13}$, then find the value of $\\frac{3x}{x^2 - 1}$.",
    options: ["$\\pm 1$", "$+2$", "$\\pm 3$", "$\\pm 4$"],
    answer: 0,
    ...META_14OS1,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** Divide numerator and denominator by $x$, and use $x - \\frac{1}{x} = \\pm\\sqrt{\\left(x + \\frac{1}{x}\\right)^2 - 4}$.\n**Step-by-Step Calculation:**\n- $x - \\frac{1}{x} = \\pm\\sqrt{13 - 4} = \\pm\\sqrt{9} = \\pm 3$.\n- $\\frac{3x}{x^2 - 1} = \\frac{3}{x - \\frac{1}{x}} = \\frac{3}{\\pm 3} = \\pm 1$.\n**Final Answer:** $\\pm 1$.",
  },
  {
    questionId: "14OS1.Q13",
    question:
      "Study the given histogram carefully, which shows the battery life of cycles (in hours) on the x-axis and the number of cycles (frequency) on the y-axis, and answer the question that follows:\n\nWhat percentage of cycles have battery life less than 7 hours?",
    diagram: SVG_14OS1_Q13,
    options: ["64%", "62%", "32%", "26%"],
    answer: 3,
    ...META_14OS1,
    headingId: "data-interpretation",
    topic: "Histogram",
    explanation:
      "**Concept / Formula:** $\\text{Percentage} = \\frac{\\text{Cycles with battery life } < 7\\text{ hrs}}{\\text{Total cycles}} \\times 100\\%$.\n**Step-by-Step Calculation:**\n- Total cycles $= 3 + 10 + 18 + 16 + 3 = 50$.\n- Cycles $< 7\\text{ hrs}$(`5.0 - 5.9` and `6.0 - 6.9`) $= 3 + 10 = 13$.\n- $\\text{Percentage} = \\frac{13}{50} \\times 100\\% = 26\\%$.\n**Final Answer:** $26\\%$.",
  },
  {
    questionId: "14OS1.Q14",
    question:
      "A vessel has 45 liters of a solution of alcohol and water, having 60% alcohol. How many liters of the solution must be withdrawn from the vessel and replaced by the same quantity of water so that the resulting solution would have 35% alcohol?",
    options: ["15.25 liters", "18.75 liters", "20.50 liters", "23.85 liters"],
    answer: 1,
    ...META_14OS1,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** When replaced with pure water ($0\\%$ alcohol), fraction replaced $= \\frac{C_{\\text{initial}} - C_{\\text{final}}}{C_{\\text{initial}}}$.\n**Step-by-Step Calculation:**\n- Quantity replaced $= 45 \\times \\frac{60 - 35}{60} = 45 \\times \\frac{25}{60} = \\frac{75}{4} = 18.75\\text{ liters}$.\n**Final Answer:** $18.75\\text{ liters}$.",
  },
  {
    questionId: "14OS1.Q15",
    question:
      "Two right circular cylinders have equal volumes. If the ratio of their heights is $9 : 16$, find the ratio of their radii.",
    options: ["3:4", "2:3", "4:3", "3:2"],
    answer: 2,
    ...META_14OS1,
    headingId: "mensuration",
    topic: "Cylinder",
    explanation:
      "**Concept / Formula:** Equal volumes $\\Rightarrow r_1^2 h_1 = r_2^2 h_2 \\Rightarrow \\frac{r_1}{r_2} = \\sqrt{\\frac{h_2}{h_1}}$.\n**Step-by-Step Calculation:**\n- $\\frac{r_1}{r_2} = \\sqrt{\\frac{16}{9}} = \\frac{4}{3} \\Rightarrow 4:3$.\n**Final Answer:** $4:3$.",
  },
  {
    questionId: "14OS1.Q16",
    question:
      "A product is marked at ₹25,000. It is sold at a discount of 10% and then at a further discount such that its final selling price becomes ₹20,250. What is the percentage of the second discount?",
    options: ["12.25%", "10%", "14.40%", "16%"],
    answer: 1,
    ...META_14OS1,
    headingId: "arithmetic",
    topic: "Discount",
    explanation:
      "**Concept / Formula:** Apply the first discount sequentially, then compute the percentage drop to the final SP.\n**Step-by-Step Calculation:**\n- Price after 1st discount (10%): $25{,}000 \\times 0.9 = ₹22{,}500$.\n- 2nd discount amount $= 22{,}500 - 20{,}250 = ₹2{,}250$.\n- 2nd discount $\\% = \\frac{2{,}250}{22{,}500} \\times 100\\% = 10\\%$.\n**Final Answer:** $10\\%$.",
  },
  {
    questionId: "14OS1.Q17",
    question:
      "The following pie-chart presents the percentage distribution of the population across five different regions. Study the pie-chart carefully and answer the question based on the provided data.\n\nIf the population of Region A is 70,000, what is the population of Region E?",
    diagram: SVG_14OS1_Q17,
    options: ["25,000", "30,000", "35,000", "40,000"],
    answer: 1,
    ...META_14OS1,
    headingId: "data-interpretation",
    topic: "Pie Chart",
    explanation:
      "**Concept / Formula:** Direct unitary method on pie percentages: $\\text{Region E} = \\text{Region A} \\times \\frac{\\%E}{\\%A}$.\n**Step-by-Step Calculation:**\n- $28\\% \\equiv 70{,}000 \\Rightarrow 1\\% \\equiv 2{,}500$.\n- Region E ($12\\%$) $= 12 \\times 2{,}500 = 30{,}000$.\n**Final Answer:** $30{,}000$.",
  },
  {
    questionId: "14OS1.Q18",
    question:
      "Read the following frequency polygon which represents class interval (Time Spent in Mall (Minutes)) on the x-axis and frequency (Number of Visitors) on the y-axis, and answer the following question:\n\nUsing the standard continuous distribution formula for estimating statistical parameters, what is the approximate Median time (in minutes) spent by a visitor on Weekdays?",
    diagram: SVG_14OS1_Q18,
    options: ["65.5 minutes", "90.5 minutes", "71.5 minutes", "83.5 minutes"],
    answer: 1,
    ...META_14OS1,
    headingId: "data-interpretation",
    topic: "Frequency Polygon & Line Graph",
    explanation:
      "**Concept / Formula:** Grouped median $= L + \\left(\\frac{\\frac{N}{2} - cf}{f}\\right) \\times h$.\n**Step-by-Step Calculation:**\n- Weekday total $N = 34 + 100 + 85 + 30 + 22 = 271 \\Rightarrow \\frac{N}{2} = 135.5$.\n- Cumulative frequency before `90-120` is $34 + 100 = 134$, so median class is `90-120` ($L = 90, cf = 134, f = 85, h = 30$).\n- $\\text{Median} = 90 + \\frac{135.5 - 134}{85} \\times 30 = 90 + \\frac{45}{85} \\approx 90.53 \\approx 90.5\\text{ minutes}$.\n**Final Answer:** $90.5\\text{ minutes}$.",
  },
  {
    questionId: "14OS1.Q19",
    question:
      "A sum of money amounts to ₹11,616 at the end of 2 years and to ₹14,055.36 at the end of 4 years at compound interest, compounded annually. Find the rate of interest per annum and the original principal amount.",
    options: [
      "Principal = ₹9,200; Annual Rate of Interest = 9%",
      "Principal = ₹8,600; Annual Rate of Interest = 8%",
      "Principal = ₹8,000; Annual Rate of Interest = 7%",
      "Principal = ₹9,600; Annual Rate of Interest = 10%",
    ],
    answer: 3,
    ...META_14OS1,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** Over equal 2-year spans, the multiplication factor $(1 + r)^2 = \\frac{A_4}{A_2} = \\frac{A_2}{P}$.\n**Step-by-Step Calculation:**\n- $(1 + r)^2 = \\frac{14{,}055.36}{11{,}616} = 1.21 \\Rightarrow 1 + r = 1.1 \\Rightarrow R = 10\\%$.\n- $P = \\frac{A_2}{(1+r)^2} = \\frac{11{,}616}{1.21} = ₹9{,}600$.\n**Final Answer:** Principal $= ₹9{,}600$; Annual Rate of Interest $= 10\\%$.",
  },
  {
    questionId: "14OS1.Q20",
    question:
      "The square of a positive number exceeds the number itself by 182. Find the number.",
    options: ["12", "13", "14", "15"],
    answer: 2,
    ...META_14OS1,
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    explanation:
      "**Concept / Formula:** $n^2 - n = n(n - 1) = 182$ (product of two consecutive integers).\n**Step-by-Step Calculation:**\n- Factor $182 = 14 \\times 13 \\Rightarrow n = 14$.\n**Final Answer:** $14$.",
  },
  {
    questionId: "14OS1.Q21",
    question:
      "The total manufacturing cost of an item is distributed among the factors - material sourcing, assembly labor and plant overheads - in the ratio 4:3:2. Due to shifting economic factors, material costs increase by 10%, assembly labor costs jump by 20% but plant overheads are successfully reduced by 5%. If these combined changes result in a net increase of Rs. 180 in the final manufacturing cost, find the initial total cost of manufacturing.",
    options: ["Rs. 3600", "Rs. 2700", "Rs. 1800", "Rs. 900"],
    answer: 2,
    ...META_14OS1,
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    explanation:
      "**Concept / Formula:** Weighted percentage change on ratio parts $4 : 3 : 2$ (total $= 9$ parts).\n**Step-by-Step Calculation:**\n- Net change in parts $= 4(+10\\%) + 3(+20\\%) + 2(-5\\%) = 0.4 + 0.6 - 0.1 = +0.9$ parts.\n- Overall $\\%$ increase $= \\frac{0.9}{9} \\times 100\\% = 10\\%$.\n- Since $10\\% \\equiv \\text{Rs. } 180$, initial total cost $= 180 \\times 10 = \\text{Rs. } 1800$.\n**Final Answer:** Rs. $1800$.",
  },
  {
    questionId: "14OS1.Q22",
    question:
      "In an equilateral triangle ABC, the altitudes AD, BE, and CF intersect at point H. Find the ratio $AH : HD$.",
    options: ["1 : 1", "2 : 1", "3 : 1", "3 : 2"],
    answer: 1,
    ...META_14OS1,
    headingId: "geometry",
    topic: "Triangle",
    explanation:
      "**Concept / Formula:** In an equilateral triangle, the orthocentre $H$ coincides with the centroid, which divides each median/altitude in the ratio $2 : 1$ from vertex to base.\n**Step-by-Step Calculation:**\n- $AH : HD = 2 : 1$.\n**Final Answer:** $2 : 1$.",
  },
  {
    questionId: "14OS1.Q23",
    question:
      "If $x = \\frac{\\sqrt{3} + \\sqrt{2}}{\\sqrt{3} - \\sqrt{2}}$, then find the value of $x^2 + \\frac{1}{x^2}$.",
    options: ["10", "42", "98", "83"],
    answer: 2,
    ...META_14OS1,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** For $x = \\frac{\\sqrt{a}+\\sqrt{b}}{\\sqrt{a}-\\sqrt{b}}$, $x + \\frac{1}{x} = \\frac{2(a+b)}{a-b}$ and $x^2 + \\frac{1}{x^2} = \\left(x + \\frac{1}{x}\\right)^2 - 2$.\n**Step-by-Step Calculation:**\n- $x + \\frac{1}{x} = \\frac{2(3 + 2)}{3 - 2} = 10$.\n- $x^2 + \\frac{1}{x^2} = 10^2 - 2 = 98$.\n**Final Answer:** $98$.",
  },
  {
    questionId: "14OS1.Q24",
    question:
      "A regional network operator measures the data recovery success speed of two distinct server nodes (Node A and Node B) across four testing scenarios. The findings are given in the following bar-graph:\n\nFind the absolute numerical difference between the maximum recovery speed recorded by Node A and the minimum recovery speed recorded by Node B, and also that between the minimum recovery speed recorded by Node A and the maximum recovery speed recorded by Node B, respectively.",
    diagram: SVG_14OS1_Q24,
    options: [
      "35 terabytes/hr, 25 terabytes/hr",
      "25 terabytes/hr, 35 terabytes/hr",
      "35 terabytes/hr, 30 terabytes/hr",
      "30 terabytes/hr, 30 terabytes/hr",
    ],
    answer: 3,
    ...META_14OS1,
    headingId: "data-interpretation",
    topic: "Bar Graph",
    explanation:
      "**Concept / Formula:** Read maximum and minimum bar values for each node directly from the grouped bar graph.\n**Step-by-Step Calculation:**\n- Node A values: $\{40, 55, 30, 65\} \\Rightarrow \\max A = 65,\\; \\min A = 30$.\n- Node B values: $\{35, 60, 45, 50\} \\Rightarrow \\max B = 60,\\; \\min B = 35$.\n- First difference: $|65 - 35| = 30\\text{ terabytes/hr}$.\n- Second difference: $|30 - 60| = 30\\text{ terabytes/hr}$.\n**Final Answer:** $30\\text{ terabytes/hr}, 30\\text{ terabytes/hr}$.",
  },
  {
    questionId: "14OS1.Q25",
    question:
      "For $a = 2$, $b = 3$ and $c = 5$, evaluate: $(a + b + c)^3 - (a + b - c)^3 - (a - b + c)^3 - (-a + b + c)^3$.",
    options: ["600", "660", "720", "780"],
    answer: 2,
    ...META_14OS1,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** Standard algebraic identity: $(a+b+c)^3 - (a+b-c)^3 - (a-b+c)^3 - (-a+b+c)^3 = 24abc$.\n**Step-by-Step Calculation:**\n- Substitute $a $= 2, b = 3, c = 5 :\n-$24 \\times 2 \\times 3 \\times 5 = 720$.\n**Final Answer:** $720$.",
  },

  // =========================================================================
  // 14 Oct 2026 • 01:30 PM (Shift-2) [14OS2] — Q1 to Q25
  // =========================================================================
  {
    questionId: "14OS2.Q1",
    question:
      "A right prism has base perimeter 18 cm and height 5 cm. Lateral surface area?",
    options: ["$80\\text{ cm}^2$", "$85\\text{ cm}^2$", "$90\\text{ cm}^2$", "$95\\text{ cm}^2$"],
    answer: 2,
    ...META_14OS2,
    headingId: "mensuration",
    topic: "Right Prism",
    explanation:
      "**Concept / Formula:** $\\text{Lateral Surface Area of a Right Prism} = \\text{Base Perimeter} \\times \\text{Height}$.\n**Step-by-Step Calculation:**\n- $\\text{LSA} = 18 \\times 5 = 90\\text{ cm}^2$.\n**Final Answer:** $90\\text{ cm}^2$.",
  },
  {
    questionId: "14OS2.Q2",
    question:
      "In a triangle, two sides measure 17 cm and 10 cm, and the included angle is $30^\\circ$. Find the area of the triangle.",
    options: ["$55.5\\text{ cm}^2$", "$44.5\\text{ cm}^2$", "$42.5\\text{ cm}^2$", "$32.5\\text{ cm}^2$"],
    answer: 2,
    ...META_14OS2,
    headingId: "geometry",
    topic: "Triangle",
    explanation:
      "**Concept / Formula:** $\\text{Area} = \\frac{1}{2} ab \\sin\\theta$.\n**Step-by-Step Calculation:**\n- $\\text{Area} = \\frac{1}{2} \\times 17 \\times 10 \\times \\sin 30^\\circ = 85 \\times \\frac{1}{2} = 42.5\\text{ cm}^2$.\n**Final Answer:** $42.5\\text{ cm}^2$.",
  },
  {
    questionId: "14OS2.Q3",
    question:
      "Given a cylinder with a diameter of $14\\text{ cm}$ (so radius $= 7\\text{ cm}$) and a height of $5\\text{ cm}$, what is its total surface area?",
    options: ["$748\\text{ cm}^2$", "$528\\text{ cm}^2$", "$616\\text{ cm}^2$", "$572\\text{ cm}^2$"],
    answer: 1,
    ...META_14OS2,
    headingId: "mensuration",
    topic: "Cylinder",
    explanation:
      "**Concept / Formula:** $\\text{TSA of Cylinder} = 2\\pi r(r + h)$.\n**Step-by-Step Calculation:**\n- $\\text{TSA} = 2 \\times \\frac{22}{7} \\times 7 \\times (7 + 5) = 44 \\times 12 = 528\\text{ cm}^2$.\n**Final Answer:** $528\\text{ cm}^2$.",
  },
  {
    questionId: "14OS2.Q4",
    question:
      "Business partners A and B have made an initial investment of ₹4,000 and ₹5,000, respectively. A increased his investment after four months by ₹1,000, while B decreased his investment after four months by ₹1,000. C joined after another four months with ₹6,000. Determine the ratio of profits to be shared amongst A, B, and C at the end of the year.",
    options: ["14 : 13 : 12", "12 : 11 : 2", "14 : 13 : 6", "11 : 12 : 6"],
    answer: 2,
    ...META_14OS2,
    headingId: "arithmetic",
    topic: "Partnership",
    explanation:
      "**Concept / Formula:** Profit ratio $= \\sum (\\text{Capital} \\times \\text{Months})$. Divide all capitals by ₹1,000 for speed.\n**Step-by-Step Calculation:**\n- $A = (4 \\times 4) + (5 \\times 8) = 16 + 40 = 56$.\n- $B = (5 \\times 4) + (4 \\times 8) = 20 + 32 = 52$.\n- $C$ joins after $4 + 4 = 8$ months (stays $4$ months): $C = 6 \\times 4 = 24$.\n- Ratio $56 : 52 : 24 = 14 : 13 : 6$.\n**Final Answer:** $14 : 13 : 6$.",
  },
  {
    questionId: "14OS2.Q5",
    question:
      "Find the compound interest on ₹20,000 at 15% per annum for 2 years 4 months, compounded annually.",
    options: ["₹8072.50", "₹7772.50", "₹8772.50", "₹7072.50"],
    answer: 1,
    ...META_14OS2,
    headingId: "arithmetic",
    topic: "Compound Interest",
    explanation:
      "**Concept / Formula:** For 2 years 4 months ($2\\frac{1}{3}$ years), apply $15\\%$ twice and $\\frac{1}{3} \\times 15\\% = 5\\%$ for the final 4 months.\n**Step-by-Step Calculation:**\n- $A = 20{,}000 \\times 1.15 \\times 1.15 \\times 1.05 = 26{,}450 \\times 1.05 = ₹27{,}772.50$.\n- $\\text{CI} = 27{,}772.50 - 20{,}000 = ₹7{,}772.50$.\n**Final Answer:** ₹$7772.50$.",
  },
  {
    questionId: "14OS2.Q6",
    question:
      "A circle having a radius of 7 cm. A regular hexagon is drawn inside it. Find the area of the hexagon.",
    options: [
      "$\\frac{162\\sqrt{3}}{12}\\text{ cm}^2$",
      "$\\frac{117\\sqrt{3}}{2}\\text{ cm}^2$",
      "$\\frac{157\\sqrt{13}}{2}\\text{ cm}^2$",
      "$\\frac{147\\sqrt{3}}{2}\\text{ cm}^2$",
    ],
    answer: 3,
    ...META_14OS2,
    headingId: "geometry",
    topic: "Regular Polygons",
    explanation:
      "**Concept / Formula:** For a regular hexagon inscribed in a circle of radius $R$, each side $a = R$, and $\\text{Area} = 6 \\times \\frac{\\sqrt{3}}{4}a^2 = \\frac{3\\sqrt{3}}{2}R^2$.\n**Step-by-Step Calculation:**\n- $\\text{Area} = \\frac{3\\sqrt{3}}{2} \\times 7^2 = \\frac{147\\sqrt{3}}{2}\\text{ cm}^2$.\n**Final Answer:** $\\frac{147\\sqrt{3}}{2}\\text{ cm}^2$.",
  },
  {
    questionId: "14OS2.Q7",
    question:
      "The average of 7 numbers is 30. If the average of the first three numbers is 25 and the average of the last three numbers is 35, what is the value of the fourth number?",
    options: ["40", "30", "50", "60"],
    answer: 1,
    ...META_14OS2,
    headingId: "arithmetic",
    topic: "Averages",
    explanation:
      "**Concept / Formula:** Use the deviation method around the overall mean $30$.\n**Step-by-Step Calculation:**\n- Deviation of first 3 numbers $= 3 \\times (25 - 30) = -15$.\n- Deviation of last 3 numbers $= 3 \\times (35 - 30) = +15$.\n- Net deviation $= 0 \\Rightarrow$ 4th number $= 30$.\n**Final Answer:** $30$.",
  },
  {
    questionId: "14OS2.Q8",
    question:
      "The diameter of a circular wheel is 84 cm. How far (in meters) will it travel in 100 revolutions? (Take $\\pi = \\frac{22}{7}$)",
    options: ["234 m", "264 m", "214 m", "254 m"],
    answer: 1,
    ...META_14OS2,
    headingId: "mensuration",
    topic: "Circle",
    explanation:
      "**Concept / Formula:** $\\text{Distance} = \\text{Circumference} \\times \\text{Revolutions} = (\\pi d) \\times N$.\n**Step-by-Step Calculation:**\n- $1\\text{ rev} = \\frac{22}{7} \\times 84 = 264\\text{ cm} = 2.64\\text{ m}$.\n- In 100 revolutions: $2.64 \\times 100 = 264\\text{ m}$.\n**Final Answer:** $264\\text{ m}$.",
  },
  {
    questionId: "14OS2.Q9",
    question:
      "A cone has height 8 cm and volume $96\\pi\\text{ cm}^3$. Find its curved surface area.",
    options: ["$60\\pi\\text{ cm}^2$", "$55\\pi\\text{ cm}^2$", "$65\\pi\\text{ cm}^2$", "$70\\pi\\text{ cm}^2$"],
    answer: 0,
    ...META_14OS2,
    headingId: "mensuration",
    topic: "Cone",
    explanation:
      "**Concept / Formula:** $V = \\frac{1}{3}\\pi r^2 h$ and $\\text{CSA} = \\pi r l$ with $l = \\sqrt{r^2 + h^2}$.\n**Step-by-Step Calculation:**\n- $\\frac{1}{3}\\pi r^2 (8) = 96\\pi \\Rightarrow r^2 = 36 \\Rightarrow r = 6\\text{ cm}$.\n- $(6, 8, 10)$ triplet gives slant height $l = 10\\text{ cm}$.\n- $\\text{CSA} = \\pi \\times 6 \\times 10 = 60\\pi\\text{ cm}^2$.\n**Final Answer:** $60\\pi\\text{ cm}^2$.",
  },
  {
    questionId: "14OS2.Q10",
    question:
      "From a point exactly midway between two towers A and B, the angles of elevation of their tops are $45^\\circ$ and $60^\\circ$ respectively. Find the ratio of the height of A to that of B.",
    options: ["$\\sqrt{3} : 1$", "$2 : \\sqrt{3}$", "$\\sqrt{3} : 2$", "$1 : \\sqrt{3}$"],
    answer: 3,
    ...META_14OS2,
    headingId: "trigonometry",
    topic: "Heights & Distances",
    explanation:
      "**Concept / Formula:** Equal horizontal distance $d$ from both towers $\\Rightarrow h_A : h_B = d\\tan 45^\\circ : d\\tan 60^\\circ$.\n**Step-by-Step Calculation:**\n- $h_A : h_B = \\tan 45^\\circ : \\tan 60^\\circ = 1 : \\sqrt{3}$.\n**Final Answer:** $1 : \\sqrt{3}$.",
  },
  {
    questionId: "14OS2.Q11",
    question:
      "AB is a chord in a circle with center O, and C is a point on the minor arc AB between A and B. Tangents drawn at points A and B meet at point D. If $\\angle ACB = 116^\\circ$, find $\\angle ADB$.",
    options: ["$65^\\circ$", "$48^\\circ$", "$52^\\circ$", "$74^\\circ$"],
    answer: 2,
    ...META_14OS2,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** Quick trick when $C$ is on the minor arc: $\\angle ADB = 2\\angle ACB - 180^\\circ$.\n**Step-by-Step Calculation:**\n- Inscribed angle on major arc $= 180^\\circ - 116^\\circ = 64^\\circ$.\n- Central angle $\\angle AOB = 2 \\times 64^\\circ = 128^\\circ$.\n- $\\angle ADB = 180^\\circ - 128^\\circ = 52^\\circ$.\n**Final Answer:** $52^\\circ$.",
  },
  {
    questionId: "14OS2.Q12",
    question:
      "If $\\sqrt{13}\\sin\\theta = 2$, find the value of $\\frac{3\\tan\\theta + \\sqrt{13}\\sin\\theta}{\\sqrt{13}\\cos\\theta - 3\\tan\\theta}$.",
    options: ["6", "4", "3", "2"],
    answer: 1,
    ...META_14OS2,
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    explanation:
      "**Concept / Formula:** Build a right triangle with $P = 2$, $H = \\sqrt{13} \\Rightarrow B = \\sqrt{13 - 4} = 3$.\n**Step-by-Step Calculation:**\n- $\\sqrt{13}\\sin\\theta = 2$, $\\sqrt{13}\\cos\\theta = 3$, and $3\\tan\\theta = 3 \\times \\frac{2}{3} = 2$.\n- Expression $= \\frac{2 + 2}{3 - 2} = 4$.\n**Final Answer:** $4$.",
  },
  {
    questionId: "14OS2.Q13",
    question:
      "A spherical iron ball of radius 9 cm is melted and recast into a cone of base radius 6 cm. What is the height of the cone?",
    options: ["78 cm", "81 cm", "86 cm", "92 cm"],
    answer: 1,
    ...META_14OS2,
    headingId: "mensuration",
    topic: "Sphere",
    explanation:
      "**Concept / Formula:** Equate volumes: $\\frac{4}{3}\\pi R^3 = \\frac{1}{3}\\pi r^2 h \\Rightarrow h = \\frac{4R^3}{r^2}$.\n**Step-by-Step Calculation:**\n- $h = \\frac{4 \\times 9^3}{6^2} = \\frac{4 \\times 729}{36} = \\frac{729}{9} = 81\\text{ cm}$.\n**Final Answer:** $81\\text{ cm}$.",
  },
  {
    questionId: "14OS2.Q14",
    question:
      "In triangle ABC, DE is parallel to BC, $AD = x + 2$, $DB = 3x$, $AE = 4x + 1$, $EC = 7x$. Find the value of $x$ ($x > 0$).",
    options: ["4", "$\\frac{17}{5}$", "$\\frac{11}{5}$", "5"],
    answer: 2,
    ...META_14OS2,
    headingId: "geometry",
    topic: "Congruence & Similarity",
    explanation:
      "**Concept / Formula:** By Basic Proportionality Theorem (Thales' theorem), $\\frac{AD}{DB} = \\frac{AE}{EC}$.\n**Step-by-Step Calculation:**\n- $\\frac{x + 2}{3x} = \\frac{4x + 1}{7x}$.\n- Cancel $x$ (since $x > 0$): $7(x + 2) = 3(4x + 1) \\Rightarrow 7x + 14 = 12x + 3$.\n- $5x = 11 \\Rightarrow x = \\frac{11}{5}$.\n**Final Answer:** $\\frac{11}{5}$.",
  },
  {
    questionId: "14OS2.Q15",
    question:
      "A container holds a mixture of milk and water in the ratio 7:5. A worker draws off 24 liters of this mixture and refills the container with 24 liters of a pre-mixed blend of milk and water in a 1:1 ratio. If the final ratio of milk to water in the container becomes 17:13, what was the initial volume of the mixture (in liters.)?",
    options: ["108", "120", "144", "180"],
    answer: 1,
    ...META_14OS2,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Apply alligation on the milk fraction (convert to denominator 60 for instant subtraction).\n**Step-by-Step Calculation:**\n- Remaining mixture milk fraction $= \\frac{7}{12} = \\frac{35}{60}$; added blend $= \\frac{1}{2} = \\frac{30}{60}$; final $= \\frac{17}{30} = \\frac{34}{60}$.\n- Alligation ratio (Remaining : Added) $= (34 - 30) : (35 - 34) = 4 : 1$.\n- Since $1\\text{ part} = 24\\text{ L}$, total volume $= (4 + 1) \\times 24 = 120\\text{ liters}$.\n**Final Answer:** $120$.",
  },
  {
    questionId: "14OS2.Q16",
    question:
      "X is 50% more efficient than Y, Z takes twice as much time as X and Y working together to complete a job. X, Y and Z start working together but after 4 days, Z leaves. The remaining work is completed by X and Y. If X alone can complete the entire job in 20 days, determine the total time taken to complete the work in the given scenario.",
    options: ["10 days", "12 days", "15 days", "18 days"],
    answer: 0,
    ...META_14OS2,
    headingId: "arithmetic",
    topic: "Time & Work",
    explanation:
      "**Concept / Formula:** Assign efficiencies from ratios, find total work, then track work done before and after $Z$ leaves.\n**Step-by-Step Calculation:**\n- Efficiency ratio $X : Y = 3 : 2 \\Rightarrow X + Y = 5$; $Z$ takes twice the time of $(X + Y) \\Rightarrow Z = 2.5$.\n- Total work $= X \\times 20 = 3 \\times 20 = 60$ units.\n- First 4 days by $(X+Y+Z) : 4 \\times 7.5 = 30$ units done; remaining $= 30$ units.\n- Remaining time by $(X+Y) : \\frac{30}{5} = 6$ days.\n- Total time $= 4 + 6 = 10\\text{ days}$.\n**Final Answer:** $10\\text{ days}$.",
  },
  {
    questionId: "14OS2.Q17",
    question: "Solve for acute $\\theta : \\cos 3\\theta = \\sin 2\\theta$",
    options: ["$45^\\circ$", "$30^\\circ$", "$22.5^\\circ$", "$18^\\circ$"],
    answer: 3,
    ...META_14OS2,
    headingId: "trigonometry",
    topic: "Complementary Angles",
    explanation:
      "**Concept / Formula:** If $\\cos A = \\sin B$ for acute angles, then $A + B = 90^\\circ$.\n**Step-by-Step Calculation:**\n- $3\\theta + 2\\theta = 90^\\circ \\Rightarrow 5\\theta = 90^\\circ \\Rightarrow \\theta = 18^\\circ$.\n**Final Answer:** $18^\\circ$.",
  },
  {
    questionId: "14OS2.Q18",
    question:
      "Evaluate: $\\cos^2 10^\\circ + \\cos^2 20^\\circ + \\cos^2 30^\\circ + \\cos^2 40^\\circ + \\cos^2 50^\\circ + \\cos^2 60^\\circ + \\cos^2 70^\\circ + \\cos^2 80^\\circ$",
    options: ["3", "4", "5", "2"],
    answer: 1,
    ...META_14OS2,
    headingId: "trigonometry",
    topic: "Complementary Angles",
    explanation:
      "**Concept / Formula:** If $A + B = 90^\\circ$, then $\\cos^2 A + \\cos^2 B = 1$.\n**Step-by-Step Calculation:**\n- Pair up $(10^\\circ, 80^\\circ), (20^\\circ, 70^\\circ), (30^\\circ, 60^\\circ), (40^\\circ, 50^\\circ)$.\n- Sum $= 1 + 1 + 1 + 1 = 4$.\n**Final Answer:** $4$.",
  },
  {
    questionId: "14OS2.Q19",
    question:
      "Evaluate the following expression without direct calculation by using an appropriate algebraic identity:\n$\\frac{(3.75)^2 - (1.25)^2}{(3.75)^2 + 2(3.75)(1.25) + (1.25)^2}$",
    options: ["$\\frac{1}{2}$", "$\\frac{1}{3}$", "$\\frac{1}{4}$", "$\\frac{1}{5}$"],
    answer: 0,
    ...META_14OS2,
    headingId: "number-system",
    topic: "Simplification",
    explanation:
      "**Concept / Formula:** $\\frac{a^2 - b^2}{(a + b)^2} = \\frac{(a - b)(a + b)}{(a + b)^2} = \\frac{a - b}{a + b}$.\n**Step-by-Step Calculation:**\n- With $a = 3.75$ and $b = 1.25 : \\frac{3.75 - 1.25}{3.75 + 1.25} = \\frac{2.5}{5} = \\frac{1}{2}$.\n**Final Answer:** $\\frac{1}{2}$.",
  },
  {
    questionId: "14OS2.Q20",
    question:
      "If $m - n = 15$ and $mn = 26$, find the value of $(m + n)^2$.",
    options: ["229", "119", "239", "329"],
    answer: 3,
    ...META_14OS2,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $(m + n)^2 = (m - n)^2 + 4mn$.\n**Step-by-Step Calculation:**\n- $(m + n)^2 = 15^2 + 4(26) = 225 + 104 = 329$.\n**Final Answer:** $329$.",
  },
  {
    questionId: "14OS2.Q21",
    question:
      "Simplify the following expression completely:\n$(2\\sqrt{3} - \\sqrt{2})(2\\sqrt{3} + \\sqrt{2})$",
    options: ["14", "10", "12", "4"],
    answer: 1,
    ...META_14OS2,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** $(a - b)(a + b) = a^2 - b^2$.\n**Step-by-Step Calculation:**\n- $(2\\sqrt{3})^2 - (\\sqrt{2})^2 = 12 - 2 = 10$.\n**Final Answer:** $10$.",
  },
  {
    questionId: "14OS2.Q22",
    question:
      "Simplify the following expression completely:\n$\\frac{\\sqrt{10 + \\sqrt{84}} + \\sqrt{10 - \\sqrt{84}}}{\\sqrt{14 + \\sqrt{96}} - \\sqrt{14 - \\sqrt{96}}}$",
    options: [
      "$\\frac{\\sqrt{7}}{2}$",
      "$\\frac{\\sqrt{14}}{2}$",
      "$\\frac{\\sqrt{7}}{\\sqrt{3}}$",
      "$\\sqrt{\\left(\\frac{7}{3}\\right)}$",
    ],
    answer: 1,
    ...META_14OS2,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Convert $\\sqrt{(a+b) \\pm 2\\sqrt{ab}} = \\sqrt{a} \\pm \\sqrt{b}$.\n**Step-by-Step Calculation:**\n- $\\sqrt{10 \\pm 2\\sqrt{21}} = \\sqrt{7} \\pm \\sqrt{3} \\Rightarrow \\text{Numerator} = 2\\sqrt{7}$.\n- $\\sqrt{14 \\pm 2\\sqrt{24}} = \\sqrt{12} \\pm \\sqrt{2} \\Rightarrow \\text{Denominator} = 2\\sqrt{2}$.\n- Result $= \\frac{2\\sqrt{7}}{2\\sqrt{2}} = \\frac{\\sqrt{7}}{\\sqrt{2}} = \\frac{\\sqrt{14}}{2}$.\n**Final Answer:** $\\frac{\\sqrt{14}}{2}$.",
  },
  {
    questionId: "14OS2.Q23",
    question:
      "A trader mixes two grades of dry fruits costing ₹600 per kg and ₹900 per kg, respectively. The resulting mixture is sold at ₹1000 per kg, yielding a profit of 25%. If the quantity of the costlier grade exceeds the quantity of the cheaper grade by 12 kg, find the total quantity of the mixture.",
    options: ["18 kg", "24 kg", "36 kg", "48 kg"],
    answer: 2,
    ...META_14OS2,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Find mean CP $= \\frac{\\text{SP}}{1.25}$, then apply alligation.\n**Step-by-Step Calculation:**\n- Mean CP $= \\frac{1000}{1.25} = ₹800/\\text{kg}$.\n- Cheaper : Costlier $= (900 - 800) : (800 - 600) = 100 : 200 = 1 : 2$.\n- Difference $= 2 - 1 = 1\\text{ part} = 12\\text{ kg} \\Rightarrow$Total $= 3 \\times 12 = 36\\text{ kg}$.\n**Final Answer:** $36\\text{ kg}$.",
  },
  {
    questionId: "14OS2.Q24",
    question:
      "If a straight line acts as a common tangent to two different circles, the perpendicular distance from the center of each circle to this line is equal to",
    options: [
      "the radius of the respective circle",
      "the sum of the radii",
      "the difference of the radii",
      "half the sum of the radii",
    ],
    answer: 0,
    ...META_14OS2,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** Fundamental tangent theorem: a tangent to a circle is perpendicular to the radius at the point of contact.\n**Step-by-Step Calculation:**\n- Hence, the perpendicular distance from each circle's centre to the common tangent equals the radius of that respective circle.\n**Final Answer:** the radius of the respective circle.",
  },
  {
    questionId: "14OS2.Q25",
    question:
      "A test has 90 questions: 10 numerical, 35 reasoning and 45 general-awareness questions. A candidate answers 80%, 60% and 60% of the respective sections correctly. With no negative marking, at least 70% of all questions must be correct to qualify. What is the minimum number of additional wrong answers that must be corrected?",
    options: ["7", "6", "8", "9"],
    answer: 0,
    ...META_14OS2,
    headingId: "arithmetic",
    topic: "Percentage",
    explanation:
      "**Concept / Formula:** Find current correct count and subtract from the qualifying threshold.\n**Step-by-Step Calculation:**\n- Current correct $= 80\\%(10) + 60\\%(35 + 45) = 8 + 60\\%(80) = 8 + 48 = 56$.\n- Required to qualify $= 70\\%(90) = 63$.\n- Additional answers to correct $= 63 - 56 = 7$.\n**Final Answer:** $7$.",
  },

  // =========================================================================
  // 14 Oct 2026 • 05:00 PM (Shift-3) [14OS3] — Q1 to Q25
  // =========================================================================
  {
    questionId: "14OS3.Q1",
    question:
      "The cost of whitewashing a sphere is Rs. 1232 at a rate of Rs. 2 per $\\text{cm}^2$. What is the volume of the sphere?",
    options: [
      "$\\frac{1342}{3}\\text{ cm}^3$",
      "$\\frac{2342}{3}\\text{ cm}^3$",
      "$\\frac{3412}{3}\\text{ cm}^3$",
      "$\\frac{4312}{3}\\text{ cm}^3$",
    ],
    answer: 3,
    ...META_14OS3,
    headingId: "mensuration",
    topic: "Sphere",
    explanation:
      "**Concept / Formula:** Surface area $= 4\\pi r^2 = \\frac{\\text{Total Cost}}{\\text{Rate}}$ and Volume $= \\frac{4}{3}\\pi r^3 = \\frac{r}{3} \\times (4\\pi r^2)$.\n**Step-by-Step Calculation:**\n- $4\\pi r^2 = \\frac{1232}{2} = 616 \\Rightarrow 4 \\times \\frac{22}{7} \\times r^2 = 616 \\Rightarrow r = 7\\text{ cm}$.\n- $V = \\frac{7}{3} \\times 616 = \\frac{4312}{3}\\text{ cm}^3$.\n**Final Answer:** $\\frac{4312}{3}\\text{ cm}^3$.",
  },
  {
    questionId: "14OS3.Q2",
    question:
      "If each interior angle of a regular polygon is 11 times its exterior angle, how many sides does the polygon have?",
    options: ["26", "38", "25", "24"],
    answer: 3,
    ...META_14OS3,
    headingId: "geometry",
    topic: "Regular Polygons",
    explanation:
      "**Concept / Formula:** $I + E = 180^\\circ$ and $n = \\frac{360^\\circ}{E}$.\n**Step-by-Step Calculation:**\n- $11E + E = 180^\\circ \\Rightarrow 12E = 180^\\circ \\Rightarrow E = 15^\\circ$.\n- $n = \\frac{360^\\circ}{15^\\circ} = 24$.\n**Final Answer:** $24$.",
  },
  {
    questionId: "14OS3.Q3",
    question:
      "A triangular canvas frame has sides 20 m, 21 m, and 29 m. A smaller triangle is drawn inside it by connecting the midpoints of each side. What percentage of the original area is saved if only the inner triangle is used for painting?",
    options: ["50%", "62.50%", "75%", "87.50%"],
    answer: 2,
    ...META_14OS3,
    headingId: "geometry",
    topic: "Triangle",
    explanation:
      "**Concept / Formula:** Joining midpoints divides any triangle into 4 congruent triangles, so the inner triangle has $\\frac{1}{4}$ ($25\\%$) of the original area (side lengths are unnecessary!).\n**Step-by-Step Calculation:**\n- Area saved $= 100\\% - 25\\% = 75\\%$.\n**Final Answer:** $75\\%$.",
  },
  {
    questionId: "14OS3.Q4",
    question:
      "If $\\sec^2 A + \\tan^2 A = 10$, then find $\\sec^4 A - \\tan^4 A$.",
    options: ["1", "10", "20", "25"],
    answer: 1,
    ...META_14OS3,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $\\sec^4 A - \\tan^4 A = (\\sec^2 A - \\tan^2 A)(\\sec^2 A + \\tan^2 A)$ and $\\sec^2 A - \\tan^2 A = 1$.\n**Step-by-Step Calculation:**\n- $\\sec^4 A - \\tan^4 A = 1 \\times 10 = 10$.\n**Final Answer:** $10$.",
  },
  {
    questionId: "14OS3.Q5",
    question:
      "Examine the frequency polygon Comparison of the number of units sold per day for two different products over a month, to answer the following question.\n\nWhat is the modal class (interval with the highest frequency) for Product X and Product Y respectively?",
    diagram: SVG_14OS3_Q5,
    options: [
      "Product $X: 11-20$, Product $Y: 31-40$",
      "Product $X: 21-30$, Product $Y: 21-30$",
      "Product $X: 21-30$, Product $Y: 31-40$",
      "Product $X: 11-20$, Product $Y: 21-30$",
    ],
    answer: 1,
    ...META_14OS3,
    headingId: "data-interpretation",
    topic: "Frequency Polygon & Line Graph",
    explanation:
      "**Concept / Formula:** The modal class is the class interval where the frequency polygon reaches its maximum peak.\n**Step-by-Step Calculation:**\n- Product X peaks at frequency $15$ in `21–30`.\n- Product Y also peaks at frequency $15$ in `21–30`.\n**Final Answer:** Product X: 21–30, Product Y: 21–30.",
  },
  {
    questionId: "14OS3.Q6",
    question:
      "Using the provided bar graph, which shows the number of students in each class, answer the following questions.\n\nSuppose the average score of students in each class is as follows:\nClass $I - 60$, Class II – 70, Class III – 55, Class IV – 65, Class $V - 75$.\nWhat is the overall average score of all students combined?",
    diagram: SVG_14OS3_Q6,
    options: ["65.1", "64.6", "64.2", "63.8"],
    answer: 0,
    ...META_14OS3,
    headingId: "data-interpretation",
    topic: "Bar Graph",
    explanation:
      "**Concept / Formula:** Weighted Average $= \\frac{\\sum (n_i \\times \\text{avg}_i)}{\\sum n_i}$.\n**Step-by-Step Calculation:**\n- Student counts: $45, 50, 40, 60, 40 \\Rightarrow \\text{Total} = 235$.\n- Total score $= 45(60) + 50(70) + 40(55) + 60(65) + 40(75) = 2700 + 3500 + 2200 + 3900 + 3000 = 15{,}300$.\n- Overall average $= \\frac{15{,}300}{235} \\approx 65.11 \\approx 65.1$.\n**Final Answer:** $65.1$.",
  },
  {
    questionId: "14OS3.Q7",
    question:
      "Examine the bar graph below to, answer the following question.\n\nWhat is the total fuel consumption (petrol + diesel) for all vehicle types combined, and which vehicle type contributes the least to it?",
    diagram: SVG_14OS3_Q7,
    options: ["465 L; Bus", "465 L; Bike", "470 L; Van", "475 L; Bike"],
    answer: 1,
    ...META_14OS3,
    headingId: "data-interpretation",
    topic: "Bar Graph",
    explanation:
      "**Concept / Formula:** Sum Petrol + Diesel for each vehicle type, then total across all five vehicles.\n**Step-by-Step Calculation:**\n- Car $= 45 + 60 = 105\\text{ L}$, Bus $= 10 + 90 = 100\\text{ L}$, Bike $= 50 + 5 = 55\\text{ L}$, Truck $= 15 + 100 = 115\\text{ L}$, Van $= 30 + 60 = 90\\text{ L}$.\n- Combined total $= 105 + 100 + 55 + 115 + 90 = 465\\text{ L}$; least is **Bike** ($55\\text{ L}$).\n**Final Answer:** $465\\text{ L}$; Bike.",
  },
  {
    questionId: "14OS3.Q8",
    question: "Find the value of $0.4\\overline{7} + 0.5\\overline{8}$.",
    options: ["$1.0\\overline{5}$", "$2.06\\overline{5}$", "$1.0\\overline{6}$", "$2.0\\overline{6}$"],
    answer: 2,
    ...META_14OS3,
    headingId: "number-system",
    topic: "Decimals",
    explanation:
      "**Concept / Formula:** Convert mixed recurring decimals using $\\frac{\\text{full} - \\text{non-repeating}}{90}$.\n**Step-by-Step Calculation:**\n- $0.4\\overline{7} = \\frac{47 - 4}{90} = \\frac{43}{90}$; $0.5\\overline{8} = \\frac{58 - 5}{90} = \\frac{53}{90}$.\n- Sum $= \\frac{96}{90} = 1 + \\frac{6}{90} = 1.0\\overline{6}$.\n**Final Answer:** $1.0\\overline{6}$.",
  },
  {
    questionId: "14OS3.Q9",
    question:
      "Simplify: $\\frac{\\left(\\frac{1}{0.2}\\right)^3 - \\left(\\frac{1}{0.5}\\right)^3}{\\left(\\frac{1}{0.2}\\right)^2 + \\left(\\frac{1}{0.2 \\times 0.5}\\right) + \\left(\\frac{1}{0.5}\\right)^2}$.",
    options: ["1", "3", "2", "4"],
    answer: 1,
    ...META_14OS3,
    headingId: "number-system",
    topic: "Simplification",
    explanation:
      "**Concept / Formula:** $\\frac{a^3 - b^3}{a^2 + ab + b^2} = a - b$.\n**Step-by-Step Calculation:**\n- $a = \\frac{1}{0.2} = 5$ and $b = \\frac{1}{0.5} = 2$.\n- Value $= a - b = 5 - 2 = 3$.\n**Final Answer:** $3$.",
  },
  {
    questionId: "14OS3.Q10",
    question:
      "An equilateral triangle has an inradius ($r$) of 5 cm. What is the length of its circumradius ($R$)?",
    options: ["7 cm", "3 cm", "10 cm", "13 cm"],
    answer: 2,
    ...META_14OS3,
    headingId: "geometry",
    topic: "Triangle",
    explanation:
      "**Concept / Formula:** In an equilateral triangle, $R = 2r$.\n**Step-by-Step Calculation:**\n- $R = 2 \\times 5 = 10\\text{ cm}$.\n**Final Answer:** $10\\text{ cm}$.",
  },
  {
    questionId: "14OS3.Q11",
    question:
      "Find the value of $x + y$ if the number $985x3678y$ is divisible by 72.",
    options: ["5", "12", "9", "8"],
    answer: 3,
    ...META_14OS3,
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    explanation:
      "**Concept / Formula:** Divisible by $72 \\Rightarrow$ divisible by both $8$ (last 3 digits) and $9$ (digit sum).\n**Step-by-Step Calculation:**\n- $78y$ divisible by $8 \\Rightarrow 784 = 8 \\times 98 \\Rightarrow y = 4$.\n- Digit sum $= 9 + 8 + 5 + x + 3 + 6 + 7 + 8 + 4 = 50 + x$; divisible by $9 \\Rightarrow x = 4$.\n- $x + y = 4 + 4 = 8$.\n**Final Answer:** $8$.",
  },
  {
    questionId: "14OS3.Q12",
    question:
      "An article was sold at a 15% loss. If the selling price had been increased by \\$30.60, a profit of 9% would have been achieved. Determine the selling price required to achieve a 10% profit.",
    options: ["\\$180.25", "\\$140.25", "\\$250.25", "\\$280.25"],
    answer: 1,
    ...META_14OS3,
    headingId: "arithmetic",
    topic: "Profit & Loss",
    explanation:
      "**Concept / Formula:** Shift from $-15\\%$ to $+9\\%$ equals $24\\%$ of CP.\n**Step-by-Step Calculation:**\n- $24\\%\\text{ of CP} = \\$30.60 \\Rightarrow \\text{CP} = \\frac{30.60}{0.24} = \\$127.50$.\n- SP for $10\\%$ profit $= 127.50 \\times 1.1 = \\$140.25$.\n**Final Answer:** \\$140.25.",
  },
  {
    questionId: "14OS3.Q13",
    question:
      "A chord AB of a circle subtends an angle of $70^\\circ$ at a point on the major arc. What is the angle subtended by the same chord at the centre of the circle?",
    options: ["$35^\\circ$", "$70^\\circ$", "$125^\\circ$", "$140^\\circ$"],
    answer: 3,
    ...META_14OS3,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** Central angle is twice the inscribed angle on the major arc.\n**Step-by-Step Calculation:**\n- $\\text{Central Angle} = 2 \\times 70^\\circ = 140^\\circ$.\n**Final Answer:** $140^\\circ$.",
  },
  {
    questionId: "14OS3.Q14",
    question:
      "Two observers on the same side of a tower see its top at angles $30^\\circ$ and $45^\\circ$. The height of the tower is 90 m. Find the approximate distance between them. Take ($\\sqrt{3} = 1.732$)",
    options: ["73 m", "66 m", "60 m", "71 m"],
    answer: 1,
    ...META_14OS3,
    headingId: "trigonometry",
    topic: "Heights & Distances",
    explanation:
      "**Concept / Formula:** $d = h(\\cot 30^\\circ - \\cot 45^\\circ) = h(\\sqrt{3} - 1)$.\n**Step-by-Step Calculation:**\n- $d = 90(1.732 - 1) = 90 \\times 0.732 = 65.88\\text{ m} \\approx 66\\text{ m}$.\n**Final Answer:** $66\\text{ m}$.",
  },
  {
    questionId: "14OS3.Q15",
    question:
      "The perimeter of an isosceles trapezium is 58 cm. If the non-parallel sides are each 13 cm and the height is 12 cm, find its area.",
    options: ["$180\\text{ cm}^2$", "$192\\text{ cm}^2$", "$204\\text{ cm}^2$", "$216\\text{ cm}^2$"],
    answer: 1,
    ...META_14OS3,
    headingId: "mensuration",
    topic: "Trapezium",
    explanation:
      "**Concept / Formula:** $\\text{Sum of parallel sides} = \\text{Perimeter} - 2 \\times (\\text{non-parallel side})$.\n**Step-by-Step Calculation:**\n- $a + b = 58 - 2(13) = 32\\text{ cm}$.\n- $\\text{Area} = \\frac{1}{2}(a + b) \\times h = \\frac{1}{2} \\times 32 \\times 12 = 192\\text{ cm}^2$.\n**Final Answer:** $192\\text{ cm}^2$.",
  },
  {
    questionId: "14OS3.Q16",
    question:
      "A chord of a circle has a length of 12 cm. The angle subtended by the chord at the circumference of the circle is $30^\\circ$. What is the distance from the centre of the circle to the chord?",
    options: ["3 cm", "$3\\sqrt{3}\\text{ cm}$", "6 cm", "$6\\sqrt{3}\\text{ cm}$"],
    answer: 3,
    ...META_14OS3,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** Central angle $= 2 \\times 30^\\circ = 60^\\circ$, so the chord and two radii form an equilateral triangle ($R = \\text{chord} = 12\\text{ cm}$).\n**Step-by-Step Calculation:**\n- Distance from centre $= \\text{altitude of equilateral } \\triangle = \\frac{\\sqrt{3}}{2} \\times 12 = 6\\sqrt{3}\\text{ cm}$.\n**Final Answer:** $6\\sqrt{3}\\text{ cm}$.",
  },
  {
    questionId: "14OS3.Q17",
    question:
      "It is given that $\\triangle ABC$ is congruent to $\\triangle PQR$. In $\\triangle ABC$, $AB = 5\\text{ cm}$, $\\angle A = 80^\\circ$, and $\\angle B = 40^\\circ$. Which of the following options is correct?",
    options: [
      "$PQ = 5\\text{ cm}$ and $\\angle P = 60^\\circ$",
      "$QR = 5\\text{ cm}$ and $\\angle R = 60^\\circ$",
      "$QR = 5\\text{ cm}$ and $\\angle Q = 60^\\circ$",
      "$PQ = 5\\text{ cm}$ and $\\angle R = 60^\\circ$",
    ],
    answer: 3,
    ...META_14OS3,
    headingId: "geometry",
    topic: "Congruence & Similarity",
    explanation:
      "**Concept / Formula:** Matching vertex order in $\\triangle ABC \\cong \\triangle PQR$ gives $PQ = AB$ and $\\angle R = \\angle C$.\n**Step-by-Step Calculation:**\n- $PQ = AB = 5\\text{ cm}$.\n- $\\angle R = \\angle C = 180^\\circ - (80^\\circ + 40^\\circ) = 60^\\circ$.\n**Final Answer:** $PQ = 5\\text{ cm}$ and $\\angle R = 60^\\circ$.",
  },
  {
    questionId: "14OS3.Q18",
    question:
      "A circle with centre O has radius 15 cm. D is a point on the circle such that a 24 cm long chord AB is bisected by OD at point C. Find the length of CD (in cm).",
    options: ["3 cm", "6 cm", "9 cm", "12 cm"],
    answer: 1,
    ...META_14OS3,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** Line from centre bisecting a chord is perpendicular to it; use the $(9, 12, 15)$ triplet.\n**Step-by-Step Calculation:**\n- $AC = \\frac{24}{2} = 12\\text{ cm}$, $OA = 15\\text{ cm} \\Rightarrow OC = \\sqrt{15^2 - 12^2} = 9\\text{ cm}$.\n- $CD = OD - OC = 15 - 9 = 6\\text{ cm}$.\n**Final Answer:** $6\\text{ cm}$.",
  },
  {
    questionId: "14OS3.Q19",
    question:
      "A milkman sells his milk at the cost price but mixes water to earn a 25% profit. What percentage of the final mixture is water?",
    options: ["25%", "40%", "50%", "20%"],
    answer: 3,
    ...META_14OS3,
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    explanation:
      "**Concept / Formula:** Selling at CP with $25\\%$ profit means $\\text{Water} : \\text{Milk} = 25 : 100 = 1 : 4$.\n**Step-by-Step Calculation:**\n- Water percentage in final mixture $= \\frac{1}{1 + 4} \\times 100\\% = 20\\%$.\n**Final Answer:** $20\\%$.",
  },
  {
    questionId: "14OS3.Q20",
    question:
      "Three circles are drawn on a flat surface. None of the circles touch or cross each other, and none of them are inside one another. What is the maximum number of common tangents (lines that touch the circles at just one point) that can be drawn for all three pairs of circles combined?",
    options: ["16", "12", "10", "14"],
    answer: 1,
    ...META_14OS3,
    headingId: "geometry",
    topic: "Tangents",
    explanation:
      "**Concept / Formula:** Each pair of completely separate circles has $4$ common tangents ($2$ direct $+ 2$ transverse).\n**Step-by-Step Calculation:**\n- Number of pairs among $3$ circles $= \\binom{3}{2} = 3$.\n- Maximum common tangents $= 3 \\times 4 = 12$.\n**Final Answer:** $12$.",
  },
  {
    questionId: "14OS3.Q21",
    question:
      "Read the given histogram carefully which shows daily wages (in ₹) of workers along with the number of workers (frequency) in each class interval and answer the question that follows:\n\nFind the probability of selecting a worker whose wage lies in the modal class. (round to two decimal places)",
    diagram: SVG_14OS3_Q21,
    options: ["0.14", "0.22", "0.31", "0.43"],
    answer: 1,
    ...META_14OS3,
    headingId: "data-interpretation",
    topic: "Histogram",
    explanation:
      "**Concept / Formula:** $P(\\text{modal class}) = \\frac{\\text{Highest frequency}}{\\text{Total frequency}}$.\n**Step-by-Step Calculation:**\n- Modal class is `190-200` with frequency $150$.\n- Total workers $= 55 + 80 + 108 + 117 + 150 + 105 + 70 = 685$.\n- $P = \\frac{150}{685} \\approx 0.219 \\approx 0.22$.\n**Final Answer:** $0.22$.",
  },
  {
    questionId: "14OS3.Q22",
    question:
      "Study the pie chart carefully that shows the percentage distribution of employees across different departments in an organization, namely Engineering, Sales, Marketing, HR, and Operations and answer the question that follows:\n\nIf one employee is selected at random, what is the probability that the employee works in either HR or Operations?",
    diagram: SVG_14OS3_Q22,
    options: ["0.50", "0.18", "0.25", "0.36"],
    answer: 2,
    ...META_14OS3,
    headingId: "data-interpretation",
    topic: "Pie Chart",
    explanation:
      "**Concept / Formula:** Since departments are mutually exclusive, $P(\\text{HR or Operations}) = P(\\text{HR}) + P(\\text{Operations})$.\n**Step-by-Step Calculation:**\n- $\\text{HR} + \\text{Operations} = 10\\% + 15\\% = 25\\% = 0.25$.\n**Final Answer:** $0.25$.",
  },
  {
    questionId: "14OS3.Q23",
    question:
      "The pie chart shows the percentage distribution of different water sources used for irrigation in a region. Study the given pie chart carefully and answer the question that follows.\n\nIf the total volume of water used from Canals is 14,000 litres more than the volume of water used from Tube Wells, calculate the approximate total combined volume of water used from tanks and Rainwater Harvesting combined.",
    diagram: SVG_14OS3_Q23,
    options: ["31,300 litres", "36,220 litres", "23,333 litres", "26,233 litres"],
    answer: 2,
    ...META_14OS3,
    headingId: "data-interpretation",
    topic: "Pie Chart",
    explanation:
      "**Concept / Formula:** Use direct percentage proportionality between difference and target sum.\n**Step-by-Step Calculation:**\n- Canal $-$ Tube Well $= 45\\% - 30\\% = 15\\% \\equiv 14{,}000\\text{ litres}$.\n- Tank + Rainwater Harvesting $= 15\\% + 10\\% = 25\\%$.\n- Volume $= 14{,}000 \\times \\frac{25}{15} = \\frac{70{,}000}{3} \\approx 23{,}333\\text{ litres}$.\n**Final Answer:** $23{,}333\\text{ litres}$.",
  },
  {
    questionId: "14OS3.Q24",
    question:
      "A commercial bakery faces a supply chain shock that increases the market price of organic flour by 25%. The bakery's management decides they can only absorb an absolute increase of 5% on their total procurement expenditure for this raw material. By what percentage must the bakery reduce its consumption volume of organic flour to stay within this strict budget constraint?",
    options: ["20%", "16%", "25%", "10%"],
    answer: 1,
    ...META_14OS3,
    headingId: "arithmetic",
    topic: "Percentage",
    explanation:
      "**Concept / Formula:** $\\text{Consumption} = \\frac{\\text{Expenditure}}{\\text{Price}}$; compare $100 \\to 125$ (price) against $100 \\to 105$ (budget).\n**Step-by-Step Calculation:**\n- Consumption must drop from $125$ to $105$: reduction $= 20$ on $125$.\n- $\\text{Reduction } \\% = \\frac{20}{125} \\times 100\\% = 16\\%$.\n**Final Answer:** $16\\%$.",
  },
  {
    questionId: "14OS3.Q25",
    question:
      "Pranita is an animal-rights activist and houses certain number of dogs, cats and birds in her farm. The total number of heads of all these three species in the farm counts to 79. If the number of birds is 250% of the number of cats and the total number of legs of the three species in the farm (combined) is 236, what is the ratio of the number of cats, birds and dogs respectively?",
    options: ["20:50:9", "16:40:23", "12:60:7", "11:55:13"],
    answer: 1,
    ...META_14OS3,
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    explanation:
      "**Concept / Formula:** Quick trick: 4-legged animals (cats + dogs) $= \\frac{\\text{Legs}}{2} - \\text{Heads}$.\n**Step-by-Step Calculation:**\n- $C + D = \\frac{236}{2} - 79 = 118 - 79 = 39 \\Rightarrow \\text{Birds } B = 79 - 39 = 40$.\n- $B = 2.5C \\Rightarrow C = \\frac{40}{2.5} = 16$, and $D = 39 - 16 = 23$.\n- Ratio $C : B : D = 16 : 40 : 23$.\n**Final Answer:** $16:40:23$.",
  },

  // =========================================================================
  // 15 Oct 2026 • 10:00 AM (Shift-1) [15OS1] — Q1 to Q20 (Q21+ in Batch 3)
  // =========================================================================
  {
    questionId: "15OS1.Q1",
    question:
      "A solid metallic sphere is converted into a wire of radius 0.2 cm and length 240 m. What was the radius of the sphere?",
    options: ["8.94 cm", "2.54 cm", "6.28 cm", "5.45 cm"],
    answer: 0,
    ...META_15OS1,
    headingId: "mensuration",
    topic: "Sphere",
    explanation:
      "**Concept / Formula:** Equate sphere volume to cylindrical wire volume: $\\frac{4}{3}\\pi R^3 = \\pi r^2 h$.\n**Step-by-Step Calculation:**\n- Convert $h = 240\\text{ m} = 24{,}000\\text{ cm}$.\n- $\\frac{4}{3} R^3 = (0.2)^2 \\times 24{,}000 = 0.04 \\times 24{,}000 = 960$.\n- $R^3 = 720 \\Rightarrow R = \\sqrt[3]{720} \\approx 8.96\\text{ cm}$ (closest official key: $8.94\\text{ cm}$).\n**Final Answer:** $8.94\\text{ cm}$.",
  },
  {
    questionId: "15OS1.Q2",
    question:
      "If $\\sin A = \\frac{3}{5}$, and $A$ is acute, find the value of $\\sin^2 A + \\cos^2 A + \\tan^2 A$.",
    options: ["3", "2", "$\\frac{25}{16}$", "5"],
    answer: 2,
    ...META_15OS1,
    headingId: "trigonometry",
    topic: "Standard Identities",
    explanation:
      "**Concept / Formula:** $\\sin^2 A + \\cos^2 A + \\tan^2 A = 1 + \\tan^2 A = \\sec^2 A$.\n**Step-by-Step Calculation:**\n- From $(3, 4, 5)$ triplet, $\\cos A = \\frac{4}{5} \\Rightarrow \\sec A = \\frac{5}{4}$.\n- $\\sec^2 A = \\left(\\frac{5}{4}\\right)^2 = \\frac{25}{16}$.\n**Final Answer:** $25/16$.",
  },
  {
    questionId: "15OS1.Q3",
    question:
      "The ratio of the volumes of two cones is $2:3$, and the ratio of the radii of their bases is $4:5$. What is the ratio of their heights?",
    options: ["25 : 24", "19 : 16", "16 : 25", "17 : 18"],
    answer: 0,
    ...META_15OS1,
    headingId: "mensuration",
    topic: "Cone",
    explanation:
      "**Concept / Formula:** $V \\propto r^2 h \\Rightarrow \\frac{h_1}{h_2} = \\frac{V_1}{V_2} \\times \\left(\\frac{r_2}{r_1}\\right)^2$.\n**Step-by-Step Calculation:**\n- $\\frac{h_1}{h_2} = \\frac{2}{3} \\times \\frac{25}{16} = \\frac{25}{24} \\Rightarrow 25 : 24$.\n**Final Answer:** $25 : 24$.",
  },
  {
    questionId: "15OS1.Q4",
    question:
      "If the radius of a cone is reduced by 20% while the height remains the same, by what percentage does its volume decrease?",
    options: ["20%", "36%", "40%", "48%"],
    answer: 1,
    ...META_15OS1,
    headingId: "mensuration",
    topic: "Cone",
    explanation:
      "**Concept / Formula:** With constant height, $V \\propto r^2$; successive change $= -20 - 20 + \\frac{(-20)(-20)}{100}$.\n**Step-by-Step Calculation:**\n- New volume factor $= (0.8)^2 = 0.64 \\Rightarrow$ decrease $= (1 - 0.64) \\times 100\\% = 36\\%$.\n**Final Answer:** $36\\%$.",
  },
  {
    questionId: "15OS1.Q5",
    question:
      "If $\\frac{(1.6)^3 - K}{(1.6)^2 + 0.8 + 0.25} = 1.1$, find the value of $K$.",
    options: ["1.345", "0.125", "0.565", "1.785"],
    answer: 1,
    ...META_15OS1,
    headingId: "number-system",
    topic: "Simplification",
    explanation:
      "**Concept / Formula:** Match $\\frac{a^3 - b^3}{a^2 + ab + b^2} = a - b$ with $a = 1.6$ and $b = 0.5$.\n**Step-by-Step Calculation:**\n- Check denominator: $(1.6)^2 + (1.6)(0.5) + (0.5)^2 = (1.6)^2 + 0.8 + 0.25$, and RHS $= 1.6 - 0.5 = 1.1$.\n- Therefore $K = b^3 = (0.5)^3 = 0.125$.\n**Final Answer:** $0.125$.",
  },
  {
    questionId: "15OS1.Q6",
    question:
      "A can complete a certain work in 20 days, while B can complete the same work in 30 days. Both start working together and continue for 6 days, after which A stops working. How many more days will B need to complete the remaining work on his own?",
    options: ["12 days", "15 days", "18 days", "24 days"],
    answer: 1,
    ...META_15OS1,
    headingId: "arithmetic",
    topic: "Time & Work",
    explanation:
      "**Concept / Formula:** Take Total Work $= \\text{LCM}(20, 30) = 60$ units.\n**Step-by-Step Calculation:**\n- Efficiencies: $A = 3$, $B = 2 \\Rightarrow A + B = 5\\text{ units/day}$.\n- Work done in 6 days $= 6 \\times 5 = 30$ units; remaining $= 30$ units.\n- Extra days for $B = \\frac{30}{2} = 15\\text{ days}$.\n**Final Answer:** $15\\text{ days}$.",
  },
  {
    questionId: "15OS1.Q7",
    question:
      "Riya and Supriti have two glasses of equal volume. Both have some milk in their glasses. Riya says to Supriti, “Give me half of the milk in your glass so that my glass will be full of milk.” Supriti says to Riya, “Instead, you give me one-fourth of the milk in your glass so that my glass will be full of milk.” Find the ratio of volumes of milk in their glasses.",
    options: ["1:3", "3:4", "2:3", "1:2"],
    answer: 2,
    ...META_15OS1,
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    explanation:
      "**Concept / Formula:** Equate both expressions for full glass capacity $V$.\n**Step-by-Step Calculation:**\n- $R + \\frac{1}{2}S = S + \\frac{1}{4}R$.\n- $\\frac{3}{4}R = \\frac{1}{2}S \\Rightarrow \\frac{R}{S} = \\frac{4}{6} = \\frac{2}{3} \\Rightarrow 2:3$.\n**Final Answer:** $2:3$.",
  },
  {
    questionId: "15OS1.Q8",
    question:
      "Partnership between A and B is such that A invests ₹2,500 more than B. B's investment period is 6 months, whereas A's is 10 months. Out of the total profit of ₹5,300, A's profit share comes to ₹3,500. What was B's investment?",
    options: ["₹18,000", "₹15,000", "₹24,000", "₹20,000"],
    answer: 1,
    ...META_15OS1,
    headingId: "arithmetic",
    topic: "Partnership",
    explanation:
      "**Concept / Formula:** $\\frac{\\text{Capital}_A}{\\text{Capital}_B} = \\frac{\\text{Profit}_A / t_A}{\\text{Profit}_B / t_B}$.\n**Step-by-Step Calculation:**\n- $P_A = 3500$, $P_B = 5300 - 3500 = 1800$.\n- $\\frac{C_A}{C_B} = \\frac{3500 / 10}{1800 / 6} = \\frac{350}{300} = \\frac{7}{6}$.\n- Difference $7 - 6 = 1\\text{ part} = ₹2{,}500 \\Rightarrow C_B = 6 \\times 2{,}500 = ₹15{,}000$.\n**Final Answer:** ₹$15{,}000$.",
  },
  {
    questionId: "15OS1.Q9",
    question:
      "Rohit spends 25% of his annual income on groceries, 30% on rent, and 20% on miscellaneous expenses. If his yearly savings are ₹75,600, find his annual income.",
    options: ["₹2,52,800", "₹1,24,000", "₹3,02,400", "₹4,30,600"],
    answer: 2,
    ...META_15OS1,
    headingId: "arithmetic",
    topic: "Percentage",
    explanation:
      "**Concept / Formula:** $\\text{Savings } \\% = 100\\% - \\text{Total Expenditure } \\%$.\n**Step-by-Step Calculation:**\n- Expenditure $= 25\\% + 30\\% + 20\\% = 75\\% \\Rightarrow \\text{Savings} = 25\\% = \\frac{1}{4}$.\n- Annual income $= 4 \\times 75{,}600 = ₹3{,}02{,}400$.\n**Final Answer:** ₹$3{,}02{,}400$.",
  },
  {
    questionId: "15OS1.Q10",
    question:
      "A sum of money amounts to ₹9,440 in 3 years and to ₹10,400 in 5 years at a certain rate of simple interest. If the interest rate increases by 2%, in how many years will the original principal double?",
    options: [
      "10 years 4 months",
      "12 years 8 months",
      "12 years 6 months",
      "10 years 2 months",
    ],
    answer: 2,
    ...META_15OS1,
    headingId: "arithmetic",
    topic: "Simple Interest",
    explanation:
      "**Concept / Formula:** Subtract amounts to get annual SI, find $P$ and $R$, then time to double $= \\frac{100}{R_{\\text{new}}}$.\n**Step-by-Step Calculation:**\n- 2-year SI $= 10{,}400 - 9{,}440 = ₹960 \\Rightarrow$ 1-year SI $= ₹480$.\n- $P = 9{,}440 - 3(480) = ₹8{,}000 \\Rightarrow R = \\frac{480}{8000} \\times 100\\% = 6\\%$.\n- New rate $= 6\\% + 2\\% = 8\\% \\Rightarrow T = \\frac{100}{8} = 12.5\\text{ years} = 12\\text{ years } 6\\text{ months}$.\n**Final Answer:** $12\\text{ years } 6\\text{ months}$.",
  },
  {
    questionId: "15OS1.Q11",
    question:
      "An equilateral triangle is inscribed in a circle of radius 6 cm. Find the area of the triangle.",
    options: [
      "$27\\sqrt{3}\\text{ cm}^2$",
      "$27\\sqrt{7}\\text{ cm}^2$",
      "$21\\sqrt{3}\\text{ cm}^2$",
      "$21\\sqrt{7}\\text{ cm}^2$",
    ],
    answer: 0,
    ...META_15OS1,
    headingId: "geometry",
    topic: "Triangle",
    explanation:
      "**Concept / Formula:** For an equilateral triangle with circumradius $R$, side $a = R\\sqrt{3}$ and $\\text{Area} = \\frac{3\\sqrt{3}}{4}R^2$.\n**Step-by-Step Calculation:**\n- $\\text{Area} = \\frac{3\\sqrt{3}}{4} \\times 6^2 = \\frac{3\\sqrt{3}}{4} \\times 36 = 27\\sqrt{3}\\text{ cm}^2$.\n**Final Answer:** $27\\sqrt{3}\\text{ cm}^2$.",
  },
  {
    questionId: "15OS1.Q12",
    question:
      "A wheel of diameter 1.4 m makes 250 revolutions. Find the distance travelled (in meters). (Take $\\pi = \\frac{22}{7}$)",
    options: ["1100 m", "900 m", "1200 m", "600 m"],
    answer: 0,
    ...META_15OS1,
    headingId: "mensuration",
    topic: "Circle",
    explanation:
      "**Concept / Formula:** $\\text{Distance} = \\pi d \\times N$.\n**Step-by-Step Calculation:**\n- $\\text{Distance} = \\frac{22}{7} \\times 1.4 \\times 250 = 4.4 \\times 250 = 1100\\text{ m}$.\n**Final Answer:** $1100\\text{ m}$.",
  },
  {
    questionId: "15OS1.Q13",
    question:
      "Two wristwatches were sold for ₹1,980 each. One was sold at a 10% profit and the other at a 10% loss. What was the total loss in the transaction?",
    options: ["₹20", "₹40", "₹60", "₹80"],
    answer: 1,
    ...META_15OS1,
    headingId: "arithmetic",
    topic: "Profit & Loss",
    explanation:
      "**Concept / Formula:** Same SP with equal $x\\%$ profit and $x\\%$ loss always yields net loss $= \\frac{x^2}{100}\\%$.\n**Step-by-Step Calculation:**\n- Net loss $\\% = \\frac{10^2}{100} = 1\\%$.\n- Total SP $= 2 \\times 1{,}980 = ₹3{,}960 = 99\\%$ of Total CP $\\Rightarrow 1\\% = \\frac{3960}{99} = ₹40$.\n**Final Answer:** ₹$40$.",
  },
  {
    questionId: "15OS1.Q14",
    question:
      "A shopkeeper allows a 20% discount on the marked price. What should be the marked price of an article costing ₹4000 to earn 25% profit?",
    options: ["₹6250", "₹4990", "₹7400", "₹5870"],
    answer: 0,
    ...META_15OS1,
    headingId: "arithmetic",
    topic: "Discount",
    explanation:
      "**Concept / Formula:** Golden ratio trick: $\\frac{\\text{MP}}{\\text{CP}} = \\frac{100 + P\\%}{100 - D\\%}$.\n**Step-by-Step Calculation:**\n- $\\text{MP} = 4000 \\times \\frac{100 + 25}{100 - 20} = 4000 \\times \\frac{125}{80} = 50 \\times 125 = ₹6250$.\n**Final Answer:** ₹$6250$.",
  },
  {
    questionId: "15OS1.Q15",
    question:
      "If $\\tan\\theta = 2$, find the value of $\\frac{\\sec^2\\theta - \\operatorname{cosec}^2\\theta}{\\sec^2\\theta + \\operatorname{cosec}^2\\theta}$.",
    options: ["$\\frac{3}{5}$", "$\\frac{2}{5}$", "$-\\frac{3}{5}$", "$-\\frac{2}{5}$"],
    answer: 0,
    ...META_15OS1,
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    explanation:
      "**Concept / Formula:** Divide numerator and denominator by $\\operatorname{cosec}^2\\theta$ (using $\\frac{\\sec^2\\theta}{\\operatorname{cosec}^2\\theta} = \\tan^2\\theta$).\n**Step-by-Step Calculation:**\n- Expression $= \\frac{\\tan^2\\theta - 1}{\\tan^2\\theta + 1} = \\frac{2^2 - 1}{2^2 + 1} = \\frac{3}{5}$.\n**Final Answer:** $\\frac{3}{5}$.",
  },
  {
    questionId: "15OS1.Q16",
    question:
      "If $\\sqrt{5} = 2.236$, then find the value of $\\frac{10 - \\sqrt{5}}{\\sqrt{5}}$.",
    options: ["1.452", "3.472", "4.587", "5.256"],
    answer: 1,
    ...META_15OS1,
    headingId: "algebra",
    topic: "Surds",
    explanation:
      "**Concept / Formula:** Split the fraction term-by-term to avoid division by a decimal.\n**Step-by-Step Calculation:**\n- $\\frac{10}{\\sqrt{5}} - \\frac{\\sqrt{5}}{\\sqrt{5}} = 2\\sqrt{5} - 1 = 2(2.236) - 1 = 4.472 - 1 = 3.472$.\n**Final Answer:** $3.472$.",
  },
  {
    questionId: "15OS1.Q17",
    question:
      "If $x + \\frac{1}{x} = \\sqrt{5}$, then find the value of $x^2 - \\frac{1}{x^2}$.",
    options: ["$\\pm\\sqrt{5}$", "$\\pm\\sqrt{7}$", "$\\pm\\sqrt{8}$", "$\\pm\\sqrt{3}$"],
    answer: 0,
    ...META_15OS1,
    headingId: "algebra",
    topic: "Algebraic Identities",
    explanation:
      "**Concept / Formula:** $x^2 - \\frac{1}{x^2} = \\left(x + \\frac{1}{x}\\right)\\left(x - \\frac{1}{x}\\right)$ and $x - \\frac{1}{x} = \\pm\\sqrt{k^2 - 4}$.\n**Step-by-Step Calculation:**\n- $x - \\frac{1}{x} = \\pm\\sqrt{(\\sqrt{5})^2 - 4} = \\pm 1$.\n- $x^2 - \\frac{1}{x^2} = (\\sqrt{5})(\\pm 1) = \\pm\\sqrt{5}$.\n**Final Answer:** $\\pm\\sqrt{5}$.",
  },
  {
    questionId: "15OS1.Q18",
    question:
      "An exterior angle of a regular polygon is $36^\\circ$. What is the total number of diagonals that can be drawn in this polygon?",
    options: ["21", "18", "39", "35"],
    answer: 3,
    ...META_15OS1,
    headingId: "geometry",
    topic: "Regular Polygons",
    explanation:
      "**Concept / Formula:** $n = \\frac{360^\\circ}{E}$ and $\\text{Diagonals} = \\frac{n(n - 3)}{2}$.\n**Step-by-Step Calculation:**\n- $n = \\frac{360^\\circ}{36^\\circ} = 10$.\n- $\\text{Diagonals} = \\frac{10 \\times 7}{2} = 35$.\n**Final Answer:** $35$.",
  },
  {
    questionId: "15OS1.Q19",
    question:
      "In triangle $\\triangle ABC$, points D and E lie on sides AC and BC, respectively, such that DE is parallel to AB. A point F is located on segment CE, and DF is parallel to AE. If $CE = 6\\text{ cm}$ and $CF = 2.5\\text{ cm}$, find the length of BC.",
    options: ["13.8 cm", "17 cm", "14.4 cm", "18 cm"],
    answer: 2,
    ...META_15OS1,
    headingId: "geometry",
    topic: "Congruence & Similarity",
    explanation:
      "**Concept / Formula:** Standard BPT geometric-mean shortcut: $CE^2 = CF \\times CB$.\n**Step-by-Step Calculation:**\n- $DF \\parallel AE \\Rightarrow \\frac{CD}{CA} = \\frac{CF}{CE}$, and $DE \\parallel AB \\Rightarrow \\frac{CD}{CA} = \\frac{CE}{CB}$.\n- $CB = \\frac{CE^2}{CF} = \\frac{6^2}{2.5} = \\frac{36}{2.5} = 14.4\\text{ cm}$.\n**Final Answer:** $14.4\\text{ cm}$.",
  },
  {
    questionId: "15OS1.Q20",
    question:
      "A circle has diameter 58 cm. Two equal chords PQ and RS are parallel. PS is a diameter. If PQ is 20 cm from the centre, find the length of RS.",
    options: ["28 cm", "42 cm", "56 cm", "84 cm"],
    answer: 1,
    ...META_15OS1,
    headingId: "geometry",
    topic: "Circle & Chords",
    explanation:
      "**Concept / Formula:** Equal chords have equal lengths; use Pythagoras with the $(20, 21, 29)$ triplet.\n**Step-by-Step Calculation:**\n- Radius $R = \\frac{58}{2} = 29\\text{ cm}$.\n- Half of $PQ = \\sqrt{29^2 - 20^2} = \\sqrt{841 - 400} = \\sqrt{441} = 21\\text{ cm}$.\n- Since $RS = PQ$, $RS = 2 \\times 21 = 42\\text{ cm}$.\n**Final Answer:** $42\\text{ cm}$.",
  },
];

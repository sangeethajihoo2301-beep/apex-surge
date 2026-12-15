import type { Raw2026QuestionInput } from "../../types/question";
import {
  buildGroupedBarSvg,
  buildHistogramSvg,
} from "./maths2026_di_charts";

/**
 * SSC CGL 2026 Tier 1 — Quantitative Aptitude (Maths)
 * Batch 3D:
 *   - 24 Oct 2026 • 10:00 AM (Shift-1) [24OS1]: Q1–Q25 (25 Qs)
 *   - 24 Oct 2026 • 01:30 PM (Shift-2) [24OS2]: Q1–Q25 (25 Qs)
 *   - 24 Oct 2026 • 05:00 PM (Shift-3) [24OS3]: Q1–Q25 (25 Qs)
 *   - 27 Oct 2026 • 10:00 AM (Shift-1) [27OS1]: Q1–Q25 (25 Qs)
 * Total: 100 verified questions.
 */

const META_24OS1 = {
  shiftCode: "24OS1",
  shiftLabel: "24 Oct Shift 1",
  examDateLabel: "24 Oct 2026 • 10:00 AM (Shift-1)",
};
const META_24OS2 = {
  shiftCode: "24OS2",
  shiftLabel: "24 Oct Shift 2",
  examDateLabel: "24 Oct 2026 • 01:30 PM (Shift-2)",
};
const META_24OS3 = {
  shiftCode: "24OS3",
  shiftLabel: "24 Oct Shift 3",
  examDateLabel: "24 Oct 2026 • 05:00 PM (Shift-3)",
};
const META_27OS1 = {
  shiftCode: "27OS1",
  shiftLabel: "27 Oct Shift 1",
  examDateLabel: "27 Oct 2026 • 10:00 AM (Shift-1)",
};

const SVG_24OS3_Q20 = buildHistogramSvg({
  title: "Commute Distance vs Frequency (%)",
  xLabel: "Commute Distance (km) →",
  yLabel: "Frequency (%) ↑",
  bars: [
    { label: "0-5", value: 20 },
    { label: "5-10", value: 35 },
    { label: "10-15", value: 25 },
    { label: "15-20", value: 12.5 },
    { label: "20-25", value: 7.5 },
  ],
  yMax: 40,
  yStep: 5,
  ySuffix: "%",
  barColor: "#4b5563",
  hideValues: true,
});

const SVG_24OS3_Q24 = buildGroupedBarSvg({
  title: "Professional Certification Path Performance",
  xLabel: "Certification Path",
  yLabel: "Percentage (%)",
  series: [
    { name: "Video Lecture Completion Rate (%)", color: "#f8fafc" },
    { name: "Average Assessment Quiz Score (%)", color: "#64748b" },
  ],
  groups: [
    { label: "Data Science", values: [75, 82] },
    { label: "Cybersecurity", values: [60, 88] },
    { label: "Cloud Computing", values: [80, 74] },
    { label: "AI Engineering", values: [65, 90] },
  ],
  yMax: 100,
  yStep: 20,
});

export const MATHS_2026_BATCH_3D: Raw2026QuestionInput[] = [
  // ======================== 24 Oct 2026 Shift 1 (24OS1) ========================
  {
    ...META_24OS1,
    questionId: "24OS1.Q1",
    headingId: "number-system",
    topic: "Decimals",
    question: "Which of these is TRUE about the decimal expansion of $\\sqrt{5}$?",
    options: [
      "Terminating",
      "Repeating",
      "Non-terminating, repeating",
      "Non-terminating, non-repeating",
    ],
    answer: 3,
    explanation:
      "**Quick Concept:**\nSince $5$ is not a perfect square, $\\sqrt{5}$ is an irrational number.\nEvery irrational number has a **non-terminating, non-repeating** decimal expansion ($2.2360679\\dots$).\n**Final Answer:** Non-terminating, non-repeating",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q2",
    headingId: "mensuration",
    topic: "Right Regular Pyramid",
    question: "A pyramid has height 9 cm and base area 120 cm². If lateral surface area = 180 cm², what is total surface area?",
    options: ["180 cm²", "280 cm²", "240 cm²", "300 cm²"],
    answer: 3,
    explanation:
      "**Quick Formula:**\n$$\\text{Total Surface Area} = \\text{Base Area} + \\text{Lateral Surface Area}$$\n$$\\text{TSA} = 120 + 180 = 300\\text{ cm}^2$$\n**Final Answer:** 300 cm²",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q3",
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    question: "Convert $210^\\circ$ to radians",
    options: ["$\\frac{7\\pi}{6}$", "$\\frac{5\\pi}{4}$", "$\\frac{11\\pi}{6}$", "$\\frac{3\\pi}{2}$"],
    answer: 0,
    explanation:
      "**Quick Conversion:**\nMultiply degrees by $\\frac{\\pi}{180^\\circ}$:\n$$210^\\circ \\times \\frac{\\pi}{180^\\circ} = \\frac{7\\pi}{6}$$\n**Final Answer:** 7π/6",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q4",
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    question: "What must be added to each term of the ratio 5: 9 to make it equal to 2: 3?",
    options: ["6", "8", "3", "5"],
    answer: 2,
    explanation:
      "**Quick Trick (Cross-Difference Method):**\nLet $x$ be added: $\\frac{5+x}{9+x} = \\frac{2}{3}$\n$$3(5+x) = 2(9+x) \\implies 15 + 3x = 18 + 2x \\implies x = 3$$\n**Final Answer:** 3",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q5",
    headingId: "arithmetic",
    topic: "Compound Interest",
    question: "A sum of money becomes 3 times in 6 years at compound interest. Find the approximate annual rate of interest.",
    options: ["10 %", "14 %", "17 %", "20 %"],
    answer: 3,
    explanation:
      "**Quick Trick:**\n$$(1 + r)^6 = 3$$\nCheck $r = 20\\% = 0.20 : (1.2)^6 = (1.44)^3 \\approx 2.986 \\approx 3$.\n*(Exact: $3^{1/6} - 1 \\approx 20.09\\% \\approx 20\\%$.)*\n**Final Answer:** 20 %",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q6",
    headingId: "trigonometry",
    topic: "Heights & Distances",
    question: "A lighthouse is 180 m high. The angles of depression of two points are 45° and 60°. Find the approximate distance between the two points.(Use $\\sqrt{3} = 1.732$)",
    options: ["67 m", "81 m", "76 m", "70 m"],
    answer: 2,
    explanation:
      "**Quick Formula:**\nHorizontal distances from base are $d_1 = 180\\cot 45^\\circ = 180\\text{ m}$ and $d_2 = 180\\cot 60^\\circ = \\frac{180}{\\sqrt{3}} = 60\\sqrt{3}\\text{ m}$.\n$$\\text{Distance} = 180 - 60(1.732) = 180 - 103.92 = 76.08 \\approx 76\\text{ m}$$\n**Final Answer:** 76 m",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q7",
    headingId: "geometry",
    topic: "Quadrilaterals",
    question: "The sides of a parallelogram are in the ratio of 5:4. Given that the sum of the squares of its diagonals is 328 cm², determine the length of the longer side.",
    options: ["8 cm", "10 cm", "12 cm", "15 cm"],
    answer: 1,
    explanation:
      "**Quick Identity (Parallelogram Law):**\nLet sides be $5k$ and $4k$. Then $d_1^2 + d_2^2 $= 2(a^2 + b^2) :\n$$2\\big((5k)^2 + (4k)^2\\big) = 328 \\implies 41k^2 = 164 \\implies k^2 = 4 \\implies k = 2$$\n$$\\text{Longer side} = 5k = 5(2) = 10\\text{ cm}$$\n**Final Answer:** 10 cm",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q8",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "If $\\sin \\theta + \\cos \\theta = \\frac{7}{5}$, find the value of $\\sin \\theta \\cdot \\cos \\theta$.",
    options: ["$\\frac{2}{25}$", "$\\frac{13}{25}$", "$\\frac{12}{25}$", "0"],
    answer: 2,
    explanation:
      "**Quick Identity:**\nSquare both sides:\n$$\\sin^2\\theta + \\cos^2\\theta + 2\\sin\\theta\\cos\\theta = \\frac{49}{25}$$\n$$1 + 2\\sin\\theta\\cos\\theta = \\frac{49}{25} \\implies \\sin\\theta\\cos\\theta = \\frac{24}{50} = \\frac{12}{25}$$\n**Final Answer:** 12/25",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q9",
    headingId: "algebra",
    topic: "Surds",
    question: "If $\\frac{\\sqrt{3 + z} + \\sqrt{3 - z}}{\\sqrt{3 + z} - \\sqrt{3 - z}} = 2$, then find the value of $z$.",
    options: ["$\\frac{1}{2}$", "$\\frac{3}{4}$", "$\\frac{14}{5}$", "$\\frac{12}{5}$"],
    answer: 3,
    explanation:
      "**Quick Trick (Componendo & Dividendo):**\n$$\\frac{\\sqrt{3+z}}{\\sqrt{3-z}} = \\frac{2+1}{2-1} = 3 \\implies \\frac{3+z}{3-z} = 9$$\n$$3 + z = 27 - 9z \\implies 10z = 24 \\implies z = \\frac{12}{5}$$\n**Final Answer:** 12/5",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q10",
    headingId: "algebra",
    topic: "Surds",
    question: "If $\\frac{\\sqrt{8 + p} + \\sqrt{8 - p}}{\\sqrt{8 + p} - \\sqrt{8 - p}} = 7$, find the value of $p$.",
    options: ["$\\frac{1}{2}$", "$\\frac{47}{56}$", "$\\frac{56}{25}$", "$\\frac{3}{4}$"],
    answer: 2,
    explanation:
      "**Quick Trick (Componendo & Dividendo):**\n$$\\frac{\\sqrt{8+p}}{\\sqrt{8-p}} = \\frac{7+1}{7-1} = \\frac{4}{3} \\implies \\frac{8+p}{8-p} = \\frac{16}{9}$$\nApplying C & D again: $\\frac{8}{p} = \\frac{16+9}{16-9} = \\frac{25}{7} \\implies p = \\frac{56}{25}$.\n**Final Answer:** 56/25",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q11",
    headingId: "geometry",
    topic: "Circle & Chords",
    question: "If a chord of length 30 cm is drawn in a circle of radius 17 cm, what is the perpendicular distance from the center to the chord?",
    options: ["4 cm", "8 cm", "12 cm", "15 cm"],
    answer: 1,
    explanation:
      "**Quick Triplet:**\nHalf-chord $= \\frac{30}{2} = 15\\text{ cm}$, radius $r = 17\\text{ cm}$.\nUsing Pythagorean triplet $(8, 15, 17)$:\n$$d = \\sqrt{17^2 - 15^2} = \\sqrt{289 - 225} = \\sqrt{64} = 8\\text{ cm}$$\n**Final Answer:** 8 cm",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q12",
    headingId: "mensuration",
    topic: "Sphere",
    question: "A hollow spherical metallic ball has an external diameter of 14 cm. If the thickness of the shell is 1 cm and the density of the metal is 8 g/cm³, find the total weight of the ball in kg. (Use $\\pi = \\frac{22}{7}$)",
    options: ["7.04 kg", "6.42 kg", "5.84 kg", "4.26 kg"],
    answer: 3,
    explanation:
      "**Quick Formula:**\nExternal radius $R = 7\\text{ cm}$, internal radius $r = 7 - 1 = 6\\text{ cm}$.\n$$V = \\frac{4}{3}\\pi(R^3 - r^3) = \\frac{4}{3} \\times \\frac{22}{7} \\times (343 - 216) = \\frac{88}{21} \\times 127 \\approx 532.19\\text{ cm}^3$$\n$$\\text{Weight} = \\frac{532.19 \\times 8}{1000} \\approx 4.258 \\approx 4.26\\text{ kg}$$\n**Final Answer:** 4.26 kg",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q13",
    headingId: "set-theory-higher-math",
    topic: "Real Analysis & Number Systems",
    question: "In the real number system, the Archimedean property states: for any $x \\in \\mathbb{R}$, there exists $n \\in \\mathbb{N}$ such that:",
    options: [
      "$n < x$",
      "$n > x$",
      "$n = x$",
      "$n \\le x$ and $n \\ge x$ simultaneously",
    ],
    answer: 1,
    explanation:
      "**Quick Definition:**\nThe **Archimedean Property** of real numbers states that $\\mathbb{N}$ is not bounded above in $\\mathbb{R}$: for every real number $x \\in \\mathbb{R}$, there exists a natural number $n \\in \\mathbb{N}$ such that $n > x$.\n**Final Answer:** n > x",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q14",
    headingId: "set-theory-higher-math",
    topic: "Real Analysis & Number Systems",
    question: "Let $S = \\{x \\in \\mathbb{R} : x^2 \\in \\mathbb{Q}\\}$. Which of the following best describes $S$?",
    options: [
      "$S = \\mathbb{Q}$",
      "$S$ is countable and properly contains $\\mathbb{Q}$",
      "$S = \\mathbb{R}$",
      "$S$ is a subfield of $\\mathbb{R}$",
    ],
    answer: 1,
    explanation:
      "**Quick Proof:**\nFor every $q \\in \\mathbb{Q}$, $q^2 \\in \\mathbb{Q} \\implies \\mathbb{Q} \\subseteq S$, and $\\sqrt{2} \\in S \\setminus \\mathbb{Q}$, so $S$ properly contains $\\mathbb{Q}$.\nAlso $S = \\{\\pm\\sqrt{q} : q \\in \\mathbb{Q}_{\\ge 0}\\}$, which is at most two elements per non-negative rational, hence **countable** (and not closed under addition: $\\sqrt{2}+\\sqrt{3} \\notin S$).\n**Final Answer:** S is countable and properly contains Q",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q15",
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    question: "The square of a positive number exceeds twice the number by 8. What is the number?",
    options: ["1", "2", "4", "6"],
    answer: 2,
    explanation:
      "**Quick Step:**\n$$x^2 - 2x = 8 \\implies x^2 - 2x - 8 = 0 \\implies (x-4)(x+2) = 0$$\nSince $x > 0$, $x = 4$. *(Check: $4^2 - 2(4) = 16 - 8 = 8$.)*\n**Final Answer:** 4",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q16",
    headingId: "arithmetic",
    topic: "Simple Interest",
    question: "A woman invested one-third of her savings at 8% simple interest for 6 years and the remaining amount at 10% simple interest for 4 years. At the end of the investment periods, the total simple interest earned from both investments was ₹18,240. Determine her total savings.",
    options: ["₹43,452", "₹42,750", "₹44,521", "₹45,100"],
    answer: 1,
    explanation:
      "**Quick Weighted Interest Trick:**\nEffective SI rate on total savings $P$:\n$$\\frac{1}{3}(8\\% \\times 6) + \\frac{2}{3}(10\\% \\times 4) = \\frac{48\\% + 80\\%}{3} = \\frac{128\\%}{3}$$\n$$P = 18240 \\times \\frac{300}{128} = 142.5 \\times 300 = ₹42,750$$\n**Final Answer:** ₹42,750",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q17",
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    question: "Raunaq makes beautiful earthen vases and sells them. The price of each of these vases varies directly as the height, if they are of the same (material) thickness, and the price also varies directly as the square of the thickness if their heights are the same. A customer wants to buy two vases from Raunaq whose prices are in the ratio 28:81. If the ratio of the heights of these two vases is 16:7, respectively, find the ratio of their thicknesses.",
    options: ["4:7", "4:9", "7:9", "7:18"],
    answer: 3,
    explanation:
      "**Quick Joint Variation Formula:**\n$P \\propto h \\cdot t^2 \\implies \\frac{P_1}{P_2} = \\left(\\frac{h_1}{h_2}\\right)\\left(\\frac{t_1}{t_2}\\right)^2$\n$$\\frac{28}{81} = \\frac{16}{7} \\left(\\frac{t_1}{t_2}\\right)^2 \\implies \\left(\\frac{t_1}{t_2}\\right)^2 = \\frac{28 \\times 7}{81 \\times 16} = \\frac{49}{324}$$\n$$\\frac{t_1}{t_2} = \\frac{7}{18} \\implies 7:18$$\n**Final Answer:** 7:18",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q18",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "What is the value of $25\\sec^2 \\theta - 25\\tan^2 \\theta + 16\\operatorname{cosec}^2 \\theta - 16\\cot^2 \\theta$ for an acute angle $\\theta$?",
    options: ["41", "49", "81", "20"],
    answer: 0,
    explanation:
      "**Quick Identity:**\nUsing $\\sec^2\\theta - \\tan^2\\theta = 1$ and $\\operatorname{cosec}^2\\theta - \\cot^2\\theta $= 1 :\n$$25(1) + 16(1) = 41$$\n**Final Answer:** 41",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q19",
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    question: "How many solutions does the equation $\\sin \\theta = \\frac{1}{2}$ have for $0^\\circ \\le \\theta \\le 90^\\circ$?",
    options: ["1", "2", "3", "4"],
    answer: 0,
    explanation:
      "**Quick Concept:**\nOn the interval $[0^\\circ, 90^\\circ]$, $\\sin\\theta$ is strictly increasing from $0$ to $1$.\nThus $\\sin\\theta = \\frac{1}{2}$ has **exactly $1$** solution ($\\theta = 30^\\circ$).\n**Final Answer:** 1",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q20",
    headingId: "trigonometry",
    topic: "Complementary Angles",
    question: "Evaluate: $\\frac{\\sin \\theta}{\\cos(90^\\circ - \\theta)} + \\frac{\\cos \\theta}{\\sin(90^\\circ - \\theta)}$",
    options: ["$-2$", "1", "2", "$-1$"],
    answer: 2,
    explanation:
      "**Quick Complementary Identity:**\n$\\cos(90^\\circ - \\theta) = \\sin\\theta$ and $\\sin(90^\\circ - \\theta) = \\cos\\theta$.\n$$\\frac{\\sin\\theta}{\\sin\\theta} + \\frac{\\cos\\theta}{\\cos\\theta} = 1 + 1 = 2$$\n**Final Answer:** 2",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q21",
    headingId: "algebra",
    topic: "Algebraic Identities",
    question: "If $p + q + r = 12$ and $pq + qr + rp = 47$, what is the value of $p^2 + q^2 + r^2$?",
    options: ["44", "46", "48", "50"],
    answer: 3,
    explanation:
      "**Quick Identity:**\n$$p^2 + q^2 + r^2 = (p+q+r)^2 - 2(pq+qr+rp)$$\n$$= 12^2 - 2(47) = 144 - 94 = 50$$\n**Final Answer:** 50",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q22",
    headingId: "geometry",
    topic: "Tangents",
    question: "If the length of a tangent from an external point to a circle is 24 cm and the radius of the circle is 7 cm, then the distance from the center to the external point is:",
    options: ["19 cm", "21 cm", "23 cm", "25 cm"],
    answer: 3,
    explanation:
      "**Quick Triplet:**\nSince radius $\\perp$ tangent, using the $(7, 24, 25)$ right triangle:\n$$d = \\sqrt{24^2 + 7^2} = \\sqrt{576 + 49} = 25\\text{ cm}$$\n**Final Answer:** 25 cm",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q23",
    headingId: "geometry",
    topic: "Congruence & Similarity",
    question: "In an equilateral triangle ABC with a side length of 8 units, point D is the midpoint of side BC. A line passing through D is parallel to side AC and intersects side AB at point E. Find the length of segment DE.",
    options: ["2 units", "3 units", "4 units", "6 units"],
    answer: 2,
    explanation:
      "**Quick Midpoint Theorem:**\nSince $D$ is the midpoint of $BC$ and $DE \\parallel AC$, $E$ is the midpoint of $AB$ and:\n$$DE = \\frac{1}{2}AC = \\frac{8}{2} = 4\\text{ units}$$\n**Final Answer:** 4 units",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q24",
    headingId: "geometry",
    topic: "Tangents",
    question: "A line is tangent to two distinct coplanar circles C₁ and C₂. This line is called a:",
    options: [
      "Common secant",
      "Common chord",
      "Common tangent",
      "Radical axis",
    ],
    answer: 2,
    explanation:
      "**Quick Definition:**\nA line that is tangent to two distinct coplanar circles $C_1$ and $C_2$ is called a **Common tangent**.\n**Final Answer:** Common tangent",
  },
  {
    ...META_24OS1,
    questionId: "24OS1.Q25",
    headingId: "arithmetic",
    topic: "Time & Work",
    question: "A, B, C and D can complete a work individually in 20 days, 25 days, 40 days and 50 days, respectively. All four work together for 2 days. Then A, B and C continue for 3 more days. Next A and B work for 4 days. Finally C returns at 150% of his original efficiency and D returns at twice his original efficiency; C and D together finish the remaining work. If ₹31,000 is divided according to actual work done, what is C's share?",
    options: ["₹3,950", "₹4,100", "₹4,250", "₹4,400"],
    answer: 2,
    explanation:
      "**Quick LCM Trick:**\nTake Total Work $= \\operatorname{LCM}(20,25,40,50) = 200$ units.\nEfficiencies: $A=10,\\; B=8,\\; C=5,\\; D=4$.\n- First $2$ days ($A+B+C+D$): $2(27) = 54$ units ($C$ does $10$).\n- Next $3$ days ($A+B+C$): $3(23) = 69$ units ($C$ does $15$).\n- Next $4$ days ($A+B$): $4(18) = 72$ units.\n- Remaining $= 200 - (54+69+72) = 5$ units.\n- Final phase rates: $C' = 1.5(5) = 7.5$, $D' = 2(4) = 8 \\implies C$ does $\\frac{7.5}{15.5}$ of $5 = \\frac{75}{31}$ units.\nTotal work by $C = 10 + 15 + \\frac{75}{31} = \\frac{850}{31}$ units.\n$$C\\text{'s share} = \\frac{850/31}{200} \\times 31000 = 850 \\times 5 = ₹4,250$$\n**Final Answer:** ₹4,250",
  },

  // ======================== 24 Oct 2026 Shift 2 (24OS2) ========================
  {
    ...META_24OS2,
    questionId: "24OS2.Q1",
    headingId: "mensuration",
    topic: "Sphere",
    question: "A hollow metallic sphere has an outer radius of 4 cm and a thickness of 3 cm. Calculate the total volume of metal used to make the sphere.",
    options: ["254 cm³", "354 cm³", "264 cm³", "246 cm³"],
    answer: 2,
    explanation:
      "**Quick Formula:**\nOuter radius $R = 4\\text{ cm}$, inner radius $r = 4 - 3 = 1\\text{ cm}$.\n$$V = \\frac{4}{3} \\times \\frac{22}{7} \\times (4^3 - 1^3) = \\frac{88}{21} \\times 63 = 88 \\times 3 = 264\\text{ cm}^3$$\n**Final Answer:** 264 cm³",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q2",
    headingId: "mensuration",
    topic: "Cuboid",
    question: "If $l = 9$ cm, $b = 4$ cm, and $h = 2$ cm, the volume is:",
    options: ["72 cm³", "80 cm³", "68 cm³", "90 cm³"],
    answer: 0,
    explanation:
      "**Quick Formula:**\n$$V = l \\times b \\times h = 9 \\times 4 \\times 2 = 72\\text{ cm}^3$$\n**Final Answer:** 72 cm³",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q3",
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    question: "If a : $b $= 2 : 3 and b :$c $= 4 : 5, find$a^2 : b^2 : bc$.",
    options: ["16:36:40", "16:36:45", "15:36:45", "16:30:45"],
    answer: 1,
    explanation:
      "**Quick Merging Trick:**\nAlign $b : a:b:c = 8:12:15$.\n$$a^2 : b^2 : bc = 8^2 : 12^2 : (12 \\times 15) = 64 : 144 : 180 = 16 : 36 : 45$$\n**Final Answer:** 16:36:45",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q4",
    headingId: "geometry",
    topic: "Triangle",
    question: "In triangle ABC, angle $A = 60^\\circ$, $AB = 6$ cm, $AC = 8$ cm. What is the area of the triangle?",
    options: ["$12\\sqrt{3}$ cm²", "$8\\sqrt{3}$ cm²", "$10\\sqrt{3}$ cm²", "$9\\sqrt{3}$ cm²"],
    answer: 0,
    explanation:
      "**Quick Formula:**\n$$\\text{Area} = \\frac{1}{2} \\cdot AB \\cdot AC \\cdot \\sin A = \\frac{1}{2} \\times 6 \\times 8 \\times \\frac{\\sqrt{3}}{2} = 12\\sqrt{3}\\text{ cm}^2$$\n**Final Answer:** 12√3 cm²",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q5",
    headingId: "mensuration",
    topic: "Cone",
    question: "A conical vessel has a height of 3.5 cm and can hold 3.3 liters of milk. What is the radius of its base?",
    options: ["36 cm", "45 cm", "30 cm", "35 cm"],
    answer: 2,
    explanation:
      "**Quick Formula:**\nVolume $= 3.3\\text{ L} = 3300\\text{ cm}^3$.\n$$\\frac{1}{3} \\times \\frac{22}{7} \\times r^2 \\times 3.5 = 3300 \\implies \\frac{11}{3}r^2 = 3300 \\implies r^2 = 900 \\implies r = 30\\text{ cm}$$\n**Final Answer:** 30 cm",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q6",
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    question: "A person travels to a city at 12 km/hr and returns at 9 km/hr. If the total time taken is 7 hours, find the distance between the two places.",
    options: ["24 km", "36 km", "48 km", "54 km"],
    answer: 1,
    explanation:
      "**Quick Formula:**\n$$d = \\frac{v_1 v_2}{v_1 + v_2} \\times T = \\frac{12 \\times 9}{12 + 9} \\times 7 = \\frac{108}{21} \\times 7 = 36\\text{ km}$$\n**Final Answer:** 36 km",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q7",
    headingId: "algebra",
    topic: "Surds",
    question: "If $\\sqrt{8^n} = 4096$, then the value of n is:",
    options: ["4", "3", "6", "8"],
    answer: 3,
    explanation:
      "**Quick Power Matching:**\nSince $4096 = 8^4$, we have:\n$$8^{n/2} = 8^4 \\implies \\frac{n}{2} = 4 \\implies n = 8$$\n**Final Answer:** 8",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q8",
    headingId: "number-system",
    topic: "Simplification",
    question: "Find the value of $\\frac{(0.75)^3 - (0.25)^3}{0.5625 + 0.1875 + 0.0625}$.",
    options: ["0.2", "0.8", "0.6", "0.5"],
    answer: 3,
    explanation:
      "**Quick Identity:**\nUsing $\\frac{a^3 - b^3}{a^2 + ab + b^2} = a - b$ with $a = 0.75$ and $b $= 0.25 :\n$$0.75 - 0.25 = 0.5$$\n**Final Answer:** 0.5",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q9",
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    question: "Find the remainder when 10¹ + $10^2 + 10^3$ + ... + 10¹⁰⁰ is divided by 6.",
    options: ["3", "2", "8", "4"],
    answer: 3,
    explanation:
      "**Quick Remainder Trick:**\nFor every $k \\ge 1$, $10^k \\equiv 4^k \\equiv 4 \\pmod{6}$.\nThere are $100$ terms, so:\n$$100 \\times 4 = 400 = 6 \\times 66 + 4 \\equiv 4 \\pmod{6}$$\n**Final Answer:** 4",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q10",
    headingId: "geometry",
    topic: "Triangle",
    question: "In △PQR, the medians intersect at centroid G. If the total length of median PD is 15 cm, what is the length of segment PG?",
    options: ["7 cm", "13 cm", "8 cm", "10 cm"],
    answer: 3,
    explanation:
      "**Quick Centroid Property:**\nThe centroid divides each median in the ratio $2:1$ from the vertex.\n$$PG = \\frac{2}{3} PD = \\frac{2}{3} \\times 15 = 10\\text{ cm}$$\n**Final Answer:** 10 cm",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q11",
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    question: "If the ratio of the units digit to the tens digit of a two-digit number is 3:1. The sum of the digits is 8. What is the original number?",
    options: ["18", "32", "45", "26"],
    answer: 3,
    explanation:
      "**Quick Step:**\nTens digit $= k$, units digit $= 3k$.\n$k + 3k = 8 \\implies k = 2$, so digits are $2$ and $6 \\implies 26$.\n**Final Answer:** 26",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q12",
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    question: "Ravi starts from his home towards school at 8:20 a.m. on a bicycle. If he travels at 10 km/h, he reaches the school 8 minutes late, whereas if he travels at 16 km/h, he arrives 10 minutes early. Determine the starting time of the school.",
    options: ["8 : 50 am", "9 : 00 am", "9 : 20 am", "10 : 05 am"],
    answer: 1,
    explanation:
      "**Quick Distance Formula:**\nTime difference $= 8 + 10 = 18\\text{ min} = \\frac{3}{10}\\text{ hr}$.\n$$d = \\frac{10 \\times 16}{16 - 10} \\times \\frac{3}{10} = \\frac{160}{6} \\times \\frac{3}{10} = 8\\text{ km}$$\nAt $16\\text{ km/h}$, time taken $= \\frac{8}{16}\\text{ hr} = 30\\text{ min}$, arriving at $8:50\\text{ am}$ ($10\\text{ min}$ early).\nSo school starts at $8:50 + 10\\text{ min} = 9:00\\text{ am}$.\n**Final Answer:** 9 : 00 am",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q13",
    headingId: "arithmetic",
    topic: "Time & Work",
    question: "A and B can complete the work in 9 days and 36 days, respectively. A starts the work and they work alternately, one person working each day. In how many days will the entire work be completed?",
    options: ["$12\\frac{1}{2}$ days", "$9\\frac{1}{4}$ days", "$14\\frac{1}{4}$ days", "$18\\frac{1}{2}$ days"],
    answer: 2,
    explanation:
      "**Quick Alternate-Day Trick:**\nTake Total Work $= 36$ units $\\implies A = 4$ units/day, $B = 1$ unit/day.\n$2$-day cycle $= 4 + 1 = 5$ units.\nIn $7$ cycles ($14$ days), work done $= 35$ units.\nRemaining $1$ unit is done by $A$ on Day $15$ in $\\frac{1}{4}$ day $\\implies 14\\frac{1}{4}\\text{ days}$.\n**Final Answer:** 14 1/4 days",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q14",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "If $\\tan \\theta_1 \\cdot \\tan \\theta_2 = 2$, then find the value of $\\frac{\\cos(\\theta_1 - \\theta_2)}{\\cos(\\theta_1 + \\theta_2)}$.",
    options: ["$-3$", "3", "$-4$", "4"],
    answer: 0,
    explanation:
      "**Quick Formula:**\nDivide numerator and denominator by $\\cos\\theta_1\\cos\\theta_2$:\n$$\\frac{\\cos\\theta_1\\cos\\theta_2 + \\sin\\theta_1\\sin\\theta_2}{\\cos\\theta_1\\cos\\theta_2 - \\sin\\theta_1\\sin\\theta_2} = \\frac{1 + \\tan\\theta_1\\tan\\theta_2}{1 - \\tan\\theta_1\\tan\\theta_2} = \\frac{1 + 2}{1 - 2} = -3$$\n**Final Answer:** -3",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q15",
    headingId: "algebra",
    topic: "Surds",
    question: "If $\\sqrt{5} = 2.236$, then find the value of $\\frac{5\\sqrt{5} + 20}{\\sqrt{5}}$.",
    options: ["4.765", "8.245", "13.944", "16.786"],
    answer: 2,
    explanation:
      "**Quick Simplification:**\n$$\\frac{5\\sqrt{5} + 20}{\\sqrt{5}} = 5 + \\frac{20\\sqrt{5}}{5} = 5 + 4\\sqrt{5}$$\n$$= 5 + 4(2.236) = 5 + 8.944 = 13.944$$\n**Final Answer:** 13.944",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q16",
    headingId: "mensuration",
    topic: "Hemisphere",
    question: "The hemispherical dome of a building is to be painted. If the circumference of its base is 44 m, determine the cost of painting the dome at a rate of ₹ 25 per square meter. (Use $\\pi = \\frac{22}{7}$)",
    options: ["₹7700", "₹6500", "₹8800", "₹6870"],
    answer: 0,
    explanation:
      "**Quick Formula:**\n$2\\pi r = 44 \\implies r = 7\\text{ m}$.\nCurved Surface Area $= 2\\pi r^2 = 2 \\times \\frac{22}{7} \\times 49 = 308\\text{ m}^2$.\n$$\\text{Cost} = 308 \\times 25 = ₹7,700$$\n**Final Answer:** ₹7700",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q17",
    headingId: "geometry",
    topic: "Circle & Chords",
    question: "In a circle of radius 15 cm, two equal parallel chords lie on opposite sides of the centre. The distance between the chords is 18 cm. Find the length of each chord.",
    options: ["8 cm", "12 cm", "16 cm", "24 cm"],
    answer: 3,
    explanation:
      "**Quick Triplet:**\nSince equal chords are equidistant from the centre and on opposite sides, distance of each from centre is $\\frac{18}{2} = 9\\text{ cm}$.\nUsing $(9, 12, 15)$ triplet: half-chord $= \\sqrt{15^2 - 9^2} = 12\\text{ cm}$.\n$$\\text{Chord length} = 2 \\times 12 = 24\\text{ cm}$$\n**Final Answer:** 24 cm",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q18",
    headingId: "geometry",
    topic: "Triangle",
    question: "Triangle PQR is inscribed in a circle. A tangent is drawn at P parallel to QR. If triangle PQR is equilateral $(PQ = QR = PR)$, what is the angle ∠QPR between chord PQ and chord PR as seen from P?",
    options: ["20°", "30°", "60°", "90°"],
    answer: 2,
    explanation:
      "**Quick Concept:**\nEvery interior angle of an equilateral triangle is $60^\\circ$.\nTherefore, $\\angle QPR = 60^\\circ$.\n**Final Answer:** 60°",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q19",
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    question: "The angles of a pentagon are in the ratio 1 : 2 : 3 : 4 : 5. What is the second largest angle in radians?",
    options: ["$\\frac{4\\pi}{5}$ radians", "$\\frac{2\\pi}{5}$ radians", "$\\frac{\\pi}{5}$ radians", "$\\frac{\\pi}{7}$ radians"],
    answer: 0,
    explanation:
      "**Quick Step:**\nSum of interior angles of a pentagon $= (5 - 2)\\pi = 3\\pi$ radians.\nSum of ratio parts $= 1 + 2 + 3 + 4 + 5 = 15$.\nSecond largest angle ($4$ parts) $= \\frac{4}{15} \\times 3\\pi = \\frac{4\\pi}{5}\\text{ radians}$.\n**Final Answer:** 4π/5 radians",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q20",
    headingId: "arithmetic",
    topic: "Time & Work",
    question: "Two workers, Moti and Nandu, are building a brick wall that requires exactly 120 bricks. Moti lays 15 bricks per hour, but after every hour he works, he takes a 1-hour break. Nandu works continuously and lays 10 bricks per hour. Both start working together at the same time. However, a site hazard knocks down 5 bricks at the exact end of every hour. How much time will it take to complete laying 120 bricks for the very first time?",
    options: ["7 hrs 52 mins", "8 hrs 32 mins", "8 hrs 48 mins", "9 hrs 28 mins"],
    answer: 2,
    explanation:
      "**Quick Cycle Trick:**\n- Odd hour (Moti + Nandu, then $-5$ at end): $+15 + 10 - 5 = +20$ bricks.\n- Even hour (Nandu only, then $-5$ at end): $+10 - 5 = +5$ bricks.\nNet per $2$-hour cycle $= 25$ bricks.\nAfter $4$ cycles ($8$ hours), wall has $100$ bricks.\nIn the $9\\text{th}$ hour, both lay $15 + 10 = 25$ bricks/hr, so the remaining $20$ bricks are laid in $\\frac{20}{25}\\text{ hr} = 48\\text{ mins}$ (before the end-of-hour hazard).\n$$\\text{Total time} = 8\\text{ hrs } 48\\text{ mins}$$\n**Final Answer:** 8 hrs 48 mins",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q21",
    headingId: "trigonometry",
    topic: "Complementary Angles",
    question: "In a right triangle ABC with $\\angle B = 90^\\circ$, simplify: $\\frac{\\sin A + \\cos C}{\\sin C + \\cos A}$",
    options: ["$\\cot A$", "$\\tan A$", "1", "$\\sin A$"],
    answer: 1,
    explanation:
      "**Quick Complementary Identity:**\nSince $\\angle B = 90^\\circ$, $A + C = 90^\\circ \\implies \\cos C = \\sin A$ and $\\sin C = \\cos A$.\n$$\\frac{\\sin A + \\sin A}{\\cos A + \\cos A} = \\frac{2\\sin A}{2\\cos A} = \\tan A$$\n**Final Answer:** tan A",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q22",
    headingId: "number-system",
    topic: "Simplification",
    question: "Consider the statement: $99.8^2 = 10000 - K + 0.04$. To make this statement mathematically true, what must be the value of K?",
    options: ["0.4", "4", "40", "400"],
    answer: 2,
    explanation:
      "**Quick Identity:**\n$$(100 - 0.2)^2 = 100^2 - 2(100)(0.2) + (0.2)^2 = 10000 - 40 + 0.04$$\nComparing with $10000 - K + 0.04$, we get $K = 40$.\n**Final Answer:** 40",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q23",
    headingId: "arithmetic",
    topic: "Pipes, Cistern, Race",
    question: "A water tank has three pipes attached to it. Pipe 1 and Pipe 2 are inlet pipes that fill the tank in $\\frac{5}{2}$ hours and $\\frac{10}{3}$ hours respectively. Pipe 3 is an outlet pipe that empties the full tank in 5 hours. If all three pipes are opened together, how long will it take to fill the empty tank?",
    options: ["$1\\frac{1}{2}$ hours", "$2\\frac{1}{2}$ hours", "2 hours", "3 hours"],
    answer: 2,
    explanation:
      "**Quick Rate Addition:**\nNet part filled per hour:\n$$\\frac{2}{5} + \\frac{3}{10} - \\frac{1}{5} = \\frac{4 + 3 - 2}{10} = \\frac{5}{10} = \\frac{1}{2}$$\nTime to fill $= 2\\text{ hours}$.\n**Final Answer:** 2 hours",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q24",
    headingId: "trigonometry",
    topic: "Heights & Distances",
    question: "For a vertical tower of height $h$ standing on horizontal ground, the angle of elevation from a point on the ground at a horizontal distance $d$ from its base is $\\theta$. If the height of the tower is increased by 20% and then further increased by 25%, while the distance of the observer is first decreased by 20% and then increased by 25%, then the new angle of elevation $\\theta'$ satisfies:",
    options: [
      "$\\tan \\theta' = \\frac{15}{8} \\tan \\theta$",
      "$\\tan \\theta' = \\frac{3}{2} \\tan \\theta$",
      "$\\tan \\theta' = \\frac{5}{4} \\tan \\theta$",
      "$\\tan \\theta' = \\tan \\theta$",
    ],
    answer: 1,
    explanation:
      "**Quick Successive Multiplier:**\n- New height: $h' = h \\times 1.20 \\times 1.25 = 1.5h$\n- New distance: $d' = d \\times 0.80 \\times 1.25 = 1.0d$\n$$\\tan\\theta' = \\frac{h'}{d'} = \\frac{1.5h}{d} = \\left(\\frac{3}{2}\\right)\\tan\\theta$$\n**Final Answer:** tan θ′ = (3/2) tan θ",
  },
  {
    ...META_24OS2,
    questionId: "24OS2.Q25",
    headingId: "geometry",
    topic: "Tangents",
    question: "The transverse common tangents to two completely separate coplanar circles, having radii r₁ and r₂ respectively, intersect at a point on the line segment joining their centers. This point divides the line segment from the center of the first circle to the center of the second circle in the ratio:",
    options: ["r₁ : r₂", "(r₁ + r₂) : r₁", "1 : 1", "(r₁ + r₂) : (r₁ − r₂)"],
    answer: 0,
    explanation:
      "**Quick Geometry Theorem:**\nBy AA similarity of the two right triangles formed by radii $r_1, r_2$ to the points of contact and the intersection point $P$ on $O_1O_2$:\n$$\\frac{O_1P}{O_2P} = \\frac{r_1}{r_2} \\implies r_1 : r_2$$\n**Final Answer:** r₁ : r₂",
  },

  // ======================== 24 Oct 2026 Shift 3 (24OS3) ========================
  {
    ...META_24OS3,
    questionId: "24OS3.Q1",
    headingId: "number-system",
    topic: "Decimals",
    question: "Simplify the expression: $\\frac{0.2 \\times 0.2 \\times 0.2 + 0.04 \\times 0.04 \\times 0.04}{0.4 \\times 0.4 \\times 0.4 + 0.08 \\times 0.08 \\times 0.08}$.",
    options: ["$\\frac{1}{2}$", "$\\frac{1}{8}$", "$\\frac{1}{6}$", "$\\frac{1}{4}$"],
    answer: 1,
    explanation:
      "**Quick Common-Factor Trick:**\nEach term in the denominator is $2^3 = 8$ times the corresponding numerator term ($0.4 = 2\\times 0.2$, $0.08 = 2\\times 0.04$).\n$$\\text{Value} = \\frac{1}{2^3} = \\frac{1}{8}$$\n**Final Answer:** 1/8",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q2",
    headingId: "algebra",
    topic: "Coordinate Geometry",
    question: "If the graph of the line $y = mx + 4$ passes through the point $(2, 10)$, what is the value of $m$?",
    options: ["4", "7", "3", "2"],
    answer: 2,
    explanation:
      "**Quick Step:**\nSubstitute $(x, y) $= (2, 10) :\n$$10 = 2m + 4 \\implies 2m = 6 \\implies m = 3$$\n**Final Answer:** 3",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q3",
    headingId: "algebra",
    topic: "Graph of Linear Equations",
    question: "If the lines $ax + 2y = 10$ and $3x + ay = 15$ are parallel but not coincident, what is the value of $a$?",
    options: [
      "$a = \\sqrt{6}$, $a = -\\sqrt{6}$",
      "$a = \\sqrt{3}$, $a = -\\sqrt{3}$",
      "$a = \\sqrt{2}$, $a = -\\sqrt{2}$",
      "$a = \\sqrt{5}$, $a = -\\sqrt{5}$",
    ],
    answer: 0,
    explanation:
      "**Quick Parallel Line Condition:**\nFor parallel non-coincident lines: $\\frac{a}{3} = \\frac{2}{a} \\neq \\frac{10}{15} = \\frac{2}{3}$.\n$$a^2 = 6 \\implies a = \\pm\\sqrt{6}$$\nSince $\\frac{\\pm\\sqrt{6}}{3} \\neq \\frac{2}{3}$, neither is coincident.\n**Final Answer:** a = √6, a = –√6",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q4",
    headingId: "trigonometry",
    topic: "Heights & Distances",
    question: "From a point exactly midway between two towers P and Q, the angles of elevation of their tops are 30° and 45° respectively. Find the ratio of the height of P to that of Q.",
    options: ["$\\sqrt{3} : 1$", "$\\sqrt{3} : 2$", "$1 : \\sqrt{3}$", "$2 : \\sqrt{3}$"],
    answer: 2,
    explanation:
      "**Quick Step:**\nLet horizontal distance from midpoint to each tower be $x$.\n$h_P = x\\tan 30^\\circ = \\frac{x}{\\sqrt{3}}$, $h_Q = x\\tan 45^\\circ = x$.\n$$h_P : h_Q = \\frac{1}{\\sqrt{3}} : 1 = 1 : \\sqrt{3}$$\n**Final Answer:** 1 : √3",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q5",
    headingId: "mensuration",
    topic: "Cuboid",
    question: "If the volume of a cube is reduced to 21.6%, find the percentage decrease in the side.",
    options: ["25%", "40%", "32%", "51%"],
    answer: 1,
    explanation:
      "**Quick Cube-Root Trick:**\nNew volume $= 0.216 V \\implies$ New side $= \\sqrt[3]{0.216}\\,a = 0.6a$.\nDecrease $= (1 - 0.6) \\times 100\\% = 40\\%$.\n**Final Answer:** 40%",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q6",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "Simplify: $\\frac{\\tan A + \\cot A}{\\sec A \\cdot \\csc A}$.",
    options: ["0", "1", "3", "2"],
    answer: 1,
    explanation:
      "**Quick Sine/Cosine Conversion:**\n$$\\frac{\\frac{\\sin A}{\\cos A} + \\frac{\\cos A}{\\sin A}}{\\frac{1}{\\cos A\\sin A}} = \\frac{\\sin^2 A + \\cos^2 A}{1} = 1$$\n**Final Answer:** 1",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q7",
    headingId: "geometry",
    topic: "Quadrilaterals",
    question: "A parallelogram has adjacent sides of length 15 cm and 9 cm. If the distance between the longer sides is 6 cm, what is the distance between the shorter sides?",
    options: ["10 cm", "8 cm", "12 cm", "9 cm"],
    answer: 0,
    explanation:
      "**Quick Area Equality:**\n$$\\text{Base}_1 \\times h_1 = \\text{Base}_2 \\times h_2$$\n$$15 \\times 6 = 9 \\times h_2 \\implies h_2 = \\frac{90}{9} = 10\\text{ cm}$$\n**Final Answer:** 10 cm",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q8",
    headingId: "trigonometry",
    topic: "Trigonometric Ratios",
    question: "If $k \\cdot \\tan 45^\\circ \\cdot \\sin 60^\\circ \\cdot \\cos 30^\\circ = \\frac{\\sec^2 45^\\circ \\cdot \\cot 30^\\circ}{\\csc 60^\\circ \\cdot \\tan 60^\\circ}$, then find the value of k.",
    options: ["$\\frac{4}{\\sqrt{7}}$", "$\\frac{1}{2}$", "$\\frac{4}{\\sqrt{3}}$", "$\\frac{5}{6}$"],
    answer: 2,
    explanation:
      "**Quick Standard Values:**\nLHS $= k \\cdot 1 \\cdot \\frac{\\sqrt{3}}{2} \\cdot \\frac{\\sqrt{3}}{2} = \\frac{3k}{4}$.\nRHS $= \\frac{2 \\cdot \\sqrt{3}}{(2/\\sqrt{3}) \\cdot \\sqrt{3}} = \\frac{2\\sqrt{3}}{2} = \\sqrt{3}$.\n$$\\frac{3k}{4} = \\sqrt{3} \\implies k = \\frac{4\\sqrt{3}}{3} = \\frac{4}{\\sqrt{3}}$$\n**Final Answer:** 4/√3",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q9",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "Find the value of $\\left(\\frac{\\cos \\theta}{1 + \\sin \\theta} + \\frac{1 + \\sin \\theta}{\\cos \\theta}\\right)\\left(\\frac{1}{\\tan \\theta + \\cot \\theta}\\right)$.",
    options: ["2 $\\sin \\theta$", "2 $\\tan \\theta$", "2 $\\cos \\theta$", "$\\cos \\theta$"],
    answer: 0,
    explanation:
      "**Quick Identity Trick:**\nFirst bracket $= \\frac{\\cos^2\\theta + (1+\\sin\\theta)^2}{\\cos\\theta(1+\\sin\\theta)} = \\frac{2(1+\\sin\\theta)}{\\cos\\theta(1+\\sin\\theta)} = \\frac{2}{\\cos\\theta}$.\nSecond bracket $= \\frac{1}{\\frac{1}{\\sin\\theta\\cos\\theta}} = \\sin\\theta\\cos\\theta$.\nProduct $= \\frac{2}{\\cos\\theta} \\cdot \\sin\\theta\\cos\\theta = 2\\sin\\theta$.\n**Final Answer:** 2 sin θ",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q10",
    headingId: "mensuration",
    topic: "Right Prism",
    question: "A right prism stands on a square base of side a. If the height of the prism is doubled and the side of the square base is halved, what is the ratio of the new volume to the original volume?",
    options: ["1:2", "1:3", "1:4", "1:1"],
    answer: 0,
    explanation:
      "**Quick Ratio Formula:**\n$V = a^2 h$.\n$$V_{\\text{new}} = \\left(\\frac{a}{2}\\right)^2 (2h) = \\frac{1}{2} a^2 h \\implies V_{\\text{new}} : V = 1:2$$\n**Final Answer:** 1:2",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q11",
    headingId: "arithmetic",
    topic: "Mixture & Alligation",
    question: "A mixture of acid and water contains 20 percent acid. When 10 liters of water is added to the mixture, then the percentage of acid becomes 15 percent. What is the original quantity of mixture?",
    options: ["25 liters", "30 liters", "35 liters", "40 liters"],
    answer: 1,
    explanation:
      "**Quick Constant-Acid Trick:**\nAcid quantity remains unchanged:\n$$20\\% \\text{ of } M = 15\\% \\text{ of } (M + 10) \\implies 4M = 3M + 30 \\implies M = 30\\text{ liters}$$\n**Final Answer:** 30 liters",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q12",
    headingId: "arithmetic",
    topic: "Discount",
    question: "A shopkeeper marks an article’s price 30% above its cost price. He then offers a 10% discount on the marked price when selling it. What is his overall profit percentage?",
    options: ["19%", "20%", "17%", "22%"],
    answer: 2,
    explanation:
      "**Quick Successive Percentage Trick:**\n$$+30 - 10 - \\frac{30 \\times 10}{100} = 20 - 3 = 17\\%$$\n**Final Answer:** 17%",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q13",
    headingId: "mensuration",
    topic: "Cylinder",
    question: "A right circular cylinder has a height of 8 m. If four times the combined area of its two circular bases is equal to three times its curved surface area, find the radius of the base (in m).",
    options: ["5 m", "6 m", "7 m", "8 m"],
    answer: 1,
    explanation:
      "**Quick Equation:**\n$$4(2\\pi r^2) = 3(2\\pi rh) \\implies 4r = 3h = 3(8) = 24 \\implies r = 6\\text{ m}$$\n**Final Answer:** 6 m",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q14",
    headingId: "number-system",
    topic: "Squares & Cubes",
    question: "The difference between the squares of two consecutive odd numbers is 128. What is the square root of their sum?",
    options: ["6", "8", "10", "12"],
    answer: 1,
    explanation:
      "**Quick Identity:**\nLet consecutive odd numbers be $a$ and $b$ with $b - a = 2$.\n$$b^2 - a^2 = (b - a)(b + a) = 2(b + a) = 128 \\implies b + a = 64$$\n$$\\sqrt{b + a} = \\sqrt{64} = 8$$\n**Final Answer:** 8",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q15",
    headingId: "arithmetic",
    topic: "Percentage",
    question: "A car worth ₹5,00,000 depreciates at 8% in the first year, 12% in the second year, and 10% in the third year. Find its value after 3 years.",
    options: ["₹4,45,391", "₹1,34,381", "₹3,64,320", "₹2,37,634"],
    answer: 2,
    explanation:
      "**Quick Multiplier Chain:**\n$$500000 \\times 0.92 \\times 0.88 \\times 0.90 = 500000 \\times 0.72864 = ₹3,64,320$$\n**Final Answer:** ₹3,64,320",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q16",
    headingId: "arithmetic",
    topic: "Simple Interest",
    question: "A cooperative bank lends ₹5,00,000 to a trader at simple interest. After 8 years, he repays a total amount of ₹7,00,000 to settle the loan. Another trader borrows ₹7,50,000 at the same rate but for 12 years. Calculate the difference in interest paid by the second trader compared to the first.",
    options: ["₹2,80,000", "₹2,25,000", "₹2,50,000", "₹1,50,000"],
    answer: 2,
    explanation:
      "**Quick SI Trick:**\nFirst trader's interest $SI_1 = 700000 - 500000 = ₹2,00,000$ ($40\\%$ in $8$ yrs $\\implies R = 5\\%$).\nSecond trader's interest $SI_2 = 750000 \\times (12 \\times 5\\%) = 750000 \\times 60\\% = ₹4,50,000$.\n$$\\text{Difference} = 450000 - 200000 = ₹2,50,000$$\n**Final Answer:** ₹2,50,000",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q17",
    headingId: "arithmetic",
    topic: "Ratio & Proportion",
    question: "Three competing startups - A, B and C - generate annual revenues in the ratio of 7:9:12. Their annual operating expenditures are in the ratio 8:9:15, respectively. If A saves 1/4th of its annual revenue as profit, what is the ratio of the annual profits of A, B and C, respectively?",
    options: ["65:99:70", "56:90:67", "60:68:65", "56:99:69"],
    answer: 3,
    explanation:
      "**Quick Multiplier Trick:**\nLet revenues be $7x, 9x, 12x$ and expenses be $8y, 9y, 15y$.\nFor $A$: Profit $= \\frac{1}{4}(7x) \\implies \\text{Expense } 8y = \\frac{3}{4}(7x) \\implies \\frac{x}{y} = \\frac{32}{21}$.\nTake $x $= 32, y = 21 :\n-$P_A = 7(32) - 8(21) = 224 - 168 = 56$\\n- $P_B = 9(32) - 9(21) = 9(11) = 99$\\n- $P_C = 12(32) - 15(21) = 384 - 315 = 69$\\nRatio $= 56 : 99 : 69$.\n**Final Answer:** 56:99:69",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q18",
    headingId: "arithmetic",
    topic: "Time & Work",
    question: "A team of 12 workers can complete a project in 15 days by working 8 hrs a day. After working for 5 days, 4 workers fall sick and leave the project. The management requests the remaining workers to complete the project in the originally scheduled 15 days due to urgency. How many hours a day must the remaining workers work to complete the work within the specified time?",
    options: ["12 hrs", "11 hrs", "10 hrs", "9 hrs"],
    answer: 0,
    explanation:
      "**Quick Man-Day-Hour Formula ($M_1 D_1 H_1 = M_2 D_2 H_2$):**\nRemaining work for $12$ workers is $10$ days at $8\\text{ hrs/day}$.\nRemaining workers $= 12 - 4 = 8$, remaining days $= 10$.\n$$12 \\times 10 \\times 8 = 8 \\times 10 \\times H_2 \\implies H_2 = 12\\text{ hrs}$$\n**Final Answer:** 12 hrs",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q19",
    headingId: "trigonometry",
    topic: "Complementary Angles",
    question: "Simplify: $\\sin \\theta \\cdot \\sec(90^\\circ - \\theta) - \\cos \\theta \\cdot \\operatorname{cosec}(90^\\circ - \\theta) + \\tan \\theta \\cdot \\cot(90^\\circ - \\theta)$",
    options: ["$\\sin^2 \\theta$", "1", "$\\tan^2 \\theta$", "$\\sec^2 \\theta$"],
    answer: 2,
    explanation:
      "**Quick Complementary Substitutions:**\n$\\sec(90^\\circ-\\theta)=\\operatorname{cosec}\\theta$, $\\operatorname{cosec}(90^\\circ-\\theta)=\\sec\\theta$, $\\cot(90^\\circ-\\theta)=\\tan\\theta$.\n$$(\\sin\\theta\\operatorname{cosec}\\theta) - (\\cos\\theta\\sec\\theta) + \\tan\\theta\\cdot\\tan\\theta = 1 - 1 + \\tan^2\\theta = \\tan^2\\theta$$\n**Final Answer:** tan² θ",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q20",
    headingId: "data-interpretation",
    topic: "Histogram",
    diagram: SVG_24OS3_Q20,
    question: "A survey was conducted among 200 students to find out the distance they travel from their homes to school every day.\nRead the graph and answer the following question.\nHow many students travel 10 km or more to reach school?",
    options: ["45", "70", "50", "90"],
    answer: 3,
    explanation:
      "**Quick Histogram Read:**\nPercentages for $10\\text{ km}$ or more ($10\\text{-}15$, $15\\text{-}20$, $20\\text{-}25$):\n$$25\\% + 12.5\\% + 7.5\\% = 45\\%$$\n$$\\text{Students} = 45\\% \\text{ of } 200 = 90$$\n**Final Answer:** 90",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q21",
    headingId: "trigonometry",
    topic: "Heights & Distances",
    question: "Points A and B lie on the same straight horizontal line, on the same side of a vertical hill. The angle of elevation of the top of the hill from A is 30°, and from B is 45°. The distance between A and B is 20 m, with B closer to the hill. Find the height of the hill.",
    options: [
      "20($\\sqrt{3} - 1$) m",
      "20($\\sqrt{3} + 1$) m",
      "$20\\sqrt{3}$ m",
      "10$\\left(1 + \\sqrt{3}\\right)$ m",
    ],
    answer: 3,
    explanation:
      "**Quick Standard Formula:**\n$$d = h(\\cot 30^\\circ - \\cot 45^\\circ) \\implies 20 = h(\\sqrt{3} - 1)$$\n$$h = \\frac{20}{\\sqrt{3} - 1} = \\frac{20(\\sqrt{3} + 1)}{2} = 10(1 + \\sqrt{3})\\text{ m}$$\n**Final Answer:** 10(1 + √3) m",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q22",
    headingId: "algebra",
    topic: "Surds",
    question: "Simplify the following radical expression completely: $\\sqrt[3]{54} + \\sqrt[3]{128} - \\sqrt[3]{16}$",
    options: ["$9\\sqrt[3]{2}$", "$5\\sqrt[3]{2}$", "$4\\sqrt[3]{2}$", "$7\\sqrt[3]{2}$"],
    answer: 1,
    explanation:
      "**Quick Factoring Cubes:**\n$$\\sqrt[3]{27 \\times 2} + \\sqrt[3]{64 \\times 2} - \\sqrt[3]{8 \\times 2} = 3\\sqrt[3]{2} + 4\\sqrt[3]{2} - 2\\sqrt[3]{2} = 5\\sqrt[3]{2}$$\n**Final Answer:** 5∛2",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q23",
    headingId: "algebra",
    topic: "Surds",
    question: "If $X = \\frac{\\sqrt{7} + \\sqrt{5}}{\\sqrt{7} - \\sqrt{5}}$, then find the value of $X + \\frac{1}{X}$.",
    options: ["4", "5", "12", "7"],
    answer: 2,
    explanation:
      "**Quick Formula:**\nFor $X = \\frac{\\sqrt{a}+\\sqrt{b}}{\\sqrt{a}-\\sqrt{b}}$, $X + \\frac{1}{X} = \\frac{2(a+b)}{a-b}$.\n$$X + \\frac{1}{X} = \\frac{2(7+5)}{7-5} = \\frac{24}{2} = 12$$\n**Final Answer:** 12",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q24",
    headingId: "data-interpretation",
    topic: "Bar Graph",
    diagram: SVG_24OS3_Q24,
    question: "The double bar graph shows the Video Lecture Completion Rate (%) and the Average Assignment Quiz Score (%) across four different professional certification paths.\nA platform calculates an Engagement Efficiency Score (EES) for each path using the formula:\nEES = (Video Lecture Completion Rate × Average Assignment Quiz Score) / 100\nWhat is the absolute difference in the EES between the certification path with the highest score and the certification path with the lowest score?",
    options: ["2.30", "3.00", "6.40", "8.70"],
    answer: 3,
    explanation:
      "**Quick Calculation:**\n- Data Science: $\\frac{75 \\times 82}{100} = 61.50$ (Highest)\n- Cybersecurity: $\\frac{60 \\times 88}{100} = 52.80$ (Lowest)\n- Cloud Computing: $\\frac{80 \\times 74}{100} = 59.20$\n- AI Engineering: $\\frac{65 \\times 90}{100} = 58.50$\n$$\\text{Difference} = 61.50 - 52.80 = 8.70$$\n**Final Answer:** 8.70",
  },
  {
    ...META_24OS3,
    questionId: "24OS3.Q25",
    headingId: "algebra",
    topic: "Algebraic Identities",
    question: "Which of the following is identically equal to $(m + n)^3 + (m - n)^3$?",
    options: [
      "$2m(m^2 + 3n^2)$",
      "$2m(3m^2 + n^2)$",
      "$2n(3m^2 + n^2)$",
      "$2(m^3 + n^3)$",
    ],
    answer: 0,
    explanation:
      "**Quick Identity:**\n$$(m+n)^3 + (m-n)^3 = 2m^3 + 6mn^2 = 2m(m^2 + 3n^2)$$\n**Final Answer:** 2m(m² + 3n²)",
  },

  // ======================== 27 Oct 2026 Shift 1 (27OS1) ========================
  {
    ...META_27OS1,
    questionId: "27OS1.Q1",
    headingId: "mensuration",
    topic: "Hemisphere",
    question: "The curved surface area of a hemisphere is 2772 cm². Find its volume.",
    options: ["19404 cm³", "29404 cm³", "20404 cm³", "12304 cm³"],
    answer: 0,
    explanation:
      "**Quick Relation:**\n$2\\pi r^2 = 2772 \\implies 2 \\times \\frac{22}{7} r^2 = 2772 \\implies r^2 = 441 \\implies r = 21\\text{ cm}$.\n$$V = \\frac{2}{3}\\pi r^3 = \\frac{1}{3}(2\\pi r^2) r = \\frac{2772 \\times 21}{3} = 2772 \\times 7 = 19404\\text{ cm}^3$$\n**Final Answer:** 19404 cm³",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q2",
    headingId: "mensuration",
    topic: "Cuboid",
    question: "The space diagonal of a cube of side 3 cm is:",
    options: ["5.19 cm", "4.32 cm", "3.46 cm", "6.90 cm"],
    answer: 0,
    explanation:
      "**Quick Formula:**\n$$\\text{Space diagonal} = a\\sqrt{3} = 3 \\times 1.732 = 5.196 \\approx 5.19\\text{ cm}$$\n**Final Answer:** 5.19 cm",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q3",
    headingId: "geometry",
    topic: "Triangle",
    question: "The area of an equilateral triangle is $16\\sqrt{3}$ cm². What is its side length?",
    options: ["8 cm", "18 cm", "12 cm", "9 cm"],
    answer: 0,
    explanation:
      "**Quick Formula:**\n$$\\frac{\\sqrt{3}}{4} a^2 = 16\\sqrt{3} \\implies a^2 = 64 \\implies a = 8\\text{ cm}$$\n**Final Answer:** 8 cm",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q4",
    headingId: "algebra",
    topic: "Algebraic Identities",
    question: "What is the value of $x$ if $(2x - y)^2 = 25$ and $y = 5$?",
    options: ["5", "10", "25", "15"],
    answer: 0,
    explanation:
      "**Quick Step:**\nTaking square root: $2x - 5 = \\pm 5 \\implies 2x = 10$ or $0 \\implies x = 5$ or $0$.\nAmong the options, $x = 5$.\n**Final Answer:** 5",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q5",
    headingId: "mensuration",
    topic: "Cylinder",
    question: "Calculate the volume of a cylinder whose base area is 1386 cm² and height is 50 cm.",
    options: ["56800 cm³", "56589 cm³", "35648cm³", "69300 cm³"],
    answer: 3,
    explanation:
      "**Quick Formula:**\n$$V = \\text{Base Area} \\times \\text{Height} = 1386 \\times 50 = 69300\\text{ cm}^3$$\n**Final Answer:** 69300 cm³",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q6",
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    question: "A boy goes to school at 3 km/hr and return at a speed of 2 km/hr. If he takes 5 hours in all find the distance from his village to school.",
    options: ["4 km", "6 km", "8 km", "10 km"],
    answer: 1,
    explanation:
      "**Quick Formula:**\n$$d = \\frac{v_1 v_2}{v_1 + v_2} \\times T = \\frac{3 \\times 2}{3 + 2} \\times 5 = 6\\text{ km}$$\n**Final Answer:** 6 km",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q7",
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    question: "A person travels a fixed distance at a certain usual speed. If he reduces his speed by 6 km/h, he reaches his destination 20 minutes late. If he reduces his speed by 2 km/h, he reaches 5 minutes late. Find his usual speed.",
    options: ["12 km/h", "18 km/h", "24 km/h", "30 km/h"],
    answer: 1,
    explanation:
      "**Quick Equating-Distance Trick:**\n$$\\frac{s(s-6)}{6} \\times \\frac{20}{60} = \\frac{s(s-2)}{2} \\times \\frac{5}{60}$$\nCancel $\\frac{s}{60} : \\frac{20(s-6)}{6} = \\frac{5(s-2)}{2} \\implies 40(s-6) = 30(s-2)$\n$$4s - 24 = 3s - 6 \\implies s = 18\\text{ km/h}$$\n**Final Answer:** 18 km/h",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q8",
    headingId: "algebra",
    topic: "Surds",
    question: "If $\\sqrt{6^n} = 216$, then the value of n is:",
    options: ["9", "6", "3", "4"],
    answer: 1,
    explanation:
      "**Quick Power Matching:**\nSince $216 = 6^3$, we get:\n$$6^{n/2} = 6^3 \\implies \\frac{n}{2} = 3 \\implies n = 6$$\n**Final Answer:** 6",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q9",
    headingId: "number-system",
    topic: "Simplification",
    question: "Find the value of $\\frac{(0.02)^3 - (0.002)^3}{0.0004 + 0.00004 + 0.000004}$.",
    options: ["0.015", "0.025", "0.018", "0.035"],
    answer: 2,
    explanation:
      "**Quick Identity:**\nUsing $\\frac{a^3 - b^3}{a^2 + ab + b^2} = a - b$ with $a = 0.02$, $b $= 0.002 :\n$$0.02 - 0.002 = 0.018$$\n**Final Answer:** 0.018",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q10",
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    question: "How many pairs of $(x, y)$ are possible such that the number 763x4y2 is divisible by 9?",
    options: ["15 pairs", "18 pairs", "12 pairs", "11 pairs"],
    answer: 3,
    explanation:
      "**Quick Divisibility Rule for 9:**\nDigit sum $= 7 + 6 + 3 + x + 4 + y + 2 = 22 + x + y$.\nFor divisibility by $9$, $x + y \\in \\{5, 14\\}$ (since $0 \\le x, y \\le 9$):\n- $x + y = 5 : (0,5),(1,4),(2,3),(3,2),(4,1),(5,0) \\rightarrow 6$ pairs.\n- $x + y = 14 : (5,9),(6,8),(7,7),(8,6),(9,5) \\rightarrow 5$pairs.\nTotal $= 6 + 5 = 11\\text{ pairs}$.\n**Final Answer:** 11 pairs",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q11",
    headingId: "geometry",
    topic: "Triangle",
    question: "In △XYZ, the medians intersect at centroid G. If the total length of the median starting from vertex Z is 9cm, what is the length of segment GZ?",
    options: ["2 cm", "9 cm", "6 cm", "3 cm"],
    answer: 2,
    explanation:
      "**Quick Centroid Property:**\nThe centroid divides a median in ratio $2:1$ from the vertex.\n$$GZ = \\frac{2}{3} \\times 9 = 6\\text{ cm}$$\n**Final Answer:** 6 cm",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q12",
    headingId: "number-system",
    topic: "Computation of Whole Numbers & Rationals",
    question: "What is the sum of all prime numbers between 20 and 35?",
    options: ["74", "83", "92", "65"],
    answer: 1,
    explanation:
      "**Quick Step:**\nPrime numbers between $20$ and $35$ are $23, 29, 31$.\n$$23 + 29 + 31 = 83$$\n**Final Answer:** 83",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q13",
    headingId: "arithmetic",
    topic: "Time & Work",
    question: "A and B can complete a work in 20 days and 60 days respectively. A starts and they work alternately. Find the total number of days required.",
    options: ["15 days", "10 days", "20 days", "30 days"],
    answer: 3,
    explanation:
      "**Quick Alternate-Day Trick:**\nTake Total Work $= 60$ units $\\implies A = 3$, $B = 1$.\n$2$-day cycle $= 3 + 1 = 4$ units.\n$$\\text{Cycles} = \\frac{60}{4} = 15 \\implies 15 \\times 2 = 30\\text{ days}$$\n**Final Answer:** 30 days",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q14",
    headingId: "trigonometry",
    topic: "Standard Identities",
    question: "If $\\operatorname{cosec} A + \\cot A = 7$, find the value of $\\tan A$.",
    options: ["$\\frac{24}{7}$", "$\\frac{5}{12}$", "$\\frac{7}{24}$", "$\\frac{12}{5}$"],
    answer: 2,
    explanation:
      "**Quick Conjugate Trick:**\n$\\operatorname{cosec} A + \\cot A = 7 \\implies \\operatorname{cosec} A - \\cot A = \\frac{1}{7}$.\nSubtracting: $2\\cot A = 7 - \\frac{1}{7} = \\frac{48}{7} \\implies \\cot A = \\frac{24}{7}$.\n$$\\tan A = \\frac{1}{\\cot A} = \\frac{7}{24}$$\n**Final Answer:** 7/24",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q15",
    headingId: "algebra",
    topic: "Surds",
    question: "If $x = 10 + 3\\sqrt{11}$, what is the value of $(\\sqrt{x} - \\frac{1}{\\sqrt{x}})^2$?",
    options: ["12", "14", "16", "18"],
    answer: 3,
    explanation:
      "**Quick Conjugate Trick:**\nSince $10^2 - (3\\sqrt{11})^2 = 100 - 99 = 1$, we have $\\frac{1}{x} = 10 - 3\\sqrt{11}$.\n$$\\left(\\sqrt{x} - \\frac{1}{\\sqrt{x}}\\right)^2 = x + \\frac{1}{x} - 2 = (10 + 10) - 2 = 18$$\n**Final Answer:** 18",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q16",
    headingId: "geometry",
    topic: "Circle & Chords",
    question: "Two equal parallel chords of a circle lie on opposite sides of the centre. The perpendicular distance between the chords is 6 cm. If the radius of the circle is 5 cm, find the length of each chord (in cm).",
    options: ["2 cm", "4 cm", "6 cm", "8 cm"],
    answer: 3,
    explanation:
      "**Quick Triplet:**\nDistance of each chord from centre $= \\frac{6}{2} = 3\\text{ cm}$.\nUsing $(3, 4, 5)$ triplet: half-chord $= 4\\text{ cm}$.\n$$\\text{Chord length} = 2 \\times 4 = 8\\text{ cm}$$\n**Final Answer:** 8 cm",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q17",
    headingId: "geometry",
    topic: "Tangents",
    question: "A tangent AB is drawn to a circle at point A. If the radius $OA = 4$ cm and $\\angle AOB = 60^\\circ$, find the length of the tangent AB.",
    options: ["$4\\sqrt{3}$ cm", "4 cm", "2 cm", "$2\\sqrt{3}$ cm"],
    answer: 0,
    explanation:
      "**Quick Right-Triangle Formula:**\nSince $OA \\perp AB$, $\\triangle OAB$ is right-angled at $A$.\n$$AB = OA \\tan 60^\\circ = 4\\sqrt{3}\\text{ cm}$$\n**Final Answer:** 4√3 cm",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q18",
    headingId: "mensuration",
    topic: "Hemisphere",
    question: "A hemispherical bowl of internal radius r is filled with water. A solid sphere of radius r/2 is gently placed into the bowl. If the water overflows, what fraction of the bowl's total volume overflows?",
    options: ["$\\frac{1}{4}$", "$\\frac{1}{8}$", "$\\frac{1}{6}$", "$\\frac{1}{2}$"],
    answer: 0,
    explanation:
      "**Quick Volume Ratio:**\n$$\\text{Fraction} = \\frac{V_{\\text{sphere}}}{V_{\\text{bowl}}} = \\frac{\\frac{4}{3}\\pi (r/2)^3}{\\frac{2}{3}\\pi r^3} = 2 \\times \\frac{1}{8} = \\frac{1}{4}$$\n**Final Answer:** 1/4",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q19",
    headingId: "trigonometry",
    topic: "Degree & Radian Measure",
    question: "A clock shows 4:20. What is the angle in radians between the hour hand and the minute hand?",
    options: [
      "$\\frac{\\pi}{18}$ radians",
      "$\\frac{\\pi}{9}$ radians",
      "$\\frac{\\pi}{3}$ radians",
      "$\\frac{\\pi}{16}$ radians",
    ],
    answer: 0,
    explanation:
      "**Quick Clock Formula:**\n$$\\theta = \\left|30H - \\frac{11}{2}M\\right| = \\left|30(4) - \\frac{11}{2}(20)\\right| = |120 - 110| = 10^\\circ$$\nIn radians: $10^\\circ \\times \\frac{\\pi}{180^\\circ} = \\frac{\\pi}{18}\\text{ radians}$.\n**Final Answer:** π/18 radians",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q20",
    headingId: "arithmetic",
    topic: "Pipes, Cistern, Race",
    question: "An inlet pipe is attached to an empty tank which can fill the tank in exactly 1 hour at the rate of 2 cm/sec. The inlet pipe has a cross section of square shape with side 4 cm. An outlet pipe with a circular cross section is also attached to the tank and it can empty the tank at the rate of 7 cm/sec. When both these pipes function simultaneously, the tank gets exactly filled after 3 hrs 12 mins. Find the radius of the cross-section of the outlet pipe.",
    options: ["3 cm", "2.5 cm", "1.5 cm", "1 cm"],
    answer: 3,
    explanation:
      "**Quick Flow-Rate Trick:**\nInlet flow $= (4^2) \\times 2 = 32\\text{ cm}^3/\\text{s}$.\nTank fills alone in $1\\text{ hr}$, together in $3.2\\text{ hrs} = \\frac{16}{5}\\text{ hrs}$.\nSo net fill rate $= \\frac{5}{16}$ of inlet rate $= \\frac{5}{16} \\times 32 = 10\\text{ cm}^3/\\text{s}$.\nThus outlet rate $= 32 - 10 = 22\\text{ cm}^3/\\text{s}$.\n$$\\pi r^2 \\times 7 = 22 \\implies \\frac{22}{7} r^2 \\times 7 = 22 \\implies r^2 = 1 \\implies r = 1\\text{ cm}$$\n**Final Answer:** 1 cm",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q21",
    headingId: "trigonometry",
    topic: "Complementary Angles",
    question: "In a right triangle ABC with $\\angle B = 90^\\circ$, $\\sin A$ = ?",
    options: ["$\\tan C$", "$\\sin C$", "$\\cos C$", "$\\sec C$"],
    answer: 2,
    explanation:
      "**Quick Complementary Relation:**\nSince $\\angle B = 90^\\circ$, $A = 90^\\circ - C$, so:\n$$\\sin A = \\sin(90^\\circ - C) = \\cos C$$\n**Final Answer:** cos C",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q22",
    headingId: "number-system",
    topic: "Simplification",
    question: "Using an algebraic identity, find the value of: $\\frac{105 \\times 105 - 95 \\times 95}{10}$",
    options: ["2", "20", "200", "2000"],
    answer: 2,
    explanation:
      "**Quick Identity:**\n$$\\frac{105^2 - 95^2}{10} = \\frac{(105 - 95)(105 + 95)}{10} = \\frac{10 \\times 200}{10} = 200$$\n**Final Answer:** 200",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q23",
    headingId: "arithmetic",
    topic: "Time, Speed & Distance",
    question: "A commuter locomotive travels the initial one-third of its route at a uniform rate of 60 km/h, completing the remaining two-thirds at 90 km/h. Determine the average speed sustained over the entire trip.",
    options: ["75 km/h", "72 km/h", "70 km/h", "$\\frac{540}{7}$ km/h"],
    answer: 3,
    explanation:
      "**Quick Harmonic Mean Trick:**\nTake total distance $= 3\\text{ parts}$ ($1$ at $60$, $2$ at $90$):\n$$v_{\\text{avg}} = \\frac{3}{\\frac{1}{60} + \\frac{2}{90}} = \\frac{3}{\\frac{3 + 4}{180}} = \\frac{540}{7}\\text{ km/h}$$\n**Final Answer:** 540/7 km/h",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q24",
    headingId: "trigonometry",
    topic: "Heights & Distances",
    question: "From a point on level ground, the angle of elevation of the top of Tower A is greater than that of Tower B. If Tower A is known to be farther from the observer than Tower B, then which statement must be true?",
    options: [
      "Tower A is taller than Tower B.",
      "Tower B is taller than Tower A.",
      "Both towers have equal heights.",
      "No conclusion can be drawn without knowing exact distances.",
    ],
    answer: 0,
    explanation:
      "**Quick Inequality:**\nHeight $h = d \\tan\\theta$. Since $\\theta_A > \\theta_B$ (acute) $\\implies \\tan\\theta_A > \\tan\\theta_B$, and $d_A > d_B > 0$:\n$$h_A = d_A\\tan\\theta_A > d_B\\tan\\theta_B = h_B$$\nSo **Tower A is taller than Tower B.**\n**Final Answer:** Tower A is taller than Tower B.",
  },
  {
    ...META_27OS1,
    questionId: "27OS1.Q25",
    headingId: "geometry",
    topic: "Tangents",
    question: "Two circles have radii of 13 cm and 8 cm. If the distance between their centres is 5 cm. Which of the following statements is true regarding the common tangents that can be drawn to this pair of circles?",
    options: [
      "No common tangents can be drawn because one circle lies entirely inside the other without touching.",
      "There is exactly one common tangent because the two circles touch internally.",
      "There are exactly two common tangents because the two circles intersect at two distinct points.",
      "There are exactly three common tangents because the two circles touch each other externally.",
    ],
    answer: 1,
    explanation:
      "**Quick Circle-Position Test:**\nDistance between centres $d = 5\\text{ cm}$, and $|R - r| = |13 - 8| = 5\\text{ cm}$.\nSince $d = R - r$, the two circles **touch internally**, giving **exactly one common tangent**.\n**Final Answer:** There is exactly one common tangent because the two circles touch internally.",
  },
];

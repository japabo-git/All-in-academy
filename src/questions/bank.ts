// ALL IN ACADEMY — Stage 1 question bank, Grade 8 mathematics (F1 fixture)
// All answers independently recomputed from the solution paths below.
// Source: CURRICULUM_DERIVED (shared Grade 8 topics; series is a configurable setting).
// Version v1 is locked at match start and must not change mid-match.

import type { Question } from './types.js';

const DIFFICULTY_TIME: Record<string, number> = { Easy: 30, Medium: 45, Hard: 60 };

function q(input: {
  id: string;
  topic: string;
  subtopic: string | undefined;
  learningObjective: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionVi: string;
  questionEn: string;
  options: { id: 'A' | 'B' | 'C' | 'D'; textVi: string; textEn: string; }[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  solutionVi: string;
  solutionEn: string;
  commonMistakes: string[];
  sourceReference: string | undefined;
  tags: string[];
}): Question {
  return {
    id: input.id,
    subject: 'Mathematics',
    curriculum: 'Grade 8 mathematics (Vietnam)',
    country: 'VN',
    grade: 8,
    topic: input.topic,
    subtopic: input.subtopic,
    learningObjective: input.learningObjective,
    difficulty: input.difficulty,
    questionVi: input.questionVi,
    questionEn: input.questionEn,
    answerType: 'multiple_choice',
    options: input.options,
    correctAnswer: input.correctAnswer,
    solutionVi: input.solutionVi,
    solutionEn: input.solutionEn,
    commonMistakes: input.commonMistakes,
    expectedTimeSeconds: DIFFICULTY_TIME[input.difficulty],
    source: 'CURRICULUM_DERIVED',
    sourceReference: input.sourceReference,
    validationStatus: 'validated',
    version: 'v1',
    tags: input.tags,
    dateAdded: '2026-12-20',
    lastReviewed: '2026-12-20',
  };
}

export const QUESTION_BANK: Question[] = [
  q({
    id: 'Q001',
    topic: 'Polynomials',
    subtopic: 'Addition and subtraction of polynomials',
    learningObjective: 'Add and subtract polynomials by combining like terms',
    difficulty: 'Easy',
    questionVi: 'Tổng hai đa thức (3x² + 2x − 5) và (x² − 4x + 7) là đa thức nào?',
    questionEn: 'What is the sum of the polynomials (3x² + 2x − 5) and (x² − 4x + 7)?',
    options: [
      { id: 'A', textVi: '4x² − 2x + 2', textEn: '4x² − 2x + 2' },
      { id: 'B', textVi: '4x² + 6x + 2', textEn: '4x² + 6x + 2' },
      { id: 'C', textVi: '2x² − 2x − 12', textEn: '2x² − 2x − 12' },
      { id: 'D', textVi: '3x³ − 8x² + 35', textEn: '3x³ − 8x² + 35' },
    ],
    correctAnswer: 'A',
    solutionVi: '(3x² + 2x − 5) + (x² − 4x + 7) = (3x² + x²) + (2x − 4x) + (−5 + 7) = 4x² − 2x + 2.',
    solutionEn: '(3x² + 2x − 5) + (x² − 4x + 7) = (3x² + x²) + (2x − 4x) + (−5 + 7) = 4x² − 2x + 2.',
    commonMistakes: ['Sai hiệu số các hạng tử đồng loại (ví dụ 2x − 4x = 6x).'],
    sourceReference: undefined,
    tags: ['polynomials', 'addition', 'like-terms'],
  }),
  q({
    id: 'Q002',
    topic: 'Algebraic identities',
    subtopic: 'Difference of two squares',
    learningObjective: 'Apply the identity (a + b)(a − b) = a² − b²',
    difficulty: 'Easy',
    questionVi: 'Biểu thức nào bằng (x + 3)(x − 3)?',
    questionEn: 'Which expression equals (x + 3)(x − 3)?',
    options: [
      { id: 'A', textVi: 'x² + 9', textEn: 'x² + 9' },
      { id: 'B', textVi: 'x² − 9', textEn: 'x² − 9' },
      { id: 'C', textVi: 'x² + 6x − 9', textEn: 'x² + 6x − 9' },
      { id: 'D', textVi: 'x² − 6x + 9', textEn: 'x² − 6x + 9' },
    ],
    correctAnswer: 'B',
    solutionVi: '(x + 3)(x − 3) = x² − 3² = x² − 9 (công thức hiệu hai bình phương).',
    solutionEn: '(x + 3)(x − 3) = x² − 3² = x² − 9 (difference of two squares).',
    commonMistakes: ['Viết x² + 9 (lầm công thức tổng hai bình phương).'],
    sourceReference: undefined,
    tags: ['algebraic-identities', 'difference-of-squares'],
  }),
  q({
    id: 'Q003',
    topic: 'Quadrilaterals',
    subtopic: 'Trapezoid angles',
    learningObjective: 'Use parallel-side angle properties of a trapezoid',
    difficulty: 'Medium',
    questionVi: 'Trong hình thang ABCD (AB // CD), biết góc A = 70°, góc B = 110°. Tổng góc C + D bằng bao nhiêu?',
    questionEn: 'In trapezoid ABCD (AB // CD), ∠A = 70° and ∠B = 110°. What is ∠C + ∠D?',
    options: [
      { id: 'A', textVi: '140°', textEn: '140°' },
      { id: 'B', textVi: '250°', textEn: '250°' },
      { id: 'C', textVi: '180°', textEn: '180°' },
      { id: 'D', textVi: '360°', textEn: '360°' },
    ],
    correctAnswer: 'C',
    solutionVi: 'AB // CD ⇒ ∠A + ∠D = 180° nên ∠D = 110°; ⇒ ∠B + ∠C = 180° nên ∠C = 70°. Do đó ∠C + ∠D = 70° + 110° = 180°.',
    solutionEn: 'AB // CD ⇒ ∠A + ∠D = 180°, so ∠D = 110°; ⇒ ∠B + ∠C = 180°, so ∠C = 70°. Hence ∠C + ∠D = 70° + 110° = 180°.',
    commonMistakes: ['Lấy tổng 4 góc của hình thang (360°) thay vì cặp góc liên tiếp.'],
    sourceReference: undefined,
    tags: ['quadrilaterals', 'trapezoid', 'parallel-lines'],
  }),
  q({
    id: 'Q004',
    topic: 'Algebraic identities',
    subtopic: 'Square of a binomial',
    learningObjective: 'Expand (a − b)² = a² − 2ab + b²',
    difficulty: 'Medium',
    questionVi: 'Biểu thức nào bằng (2x − 5)²?',
    questionEn: 'Which expression equals (2x − 5)²?',
    options: [
      { id: 'A', textVi: '4x² − 20x + 25', textEn: '4x² − 20x + 25' },
      { id: 'B', textVi: '4x² − 10x + 25', textEn: '4x² − 10x + 25' },
      { id: 'C', textVi: '4x² − 20x − 25', textEn: '4x² − 20x − 25' },
      { id: 'D', textVi: '2x² − 20x + 25', textEn: '2x² − 20x + 25' },
    ],
    correctAnswer: 'A',
    solutionVi: '(2x − 5)² = (2x)² − 2·(2x)·5 + 5² = 4x² − 20x + 25.',
    solutionEn: '(2x − 5)² = (2x)² − 2·(2x)·5 + 5² = 4x² − 20x + 25.',
    commonMistakes: ['Quên hệ số 2 trong −2ab (viết −10x).'],
    sourceReference: undefined,
    tags: ['algebraic-identities', 'square-of-binomial'],
  }),
  q({
    id: 'Q005',
    topic: 'Polynomials',
    subtopic: 'Subtraction of polynomials',
    learningObjective: 'Subtract polynomials by combining like terms with sign change',
    difficulty: 'Medium',
    questionVi: 'Hiệu (5x³ − 3x² + 2x − 1) − (2x³ + x² − 4x + 6) là đa thức nào?',
    questionEn: 'What is the difference (5x³ − 3x² + 2x − 1) − (2x³ + x² − 4x + 6)?',
    options: [
      { id: 'A', textVi: '3x³ − 4x² − 2x − 7', textEn: '3x³ − 4x² − 2x − 7' },
      { id: 'B', textVi: '3x³ − 2x² + 6x − 7', textEn: '3x³ − 2x² + 6x − 7' },
      { id: 'C', textVi: '7x³ − 2x² − 2x + 5', textEn: '7x³ − 2x² − 2x + 5' },
      { id: 'D', textVi: '3x³ − 4x² + 6x − 7', textEn: '3x³ − 4x² + 6x − 7' },
    ],
    correctAnswer: 'D',
    solutionVi: '(5x³ − 3x² + 2x − 1) − (2x³ + x² − 4x + 6) = 3x³ − 4x² + (2x + 4x) − 7 = 3x³ − 4x² + 6x − 7.',
    solutionEn: '(5x³ − 3x² + 2x − 1) − (2x³ + x² − 4x + 6) = 3x³ − 4x² + 6x − 7.',
    commonMistakes: ['Không đổi dấu khi trừ đa thức thứ hai (viết −6x thay vì +6x).'],
    sourceReference: undefined,
    tags: ['polynomials', 'subtraction'],
  }),
  q({
    id: 'Q006',
    topic: 'Quadrilaterals',
    subtopic: 'Rectangle perimeter and area',
    learningObjective: 'Find rectangle area from perimeter and side ratio',
    difficulty: 'Hard',
    questionVi: 'Hình chữ nhật ABCD có chu vi 36 cm, cạnh dài gấp hai cạnh ngắn. Diện tích bằng bao nhiêu?',
    questionEn: 'Rectangle ABCD has perimeter 36 cm; its length is twice its width. What is the area?',
    options: [
      { id: 'A', textVi: '36 cm²', textEn: '36 cm²' },
      { id: 'B', textVi: '72 cm²', textEn: '72 cm²' },
      { id: 'C', textVi: '144 cm²', textEn: '144 cm²' },
      { id: 'D', textVi: '108 cm²', textEn: '108 cm²' },
    ],
    correctAnswer: 'B',
    solutionVi: 'Gọi cạnh ngắn = r thì cạnh dài = 2r. Chu vi: 2(r + 2r) = 6r = 36 ⇒ r = 6 cm, dài = 12 cm. Diện tích = 6 × 12 = 72 cm².',
    solutionEn: 'Let width = w, length = 2w. Perimeter: 2(w + 2w) = 6w = 36 ⇒ w = 6 cm, length = 12 cm. Area = 6 × 12 = 72 cm².',
    commonMistakes: ['Lấy chu vi làm diện tích, hoặc nhầm bỏ hệ số 2 của chu vi.'],
    sourceReference: undefined,
    tags: ['quadrilaterals', 'rectangle', 'area', 'perimeter'],
  }),
  q({
    id: 'Q007',
    topic: "Thales' theorem",
    subtopic: 'Thales theorem in a triangle',
    learningObjective: 'Use the Thales theorem in a triangle to calculate a proportional segment',
    difficulty: 'Hard',
    questionVi: 'Trong tam giác ABC, D thuộc AB, E thuộc AC và DE song song với BC. Biết AD = 3 cm, DB = 2 cm, AE = 4,5 cm. Độ dài EC bằng bao nhiêu?',
    questionEn: 'In triangle ABC, D lies on AB, E lies on AC, and DE is parallel to BC. Given AD = 3 cm, DB = 2 cm, and AE = 4.5 cm, what is the length of EC?',
    options: [
      { id: 'A', textVi: '2 cm', textEn: '2 cm' },
      { id: 'B', textVi: '4,5 cm', textEn: '4.5 cm' },
      { id: 'C', textVi: '3 cm', textEn: '3 cm' },
      { id: 'D', textVi: '6 cm', textEn: '6 cm' },
    ],
    correctAnswer: 'C',
    solutionVi: 'Vì DE song song với BC, theo định lí Thalès trong tam giác ABC: AD/DB = AE/EC. Thay số: 3/2 = 4,5/EC, suy ra EC = 3 cm.',
    solutionEn: 'Since DE is parallel to BC, Thales’ theorem gives AD/DB = AE/EC. Substituting: 3/2 = 4.5/EC, so EC = 3 cm.',
    commonMistakes: ['Đảo nhầm tỉ số AE/EC thành EC/AE; hoặc dùng tổng AB thay cho đoạn DB.'],
    sourceReference: 'Vietnam 2018 General Education Curriculum — Mathematics Grade 8, Geometry and Measurement: Thales theorem in a triangle. https://navi.edu.vn/thu-vien/wp-content/uploads/2024/08/chuong-trinh-moi-gdpt-2018-mon-toan-lop-8.pdf#page=5',
    tags: ['thales', 'triangle', 'parallel-lines', 'proportional-segments'],
  }),
  q({
    id: 'Q008',
    topic: 'Data and charts',
    subtopic: 'Frequency table',
    learningObjective: 'Read cumulative frequency from a simple table',
    difficulty: 'Medium',
    questionVi: 'Bảng tần suất điểm toán của 40 học sinh: điểm 8 có 6 học sinh, điểm 9 có 4 học sinh, điểm 10 có 2 học sinh. Số học sinh đạt điểm từ 8 trở lên là bao nhiêu?',
    questionEn: 'Frequency table of math scores for 40 students: score 8: 6 students; score 9: 4; score 10: 2. How many students scored 8 or higher?',
    options: [
      { id: 'A', textVi: '12 học sinh', textEn: '12 students' },
      { id: 'B', textVi: '10 học sinh', textEn: '10 students' },
      { id: 'C', textVi: '14 học sinh', textEn: '14 students' },
      { id: 'D', textVi: '8 học sinh', textEn: '8 students' },
    ],
    correctAnswer: 'A',
    solutionVi: 'Số học sinh đạt ≥ 8 = 6 + 4 + 2 = 12 học sinh.',
    solutionEn: 'Students scoring ≥ 8 = 6 + 4 + 2 = 12 students.',
    commonMistakes: ['Chỉ lấy tần suất của một điểm (ví dụ chỉ điểm 8 là 6).'],
    sourceReference: undefined,
    tags: ['data', 'charts', 'frequency-table'],
  }),
  q({
    id: 'Q009',
    topic: 'Algebraic identities',
    subtopic: 'Square of a sum',
    learningObjective: 'Compute x² + y² from (x + y) and xy',
    difficulty: 'Hard',
    questionVi: 'Cho x + y = 7 và xy = 10. Tính x² + y².',
    questionEn: 'Given x + y = 7 and xy = 10, calculate x² + y².',
    options: [
      { id: 'A', textVi: '27', textEn: '27' },
      { id: 'B', textVi: '49', textEn: '49' },
      { id: 'C', textVi: '39', textEn: '39' },
      { id: 'D', textVi: '29', textEn: '29' },
    ],
    correctAnswer: 'D',
    solutionVi: 'x² + y² = (x + y)² − 2xy = 7² − 2·10 = 49 − 20 = 29.',
    solutionEn: 'x² + y² = (x + y)² − 2xy = 7² − 2·10 = 49 − 20 = 29.',
    commonMistakes: ['Viết (x + y)² = 49 và nhầm làm x² + y² (quên trừ 2xy).'],
    sourceReference: undefined,
    tags: ['algebraic-identities', 'square-of-sum'],
  }),
  q({
    id: 'Q010',
    topic: 'Polynomials',
    subtopic: 'Evaluate a polynomial',
    learningObjective: 'Evaluate a cubic polynomial at a given value',
    difficulty: 'Hard',
    questionVi: 'Giá trị của biểu thức x³ − 27 khi x = 4 là bao nhiêu?',
    questionEn: 'What is the value of x³ − 27 when x = 4?',
    options: [
      { id: 'A', textVi: '27', textEn: '27' },
      { id: 'B', textVi: '37', textEn: '37' },
      { id: 'C', textVi: '64', textEn: '64' },
      { id: 'D', textVi: '91', textEn: '91' },
    ],
    correctAnswer: 'B',
    solutionVi: 'x³ − 27 = 4³ − 27 = 64 − 27 = 37.',
    solutionEn: 'x³ − 27 = 4³ − 27 = 64 − 27 = 37.',
    commonMistakes: ['Lấy giá trị x³ = 64 làm kết quả cuối (quên trừ 27).'],
    sourceReference: undefined,
    tags: ['polynomials', 'evaluation'],
  }),
];

export const QUESTION_BANK_VERSION = 'v1';

export function findQuestion(id: string): Question | undefined {
  return QUESTION_BANK.find((q) => q.id === id);
}

export function allQuestionIds(): string[] {
  return QUESTION_BANK.map((q) => q.id);
}

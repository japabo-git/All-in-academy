// ALL IN ACADEMY — Question bank types (Stage 1: Grade 8 mathematics)
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type AnswerType = 'multiple_choice';
export type Source = 'PAST_EXAM_ADAPTED' | 'CURRICULUM_DERIVED' | 'GENERATED_PRACTICE';
export type ValidationStatus = 'pending' | 'validated' | 'rejected';
export type OptionId = 'A' | 'B' | 'C' | 'D';

export interface QuestionOption {
  id: OptionId;
  textVi: string;
  textEn: string;
}

export interface Question {
  id: string;
  subject: string;
  curriculum: string;
  country: string;
  grade: number;
  topic: string;
  subtopic: string | undefined;
  learningObjective: string;
  difficulty: Difficulty;
  questionVi: string;
  questionEn: string;
  answerType: AnswerType;
  options: QuestionOption[];
  correctAnswer: OptionId;
  solutionVi: string;
  solutionEn: string;
  commonMistakes: string[];
  expectedTimeSeconds: number;
  source: Source;
  sourceReference: string | undefined;
  validationStatus: ValidationStatus;
  version: string;
  tags: string[];
  dateAdded: string;
  lastReviewed: string;
}

export interface MatchQuestionAssignment {
  questionId: string;
  version: string;
  correctAnswer: OptionId;
  expectedTimeSeconds: number;
  order: number;
}

export interface QuestionSelection {
  questionIds: string[];
  seed: string;
  count: number;
}

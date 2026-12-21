// ALL IN ACADEMY — Question bank tests (Task 1, Fixture F1)
// Expected values come from docs/QA-STAGE-1-ACCEPTANCE-SPEC.md §2 F1.
// Builder must not alter these expected values.

import { describe, it, expect } from 'vitest';
import { QUESTION_BANK, QUESTION_BANK_VERSION, findQuestion, allQuestionIds } from './bank.js';

const F1 = [
  { id: 'Q001', topic: 'Polynomials', difficulty: 'Easy', answer: 'A' as const, time: 30 },
  { id: 'Q002', topic: 'Algebraic identities', difficulty: 'Easy', answer: 'B' as const, time: 30 },
  { id: 'Q003', topic: 'Quadrilaterals', difficulty: 'Medium', answer: 'C' as const, time: 45 },
  { id: 'Q004', topic: 'Algebraic identities', difficulty: 'Medium', answer: 'A' as const, time: 45 },
  { id: 'Q005', topic: 'Polynomials', difficulty: 'Medium', answer: 'D' as const, time: 45 },
  { id: 'Q006', topic: 'Quadrilaterals', difficulty: 'Hard', answer: 'B' as const, time: 60 },
  { id: 'Q007', topic: "Thales' theorem", difficulty: 'Hard', answer: 'C' as const, time: 60 },
  { id: 'Q008', topic: 'Data and charts', difficulty: 'Medium', answer: 'A' as const, time: 45 },
  { id: 'Q009', topic: 'Algebraic identities', difficulty: 'Hard', answer: 'D' as const, time: 60 },
  { id: 'Q010', topic: 'Polynomials', difficulty: 'Hard', answer: 'B' as const, time: 60 },
] as const;

describe('QUESTION_BANK (Fixture F1)', () => {
  it('has exactly 10 questions', () => {
    expect(QUESTION_BANK).toHaveLength(10);
  });

  it('all question IDs are distinct within the bank', () => {
    const ids = allQuestionIds();
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('each question matches F1: id, topic, difficulty, version, answer, time', () => {
    expect(QUESTION_BANK_VERSION).toBe('v1');
    for (const [, expected] of F1.entries()) {
      const actual = findQuestion(expected.id);
      expect(actual).toBeDefined();
      expect(actual!.id).toBe(expected.id);
      expect(actual!.topic).toBe(expected.topic);
      expect(actual!.difficulty).toBe(expected.difficulty);
      expect(actual!.version).toBe('v1'); // version locked at bank level
      expect(actual!.correctAnswer).toBe(expected.answer);
      expect(actual!.expectedTimeSeconds).toBe(expected.time);
      expect(actual!.subject).toBe('Mathematics');
      expect(actual!.grade).toBe(8);
      expect(actual!.validationStatus).toBe('validated');
    }
  });

  it('every question has bilingual text and four options A-D', () => {
    for (const q of QUESTION_BANK) {
      expect(q.questionVi.trim().length).toBeGreaterThan(0);
      expect(q.questionEn.trim().length).toBeGreaterThan(0);
      expect(q.solutionVi.trim().length).toBeGreaterThan(0);
      expect(q.solutionEn.trim().length).toBeGreaterThan(0);
      expect(q.options.map((o) => o.id)).toEqual(['A', 'B', 'C', 'D']);
      expect(q.options.every((o) => o.textVi.trim().length > 0 && o.textEn.trim().length > 0)).toBe(true);
    }
  });

  it('Q007 tests the Grade 8 Thales theorem in a triangle, not the circle diameter theorem', () => {
    const q007 = findQuestion('Q007')!;
    expect(q007.subtopic).toBe('Thales theorem in a triangle');
    expect(q007.questionVi).toContain('tam giác ABC');
    expect(q007.questionVi).toContain('DE song song với BC');
    expect(q007.solutionVi).toContain('AD/DB = AE/EC');
    expect(q007.correctAnswer).toBe('C');
    expect(q007.sourceReference).toContain('Thales theorem in a triangle');
    expect(q007.options.find((option) => option.id === 'C')?.textVi).toBe('3 cm');
    expect(q007.solutionVi).toContain('3/2 = 4,5/EC');
    expect(3 / 2).toBeCloseTo(4.5 / 3);
  });

  it('Q007 Vietnamese solution contains no stray Hangul characters', () => {
    const q007 = findQuestion('Q007')!;
    expect(q007.solutionVi).not.toMatch(/\p{Script=Hangul}/u);
  });

  it('spot-checks selected answer keys against their solution paths', () => {
    // Spot-check selected keys against independently recomputed values:
    expect(findQuestion('Q001')!.correctAnswer).toBe('A'); // 4x² − 2x + 2
    expect(findQuestion('Q002')!.correctAnswer).toBe('B'); // x² − 9
    expect(findQuestion('Q005')!.correctAnswer).toBe('D'); // 3x³ − 4x² + 6x − 7
    expect(findQuestion('Q007')!.correctAnswer).toBe('C'); // EC = 3 cm
    expect(findQuestion('Q009')!.correctAnswer).toBe('D'); // 29
    expect(findQuestion('Q010')!.correctAnswer).toBe('B'); // 37
  });
});

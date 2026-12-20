// ALL IN ACADEMY — Selector tests (Task 1, Fixture F1 uniqueness)

import { describe, it, expect } from 'vitest';
import { QUESTION_BANK } from './bank.js';
import { selectQuestions } from './selector.js';

describe('selectQuestions', () => {
  it('selects exactly `count` distinct questions with no duplicate IDs', () => {
    const result = selectQuestions(QUESTION_BANK, { count: 10, seed: 'replay-1' });
    expect(result.questionIds).toHaveLength(10);
    expect(new Set(result.questionIds).size).toBe(10);
    expect(result.seed).toBe('replay-1');
    expect(result.count).toBe(10);
    expect(result.questionIds.every((id) => QUESTION_BANK.some((q) => q.id === id))).toBe(true);
  });

  it('is reproducible: same seed → same selection', () => {
    const a = selectQuestions(QUESTION_BANK, { count: 10, seed: 'replay-2' });
    const b = selectQuestions(QUESTION_BANK, { count: 10, seed: 'replay-2' });
    expect(a.questionIds).toEqual(b.questionIds);
  });

  it('different seed → different selection (typically)', () => {
    const a = selectQuestions(QUESTION_BANK, { count: 10, seed: 'seed-a' });
    const b = selectQuestions(QUESTION_BANK, { count: 10, seed: 'seed-b' });
    expect(a.questionIds).not.toEqual(b.questionIds);
  });

  it('uses a deterministic default seed when none provided', () => {
    const a = selectQuestions(QUESTION_BANK, { count: 10 });
    const b = selectQuestions(QUESTION_BANK, { count: 10 });
    expect(a.seed).toBeDefined();
    expect(a.questionIds).toEqual(b.questionIds);
  });

  it('throws when the pool is insufficient (pool-size guard before match creation)', () => {
    expect(() => selectQuestions(QUESTION_BANK, { count: 11 })).toThrow(/insufficient/);
  });

  it('excludes recent-match IDs when the pool still allows the requested count', () => {
    const result = selectQuestions(QUESTION_BANK, {
      count: 8,
      seed: 'replay-3',
      excludeRecent: ['Q001', 'Q002'],
    });
    expect(result.questionIds).not.toContain('Q001');
    expect(result.questionIds).not.toContain('Q002');
    expect(result.questionIds).toHaveLength(8);
    expect(new Set(result.questionIds).size).toBe(8);
  });

  it('throws when exclusions leave too few questions', () => {
    expect(() =>
      selectQuestions(QUESTION_BANK, { count: 10, seed: 'x', excludeRecent: ['Q001', 'Q002'] })
    ).toThrow(/insufficient/);
  });

  it('rejects any in-match duplicate', () => {
    const ids = selectQuestions(QUESTION_BANK, { count: 10, seed: 'dup-guard' }).questionIds;
    expect(new Set(ids).size).toBe(ids.length);
  });
});

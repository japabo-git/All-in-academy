// ALL IN ACADEMY — Deterministic, seeded question selection (Stage 1)
// Prevents duplicate question IDs inside a match; stores the selection seed for replay.

import type { Question, QuestionSelection } from './types.js';

// Simple xorshift32 PRNG seeded by a string. Deterministic for the same seed.
function xorshift32(seed: number): () => number {
  let state = seed >>> 0;
  if (state === 0) state = 0x1234567;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0xffffffff;
  };
}

function stringToSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return hash;
}

export interface SelectQuestionsOptions {
  count: number;
  seed?: string; // if omitted, a deterministic default seed is used
  excludeRecent?: string[]; // question IDs to avoid (recent-match repetition guard)
}

export function selectQuestions(
  bank: Question[],
  options: SelectQuestionsOptions
): QuestionSelection {
  const { count, excludeRecent = [] } = options;
  const seed = options.seed ?? 'aia-stage-1-default';

  const eligible = bank.filter((q) => !excludeRecent.includes(q.id));

  if (eligible.length < count) {
    throw new Error(
      `Question pool insufficient: ${eligible.length} eligible questions, ${count} required.`
    );
  }

  // Fisher-Yates shuffle driven by the seeded PRNG (deterministic replay).
  const pool = [...eligible];
  const random = xorshift32(stringToSeed(seed));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const selected = pool.slice(0, count);

  // Deterministic order within the match (shuffled by seed).
  const questionIds = selected.map((q) => q.id);

  // Guard: no duplicate question IDs within the match.
  if (new Set(questionIds).size !== questionIds.length) {
    throw new Error('Duplicate question ID selected within match.');
  }

  return { questionIds, seed, count: questionIds.length };
}

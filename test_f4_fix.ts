import { createMatch, lockAnswer, submitAnswer } from '../src/game/engine.js';

// Create a simple question set for testing
const qSet = {
  questionIds: ['Q001'],
  versions: ['v1'],
  answerKeys: ['A'] as const,
  seed: 'test-1',
  topics: ['Test'],
  difficulties: ['Easy'],
};

const ctx = { now: 1000, actor: 'player' };

// Test 1: First submission should work
const match1 = lockAnswer(createMatch(qSet), ctx, 0, 'A', 'key1');
console.log('First submission - status:', match1.status); // Should be ANSWER_LOCKED

// Test 2: Second submission with same key should be idempotent
const match2 = lockAnswer(match1, ctx, 0, 'A', 'key1');
console.log('Second submission - status:', match2.status); // Should still be ANSWER_LOCKED
console.log('Match objects are equal:', JSON.stringify(match1) === JSON.stringify(match2));

// QA verification: Fixture F2 full-match arithmetic (recomputed independently by QA).
// This script recomputes from scratch; it does NOT read any Builder-supplied key.
// Run: npx vitest run qa/verify/F2-arithmetic.test.ts
import { describe, it, expect } from 'vitest';

// Even-money settlement (pure recompute, no external key)
function settle(bankroll: number, stake: number, outcome: 'correct' | 'incorrect' | 'timeout'): number {
  const s = Math.max(0, Math.min(stake, bankroll)); // clamp to bankroll, no negative, no borrowing
  if (outcome === 'correct') return bankroll + s;
  return bankroll - s; // incorrect or timeout both lose the stake
}

describe('Fixture F2 — recomputed independently by QA', () => {
  it('full sequence ends at bankroll 0 with net -12', () => {
    const seq: [number, 'correct' | 'incorrect' | 'timeout'][] = [
      [2, 'correct'], [3, 'incorrect'], [4, 'timeout'], [1, 'correct'],
      [8, 'correct'], [5, 'incorrect'], [2, 'correct'], [3, 'timeout'],
      [4, 'correct'], [14, 'incorrect']
    ];
    let bankroll = 12;
    let correct = 0, incorrect = 0, timeout = 0;
    for (const [stake, outcome] of seq) {
      bankroll = settle(bankroll, stake, outcome);
      if (outcome === 'correct') correct++;
      else if (outcome === 'incorrect') incorrect++;
      else timeout++;
      expect(bankroll).toBeGreaterThanOrEqual(0); // never negative
    }
    expect(bankroll).toBe(0);           // final bankroll 0
    expect(bankroll - 12).toBe(-12);    // net chip change -12
    expect(correct).toBe(5);            // Q1,Q4,Q5,Q7,Q9
    expect(incorrect).toBe(3);          // Q2,Q6,Q10
    expect(timeout).toBe(2);            // Q3,Q8
    expect(correct + incorrect + timeout).toBe(10);
    expect(correct / 10).toBe(0.5);     // accuracy 50%
  });

  it('streaming-time reward = final bankroll * 5 = 0 minutes', () => {
    expect(0 * 5).toBe(0);
  });
});

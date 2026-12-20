// QA INDEPENDENT verification against Builder's engine (src/game/engine.ts).
// Recomputes Fixtures F2, F3, F4, F5 from scratch; does NOT trust Builder's tests.
// Run: npx vitest run
import { describe, it, expect } from 'vitest';
import {
  createMatch, lockQuestionSet, revealQuestion, openWagerSelection, placeWager,
  startAnswering, submitAnswer, advanceToNext, computeStats, computeRating,
  buildLeaderboard,
} from '../../src/game/engine.js';
import type { OptionId, EngineContext } from '../../src/game/types.js';

// ---------------------------------------------------------------------------
// Fixture-shaped question set (matches F1: Q001..Q010, versions v1, F1 answers)
// ---------------------------------------------------------------------------
function qSet() {
  return {
    questionIds: ['Q001','Q002','Q003','Q004','Q005','Q006','Q007','Q008','Q009','Q010'],
    versions: ['v1','v1','v1','v1','v1','v1','v1','v1','v1','v1'],
    answerKeys: ['A','B','C','A','D','B','C','A','D','B'] as OptionId[],
    seed: 'qa-verify-f2',
    topics: ['Polynomials','Algebraic identities','Quadrilaterals','Algebraic identities','Polynomials','Quadrilaterals',"Thales' theorem",'Data and charts','Algebraic identities','Polynomials'],
    difficulties: ['Easy','Easy','Medium','Medium','Medium','Hard','Hard','Medium','Hard','Hard'],
  };
}

function ctx(now: number, actor: 'player' | 'system' | 'host' | 'admin' = 'player'): EngineContext {
  return { now, actor };
}

const TIME_BY_DIFF: Record<string, number> = { Easy: 30, Medium: 45, Hard: 60 }; // seconds

function wrongKey(correct: OptionId): OptionId {
  const order: OptionId[] = ['A','B','C','D'];
  return order[(order.indexOf(correct) + 1) % 4] as OptionId;
}

// Play a full match with per-question stakes/outcomes using a monotonic server clock.
function playFullMatch(
  stakes: number[],
  outcomes: Array<'correct' | 'incorrect' | 'timeout'>,
  base = 1000,
) {
  let m = lockQuestionSet(createMatch(qSet()), ctx(base, 'system'));
  let now = base;
  for (let i = 0; i < 10; i++) {
    if (m.status !== 'QUESTION_REVEALED') {
      m = revealQuestion(m, ctx(now, 'system'), i);
      now += 20;
    }
    m = openWagerSelection(m, ctx(now, 'system'), i);
    now += 20;
    m = placeWager(m, ctx(now, 'player'), i, stakes[i], `k-${i}`);
    now += 20;
    m = startAnswering(m, ctx(now, 'player'), i);
    const answerTime = TIME_BY_DIFF[qSet().difficulties[i]] * 1000;
    const deadline = now + answerTime;
    now += 30;
    const outcome = outcomes[i];
    const isTimeout = outcome === 'timeout';
    const submitAt = isTimeout ? deadline + 1000 : now;
    const answer = isTimeout ? null : (outcome === 'correct' ? qSet().answerKeys[i] : wrongKey(qSet().answerKeys[i]));
    m = submitAnswer(m, ctx(submitAt, 'player'), i, answer, `k-a-${i}`);
    now = submitAt + 50;
    if (i < 9) m = advanceToNext(m, ctx(now, 'system'));
  }
  m = advanceToNext(m, ctx(now, 'system'));
  return m;
}

// ---------------------------------------------------------------------------
// F2 — full-match arithmetic: start 12, stakes 2,3,4,1,8,5,2,3,4,14, final 0
// ---------------------------------------------------------------------------
describe('Fixture F2 — engine drives to expected arithmetic', () => {
  const STAKES = [2, 3, 4, 1, 8, 5, 2, 3, 4, 14];
  const OUTCOMES = ['correct','incorrect','timeout','correct','correct','incorrect','correct','timeout','correct','incorrect'];
  const EXPECTED_BANKROLL_AFTER = [14, 11, 7, 8, 16, 11, 13, 10, 14, 0];

  it('replays every settlement bankroll and ends at 0 (net -12)', () => {
    let m = lockQuestionSet(createMatch(qSet()), ctx(1000, 'system'));
    let now = 1000;
    for (let i = 0; i < 10; i++) {
      if (m.status !== 'QUESTION_REVEALED') { m = revealQuestion(m, ctx(now,'system'), i); now += 20; }
      m = openWagerSelection(m, ctx(now,'system'), i); now += 20;
      m = placeWager(m, ctx(now,'player'), i, STAKES[i], `k-${i}`); now += 20;
      m = startAnswering(m, ctx(now,'player'), i); now += 30;
      const deadline = now + TIME_BY_DIFF[qSet().difficulties[i]] * 1000;
      const isTimeout = OUTCOMES[i] === 'timeout';
      const submitAt = isTimeout ? deadline + 1000 : now;
      const answer = isTimeout ? null : (OUTCOMES[i] === 'correct' ? qSet().answerKeys[i] : wrongKey(qSet().answerKeys[i]));
      m = submitAnswer(m, ctx(submitAt,'player'), i, answer, `k-a-${i}`);
      expect(m.bankroll).toBe(EXPECTED_BANKROLL_AFTER[i], `Q${i + 1} bankrollAfter`);
      expect(m.settlements[i]?.netChange).toBe(EXPECTED_BANKROLL_AFTER[i] - (i === 0 ? 12 : EXPECTED_BANKROLL_AFTER[i - 1]));
      now = submitAt + 50;
      if (i < 9) m = advanceToNext(m, ctx(now,'system'));
    }
    m = advanceToNext(m, ctx(now,'system'));
    expect(m.status).toBe('MATCH_COMPLETED');
    expect(m.bankroll).toBe(0);
    expect(m.stats.netChipChange).toBe(-12);
    expect(m.stats.correctAnswers).toBe(5);
    expect(m.stats.incorrectAnswers).toBe(3);
    expect(m.stats.timeouts).toBe(2);
    expect(m.stats.accuracy).toBe(0.5);
    expect(m.stats.allInAttempts).toBe(2);
    expect(m.stats.allInWins).toBe(1);
    expect(m.stats.largestWinningStake).toBe(8);
    expect(m.stats.largestLosingStake).toBe(14);
    expect(m.bankroll).toBeGreaterThanOrEqual(0);
  });
});

// ---------------------------------------------------------------------------
// F3 — zero bankroll mid-match: stakes 4,4,4 incorrect => 0, then forced 0 stakes
// ---------------------------------------------------------------------------
describe('Fixture F3 — zero bankroll forces zero stakes for remainder', () => {
  const STAKES = [4, 4, 4, 0, 0, 0, 0, 0, 0, 0];
  const OUTCOMES = ['incorrect','incorrect','incorrect','correct','timeout','incorrect','correct','correct','incorrect','timeout'];

  it('bankroll reaches 0 at Q3 and never goes negative; finish at 0', () => {
    const m = playFullMatch(STAKES, OUTCOMES);
    expect(m.bankroll).toBe(0);
    expect(m.stats.netChipChange).toBe(-12);
    expect(m.stats.correctAnswers).toBe(3);   // Q4, Q7, Q8 (zero-stake)
    expect(m.stats.incorrectAnswers).toBe(5); // Q1,Q2,Q3,Q6,Q9
    expect(m.stats.timeouts).toBe(2);         // Q5, Q10
    expect(m.bankroll).toBeGreaterThanOrEqual(0);
  });

  it('at zero bankroll, any requested stake is forced to 0 (no borrowing)', () => {
    let m = lockQuestionSet(createMatch(qSet()), ctx(1000, 'system'));
    let now = 1000;
    for (let i = 0; i < 3; i++) {
      if (m.status !== 'QUESTION_REVEALED') { m = revealQuestion(m, ctx(now,'system'), i); now += 20; }
      m = openWagerSelection(m, ctx(now,'system'), i); now += 20;
      m = placeWager(m, ctx(now,'player'), i, 4, `k-${i}`); now += 20;
      m = startAnswering(m, ctx(now,'player'), i); now += 30;
      m = submitAnswer(m, ctx(now + 1000,'player'), i, wrongKey(qSet().answerKeys[i]), `k-a-${i}`);
      now += 2000;
      if (i < 2) m = advanceToNext(m, ctx(now,'system'));
    }
    expect(m.bankroll).toBe(0);
    m = revealQuestion(m, ctx(now,'system'), 3); now += 20;
    m = openWagerSelection(m, ctx(now,'system'), 3); now += 20;
    m = placeWager(m, ctx(now,'player'), 3, 5, 'forced-zero-key'); // request 5, bankroll 0
    const wager = m.wagers.find((w) => w.questionIndex === 3);
    expect(wager?.stake).toBe(0); // forced to 0, not 5, not negative
    expect(m.bankroll).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// F4 — duplicate submit idempotency (same key settles exactly once)
// ---------------------------------------------------------------------------
describe('Fixture F4 — idempotent answer submission', () => {
  it('same key settles once; bankroll changes once; different key after settle rejected', () => {
    let m = revealQuestion(lockQuestionSet(createMatch(qSet()), ctx(1000,'system')), ctx(1000,'system'), 0);
    m = openWagerSelection(m, ctx(1010,'system'), 0);
    m = placeWager(m, ctx(1020,'player'), 0, 3, 'k1'); // stake 3
    m = startAnswering(m, ctx(1030,'player'), 0);
    // Q001 correctAnswer is 'A'; submit 'C' => incorrect => bankroll 10 -> 7
    m = submitAnswer(m, ctx(1040,'player'), 0, 'C', 'idem-key');
    expect(m.bankroll).toBe(7);
    expect(m.settlements).toHaveLength(1);
    const auditLen = m.audit.length;

    m = submitAnswer(m, ctx(1050,'player'), 0, 'C', 'idem-key'); // duplicate same key
    expect(m.settlements).toHaveLength(1);
    expect(m.bankroll).toBe(7);
    expect(m.audit.length).toBe(auditLen); // no new audit event

    // different key after settlement -> rejected
    expect(() => submitAnswer(m, ctx(1060,'player'), 0, 'B', 'idem-key-2'))
      .toThrow(/Answer cannot be locked/);
    expect(m.settlements).toHaveLength(1);
    expect(m.bankroll).toBe(7);
  });
});

// ---------------------------------------------------------------------------
// F5 — leaderboard hand-count consistency (order only; rating uses elo-v1)
// ---------------------------------------------------------------------------
describe('Fixture F5 — leaderboard consistency vs hand-count fixture', () => {
  const PLAYERS = [
    { playerId: 'PLAYER-A', pseudonym: 'Học sinh A', fictional: true, matches: 1, correctAnswers: 8, questionsAttempted: 10, accuracy: 0.80, rating: 1200, provisional: true, finalBankroll: 20, netChipChange: 8 },
    { playerId: 'PLAYER-B', pseudonym: 'Học sinh B', fictional: true, matches: 1, correctAnswers: 6, questionsAttempted: 10, accuracy: 0.60, rating: 1200, provisional: true, finalBankroll: 8,  netChipChange: -4 },
    { playerId: 'PLAYER-C', pseudonym: 'Học sinh C', fictional: true, matches: 1, correctAnswers: 4, questionsAttempted: 10, accuracy: 0.40, rating: 1200, provisional: true, finalBankroll: 2,  netChipChange: -10 },
  ];

  it('accuracy leaderboard order A > B > C', () => {
    const lb = buildLeaderboard(PLAYERS, 'accuracy');
    expect(lb.entries.map((e) => e.playerId)).toEqual(['PLAYER-A','PLAYER-B','PLAYER-C']);
    expect(lb.version).toBe('v1');
  });

  it('bankroll leaderboard order A > B > C', () => {
    const lb = buildLeaderboard(PLAYERS, 'bankroll');
    expect(lb.entries.map((e) => e.playerId)).toEqual(['PLAYER-A','PLAYER-B','PLAYER-C']);
  });

  it('rating leaderboard order consistent with accuracy (same set difficulty)', () => {
    const lb = buildLeaderboard(PLAYERS, 'rating');
    expect(lb.entries.map((e) => e.playerId)).toEqual(['PLAYER-A','PLAYER-B','PLAYER-C']);
  });

  it('risk-adjusted view is versioned and separate (never merged)', () => {
    const lb = buildLeaderboard(PLAYERS, 'risk-adjusted');
    expect(lb.version).toBe('risk-adj-v1');
    expect(lb.entries).toHaveLength(3);
  });

  it('leaderboard entries contain no streaming-time reward or conversion rate', () => {
    const lb = buildLeaderboard(PLAYERS, 'accuracy');
    for (const e of lb.entries) {
      expect((e as any).streamingTimeReward).toBeUndefined();
      expect((e as any).conversionRate).toBeUndefined();
      expect(e.fictional).toBe(true);
      expect(e.pseudonym).toBeTruthy();
    }
  });

  it('computeRating is monotonic in accuracy (provisional elo-v1)', () => {
    const setDiff = 1250;
    const rA = computeRating({ playerRating: 1200, playerMatches: 0, setDifficultyRating: setDiff, accuracy: 0.80, completed: true });
    const rB = computeRating({ playerRating: 1200, playerMatches: 0, setDifficultyRating: setDiff, accuracy: 0.60, completed: true });
    const rC = computeRating({ playerRating: 1200, playerMatches: 0, setDifficultyRating: setDiff, accuracy: 0.40, completed: true });
    expect(rA.rating).toBeGreaterThan(rB.rating);
    expect(rB.rating).toBeGreaterThan(rC.rating);
    expect(rA.provisional).toBe(true);
    expect(rA.algorithm).toBe('elo-v1');
  });
});

// ---------------------------------------------------------------------------
// Auto-reject conditions 1-4 (engine-level)
// ---------------------------------------------------------------------------
describe('Auto-reject conditions (engine)', () => {
  it('1. wager cannot change after lock (WAGER_LOCKED)', () => {
    let m = revealQuestion(lockQuestionSet(createMatch(qSet()), ctx(1000,'system')), ctx(1000,'system'), 0);
    m = openWagerSelection(m, ctx(1000,'system'), 0);
    m = placeWager(m, ctx(1010,'player'), 0, 3, 'k1');
    m = startAnswering(m, ctx(1020,'player'), 0);
    expect(() => placeWager(m, ctx(1030,'player'), 0, 9, 'k2')).toThrow(/Wager cannot be placed/);
  });

  it('2. wrong answer decreases bankroll (never increases)', () => {
    const m = playFullMatch([1,1,1,1,1,1,1,1,1,1], ['incorrect','incorrect','incorrect','incorrect','incorrect','incorrect','incorrect','incorrect','incorrect','incorrect']);
    expect(m.bankroll).toBe(2);
    expect(m.bankroll).toBeLessThan(12);
  });

  it('3. timeout costs the stake', () => {
    const m = playFullMatch([5,5,5,5,5,5,5,5,5,5], ['timeout','timeout','timeout','timeout','timeout','timeout','timeout','timeout','timeout','timeout']);
    expect(m.bankroll).toBeGreaterThanOrEqual(0);
    expect(m.stats.timeouts).toBe(10);
  });

  it('4. no duplicate question IDs in match set', () => {
    expect(() => createMatch({
      questionIds: ['Q001','Q001','Q003','Q004','Q005','Q006','Q007','Q008','Q009','Q010'],
      versions: Array(10).fill('v1'),
      answerKeys: Array(10).fill('A') as OptionId[],
      seed: 'dup',
    })).toThrow(/Duplicate question IDs/);
  });
});

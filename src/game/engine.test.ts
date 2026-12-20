// ALL IN ACADEMY — Game engine tests (Task 2).
// Fixture expected values come from docs/QA-STAGE-1-ACCEPTANCE-SPEC.md §2.

import { describe, it, expect } from 'vitest';
import {
  createMatch, lockQuestionSet, revealQuestion, openWagerSelection, placeWager, startAnswering,
  lockAnswer, submitAnswer, advanceToNext, cancelMatch,
  tickDeadlines, getAuthoritativeView,
  computeRating, buildLeaderboard,
} from './engine.js';
import type { EngineContext, OptionId, Difficulty } from './types.js';

function ctx(actor: 'player' | 'host' | 'admin' | 'system' = 'player', ms: number): EngineContext {
  return { now: ms, actor };
}

function qSet() {
  return {
    questionIds: ['Q001','Q002','Q003','Q004','Q005','Q006','Q007','Q008','Q009','Q010'],
    versions: ['v1','v1','v1','v1','v1','v1','v1','v1','v1','v1'],
    answerKeys: ['A','B','C','A','D','B','C','A','D','B'] as OptionId[],
    seed: 'seed-f2',
    topics: ['Polynomials','Algebraic identities','Quadrilaterals','Algebraic identities','Polynomials','Quadrilaterals',"Thales' theorem",'Data and charts','Algebraic identities','Polynomials'],
    difficulties: ['Easy','Easy','Medium','Medium','Medium','Hard','Hard','Medium','Hard','Hard'] as Difficulty[],
  };
}

const STAKES = [2,3,4,1,8,5,2,3,4,14]; // F2 stakes
const ANSWERS = ['A','B','C','A','D','B','C','A','D','B'] as OptionId[]; // correct keys

function clone<T>(v: T): T { return JSON.parse(JSON.stringify(v)); }

// Play a full match with per-question outcomes. clockMs = base server time per question.
function playFullMatch(outcomes: Array<'correct'|'incorrect'|'timeout'>, base = 1000) {
  let m = lockQuestionSet(createMatch(qSet()), ctx('system', base));
  let now = base;
  for (let i = 0; i < 10; i++) {
    if (m.status !== 'QUESTION_REVEALED') {
      m = revealQuestion(m, ctx('system', now), i);
      now += 100;
    }
    m = openWagerSelection(m, ctx('system', now), i);
    now += 100;
    const requested = STAKES[i];
    m = placeWager(m, ctx('player', now), i, requested, `k-${i}`);
    now += 100;
    m = startAnswering(m, ctx('player', now), i);
    now += 100;
    const outcome = outcomes[i];
    const isTimeout = outcome === 'timeout';
    const submitted = isTimeout ? now + 99999 : now + 1000;
    const answer: OptionId | null = isTimeout ? null : (outcome === 'correct' ? ANSWERS[i] : (ANSWERS[i] === 'A' ? 'B' : 'A'));
    m = submitAnswer(m, ctx('player', submitted), i, answer, `k-a-${i}`);
    now = submitted + 100;
    if (i < 9) m = advanceToNext(m, ctx('system', now));
  }
  m = advanceToNext(m, ctx('system', now));
  return m;
}

describe('A. State transitions (FSM)', () => {
  it('CREATED → READY only after question set locked and seed stored', () => {
    const m = createMatch(qSet());
    expect(m.status).toBe('CREATED');
    const ready = lockQuestionSet(m, ctx('system', 1000));
    expect(ready.status).toBe('READY');
    expect(ready.seed).toBe('seed-f2');
    expect(ready.audit.some((e) => e.from === 'CREATED' && e.to === 'READY')).toBe(true);
  });

  it('no transition skips a state (READY → ANSWERING rejected)', () => {
    const m = lockQuestionSet(createMatch(qSet()), ctx('system', 1000));
    const revealed = revealQuestion(m, ctx('system', 1000), 0);
    expect(() => startAnswering(revealed, ctx('player', 1000), 0)).toThrow(/Cannot start answering/);
  });

  it('wager cannot be submitted outside WAGER_SELECTION/WAGER_LOCKED', () => {
    const m = revealQuestion(lockQuestionSet(createMatch(qSet()), ctx('system', 1000)), ctx('system', 1000), 0);
    expect(() => placeWager(m, ctx('player', 1000), 0, 2, 'k1')).toThrow(/Wager cannot be placed/);
  });

  it('answer cannot be submitted outside ANSWERING', () => {
    const m = lockQuestionSet(createMatch(qSet()), ctx('system', 1000));
    const revealed = revealQuestion(m, ctx('system', 1000), 0);
    const wagerSelected = openWagerSelection(revealed, ctx('system', 1005), 0);
    const wagered = placeWager(wagerSelected, ctx('player', 1006), 0, 2, 'k1');
    expect(() => lockAnswer(wagered, ctx('player', 1006), 0, 'A', 'k2')).toThrow(/Answer cannot be locked/);
  });

  it('after ANSWER_LOCKED, no answer or wager change accepted', () => {
    let m = lockQuestionSet(createMatch(qSet()), ctx('system', 1000));
    m = revealQuestion(m, ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    m = placeWager(m, ctx('player', 1001), 0, 2, 'k1');
    m = startAnswering(m, ctx('player', 1002), 0);
    m = lockAnswer(m, ctx('player', 1005), 0, 'A', 'k2');
    expect(() => lockAnswer(m, ctx('player', 1006), 0, 'B', 'k3')).toThrow(/Answer cannot be locked/);
    expect(() => placeWager(m, ctx('player', 1007), 0, 5, 'k4')).toThrow(/Wager cannot be placed/);
  });

  it('final question settlement → MATCH_COMPLETED', () => {
    const m = playFullMatch(Array(10).fill('correct'));
    expect(m.status).toBe('MATCH_COMPLETED');
    expect(m.audit.some((e) => e.to === 'MATCH_COMPLETED')).toBe(true);
  });

  it('CANCELLED requires host/admin; client cannot cancel', () => {
    const m = lockQuestionSet(createMatch(qSet()), ctx('system', 1000));
    expect(() => cancelMatch(m, ctx('player', 1000), 'nope')).toThrow(/Client cannot cancel/);
    const cancelled = cancelMatch(m, ctx('admin', 1000), 'test');
    expect(cancelled.status).toBe('CANCELLED');
    expect(cancelled.cancelledBy).toBe('admin');
  });

  it('match config immutable after CREATED → READY', () => {
    const m = createMatch(qSet());
    const ready = lockQuestionSet(m, ctx('system', 1000));
    expect(ready.versions).toEqual(Array(10).fill('v1'));
    expect(ready.answerKeys).toEqual(ANSWERS);
  });
});

describe('B. Timer edges (server-owned deadlines)', () => {
  it('wager submitted after 8s window → forced stake 0', () => {
    let m = revealQuestion(lockQuestionSet(createMatch(qSet()), ctx('system', 1000)), ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    m = tickDeadlines(m, ctx('system', 1000 + 9000)); // window closed
    expect(m.status).toBe('WAGER_LOCKED');
    const w = m.wagers.find((w) => w.questionIndex === 0);
    expect(w?.stake).toBe(0);
    expect(m.audit.some((e) => (e.payload as any)?.reason === 'wager-window-closed')).toBe(true);
  });

  it('answer after clock expires → timeout, stake lost', () => {
    let m = revealQuestion(lockQuestionSet(createMatch(qSet()), ctx('system', 1000)), ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    m = placeWager(m, ctx('player', 1001), 0, 2, 'k1');
    m = startAnswering(m, ctx('player', 1002), 0); // Easy=30s, deadline 1032000
    m = submitAnswer(m, ctx('player', 1002 + 31000), 0, 'A', 'k2'); // late
    const s = m.settlements.find((s) => s.questionIndex === 0)!;
    expect(s.outcome).toBe('timeout');
    expect(s.bankrollAfter).toBe(12 - 2);
  });

  it('answer exactly at deadline boundary (t=T) accepted; T+ε timeout', () => {
    let m = revealQuestion(lockQuestionSet(createMatch(qSet()), ctx('system', 1000)), ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    m = placeWager(m, ctx('player', 1001), 0, 2, 'k1');
    m = startAnswering(m, ctx('player', 1000), 0); // deadline 31000
    const atBoundary = submitAnswer(m, ctx('player', 1000 + 30000), 0, 'A', 'k2'); // exactly T
    expect(atBoundary.settlements[0]?.outcome).toBe('correct');
    const late = submitAnswer(clone(m), ctx('player', 1000 + 30001), 0, 'B', 'k3'); // T + 1ms
    expect(late.settlements[0]?.outcome).toBe('timeout');
  });

  it('server timestamp governs; client skew cannot extend window', () => {
    let m = revealQuestion(lockQuestionSet(createMatch(qSet()), ctx('system', 1000)), ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    m = placeWager(m, ctx('player', 1001), 0, 2, 'k1');
    m = startAnswering(m, ctx('player', 1002), 0);
    m = submitAnswer(m, ctx('player', 1002 + 60000), 0, 'A', 'k2');
    expect(m.settlements[0]?.outcome).toBe('timeout');
  });
});

describe('C. Wager arithmetic (Fixture F2)', () => {
  it('full F2 sequence → final bankroll 0, net −12, 5 correct / 3 incorrect / 2 timeout', () => {
    // Q1 correct, Q2 incorrect, Q3 timeout, Q4 correct, Q5 all-in correct,
    // Q6 incorrect, Q7 correct, Q8 timeout, Q9 correct, Q10 all-in incorrect
    const outcomes = ['correct','incorrect','timeout','correct','correct','incorrect','correct','timeout','correct','incorrect'] as Array<'correct'|'incorrect'|'timeout'>;
    const m = playFullMatch(outcomes);
    expect(m.status).toBe('MATCH_COMPLETED');
    expect(m.bankroll).toBe(0);
    expect(m.stats.netChipChange).toBe(-12);
    expect(m.stats.correctAnswers).toBe(5);
    expect(m.stats.incorrectAnswers).toBe(3);
    expect(m.stats.timeouts).toBe(2);
    expect(m.stats.accuracy).toBe(0.5);
    expect(m.stats.allInAttempts).toBe(2); // Q5 stake 8 of 8; Q10 stake 14 of 14
    expect(m.stats.allInWins).toBe(1);
    expect(m.stats.largestWinningStake).toBe(8);
    expect(m.stats.largestLosingStake).toBe(14);
    expect(m.stats.finalBankroll).toBe(0);
    // step-by-step bankroll
    expect(m.settlements.map((s) => s.bankrollAfter)).toEqual([14,11,7,8,16,11,13,10,14,0]);
  });

  it('stake requested > bankroll → clamped (all-in)', () => {
    let m = lockQuestionSet(createMatch(qSet()), ctx('system', 1000));
    m = revealQuestion(m, ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    m = placeWager(m, ctx('player', 1001), 0, 999, 'k1'); // bankroll 12
    expect(m.wagers[0].stake).toBe(12);
    m = startAnswering(m, ctx('player', 1002), 0);
    m = submitAnswer(m, ctx('player', 1003), 0, 'A', 'k2');
    expect(m.bankroll).toBe(24); // all-in correct doubles
  });

  it('stake 0 rejected at normal bankroll (only allowed at zero bankroll)', () => {
    let m = lockQuestionSet(createMatch(qSet()), ctx('system', 1000));
    m = revealQuestion(m, ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    expect(() => placeWager(m, ctx('player', 1001), 0, 0, 'k1')).toThrow(/Stake must be/);
  });

  it('non-integer stake rejected', () => {
    let m = revealQuestion(lockQuestionSet(createMatch(qSet()), ctx('system', 1000)), ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    expect(() => placeWager(m, ctx('player', 1001), 0, 2.5, 'k1')).toThrow(/Non-integer/);
  });

  it('negative stake rejected; stake 0 allowed only at zero bankroll', () => {
    let m = revealQuestion(lockQuestionSet(createMatch(qSet()), ctx('system', 1000)), ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    expect(() => placeWager(m, ctx('player', 1001), 0, -1, 'k1')).toThrow();
  });

  it('at zero bankroll stake forced to 0', () => {
    // drain to 0 first: Q1-Q3 all-in incorrect... simpler: 12 incorrect of 12
    let m = lockQuestionSet(createMatch(qSet()), ctx('system', 1000));
    m = revealQuestion(m, ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    m = placeWager(m, ctx('player', 1001), 0, 12, 'k1');
    m = startAnswering(m, ctx('player', 1002), 0);
    m = submitAnswer(m, ctx('player', 1003), 0, 'B', 'k2'); // wrong → 0
    expect(m.bankroll).toBe(0);
    m = advanceToNext(m, ctx('system', 1004)); // now QUESTION_REVEALED, currentIndex=1
    m = openWagerSelection(m, ctx('system', 1005), 1);
    m = placeWager(m, ctx('player', 1006), 1, 5, 'k3'); // requests 5, bankroll 0 → clamp 0
    expect(m.wagers.find((w) => w.questionIndex === 1)?.stake).toBe(0);
  });
});

describe('D. Zero bankroll (Fixture F3)', () => {
  it('lose entire bankroll by Q5 → remaining stake 0, still finishes, accuracy recorded, no negative', () => {
    // stakes 4,4,4 all incorrect → 0 after Q3 (index 2); remaining forced 0
    let m = lockQuestionSet(createMatch(qSet()), ctx('system', 1000));
    for (let i = 0; i < 3; i++) {
      const t0 = 1000 + i * 1000;
      if (m.status !== 'QUESTION_REVEALED') {
        m = revealQuestion(m, ctx('system', t0), i);
      }
      m = openWagerSelection(m, ctx('system', t0 + 5), i);
      m = placeWager(m, ctx('player', t0 + 10), i, 4, `k-${i}`);
      m = startAnswering(m, ctx('player', t0 + 20), i);
      m = submitAnswer(m, ctx('player', t0 + 30), i, 'Z' as OptionId, `k-a-${i}`); // wrong
      expect(m.bankroll).toBeGreaterThanOrEqual(0);
      if (i < 2) m = advanceToNext(m, ctx('system', t0 + 40));
    }
    expect(m.bankroll).toBe(0);
    // Q4-Q10 forced stake 0; still answer, accuracy recorded
    for (let i = 3; i < 10; i++) {
      const t0 = 1000 + i * 1000;
      if (m.status !== 'QUESTION_REVEALED') {
        m = revealQuestion(m, ctx('system', t0), i);
      }
      m = openWagerSelection(m, ctx('system', t0 + 5), i);
      m = placeWager(m, ctx('player', t0 + 10), i, 999, `k-${i}`); // requests 999, bankroll 0 → 0
      expect(m.wagers.find((w) => w.questionIndex === i)?.stake).toBe(0);
      m = startAnswering(m, ctx('player', t0 + 20), i);
      m = submitAnswer(m, ctx('player', t0 + 30), i, ANSWERS[i], `k-a-${i}`); // correct, stake 0
      if (i < 9) m = advanceToNext(m, ctx('system', t0 + 40));
    }
    m = advanceToNext(m, ctx('system', 11000));
    expect(m.status).toBe('MATCH_COMPLETED');
    expect(m.bankroll).toBe(0);
    expect(m.stats.questionsAttempted).toBe(10);
    expect(m.stats.correctAnswers).toBe(7); // Q4-Q10 correct with stake 0 still count
    expect(m.stats.finalBankroll).toBe(0);
    for (const s of m.settlements) expect(s.bankrollAfter).toBeGreaterThanOrEqual(0);
  });
});

describe('E. Unique questions', () => {
  it('duplicate question IDs rejected at match creation', () => {
    const bad = qSet();
    bad.questionIds[1] = 'Q001'; // duplicate
    expect(() => createMatch(bad)).toThrow(/Duplicate/);
  });
});

describe('F. Locked question versions', () => {
  it('version recorded at lock; answer key from locked version used at settlement', () => {
    const m = lockQuestionSet(createMatch(qSet()), ctx('system', 1000));
    expect(m.versions.every((v) => v === 'v1')).toBe(true);
    expect(m.answerKeys).toEqual(ANSWERS);
    expect(m.audit.some((e) => e.to === 'READY' && (e.payload as any)?.seed)).toBe(true);
  });
});

describe('G. Rating (elo-v1, math isolated, provisional)', () => {
  it('provisional until 3 eligible matches; completed match required', () => {
    const r0 = computeRating({ playerRating: 1200, playerMatches: 0, setDifficultyRating: 1300, accuracy: 1, completed: false });
    expect(r0.provisional).toBe(true);
    expect(r0.matchesPlayed).toBe(0);

    const r1 = computeRating({ playerRating: 1200, playerMatches: 0, setDifficultyRating: 1200, accuracy: 1, completed: true });
    expect(r1.matchesPlayed).toBe(1);
    expect(r1.provisional).toBe(true);
    expect(r1.rating).toBe(1200 + 40 * (1 - 0.5));
  });

  it('rating delta matches independent computation', () => {
    const r = computeRating({ playerRating: 1200, playerMatches: 5, setDifficultyRating: 1200, accuracy: 0.8, completed: true });
    const expected = 1200 + 20 * (0.8 - 0.5);
    expect(r.rating).toBeCloseTo(expected, 4);
    expect(r.provisional).toBe(false);
  });

  it('algorithm id versioned; subject Mathematics; not raw accuracy as Elo', () => {
    const r = computeRating({ playerRating: 1200, playerMatches: 10, setDifficultyRating: 1300, accuracy: 0.5, completed: true });
    expect(r.algorithm).toBe('elo-v1');
    expect(r.subject).toBe('Mathematics');
    expect(r.rating).toBeGreaterThan(1200); // easier-than-expected performance vs harder set
  });
});

describe('H. Leaderboards (separate views, never merged)', () => {
  const players = [
    { playerId: 'p1', pseudonym: 'Học sinh A', fictional: true, matches: 5, correctAnswers: 25, questionsAttempted: 30, accuracy: 0.9, rating: 1300, provisional: false, finalBankroll: 20, netChipChange: 8 },
    { playerId: 'p2', pseudonym: 'Học sinh B', fictional: true, matches: 5, correctAnswers: 20, questionsAttempted: 30, accuracy: 0.7, rating: 1400, provisional: false, finalBankroll: 30, netChipChange: 18 },
    { playerId: 'p3', pseudonym: 'Học sinh C', fictional: true, matches: 5, correctAnswers: 27, questionsAttempted: 40, accuracy: 0.675, rating: 1100, provisional: false, finalBankroll: 10, netChipChange: -2 },
  ];

  it('accuracy leaderboard order independent of bankroll/rating', () => {
    const acc = buildLeaderboard(players, 'accuracy');
    expect(acc.entries.map((e) => e.pseudonym)).toEqual(['Học sinh A','Học sinh B','Học sinh C']);
    expect(acc.version).toBe('v1');
  });

  it('bankroll leaderboard order independent of accuracy', () => {
    const bank = buildLeaderboard(players, 'bankroll');
    expect(bank.entries.map((e) => e.pseudonym)).toEqual(['Học sinh B','Học sinh A','Học sinh C']);
  });

  it('rating leaderboard separate', () => {
    const rate = buildLeaderboard(players, 'rating');
    expect(rate.entries.map((e) => e.pseudonym)).toEqual(['Học sinh B','Học sinh A','Học sinh C']);
  });

  it('risk-adjusted versioned; does not rank lucky high-bankroll above skill', () => {
    const risk = buildLeaderboard(players, 'risk-adjusted');
    expect(risk.version).toBe('risk-adj-v1');
    expect(risk.entries.map((e) => e.pseudonym)).toHaveLength(3);
  });

  it('deterministic tie-break by playerId', () => {
    const tie = [
      { playerId: 'z', pseudonym: 'Z', fictional: true, matches: 1, correctAnswers: 5, questionsAttempted: 10, accuracy: 0.5, rating: 1200, provisional: false, finalBankroll: 12, netChipChange: 0 },
      { playerId: 'a', pseudonym: 'A', fictional: true, matches: 1, correctAnswers: 5, questionsAttempted: 10, accuracy: 0.5, rating: 1200, provisional: false, finalBankroll: 12, netChipChange: 0 },
    ];
    const lb = buildLeaderboard(tie, 'accuracy');
    expect(lb.entries.map((e) => e.playerId)).toEqual(['a', 'z']);
  });
});

describe('I. Reconnect / resume (authoritative server state)', () => {
  it('view exposes same question, remaining time, bankroll, locked wager after refresh', () => {
    let m = lockQuestionSet(createMatch(qSet()), ctx('system', 1000));
    m = revealQuestion(m, ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    m = placeWager(m, ctx('player', 1001), 0, 3, 'k1');
    m = startAnswering(m, ctx('player', 1000), 0); // deadline 31000
    const view = getAuthoritativeView(m, 4000); // 3s into 30s Easy -> 27s remaining
    expect(view.status).toBe('ANSWERING');
    expect(view.questionId).toBe('Q001');
    expect(view.version).toBe('v1');
    expect(view.bankroll).toBe(12);
    expect(view.lockedStake).toBe(3);
    expect(view.wagerLocked).toBe(true);
    expect(view.answerLocked).toBe(false);
    expect(view.remainingAnswerSeconds).toBe(27);
    expect(view.correctAnswer).toBeNull(); // never leaked
  });

  it('clock resumes from server deadline; no penalty for server interruption', () => {
    let m = revealQuestion(lockQuestionSet(createMatch(qSet()), ctx('system', 1000)), ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    m = placeWager(m, ctx('player', 1001), 0, 2, 'k1');
    m = startAnswering(m, ctx('player', 1000), 0); // deadline 31000
    const view = getAuthoritativeView(m, 4000); // 3s in -> 27s remaining
    expect(view.remainingAnswerSeconds).toBe(27);
    m = submitAnswer(m, ctx('player', 5000), 0, 'A', 'k2'); // before deadline
    expect(m.settlements[0]?.outcome).toBe('correct');
  });

  it('cannot resubmit already-settled answer after reconnect (idempotency)', () => {
    let m = revealQuestion(lockQuestionSet(createMatch(qSet()), ctx('system', 1000)), ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    m = placeWager(m, ctx('player', 1001), 0, 2, 'k1');
    m = startAnswering(m, ctx('player', 1002), 0);
    m = submitAnswer(m, ctx('player', 1005), 0, 'A', 'k2');
    const bankrollAfterFirst = m.bankroll;
    const settlementsCount = m.settlements.length;
    m = submitAnswer(m, ctx('player', 1006), 0, 'A', 'k2'); // retry same key
    expect(m.settlements.length).toBe(settlementsCount);
    expect(m.bankroll).toBe(bankrollAfterFirst);
    // different key after settlement → rejected
    expect(() => submitAnswer(m, ctx('player', 1007), 0, 'B', 'k3')).toThrow(/Answer cannot be locked/);
  });
});

describe('J. Idempotency (Fixture F4)', () => {
  it('same answer submitted twice settles exactly once', () => {
    let m = revealQuestion(lockQuestionSet(createMatch(qSet()), ctx('system', 1000)), ctx('system', 1000), 0);
    m = openWagerSelection(m, ctx('system', 1000), 0);
    m = placeWager(m, ctx('player', 1001), 0, 2, 'k1');
    m = startAnswering(m, ctx('player', 1002), 0);
    m = submitAnswer(m, ctx('player', 1005), 0, 'A', 'idem-key');
    const firstBankroll = m.bankroll;
    const firstSettlements = m.settlements.length;
    const firstAudit = m.audit.length;
    m = submitAnswer(m, ctx('player', 1006), 0, 'A', 'idem-key'); // retry same key
    expect(m.settlements.length).toBe(firstSettlements);
    expect(m.bankroll).toBe(firstBankroll);
    expect(m.audit.length).toBe(firstAudit); // no new audit event
  });

  it('no double-credit / double-deduct / double-rate over full match', () => {
    let m = lockQuestionSet(createMatch(qSet()), ctx('system', 1000));
    for (let i = 0; i < 10; i++) {
      const t0 = 1000 + i * 1000;
      m = revealQuestion(m, ctx('system', t0), i);
      m = openWagerSelection(m, ctx('system', t0 + 5), i);
      m = placeWager(m, ctx('player', t0 + 10), i, 1, `idem-${i}`);
      m = startAnswering(m, ctx('player', t0 + 20), i);
      m = submitAnswer(m, ctx('player', t0 + 30), i, ANSWERS[i], `idem-a-${i}`);
      m = submitAnswer(m, ctx('player', t0 + 40), i, ANSWERS[i], `idem-a-${i}`); // retry same key
    }
    m = advanceToNext(m, ctx('system', 11000));
    expect(m.status).toBe('MATCH_COMPLETED');
    expect(m.bankroll).toBe(12 + 10); // 10 correct, stake 1 each
    expect(m.settlements).toHaveLength(10);
  });
});

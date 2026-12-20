// ALL IN ACADEMY — Pure match engine (Stage 1).
// Single source of truth for FSM, wagers, settlement, rating, leaderboards.
// The UI reads results; it cannot mutate match rules.
// All timestamps are server timestamps (ms). The engine receives `now` from
// the authoritative clock — client local time is never trusted.

import type {
  Match, MatchStatus, AuditEvent,
  MatchStats, RatingSnapshot, LeaderboardView, LeaderboardEntry,
  EngineContext, Difficulty, OptionId, AnswerOutcome, MatchQuestion,
} from './types.js';
import {
  ANSWER_TIME_BY_DIFFICULTY, WAGER_WINDOW_SECONDS, STARTING_BANKROLL,
  QUESTIONS_PER_MATCH,
} from './types.js';

const ELO_INITIAL = 1200;
const ELO_K_PROVISIONAL = 40;
const ELO_K_ESTABLISHED = 20;
const PROVISIONAL_MATCH_THRESHOLD = 3;
const DIFFICULTY_RATING: Record<Difficulty, number> = { Easy: 1100, Medium: 1300, Hard: 1500 };
const RISK_ADJ_VERSION = 'risk-adj-v1';
const RATING_ALGORITHM = 'elo-v1';

let counter = 0;
function nextId(): string { return `aia-${Date.now()}-${++counter}`; }

function auditEvent(from: MatchStatus | null, to: MatchStatus, actor: string, payload: unknown): AuditEvent {
  return { id: nextId(), matchId: '', from, to, actor: actor as any, timestamp: Date.now(), payload };
}

function conflict(_match: Match, code: EngineErrorCode, message: string): Error {
  const e = new Error(message) as Error & { code: EngineErrorCode; status: number };
  e.code = code; e.status = 409;
  return e;
}

function engineError(code: EngineErrorCode, message: string, status: number): Error {
  const e = new Error(message) as Error & { code: EngineErrorCode; status: number };
  e.code = code; e.status = status;
  return e;
}

export type EngineErrorCode =
  | 'INVALID_TRANSITION' | 'WINDOW_CLOSED' | 'INVALID_STAKE' | 'ALREADY_SETTLED'
  | 'MATCH_FINAL' | 'POOL_INSUFFICIENT' | 'DUPLICATE_QUESTION' | 'FORBIDDEN';

function cloneMatch(match: Match): Match {
  return JSON.parse(JSON.stringify(match)) as Match;
}

function emptyStats(startingBankroll: number): MatchStats {
  return {
    questionsAttempted: 0, correctAnswers: 0, incorrectAnswers: 0, timeouts: 0,
    accuracy: 0, averageAnswerSeconds: null,
    startingBankroll, finalBankroll: startingBankroll, netChipChange: 0,
    largestWinningStake: 0, largestLosingStake: 0,
    allInAttempts: 0, allInWins: 0, topicAccuracy: {},
  };
}

// ---------------------------------------------------------------------------
// Match lifecycle
// ---------------------------------------------------------------------------

export function createMatch(params: {
  id?: string;
  questionIds: string[];
  versions: string[];
  answerKeys: OptionId[];
  seed: string;
  bankroll?: number;
  topics?: string[];
  difficulties?: Difficulty[];
}): Match {
  const { questionIds, versions, answerKeys, seed } = params;
  if (questionIds.length !== QUESTIONS_PER_MATCH) {
    throw engineError('POOL_INSUFFICIENT', `Match must have exactly ${QUESTIONS_PER_MATCH} questions`, 400);
  }
  if (new Set(questionIds).size !== questionIds.length) {
    throw engineError('DUPLICATE_QUESTION', 'Duplicate question IDs in match set', 400);
  }
  if (versions.length !== questionIds.length || answerKeys.length !== questionIds.length) {
    throw engineError('POOL_INSUFFICIENT', 'Versions and answer keys must parallel questionIds', 400);
  }

  const bankroll = params.bankroll ?? STARTING_BANKROLL;
  const now = Date.now();
  const topics = params.topics ?? questionIds.map(() => '');
  const difficulties = params.difficulties ?? questionIds.map(() => 'Medium' as Difficulty);

  const questions: MatchQuestion[] = questionIds.map((qid, i) => ({
    questionId: qid, version: versions[i], correctAnswer: answerKeys[i],
    expectedTimeSeconds: ANSWER_TIME_BY_DIFFICULTY[difficulties[i]],
    order: i, difficulty: difficulties[i], topic: topics[i],
  }));

  return {
    id: params.id ?? nextId(),
    subject: 'Mathematics',
    status: 'CREATED',
    bankroll,
    seed,
    questionIds: [...questionIds],
    versions: [...versions],
    answerKeys: [...answerKeys],
    currentIndex: 0,
    questions,
    wagers: [],
    answers: [],
    settlements: [],
    deadlines: {},
    questionStartedAt: {},
    createdAt: now, updatedAt: now,
    cancelledReason: null, cancelledBy: null,
    audit: [],
    rating: undefined,
    stats: emptyStats(bankroll),
    invalidated: false, invalidatedAt: null, invalidatedBy: null,
  };
}

export function lockQuestionSet(match: Match, ctx: EngineContext): Match {
  if (match.status !== 'CREATED') throw conflict(match, 'INVALID_TRANSITION', `Cannot lock set from ${match.status}`);
  if (new Set(match.questionIds).size !== match.questionIds.length) {
    throw engineError('DUPLICATE_QUESTION', 'Duplicate question IDs in locked set', 400);
  }
  const next = cloneMatch(match);
  next.status = 'READY';
  next.updatedAt = ctx.now;
  next.audit.push(auditEvent('CREATED', 'READY', ctx.actor, { seed: next.seed, questionIds: next.questionIds, versions: next.versions }));
  return next;
}

export function revealQuestion(match: Match, ctx: EngineContext, questionIndex: number): Match {
  const from = match.status;
  if (from !== 'READY' && from !== 'QUESTION_SETTLED') throw conflict(match, 'INVALID_TRANSITION', `Cannot reveal from ${from}`);
  if (questionIndex < 0 || questionIndex >= match.questionIds.length) {
    throw engineError('POOL_INSUFFICIENT', 'Question index out of range', 400);
  }
  if (from === 'READY' && questionIndex !== 0) throw conflict(match, 'INVALID_TRANSITION', 'First question must be index 0');
  if (from === 'QUESTION_SETTLED' && questionIndex !== match.currentIndex + 1) {
    throw conflict(match, 'INVALID_TRANSITION', 'Must advance to the next question only');
  }

  const next = cloneMatch(match);
  next.status = 'QUESTION_REVEALED';
  next.currentIndex = questionIndex;
  next.deadlines = { wagerDeadline: ctx.now + WAGER_WINDOW_SECONDS * 1000, answerDeadline: undefined };
  next.updatedAt = ctx.now;
  next.audit.push(auditEvent(from, 'QUESTION_REVEALED', ctx.actor, {
    questionIndex, questionId: match.questionIds[questionIndex], version: match.versions[questionIndex],
  }));
  return next;
}

export function openWagerSelection(match: Match, ctx: EngineContext, questionIndex: number): Match {
  if (match.status !== 'QUESTION_REVEALED') throw conflict(match, 'INVALID_TRANSITION', `Cannot open wager selection from ${match.status}`);
  if (questionIndex !== match.currentIndex) throw conflict(match, 'INVALID_TRANSITION', 'Wrong question index');
  const next = cloneMatch(match);
  next.status = 'WAGER_SELECTION';
  next.updatedAt = ctx.now;
  next.audit.push(auditEvent('QUESTION_REVEALED', 'WAGER_SELECTION', ctx.actor, { questionIndex }));
  return next;
}

export function placeWager(match: Match, ctx: EngineContext, questionIndex: number, requestedStake: number, idempotencyKey: string): Match {
  const from = match.status;
  if (from !== 'WAGER_SELECTION' && from !== 'WAGER_LOCKED') throw conflict(match, 'INVALID_TRANSITION', `Wager cannot be placed in ${from}`);
  if (questionIndex !== match.currentIndex) throw conflict(match, 'INVALID_TRANSITION', 'Wager must be for the current question');
  if (!Number.isFinite(requestedStake) || !Number.isInteger(requestedStake)) {
    throw engineError('INVALID_STAKE', 'Non-integer stake rejected', 400);
  }
  if (requestedStake < 0) throw engineError('INVALID_STAKE', 'Negative stake rejected', 400);

  const existing = match.wagers.find((w) => w.questionIndex === questionIndex && w.idempotencyKey === idempotencyKey);
  if (existing) return match; // idempotent: same key settled once

  if (from === 'WAGER_LOCKED') {
    throw conflict(match, 'INVALID_TRANSITION', 'Wager already locked for this question');
  }

  if (ctx.now > (match.deadlines.wagerDeadline ?? Infinity)) {
    // Wager window closed: forced stake 0 for this question (spec §3.B.1).
    const next = cloneMatch(match);
    next.status = 'WAGER_LOCKED';
    next.wagers = [...next.wagers.filter((w) => w.questionIndex !== questionIndex), {
      questionIndex, stake: 0, lockedAt: ctx.now, idempotencyKey,
    }];
    next.updatedAt = ctx.now;
    next.audit.push(auditEvent('WAGER_SELECTION', 'WAGER_LOCKED', 'system', { questionIndex, stake: 0, reason: 'wager-window-closed' }));
    return next;
  }

  // At zero bankroll the only legal stake is 0 (spec §4.4).
  // Stake 0 is only allowed when bankroll is 0; otherwise stake must be >= 1.
  let effectiveStake: number;
  if (match.bankroll === 0) {
    effectiveStake = 0; // forced 0 at zero bankroll regardless of request
  } else {
    if (requestedStake < 1) throw engineError('INVALID_STAKE', 'Stake must be >= 1 when bankroll > 0', 400);
    effectiveStake = Math.min(requestedStake, match.bankroll);
  }
  const next = cloneMatch(match);
  next.status = 'WAGER_LOCKED';
  next.wagers = [...next.wagers.filter((w) => w.questionIndex !== questionIndex), {
    questionIndex, stake: effectiveStake, lockedAt: ctx.now, idempotencyKey,
  }];
  next.updatedAt = ctx.now;
  next.audit.push(auditEvent('WAGER_SELECTION', 'WAGER_LOCKED', ctx.actor, { questionIndex, stake: effectiveStake, requested: requestedStake }));
  return next;
}

export function startAnswering(match: Match, ctx: EngineContext, questionIndex: number): Match {
  if (match.status !== 'WAGER_LOCKED') throw conflict(match, 'INVALID_TRANSITION', `Cannot start answering from ${match.status}`);
  if (questionIndex !== match.currentIndex) throw conflict(match, 'INVALID_TRANSITION', 'Wrong question index');
  const wager = match.wagers.find((w) => w.questionIndex === questionIndex);
  if (!wager) throw conflict(match, 'INVALID_TRANSITION', 'No wager locked for this question');

  const next = cloneMatch(match);
  next.status = 'ANSWERING';
  const answerTimeSeconds = next.questions[questionIndex].expectedTimeSeconds;
  next.deadlines = { ...next.deadlines, answerDeadline: ctx.now + answerTimeSeconds * 1000 };
  next.questionStartedAt = { ...next.questionStartedAt, [questionIndex]: ctx.now };
  next.updatedAt = ctx.now;
  next.audit.push(auditEvent('WAGER_LOCKED', 'ANSWERING', ctx.actor, { questionIndex, answerTimeSeconds }));
  return next;
}

export function lockAnswer(match: Match, ctx: EngineContext, questionIndex: number, answer: OptionId | null, idempotencyKey: string): Match {
  if (questionIndex !== match.currentIndex) throw conflict(match, 'INVALID_TRANSITION', 'Wrong question index');

  // Idempotency: same key already used for this question → no change,
  // whether it is answer-locked or already settled (spec §3.J.2).
  const existingAnswer = match.answers.find((a) => a.questionIndex === questionIndex && a.idempotencyKey === idempotencyKey);
  const existingSettlement = match.settlements.find((s) => s.questionIndex === questionIndex && s.idempotencyKey === idempotencyKey);
  if (existingAnswer || existingSettlement) return match;

  if (match.status !== 'ANSWERING') throw conflict(match, 'INVALID_TRANSITION', `Answer cannot be locked in ${match.status}`);

  const answerDeadline = match.deadlines.answerDeadline ?? Infinity;
  const isTimeout = ctx.now > answerDeadline;
  const submittedAt = isTimeout ? null : ctx.now;

  const next = cloneMatch(match);
  next.status = 'ANSWER_LOCKED';
  next.answers = [...next.answers.filter((a) => a.questionIndex !== questionIndex), {
    questionIndex, answer: isTimeout ? null : answer, submittedAt, isTimeout, idempotencyKey,
  }];
  next.updatedAt = ctx.now;
  next.audit.push(auditEvent('ANSWERING', 'ANSWER_LOCKED', ctx.actor, { questionIndex, answer: isTimeout ? null : answer, isTimeout }));
  return next;
}

export function submitAnswer(match: Match, ctx: EngineContext, questionIndex: number, answer: OptionId | null, idempotencyKey: string): Match {
  const locked = lockAnswer(match, ctx, questionIndex, answer, idempotencyKey);
  if (locked.status === 'ANSWER_LOCKED') {
    return settleQuestion(locked, ctx, questionIndex);
  }
  return locked; // idempotent retry returned unchanged
}

// ---------------------------------------------------------------------------
// Settlement (exactly once per question)
// ---------------------------------------------------------------------------

export function settleQuestion(match: Match, ctx: EngineContext, questionIndex: number): Match {
  if (match.status !== 'ANSWER_LOCKED') throw conflict(match, 'INVALID_TRANSITION', `Cannot settle from ${match.status}`);
  const ans = match.answers.find((a) => a.questionIndex === questionIndex);
  if (!ans) throw conflict(match, 'INVALID_TRANSITION', 'No answer to settle');
  const existing = match.settlements.find((s) => s.questionIndex === questionIndex);
  if (existing) return match; // idempotent: settlement applies exactly once

  const correctAnswer = match.answerKeys[questionIndex];
  const wager = match.wagers.find((w) => w.questionIndex === questionIndex);
  const stake = wager?.stake ?? 0;

  let outcome: AnswerOutcome;
  if (ans.isTimeout || ans.submittedAt === null) outcome = 'timeout';
  else if (ans.answer === null) outcome = 'timeout';
  else if (ans.answer === correctAnswer) outcome = 'correct';
  else outcome = 'incorrect';

  const bankrollBefore = match.bankroll;
  let bankrollAfter = bankrollBefore;
  let netChange = 0;
  if (outcome === 'correct') {
    bankrollAfter = bankrollBefore + stake; // stake returned + equal winnings (even money)
    netChange = stake;
  } else {
    bankrollAfter = bankrollBefore - stake; // stake lost
    netChange = -stake;
  }
  if (bankrollAfter < 0) bankrollAfter = 0; // never negative, no borrowing

  const next = cloneMatch(match);
  next.status = 'QUESTION_SETTLED';
  next.bankroll = bankrollAfter;
  next.settlements = [...next.settlements, {
    questionIndex, outcome, stake, bankrollBefore, bankrollAfter, netChange, settledAt: ctx.now, idempotencyKey: ans.idempotencyKey,
  }];
  next.updatedAt = ctx.now;
  next.stats = computeStats(next);
  next.audit.push(auditEvent('ANSWER_LOCKED', 'QUESTION_SETTLED', ctx.actor, {
    questionIndex, outcome, stake, bankrollBefore, bankrollAfter,
  }));
  return next;
}

// ---------------------------------------------------------------------------
// Advance / finish / cancel / invalidate
// ---------------------------------------------------------------------------

export function advanceToNext(match: Match, ctx: EngineContext): Match {
  if (match.status !== 'QUESTION_SETTLED') throw conflict(match, 'INVALID_TRANSITION', `Cannot advance from ${match.status}`);
  const nextIndex = match.currentIndex + 1;
  const next = cloneMatch(match);
  if (nextIndex >= match.questionIds.length) {
    next.status = 'MATCH_COMPLETED';
    next.audit.push(auditEvent('QUESTION_SETTLED', 'MATCH_COMPLETED', ctx.actor, { finalBankroll: next.bankroll }));
  } else {
    next.status = 'QUESTION_REVEALED';
    next.currentIndex = nextIndex;
    next.deadlines = { wagerDeadline: ctx.now + WAGER_WINDOW_SECONDS * 1000, answerDeadline: undefined };
    next.audit.push(auditEvent('QUESTION_SETTLED', 'QUESTION_REVEALED', ctx.actor, { questionIndex: nextIndex }));
  }
  next.updatedAt = ctx.now;
  return next;
}

export function cancelMatch(match: Match, ctx: EngineContext, reason: string): Match {
  if (match.status === 'MATCH_COMPLETED' || match.status === 'CANCELLED') {
    throw conflict(match, 'INVALID_TRANSITION', `Cannot cancel a ${match.status} match`);
  }
  if (ctx.actor !== 'host' && ctx.actor !== 'admin') {
    throw engineError('FORBIDDEN', 'Client cannot cancel; host/admin audit event required', 403);
  }
  const next = cloneMatch(match);
  next.status = 'CANCELLED';
  next.cancelledReason = reason;
  next.cancelledBy = ctx.actor;
  next.updatedAt = ctx.now;
  next.audit.push(auditEvent(match.status, 'CANCELLED', ctx.actor, { reason }));
  return next;
}

export function invalidateMatch(match: Match, ctx: EngineContext): Match {
  if (ctx.actor !== 'admin') throw engineError('FORBIDDEN', 'Admin only', 403);
  const next = cloneMatch(match);
  next.invalidated = true;
  next.invalidatedAt = ctx.now;
  next.invalidatedBy = ctx.actor;
  next.audit.push(auditEvent(next.status, next.status, 'admin', { action: 'invalidate-match' }));
  return next;
}

// ---------------------------------------------------------------------------
// Authoritative view (reconnect / resume — server state, client renders)
// ---------------------------------------------------------------------------

export interface AuthoritativeView {
  matchId: string;
  status: MatchStatus;
  currentIndex: number | null;
  questionId: string | null;
  version: string | null;
  // correctAnswer is deliberately null here: the client never sees the key
  // during a ranked match.
  correctAnswer: null;
  bankroll: number;
  lockedStake: number;
  wagerLocked: boolean;
  answerLocked: boolean;
  settled: boolean;
  remainingAnswerSeconds: number | null;
  remainingWagerSeconds: number | null;
  timeouts: number;
  accuracy: number;
}

export function getAuthoritativeView(match: Match, now: number): AuthoritativeView {
  const current = match.currentIndex;
  const question = current != null ? match.questions[current] : null;
  const wager = match.wagers.find((w) => w.questionIndex === current);
  const answer = match.answers.find((a) => a.questionIndex === current);
  const settled = match.settlements.find((s) => s.questionIndex === current);

  let remainingAnswer: number | null = null;
  if (match.deadlines.answerDeadline && match.status === 'ANSWERING') {
    remainingAnswer = Math.max(0, Math.ceil((match.deadlines.answerDeadline - now) / 1000));
  }
  let remainingWager: number | null = null;
  if (match.deadlines.wagerDeadline && match.status === 'WAGER_SELECTION') {
    remainingWager = Math.max(0, Math.ceil((match.deadlines.wagerDeadline - now) / 1000));
  }

  return {
    matchId: match.id,
    status: match.status,
    currentIndex: current ?? null,
    questionId: question?.questionId ?? null,
    version: question?.version ?? null,
    correctAnswer: null,
    bankroll: match.bankroll,
    lockedStake: wager?.stake ?? 0,
    wagerLocked: !!wager,
    answerLocked: !!answer,
    settled: !!settled,
    remainingAnswerSeconds: remainingAnswer,
    remainingWagerSeconds: remainingWager,
    timeouts: match.stats.timeouts,
    accuracy: match.stats.accuracy,
  };
}

// ---------------------------------------------------------------------------
// Deadline-driven transitions (server-owned clock)
// ---------------------------------------------------------------------------

export function tickDeadlines(match: Match, ctx: EngineContext): Match {
  let current = match;
  if (current.status === 'WAGER_SELECTION' && current.deadlines.wagerDeadline && ctx.now > current.deadlines.wagerDeadline) {
    current = placeWager(current, ctx, current.currentIndex, 0, `deadline-wager-${current.currentIndex}`);
  }
  if (current.status === 'ANSWERING' && current.deadlines.answerDeadline && ctx.now > current.deadlines.answerDeadline) {
    current = submitAnswer(current, ctx, current.currentIndex, null, `deadline-answer-${current.currentIndex}`);
  }
  return current;
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

export function computeStats(match: Match): MatchStats {
  const settlements = match.settlements;
  const startingBankroll = match.stats.startingBankroll;
  let correct = 0, incorrect = 0, timeouts = 0;
  let largestWin = 0, largestLoss = 0;
  let allInAttempts = 0, allInWins = 0;
  const topicAccuracy: Record<string, { correct: number; total: number }> = {};
  let sumSeconds = 0, nSeconds = 0;

  let bankrollBeforeQ = startingBankroll;
  for (const s of settlements) {
    const wager = match.wagers.find((w) => w.questionIndex === s.questionIndex);
    const stake = wager?.stake ?? 0;
    const topic = match.questions[s.questionIndex]?.topic ?? 'unknown';
    const bucket = topicAccuracy[topic] ?? { correct: 0, total: 0 };
    bucket.total += 1;

    if (s.outcome === 'correct') {
      correct += 1; bucket.correct += 1;
      if (stake > largestWin) largestWin = stake;
    } else if (s.outcome === 'incorrect') {
      incorrect += 1;
      if (stake > largestLoss) largestLoss = stake;
    } else {
      timeouts += 1;
      if (stake > largestLoss) largestLoss = stake;
    }
    topicAccuracy[topic] = bucket;

    if (stake > 0 && stake === bankrollBeforeQ) {
      allInAttempts += 1;
      if (s.outcome === 'correct') allInWins += 1;
    }
    bankrollBeforeQ = s.bankrollAfter;

    const ans = match.answers.find((a) => a.questionIndex === s.questionIndex);
    const started = match.questionStartedAt[s.questionIndex];
    if (ans?.submittedAt != null && started != null && !ans.isTimeout) {
      sumSeconds += (ans.submittedAt - started) / 1000;
      nSeconds += 1;
    }
  }

  const attempted = settlements.length;
  const accuracy = attempted === 0 ? 0 : correct / attempted;
  const finalBankroll = match.bankroll;
  const netChipChange = finalBankroll - startingBankroll;

  return {
    questionsAttempted: attempted,
    correctAnswers: correct,
    incorrectAnswers: incorrect,
    timeouts,
    accuracy,
    averageAnswerSeconds: nSeconds > 0 ? sumSeconds / nSeconds : null,
    startingBankroll,
    finalBankroll,
    netChipChange,
    largestWinningStake: largestWin,
    largestLosingStake: largestLoss,
    allInAttempts,
    allInWins,
    topicAccuracy,
  };
}

// ---------------------------------------------------------------------------
// Rating (versioned elo-v1, mathematics isolated)
// ---------------------------------------------------------------------------

export interface RatingInput {
  playerRating: number;
  playerMatches: number;
  setDifficultyRating: number;
  accuracy: number; // 0..1
  completed: boolean;
}

export function computeRating(input: RatingInput): RatingSnapshot {
  if (!input.completed) {
    return {
      algorithm: RATING_ALGORITHM, subject: 'Mathematics', rating: input.playerRating,
      matchesPlayed: input.playerMatches, provisional: input.playerMatches < PROVISIONAL_MATCH_THRESHOLD, lastUpdated: Date.now(),
    };
  }
  const expected = 1 / (1 + Math.pow(10, (input.setDifficultyRating - input.playerRating) / 400));
  const k = input.playerMatches < PROVISIONAL_MATCH_THRESHOLD ? ELO_K_PROVISIONAL : ELO_K_ESTABLISHED;
  const newRating = input.playerRating + k * (input.accuracy - expected);
  const matchesPlayed = input.playerMatches + 1;
  return {
    algorithm: RATING_ALGORITHM, subject: 'Mathematics', rating: Math.round(newRating * 100) / 100,
    matchesPlayed, provisional: matchesPlayed < PROVISIONAL_MATCH_THRESHOLD, lastUpdated: Date.now(),
  };
}

export function initialRating(): number { return ELO_INITIAL; }

export function matchSetDifficultyRating(match: Match): number {
  const sum = match.questions.reduce((acc, q) => acc + DIFFICULTY_RATING[q.difficulty], 0);
  return Math.round(sum / match.questions.length);
}

// ---------------------------------------------------------------------------
// Leaderboards (separate views, never merged)
// ---------------------------------------------------------------------------

export function riskAdjustedScore(entry: Pick<LeaderboardEntry, 'accuracy' | 'finalBankroll'>): number {
  // risk-adj-v1: accuracy weighted by log-scaled bankroll growth so a lucky
  // high-risk run does not outrank consistent skill.
  const growth = entry.finalBankroll > 0 ? entry.finalBankroll / 12 : 0;
  return entry.accuracy * Math.log2(1 + growth);
}

function compareEntries(a: LeaderboardEntry, b: LeaderboardEntry, category: 'accuracy' | 'rating' | 'bankroll' | 'risk-adjusted'): number {
  switch (category) {
    case 'accuracy':
      return b.accuracy - a.accuracy
        || b.correctAnswers - a.correctAnswers
        || a.questionsAttempted - b.questionsAttempted
        || a.playerId.localeCompare(b.playerId);
    case 'rating':
      return b.rating - a.rating
        || b.matches - a.matches
        || a.playerId.localeCompare(b.playerId);
    case 'bankroll':
      return b.finalBankroll - a.finalBankroll
        || b.netChipChange - a.netChipChange
        || a.playerId.localeCompare(b.playerId);
    case 'risk-adjusted':
      return riskAdjustedScore(b) - riskAdjustedScore(a)
        || b.accuracy - a.accuracy
        || a.playerId.localeCompare(b.playerId);
  }
}

export function buildLeaderboard(players: Array<{
  playerId: string; pseudonym: string; fictional: boolean;
  matches: number; correctAnswers: number; questionsAttempted: number;
  accuracy: number; rating: number; provisional: boolean;
  finalBankroll: number; netChipChange: number;
}>, category: 'accuracy' | 'rating' | 'bankroll' | 'risk-adjusted', _scope: 'global' | 'friends' | 'event' = 'global'): LeaderboardView {
  // Scope filtering is a presentation concern; here all supplied players are
  // already in scope. Sorting is deterministic (tie-break by playerId).
  const entries = [...players].map((p) => ({ ...p, riskAdjusted: riskAdjustedScore(p) }))
    .sort((a, b) => compareEntries(a, b, category));
  return {
    category,
    version: category === 'risk-adjusted' ? RISK_ADJ_VERSION : 'v1',
    entries,
    updatedAt: Date.now(),
  };
}

export function leaderboardFilters(): { scope: string[]; windows: string[] } {
  return { scope: ['global', 'friends', 'club', 'event'], windows: ['weekly', 'monthly', 'season'] };
}

export function defaultBoardForNewUser(): 'friends' | 'event' { return 'event'; }


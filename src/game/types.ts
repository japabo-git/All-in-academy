// ALL IN ACADEMY — Pure game engine types (Stage 1)
// UI cannot override these rules; engine is the single authority.

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type OptionId = 'A' | 'B' | 'C' | 'D';

export type AnswerOutcome = 'correct' | 'incorrect' | 'timeout';

export type MatchStatus =
  | 'CREATED'
  | 'READY'
  | 'QUESTION_REVEALED'
  | 'WAGER_SELECTION'
  | 'WAGER_LOCKED'
  | 'ANSWERING'
  | 'ANSWER_LOCKED'
  | 'QUESTION_SETTLED'
  | 'MATCH_COMPLETED'
  | 'CANCELLED';

export const PERMITTED_TRANSITIONS: Record<MatchStatus, MatchStatus[]> = {
  CREATED: ['READY'],
  READY: ['QUESTION_REVEALED'],
  QUESTION_REVEALED: ['WAGER_SELECTION'],
  WAGER_SELECTION: ['WAGER_LOCKED'],
  WAGER_LOCKED: ['ANSWERING'],
  ANSWERING: ['ANSWER_LOCKED'],
  ANSWER_LOCKED: ['QUESTION_SETTLED'],
  QUESTION_SETTLED: ['QUESTION_REVEALED', 'MATCH_COMPLETED'],
  MATCH_COMPLETED: [],
  CANCELLED: [],
} as const;

export const WAGER_WINDOW_SECONDS = 8;
export const STARTING_BANKROLL = 12;
export const QUESTIONS_PER_MATCH = 10;

export const ANSWER_TIME_BY_DIFFICULTY: Record<Difficulty, number> = {
  Easy: 30,
  Medium: 45,
  Hard: 60,
}; // seconds

export interface MatchQuestion {
  questionId: string;
  version: string;
  correctAnswer: OptionId;
  expectedTimeSeconds: number;
  order: number;
  difficulty: Difficulty;
  topic: string;
}

export interface Wager {
  questionIndex: number;
  stake: number; // whole tokens, clamped to bankroll
  lockedAt: number; // server timestamp ms
  idempotencyKey: string;
}

export interface PlayerAnswer {
  questionIndex: number;
  answer: OptionId | null; // null = not answered / timeout
  submittedAt: number | null; // server timestamp ms
  isTimeout: boolean;
  idempotencyKey: string;
}

export interface Settlement {
  questionIndex: number;
  outcome: AnswerOutcome;
  stake: number;
  bankrollBefore: number;
  bankrollAfter: number;
  netChange: number;
  settledAt: number; // server timestamp ms
  idempotencyKey: string;
}

export interface AuditEvent {
  id: string;
  matchId: string;
  from: MatchStatus | null;
  to: MatchStatus;
  actor: 'system' | 'player' | 'host' | 'admin';
  timestamp: number; // server timestamp ms
  payload: unknown;
}

export interface RatingSnapshot {
  algorithm: 'elo-v1';
  subject: string;
  rating: number;
  matchesPlayed: number;
  provisional: boolean;
  lastUpdated: number;
}

export interface MatchStats {
  questionsAttempted: number;
  correctAnswers: number;
  incorrectAnswers: number;
  timeouts: number;
  accuracy: number; // 0..1
  averageAnswerSeconds: number | null;
  startingBankroll: number;
  finalBankroll: number;
  netChipChange: number;
  largestWinningStake: number;
  largestLosingStake: number;
  allInAttempts: number;
  allInWins: number;
  topicAccuracy: Record<string, { correct: number; total: number }>;
}

export interface Match {
  id: string;
  subject: 'Mathematics';
  status: MatchStatus;
  bankroll: number; // current, never negative
  seed: string;
  questionIds: string[];
  versions: string[]; // locked version per question (parallel to questionIds)
  answerKeys: OptionId[]; // locked answer key per question
  currentIndex: number; // 0-based question in play
  questionStartedAt: Record<number, number>; // server ms when ANSWERING began per question
  questions: MatchQuestion[];
  wagers: Wager[]; // one per settled/locked question index
  answers: PlayerAnswer[]; // one per question index
  settlements: Settlement[]; // one per question index
  deadlines: { wagerDeadline?: number; answerDeadline?: number }; // server ms
  createdAt: number;
  updatedAt: number;
  cancelledReason: string | null;
  cancelledBy: string | null;
  audit: AuditEvent[];
  rating?: RatingSnapshot;
  stats: MatchStats;
  invalidated: boolean;
  invalidatedAt: number | null;
  invalidatedBy: string | null;
}

export interface EngineContext {
  now: number; // server timestamp ms (authoritative clock)
  actor: 'system' | 'player' | 'host' | 'admin';
}

export interface PlaceWagerResult {
  status: MatchStatus;
  wager: Wager;
  bankroll: number;
}

export interface SubmitAnswerResult {
  status: MatchStatus;
  answer: PlayerAnswer;
  settlement?: Settlement;
  bankroll: number;
  isTimeout: boolean;
}

export interface LeaderboardEntry {
  playerId: string;
  pseudonym: string;
  fictional: boolean; // clearly labelled fictional rivals (Stage 1)
  matches: number;
  correctAnswers: number;
  questionsAttempted: number;
  accuracy: number;
  rating: number;
  provisional: boolean;
  finalBankroll: number;
  netChipChange: number;
  riskAdjusted: number;
}

export interface LeaderboardView {
  category: 'accuracy' | 'rating' | 'bankroll' | 'risk-adjusted';
  version: string; // 'risk-adj-v1' etc.
  entries: LeaderboardEntry[];
  updatedAt: number;
}

export interface EngineError extends Error {
  code: 'INVALID_TRANSITION' | 'WINDOW_CLOSED' | 'INVALID_STAKE' | 'ALREADY_SETTLED' | 'MATCH_FINAL' | 'POOL_INSUFFICIENT' | 'DUPLICATE_QUESTION' | 'NOT_YOUR_TURN';
  status: number;
}

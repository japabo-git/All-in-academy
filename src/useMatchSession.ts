// ALL IN ACADEMY — match session hook.
// The engine (src/game/engine.ts) is the single authority for rules.
// This hook only drives transitions and persists state; it never mutates rules.
// Stage 1 persistence is local (localStorage) until a result must survive devices.

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Match, MatchStatus, OptionId, RatingSnapshot } from './game/types.js';
import {
  createMatch, lockQuestionSet, revealQuestion, openWagerSelection,
  placeWager, startAnswering, submitAnswer, advanceToNext, tickDeadlines,
  computeRating, initialRating, matchSetDifficultyRating,
} from './game/engine.js';
import { QUESTION_BANK, findQuestion } from './questions/bank.js';
import { selectQuestions } from './questions/selector.js';

export type MatchMode = 'ranked' | 'practice';

const MATCH_KEY = '***';
const PROFILE_KEY = '***';

interface StoredProfile {
  rating: number;
  matchesPlayed: number;
}

interface StoredSession {
  match: Match;
  mode: MatchMode;
  ratingFinalized: boolean;
}

function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(MATCH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (!parsed?.match?.id || !Array.isArray(parsed.match.questionIds)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function loadProfile(): StoredProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as StoredProfile;
      if (Number.isFinite(p.rating) && Number.isInteger(p.matchesPlayed)) return p;
    }
  } catch { /* fall through */ }
  return { rating: initialRating(), matchesPlayed: 0 };
}

export interface SessionError {
  word: string; // error word key resolved by the UI
  detail: string;
}

export function useMatchSession() {
  const initial = useRef(loadSession());
  const [match, setMatch] = useState<Match | null>(initial.current?.match ?? null);
  const [mode, setMode] = useState<MatchMode>(initial.current?.mode ?? 'ranked');
  const [ratingFinalized, setRatingFinalized] = useState<boolean>(initial.current?.ratingFinalized ?? false);
  const [profile, setProfile] = useState<StoredProfile>(loadProfile);
  const [now, setNow] = useState<number>(() => Date.now());
  const [error, setError] = useState<SessionError | null>(null);
  const [resumed] = useState<boolean>(!!initial.current);

  const persist = useCallback((m: Match | null, md: MatchMode, finalized: boolean) => {
    try {
      if (m) localStorage.setItem(MATCH_KEY, JSON.stringify({ match: m, mode: md, ratingFinalized: finalized }));
      else localStorage.removeItem(MATCH_KEY);
    } catch { /* storage full or unavailable; match continues in memory */ }
  }, []);

  const persistProfile = useCallback((p: StoredProfile) => {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch { /* ignore */ }
  }, []);

  // Authoritative-clock tick: deadlines live on the match record, and the
  // engine settles timeouts from them — the UI never decides outcomes itself.
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      setMatch((current) => {
        if (!current) return current;
        if (current.status !== 'WAGER_SELECTION' && current.status !== 'ANSWERING') return current;
        const ticked = tickDeadlines(current, { now: t, actor: 'system' });
        if (ticked.updatedAt === current.updatedAt && ticked.status === current.status) return current;
        persist(ticked, mode, ratingFinalized);
        return ticked;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [mode, ratingFinalized, persist]);

  const run = useCallback((fn: (m: Match, ctx: { now: number; actor: 'player' | 'system' }) => Match) => {
    setError(null);
    setMatch((current) => {
      if (!current) return current;
      try {
        const next = fn(current, { now: Date.now(), actor: 'player' });
        persist(next, mode, ratingFinalized);
        return next;
      } catch (e) {
        const code = (e as { code?: string }).code ?? 'GENERIC';
        setError({ word: code, detail: (e as Error).message });
        return current;
      }
    });
  }, [mode, ratingFinalized, persist]);

  const startMatch = useCallback((newMode: MatchMode) => {
    setError(null);
    try {
      const selection = selectQuestions(QUESTION_BANK, {
        count: 10,
        seed: `aia-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`,
      });
      const questions = selection.questionIds.map((id) => {
        const q = findQuestion(id);
        if (!q) throw new Error(`Unknown question ${id}`);
        return q;
      });
      let m = createMatch({
        questionIds: selection.questionIds,
        versions: questions.map((q) => q.version),
        answerKeys: questions.map((q) => q.correctAnswer),
        topics: questions.map((q) => q.topic),
        difficulties: questions.map((q) => q.difficulty),
        seed: selection.seed,
      });
      m = lockQuestionSet(m, { now: Date.now(), actor: 'player' });
      m = revealQuestion(m, { now: Date.now(), actor: 'player' }, 0);
      m = openWagerSelection(m, { now: Date.now(), actor: 'player' }, 0);
      setMode(newMode);
      setRatingFinalized(false);
      setMatch(m);
      persist(m, newMode, false);
    } catch (e) {
      setError({ word: 'GENERIC', detail: (e as Error).message });
    }
  }, [persist]);

  const lockWager = useCallback((stake: number, questionIndex: number) => {
    run((m, ctx) => {
      const keyed = `wager-${m.id}-${questionIndex}`;
      let next = placeWager(m, ctx, questionIndex, stake, keyed);
      if (next.status === 'WAGER_LOCKED') {
        next = startAnswering(next, ctx, questionIndex);
      }
      return next;
    });
  }, [run]);

  const beginAnswering = useCallback((questionIndex: number) => {
    run((m, ctx) => startAnswering(m, ctx, questionIndex));
  }, [run]);

  const answer = useCallback((questionIndex: number, option: OptionId) => {
    run((m, ctx) => submitAnswer(m, ctx, questionIndex, option, `answer-${m.id}-${questionIndex}`));
  }, [run]);

  const next = useCallback(() => {
    setError(null);
    setMatch((current) => {
      if (!current) return current;
      try {
        const ctx = { now: Date.now(), actor: 'player' as const };
        let m = advanceToNext(current, ctx);
        if (m.status === 'QUESTION_REVEALED') {
          m = openWagerSelection(m, ctx, m.currentIndex);
        }
        let finalized = ratingFinalized;
        if (m.status === 'MATCH_COMPLETED' && !finalized) {
          finalized = true;
          if (mode === 'ranked') {
            const snapshot: RatingSnapshot = computeRating({
              playerRating: profile.rating,
              playerMatches: profile.matchesPlayed,
              setDifficultyRating: matchSetDifficultyRating(m),
              accuracy: m.stats.accuracy,
              completed: true,
            });
            const nextProfile = { rating: snapshot.rating, matchesPlayed: snapshot.matchesPlayed };
            setProfile(nextProfile);
            persistProfile(nextProfile);
            m = { ...m, rating: snapshot };
          }
          // Practice matches never move the rating.
        }
        setRatingFinalized(finalized);
        persist(m, mode, finalized);
        return m;
      } catch (e) {
        const code = (e as { code?: string }).code ?? 'GENERIC';
        setError({ word: code, detail: (e as Error).message });
        return current;
      }
    });
  }, [mode, profile, ratingFinalized, persist, persistProfile]);

  const abandonMatch = useCallback(() => {
    setMatch(null);
    setRatingFinalized(false);
    setError(null);
    persist(null, mode, false);
  }, [mode, persist]);

  return {
    match, mode, now, error, profile, resumed, ratingFinalized,
    startMatch, lockWager, beginAnswering, answer, next, abandonMatch, clearError: () => setError(null),
  };
}

export function statusPhase(status: MatchStatus): 'idle' | 'wager' | 'answer' | 'settled' | 'done' {
  switch (status) {
    case 'WAGER_SELECTION':
    case 'WAGER_LOCKED':
      return 'wager';
    case 'ANSWERING':
    case 'ANSWER_LOCKED':
      return 'answer';
    case 'QUESTION_SETTLED':
      return 'settled';
    case 'MATCH_COMPLETED':
      return 'done';
    default:
      return 'idle';
  }
}

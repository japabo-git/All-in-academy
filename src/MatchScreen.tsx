// ALL IN ACADEMY — active match view. Renders engine state only; never
// computes outcomes and never reveals the answer key during a ranked match.

import { useState } from 'react';
import type { Match, OptionId } from './game/types.js';
import { findQuestion } from './questions/bank.js';
import { statusPhase, type MatchMode } from './useMatchSession.js';
import type { Copy, Lang } from './i18n.js';
import { fmt } from './i18n.js';

interface Props {
  match: Match;
  mode: MatchMode;
  now: number;
  t: Copy;
  lang: Lang;
  onLockWager: (stake: number, questionIndex: number) => void;
  onBeginAnswering: (questionIndex: number) => void;
  onAnswer: (questionIndex: number, option: OptionId) => void;
  onNext: () => void;
}

const OPTION_IDS: OptionId[] = ['A', 'B', 'C', 'D'];

export default function MatchScreen(props: Props) {
  const { match, mode, now, t, lang, onLockWager, onBeginAnswering, onAnswer, onNext } = props;
  const [stake, setStake] = useState<number>(() => Math.max(1, Math.min(2, match.bankroll)));
  const [selected, setSelected] = useState<OptionId | null>(null);

  const idx = match.currentIndex;
  const q = match.questions[idx];
  const bankQuestion = findQuestion(match.questionIds[idx]);
  const phase = statusPhase(match.status);
  const settlement = match.settlements.find((s) => s.questionIndex === idx) ?? null;
  const wager = match.wagers.find((w) => w.questionIndex === idx) ?? null;

  const clampStake = (n: number) => Math.max(match.bankroll === 0 ? 0 : 1, Math.min(n, match.bankroll));
  const effStake = match.bankroll === 0 ? 0 : clampStake(stake);

  // Timers read deadlines from the match record (server-owned), not local guesses.
  const wagerRemaining = match.deadlines.wagerDeadline != null
    ? Math.max(0, Math.ceil((match.deadlines.wagerDeadline - now) / 1000)) : null;
  const answerRemaining = match.deadlines.answerDeadline != null && phase === 'answer'
    ? Math.max(0, Math.ceil((match.deadlines.answerDeadline - now) / 1000)) : null;
  const answerTotal = q?.expectedTimeSeconds ?? 45;

  const difficultyLabel = q
    ? (q.difficulty === 'Easy' ? t.difficultyEasy : q.difficulty === 'Medium' ? t.difficultyMedium : t.difficultyHard)
    : '';

  const netLabel = (net: number) =>
    net > 0 ? fmt(t.gainPlus, { n: net }) : net < 0 ? fmt(t.lossMinus, { n: -net }) : t.noChange;

  return (
    <>
      <div className="match-topbar">
        <div className="progress-dots" aria-label={`${match.settlements.length}/10`}>
          {match.questionIds.map((_, i) => (
            <span
              key={i}
              className={`dot${i < match.settlements.length ? ' done' : i === idx && phase !== 'done' ? ' current' : ''}`}
            />
          ))}
        </div>
        <div className="bankroll-chip">
          <span className="amount">{match.bankroll}</span>
          <span className="label">{t.token}</span>
        </div>
      </div>

      <div className="match-grid">
        <section className="panel aia-panel" aria-label={t.question}>
          <div className="question-meta">
            <span className="question-number">
              {t.question} {idx + 1}/10
            </span>
            <span className="difficulty-tag">{difficultyLabel}</span>
          </div>

          <p className="question-text">{lang === 'vi' ? bankQuestion?.questionVi : bankQuestion?.questionEn}</p>

          {phase === 'answer' && (
            <div className="timer-bar" aria-hidden="true">
              <div
                className="fill"
                style={{ width: `${answerRemaining != null ? (answerRemaining / answerTotal) * 100 : 0}%` }}
              />
            </div>
          )}

          {phase === 'answer' || phase === 'wager' ? (
            <div className="option-list">
              {OPTION_IDS.map((id) => {
                const opt = bankQuestion?.options.find((o) => o.id === id);
                const disabled = phase !== 'answer';
                return (
                  <button
                    key={id}
                    type="button"
                    className={`option-btn${selected === id ? ' selected' : ''}`}
                    disabled={disabled}
                    onClick={() => setSelected(id)}
                  >
                    <span className="option-id">{id}.</span>
                    <span>{lang === 'vi' ? opt?.textVi : opt?.textEn}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {phase === 'answer' && (
            <div style={{ marginTop: 'var(--aia-space-4)', display: 'flex', alignItems: 'center', gap: 'var(--aia-space-3)' }}>
              <button
                type="button"
                className="aia-button-primary"
                disabled={selected == null}
                onClick={() => { if (selected) onAnswer(idx, selected); setSelected(null); }}
              >
                {t.submitAnswer}
              </button>
              {answerRemaining != null && (
                <span className="timer" aria-label={`${t.answerTime}: ${answerRemaining}s`}>
                  {t.answerTime}: {answerRemaining}s
                </span>
              )}
            </div>
          )}

          {phase === 'settled' && settlement && (
            <div>
              <div className={`settle-banner ${settlement.outcome === 'correct' ? 'correct' : 'wrong'}`}>
                <span>
                  {settlement.outcome === 'correct' ? t.correct
                    : settlement.outcome === 'timeout' ? t.timeout
                    : t.incorrect}
                </span>
                <span className="settle-net">{netLabel(settlement.netChange)}</span>
              </div>

              {mode === 'practice' && bankQuestion && (
                <div className="solution-box">
                  <strong>{t.correctAnswer}: {bankQuestion.correctAnswer}</strong>
                  <p style={{ margin: 'var(--aia-space-2) 0 0' }}>
                    <strong>{t.explanation}:</strong> {lang === 'vi' ? bankQuestion.solutionVi : bankQuestion.solutionEn}
                  </p>
                </div>
              )}

              <div style={{ marginTop: 'var(--aia-space-4)' }}>
                <button type="button" className="aia-button-primary" onClick={onNext}>
                  {t.nextQuestion}
                </button>
              </div>
            </div>
          )}
        </section>

        <aside className="panel aia-panel wager-panel" aria-label={t.commitment}>
          <h3>{t.commitment}</h3>

          {phase === 'wager' && match.status === 'WAGER_SELECTION' && (
            <>
              <p className="wager-hint">{t.wagerHint}</p>

              {match.bankroll === 0 ? (
                <p className="zero-banknote">{t.zeroBankroll}</p>
              ) : (
                <div className="stake-controls">
                  <button type="button" className="stepper-btn" disabled={effStake <= 1}
                    onClick={() => setStake((s) => clampStake(s - 1))}>−</button>
                  <button type="button" className="stepper-btn" disabled={effStake >= match.bankroll}
                    onClick={() => setStake((s) => clampStake(s + 1))}>+</button>
                  <button type="button" className="stake-chip" disabled={match.bankroll < 2}
                    onClick={() => setStake((s) => clampStake(Math.max(1, Math.floor(s / 2))))}>
                    {t.half}
                  </button>
                  <button type="button" className="stake-chip"
                    onClick={() => setStake(match.bankroll)}>
                    {t.allIn}
                  </button>
                </div>
              )}

              <div className="stake-display">
                <span className="stake-value">{effStake}</span>
                <span className="stake-unit">{t.token}</span>
              </div>

              <button
                type="button"
                className="aia-button-primary btn-block"
                onClick={() => onLockWager(effStake, idx)}
              >
                {t.lockWager}
              </button>

              {wagerRemaining != null && (
                <p style={{ marginTop: 'var(--aia-space-3)', textAlign: 'center' }}>
                  <span className="timer" aria-label={`${t.wagerTime}: ${wagerRemaining}s`}>
                    {t.wagerTime}: {wagerRemaining}s
                  </span>
                </p>
              )}
            </>
          )}

          {match.status === 'WAGER_LOCKED' && (
            <button type="button" className="aia-button-primary btn-block" onClick={() => onBeginAnswering(idx)}>
              {t.startAnswering}
            </button>
          )}

          {(phase === 'answer' || phase === 'settled') && wager && (
            <p className="wager-hint">
              {t.commitment}: <strong>{wager.stake} {t.token}</strong>
            </p>
          )}
        </aside>
      </div>
    </>
  );
}

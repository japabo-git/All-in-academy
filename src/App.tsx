// ALL IN ACADEMY — player shell. Vietnamese default, English toggle.
// Rules live in src/game/engine.ts; this file only renders and dispatches.

import { useState } from 'react';
import './App.css';
import { STRINGS, type Copy, type Lang } from './i18n.js';
import { statusPhase, useMatchSession } from './useMatchSession.js';
import MatchScreen from './MatchScreen.js';
import { findQuestion } from './questions/bank.js';

const ERROR_COPY: Record<string, 'errorInvalidStake' | 'errorWindowClosed' | 'errorAlreadySettled' | 'errorGeneric'> = {
  INVALID_STAKE: 'errorInvalidStake',
  WINDOW_CLOSED: 'errorWindowClosed',
  ALREADY_SETTLED: 'errorAlreadySettled',
};

function App() {
  const [lang, setLang] = useState<Lang>('vi');
  const t = STRINGS[lang];
  const session = useMatchSession();
  const { match, mode, now, error } = session;

  const errorText = error ? t[ERROR_COPY[error.word] ?? 'errorGeneric'] : null;
  const phase = match ? statusPhase(match.status) : 'idle';

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand-mark">
          <h1 className="brand-title">{t.brandTitle}</h1>
          <p className="brand-tagline">{t.tagline} · {t.event}</p>
        </div>
        <button
          type="button"
          className="lang-toggle"
          onClick={() => setLang((l) => (l === 'vi' ? 'en' : 'vi'))}
        >
          {t.langToggle}
        </button>
      </header>

      {errorText && (
        <div className="error-banner" role="alert">
          <span aria-hidden="true">⚠</span>
          <span><strong>{t.errorWord}:</strong> {errorText}</span>
          <button type="button" className="btn-secondary" style={{ marginLeft: 'auto' }} onClick={session.clearError}>
            ✕
          </button>
        </div>
      )}

      {!match || phase === 'idle' ? (
        <Home session={session} t={t} />
      ) : phase === 'done' ? (
        <Summary session={session} t={t} lang={lang} />
      ) : (
        <MatchScreen
          match={match}
          mode={mode}
          now={now}
          t={t}
          lang={lang}
          onLockWager={session.lockWager}
          onBeginAnswering={session.beginAnswering}
          onAnswer={session.answer}
          onNext={session.next}
        />
      )}
    </div>
  );
}

function Home({ session, t }: { session: ReturnType<typeof useMatchSession>; t: Copy }) {
  const [mode, setMode] = useState<'ranked' | 'practice'>('ranked');
  const { profile } = session;
  return (
    <main className="home">
      <h2 className="aia-display">{t.homeTitle}</h2>
      <p className="subtitle">{t.homeSubtitle}</p>
      {session.resumed && session.match && (
        <p className="subtitle" style={{ color: 'var(--aia-color-text-link)' }}>{t.resumedMatch}</p>
      )}
      <div className="mode-picker" role="group" aria-label={t.modeRanked}>
        <button type="button" className="mode-card" aria-pressed={mode === 'ranked'} onClick={() => setMode('ranked')}>
          <span className="mode-name">{t.modeRanked}</span>
          <span className="mode-desc">{t.modeRankedDesc}</span>
        </button>
        <button type="button" className="mode-card" aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}>
          <span className="mode-name">{t.modePractice}</span>
          <span className="mode-desc">{t.modePracticeDesc}</span>
        </button>
      </div>
      <button type="button" className="aia-button-primary" onClick={() => session.startMatch(mode)}>
        {t.startMatch}
      </button>
      <p className="subtitle" style={{ fontSize: 'var(--aia-text-caption)' }}>
        {t.rating}: <span className="rating-line">{Math.round(profile.rating)}</span>{' '}
        <span className="provisional-tag">{t.provisional}</span>
      </p>
    </main>
  );
}

function Summary({ session, t, lang }: {
  session: ReturnType<typeof useMatchSession>;
  t: Copy;
  lang: Lang;
}) {
  const match = session.match!;
  const stats = match.stats;
  const pct = Math.round(stats.accuracy * 100);
  return (
    <main>
      <h2 className="aia-display" style={{ textTransform: 'uppercase' }}>{t.matchComplete}</h2>

      <div className="summary">
        <div className="stat aia-panel">
          <div className="value">{stats.finalBankroll}</div>
          <div className="label">{t.finalTokens}</div>
        </div>
        <div className="stat aia-panel">
          <div className="value">{pct}%</div>
          <div className="label">{t.accuracy}</div>
        </div>
        <div className="stat aia-panel">
          <div className="value" style={{ color: stats.netChipChange >= 0 ? 'var(--aia-color-text-success)' : 'var(--aia-color-text-danger)' }}>
            {stats.netChipChange >= 0 ? '+' : '−'}{Math.abs(stats.netChipChange)}
          </div>
          <div className="label">{t.netChange}</div>
        </div>
        <div className="stat aia-panel">
          <div className="value">{stats.correctAnswers}/10</div>
          <div className="label">{t.correctCount}</div>
        </div>
      </div>

      {session.mode === 'ranked' && match.rating && (
        <p>
          {t.rating}:{' '}
          <span className="rating-line">{Math.round(match.rating.rating)}</span>{' '}
          <span className="provisional-tag">{match.rating.provisional ? t.provisional : `elo-v1 · ${match.rating.subject}`}</span>
        </p>
      )}
      {session.mode === 'practice' && <p className="provisional-tag">{t.practiceNote}</p>}

      <h3 className="aia-display" style={{ textTransform: 'uppercase', marginTop: 'var(--aia-space-6)' }}>{t.reviewTitle}</h3>
      <p className="subtitle" style={{ color: 'var(--aia-color-text-secondary)' }}>{t.reviewNote}</p>

      <div className="review-list">
        {match.questionIds.map((qid, i) => {
          const q = findQuestion(qid);
          const s = match.settlements.find((x) => x.questionIndex === i);
          if (!q || !s) return null;
          return (
            <div key={qid} className="solution-box">
              <strong>
                {t.question} {i + 1}: {lang === 'vi' ? q.questionVi : q.questionEn}
              </strong>
              <p style={{ margin: 'var(--aia-space-2) 0 0' }}>
                {t.correctAnswer}: <strong>{q.correctAnswer}</strong> ·{' '}
                {s.outcome === 'correct' ? t.correct : s.outcome === 'timeout' ? t.timeout : t.incorrect}
              </p>
              <p style={{ margin: 'var(--aia-space-1) 0 0' }}>
                <strong>{t.explanation}:</strong> {lang === 'vi' ? q.solutionVi : q.solutionEn}
              </p>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 'var(--aia-space-6)', display: 'flex', gap: 'var(--aia-space-3)', flexWrap: 'wrap' }}>
        <button type="button" className="aia-button-primary" onClick={() => session.startMatch(session.mode)}>
          {t.playAgain}
        </button>
        <button type="button" className="btn-secondary" onClick={session.abandonMatch}>
          ✕
        </button>
      </div>
    </main>
  );
}

export default App;

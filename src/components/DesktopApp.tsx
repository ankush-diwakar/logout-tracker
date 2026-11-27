import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, History, Moon, Pencil, Sun, Timer } from 'lucide-react';
import type { ShiftModel } from '../types';
import { useFrameNow } from '../utils/countdown';
import { fmtClock, fmtDate } from '../utils/haptic';
import { BreakField, CountdownRing, HistoryList, LoginField, MoodPill, Sheet, ShiftField } from './ui';

type Step = 1 | 2 | 3;

const STEPS: { n: Step; label: string }[] = [
  { n: 1, label: 'Login' },
  { n: 2, label: 'Shift' },
  { n: 3, label: 'Countdown' },
];

const Kbd: React.FC<{ children: React.ReactNode }> = ({ children }) => <kbd className="d-kbd">{children}</kbd>;

export const DesktopApp: React.FC<{ m: ShiftModel }> = ({ m }) => {
  const now = useFrameNow();
  const c = m.calculation;
  const [step, setStep] = useState<Step>(1);
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd');
  const [historyOpen, setHistoryOpen] = useState(false);

  const canReach = useCallback(
    (s: Step) => s === 1 || (s === 2 && !!m.parsedTime) || (s === 3 && !!c),
    [m.parsedTime, c]
  );

  const go = useCallback(
    (s: Step) => {
      if (!canReach(s)) return;
      setDir(s >= step ? 'fwd' : 'back');
      setStep(s);
    },
    [canReach, step]
  );

  // Keyboard: Enter → next, Esc → back, plus quick shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (historyOpen || e.metaKey || e.ctrlKey || e.altKey) return;
      const inField = (e.target as HTMLElement)?.tagName === 'INPUT';

      if (e.key === 'Enter' && !inField) {
        if (step < 3) {
          e.preventDefault();
          go((step + 1) as Step);
        }
        return;
      }
      if (e.key === 'Escape') {
        if (inField) (e.target as HTMLElement).blur();
        else if (step > 1) go((step - 1) as Step);
        return;
      }
      if (inField) return;

      const k = e.key.toLowerCase();
      if (k === 'd') m.toggleTheme();
      else if (k === 'n') m.setCurrentTime();
      else if (k === 'c' && step === 3) m.copy();
      else if (k === 'h') setHistoryOpen(true);
      else if (step === 2 && '12345'.includes(k)) {
        m.setWorkPreset(['4.5', '8.0', '8.5', '9.0', 'custom'][Number(k) - 1]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, go, m, historyOpen]);

  return (
    <div className="d-app">
      {/* Top bar */}
      <header className="d-top">
        <div className="d-brand">
          <Timer size={18} strokeWidth={2.2} />
          <span>Logout</span>
        </div>
        <div className="d-top-right">
          <span className="d-clock">
            <span className="d-clock-date">{fmtDate(now)}</span>
            {fmtClock(now)}
          </span>
          <button
            type="button"
            className="ui-icon-btn"
            onClick={() => setHistoryOpen(true)}
            aria-label="History"
            title="History (H)"
          >
            <History size={17} />
          </button>
          <button
            type="button"
            className="ui-icon-btn"
            onClick={m.toggleTheme}
            aria-label="Toggle theme"
            title="Theme (D)"
          >
            {m.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </header>

      <main className="d-main">
        <div className="d-column">
          {/* Stepper */}
          <nav className="d-stepper" aria-label="Progress">
            {STEPS.map((s, i) => {
              const state = s.n === step ? 'current' : s.n < step ? 'done' : 'todo';
              return (
                <React.Fragment key={s.n}>
                  {i > 0 && <span className={`d-step-line ${s.n <= step ? 'filled' : ''}`} />}
                  <button
                    type="button"
                    className={`d-step ${state}`}
                    onClick={() => go(s.n)}
                    disabled={!canReach(s.n)}
                    aria-current={state === 'current' ? 'step' : undefined}
                  >
                    <span className="d-step-dot">{state === 'done' ? <Check size={13} strokeWidth={3} /> : s.n}</span>
                    <span className="d-step-label">{s.label}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </nav>

          {/* Step panel */}
          <section key={step} className={`d-panel d-panel-${dir}`}>
            {step === 1 && (
              <>
                <div className="d-heading">
                  <h1>When did you log in?</h1>
                  <p>Type it any way you like — 10 45, 9:54, 954.</p>
                </div>
                <LoginField m={m} autoFocus showLabel={false} onSubmit={() => go(2)} />
                <div className="d-actions">
                  <button type="button" className="ui-primary" disabled={!m.parsedTime} onClick={() => go(2)}>
                    Continue
                    <ArrowRight size={17} />
                    <Kbd>↵</Kbd>
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="d-heading">
                  <h1>How long is your shift?</h1>
                  <p>
                    Logged in at <strong>{m.parsedTime?.formatted12}</strong>. Pick a preset or set your own.
                  </p>
                </div>
                <ShiftField m={m} showLabel={false} />
                <BreakField m={m} />
                <div className="d-actions">
                  <button type="button" className="ui-secondary" onClick={() => go(1)}>
                    <ArrowLeft size={17} />
                    Back
                  </button>
                  <button type="button" className="ui-primary" disabled={!c} onClick={() => go(3)}>
                    {c ? `See countdown · ${c.logoutTime12}` : 'Enter a valid shift'}
                    <ArrowRight size={17} />
                    <Kbd>↵</Kbd>
                  </button>
                </div>
              </>
            )}

            {step === 3 && c && (
              <>
                <CountdownRing calculation={c} now={now} className="d-ring" />
                <div className="ui-out">
                  <span className="ui-out-label">Logout at</span>
                  <span className="ui-out-time">
                    {c.logoutTime12}
                    {c.isNextDay && <sup className="ui-out-nextday">+1</sup>}
                  </span>
                </div>

                <div className="d-summary">
                  <button type="button" className="d-summary-item" onClick={() => go(1)}>
                    <span className="ui-tile-label">Logged in</span>
                    <span className="d-summary-value">{c.loginTime12}</span>
                  </button>
                  <span className="d-summary-sep" />
                  <button type="button" className="d-summary-item" onClick={() => go(2)}>
                    <span className="ui-tile-label">Shift{c.breakMinutes > 0 ? ' + break' : ''}</span>
                    <span className="d-summary-value">
                      {c.workHoursFormatted}
                      {c.breakMinutes > 0 && <span className="ui-tile-extra"> +{c.breakMinutes}m</span>}
                    </span>
                  </button>
                  <Pencil size={14} className="d-summary-edit" />
                </div>

                <MoodPill m={m} />

                <div className="d-actions">
                  <button type="button" className={`ui-primary ${m.isCopied ? 'done' : ''}`} onClick={m.copy}>
                    {m.isCopied ? <Check size={17} /> : <Copy size={17} />}
                    {m.isCopied ? 'Copied' : 'Copy logout time'}
                    <Kbd>C</Kbd>
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      <footer className="d-foot">
        <span><Kbd>↵</Kbd> next</span>
        <span><Kbd>Esc</Kbd> back</span>
        <span><Kbd>N</Kbd> now</span>
        <span><Kbd>1</Kbd>–<Kbd>5</Kbd> shift</span>
        <span><Kbd>H</Kbd> history</span>
        <span><Kbd>D</Kbd> theme</span>
      </footer>

      <Sheet open={historyOpen} onClose={() => setHistoryOpen(false)} title="Recent">
        <HistoryList
          m={m}
          onPicked={() => {
            setHistoryOpen(false);
            setDir('fwd');
            setStep(3);
          }}
        />
      </Sheet>
    </div>
  );
};

import React, { useEffect } from 'react';
import { Shuffle, Trash2, X, Zap } from 'lucide-react';
import type { ShiftModel } from '../types';
import type { LogoutCalculation } from '../utils/timeCalc';
import { getCountdownState, getShiftWindow, splitDuration } from '../utils/countdown';
import { getMoodById } from '../utils/moods';
import { haptic } from '../utils/haptic';

/* ------------------------------------------------------------------ */
/* Sheet — bottom sheet on phones, centered dialog on desktop          */
/* ------------------------------------------------------------------ */

export const Sheet: React.FC<{ open: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({
  open,
  onClose,
  title,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  return (
    <div className={`ui-sheet-root ${open ? 'open' : ''}`} aria-hidden={!open} inert={!open}>
      <div className="ui-sheet-scrim" onClick={onClose} />
      <div className="ui-sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="ui-sheet-handle" />
        <div className="ui-sheet-head">
          <span className="ui-sheet-title">{title}</span>
          <button type="button" className="ui-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="ui-sheet-body">{children}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Countdown ring with millisecond readout                             */
/* ------------------------------------------------------------------ */

const R = 92;
const CIRC = 2 * Math.PI * R;

/** Each digit in a fixed-width cell so the readout never jitters. */
const Digits: React.FC<{ value: string }> = ({ value }) => (
  <>
    {value.split('').map((d, i) => (
      <span key={i} className="ui-dg">
        {d}
      </span>
    ))}
  </>
);

export const CountdownRing: React.FC<{
  calculation: LogoutCalculation | null;
  now: number;
  onClick?: () => void;
  className?: string;
}> = ({ calculation, now, onClick, className = '' }) => {
  const state = calculation
    ? getCountdownState(
        getShiftWindow(calculation.loginTotalMinutes, calculation.workMinutes + calculation.breakMinutes, now),
        now
      )
    : null;

  const progress = state?.progress ?? 0;
  const t = splitDuration(state?.ms ?? 0);
  const tipAngle = progress * 2 * Math.PI - Math.PI / 2;
  const sweepDeg = ((now % 1000) / 1000) * 360;

  const label = !state
    ? 'Set your login'
    : state.phase === 'upcoming'
    ? 'Starts in'
    : state.phase === 'done'
    ? 'Overtime'
    : 'Time left';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick, 'aria-label': 'Edit shift' } : {})}
      className={`ui-ring ${state?.phase ?? 'empty'} ${className}`}
    >
      <svg viewBox="0 0 200 200" className="ui-ring-svg" aria-hidden="true">
        <circle cx="100" cy="100" r={R} className="ui-ring-track" />
        <circle
          cx="100"
          cy="100"
          r={R}
          className="ui-ring-progress"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - progress)}
        />
        {state && progress > 0 && progress < 1 && (
          <circle cx={100 + R * Math.cos(tipAngle)} cy={100 + R * Math.sin(tipAngle)} r="4.5" className="ui-ring-tip" />
        )}
        {/* one revolution per second — the live heartbeat */}
        <g transform={`rotate(${sweepDeg} 100 100)`} className="ui-ring-sweep">
          <circle cx="100" cy="20" r="1.8" />
        </g>
      </svg>

      <div className="ui-ring-center">
        <span className="ui-ring-label">{label}</span>
        {state ? (
          <>
            <span className="ui-ring-time">
              {state.phase === 'done' && <span className="ui-ring-dim">+</span>}
              <Digits value={t.hh} />
              <span className="ui-colon">:</span>
              <Digits value={t.mm} />
              <span className="ui-colon">:</span>
              <span key={t.ss} className="digit-tick">
                <Digits value={t.ss} />
              </span>
            </span>
            <span className="ui-ring-ms">
              .<Digits value={t.mmm} />
            </span>
            <span className="ui-ring-sub">
              {state.phase === 'done' ? 'You’re free to go' : `${Math.floor(progress * 100)}% of shift`}
            </span>
          </>
        ) : (
          <span className="ui-ring-time ui-ring-dim">--:--:--</span>
        )}
      </div>
    </Tag>
  );
};

/* ------------------------------------------------------------------ */
/* Mood pill (icon + punchline, tap to shuffle)                        */
/* ------------------------------------------------------------------ */

export const MoodPill: React.FC<{ m: ShiftModel }> = ({ m }) => {
  const { Icon } = m.mood;
  return (
    <button
      type="button"
      className="ui-mood"
      onClick={() => {
        haptic();
        m.rerollMood();
      }}
      aria-label="Shuffle"
      title="Shuffle"
    >
      <span key={m.mood.id} className="ui-mood-icon">
        <Icon size={16} strokeWidth={2} />
      </span>
      <span className="ui-mood-text">{m.mood.punchline}</span>
      <Shuffle size={13} className="ui-mood-shuffle" />
    </button>
  );
};

/* ------------------------------------------------------------------ */
/* Form fields                                                         */
/* ------------------------------------------------------------------ */

const PRESETS = [
  { id: '4.5', label: '4.5h' },
  { id: '8.0', label: '8h' },
  { id: '8.5', label: '8.5h' },
  { id: '9.0', label: '9h' },
  { id: 'custom', label: 'Custom' },
];

const BREAKS = [
  { mins: 0, label: 'None' },
  { mins: 30, label: '30m' },
  { mins: 45, label: '45m' },
  { mins: 60, label: '1h' },
];

export const LoginField: React.FC<{
  m: ShiftModel;
  autoFocus?: boolean;
  onSubmit?: () => void;
  showLabel?: boolean;
}> = ({ m, autoFocus, onSubmit, showLabel = true }) => (
  <section className="ui-field">
    <div className="ui-field-head">
      {showLabel ? <span className="ui-field-label">Login time</span> : <span />}
      <button
        type="button"
        className="ui-chip"
        onClick={() => {
          haptic();
          m.setCurrentTime();
        }}
      >
        <Zap size={13} />
        Now
      </button>
    </div>
    <div className="ui-time-row">
      <input
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="next"
        autoFocus={autoFocus}
        value={m.loginInput}
        onChange={(e) => m.setLoginInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            (e.target as HTMLInputElement).blur();
            onSubmit?.();
          }
        }}
        placeholder="10 45"
        className={`ui-time-input ${m.loginError ? 'invalid' : ''}`}
        aria-label="Login time"
      />
      <div className="ui-seg ui-seg-ampm">
        {(['AM', 'PM'] as const).map((per) => (
          <button
            key={per}
            type="button"
            className={m.preferPeriod === per ? 'active' : ''}
            onClick={() => {
              haptic();
              m.setPreferPeriod(per);
            }}
          >
            {per}
          </button>
        ))}
      </div>
    </div>
    <span className={`ui-hint ${m.loginError ? 'error' : ''}`}>
      {m.parsedTime ? `→ ${m.parsedTime.formatted12}` : m.loginError ?? 'Any format: 10 45 · 9:54 · 954'}
    </span>
  </section>
);

export const ShiftField: React.FC<{ m: ShiftModel; showLabel?: boolean }> = ({ m, showLabel = true }) => (
  <section className="ui-field">
    <div className="ui-field-head">
      {showLabel ? <span className="ui-field-label">Shift length</span> : <span />}
      <span className="ui-field-value">{m.workDisplay}</span>
    </div>
    <div className="ui-seg">
      {PRESETS.map((pr) => (
        <button
          key={pr.id}
          type="button"
          className={m.workPreset === pr.id ? 'active' : ''}
          onClick={() => {
            haptic();
            m.setWorkPreset(pr.id);
          }}
        >
          {pr.label}
        </button>
      ))}
    </div>
    {m.workPreset === 'custom' && (
      <input
        type="text"
        inputMode="decimal"
        value={m.customWorkInput}
        onChange={(e) => m.setCustomWorkInput(e.target.value)}
        placeholder="7.5 · 6:30 · 8h 15m"
        className={`ui-text-input ${m.workValid ? '' : 'invalid'}`}
        aria-label="Custom shift length"
        autoFocus
      />
    )}
  </section>
);

export const BreakField: React.FC<{ m: ShiftModel }> = ({ m }) => (
  <section className="ui-field">
    <div className="ui-field-head">
      <span className="ui-field-label">Break</span>
    </div>
    <div className="ui-seg">
      {BREAKS.map((b) => (
        <button
          key={b.mins}
          type="button"
          className={m.breakMinutes === b.mins ? 'active' : ''}
          onClick={() => {
            haptic();
            m.setBreakMinutes(b.mins);
          }}
        >
          {b.label}
        </button>
      ))}
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* History list                                                        */
/* ------------------------------------------------------------------ */

export const HistoryList: React.FC<{ m: ShiftModel; onPicked: () => void }> = ({ m, onPicked }) => {
  if (m.history.length === 0) {
    return <p className="ui-empty">Copied logout times show up here.</p>;
  }
  return (
    <>
      <ul className="ui-list">
        {m.history.map((item) => {
          const { Icon } = getMoodById(item.moodId);
          return (
            <li key={item.id}>
              <button
                type="button"
                className="ui-list-row"
                onClick={() => {
                  haptic();
                  m.selectHistory(item);
                  onPicked();
                }}
              >
                <span className="ui-list-icon">
                  <Icon size={18} />
                </span>
                <span className="ui-list-main">
                  <span className="ui-list-title">Out {item.logoutTime12}</span>
                  <span className="ui-list-sub">
                    In {item.loginTime12} · {item.workHoursInput}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="ui-ghost" onClick={m.clearHistory}>
        <Trash2 size={15} />
        Clear history
      </button>
    </>
  );
};

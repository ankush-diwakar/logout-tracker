import React, { useState } from 'react';
import { Check, Copy, History, Moon, Sun } from 'lucide-react';
import type { ShiftModel } from '../types';
import { useFrameNow } from '../utils/countdown';
import { fmtClock, fmtDate, haptic } from '../utils/haptic';
import { BreakField, CountdownRing, HistoryList, LoginField, MoodPill, Sheet, ShiftField } from './ui';

export const MobileApp: React.FC<{ m: ShiftModel }> = ({ m }) => {
  const now = useFrameNow();
  const c = m.calculation;
  const [editOpen, setEditOpen] = useState(() => !c);
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <div className="m-app">
      <header className="m-top">
        <div className="m-top-meta">
          <span className="m-top-date">{fmtDate(now)}</span>
          <span className="m-top-clock">{fmtClock(now)}</span>
        </div>
        <div className="m-top-actions">
          <button
            type="button"
            className="ui-icon-btn"
            onClick={() => {
              haptic();
              m.toggleTheme();
            }}
            aria-label="Toggle theme"
          >
            {m.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button type="button" className="ui-icon-btn" onClick={() => setHistoryOpen(true)} aria-label="History">
            <History size={18} />
          </button>
        </div>
      </header>

      <main className="m-hero">
        <CountdownRing calculation={c} now={now} onClick={() => setEditOpen(true)} className="m-ring" />
        <div className="ui-out">
          <span className="ui-out-label">Logout at</span>
          <span className="ui-out-time">
            {c ? c.logoutTime12 : '—'}
            {c?.isNextDay && <sup className="ui-out-nextday">+1</sup>}
          </span>
          <div className="m-mood">
            <MoodPill m={m} />
          </div>
        </div>
      </main>

      <footer className="m-dock">
        <div className="m-tiles">
          <button type="button" className="ui-tile" onClick={() => setEditOpen(true)}>
            <span className="ui-tile-label">Logged in</span>
            <span className="ui-tile-value">{c ? c.loginTime12 : 'Not set'}</span>
          </button>
          <button type="button" className="ui-tile" onClick={() => setEditOpen(true)}>
            <span className="ui-tile-label">Shift{c && c.breakMinutes > 0 ? ' + break' : ''}</span>
            <span className="ui-tile-value">
              {c ? c.workHoursFormatted : m.workDisplay}
              {c && c.breakMinutes > 0 && <span className="ui-tile-extra"> +{c.breakMinutes}m</span>}
            </span>
          </button>
        </div>
        <button
          type="button"
          className={`ui-primary ${m.isCopied ? 'done' : ''}`}
          disabled={!c}
          onClick={() => {
            haptic();
            m.copy();
          }}
        >
          {m.isCopied ? <Check size={18} /> : <Copy size={18} />}
          <span>{m.isCopied ? 'Copied' : 'Copy logout time'}</span>
        </button>
      </footer>

      <Sheet open={editOpen} onClose={() => c && setEditOpen(false)} title="Your shift">
        <LoginField m={m} />
        <ShiftField m={m} />
        <BreakField m={m} />
        <button
          type="button"
          className="ui-primary"
          disabled={!c}
          onClick={() => {
            haptic();
            setEditOpen(false);
          }}
        >
          {c ? `Done · out at ${c.logoutTime12}` : 'Enter a valid time'}
        </button>
      </Sheet>

      <Sheet open={historyOpen} onClose={() => setHistoryOpen(false)} title="Recent">
        <HistoryList m={m} onPicked={() => setHistoryOpen(false)} />
      </Sheet>
    </div>
  );
};

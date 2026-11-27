import React from 'react';
import { getCountdownState, getShiftWindow, splitDuration, useFrameNow } from '../utils/countdown';

interface PreciseCountdownProps {
  loginTotalMinutes: number;
  durationMinutes: number;
}

/** Compact millisecond countdown used on the desktop result card. */
export const PreciseCountdown: React.FC<PreciseCountdownProps> = ({ loginTotalMinutes, durationMinutes }) => {
  const now = useFrameNow();
  const state = getCountdownState(getShiftWindow(loginTotalMinutes, durationMinutes, now), now);
  const t = splitDuration(state.ms);
  const label = state.phase === 'upcoming' ? 'Starts in' : state.phase === 'done' ? 'Overtime' : 'Time left';

  return (
    <div className="precise-countdown">
      <span className="text-label" style={{ color: 'var(--color-muted)', textTransform: 'uppercase' }}>
        {label}
      </span>
      <span className="precise-countdown-digits">
        {state.phase === 'done' && '+'}
        {t.hh}:{t.mm}:<span key={t.ss} className="digit-tick">{t.ss}</span>
        <span className="precise-countdown-ms">.{t.mmm}</span>
      </span>
    </div>
  );
};

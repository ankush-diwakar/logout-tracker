import { useEffect, useState } from 'react';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ShiftWindow {
  start: number; // epoch ms
  end: number; // epoch ms
}

export type CountdownPhase = 'upcoming' | 'active' | 'done';

export interface CountdownState {
  phase: CountdownPhase;
  /** ms until start (upcoming), until end (active), or since end (done) */
  ms: number;
  /** 0..1 shift progress */
  progress: number;
}

/**
 * Resolve the real start/end instants of the shift relative to `now`.
 * Handles overnight shifts: if today's login is still in the future but
 * yesterday's shift (same login time) hasn't ended yet, we're inside that one.
 */
export function getShiftWindow(
  loginTotalMinutes: number,
  durationMinutes: number,
  now: number = Date.now()
): ShiftWindow {
  const d = new Date(now);
  d.setHours(Math.floor(loginTotalMinutes / 60), loginTotalMinutes % 60, 0, 0);
  let start = d.getTime();
  const duration = durationMinutes * 60_000;
  if (start > now && start - DAY_MS + duration > now) {
    start -= DAY_MS;
  }
  return { start, end: start + duration };
}

export function getCountdownState(win: ShiftWindow, now: number): CountdownState {
  if (now < win.start) return { phase: 'upcoming', ms: win.start - now, progress: 0 };
  if (now >= win.end) return { phase: 'done', ms: now - win.end, progress: 1 };
  return {
    phase: 'active',
    ms: win.end - now,
    progress: (now - win.start) / (win.end - win.start),
  };
}

export function splitDuration(ms: number) {
  const t = Math.max(0, Math.floor(ms));
  const h = Math.floor(t / 3_600_000);
  const m = Math.floor((t % 3_600_000) / 60_000);
  const s = Math.floor((t % 60_000) / 1000);
  const milli = t % 1000;
  return {
    hh: String(h).padStart(2, '0'),
    mm: String(m).padStart(2, '0'),
    ss: String(s).padStart(2, '0'),
    mmm: String(milli).padStart(3, '0'),
  };
}

/** Current epoch ms, refreshed every animation frame (pauses when tab is hidden). */
export function useFrameNow(active = true): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    let id = 0;
    const loop = () => {
      setNow(Date.now());
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [active]);
  return now;
}

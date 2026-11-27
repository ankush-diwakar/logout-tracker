export const haptic = () => {
  try {
    navigator.vibrate?.(8);
  } catch {
    /* unsupported */
  }
};

export const fmtClock = (ms: number) =>
  new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export const fmtDate = (ms: number) =>
  new Date(ms).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });

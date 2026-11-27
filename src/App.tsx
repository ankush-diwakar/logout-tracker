import { useState, useEffect, useMemo, useCallback, useSyncExternalStore } from 'react';
import { MobileApp } from './components/MobileApp';
import { DesktopApp } from './components/DesktopApp';
import { parseFlexibleTime, parseWorkingHours } from './utils/timeParser';
import { calculateLogoutTime } from './utils/timeCalc';
import type { LogoutCalculation } from './utils/timeCalc';
import { getRandomMood } from './utils/moods';
import type { LogoutMood } from './utils/moods';
import type { ThemeMode, CalculationHistoryItem, ShiftModel } from './types';

const MOBILE_QUERY = '(max-width: 768px)';

function useIsMobile(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(MOBILE_QUERY);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(MOBILE_QUERY).matches
  );
}

function legacyCopy(text: string): boolean {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok: boolean;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

export function App() {
  const isMobile = useIsMobile();

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = safeGet('off_logout_theme');
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });

  // Minute-resolution clock for the calculation (the ring has its own per-frame clock)
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  useEffect(() => {
    const id = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const [loginInput, setLoginInput] = useState<string>('10 45');
  const [preferPeriod, setPreferPeriod] = useState<'AM' | 'PM'>('AM');
  const [workPreset, setWorkPreset] = useState<string>('8.5');
  const [customWorkInput, setCustomWorkInput] = useState<string>('8.5');
  const [breakMinutes, setBreakMinutes] = useState<number>(0);
  const [mood, setMood] = useState<LogoutMood>(() => getRandomMood());
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const [history, setHistory] = useState<CalculationHistoryItem[]>(() => {
    try {
      const saved = safeGet('off_logout_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    safeSet('off_logout_theme', theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#000000' : '#ffffff');
  }, [theme]);

  const parseResult = useMemo(() => parseFlexibleTime(loginInput, preferPeriod), [loginInput, preferPeriod]);

  const workHoursResult = useMemo(
    () => parseWorkingHours(workPreset === 'custom' ? customWorkInput : parseFloat(workPreset)),
    [workPreset, customWorkInput]
  );

  const calculation: LogoutCalculation | null = useMemo(() => {
    if (!parseResult.success || !parseResult.time || !workHoursResult.isValid) return null;
    return calculateLogoutTime(
      parseResult.time.hours,
      parseResult.time.minutes,
      workHoursResult.totalMinutes,
      breakMinutes,
      currentDate
    );
  }, [parseResult, workHoursResult, breakMinutes, currentDate]);

  const recordHistory = useCallback(() => {
    if (!calculation) return;
    const item: CalculationHistoryItem = {
      id: `${calculation.loginTime12}-${calculation.workMinutes}-${Date.now()}`,
      loginInput,
      workHoursInput: workHoursResult.display,
      loginTime12: calculation.loginTime12,
      logoutTime12: calculation.logoutTime12,
      moodId: mood.id,
      timestamp: Date.now(),
    };
    setHistory((prev) => {
      if (prev[0]?.loginTime12 === item.loginTime12 && prev[0]?.logoutTime12 === item.logoutTime12) return prev;
      const updated = [item, ...prev.filter((h) => h.loginTime12 !== item.loginTime12)].slice(0, 5);
      safeSet('off_logout_history', JSON.stringify(updated));
      return updated;
    });
  }, [calculation, loginInput, workHoursResult.display, mood.id]);

  const setCurrentTime = useCallback(() => {
    const now = new Date();
    const h = now.getHours();
    setLoginInput(`${h}:${now.getMinutes().toString().padStart(2, '0')}`);
    setPreferPeriod(h >= 12 ? 'PM' : 'AM');
  }, []);

  const copy = useCallback(() => {
    if (!calculation) return;
    recordHistory();
    const text = `Logout time: ${calculation.logoutTime12} (${calculation.logoutTime24})`;
    const done = () => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    };
    // navigator.clipboard is undefined on plain http (e.g. phone testing over LAN)
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done, () => legacyCopy(text) && done());
    } else if (legacyCopy(text)) {
      done();
    }
  }, [calculation, recordHistory]);

  const model: ShiftModel = {
    calculation,
    loginInput,
    setLoginInput,
    parsedTime: parseResult.time,
    loginError: parseResult.error,
    preferPeriod,
    setPreferPeriod,
    setCurrentTime,
    workPreset,
    setWorkPreset,
    customWorkInput,
    setCustomWorkInput,
    breakMinutes,
    setBreakMinutes,
    workDisplay: workHoursResult.display,
    workValid: workHoursResult.isValid,
    mood,
    rerollMood: () => setMood((prev) => getRandomMood(prev.id)),
    copy,
    isCopied,
    theme,
    toggleTheme: () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')),
    history,
    selectHistory: (item) => setLoginInput(item.loginInput),
    clearHistory: () => {
      setHistory([]);
      safeSet('off_logout_history', null);
    },
  };

  return isMobile ? <MobileApp m={model} /> : <DesktopApp m={model} />;
}

export default App;

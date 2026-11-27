import type { LogoutCalculation } from './utils/timeCalc';
import type { ParsedTime } from './utils/timeParser';
import type { LogoutMood } from './utils/moods';

export type ThemeMode = 'dark' | 'light';

export interface CalculationHistoryItem {
  id: string;
  loginInput: string;
  workHoursInput: string;
  loginTime12: string;
  logoutTime12: string;
  moodId?: string;
  timestamp: number;
}

/** Everything both the mobile and desktop views need, owned by App. */
export interface ShiftModel {
  calculation: LogoutCalculation | null;

  loginInput: string;
  setLoginInput: (v: string) => void;
  parsedTime?: ParsedTime;
  loginError?: string;
  preferPeriod: 'AM' | 'PM';
  setPreferPeriod: (p: 'AM' | 'PM') => void;
  setCurrentTime: () => void;

  workPreset: string;
  setWorkPreset: (p: string) => void;
  customWorkInput: string;
  setCustomWorkInput: (v: string) => void;
  breakMinutes: number;
  setBreakMinutes: (m: number) => void;
  workDisplay: string;
  workValid: boolean;

  mood: LogoutMood;
  rerollMood: () => void;
  copy: () => void;
  isCopied: boolean;

  theme: ThemeMode;
  toggleTheme: () => void;

  history: CalculationHistoryItem[];
  selectHistory: (item: CalculationHistoryItem) => void;
  clearHistory: () => void;
}

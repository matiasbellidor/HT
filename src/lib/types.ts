/** A calendar day in Buenos Aires time, formatted YYYY-MM-DD. */
export type DateKey = string;

export type Habit = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  description?: string;
  targetPerDay: number;
  createdAt: string; // ISO timestamp
  archived: boolean;
  completions: Record<DateKey, number>; // dateKey -> count
};

export type WaterState = {
  dateKey: DateKey;
  glasses: number;
  goal: number;
};

export type FapState = {
  startDate: DateKey;
  bestStreak: number;
  lastResetAt: string | null;
};

export type Mood = 1 | 2 | 3 | 4 | 5;

export type MoodEntry = {
  dateKey: DateKey;
  mood: Mood;
};

export type Theme = "dark" | "light";

/** The slice of the store that is backed up, restored and persisted. */
export type AppData = {
  habits: Habit[];
  water: WaterState;
  /** Glasses per day for finished days (today is mirrored from `water`). */
  waterLog: Record<DateKey, number>;
  fap: FapState;
  moods: Record<DateKey, Mood>;
  theme: Theme;
  /** Last day the "perfect day" celebration already fired, so it only plays once. */
  celebratedDay: DateKey | null;
};

export type TabId = "inicio" | "habitos" | "progreso" | "agua" | "rachas" | "ajustes";

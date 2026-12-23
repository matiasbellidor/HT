import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_WATER_GOAL, STORAGE_KEY } from "../config";
import { sanitizeAppData } from "../lib/backup";
import { dateKeyInBA } from "../lib/dates";
import { resetFap } from "../lib/fap";
import { createHabit, cycleCount, normalizeInput, type HabitInput } from "../lib/habits";
import { STARTER_HABITS } from "../lib/palette";
import { clampGlasses, clampGoal, rolloverWater } from "../lib/water";
import type { AppData, DateKey, Habit, Mood, Theme } from "../lib/types";

type Actions = {
  addHabit: (input: HabitInput) => string;
  updateHabit: (id: string, input: HabitInput) => void;
  deleteHabit: (id: string) => void;
  setArchived: (id: string, archived: boolean) => void;
  /** Cycles the completion count of a habit on a past or current day. Future days are ignored. */
  toggleCompletion: (id: string, key: DateKey) => void;

  rollover: (today?: DateKey) => void;
  addGlass: () => number;
  removeGlass: () => number;
  setWaterGoal: (goal: number) => void;

  restartStreak: () => void;
  setStreakStart: (key: DateKey) => void;

  setMood: (key: DateKey, mood: Mood | null) => void;
  setTheme: (theme: Theme) => void;
  markCelebrated: (key: DateKey) => void;

  replaceAll: (data: AppData) => void;
  wipeAll: () => void;
};

export type StoreState = AppData & Actions;

function blankData(): AppData {
  const today = dateKeyInBA();
  return {
    habits: [],
    water: { dateKey: today, glasses: 0, goal: DEFAULT_WATER_GOAL },
    waterLog: {},
    fap: { startDate: today, bestStreak: 0, lastResetAt: null },
    moods: {},
    theme: "dark",
    celebratedDay: null,
  };
}

/** First run only: the four starter habits. Persisted state wins afterwards, even when empty. */
function seededData(): AppData {
  const nowIso = new Date().toISOString();
  return {
    ...blankData(),
    habits: STARTER_HABITS.map((starter) => createHabit({ ...starter, targetPerDay: 1 }, nowIso)),
  };
}

function pickData(state: StoreState): AppData {
  return {
    habits: state.habits,
    water: state.water,
    waterLog: state.waterLog,
    fap: state.fap,
    moods: state.moods,
    theme: state.theme,
    celebratedDay: state.celebratedDay,
  };
}

function mapHabit(habits: Habit[], id: string, change: (habit: Habit) => Habit): Habit[] {
  return habits.map((habit) => (habit.id === id ? change(habit) : habit));
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      ...seededData(),

      addHabit: (input) => {
        const habit = createHabit(input, new Date().toISOString());
        set((state) => ({ habits: [...state.habits, habit] }));
        return habit.id;
      },

      updateHabit: (id, input) => {
        const clean = normalizeInput(input);
        set((state) => ({
          habits: mapHabit(state.habits, id, (habit) => {
            const { description: _previous, ...rest } = habit;
            return { ...rest, ...clean };
          }),
        }));
      },

      deleteHabit: (id) => set((state) => ({ habits: state.habits.filter((habit) => habit.id !== id) })),

      setArchived: (id, archived) =>
        set((state) => ({ habits: mapHabit(state.habits, id, (habit) => ({ ...habit, archived })) })),

      toggleCompletion: (id, key) => {
        if (key > dateKeyInBA()) return;
        set((state) => ({
          habits: mapHabit(state.habits, id, (habit) => {
            const next = cycleCount(habit.completions[key] ?? 0, habit.targetPerDay);
            const completions = { ...habit.completions };
            if (next === 0) delete completions[key];
            else completions[key] = next;
            return { ...habit, completions };
          }),
        }));
      },

      rollover: (today = dateKeyInBA()) => {
        const { water, waterLog } = get();
        if (water.dateKey === today) return;
        set(rolloverWater({ water, waterLog }, today));
      },

      addGlass: () => {
        get().rollover();
        const next = clampGlasses(get().water.glasses + 1);
        set((state) => {
          const water = { ...state.water, glasses: next };
          return { water, waterLog: { ...state.waterLog, [water.dateKey]: next } };
        });
        return next;
      },

      removeGlass: () => {
        get().rollover();
        const next = clampGlasses(get().water.glasses - 1);
        set((state) => {
          const water = { ...state.water, glasses: next };
          const waterLog = { ...state.waterLog };
          if (next > 0) waterLog[water.dateKey] = next;
          else delete waterLog[water.dateKey];
          return { water, waterLog };
        });
        return next;
      },

      setWaterGoal: (goal) => {
        get().rollover();
        set((state) => ({ water: { ...state.water, goal: clampGoal(goal) } }));
      },

      restartStreak: () =>
        set((state) => ({ fap: resetFap(state.fap, dateKeyInBA(), new Date().toISOString()) })),

      setStreakStart: (key) => {
        const today = dateKeyInBA();
        const start = key > today ? today : key;
        set((state) => ({ fap: { ...state.fap, startDate: start } }));
      },

      setMood: (key, mood) =>
        set((state) => {
          const moods = { ...state.moods };
          if (mood === null) delete moods[key];
          else moods[key] = mood;
          return { moods };
        }),

      setTheme: (theme) => set({ theme }),

      markCelebrated: (key) => set({ celebratedDay: key }),

      replaceAll: (data) => set({ ...data }),

      wipeAll: () => set({ ...blankData() }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      partialize: (state) => pickData(state as StoreState),
      // Stored state is validated on load, so a hand-edited or corrupted entry cannot crash the app.
      merge: (persisted, current) => {
        const clean = sanitizeAppData(persisted);
        return clean ? { ...current, ...clean } : current;
      },
    },
  ),
);

/** Exposed for backups and tests: the data slice of the current state. */
export function snapshot(): AppData {
  return pickData(useStore.getState());
}

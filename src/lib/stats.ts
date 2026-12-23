import { addDaysToKey, daysBetween, dateKeyInBA } from "./dates";
import type { DateKey, Habit } from "./types";

export function isDone(habit: Habit, key: DateKey): boolean {
  return (habit.completions[key] ?? 0) >= habit.targetPerDay;
}

export function activeHabits(habits: Habit[]): Habit[] {
  return habits.filter((habit) => !habit.archived);
}

/**
 * First day a habit counts. A habit created on Wednesday that the user backfills on Monday
 * counts from Monday, so a past check-in is never ignored.
 */
export function habitStartKey(habit: Habit): DateKey {
  const created = dateKeyInBA(new Date(habit.createdAt));
  const earliest = Object.keys(habit.completions).sort()[0];
  return earliest && earliest < created ? earliest : created;
}

export type DayRate = { done: number; total: number; rate: number | null };

/** Share of active habits completed on a day, counting only habits that already existed. */
export function dayRate(habits: Habit[], key: DateKey): DayRate {
  const existing = activeHabits(habits).filter((habit) => habitStartKey(habit) <= key);
  const done = existing.filter((habit) => isDone(habit, key)).length;
  return { done, total: existing.length, rate: existing.length === 0 ? null : done / existing.length };
}

/** Average of the daily rates over days that had at least one habit. Null when nothing applies. */
export function averageRate(habits: Habit[], keys: DateKey[]): number | null {
  const rates = keys.map((key) => dayRate(habits, key).rate).filter((rate): rate is number => rate !== null);
  if (rates.length === 0) return null;
  return rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
}

/** Consecutive completed days ending today, or ending yesterday when today is still open. */
export function currentStreak(habit: Habit, todayKey: DateKey): number {
  let cursor = isDone(habit, todayKey) ? todayKey : addDaysToKey(todayKey, -1);
  let streak = 0;
  while (isDone(habit, cursor)) {
    streak += 1;
    cursor = addDaysToKey(cursor, -1);
  }
  return streak;
}

/** Longest run of consecutive completed days in the whole history. */
export function bestStreak(habit: Habit): number {
  const days = Object.keys(habit.completions)
    .filter((key) => isDone(habit, key))
    .sort();
  let best = 0;
  let run = 0;
  let previous: DateKey | null = null;
  for (const key of days) {
    run = previous !== null && daysBetween(previous, key) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = key;
  }
  return best;
}

/** Number of days in `keys` on which the habit reached its target. */
export function daysDone(habit: Habit, keys: DateKey[]): number {
  return keys.filter((key) => isDone(habit, key)).length;
}

/** Intensity 0-4 for a heatmap cell: 0 is empty, 4 is target reached. */
export function heatLevel(habit: Habit, key: DateKey): 0 | 1 | 2 | 3 | 4 {
  const count = habit.completions[key] ?? 0;
  if (count <= 0) return 0;
  const ratio = count / habit.targetPerDay;
  if (ratio >= 1) return 4;
  if (ratio >= 2 / 3) return 3;
  if (ratio >= 1 / 3) return 2;
  return 1;
}

/** Spanish plural: 1 "día", 2 "días". */
export function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

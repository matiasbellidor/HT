import { activeHabits, isDone } from "./stats";
import type { AppData, DateKey } from "./types";
import { glassesToday } from "./water";

/** A perfect day: at least one active habit, all of them done, and the water goal met. */
export function isPerfectDay(data: Pick<AppData, "habits" | "water">, today: DateKey): boolean {
  const active = activeHabits(data.habits);
  return (
    active.length > 0 &&
    active.every((habit) => isDone(habit, today)) &&
    glassesToday(data.water, today) >= data.water.goal
  );
}

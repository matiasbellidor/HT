import { MAX_GLASSES, MAX_WATER_GOAL, MIN_WATER_GOAL } from "../config";
import type { DateKey, WaterState } from "./types";

export type WaterSlice = { water: WaterState; waterLog: Record<DateKey, number> };

/**
 * Midnight reset (Buenos Aires). The previous day's total is archived into `waterLog`,
 * and the counter starts again at zero for the new day. Calling it twice is harmless.
 */
export function rolloverWater(slice: WaterSlice, today: DateKey): WaterSlice {
  if (slice.water.dateKey === today) return slice;
  const waterLog = { ...slice.waterLog };
  if (slice.water.glasses > 0) waterLog[slice.water.dateKey] = slice.water.glasses;
  return {
    water: { dateKey: today, glasses: waterLog[today] ?? 0, goal: slice.water.goal },
    waterLog,
  };
}

/** Glasses for `today`, correct even in the instant before the rollover has been applied. */
export function glassesToday(water: WaterState, today: DateKey): number {
  return water.dateKey === today ? water.glasses : 0;
}

/** Glasses drunk on `key`: today comes from the live counter, other days from the archive. */
export function glassesOn(slice: WaterSlice, key: DateKey, today: DateKey): number {
  if (key === today) return glassesToday(slice.water, today);
  if (key === slice.water.dateKey) return slice.water.glasses;
  return slice.waterLog[key] ?? 0;
}

export function clampGoal(goal: number): number {
  return Math.min(MAX_WATER_GOAL, Math.max(MIN_WATER_GOAL, Math.round(goal)));
}

export function clampGlasses(glasses: number): number {
  return Math.min(MAX_GLASSES, Math.max(0, Math.round(glasses)));
}

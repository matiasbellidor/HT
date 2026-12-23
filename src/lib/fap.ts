import { MILESTONES } from "../config";
import { daysBetween } from "./dates";
import type { DateKey, FapState } from "./types";

/** Days since the start date. Never negative, even if the start date is edited into the future. */
export function fapDays(fap: FapState, today: DateKey): number {
  return Math.max(0, daysBetween(fap.startDate, today));
}

export function fapBest(fap: FapState, today: DateKey): number {
  return Math.max(fap.bestStreak, fapDays(fap, today));
}

/** Restarts the streak today and banks the current run into the best streak. */
export function resetFap(fap: FapState, today: DateKey, nowIso: string): FapState {
  return { startDate: today, bestStreak: fapBest(fap, today), lastResetAt: nowIso };
}

export function reachedMilestones(days: number): number[] {
  return MILESTONES.filter((milestone) => days >= milestone);
}

export function nextMilestone(days: number): number | null {
  return MILESTONES.find((milestone) => milestone > days) ?? null;
}

/** 0-1 progress between the last reached milestone and the next one. */
export function milestoneProgress(days: number): number {
  const next = nextMilestone(days);
  if (next === null) return 1;
  const previous = [...MILESTONES].reverse().find((milestone) => milestone <= days) ?? 0;
  return (days - previous) / (next - previous);
}

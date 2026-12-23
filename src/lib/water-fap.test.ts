import { describe, expect, it } from "vitest";
import { fapBest, fapDays, milestoneProgress, nextMilestone, reachedMilestones, resetFap } from "./fap";
import { clampGoal, glassesOn, glassesToday, rolloverWater } from "./water";

describe("water midnight reset", () => {
  const slice = {
    water: { dateKey: "2026-12-21", glasses: 6, goal: 8 },
    waterLog: { "2026-12-20": 8 },
  };

  it("archives yesterday and starts today at zero", () => {
    const next = rolloverWater(slice, "2026-12-22");
    expect(next.water).toEqual({ dateKey: "2026-12-22", glasses: 0, goal: 8 });
    expect(next.waterLog).toEqual({ "2026-12-20": 8, "2026-12-21": 6 });
  });

  it("is a no-op on the same day and idempotent afterwards", () => {
    expect(rolloverWater(slice, "2026-12-21")).toBe(slice);
    const once = rolloverWater(slice, "2026-12-22");
    expect(rolloverWater(once, "2026-12-22")).toBe(once);
  });

  it("reads zero for today before the rollover runs", () => {
    expect(glassesToday(slice.water, "2026-12-22")).toBe(0);
    expect(glassesToday(slice.water, "2026-12-21")).toBe(6);
  });

  it("reads any day from the live counter or the archive", () => {
    expect(glassesOn(slice, "2026-12-21", "2026-12-22")).toBe(6);
    expect(glassesOn(slice, "2026-12-20", "2026-12-22")).toBe(8);
    expect(glassesOn(slice, "2026-12-19", "2026-12-22")).toBe(0);
  });

  it("keeps the goal in range", () => {
    expect(clampGoal(0)).toBe(1);
    expect(clampGoal(99)).toBe(20);
    expect(clampGoal(7.6)).toBe(8);
  });
});

describe("days without FAP", () => {
  const fap = { startDate: "2026-12-12", bestStreak: 5, lastResetAt: null };

  it("counts whole days since the start date", () => {
    expect(fapDays(fap, "2026-12-12")).toBe(0);
    expect(fapDays(fap, "2026-12-22")).toBe(10);
  });

  it("never goes negative", () => {
    expect(fapDays({ ...fap, startDate: "2026-12-30" }, "2026-12-22")).toBe(0);
  });

  it("reports the larger of the stored best and the current run", () => {
    expect(fapBest(fap, "2026-12-22")).toBe(10);
    expect(fapBest(fap, "2026-12-14")).toBe(5);
  });

  it("restarts today and banks the run that just ended", () => {
    const reset = resetFap(fap, "2026-12-22", "2026-12-22T15:00:00.000Z");
    expect(reset).toEqual({ startDate: "2026-12-22", bestStreak: 10, lastResetAt: "2026-12-22T15:00:00.000Z" });
    expect(fapDays(reset, "2026-12-22")).toBe(0);
  });

  it("tracks milestones 1, 3, 7, 14, 30, 60, 90", () => {
    expect(reachedMilestones(0)).toEqual([]);
    expect(reachedMilestones(7)).toEqual([1, 3, 7]);
    expect(reachedMilestones(120)).toEqual([1, 3, 7, 14, 30, 60, 90]);
    expect(nextMilestone(7)).toBe(14);
    expect(nextMilestone(90)).toBeNull();
    expect(milestoneProgress(0)).toBe(0);
    expect(milestoneProgress(10)).toBeCloseTo((10 - 7) / (14 - 7));
    expect(milestoneProgress(95)).toBe(1);
  });
});

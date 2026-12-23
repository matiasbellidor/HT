import { describe, expect, it } from "vitest";
import { addDaysToKey } from "./dates";
import { averageRate, bestStreak, currentStreak, dayRate, heatLevel, isDone, plural } from "./stats";
import type { Habit } from "./types";

function habit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: "h1",
    name: "Leer",
    emoji: "📚",
    color: "#F2A93B",
    targetPerDay: 1,
    createdAt: "2026-12-01T12:00:00Z",
    archived: false,
    completions: {},
    ...overrides,
  };
}

function run(start: string, length: number): Record<string, number> {
  return Object.fromEntries(Array.from({ length }, (_, index) => [addDaysToKey(start, index), 1]));
}

describe("completion", () => {
  it("needs the full target to count as done", () => {
    const water = habit({ targetPerDay: 3, completions: { "2026-12-20": 2, "2026-12-21": 3 } });
    expect(isDone(water, "2026-12-20")).toBe(false);
    expect(isDone(water, "2026-12-21")).toBe(true);
    expect(heatLevel(water, "2026-12-20")).toBe(3);
    expect(heatLevel(water, "2026-12-21")).toBe(4);
    expect(heatLevel(water, "2026-12-19")).toBe(0);
  });
});

describe("streaks", () => {
  it("counts the run ending today", () => {
    const h = habit({ completions: run("2026-12-18", 5) }); // 18..22
    expect(currentStreak(h, "2026-12-22")).toBe(5);
  });

  it("keeps the streak alive while today is still open", () => {
    const h = habit({ completions: run("2026-12-18", 4) }); // 18..21, today the 22nd not done yet
    expect(currentStreak(h, "2026-12-22")).toBe(4);
  });

  it("drops to zero after a missed day", () => {
    const h = habit({ completions: run("2026-12-15", 3) }); // 15..17
    expect(currentStreak(h, "2026-12-22")).toBe(0);
  });

  it("finds the best run in the whole history", () => {
    const h = habit({ completions: { ...run("2026-12-01", 3), ...run("2026-12-10", 6), ...run("2026-12-20", 2) } });
    expect(bestStreak(h)).toBe(6);
    expect(bestStreak(habit())).toBe(0);
  });
});

describe("daily rate", () => {
  const a = habit({ id: "a", completions: { "2026-12-21": 1, "2026-12-22": 1 } });
  const b = habit({ id: "b", completions: { "2026-12-22": 1 } });
  const archived = habit({ id: "c", archived: true, completions: { "2026-12-22": 1 } });

  it("ignores archived habits", () => {
    expect(dayRate([a, b, archived], "2026-12-22")).toEqual({ done: 2, total: 2, rate: 1 });
    expect(dayRate([a, b, archived], "2026-12-21")).toEqual({ done: 1, total: 2, rate: 0.5 });
  });

  it("does not count a habit before it existed", () => {
    const late = habit({ id: "late", createdAt: "2026-12-20T12:00:00Z" });
    expect(dayRate([late], "2026-12-10").total).toBe(0);
    expect(dayRate([late], "2026-12-10").rate).toBeNull();
  });

  it("counts a backfilled day even when it predates creation", () => {
    const backfilled = habit({ createdAt: "2026-12-20T12:00:00Z", completions: { "2026-12-18": 1 } });
    expect(dayRate([backfilled], "2026-12-18")).toEqual({ done: 1, total: 1, rate: 1 });
  });

  it("averages only over days that had habits", () => {
    expect(averageRate([a, b], ["2026-12-21", "2026-12-22"])).toBe(0.75);
    expect(averageRate([], ["2026-12-21"])).toBeNull();
  });
});

describe("plural", () => {
  it("handles one and many", () => {
    expect(plural(1, "día", "días")).toBe("1 día");
    expect(plural(0, "día", "días")).toBe("0 días");
    expect(plural(8, "vaso", "vasos")).toBe("8 vasos");
  });
});

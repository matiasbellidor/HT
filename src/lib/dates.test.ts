import { describe, expect, it } from "vitest";
import {
  addDaysToKey,
  dateKeyInBA,
  daysBetween,
  formatClock,
  formatToday,
  hourInBA,
  isValidDateKey,
  lastDays,
  monthGrid,
  weekKeys,
} from "./dates";

describe("Buenos Aires day key", () => {
  it("uses the Buenos Aires date, not UTC", () => {
    // 02:30 UTC on the 22nd is 23:30 on the 21st in Buenos Aires (UTC-3).
    expect(dateKeyInBA(new Date("2026-12-22T02:30:00Z"))).toBe("2026-12-21");
    expect(dateKeyInBA(new Date("2026-12-22T03:00:00Z"))).toBe("2026-12-22");
    expect(dateKeyInBA(new Date("2026-12-22T14:00:00Z"))).toBe("2026-12-22");
  });

  it("rolls over at Buenos Aires midnight", () => {
    expect(dateKeyInBA(new Date("2026-12-22T02:59:59Z"))).toBe("2026-12-21");
    expect(dateKeyInBA(new Date("2026-12-22T03:00:00Z"))).toBe("2026-12-22");
  });

  it("formats the clock with a 24h cycle that never shows 24:00", () => {
    expect(formatClock(Date.parse("2026-12-22T03:00:05Z"))).toBe("00:00:05");
    expect(formatClock(Date.parse("2026-12-22T17:45:09Z"))).toBe("14:45:09");
    expect(hourInBA(Date.parse("2026-12-22T03:00:05Z"))).toBe(0);
  });

  it("writes the long date in Spanish", () => {
    expect(formatToday(Date.parse("2026-12-22T15:00:00Z"))).toBe("martes, 22 de diciembre de 2026");
  });
});

describe("calendar arithmetic", () => {
  it("adds and subtracts whole days across month and year ends", () => {
    expect(addDaysToKey("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysToKey("2027-03-01", -1)).toBe("2027-02-28");
    expect(daysBetween("2026-12-01", "2026-12-22")).toBe(21);
    expect(daysBetween("2026-12-22", "2026-12-01")).toBe(-21);
  });

  it("validates keys strictly", () => {
    expect(isValidDateKey("2026-12-22")).toBe(true);
    expect(isValidDateKey("2026-02-30")).toBe(false);
    expect(isValidDateKey("22/12/2026")).toBe(false);
    expect(isValidDateKey(20261222)).toBe(false);
  });

  it("builds a Monday-first week", () => {
    // 2026-12-22 is a Tuesday.
    expect(weekKeys("2026-12-22")).toEqual([
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
      "2026-12-25",
      "2026-12-26",
      "2026-12-27",
    ]);
    expect(weekKeys("2026-12-22", -1)[0]).toBe("2026-12-14");
  });

  it("lists the last N days oldest first", () => {
    expect(lastDays("2026-12-22", 3)).toEqual(["2026-12-20", "2026-12-21", "2026-12-22"]);
  });

  it("lays out a month with the right leading blanks", () => {
    // December 2026 starts on a Tuesday: one blank cell before day 1 in a Monday-first grid.
    const grid = monthGrid(2026, 11);
    expect(grid.keys).toHaveLength(31);
    expect(grid.leading).toBe(1);
    expect(grid.keys[0]).toBe("2026-12-01");
  });
});

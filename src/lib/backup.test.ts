import { describe, expect, it } from "vitest";
import { buildBackup, parseBackup, sanitizeAppData } from "./backup";
import { cycleCount, validateName } from "./habits";
import type { AppData } from "./types";

const NOW = new Date("2026-12-22T15:00:00Z");

const sample: AppData = {
  habits: [
    {
      id: "a",
      name: "Meditar",
      emoji: "🧘",
      color: "#5FD3A0",
      targetPerDay: 2,
      createdAt: "2026-12-01T12:00:00.000Z",
      archived: false,
      completions: { "2026-12-21": 2, "2026-12-22": 1 },
    },
  ],
  water: { dateKey: "2026-12-22", glasses: 3, goal: 8 },
  waterLog: { "2026-12-21": 8 },
  fap: { startDate: "2026-12-12", bestStreak: 5, lastResetAt: null },
  moods: { "2026-12-22": 4 },
  theme: "light",
  celebratedDay: null,
};

describe("backup", () => {
  it("round-trips through export and import", () => {
    const result = parseBackup(buildBackup(sample, NOW), NOW);
    expect(result).toEqual({ ok: true, data: sample });
  });

  it("rejects files that are not a Habitual backup", () => {
    expect(parseBackup("not json", NOW)).toMatchObject({ ok: false });
    expect(parseBackup(JSON.stringify({ hello: "world" }), NOW)).toMatchObject({
      ok: false,
      error: "Ese archivo no parece un respaldo de Habitual.",
    });
    expect(parseBackup(JSON.stringify({ app: "habitual", data: { water: {} } }), NOW)).toMatchObject({ ok: false });
  });

  it("cleans bad values instead of trusting them", () => {
    const dirty = sanitizeAppData(
      {
        habits: [
          { id: "x", name: "  Correr  ", color: "red", targetPerDay: 99, completions: { "2026-12-21": 3, nope: 4, "2026-12-20": -1 } },
          { id: "y", name: "" },
          "garbage",
          { id: "x", name: "Duplicado" },
        ],
        water: { glasses: -4, goal: 500 },
        moods: { "2026-12-22": 9, "2026-12-21": 3 },
        theme: "neon",
      },
      NOW,
    );
    expect(dirty).not.toBeNull();
    expect(dirty?.habits).toHaveLength(2);
    expect(dirty?.habits[0]).toMatchObject({ name: "Correr", color: "#F27D6B", targetPerDay: 10 });
    expect(dirty?.habits[0]?.completions).toEqual({ "2026-12-21": 3 });
    expect(dirty?.habits[0]?.id).not.toBe(dirty?.habits[1]?.id);
    expect(dirty?.water).toEqual({ dateKey: "2026-12-22", glasses: 0, goal: 20 });
    expect(dirty?.moods).toEqual({ "2026-12-21": 3 });
    expect(dirty?.theme).toBe("dark");
  });

  it("returns null when there is no habit list at all", () => {
    expect(sanitizeAppData({}, NOW)).toBeNull();
    expect(sanitizeAppData(null, NOW)).toBeNull();
  });
});

describe("habit helpers", () => {
  it("cycles the count and clears the day after the target", () => {
    expect(cycleCount(0, 1)).toBe(1);
    expect(cycleCount(1, 1)).toBe(0);
    expect(cycleCount(2, 3)).toBe(3);
    expect(cycleCount(3, 3)).toBe(0);
  });

  it("validates names", () => {
    expect(validateName("   ")).toBe("Ponele un nombre al hábito.");
    expect(validateName("a".repeat(41))).toBe("Máximo 40 caracteres.");
    expect(validateName("Leer 20 min")).toBeNull();
  });
});

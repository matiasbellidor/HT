import { MAX_HABIT_DESCRIPTION, MAX_HABIT_NAME, MAX_TARGET, MIN_TARGET } from "../config";
import { HABIT_COLORS, HABIT_EMOJIS } from "./palette";
import type { Habit } from "./types";

export type HabitInput = {
  name: string;
  emoji: string;
  color: string;
  description?: string;
  targetPerDay: number;
};

/** One tap adds a completion; once the target is reached the next tap clears the day. */
export function cycleCount(count: number, target: number): number {
  return count >= target ? 0 : count + 1;
}

export function clampTarget(value: number): number {
  if (!Number.isFinite(value)) return MIN_TARGET;
  return Math.min(MAX_TARGET, Math.max(MIN_TARGET, Math.round(value)));
}

export function normalizeInput(input: HabitInput): HabitInput {
  const description = input.description?.trim().slice(0, MAX_HABIT_DESCRIPTION);
  return {
    name: input.name.trim().slice(0, MAX_HABIT_NAME),
    emoji: input.emoji || HABIT_EMOJIS[0],
    color: input.color || HABIT_COLORS[0].value,
    ...(description ? { description } : {}),
    targetPerDay: clampTarget(input.targetPerDay),
  };
}

export function makeId(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === "function") return cryptoApi.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createHabit(input: HabitInput, nowIso: string): Habit {
  return {
    id: makeId(),
    ...normalizeInput(input),
    createdAt: nowIso,
    archived: false,
    completions: {},
  };
}

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return "Ponele un nombre al hábito.";
  if (trimmed.length > MAX_HABIT_NAME) return `Máximo ${MAX_HABIT_NAME} caracteres.`;
  return null;
}

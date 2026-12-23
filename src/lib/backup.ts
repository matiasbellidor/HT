import {
  DEFAULT_WATER_GOAL,
  MAX_HABIT_DESCRIPTION,
  MAX_HABIT_NAME,
} from "../config";
import { dateKeyInBA, isValidDateKey } from "./dates";
import { clampTarget, makeId } from "./habits";
import { HABIT_COLORS, HABIT_EMOJIS } from "./palette";
import { clampGlasses, clampGoal } from "./water";
import type { AppData, DateKey, Habit, Mood, Theme } from "./types";

type Json = Record<string, unknown>;

function isRecord(value: unknown): value is Json {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function sanitizeCounts(value: unknown, max: number): Record<DateKey, number> {
  const out: Record<DateKey, number> = {};
  if (!isRecord(value)) return out;
  for (const [key, count] of Object.entries(value)) {
    if (!isValidDateKey(key)) continue;
    const clean = toInt(count, 0, max, 0);
    if (clean > 0) out[key] = clean;
  }
  return out;
}

function sanitizeHabit(value: unknown, nowIso: string): Habit | null {
  if (!isRecord(value)) return null;
  const name = typeof value.name === "string" ? value.name.trim().slice(0, MAX_HABIT_NAME) : "";
  if (!name) return null;
  const description =
    typeof value.description === "string" ? value.description.trim().slice(0, MAX_HABIT_DESCRIPTION) : "";
  const createdAt =
    typeof value.createdAt === "string" && !Number.isNaN(Date.parse(value.createdAt)) ? value.createdAt : nowIso;
  return {
    id: typeof value.id === "string" && value.id ? value.id : makeId(),
    name,
    emoji: typeof value.emoji === "string" && value.emoji ? value.emoji.slice(0, 16) : HABIT_EMOJIS[0],
    color:
      typeof value.color === "string" && /^#[0-9a-fA-F]{6}$/.test(value.color) ? value.color : HABIT_COLORS[0].value,
    ...(description ? { description } : {}),
    targetPerDay: clampTarget(typeof value.targetPerDay === "number" ? value.targetPerDay : 1),
    createdAt,
    archived: value.archived === true,
    completions: sanitizeCounts(value.completions, 99),
  };
}

/**
 * Validates and cleans anything that claims to be app data (a backup file or stored state).
 * Returns null when the shape is not recognisable at all.
 */
export function sanitizeAppData(raw: unknown, now: Date = new Date()): AppData | null {
  if (!isRecord(raw) || !Array.isArray(raw.habits)) return null;
  const today = dateKeyInBA(now);
  const nowIso = now.toISOString();

  const seen = new Set<string>();
  const habits: Habit[] = [];
  for (const item of raw.habits) {
    const habit = sanitizeHabit(item, nowIso);
    if (!habit) continue;
    if (seen.has(habit.id)) habit.id = makeId();
    seen.add(habit.id);
    habits.push(habit);
  }

  const water = isRecord(raw.water) ? raw.water : {};
  const fap = isRecord(raw.fap) ? raw.fap : {};
  const moodsRaw = isRecord(raw.moods) ? raw.moods : {};

  const moods: Record<DateKey, Mood> = {};
  for (const [key, mood] of Object.entries(moodsRaw)) {
    if (isValidDateKey(key) && typeof mood === "number" && mood >= 1 && mood <= 5) {
      moods[key] = Math.round(mood) as Mood;
    }
  }

  const theme: Theme = raw.theme === "light" ? "light" : "dark";

  return {
    habits,
    water: {
      dateKey: isValidDateKey(water.dateKey) ? water.dateKey : today,
      glasses: clampGlasses(typeof water.glasses === "number" ? water.glasses : 0),
      goal: clampGoal(typeof water.goal === "number" ? water.goal : DEFAULT_WATER_GOAL),
    },
    waterLog: sanitizeCounts(raw.waterLog, 40),
    fap: {
      startDate: isValidDateKey(fap.startDate) ? fap.startDate : today,
      bestStreak: toInt(fap.bestStreak, 0, 100_000, 0),
      lastResetAt:
        typeof fap.lastResetAt === "string" && !Number.isNaN(Date.parse(fap.lastResetAt)) ? fap.lastResetAt : null,
    },
    moods,
    theme,
    celebratedDay: isValidDateKey(raw.celebratedDay) ? raw.celebratedDay : null,
  };
}

export const BACKUP_APP_ID = "habitual";
export const BACKUP_VERSION = 1;

export function buildBackup(data: AppData, now: Date = new Date()): string {
  return JSON.stringify(
    { app: BACKUP_APP_ID, version: BACKUP_VERSION, exportedAt: now.toISOString(), data },
    null,
    2,
  );
}

export type BackupResult = { ok: true; data: AppData } | { ok: false; error: string };

export function parseBackup(text: string, now: Date = new Date()): BackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "No pudimos leer el archivo. Tiene que ser un respaldo .json de Habitual." };
  }
  if (!isRecord(parsed) || parsed.app !== BACKUP_APP_ID || !isRecord(parsed.data)) {
    return { ok: false, error: "Ese archivo no parece un respaldo de Habitual." };
  }
  const data = sanitizeAppData(parsed.data, now);
  if (!data) return { ok: false, error: "El respaldo está incompleto: no encontramos la lista de hábitos." };
  return { ok: true, data };
}

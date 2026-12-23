import { addDays, differenceInCalendarDays, format, startOfWeek } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";
import { LOCALE, TIMEZONE } from "../config";
import type { DateKey } from "./types";

/**
 * Every "today" in the app comes from the Buenos Aires clock, never from the device's zone.
 * Past the first conversion, a DateKey is just a calendar date: it is turned into a local
 * midnight Date only for calendar arithmetic, which is timezone-neutral for whole days.
 */
export function dateKeyInBA(date: Date = new Date()): DateKey {
  return formatInTimeZone(date, TIMEZONE, "yyyy-MM-dd");
}

const KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateKey(value: unknown): value is DateKey {
  if (typeof value !== "string" || !KEY_PATTERN.test(value)) return false;
  const date = keyToDate(value);
  return !Number.isNaN(date.getTime()) && dateToKey(date) === value;
}

export function keyToDate(key: DateKey): Date {
  const [year = 0, month = 1, day = 1] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function dateToKey(date: Date): DateKey {
  return format(date, "yyyy-MM-dd");
}

export function addDaysToKey(key: DateKey, amount: number): DateKey {
  return dateToKey(addDays(keyToDate(key), amount));
}

/** Whole days from `from` to `to` (positive when `to` is later). */
export function daysBetween(from: DateKey, to: DateKey): number {
  return differenceInCalendarDays(keyToDate(to), keyToDate(from));
}

/** The seven keys of a Monday-first week; `offset` moves whole weeks (negative is the past). */
export function weekKeys(todayKey: DateKey, offset = 0): DateKey[] {
  const monday = startOfWeek(addDays(keyToDate(todayKey), offset * 7), { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, index) => dateToKey(addDays(monday, index)));
}

/** The last `count` days ending today, oldest first. */
export function lastDays(todayKey: DateKey, count: number): DateKey[] {
  return Array.from({ length: count }, (_, index) => addDaysToKey(todayKey, index - (count - 1)));
}

/** Every key of a month, plus how many empty cells precede day 1 in a Monday-first grid. */
export function monthGrid(year: number, month: number): { keys: DateKey[]; leading: number } {
  const first = new Date(year, month, 1);
  const total = new Date(year, month + 1, 0).getDate();
  const keys = Array.from({ length: total }, (_, index) => dateToKey(new Date(year, month, index + 1)));
  const leading = (first.getDay() + 6) % 7;
  return { keys, leading };
}

/* Formatting. Calendar dates are formatted in UTC so the device zone can never shift the day. */

const fmtCache = new Map<string, Intl.DateTimeFormat>();

function formatter(key: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  let found = fmtCache.get(key);
  if (!found) {
    found = new Intl.DateTimeFormat(LOCALE, options);
    fmtCache.set(key, found);
  }
  return found;
}

function utcDate(key: DateKey): Date {
  const [year = 0, month = 1, day = 1] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function formatWeekdayShort(key: DateKey): string {
  return formatter("wd-short", { weekday: "short", timeZone: "UTC" }).format(utcDate(key)).replace(".", "");
}

export function formatWeekdayLetter(key: DateKey): string {
  return formatter("wd-narrow", { weekday: "narrow", timeZone: "UTC" }).format(utcDate(key)).toUpperCase();
}

export function formatDayNumber(key: DateKey): string {
  return formatter("day", { day: "numeric", timeZone: "UTC" }).format(utcDate(key));
}

export function formatDayMonth(key: DateKey): string {
  return formatter("day-month", { day: "numeric", month: "long", timeZone: "UTC" }).format(utcDate(key));
}

export function formatDayMonthShort(key: DateKey): string {
  return formatter("day-month-short", { day: "numeric", month: "short", timeZone: "UTC" })
    .format(utcDate(key))
    .replace(".", "");
}

export function formatDayFull(key: DateKey): string {
  return formatter("day-full", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(utcDate(key));
}

export function formatMonthYear(year: number, month: number): string {
  return formatter("month-year", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month, 1)),
  );
}

/** "15 al 21 de diciembre" or "28 de dic al 3 de ene" when the week crosses a month. */
export function formatWeekRange(keys: DateKey[]): string {
  const first = keys[0];
  const last = keys[keys.length - 1];
  if (!first || !last) return "";
  const sameMonth = first.slice(0, 7) === last.slice(0, 7);
  if (sameMonth) {
    return `${formatDayNumber(first)} al ${formatDayMonth(last)}`;
  }
  return `${formatDayMonthShort(first)} al ${formatDayMonthShort(last)}`;
}

/* The Buenos Aires wall clock, formatted from an instant. */

export function formatClock(now: number): string {
  return formatter("clock", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZone: TIMEZONE,
  }).format(now);
}

export function formatClockShort(now: number): string {
  return formatter("clock-short", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: TIMEZONE,
  }).format(now);
}

export function formatToday(now: number): string {
  return formatter("today-long", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIMEZONE,
  }).format(now);
}

/** Hour of the day (0-23) in Buenos Aires. */
export function hourInBA(now: number): number {
  return Number(formatInTimeZone(now, TIMEZONE, "H"));
}

export function formatTimestamp(iso: string): string {
  return formatter("timestamp", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIMEZONE,
  }).format(new Date(iso));
}

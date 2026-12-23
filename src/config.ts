/**
 * App-wide constants.
 *
 * APP_PASSWORD is a client-side gate for personal use. It ships in the JS bundle, so it keeps
 * out someone glancing at an unlocked screen, not someone inspecting the code.
 */
export const APP_PASSWORD = "290506";

export const TIMEZONE = "America/Argentina/Buenos_Aires";
export const LOCALE = "es-AR";

export const STORAGE_KEY = "habitual.v1";
export const SESSION_KEY = "habitual.unlocked";

export const DEFAULT_WATER_GOAL = 8;
export const MIN_WATER_GOAL = 1;
export const MAX_WATER_GOAL = 20;
export const MAX_GLASSES = 40;

export const MAX_HABIT_NAME = 40;
export const MAX_HABIT_DESCRIPTION = 140;
export const MIN_TARGET = 1;
export const MAX_TARGET = 10;

/** Days without relapse that earn a badge. */
export const MILESTONES = [1, 3, 7, 14, 30, 60, 90] as const;

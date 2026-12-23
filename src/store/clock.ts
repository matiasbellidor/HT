import { useSyncExternalStore } from "react";
import { dateKeyInBA } from "../lib/dates";

/**
 * One shared timer for the whole app. It ticks on the second boundary, and listeners of the
 * day key are only notified when the Buenos Aires date actually changes (midnight).
 */
let now = Date.now();
let dayKey = dateKeyInBA(new Date(now));
let timer: ReturnType<typeof setTimeout> | undefined;
const secondListeners = new Set<() => void>();
const dayListeners = new Set<() => void>();

function tick() {
  now = Date.now();
  const nextDay = dateKeyInBA(new Date(now));
  secondListeners.forEach((listener) => listener());
  if (nextDay !== dayKey) {
    dayKey = nextDay;
    dayListeners.forEach((listener) => listener());
  }
  schedule();
}

function schedule() {
  clearTimeout(timer);
  if (secondListeners.size === 0 && dayListeners.size === 0) {
    timer = undefined;
    return;
  }
  timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 4);
}

function onVisibility() {
  if (document.visibilityState === "visible") tick();
}

function subscribeTo(set: Set<() => void>, listener: () => void) {
  if (secondListeners.size === 0 && dayListeners.size === 0) {
    now = Date.now();
    dayKey = dateKeyInBA(new Date(now));
    document.addEventListener("visibilitychange", onVisibility);
  }
  set.add(listener);
  schedule();
  return () => {
    set.delete(listener);
    if (secondListeners.size === 0 && dayListeners.size === 0) {
      clearTimeout(timer);
      timer = undefined;
      document.removeEventListener("visibilitychange", onVisibility);
    }
  };
}

/** Epoch milliseconds, refreshed every second. */
export function useNow(): number {
  return useSyncExternalStore(
    (listener) => subscribeTo(secondListeners, listener),
    () => now,
    () => now,
  );
}

/** Today's date in Buenos Aires; re-renders only when it changes. */
export function useTodayKey(): string {
  return useSyncExternalStore(
    (listener) => subscribeTo(dayListeners, listener),
    () => dayKey,
    () => dayKey,
  );
}

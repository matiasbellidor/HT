import { toast } from "sonner";
import { fireConfetti } from "../lib/confetti";
import { dateKeyInBA } from "../lib/dates";
import { isPerfectDay } from "../lib/perfectDay";
import { plural } from "../lib/stats";
import { glassesToday } from "../lib/water";
import { useStore } from "./useStore";

function buzz() {
  // A short tick on phones that support it; harmless elsewhere.
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(8);
}

/** Adds a glass and celebrates the moment the daily goal is first reached. */
export function addGlassWithFeedback(origin?: { x: number; y: number }): number {
  const { water, addGlass } = useStore.getState();
  const before = glassesToday(water, dateKeyInBA());
  const goal = water.goal;
  const next = addGlass();
  buzz();
  // When this glass also completes a perfect day, that celebration plays instead of this one.
  const { habits, water: after } = useStore.getState();
  const closesPerfectDay = isPerfectDay({ habits, water: after }, dateKeyInBA());
  if (before < goal && next >= goal && !closesPerfectDay) {
    toast.success("Meta de agua cumplida", { description: `${plural(next, "vaso", "vasos")} hoy. Bien ahí.` });
    fireConfetti({
      originX: origin?.x ?? 0.5,
      originY: origin?.y ?? 0.45,
      count: 80,
      colors: ["#4FB3E8", "#8ED0F2", "#F3ECE0", "#5FD3A0"],
    });
  }
  return next;
}

export function removeGlassWithFeedback(): number {
  const next = useStore.getState().removeGlass();
  buzz();
  return next;
}

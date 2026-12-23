import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "../lib/cn";
import { formatDayFull } from "../lib/dates";
import type { DateKey, Habit } from "../lib/types";
import { useStore } from "../store/useStore";

type Props = {
  habit: Habit;
  dateKey: DateKey;
  isToday: boolean;
  isFuture: boolean;
  /** "lg" is the dashboard row control; "md" fits a seven-day grid. */
  size?: "md" | "lg";
  className?: string;
};

/** One tap target for one habit on one day. Fills with the habit color and pops when completed. */
export function DayCell({ habit, dateKey, isToday, isFuture, size = "md", className }: Props) {
  const toggle = useStore((state) => state.toggleCompletion);
  const reduce = useReducedMotion();
  const count = habit.completions[dateKey] ?? 0;
  const done = count >= habit.targetPerDay;
  const partial = count > 0 && !done;
  const multi = habit.targetPerDay > 1;

  const status = done
    ? "completado"
    : partial
      ? `${count} de ${habit.targetPerDay}`
      : "sin completar";
  const hint = isFuture ? "todavía no llegó" : done ? "tocá para borrar" : "tocá para sumar";

  return (
    <motion.button
      type="button"
      disabled={isFuture}
      onClick={() => toggle(habit.id, dateKey)}
      aria-pressed={multi ? undefined : done}
      aria-label={`${habit.name}, ${formatDayFull(dateKey)}: ${status}, ${hint}`}
      whileTap={isFuture || reduce ? undefined : { scale: 0.88 }}
      transition={{ type: "spring", stiffness: 600, damping: 22 }}
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-ctl border transition-colors duration-fast",
        size === "lg" ? "size-12" : "size-11",
        done ? "border-transparent" : partial ? "border-transparent" : "border-ctl bg-raised can-hover:border-ink-3",
        isToday && !done && !partial && "border-accent-text/60",
        isFuture && "opacity-35",
        className,
      )}
      style={
        done
          ? { backgroundColor: habit.color }
          : partial
            ? { backgroundColor: `${habit.color}55`, boxShadow: `inset 0 0 0 1.5px ${habit.color}` }
            : undefined
      }
    >
      <AnimatePresence initial={false} mode="popLayout">
        {done ? (
          <motion.span
            key="done"
            initial={reduce ? false : { scale: 0.2, rotate: -25, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.1 } }}
            transition={{ type: "spring", stiffness: 520, damping: 16 }}
            className="text-accent-ink"
          >
            {multi ? (
              <span className="tabular text-sm font-bold">{count}</span>
            ) : (
              <Check className="size-6" strokeWidth={3.25} aria-hidden="true" />
            )}
          </motion.span>
        ) : partial ? (
          <motion.span
            key="partial"
            initial={reduce ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 520, damping: 20 }}
            className="tabular text-sm font-bold text-ink"
          >
            {count}/{habit.targetPerDay}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.button>
  );
}

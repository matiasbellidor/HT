import { useState } from "react";
import { cn } from "../lib/cn";
import { formatDayFull, formatDayNumber, monthGrid } from "../lib/dates";
import { daysDone, heatLevel } from "../lib/stats";
import type { Habit } from "../lib/types";

const ROW_LETTERS = ["L", "M", "M", "J", "V", "S", "D"] as const;
const ALPHA = ["", "40", "80", "BF", "FF"] as const;

type Props = {
  habit: Habit;
  year: number;
  month: number; // 0-11
  today: string;
};

/**
 * GitHub-style month grid: one column per week, Monday at the top. Four intensity levels in the
 * habit's own color. Cells are buttons so keyboard and touch users can read each day.
 */
export function Heatmap({ habit, year, month, today }: Props) {
  const { keys, leading } = monthGrid(year, month);
  const [picked, setPicked] = useState<string | null>(null);
  const completedDays = daysDone(habit, keys);
  const cells: (string | null)[] = [...Array.from({ length: leading }, () => null), ...keys];

  const pickedCount = picked ? (habit.completions[picked] ?? 0) : 0;
  const caption = picked
    ? `${formatDayFull(picked)}: ${
        pickedCount === 0
          ? "sin registro"
          : habit.targetPerDay > 1
            ? `${pickedCount} de ${habit.targetPerDay} veces`
            : "completado"
      }`
    : `${completedDays} ${completedDays === 1 ? "día completado" : "días completados"} este mes`;

  return (
    <div>
      <div className="flex gap-2">
        <div className="grid grid-rows-7 gap-1 pt-0.5 text-xs text-ink-3" aria-hidden="true">
          {Array.from({ length: 7 }, (_, index) => (
            <span key={index} className="flex h-8 items-center sm:h-6">
              {index % 2 === 0 ? ROW_LETTERS[index] : ""}
            </span>
          ))}
        </div>
        <div className="grid grid-flow-col grid-cols-none grid-rows-7 gap-1 overflow-x-auto pb-1" role="group" aria-label={`Mapa de ${habit.name}`}>
          {cells.map((key, index) =>
            key === null ? (
              <span key={`blank-${index}`} className="size-8 sm:size-6" aria-hidden="true" />
            ) : (
              <button
                key={key}
                type="button"
                disabled={key > today}
                onClick={() => setPicked(key)}
                onFocus={() => setPicked(key)}
                onMouseEnter={() => setPicked(key)}
                aria-label={`${formatDayFull(key)}: ${
                  (habit.completions[key] ?? 0) >= habit.targetPerDay ? "completado" : (habit.completions[key] ?? 0) > 0 ? "parcial" : "sin registro"
                }`}
                className={cn(
                  "size-8 rounded-[6px] border text-xs font-medium leading-none transition-transform duration-fast sm:size-6 sm:text-[10px]",
                  heatLevel(habit, key) === 0 ? "border-line bg-raised text-ink-2" : "border-transparent text-accent-ink",
                  key > today && "opacity-30",
                  key === today && "outline outline-2 outline-offset-1 outline-[rgb(var(--focus))]",
                  picked === key && "scale-110",
                )}
                style={
                  heatLevel(habit, key) > 0 ? { backgroundColor: `${habit.color}${ALPHA[heatLevel(habit, key)]}` } : undefined
                }
              >
                <span className={heatLevel(habit, key) > 0 && heatLevel(habit, key) < 3 ? "text-ink" : undefined}>
                  {formatDayNumber(key)}
                </span>
              </button>
            ),
          )}
        </div>
      </div>
      <p className="mt-2 min-h-5 text-sm text-ink-2" aria-live="polite">
        {caption}
      </p>
      <div className="mt-1 flex items-center gap-2 text-xs text-ink-3" aria-hidden="true">
        <span>Menos</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <span
            key={level}
            className={cn("size-3 rounded-[4px] border", level === 0 ? "border-line bg-raised" : "border-transparent")}
            style={level > 0 ? { backgroundColor: `${habit.color}${ALPHA[level]}` } : undefined}
          />
        ))}
        <span>Más</span>
      </div>
    </div>
  );
}

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AXIS_TICK, ChartCard, ChartTable, GRID_STROKE, TooltipBox } from "../components/charts";
import { WaterGlass } from "../components/WaterGlass";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { MAX_WATER_GOAL, MIN_WATER_GOAL } from "../config";
import { formatDayMonthShort, formatWeekdayShort, lastDays } from "../lib/dates";
import { plural } from "../lib/stats";
import { glassesOn, glassesToday } from "../lib/water";
import { useTodayKey } from "../store/clock";
import { useStore } from "../store/useStore";
import { addGlassWithFeedback, removeGlassWithFeedback } from "../store/waterActions";

type Day = { key: string; label: string; full: string; glasses: number; met: boolean };

function DayTip({ active, payload }: { active?: boolean; payload?: ReadonlyArray<{ payload: Day }> }) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <TooltipBox
      title={point.full}
      rows={[{ label: "Vasos", value: String(point.glasses) }, { label: "Meta", value: point.met ? "cumplida" : "sin cumplir" }]}
    />
  );
}

export default function Agua() {
  const water = useStore((state) => state.water);
  const waterLog = useStore((state) => state.waterLog);
  const setWaterGoal = useStore((state) => state.setWaterGoal);
  const today = useTodayKey();
  const reduce = useReducedMotion();

  const glasses = glassesToday(water, today);
  const goal = water.goal;
  const percent = Math.round(Math.min(1, glasses / goal) * 100);
  const missing = Math.max(0, goal - glasses);

  const days = useMemo<Day[]>(
    () =>
      lastDays(today, 7).map((key) => {
        const count = glassesOn({ water, waterLog }, key, today);
        return {
          key,
          label: key === today ? "Hoy" : formatWeekdayShort(key),
          full: formatDayMonthShort(key),
          glasses: count,
          met: count >= goal,
        };
      }),
    [water, waterLog, today, goal],
  );

  return (
    <div>
      <PageHeader
        title="Agua"
        subtitle="Se reinicia sola a medianoche, hora de Buenos Aires."
      />

      <section aria-labelledby="water-today" className="panel p-5 sm:p-8">
        <h2 id="water-today" className="sr-only">
          Agua de hoy
        </h2>
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:gap-12">
          <WaterGlass glasses={glasses} goal={goal} />

          <div>
            <p className="label-caps">Hoy</p>
            <p className="mt-2 flex items-baseline gap-3 font-display">
              <span className="tabular relative inline-block min-w-[1.2ch] text-6xl font-semibold leading-none text-ink">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={glasses}
                    className="inline-block"
                    initial={reduce ? false : { y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={reduce ? undefined : { y: -18, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  >
                    {glasses}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="tabular text-2xl text-ink-3">/ {goal} vasos</span>
            </p>
            <p className="tabular mt-3 text-xl font-medium text-water-text">{percent}%</p>
            <p className="mt-2 text-base text-ink-2" aria-live="polite">
              {missing === 0
                ? "Meta cumplida. Si tenés sed, seguí tomando."
                : `Te ${missing === 1 ? "falta" : "faltan"} ${plural(missing, "vaso", "vasos")} para la meta.`}
            </p>

            <div className="mt-6 flex items-stretch gap-3">
              <Button
                size="icon"
                className="h-14 w-14"
                aria-label="Un vaso menos"
                disabled={glasses === 0}
                onClick={() => removeGlassWithFeedback()}
              >
                <Minus className="size-6" aria-hidden="true" />
              </Button>
              <Button
                variant="primary"
                className="h-14 flex-1 text-xl"
                onClick={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  addGlassWithFeedback({ x: (rect.left + rect.width / 2) / window.innerWidth, y: rect.top / window.innerHeight });
                }}
              >
                <Plus className="size-6" aria-hidden="true" />
                Un vaso más
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-6">
              <span id="goal-label" className="text-base font-medium text-ink">
                Meta diaria
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby="goal-label">
                <Button size="icon" aria-label="Bajar la meta" disabled={goal <= MIN_WATER_GOAL} onClick={() => setWaterGoal(goal - 1)}>
                  <Minus className="size-5" aria-hidden="true" />
                </Button>
                <output className="tabular w-24 text-center font-display text-xl font-semibold text-ink" aria-live="polite">
                  {plural(goal, "vaso", "vasos")}
                </output>
                <Button size="icon" aria-label="Subir la meta" disabled={goal >= MAX_WATER_GOAL} onClick={() => setWaterGoal(goal + 1)}>
                  <Plus className="size-5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6">
        <ChartCard id="water-week" title="Últimos 7 días" question="¿Llegaste a la meta de agua cada día?">
          <div
            className="h-56"
            role="img"
            aria-label={`Vasos por día: ${days.map((day) => `${day.label} ${day.glasses}`).join(", ")}. Meta: ${goal}.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={days} margin={{ top: 16, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={GRID_STROKE} />
                <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} className="capitalize" />
                <YAxis allowDecimals={false} domain={[0, Math.max(goal, ...days.map((day) => day.glasses)) + 1]} tick={AXIS_TICK} tickLine={false} axisLine={false} width={44} />
                <Tooltip content={<DayTip />} cursor={{ fill: "rgb(var(--raised))" }} />
                <ReferenceLine
                  y={goal}
                  stroke="rgb(var(--ink-3))"
                  strokeDasharray="4 4"
                  label={{ value: `Meta ${goal}`, position: "insideTopRight", fill: "rgb(var(--ink-2))", fontSize: 12 }}
                />
                <Bar dataKey="glasses" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={!reduce}>
                  {days.map((day) => (
                    <Cell key={day.key} fill="#4FB3E8" fillOpacity={day.met ? 1 : 0.5} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 text-sm text-ink-2">Las barras llenas llegaron a la meta; las más claras, no.</p>
          <ChartTable
            caption="Vasos de agua por día en la última semana"
            headers={["Día", "Vasos", "Meta"]}
            rows={days.map((day) => [day.full, String(day.glasses), day.met ? "cumplida" : "sin cumplir"])}
          />
        </ChartCard>
      </div>
    </div>
  );
}

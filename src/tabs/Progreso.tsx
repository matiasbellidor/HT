import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AXIS_TICK, ChartCard, ChartTable, GRID_STROKE, TooltipBox } from "../components/charts";
import { Heatmap } from "../components/Heatmap";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { formatDayMonthShort, formatMonthYear, lastDays, weekKeys } from "../lib/dates";
import { activeHabits, averageRate, bestStreak, currentStreak, dayRate, daysDone, plural } from "../lib/stats";
import { useTodayKey } from "../store/clock";
import { useUi } from "../store/session";
import { useStore } from "../store/useStore";

const percent = (value: number | null) => (value === null ? "Sin datos" : `${Math.round(value * 100)}%`);

type DayPoint = { key: string; label: string; pct: number; done: number; total: number };
type HabitPoint = { id: string; name: string; emoji: string; color: string; days: number };

/* Tooltips receive props from Recharts when passed as an element. */
type DayTipProps = { active?: boolean; payload?: ReadonlyArray<{ payload: DayPoint }> };
function DayTip({ active, payload }: DayTipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <TooltipBox
      title={point.label}
      rows={[
        { label: "Cumplimiento", value: `${point.pct}%` },
        { label: "Hábitos", value: point.total === 0 ? "ninguno" : `${point.done} de ${point.total}` },
      ]}
    />
  );
}

type HabitTipProps = { active?: boolean; payload?: ReadonlyArray<{ payload: HabitPoint }> };
function HabitTip({ active, payload }: HabitTipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return <TooltipBox title={`${point.emoji} ${point.name}`} rows={[{ label: "Días completados", value: `${point.days} de 7` }]} />;
}

export default function Progreso() {
  const habits = useStore((state) => state.habits);
  const today = useTodayKey();
  const openNewHabit = useUi((state) => state.openNewHabit);
  const reduce = useReducedMotion();
  const [monthOffset, setMonthOffset] = useState(0);

  const active = activeHabits(habits);

  const model = useMemo(() => {
    const last7 = lastDays(today, 7);
    const last30 = lastDays(today, 30);
    const daily: DayPoint[] = last30.map((key) => {
      const rate = dayRate(habits, key);
      return {
        key,
        label: formatDayMonthShort(key),
        pct: Math.round((rate.rate ?? 0) * 100),
        done: rate.done,
        total: rate.total,
      };
    });
    const week = weekKeys(today);
    const perHabit: HabitPoint[] = activeHabits(habits)
      .map((habit) => ({ id: habit.id, name: habit.name, emoji: habit.emoji, color: habit.color, days: daysDone(habit, week) }))
      .sort((a, b) => b.days - a.days);
    return {
      rate7: averageRate(habits, last7),
      rate30: averageRate(habits, last30),
      today: dayRate(habits, today),
      daily,
      perHabit,
    };
  }, [habits, today]);

  const hasAnyCompletion = active.some((habit) => Object.keys(habit.completions).length > 0);

  if (active.length === 0) {
    return (
      <div>
        <PageHeader title="Progreso" subtitle="Acá vas a ver cómo te va con el tiempo." />
        <section className="panel">
          <EmptyState
            title="Todavía no hay nada para medir"
            text="Sumá un hábito y tildá tus primeros días. Los gráficos se arman solos con lo que vayas registrando."
            action={
              <Button variant="primary" onClick={openNewHabit}>
                <Plus className="size-5" aria-hidden="true" />
                Sumar hábito
              </Button>
            }
          />
        </section>
      </div>
    );
  }

  const [todayYear = 2026, todayMonth = 1] = today.split("-").map(Number);
  const shown = new Date(todayYear, todayMonth - 1 + monthOffset, 1);
  const year = shown.getFullYear();
  const month = shown.getMonth();
  const todayPct = model.today.rate ?? 0;

  return (
    <div>
      <PageHeader title="Progreso" subtitle="Cómo te va con tus hábitos, día por día." />

      {!hasAnyCompletion ? (
        <p className="mb-6 rounded-panel border border-line bg-surface px-4 py-3 text-base text-ink-2">
          Todavía no tildaste ningún día. Cuando lo hagas, estos gráficos se llenan solos.
        </p>
      ) : null}

      <div className="grid gap-6">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <ChartCard id="chart-today" title="Hoy">
            <div className="flex items-center gap-5">
              <div className="relative size-[148px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart
                    data={[{ name: "Hoy", value: Math.round(todayPct * 100) }]}
                    innerRadius="76%"
                    outerRadius="100%"
                    startAngle={90}
                    endAngle={-270}
                    barSize={14}
                  >
                    <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                    <RadialBar
                      dataKey="value"
                      cornerRadius={8}
                      fill="rgb(var(--accent))"
                      background={{ fill: "rgb(var(--line))" }}
                      isAnimationActive={!reduce}
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="tabular font-display text-3xl font-semibold text-ink">{Math.round(todayPct * 100)}%</span>
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-base font-medium text-ink">Hábitos completados hoy</p>
                <p className="mt-1 text-sm text-ink-2">
                  {model.today.done} de {model.today.total}
                </p>
              </div>
            </div>
          </ChartCard>

          <section aria-label="Cumplimiento promedio" className="panel grid grid-cols-2 divide-x divide-line">
            {[
              { label: "Últimos 7 días", value: model.rate7 },
              { label: "Últimos 30 días", value: model.rate30 },
            ].map((item) => (
              <div key={item.label} className="flex flex-col justify-center p-5 sm:p-6">
                <p className="label-caps">{item.label}</p>
                <p className="tabular mt-3 font-display text-5xl font-semibold leading-none text-ink">{percent(item.value)}</p>
                <p className="mt-3 text-sm text-ink-2">de cumplimiento promedio</p>
              </div>
            ))}
          </section>
        </div>

        <ChartCard id="chart-daily" title="Cumplimiento diario" question="¿Qué porcentaje de tus hábitos cerraste cada día, en los últimos 30 días?">
          <figure>
            <div className="h-60" role="img" aria-label={`Cumplimiento diario de los últimos 30 días. Promedio ${percent(model.rate30)}.`}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={model.daily} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke={GRID_STROKE} />
                  <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} interval={6} minTickGap={16} />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 50, 100]}
                    tickFormatter={(value: number) => `${value}%`}
                    tick={AXIS_TICK}
                    tickLine={false}
                    axisLine={false}
                    width={44}
                  />
                  <Tooltip content={<DayTip />} cursor={{ stroke: "rgb(var(--ink-3))", strokeDasharray: "3 3" }} />
                  <Area
                    type="monotone"
                    dataKey="pct"
                    stroke="rgb(var(--accent))"
                    strokeWidth={2}
                    fill="rgb(var(--accent))"
                    fillOpacity={0.16}
                    dot={false}
                    activeDot={{ r: 5, stroke: "rgb(var(--surface))", strokeWidth: 2, fill: "rgb(var(--accent))" }}
                    isAnimationActive={!reduce}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <figcaption className="sr-only">Porcentaje de hábitos completados por día.</figcaption>
          </figure>
          <ChartTable
            caption="Cumplimiento diario de los últimos 30 días"
            headers={["Día", "Hábitos", "Cumplimiento"]}
            rows={model.daily.map((point) => [point.label, point.total === 0 ? "ninguno" : `${point.done} de ${point.total}`, `${point.pct}%`])}
          />
        </ChartCard>

        <ChartCard id="chart-week" title="Hábitos de esta semana" question="¿Qué hábitos sostuviste más días, de lunes a domingo?">
          <div
            style={{ height: Math.max(120, model.perHabit.length * 48 + 24) }}
            role="img"
            aria-label={`Días completados por hábito esta semana: ${model.perHabit.map((item) => `${item.name} ${item.days} de 7`).join(", ")}.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={model.perHabit} layout="vertical" margin={{ top: 0, right: 24, left: 0, bottom: 0 }} barCategoryGap={10}>
                <CartesianGrid horizontal={false} stroke={GRID_STROKE} />
                <XAxis type="number" domain={[0, 7]} ticks={[0, 1, 2, 3, 4, 5, 6, 7]} tick={AXIS_TICK} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  width={112}
                  tickFormatter={(value: string) => (value.length > 14 ? `${value.slice(0, 13)}…` : value)}
                />
                <Tooltip content={<HabitTip />} cursor={{ fill: "rgb(var(--raised))" }} />
                <Bar dataKey="days" radius={[0, 4, 4, 0]} barSize={20} isAnimationActive={!reduce}>
                  {model.perHabit.map((item) => (
                    <Cell key={item.id} fill={item.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <ChartTable
            caption="Días completados por hábito esta semana"
            headers={["Hábito", "Días completados"]}
            rows={model.perHabit.map((item) => [`${item.emoji} ${item.name}`, `${item.days} de 7`])}
          />
        </ChartCard>

        <ChartCard id="streaks" title="Mejor racha por hábito" question="¿Cuántos días seguidos llegaste a sostener cada uno?">
          <ul className="divide-y divide-line">
            {active
              .map((habit) => ({ habit, best: bestStreak(habit), current: currentStreak(habit, today) }))
              .sort((a, b) => b.best - a.best)
              .map(({ habit, best, current }) => (
                <li key={habit.id} className="flex items-center gap-3 py-3">
                  <span
                    className="flex size-11 shrink-0 items-center justify-center rounded-ctl text-2xl"
                    style={{ backgroundColor: `${habit.color}2e` }}
                    aria-hidden="true"
                  >
                    {habit.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-medium text-ink">{habit.name}</p>
                    <p className="text-sm text-ink-3">
                      {current > 0 ? `Ahora: ${plural(current, "día", "días")} seguidos` : "Hoy podés empezar una nueva"}
                    </p>
                  </div>
                  <p className="tabular text-right font-display text-2xl font-semibold text-ink">
                    {best}
                    <span className="ml-1 text-sm font-normal text-ink-2">{best === 1 ? "día" : "días"}</span>
                  </p>
                </li>
              ))}
          </ul>
        </ChartCard>

        <ChartCard id="heatmaps" title="Mapa del mes" question="¿Qué días cumpliste cada hábito? Cuanto más intenso el color, más cerca de tu meta diaria.">
          <div className="mb-5 flex items-center gap-2">
            <Button size="icon" aria-label="Mes anterior" onClick={() => setMonthOffset((value) => Math.max(-24, value - 1))}>
              <ChevronLeft className="size-5" aria-hidden="true" />
            </Button>
            <p className="min-w-0 flex-1 text-center text-base font-medium text-ink first-letter:uppercase sm:flex-none" aria-live="polite">
              {formatMonthYear(year, month)}
            </p>
            <Button size="icon" aria-label="Mes siguiente" disabled={monthOffset >= 0} onClick={() => setMonthOffset((value) => Math.min(0, value + 1))}>
              <ChevronRight className="size-5" aria-hidden="true" />
            </Button>
          </div>
          <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
            {active.map((habit) => (
              <div key={`${habit.id}-${year}-${month}`}>
                <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-ink">
                  <span aria-hidden="true">{habit.emoji}</span>
                  <span className="truncate">{habit.name}</span>
                </h3>
                <Heatmap habit={habit} year={year} month={month} today={today} />
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

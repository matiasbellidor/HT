import { motion } from "framer-motion";
import { Droplets, Plus } from "lucide-react";
import { Clock, Greeting } from "../components/Clock";
import { DayCell } from "../components/DayCell";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ProgressRing } from "../components/ui/ProgressRing";
import { cn } from "../lib/cn";
import { formatWeekdayLetter, lastDays } from "../lib/dates";
import { fapBest, fapDays } from "../lib/fap";
import { MOODS } from "../lib/palette";
import { quoteForDay } from "../lib/quotes";
import { activeHabits, currentStreak, isDone, plural } from "../lib/stats";
import type { Mood, TabId } from "../lib/types";
import { glassesToday } from "../lib/water";
import { useTodayKey } from "../store/clock";
import { useUi } from "../store/session";
import { useStore } from "../store/useStore";
import { addGlassWithFeedback } from "../store/waterActions";

type Props = { goTo: (tab: TabId) => void };

function TodayPanel() {
  const habits = useStore((state) => state.habits);
  const water = useStore((state) => state.water);
  const today = useTodayKey();
  const openNewHabit = useUi((state) => state.openNewHabit);

  const active = activeHabits(habits);
  const done = active.filter((habit) => isDone(habit, today)).length;
  const total = active.length;
  const habitsClosed = total > 0 && done === total;
  const waterClosed = glassesToday(water, today) >= water.goal;
  const perfect = habitsClosed && waterClosed;
  const remaining = total - done;

  if (total === 0) {
    return (
      <section aria-labelledby="today-title" className="panel">
        <h2 id="today-title" className="sr-only">
          Hábitos de hoy
        </h2>
        <EmptyState
          title="Todavía no tenés hábitos"
          text="Empezá con uno solo y chico. Es más fácil sostener algo que se puede hacer en cinco minutos."
          action={
            <Button variant="primary" onClick={openNewHabit}>
              <Plus className="size-5" aria-hidden="true" />
              Sumar mi primer hábito
            </Button>
          }
        />
      </section>
    );
  }

  return (
    <section aria-labelledby="today-title" className="panel p-5 sm:p-6">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
        <ProgressRing value={done / total} size={160} stroke={12} label={`${done} de ${total} hábitos completados hoy`}>
          <span className="tabular font-display text-5xl font-semibold leading-none text-ink">
            {done}
            <span className="text-3xl text-ink-3">/{total}</span>
          </span>
          <span className="mt-1 text-sm text-ink-2">hoy</span>
        </ProgressRing>
        <div className="min-w-0 text-center sm:text-left">
          <h2 id="today-title" className="text-2xl font-semibold text-ink">
            {perfect ? "Día perfecto" : habitsClosed ? "Hábitos al día" : "Tu día de hoy"}
          </h2>
          <p className="mt-2 text-base text-ink-2">
            {perfect
              ? "Cerraste todos los hábitos y la meta de agua. Hoy no te debés nada."
              : habitsClosed
                ? "Están todos tildados. Te falta cerrar la meta de agua para el día perfecto."
                : remaining === 1
                  ? "Te falta un hábito para cerrar el día."
                  : `Te faltan ${remaining} hábitos para cerrar el día.`}
          </p>
        </div>
      </div>

      <ul className="mt-6 divide-y divide-line border-t border-line">
        {active.map((habit) => {
          const streak = currentStreak(habit, today);
          return (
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
                  {streak >= 2 ? `Racha activa: ${plural(streak, "día", "días")}` : habit.targetPerDay > 1 ? `${habit.targetPerDay} veces por día` : "Una vez por día"}
                </p>
              </div>
              <DayCell habit={habit} dateKey={today} isToday isFuture={false} size="lg" />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function WaterPanel({ goTo }: Props) {
  const water = useStore((state) => state.water);
  const today = useTodayKey();
  const glasses = glassesToday(water, today);
  const ratio = Math.min(1, glasses / water.goal);

  return (
    <section aria-labelledby="home-water" className="panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="home-water" className="label-caps">
            Agua de hoy
          </h2>
          <p className="tabular mt-2 font-display text-3xl font-semibold text-ink">
            {glasses}
            <span className="text-xl text-ink-3"> / {water.goal} vasos</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => goTo("agua")}
          className="min-h-11 shrink-0 whitespace-nowrap rounded-ctl px-2 text-sm font-medium text-accent-text underline-offset-4 can-hover:underline"
        >
          Ver agua
        </button>
      </div>
      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-raised"
        role="progressbar"
        aria-label="Progreso de agua de hoy"
        aria-valuemin={0}
        aria-valuemax={water.goal}
        aria-valuenow={Math.min(glasses, water.goal)}
      >
        <motion.div
          className="h-full rounded-full bg-water"
          initial={false}
          animate={{ width: `${ratio * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
      <Button className="mt-4 w-full" onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        addGlassWithFeedback({ x: (rect.left + rect.width / 2) / window.innerWidth, y: rect.top / window.innerHeight });
      }}>
        <Droplets className="size-5 text-water-text" aria-hidden="true" />
        Un vaso más
      </Button>
    </section>
  );
}

function StreakPanel({ goTo }: Props) {
  const fap = useStore((state) => state.fap);
  const today = useTodayKey();
  const days = fapDays(fap, today);
  const best = fapBest(fap, today);

  return (
    <section aria-labelledby="home-streak" className="panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="home-streak" className="label-caps">
            Días sin FAP
          </h2>
          <p className="tabular mt-2 font-display text-5xl font-semibold leading-none text-ink">{days}</p>
          <p className="mt-2 text-sm text-ink-2">{days > 0 ? "Racha activa" : "Hoy arranca la cuenta"}</p>
          {best > 0 ? <p className="text-sm text-ink-3">Mejor racha: {plural(best, "día", "días")}</p> : null}
        </div>
        <button
          type="button"
          onClick={() => goTo("rachas")}
          className="min-h-11 shrink-0 whitespace-nowrap rounded-ctl px-2 text-sm font-medium text-accent-text underline-offset-4 can-hover:underline"
        >
          Ver rachas
        </button>
      </div>
    </section>
  );
}

function MoodPanel() {
  const moods = useStore((state) => state.moods);
  const setMood = useStore((state) => state.setMood);
  const today = useTodayKey();
  const current = moods[today];
  const week = lastDays(today, 7);

  return (
    <section aria-labelledby="home-mood" className="panel p-5">
      <h2 id="home-mood" className="label-caps">
        ¿Cómo venís hoy?
      </h2>
      <div className="mt-3 grid grid-cols-5 gap-1.5" role="group" aria-label="Ánimo de hoy">
        {MOODS.map((mood) => {
          const selected = current === mood.value;
          return (
            <button
              key={mood.value}
              type="button"
              aria-pressed={selected}
              onClick={() => setMood(today, selected ? null : (mood.value as Mood))}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 rounded-ctl border px-1 transition-colors duration-fast",
                selected ? "border-accent-text bg-raised text-ink" : "border-ctl text-ink-2 can-hover:border-ink-3",
              )}
            >
              <span className="text-2xl" aria-hidden="true">
                {mood.emoji}
              </span>
              <span className="text-xs">{mood.label}</span>
            </button>
          );
        })}
      </div>
      <ul className="mt-4 flex items-end justify-between gap-1" aria-label="Ánimo de los últimos 7 días">
        {week.map((key) => {
          const value = moods[key];
          const mood = MOODS.find((item) => item.value === value);
          return (
            <li key={key} className="flex flex-1 flex-col items-center gap-1">
              <span className="flex size-8 items-center justify-center text-lg" aria-label={mood ? mood.label : "Sin registro"}>
                {mood ? mood.emoji : <span className="size-1.5 rounded-full bg-line" aria-hidden="true" />}
              </span>
              <span className="text-xs text-ink-3" aria-hidden="true">
                {formatWeekdayLetter(key)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Inicio({ goTo }: Props) {
  const today = useTodayKey();

  return (
    <div>
      <header className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-ink">
            <Greeting />
          </h1>
          <p className="mt-2 text-base text-ink-2">Hoy es un buen día para sumar.</p>
        </div>
        <Clock />
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start">
        <TodayPanel />
        <div className="flex flex-col gap-6">
          <WaterPanel goTo={goTo} />
          <StreakPanel goTo={goTo} />
          <MoodPanel />
        </div>
      </div>

      <figure className="mt-12 max-w-2xl">
        <p className="label-caps">Frase del día</p>
        <blockquote className="mt-3 font-display text-2xl font-medium text-ink">{quoteForDay(today)}</blockquote>
      </figure>
    </div>
  );
}

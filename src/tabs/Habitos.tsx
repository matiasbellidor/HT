import { Archive, ArchiveRestore, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DayCell } from "../components/DayCell";
import { Button } from "../components/ui/Button";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { cn } from "../lib/cn";
import { formatDayNumber, formatWeekRange, formatWeekdayShort, weekKeys } from "../lib/dates";
import { activeHabits, currentStreak, daysDone, plural } from "../lib/stats";
import type { Habit } from "../lib/types";
import { useTodayKey } from "../store/clock";
import { useUi } from "../store/session";
import { useStore } from "../store/useStore";

const ROW_COLUMNS = "md:grid-cols-[minmax(0,1fr)_repeat(7,44px)_116px]";

function IconButton({
  label,
  onClick,
  tone = "neutral",
  children,
}: {
  label: string;
  onClick: () => void;
  tone?: "neutral" | "danger";
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-ctl transition-colors duration-fast md:size-9",
        tone === "danger"
          ? "text-danger-text can-hover:bg-danger/15"
          : "text-ink-2 can-hover:bg-raised can-hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function HabitRow({
  habit,
  week,
  today,
  onDelete,
}: {
  habit: Habit;
  week: string[];
  today: string;
  onDelete: (habit: Habit) => void;
}) {
  const openEditHabit = useUi((state) => state.openEditHabit);
  const setArchived = useStore((state) => state.setArchived);
  const streak = currentStreak(habit, today);
  const weekDone = daysDone(habit, week);

  return (
    <li className={cn("grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-3 px-4 py-4 md:items-center md:gap-x-1.5", ROW_COLUMNS)}>
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="flex size-11 shrink-0 items-center justify-center rounded-ctl text-2xl"
          style={{ backgroundColor: `${habit.color}2e` }}
          aria-hidden="true"
        >
          {habit.emoji}
        </span>
        <div className="min-w-0">
          <p className="truncate text-base font-medium text-ink" title={habit.name}>
            {habit.name}
          </p>
          <p className="truncate text-sm text-ink-3" title={habit.description}>
            {habit.description
              ? habit.description
              : streak > 0
                ? `Racha ${plural(streak, "día", "días")} · ${weekDone}/7`
                : `${weekDone}/7 en la semana`}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end md:order-last md:w-[116px]">
        <IconButton label={`Editar ${habit.name}`} onClick={() => openEditHabit(habit.id)}>
          <Pencil className="size-[18px]" aria-hidden="true" />
        </IconButton>
        <IconButton
          label={`Archivar ${habit.name}`}
          onClick={() => {
            setArchived(habit.id, true);
            toast("Hábito archivado", {
              description: habit.name,
              action: { label: "Deshacer", onClick: () => setArchived(habit.id, false) },
            });
          }}
        >
          <Archive className="size-[18px]" aria-hidden="true" />
        </IconButton>
        <IconButton label={`Borrar ${habit.name}`} tone="danger" onClick={() => onDelete(habit)}>
          <Trash2 className="size-[18px]" aria-hidden="true" />
        </IconButton>
      </div>

      <div className="col-span-2 grid grid-cols-7 gap-1.5 md:contents">
        {week.map((key) => {
          const isToday = key === today;
          return (
            <div key={key} className="flex flex-col items-center gap-1">
              <span
                className={cn("flex flex-col items-center text-xs leading-4 md:hidden", isToday ? "font-semibold text-accent-text" : "text-ink-3")}
              >
                <span className="capitalize">{formatWeekdayShort(key)}</span>
                <span className="tabular">{formatDayNumber(key)}</span>
              </span>
              <DayCell habit={habit} dateKey={key} isToday={isToday} isFuture={key > today} />
            </div>
          );
        })}
      </div>
    </li>
  );
}

export default function Habitos() {
  const habits = useStore((state) => state.habits);
  const setArchived = useStore((state) => state.setArchived);
  const deleteHabit = useStore((state) => state.deleteHabit);
  const openNewHabit = useUi((state) => state.openNewHabit);
  const today = useTodayKey();
  const [offset, setOffset] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<Habit | null>(null);

  const week = weekKeys(today, offset);
  const active = activeHabits(habits);
  const archived = habits.filter((habit) => habit.archived);

  return (
    <div>
      <PageHeader
        title="Hábitos"
        subtitle="Tocá un casillero para marcar el día. Los días que todavía no llegaron quedan bloqueados."
        actions={
          <Button variant="primary" onClick={openNewHabit}>
            <Plus className="size-5" aria-hidden="true" />
            Sumar hábito
            <kbd className="hidden rounded-sm bg-accent-ink/15 px-1.5 py-0.5 font-sans text-xs font-semibold lg:inline" aria-hidden="true">
              N
            </kbd>
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button size="icon" aria-label="Semana anterior" onClick={() => setOffset((value) => Math.max(-104, value - 1))}>
          <ChevronLeft className="size-5" aria-hidden="true" />
        </Button>
        <p className="min-w-0 flex-1 text-center text-base font-medium text-ink sm:flex-none sm:px-4" aria-live="polite">
          {offset === 0 ? "Esta semana" : "Semana"}: {formatWeekRange(week)}
        </p>
        <Button size="icon" aria-label="Semana siguiente" disabled={offset >= 0} onClick={() => setOffset((value) => Math.min(0, value + 1))}>
          <ChevronRight className="size-5" aria-hidden="true" />
        </Button>
        {offset !== 0 ? (
          <Button size="sm" onClick={() => setOffset(0)}>
            Volver a hoy
          </Button>
        ) : null}
      </div>

      {active.length === 0 ? (
        <section className="panel" aria-label="Sin hábitos activos">
          <EmptyState
            title={archived.length > 0 ? "No tenés hábitos activos" : "Acá van a vivir tus hábitos"}
            text={
              archived.length > 0
                ? "Están todos archivados. Restaurá uno desde abajo o sumá uno nuevo."
                : "Sumá el primero. Mejor algo chico que puedas repetir todos los días."
            }
            action={
              <Button variant="primary" onClick={openNewHabit}>
                <Plus className="size-5" aria-hidden="true" />
                Sumar hábito
              </Button>
            }
          />
        </section>
      ) : (
        <section className="panel overflow-hidden" aria-label="Hábitos de la semana">
          <div className={cn("hidden border-b border-line bg-surface px-4 py-3 md:grid md:items-end md:gap-x-1.5", ROW_COLUMNS)}>
            <span className="label-caps">Hábito</span>
            {week.map((key) => {
              const isToday = key === today;
              return (
                <span
                  key={key}
                  className={cn(
                    "flex flex-col items-center rounded-ctl py-1 text-xs leading-4",
                    isToday ? "bg-accent text-accent-ink" : "text-ink-3",
                  )}
                  aria-current={isToday ? "date" : undefined}
                >
                  <span className="font-medium capitalize">{formatWeekdayShort(key)}</span>
                  <span className="tabular text-sm font-semibold">{formatDayNumber(key)}</span>
                </span>
              );
            })}
            <span />
          </div>
          <ul className="divide-y divide-line">
            {active.map((habit) => (
              <HabitRow key={habit.id} habit={habit} week={week} today={today} onDelete={setPendingDelete} />
            ))}
          </ul>
        </section>
      )}

      {archived.length > 0 ? (
        <details className="mt-8 rounded-panel border border-line">
          <summary className="flex min-h-12 items-center px-4 text-base font-medium text-ink-2 can-hover:text-ink">
            Archivados ({archived.length})
          </summary>
          <ul className="divide-y divide-line border-t border-line">
            {archived.map((habit) => (
              <li key={habit.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className="text-2xl" aria-hidden="true">
                  {habit.emoji}
                </span>
                <p className="min-w-0 flex-1 truncate text-base text-ink-2">{habit.name}</p>
                <Button
                  size="sm"
                  onClick={() => {
                    setArchived(habit.id, false);
                    toast.success("Hábito restaurado", { description: habit.name });
                  }}
                >
                  <ArchiveRestore className="size-4" aria-hidden="true" />
                  Restaurar
                </Button>
                <IconButton label={`Borrar ${habit.name}`} tone="danger" onClick={() => setPendingDelete(habit)}>
                  <Trash2 className="size-[18px]" aria-hidden="true" />
                </IconButton>
              </li>
            ))}
          </ul>
          <p className="border-t border-line px-4 py-3 text-sm text-ink-3">
            Los archivados no cuentan en tus porcentajes, pero conservan todo su historial.
          </p>
        </details>
      ) : null}

      <ConfirmDialog
        open={pendingDelete !== null}
        tone="danger"
        title={pendingDelete ? `¿Borrar «${pendingDelete.name}»?` : ""}
        description="Se borra también todo su historial y no se puede deshacer."
        confirmLabel="Borrar hábito"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            deleteHabit(pendingDelete.id);
            toast.success("Hábito borrado", { description: pendingDelete.name });
          }
          setPendingDelete(null);
        }}
      >
        Si solo querés dejar de verlo, archivalo: queda guardado y lo podés restaurar cuando quieras.
      </ConfirmDialog>
    </div>
  );
}

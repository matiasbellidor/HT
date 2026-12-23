import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { Check, RotateCcw, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "../components/ui/Button";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { Modal } from "../components/ui/Modal";
import { PageHeader } from "../components/ui/PageHeader";
import { ProgressRing } from "../components/ui/ProgressRing";
import { MILESTONES } from "../config";
import { cn } from "../lib/cn";
import { formatDayMonth, formatTimestamp } from "../lib/dates";
import { fapBest, fapDays, milestoneProgress, nextMilestone } from "../lib/fap";
import { plural } from "../lib/stats";
import { useTodayKey } from "../store/clock";
import { useStore } from "../store/useStore";

const MILESTONE_COPY: Record<number, string> = {
  1: "Primer día completo. Lo más difícil ya está hecho: empezar.",
  3: "Tres días seguidos. Se está armando un ritmo.",
  7: "Una semana entera. Ya no es una prueba, es una decisión.",
  14: "Dos semanas. Ahora el desafío es seguir, no arrancar.",
  30: "Un mes. Esto ya es parte de tu rutina.",
  60: "Dos meses. Lo que antes costaba, ahora sale casi solo.",
  90: "Noventa días. Mirá cuánto cambió desde el primero.",
};

/** Counts from 0 to the value on mount and whenever the value changes. */
function CountUp({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const motionValue = useMotionValue(reduce ? value : 0);
  const rounded = useTransform(motionValue, (latest) => Math.round(latest));

  useEffect(() => {
    if (reduce) {
      motionValue.set(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: Math.min(1.6, 0.5 + value * 0.04), ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, [value, reduce, motionValue]);

  return <motion.span>{rounded}</motion.span>;
}

function StartDateModal({ open, onClose, current, today }: { open: boolean; onClose: () => void; current: string; today: string }) {
  const setStreakStart = useStore((state) => state.setStreakStart);
  const [value, setValue] = useState(current);

  useEffect(() => {
    if (open) setValue(current);
  }, [open, current]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!value || value > today) return;
    setStreakStart(value);
    toast.success("Fecha de inicio actualizada");
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ajustar fecha de inicio"
      description="Si ya venías sumando días antes de usar Habitual, poné desde cuándo."
      width="sm"
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit" form="start-date-form" disabled={!value || value > today}>
            Guardar
          </Button>
        </>
      }
    >
      <form id="start-date-form" onSubmit={submit} noValidate>
        <label htmlFor="start-date" className="text-sm font-medium text-ink">
          Fecha de inicio <span className="font-normal text-ink-3">(DD/MM/AAAA)</span>
        </label>
        <input
          id="start-date"
          data-autofocus
          type="date"
          value={value}
          max={today}
          onChange={(event) => setValue(event.target.value)}
          className="mt-2 min-h-11 w-full rounded-ctl border border-ctl bg-bg px-3 text-ink outline-none focus:border-ink-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--focus))]"
        />
        {value > today ? <p className="mt-2 text-sm font-medium text-danger-text">La fecha no puede ser futura.</p> : null}
      </form>
    </Modal>
  );
}

export default function Rachas() {
  const fap = useStore((state) => state.fap);
  const restartStreak = useStore((state) => state.restartStreak);
  const today = useTodayKey();
  const [confirmReset, setConfirmReset] = useState(false);
  const [editStart, setEditStart] = useState(false);

  const days = fapDays(fap, today);
  const best = fapBest(fap, today);
  const next = nextMilestone(days);
  const progress = milestoneProgress(days);

  return (
    <div>
      <PageHeader title="Rachas" subtitle="Días seguidos sin FAP. Un contador simple, solo para vos." />

      <section aria-labelledby="streak-now" className="panel p-6 sm:p-10">
        <h2 id="streak-now" className="sr-only">
          Racha actual
        </h2>
        <div className="flex flex-col items-center gap-8 md:flex-row md:gap-14">
          <ProgressRing value={progress} size={248} stroke={14} label={`${plural(days, "día", "días")} sin FAP`}>
            <span className="tabular font-display text-6xl font-semibold leading-none text-ink">
              <CountUp value={days} />
            </span>
            <span className="mt-2 text-base text-ink-2">{days === 1 ? "día sin FAP" : "días sin FAP"}</span>
          </ProgressRing>

          <div className="min-w-0 text-center md:text-left">
            <p className="text-2xl font-semibold text-ink">{days > 0 ? "Racha activa" : "Hoy arranca la cuenta"}</p>
            <p className="mt-2 text-base text-ink-2">
              Desde el {formatDayMonth(fap.startDate)}.{" "}
              {next === null
                ? "Superaste todas las insignias. Seguí sumando días."
                : `Te ${next - days === 1 ? "falta" : "faltan"} ${plural(next - days, "día", "días")} para la insignia de ${plural(next, "día", "días")}.`}
            </p>
            <p className="mt-4 inline-flex items-baseline gap-2 text-base text-ink-2">
              Mejor racha:
              <span className="tabular font-display text-2xl font-semibold text-ink">{plural(best, "día", "días")}</span>
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
              <Button className="text-danger-text" onClick={() => setConfirmReset(true)}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Reiniciar racha
              </Button>
              <Button variant="ghost" onClick={() => setEditStart(true)}>
                Ajustar fecha de inicio
              </Button>
            </div>
            {fap.lastResetAt ? (
              <p className="mt-4 text-sm text-ink-3">Último reinicio: {formatTimestamp(fap.lastResetAt)}.</p>
            ) : null}
          </div>
        </div>
      </section>

      <section aria-labelledby="milestones" className="mt-8">
        <h2 id="milestones" className="text-xl font-semibold text-ink">
          Insignias
        </h2>
        <ol className="mt-5 max-w-2xl">
          {MILESTONES.map((milestone, index) => {
            const reached = days >= milestone;
            const isNext = milestone === next;
            return (
              <li key={milestone} className="relative flex gap-4 pb-6 last:pb-0">
                {index < MILESTONES.length - 1 ? (
                  <span
                    className={cn("absolute left-[21px] top-12 h-[calc(100%-2.5rem)] w-0.5", reached && days >= (MILESTONES[index + 1] ?? Infinity) ? "bg-accent" : "bg-line")}
                    aria-hidden="true"
                  />
                ) : null}
                <span
                  className={cn(
                    "relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full border-2 font-display text-base font-semibold",
                    reached
                      ? "border-accent bg-accent text-accent-ink"
                      : isNext
                        ? "border-dashed border-accent-text text-accent-text"
                        : "border-line text-ink-3",
                  )}
                >
                  {reached ? <Check className="size-5" strokeWidth={3.25} aria-hidden="true" /> : milestone}
                </span>
                <div className="min-w-0 pt-1">
                  <p className={cn("text-base font-semibold", reached ? "text-ink" : "text-ink-2")}>
                    {plural(milestone, "día", "días")}
                    <span className="sr-only">{reached ? ", lograda" : isNext ? ", la próxima" : ", pendiente"}</span>
                  </p>
                  <p className={cn("mt-0.5 text-sm", reached ? "text-ink-2" : "text-ink-3")}>{MILESTONE_COPY[milestone]}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <div role="note" className="mt-10 flex max-w-2xl items-start gap-3 rounded-panel border border-line bg-surface p-4">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-accent-text" aria-hidden="true" />
        <p className="text-sm text-ink-2">
          Este contador es privado. Se guarda solo en este navegador, no se envía a ningún lado y entra en el respaldo
          únicamente si vos lo exportás.
        </p>
      </div>

      <ConfirmDialog
        open={confirmReset}
        tone="danger"
        title="¿Reiniciar la racha?"
        description={`Vas a volver a 0 días. Tu mejor racha (${plural(best, "día", "días")}) queda guardada.`}
        confirmLabel="Sí, reiniciar"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          restartStreak();
          setConfirmReset(false);
          toast("Racha reiniciada", { description: "Pasa. Lo que cuenta es volver a empezar hoy." });
        }}
      />
      <StartDateModal open={editStart} onClose={() => setEditStart(false)} current={fap.startDate} today={today} />
    </div>
  );
}

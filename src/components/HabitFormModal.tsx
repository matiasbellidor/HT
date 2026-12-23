import { Minus, Plus } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { MAX_HABIT_DESCRIPTION, MAX_HABIT_NAME, MAX_TARGET, MIN_TARGET } from "../config";
import { cn } from "../lib/cn";
import { clampTarget, validateName, type HabitInput } from "../lib/habits";
import { HABIT_COLORS, HABIT_EMOJIS } from "../lib/palette";
import type { Habit } from "../lib/types";
import { useUi } from "../store/session";
import { useStore } from "../store/useStore";
import { Button } from "./ui/Button";
import { Modal } from "./ui/Modal";

function HabitForm({ habit, onDone, formId }: { habit?: Habit; onDone: () => void; formId: string }) {
  const addHabit = useStore((state) => state.addHabit);
  const updateHabit = useStore((state) => state.updateHabit);
  const nameRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(habit?.name ?? "");
  const [emoji, setEmoji] = useState<string>(habit?.emoji ?? HABIT_EMOJIS[0]);
  const [color, setColor] = useState<string>(habit?.color ?? HABIT_COLORS[1].value);
  const [description, setDescription] = useState(habit?.description ?? "");
  const [target, setTarget] = useState(habit?.targetPerDay ?? 1);
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const problem = validateName(name);
    if (problem) {
      setError(problem);
      nameRef.current?.focus();
      return;
    }
    const input: HabitInput = { name, emoji, color, description, targetPerDay: target };
    if (habit) {
      updateHabit(habit.id, input);
      toast.success("Cambios guardados");
    } else {
      addHabit(input);
      toast.success("Hábito sumado", { description: `${emoji} ${name.trim()}` });
    }
    onDone();
  }

  return (
    <form id={formId} onSubmit={submit} noValidate className="space-y-6">
      <div className="flex items-center gap-4 rounded-panel border border-line bg-bg p-4">
        <span
          className="flex size-14 shrink-0 items-center justify-center rounded-ctl text-3xl"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        >
          {emoji}
        </span>
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-ink">{name.trim() || "Tu nuevo hábito"}</p>
          <p className="text-sm text-ink-2">
            {target === 1 ? "Una vez por día" : `${target} veces por día`}
          </p>
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={`${formId}-name`} className="text-sm font-medium text-ink">
            Nombre
          </label>
          <span className="tabular text-xs text-ink-3">
            {name.trim().length}/{MAX_HABIT_NAME}
          </span>
        </div>
        <input
          id={`${formId}-name`}
          ref={nameRef}
          data-autofocus
          type="text"
          value={name}
          maxLength={MAX_HABIT_NAME}
          autoComplete="off"
          placeholder="Por ejemplo: Caminar 30 min"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${formId}-name-error` : undefined}
          onChange={(event) => {
            setName(event.target.value);
            if (error) setError(null);
          }}
          className={cn(
            "mt-2 min-h-11 w-full rounded-ctl border bg-bg px-3 text-ink outline-none transition-colors duration-fast placeholder:text-ink-3",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--focus))]",
            error ? "border-danger" : "border-ctl focus:border-ink-3",
          )}
        />
        {error ? (
          <p id={`${formId}-name-error`} role="alert" className="mt-2 text-sm font-medium text-danger-text">
            {error}
          </p>
        ) : null}
      </div>

      <fieldset className="border-0 p-0">
        <legend className="mb-2 text-sm font-medium text-ink">Ícono</legend>
        <div className="grid grid-cols-7 gap-1 sm:grid-cols-8">
          {HABIT_EMOJIS.map((option) => (
            <label key={option} className="relative block">
              <input
                type="radio"
                name={`${formId}-emoji`}
                value={option}
                checked={emoji === option}
                onChange={() => setEmoji(option)}
                className="peer sr-only"
                aria-label={`Ícono ${option}`}
              />
              <span
                className={cn(
                  "flex aspect-square min-h-11 items-center justify-center rounded-ctl border border-transparent text-2xl transition-colors duration-fast",
                  "can-hover:bg-raised peer-checked:border-accent-text peer-checked:bg-raised",
                  "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-[rgb(var(--focus))]",
                )}
                aria-hidden="true"
              >
                {option}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-0 p-0">
        <legend className="mb-2 text-sm font-medium text-ink">Color</legend>
        <div className="grid grid-cols-5 gap-2">
          {HABIT_COLORS.map((option) => (
            <label key={option.value} className="relative block">
              <input
                type="radio"
                name={`${formId}-color`}
                value={option.value}
                checked={color === option.value}
                onChange={() => setColor(option.value)}
                className="peer sr-only"
                aria-label={option.name}
              />
              <span
                className={cn(
                  "flex min-h-11 items-center justify-center rounded-ctl border-2 border-transparent transition-[border-color,transform] duration-fast",
                  "peer-checked:border-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[rgb(var(--focus))]",
                )}
                style={{ backgroundColor: option.value }}
                aria-hidden="true"
              >
                {color === option.value ? (
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="rgb(26 18 6)" strokeWidth="3.25" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                ) : null}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={`${formId}-description`} className="text-sm font-medium text-ink">
            Descripción <span className="font-normal text-ink-3">(opcional)</span>
          </label>
          <span className="tabular text-xs text-ink-3">
            {description.length}/{MAX_HABIT_DESCRIPTION}
          </span>
        </div>
        <textarea
          id={`${formId}-description`}
          value={description}
          rows={2}
          maxLength={MAX_HABIT_DESCRIPTION}
          placeholder="Para qué lo hacés, o cómo lo vas a medir"
          onChange={(event) => setDescription(event.target.value)}
          className="mt-2 w-full resize-none rounded-ctl border border-ctl bg-bg px-3 py-2 text-ink outline-none transition-colors duration-fast placeholder:text-ink-3 focus:border-ink-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--focus))]"
        />
      </div>

      <div>
        <label htmlFor={`${formId}-target`} className="text-sm font-medium text-ink">
          Veces por día <span className="font-normal text-ink-3">(de {MIN_TARGET} a {MAX_TARGET})</span>
        </label>
        <div className="mt-2 flex items-center gap-2">
          <Button
            size="icon"
            aria-label="Una vez menos"
            disabled={target <= MIN_TARGET}
            onClick={() => setTarget((value) => clampTarget(value - 1))}
          >
            <Minus className="size-5" aria-hidden="true" />
          </Button>
          <input
            id={`${formId}-target`}
            type="number"
            inputMode="numeric"
            min={MIN_TARGET}
            max={MAX_TARGET}
            value={target}
            onChange={(event) => setTarget(clampTarget(Number(event.target.value)))}
            className="tabular h-11 w-20 appearance-none rounded-ctl border border-ctl bg-bg text-center font-display text-xl text-ink outline-none [appearance:textfield] focus:border-ink-3 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--focus))]"
          />
          <Button
            size="icon"
            aria-label="Una vez más"
            disabled={target >= MAX_TARGET}
            onClick={() => setTarget((value) => clampTarget(value + 1))}
          >
            <Plus className="size-5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </form>
  );
}

/** The create/edit dialog. It mounts once at the app root and is driven by the UI store. */
export function HabitFormModal() {
  const dialog = useUi((state) => state.habitDialog);
  const close = useUi((state) => state.closeHabitDialog);
  const habit = useStore((state) =>
    dialog && dialog.mode === "edit" ? state.habits.find((item) => item.id === dialog.id) : undefined,
  );
  const open = dialog !== null && (dialog.mode === "new" || habit !== undefined);
  const formKey = dialog ? (dialog.mode === "edit" ? dialog.id : "new") : "closed";
  // The submit button lives in the dialog footer, outside the form, so it targets the form by id.
  const formId = `habit-form-${formKey}`;

  return (
    <Modal
      open={open}
      onClose={close}
      title={habit ? "Editar hábito" : "Nuevo hábito"}
      description={habit ? undefined : "Elegí algo concreto que puedas tildar todos los días."}
      footer={
        <>
          <Button onClick={close}>Cancelar</Button>
          <Button variant="primary" type="submit" form={formId}>
            {habit ? "Guardar cambios" : "Sumar hábito"}
          </Button>
        </>
      }
    >
      {open ? <HabitForm key={formKey} habit={habit} onDone={close} formId={formId} /> : null}
    </Modal>
  );
}

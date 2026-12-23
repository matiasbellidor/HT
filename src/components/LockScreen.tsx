import { motion, useReducedMotion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { APP_PASSWORD } from "../config";
import { cn } from "../lib/cn";
import { useSession } from "../store/session";
import { Logo } from "./Logo";
import { Button } from "./ui/Button";

const LENGTH = APP_PASSWORD.length;
const EMPTY = Array.from({ length: LENGTH }, () => "");

/** A padlock whose shackle swings open on the left pivot when the code is right. */
function Padlock({ open }: { open: boolean }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" aria-hidden="true">
      <motion.path
        d="M8 11V8a4 4 0 0 1 8 0v3"
        stroke="rgb(var(--ink-2))"
        strokeWidth="2"
        strokeLinecap="round"
        style={{ transformBox: "fill-box", transformOrigin: "0% 100%" }}
        animate={open ? { rotate: -28, y: -3 } : { rotate: 0, y: 0 }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 16 }}
      />
      <rect x="5" y="11" width="14" height="10" rx="3" fill="rgb(var(--accent))" />
      <circle cx="12" cy="16" r="1.4" fill="rgb(var(--accent-ink))" />
    </svg>
  );
}

export function LockScreen() {
  const unlock = useSession((state) => state.unlock);
  const reduce = useReducedMotion();
  const [digits, setDigits] = useState<string[]>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [opening, setOpening] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  function focusAt(index: number) {
    const target = inputs.current[Math.max(0, Math.min(LENGTH - 1, index))];
    target?.focus();
    target?.select();
  }

  function fail(message: string) {
    setError(message);
    setShaking(true);
    setDigits(EMPTY);
    window.setTimeout(() => focusAt(0), 0);
  }

  function submit(entered: string[] = digits) {
    if (opening) return;
    const code = entered.join("");
    if (code.length < LENGTH) {
      setError(`Faltan dígitos: la contraseña tiene ${LENGTH}.`);
      setShaking(true);
      focusAt(entered.findIndex((digit) => digit === ""));
      return;
    }
    if (code !== APP_PASSWORD) {
      fail("Contraseña incorrecta");
      return;
    }
    setError(null);
    setOpening(true);
    window.setTimeout(unlock, reduce ? 120 : 650);
  }

  /** Fills the boxes and submits on its own once the last empty one gets a digit. */
  function enter(next: string[]) {
    setError(null);
    setDigits(next);
    if (next.every(Boolean)) submit(next);
  }

  function onChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    if (digit && index < LENGTH - 1) focusAt(index + 1);
    enter(digits.map((existing, position) => (position === index ? digit : existing)));
  }

  function onKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits((current) => current.map((existing, position) => (position === index - 1 ? "" : existing)));
      focusAt(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusAt(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusAt(index + 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      submit();
    }
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, LENGTH);
    if (!pasted) return;
    event.preventDefault();
    focusAt(Math.min(pasted.length, LENGTH - 1));
    enter(Array.from({ length: LENGTH }, (_, index) => pasted[index] ?? ""));
  }

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-bg px-5 py-10"
      initial={{ opacity: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -48 }}
      transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Aurora: three soft blobs in the brand's warm range. It drifts slowly and only on this screen. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className={cn("absolute -left-[18%] -top-[22%] size-[70vmax]", !reduce && "animate-drift")}
          style={{ background: "radial-gradient(closest-side, rgb(242 169 59 / 0.26), transparent)" }}
        />
        <div
          className={cn("absolute -bottom-[30%] -right-[20%] size-[64vmax]", !reduce && "animate-drift [animation-delay:-6s]")}
          style={{ background: "radial-gradient(closest-side, rgb(242 125 107 / 0.2), transparent)" }}
        />
        <div
          className={cn("absolute left-[30%] top-[45%] size-[44vmax]", !reduce && "animate-drift [animation-delay:-11s]")}
          style={{ background: "radial-gradient(closest-side, rgb(76 201 192 / 0.1), transparent)" }}
        />
      </div>
      <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />

      <main className="relative w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size={72} draw />
          <h1 className="mt-4 text-3xl font-semibold text-ink">Habitual</h1>
          <p className="mt-2 text-base text-ink-2">Tus hábitos, tu agua y tus rachas, en un solo lugar.</p>
        </div>

        <motion.form
          className="panel p-6"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          animate={opening && !reduce ? { scale: 0.97, opacity: 0.9 } : { scale: 1, opacity: 1 }}
          transition={{ duration: 0.35 }}
          noValidate
        >
          <fieldset className="border-0 p-0">
            <legend className="mb-4 flex items-center gap-3 text-base font-semibold text-ink">
              <Padlock open={opening} />
              Contraseña de {LENGTH} dígitos
            </legend>

            {/* The class is removed when the animation ends, so the next error can shake again without remounting the inputs. */}
            <div
              className={cn("flex justify-between gap-2", shaking && "animate-shake")}
              onAnimationEnd={() => setShaking(false)}
            >
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputs.current[index] = element;
                  }}
                  type={reveal ? "text" : "password"}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  maxLength={1}
                  value={digit}
                  aria-label={`Dígito ${index + 1} de ${LENGTH}`}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "lock-error" : undefined}
                  onChange={(event) => onChange(index, event.target.value)}
                  onKeyDown={(event) => onKeyDown(index, event)}
                  onPaste={onPaste}
                  onFocus={(event) => event.target.select()}
                  className={cn(
                    "h-14 w-full min-w-0 rounded-ctl border bg-bg text-center font-display text-2xl text-ink outline-none transition-colors duration-fast",
                    "focus-visible:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--focus))]",
                    error ? "border-danger" : digit ? "border-ink-3" : "border-ctl",
                  )}
                />
              ))}
            </div>

            <div className="mt-3 flex min-h-11 items-center justify-between gap-3">
              <p id="lock-error" role="alert" className="text-sm font-medium text-danger-text">
                {error}
              </p>
              <button
                type="button"
                onClick={() => setReveal((value) => !value)}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-ctl px-2 text-sm text-ink-2 transition-colors can-hover:text-ink"
                aria-pressed={reveal}
              >
                {reveal ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                {reveal ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </fieldset>

          <Button type="submit" variant="primary" className="mt-3 w-full" disabled={opening}>
            Entrar
          </Button>
        </motion.form>
      </main>
    </motion.div>
  );
}

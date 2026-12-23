import { formatClock, formatToday, hourInBA } from "../lib/dates";
import { useNow } from "../store/clock";

/** Live Buenos Aires clock. Only this component re-renders each second. */
export function Clock() {
  const now = useNow();
  const date = formatToday(now);
  return (
    <div className="sm:text-right">
      <p className="label-caps">Hora en Buenos Aires</p>
      <p role="timer" aria-live="off" className="tabular mt-1 font-display text-5xl font-medium leading-none text-ink">
        {formatClock(now)}
      </p>
      <p className="mt-2 text-base text-ink-2 first-letter:uppercase">{date}</p>
    </div>
  );
}

export function Greeting() {
  const now = useNow();
  const hour = hourInBA(now);
  const text = hour >= 5 && hour < 12 ? "Buen día" : hour >= 12 && hour < 20 ? "Buenas tardes" : "Buenas noches";
  return <>{text}</>;
}

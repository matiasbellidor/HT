import { keyToDate } from "./dates";
import type { DateKey } from "./types";

/** Original one-liners written for the app, so none is attributed to a real person. */
export const QUOTES: readonly string[] = [
  "No hace falta un día perfecto. Alcanza con un paso hoy.",
  "Lo que repetís es lo que sos. Elegí qué repetir.",
  "Poco, pero todos los días, pesa más que mucho una vez.",
  "Empezar chico no es empezar mal.",
  "Hoy no tenés que ganarle a nadie, solo a la excusa de ayer.",
  "Si cuesta arrancar, hacelo cinco minutos. Después vemos.",
  "La constancia es aburrida y por eso funciona.",
  "Un tilde en el día vale más que una gran idea sin hacer.",
  "No rompas la cadena, pero si se rompe, volvé al toque.",
  "Cuidarte también es un hábito.",
  "Lo difícil es el primer minuto. El resto ya va solo.",
  "Cada hábito que sostenés le cuenta a tu cabeza quién sos.",
  "Mejor un hábito chico que se queda que uno enorme que se cae.",
  "Hoy es un buen día para sumar.",
  "Tu yo de dentro de un mes te va a agradecer lo de hoy.",
  "No esperes ganas. Las ganas llegan después de empezar.",
  "Un vaso de agua también es un avance.",
  "Dormir bien es parte del plan, no un premio.",
  "Medí el progreso en semanas, no en días sueltos.",
  "Si hoy fue un día flojo, que mañana sea el primero de la próxima racha.",
  "Hacerlo imperfecto le gana a no hacerlo.",
  "Lo importante no es la racha, es la dirección.",
  "Un día malo no borra los buenos que ya sumaste.",
  "Ordená el entorno y el hábito se ordena solo.",
  "Prender el día con algo hecho cambia el resto.",
  "Pequeñas victorias, todos los días.",
  "No te compares con otros: compará con tu semana pasada.",
  "Lo que hoy te pesa, en un mes lo hacés sin pensar.",
  "Descansar también cuenta, siempre que sea a propósito.",
  "Hoy elegís vos cómo termina el día.",
  "Con ganas o sin ganas, un poquito igual.",
];

/** Deterministic quote per calendar day: the same date always shows the same line. */
export function quoteForDay(key: DateKey): string {
  const date = keyToDate(key);
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86_400_000);
  const index = (dayOfYear + date.getFullYear()) % QUOTES.length;
  return QUOTES[index] ?? QUOTES[0] ?? "";
}

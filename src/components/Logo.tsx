import { motion, useReducedMotion } from "framer-motion";
import { cn } from "../lib/cn";

type Props = {
  size?: number;
  /** Draws the ring and then the check, once. Used on the lock screen. */
  draw?: boolean;
  className?: string;
};

/**
 * The Habitual mark: a ring that is not quite closed, with a check inside.
 * The same shape fills in when a day is complete, so the logo is also the app's progress motif.
 */
export function Logo({ size = 40, draw = false, className }: Props) {
  const reduce = useReducedMotion();
  const animate = draw && !reduce;

  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={cn("shrink-0", className)} aria-hidden="true">
      <g transform="rotate(-48 32 32)">
        <motion.circle
          cx="32"
          cy="32"
          r="22"
          fill="none"
          stroke="rgb(var(--accent))"
          strokeWidth="7"
          strokeLinecap="round"
          initial={animate ? { pathLength: 0 } : { pathLength: 0.78 }}
          animate={{ pathLength: 0.78 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        />
      </g>
      <motion.path
        d="M22 33.5l7.5 7.5L43 25"
        fill="none"
        stroke="rgb(var(--ink))"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={animate ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 1 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut", delay: animate ? 0.85 : 0 }}
      />
    </svg>
  );
}

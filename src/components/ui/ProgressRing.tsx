import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type Props = {
  /** 0 to 1. */
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  /** Accessible description, e.g. "3 de 4 hábitos completados hoy". */
  label: string;
  children?: ReactNode;
};

/** The progress motif: an arc that fills clockwise and closes into a full ring at 100%. */
export function ProgressRing({ value, size = 160, stroke = 12, color = "rgb(var(--accent))", label, children }: Props) {
  const reduce = useReducedMotion();
  const clamped = Math.min(1, Math.max(0, value));
  const radius = (size - stroke) / 2;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgb(var(--line))" strokeWidth={stroke} />
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: clamped, opacity: clamped > 0.001 ? 1 : 0 }}
            transition={{ type: "spring", stiffness: 70, damping: 18 }}
          />
        </g>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

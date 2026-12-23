import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";

type Props = {
  glasses: number;
  goal: number;
};

const TOP = 30;
const BOTTOM = 258;
const SPAN = BOTTOM - TOP;
const WAVE = "M-40 0 q20 -9 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V30 H-40 Z";
const INNER = "M38 26 L162 26 L150 250 Q149 258 141 258 L59 258 Q51 258 50 250 Z";
const OUTER = "M30 20 L170 20 L156 252 Q155 264 143 264 L57 264 Q45 264 44 252 Z";

/** The glass fills with a spring as glasses are added; each glass gets a tick on the side. */
export function WaterGlass({ glasses, goal }: Props) {
  const reduce = useReducedMotion();
  const clipId = useId();
  const ratio = Math.min(1, Math.max(0, glasses / goal));
  const offset = (1 - ratio) * SPAN;
  const full = glasses >= goal;

  return (
    <svg viewBox="0 0 200 290" className="mx-auto h-auto w-full max-w-[240px]" role="img" aria-label={`Vaso de agua al ${Math.round(ratio * 100)} por ciento`}>
      <defs>
        <clipPath id={clipId}>
          <path d={INNER} />
        </clipPath>
      </defs>

      {/* Goal ticks: one per glass, so the level reads in whole glasses. */}
      {Array.from({ length: goal }, (_, index) => {
        const y = BOTTOM - ((index + 1) / goal) * SPAN;
        return (
          <line
            key={index}
            x1={171 - (BOTTOM - y) * 0.05}
            x2={181 - (BOTTOM - y) * 0.05}
            y1={y}
            y2={y}
            stroke="rgb(var(--ink-3))"
            strokeWidth={index + 1 === goal ? 2.5 : 1.5}
            strokeLinecap="round"
            opacity={index < glasses ? 1 : 0.45}
          />
        );
      })}

      <g clipPath={`url(#${clipId})`}>
        <path d={INNER} fill="rgb(var(--raised))" />
        <motion.g
          initial={reduce ? false : { y: SPAN, opacity: 0 }}
          animate={{ y: offset, opacity: glasses === 0 ? 0 : 1 }}
          transition={{ type: "spring", stiffness: 70, damping: 15 }}
        >
          <rect x="30" y={TOP} width="140" height={SPAN + 20} fill="#4FB3E8" />
          {/* One full wave period slides across on every change, then it settles. */}
          <motion.g
            key={glasses}
            initial={reduce ? false : { x: 0, y: TOP }}
            animate={{ x: reduce ? 0 : -80, y: TOP }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          >
            <path d={WAVE} fill="#8ED0F2" />
          </motion.g>
        </motion.g>
        {/* Bubbles rise once each time a glass is added. */}
        {!reduce && glasses > 0
          ? [70, 100, 128].map((x, index) => (
              <motion.circle
                key={`${glasses}-${x}`}
                cx={x}
                r={3 + index}
                fill="#F3ECE0"
                initial={{ cy: BOTTOM - 10, opacity: 0.7 }}
                animate={{ cy: TOP + offset + 8, opacity: 0 }}
                transition={{ duration: 0.9 + index * 0.15, ease: "easeOut", delay: index * 0.08 }}
              />
            ))
          : null}
      </g>

      <path d={OUTER} fill="none" stroke="rgb(var(--ink-3))" strokeWidth="4" strokeLinejoin="round" />
      <path d="M44 40 L52 232" stroke="#F3ECE0" strokeOpacity="0.22" strokeWidth="4" strokeLinecap="round" />

      {full ? (
        <motion.path
          d={OUTER}
          fill="none"
          stroke="#4FB3E8"
          strokeWidth="4"
          strokeLinejoin="round"
          initial={reduce ? false : { opacity: 0.9, scale: 1 }}
          animate={{ opacity: 0, scale: 1.12 }}
          transition={{ duration: 1.1 }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
      ) : null}
    </svg>
  );
}

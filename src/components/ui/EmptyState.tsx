import type { ReactNode } from "react";

type Props = {
  title: string;
  text: string;
  action?: ReactNode;
};

/** An open ring is the illustration: it is the app's own mark, waiting to be closed. */
export function EmptyState({ title, text, action }: Props) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">
        <g transform="rotate(-48 32 32)">
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="none"
            stroke="rgb(var(--line))"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="4 9"
          />
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="none"
            stroke="rgb(var(--accent))"
            strokeWidth="6"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="0.14 0.86"
          />
        </g>
      </svg>
      <h3 className="mt-5 text-xl font-semibold text-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-base text-ink-2">{text}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

import type { ReactNode } from "react";

/** Shared chart chrome: recessive axes, one tooltip look, and a table view for screen readers. */

export const AXIS_TICK = { fill: "rgb(var(--ink-3))", fontSize: 12 } as const;
export const GRID_STROKE = "rgb(var(--line))";

type TipRow = { label: string; value: string };

export function TooltipBox({ title, rows }: { title: string; rows: TipRow[] }) {
  return (
    <div className="rounded-ctl border border-line bg-raised px-3 py-2 text-sm shadow-lift">
      <p className="font-medium text-ink">{title}</p>
      {rows.map((row) => (
        <p key={row.label} className="mt-0.5 text-ink-2">
          {row.label}: <span className="tabular font-medium text-ink">{row.value}</span>
        </p>
      ))}
    </div>
  );
}

type TableProps = {
  caption: string;
  headers: string[];
  rows: ReactNode[][];
};

/** Every chart ships its numbers as a table, so nothing depends on seeing the plot. */
export function ChartTable({ caption, headers, rows }: TableProps) {
  return (
    <details className="mt-4 rounded-ctl border border-line">
      <summary className="flex min-h-11 items-center px-3 text-sm font-medium text-ink-2 can-hover:text-ink">
        Ver los datos en tabla
      </summary>
      <div className="max-h-64 overflow-auto border-t border-line">
        <table className="w-full text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-surface">
            <tr>
              {headers.map((header) => (
                <th key={header} scope="col" className="px-3 py-2 text-left font-medium text-ink-2">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((cells, index) => (
              <tr key={index}>
                {cells.map((cell, position) => (
                  <td key={position} className="tabular px-3 py-2 text-ink">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export function ChartCard({
  id,
  title,
  question,
  children,
}: {
  id: string;
  title: string;
  question?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="panel p-5 sm:p-6">
      <h2 id={id} className="text-xl font-semibold text-ink">
        {title}
      </h2>
      {question ? <p className="mt-1 text-sm text-ink-2">{question}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

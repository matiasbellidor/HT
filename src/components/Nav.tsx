import { motion } from "framer-motion";
import { ChartColumn, Droplets, Flame, House, ListChecks, SlidersHorizontal, type LucideIcon } from "lucide-react";
import { formatClockShort } from "../lib/dates";
import { cn } from "../lib/cn";
import type { TabId } from "../lib/types";
import { useNow } from "../store/clock";
import { Logo } from "./Logo";

export const TABS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "inicio", label: "Inicio", icon: House },
  { id: "habitos", label: "Hábitos", icon: ListChecks },
  { id: "progreso", label: "Progreso", icon: ChartColumn },
  { id: "agua", label: "Agua", icon: Droplets },
  { id: "rachas", label: "Rachas", icon: Flame },
  { id: "ajustes", label: "Ajustes", icon: SlidersHorizontal },
];

type Props = { active: TabId; onSelect: (tab: TabId) => void };

function SidebarClock() {
  const now = useNow();
  return (
    <div className="px-3">
      <p className="label-caps">Hora en Buenos Aires</p>
      <p className="tabular mt-1 font-display text-2xl text-ink">{formatClockShort(now)}</p>
    </div>
  );
}

/** Desktop navigation: a fixed left rail. The active marker slides between items (shared layoutId). */
export function Sidebar({ active, onSelect }: Props) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface px-4 py-6 lg:flex">
      <div className="flex items-center gap-3 px-3">
        <Logo size={36} />
        <span className="font-display text-xl font-semibold text-ink">Habitual</span>
      </div>

      <nav aria-label="Secciones" className="mt-10 flex flex-col gap-1">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = id === active;
          return (
            <a
              key={id}
              href={`#/${id}`}
              onClick={(event) => {
                event.preventDefault();
                onSelect(id);
              }}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-h-11 items-center gap-3 rounded-ctl px-3 text-base font-medium transition-colors duration-fast",
                isActive ? "text-ink" : "text-ink-2 can-hover:text-ink",
              )}
            >
              {isActive ? (
                <motion.span
                  layoutId="nav-side-indicator"
                  className="absolute inset-0 rounded-ctl bg-raised"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              ) : null}
              {isActive ? (
                <motion.span
                  layoutId="nav-side-bar"
                  className="absolute inset-y-2 left-0 w-1 rounded-r-sm bg-accent"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              ) : null}
              <Icon className={cn("relative size-5", isActive && "text-accent-text")} aria-hidden="true" />
              <span className="relative">{label}</span>
            </a>
          );
        })}
      </nav>

      <div className="mt-auto">
        <SidebarClock />
      </div>
    </aside>
  );
}

/** Mobile navigation: six equal-width tabs pinned to the bottom edge. */
export function BottomBar({ active, onSelect }: Props) {
  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-6">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = id === active;
          return (
            <li key={id} className="min-w-0">
              <a
                href={`#/${id}`}
                onClick={(event) => {
                  event.preventDefault();
                  onSelect(id);
                }}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex min-h-14 flex-col items-center justify-center gap-1 px-0.5 text-xs font-medium transition-colors duration-fast",
                  isActive ? "text-ink" : "text-ink-2",
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="nav-bottom-indicator"
                    className="absolute inset-x-2 top-0 h-0.5 rounded-b-sm bg-accent"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                ) : null}
                <Icon className={cn("size-5", isActive && "text-accent-text")} aria-hidden="true" />
                <span className="max-w-full truncate">{label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

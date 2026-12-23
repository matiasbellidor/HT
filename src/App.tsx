import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Suspense, lazy, useCallback, useEffect, useRef } from "react";
import { Toaster, toast } from "sonner";
import { HabitFormModal } from "./components/HabitFormModal";
import { LockScreen } from "./components/LockScreen";
import { BottomBar, Sidebar, TABS } from "./components/Nav";
import { ScreenSkeleton } from "./components/ui/Skeleton";
import { fireConfetti } from "./lib/confetti";
import { isPerfectDay } from "./lib/perfectDay";
import { applyTheme } from "./lib/theme";
import type { TabId } from "./lib/types";
import { useTodayKey } from "./store/clock";
import { useSession, useUi } from "./store/session";
import { useStore } from "./store/useStore";
import Ajustes from "./tabs/Ajustes";
import Habitos from "./tabs/Habitos";
import Inicio from "./tabs/Inicio";
import Rachas from "./tabs/Rachas";

// Charts are the heaviest dependency, so those two screens load on demand.
const Progreso = lazy(() => import("./tabs/Progreso"));
const Agua = lazy(() => import("./tabs/Agua"));

const TAB_IDS = TABS.map((tab) => tab.id);

function tabFromHash(hash: string): TabId {
  const id = hash.replace(/^#\/?/, "");
  return (TAB_IDS as string[]).includes(id) ? (id as TabId) : "inicio";
}

/** Keeps the store honest about "today": midnight rollover, theme, perfect-day celebration, shortcuts. */
function useAppEffects() {
  const today = useTodayKey();
  const rollover = useStore((state) => state.rollover);
  const theme = useStore((state) => state.theme);
  const habits = useStore((state) => state.habits);
  const water = useStore((state) => state.water);
  const celebratedDay = useStore((state) => state.celebratedDay);
  const markCelebrated = useStore((state) => state.markCelebrated);
  const openNewHabit = useUi((state) => state.openNewHabit);
  const openModals = useUi((state) => state.openModals);

  useEffect(() => {
    rollover(today);
  }, [today, rollover]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const perfect = isPerfectDay({ habits, water }, today);
  useEffect(() => {
    if (!perfect || celebratedDay === today) return;
    markCelebrated(today);
    fireConfetti({ count: 150 });
    toast.success("Día perfecto", { description: "Hábitos y agua, todo cerrado. Bien ahí." });
  }, [perfect, celebratedDay, today, markCelebrated]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "n" || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      if (openModals > 0) return;
      event.preventDefault();
      openNewHabit();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [openNewHabit, openModals]);
}

function AppShell() {
  const tab = useUi((state) => state.tab);
  const setTab = useUi((state) => state.setTab);
  const reduce = useReducedMotion();
  const mainRef = useRef<HTMLElement>(null);
  useAppEffects();

  useEffect(() => {
    setTab(tabFromHash(window.location.hash));
    const onHash = () => setTab(tabFromHash(window.location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [setTab]);

  const goTo = useCallback(
    (next: TabId) => {
      if (window.location.hash !== `#/${next}`) window.location.hash = `/${next}`;
      setTab(next);
      window.scrollTo({ top: 0 });
    },
    [setTab],
  );

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
        className="sr-only z-50 rounded-ctl bg-accent px-4 py-3 font-semibold text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <Sidebar active={tab} onSelect={goTo} />
      <BottomBar active={tab} onSelect={goTo} />

      <main id="main" ref={mainRef} tabIndex={-1} className="px-4 pb-28 pt-8 outline-none sm:px-8 lg:pb-16 lg:pl-[calc(16rem+3rem)] lg:pr-12 lg:pt-12">
        <div className="mx-auto max-w-[1040px]">
          <motion.div
            key={tab}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <Suspense fallback={<ScreenSkeleton />}>
              {tab === "inicio" ? <Inicio goTo={goTo} /> : null}
              {tab === "habitos" ? <Habitos /> : null}
              {tab === "progreso" ? <Progreso /> : null}
              {tab === "agua" ? <Agua /> : null}
              {tab === "rachas" ? <Rachas /> : null}
              {tab === "ajustes" ? <Ajustes /> : null}
            </Suspense>
          </motion.div>
        </div>
      </main>

      <HabitFormModal />
    </div>
  );
}

export default function App() {
  const unlocked = useSession((state) => state.unlocked);
  const theme = useStore((state) => state.theme);

  return (
    <>
      {unlocked ? <AppShell /> : null}
      <AnimatePresence>{unlocked ? null : <LockScreen key="lock" />}</AnimatePresence>
      <Toaster
        theme={theme}
        position="top-center"
        offset={{ top: "max(16px, env(safe-area-inset-top))" }}
        toastOptions={{
          style: {
            background: "rgb(var(--raised))",
            color: "rgb(var(--ink))",
            border: "1px solid rgb(var(--line))",
            fontFamily: "inherit",
          },
          descriptionClassName: "!text-ink-2",
        }}
      />
    </>
  );
}

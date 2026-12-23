import { create } from "zustand";
import { SESSION_KEY } from "../config";
import type { TabId } from "../lib/types";

function readUnlocked(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

type SessionState = {
  unlocked: boolean;
  unlock: () => void;
  lock: () => void;
};

/** Lock state lives in sessionStorage: it survives a refresh but not a closed tab. */
export const useSession = create<SessionState>((set) => ({
  unlocked: readUnlocked(),
  unlock: () => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* Private mode can block storage; the session still unlocks for this page load. */
    }
    set({ unlocked: true });
  },
  lock: () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* Nothing to clear. */
    }
    set({ unlocked: false });
  },
}));

type HabitDialog = { mode: "new" } | { mode: "edit"; id: string } | null;

type UiState = {
  habitDialog: HabitDialog;
  openNewHabit: () => void;
  openEditHabit: (id: string) => void;
  closeHabitDialog: () => void;
  /** Any open modal registers here so global shortcuts know to stay quiet. */
  openModals: number;
  trackModal: (delta: 1 | -1) => void;
  tab: TabId;
  setTab: (tab: TabId) => void;
};

export const useUi = create<UiState>((set) => ({
  habitDialog: null,
  openNewHabit: () => set({ habitDialog: { mode: "new" } }),
  openEditHabit: (id) => set({ habitDialog: { mode: "edit", id } }),
  closeHabitDialog: () => set({ habitDialog: null }),
  openModals: 0,
  trackModal: (delta) => set((state) => ({ openModals: Math.max(0, state.openModals + delta) })),
  tab: "inicio",
  setTab: (tab) => set({ tab }),
}));

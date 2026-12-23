import type { Theme } from "./types";

const THEME_COLORS: Record<Theme, string> = { dark: "#14110E", light: "#F5EFE4" };

/** Sets the theme on <html> and on the browser UI color. */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
}

/** Turns on color transitions for a moment, so a theme change fades instead of snapping. */
export function beginThemeTransition(): void {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  window.setTimeout(() => root.classList.remove("theme-switching"), 420);
}

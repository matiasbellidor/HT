import plugin from "tailwindcss/plugin";

const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: token("bg"),
        surface: token("surface"),
        raised: token("raised"),
        line: token("line"),
        ctl: token("ctl"),
        ink: token("ink"),
        "ink-2": token("ink-2"),
        "ink-3": token("ink-3"),
        accent: token("accent"),
        "accent-ink": token("accent-ink"),
        "accent-text": token("accent-text"),
        danger: token("danger"),
        "danger-ink": token("danger-ink"),
        "danger-text": token("danger-text"),
        water: token("water"),
        "water-text": token("water-text"),
      },
      fontFamily: {
        sans: ['"Inter Variable"', "system-ui", "sans-serif"],
        display: ['"Space Grotesk Variable"', '"Inter Variable"', "system-ui", "sans-serif"],
      },
      // Type scale from the visual design system: 12, 14, 16, 20, 24, 32, 48, 64.
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
        "3xl": ["2rem", { lineHeight: "2.25rem" }],
        "5xl": ["3rem", { lineHeight: "1" }],
        "6xl": ["4rem", { lineHeight: "1" }],
      },
      // Three radii only: controls, panels, sheets. Pills stay for tiny chips and dots.
      borderRadius: {
        ctl: "10px",
        panel: "16px",
        sheet: "24px",
      },
      boxShadow: {
        // The only elevation in the app: dialogs and toasts.
        lift: "0 24px 64px -16px rgb(0 0 0 / 0.45)",
      },
      transitionDuration: { fast: "150ms", base: "200ms" },
      keyframes: {
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-10px)" },
          "40%": { transform: "translateX(9px)" },
          "60%": { transform: "translateX(-6px)" },
          "80%": { transform: "translateX(4px)" },
        },
        drift: {
          "0%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "100%": { transform: "translate3d(6%, -4%, 0) scale(1.08)" },
        },
        shimmer: {
          "0%": { opacity: "0.55" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        shake: "shake 420ms cubic-bezier(0.36, 0.07, 0.19, 0.97)",
        drift: "drift 18s ease-in-out infinite alternate",
        shimmer: "shimmer 900ms ease-in-out infinite alternate",
      },
    },
  },
  plugins: [
    // Hover effects only where a real pointer exists, so touch screens never get a stuck :hover.
    plugin(({ addVariant }) => {
      addVariant("can-hover", "@media (hover: hover) and (pointer: fine) { &:hover }");
    }),
  ],
};

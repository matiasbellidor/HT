/** Habit colors. All are light enough to carry a dark check mark at 4.5:1 or better. */
export const HABIT_COLORS = [
  { value: "#F27D6B", name: "Coral" },
  { value: "#F2A93B", name: "Ámbar" },
  { value: "#B5D95A", name: "Lima" },
  { value: "#5FD3A0", name: "Menta" },
  { value: "#4CC9C0", name: "Turquesa" },
  { value: "#5DB7F0", name: "Cielo" },
  { value: "#8F9BF5", name: "Índigo" },
  { value: "#B79BF0", name: "Lila" },
  { value: "#EF86B6", name: "Rosa" },
  { value: "#D8C3A0", name: "Arena" },
] as const;

/** Curated emoji for habits: concrete, widely supported, no ZWJ sequences. */
export const HABIT_EMOJIS = [
  "📚", "🧘", "🏃", "😴", "💧", "🥗", "🏋️", "🚶",
  "🎧", "✍️", "🧠", "🎸", "🧹", "💊", "🍎", "🥦",
  "🚴", "🏊", "🪥", "🛏️", "☀️", "🌙", "📵", "💻",
  "🎨", "🎯", "📝", "🗣️", "🌱", "🍳", "☕", "🚭",
  "💰", "📞", "🙏", "❤️", "🐕", "🏆", "🎹", "🧺",
] as const;

export const MOODS = [
  { value: 1, emoji: "😞", label: "Mal" },
  { value: 2, emoji: "🙁", label: "Bajón" },
  { value: 3, emoji: "😐", label: "Normal" },
  { value: 4, emoji: "🙂", label: "Bien" },
  { value: 5, emoji: "😄", label: "Genial" },
] as const;

export const WATER_COLOR = "#4FB3E8";

export const STARTER_HABITS = [
  { name: "Leer 20 min", emoji: "📚", color: "#F2A93B" },
  { name: "Meditar", emoji: "🧘", color: "#5FD3A0" },
  { name: "Ejercicio", emoji: "🏃", color: "#F27D6B" },
  { name: "Dormir 8 h", emoji: "😴", color: "#8F9BF5" },
] as const;

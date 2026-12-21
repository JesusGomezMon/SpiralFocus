/**
 * Colores de evento de Google Calendar (colorId 1–11), con los nombres que usa Google en español.
 * Un evento sin colorId toma el color del calendario; aquí se usa «Pavo real», el predeterminado.
 */
export const EVENT_COLORS = {
  "1": { name: "Lavanda", hex: "#7986cb" },
  "2": { name: "Salvia", hex: "#33b679" },
  "3": { name: "Uva", hex: "#8e24aa" },
  "4": { name: "Flamenco", hex: "#e67c73" },
  "5": { name: "Plátano", hex: "#f6bf26" },
  "6": { name: "Mandarina", hex: "#f4511e" },
  "7": { name: "Pavo real", hex: "#039be5" },
  "8": { name: "Grafito", hex: "#616161" },
  "9": { name: "Arándano", hex: "#3f51b5" },
  "10": { name: "Albahaca", hex: "#0b8043" },
  "11": { name: "Tomate", hex: "#d50000" },
} as const;

export type EventColorId = keyof typeof EVENT_COLORS;

export const DEFAULT_COLOR: EventColorId = "7";

export const isColorId = (v: unknown): v is EventColorId => typeof v === "string" && v in EVENT_COLORS;

export const colorHex = (id: string | null | undefined) => EVENT_COLORS[isColorId(id) ? id : DEFAULT_COLOR].hex;

/** Texto oscuro sobre colores claros (Plátano), blanco en los demás. */
export const colorText = (id: string | null | undefined) => (id === "5" ? "#3b2f00" : "#ffffff");

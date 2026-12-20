/** Partes puras del evento de calendario (sin red), separadas para poder probarlas. */
import { createHash } from "node:crypto";
import { addDays, startOfDayCancun } from "./dates";

/** ID determinista (base32hex) por proyecto: reintentar nunca crea un segundo evento. */
export function eventIdFor(projectId: string, leadId: string): string {
  return `sf${createHash("sha256").update(`${projectId}:${leadId}`).digest("hex").slice(0, 26)}`;
}

export type SessionSlot = { date: string; time: string | null; minutes: number };

/** Ventana del evento: con hora → bloque de `minutes`; sin hora → día completo. Cancún es UTC−5 fijo. */
export function slotRange(slot: SessionSlot) {
  if (slot.time) {
    const start = new Date(`${slot.date}T${slot.time}:00-05:00`);
    const end = new Date(start.getTime() + slot.minutes * 60_000);
    return { start, end, allDay: false as const };
  }
  return { start: startOfDayCancun(slot.date), end: startOfDayCancun(addDays(slot.date, 1)), allDay: true as const };
}

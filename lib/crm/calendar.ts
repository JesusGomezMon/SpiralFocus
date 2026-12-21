import "server-only";
import { createSign } from "node:crypto";
import { eventIdFor, slotRange, type SessionSlot } from "./calendar-slot";
import { isColorId } from "./calendar-colors";
import { addDays } from "./dates";

/**
 * W06: evento en Google Calendar al reservar con anticipo verificado.
 * Usa una cuenta de servicio con acceso al calendario (compártelo con su correo con permiso
 * «Hacer cambios en eventos»). No invita a nadie ni escribe al cliente.
 *
 * Variables: GOOGLE_CALENDAR_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_KEY (PEM; \n escapados valen).
 */

// Bases sobrescribibles solo para pruebas con un servidor simulado (como META_GRAPH_BASE).
const API = process.env.GOOGLE_CALENDAR_API_BASE ?? "https://www.googleapis.com/calendar/v3";
const TOKEN_URL = process.env.GOOGLE_OAUTH_TOKEN_URL ?? "https://oauth2.googleapis.com/token";

export function calendarConfigured(): boolean {
  return !!(process.env.GOOGLE_CALENDAR_ID && process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_SERVICE_ACCOUNT_KEY);
}

const b64url = (v: string | Buffer) => Buffer.from(v).toString("base64url");

async function accessToken(): Promise<string> {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!;
  const key = process.env.GOOGLE_SERVICE_ACCOUNT_KEY!.replace(/\\n/g, "\n");
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(
    JSON.stringify({
      iss: email,
      scope: "https://www.googleapis.com/auth/calendar.events",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const signature = createSign("RSA-SHA256").update(`${header}.${claims}`).sign(key).toString("base64url");
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${header}.${claims}.${signature}` }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Google OAuth respondió ${res.status}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

type GEvent = { id: string; summary?: string; status?: string; transparency?: string; start?: { date?: string; dateTime?: string } };

async function gfetch(token: string, path: string, init?: RequestInit) {
  return fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init?.headers ?? {}) },
    signal: AbortSignal.timeout(10_000),
  });
}

export type CalendarResult =
  | { ok: true; eventId: string; created: boolean }
  | { ok: false; reason: "not_configured" | "no_date" | "conflict" | "error"; message: string; conflicts?: string[] };

/**
 * Crea o actualiza el evento del proyecto. Antes revisa choques con otros eventos ocupados en la misma ventana;
 * si los hay no crea nada salvo que `force` sea true.
 */
export async function upsertSessionEvent(input: {
  projectId: string;
  leadId: string;
  title: string;
  location: string | null;
  adminLink: string;
  slot: SessionSlot | null;
  force?: boolean;
  /** Texto del evento; por omisión enlaza al proyecto. */
  description?: string;
  /** Color del evento en Google Calendar (1–11). */
  colorId?: string | null;
}): Promise<CalendarResult> {
  if (!calendarConfigured()) return { ok: false, reason: "not_configured", message: "Google Calendar no está configurado" };
  if (!input.slot) return { ok: false, reason: "no_date", message: "El proyecto no tiene fecha de sesión" };

  const calendarId = encodeURIComponent(process.env.GOOGLE_CALENDAR_ID!);
  const id = eventIdFor(input.projectId, input.leadId);
  const { start, end, allDay } = slotRange(input.slot);

  try {
    const token = await accessToken();

    if (!input.force) {
      const q = new URLSearchParams({ timeMin: start.toISOString(), timeMax: end.toISOString(), singleEvents: "true", maxResults: "20" });
      const res = await gfetch(token, `/calendars/${calendarId}/events?${q}`);
      if (!res.ok) throw new Error(`Calendar (lista) respondió ${res.status}`);
      const items = ((await res.json()) as { items?: GEvent[] }).items ?? [];
      const busy = items.filter((e) => e.id !== id && e.status !== "cancelled" && e.transparency !== "transparent");
      if (busy.length > 0) {
        return {
          ok: false,
          reason: "conflict",
          message: "Hay otros eventos en ese horario",
          conflicts: busy.map((e) => `${e.summary ?? "(sin título)"} · ${e.start?.dateTime ?? e.start?.date ?? ""}`),
        };
      }
    }

    const body = {
      id,
      status: "confirmed",
      summary: input.title,
      colorId: isColorId(input.colorId) ? input.colorId : undefined,
      location: input.location ?? undefined,
      description: input.description ?? `Proyecto ${input.projectId} en el CRM: ${input.adminLink}`,
      start: allDay ? { date: input.slot.date } : { dateTime: start.toISOString(), timeZone: "America/Cancun" },
      end: allDay ? { date: addDays(input.slot.date, 1) } : { dateTime: end.toISOString(), timeZone: "America/Cancun" },
    };

    const created = await gfetch(token, `/calendars/${calendarId}/events`, { method: "POST", body: JSON.stringify(body) });
    if (created.ok) return { ok: true, eventId: id, created: true };
    if (created.status !== 409) throw new Error(`Calendar (crear) respondió ${created.status}`);

    // Ya existía (o se había borrado): se actualiza el mismo evento, nunca se duplica.
    const updated = await gfetch(token, `/calendars/${calendarId}/events/${id}`, { method: "PUT", body: JSON.stringify(body) });
    if (!updated.ok) throw new Error(`Calendar (actualizar) respondió ${updated.status}`);
    return { ok: true, eventId: id, created: false };
  } catch (e) {
    return { ok: false, reason: "error", message: e instanceof Error ? e.message : "Error desconocido" };
  }
}

/** Borra un evento (al cancelar una cita). Si ya no existía, cuenta como borrado. */
export async function deleteCalendarEvent(eventId: string): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!calendarConfigured()) return { ok: false, message: "Google Calendar no está configurado" };
  try {
    const token = await accessToken();
    const calendarId = encodeURIComponent(process.env.GOOGLE_CALENDAR_ID!);
    const res = await gfetch(token, `/calendars/${calendarId}/events/${eventId}`, { method: "DELETE" });
    if (res.ok || res.status === 404 || res.status === 410) return { ok: true };
    throw new Error(`Calendar (borrar) respondió ${res.status}`);
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Error desconocido" };
  }
}

export type CalendarEvent = {
  id: string;
  title: string;
  /** Día de inicio en Cancún (AAAA-MM-DD). */
  date: string;
  /** Último día que ocupa (igual a `date` si es de un solo día). */
  endDate: string;
  /** HH:MM en Cancún; null si es de día completo. */
  time: string | null;
  endTime: string | null;
  colorId: string | null;
  location: string | null;
  link: string | null;
};

const CANCUN = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Cancun",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function cancunParts(iso: string) {
  const p = Object.fromEntries(CANCUN.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

type GFullEvent = GEvent & { end?: { date?: string; dateTime?: string }; colorId?: string; location?: string; htmlLink?: string };

export type ReadableCalendar = { key: string; label: string; id: string; defaultColor: string };

/**
 * Calendarios que muestra la pestaña Calendario: el del CRM y los que se sumen en GOOGLE_CALENDAR_EXTRA
 * («Etiqueta|id del calendario|color», separados por coma; p. ej. «Noa|correo@gmail.com|4»).
 * Cada dueño debe compartir su calendario con la cuenta de servicio («Ver todos los detalles de los eventos»).
 */
export function readableCalendars(): ReadableCalendar[] {
  if (!calendarConfigured()) return [];
  const list: ReadableCalendar[] = [{ key: "jesus", label: "Jesús", id: process.env.GOOGLE_CALENDAR_ID!, defaultColor: "7" }];
  for (const raw of (process.env.GOOGLE_CALENDAR_EXTRA ?? "").split(",")) {
    const [label, id, color] = raw.split("|").map((v) => v.trim());
    if (!label || !id) continue;
    const key = label.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    if (list.some((c) => c.key === key || c.id === id)) continue;
    list.push({ key, label, id, defaultColor: isColorId(color) ? color : "4" });
  }
  return list;
}

/** Eventos de un calendario entre dos fechas (AAAA-MM-DD, `to` exclusivo), en hora de Cancún. */
export async function listCalendarEvents(
  from: string,
  to: string,
  calendar: string = process.env.GOOGLE_CALENDAR_ID ?? "",
): Promise<{ ok: true; events: CalendarEvent[] } | { ok: false; message: string; notShared?: boolean }> {
  if (!calendarConfigured()) return { ok: false, message: "Google Calendar no está configurado" };
  try {
    const token = await accessToken();
    const calendarId = encodeURIComponent(calendar);
    const events: CalendarEvent[] = [];
    let pageToken: string | undefined;
    do {
      const q = new URLSearchParams({
        timeMin: `${from}T00:00:00-05:00`,
        timeMax: `${to}T00:00:00-05:00`,
        singleEvents: "true",
        orderBy: "startTime",
        maxResults: "250",
      });
      if (pageToken) q.set("pageToken", pageToken);
      const res = await gfetch(token, `/calendars/${calendarId}/events?${q}`);
      if (res.status === 404 || res.status === 403) return { ok: false, message: "el calendario no está compartido con el CRM", notShared: true };
      if (!res.ok) throw new Error(`Calendar (lista) respondió ${res.status}`);
      const body = (await res.json()) as { items?: GFullEvent[]; nextPageToken?: string };
      for (const e of body.items ?? []) {
        if (e.status === "cancelled") continue;
        const allDay = !!e.start?.date;
        const start = allDay ? { date: e.start!.date!, time: null } : cancunParts(e.start?.dateTime ?? "");
        const end = allDay
          ? { date: addDays(e.end?.date ?? addDays(start.date, 1), -1), time: null }
          : cancunParts(e.end?.dateTime ?? e.start?.dateTime ?? "");
        events.push({
          id: e.id,
          title: e.summary ?? "(sin título)",
          date: start.date,
          endDate: end.date < start.date ? start.date : end.date,
          time: start.time,
          endTime: end.time,
          colorId: e.colorId ?? null,
          location: e.location ?? null,
          link: e.htmlLink ?? null,
        });
      }
      pageToken = body.nextPageToken;
    } while (pageToken && events.length < 1000);
    return { ok: true, events };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Error desconocido" };
  }
}

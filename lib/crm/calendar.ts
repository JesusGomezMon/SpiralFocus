import "server-only";
import { createSign } from "node:crypto";
import { eventIdFor, slotRange, type SessionSlot } from "./calendar-slot";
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

"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { APPOINTMENT_STATUSES } from "@/lib/db/schema";
import { isColorId } from "./calendar-colors";
import { calendarConfigured, deleteCalendarEvent, upsertSessionEvent } from "./calendar";
import { nextSequentialId } from "./ids";
import { phoneProblem, toE164MX } from "./money";
import { adminUrl } from "./notify";
import { requireUser } from "./session";

const { appointments, leads, leadEvents, integrationErrors } = schema;

export type AgendaFormState =
  | { status: "idle" }
  | { status: "ok"; message: string }
  /** `values` regresa lo escrito para no perderlo; `field` es la casilla que hay que corregir. */
  | { status: "error"; message: string; field?: string; values: Record<string, string>; seq: number }
  | { status: "conflict"; message: string; conflicts: string[]; values: Record<string, string>; seq: number };

const optional = z
  .string()
  .trim()
  .max(500)
  .transform((v) => (v === "" ? null : v));

const schemaCita = z.object({
  title: optional,
  contactName: optional,
  phone: optional,
  leadId: optional,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Elige la fecha"),
  time: z
    .string()
    .regex(/^(\d{2}:\d{2})?$/, "Hora inválida")
    .transform((v) => (v === "" ? null : v)),
  duration: z.coerce.number().int().min(15).max(24 * 60),
  location: optional,
  notes: z
    .string()
    .trim()
    .max(2000)
    .transform((v) => (v === "" ? null : v)),
  force: z.string().optional(),
  color: z
    .string()
    .optional()
    .transform((v) => (isColorId(v) ? v : null)),
});

function fields(formData: FormData) {
  return Object.fromEntries(Array.from(formData.entries()).map(([k, v]) => [k, typeof v === "string" ? v : ""]));
}

/** Agenda una sesión. Revisa choques en Google Calendar antes de guardar; con «agendar de todos modos» los ignora. */
export async function createAppointment(_prev: AgendaFormState, formData: FormData): Promise<AgendaFormState> {
  const { email: actor } = await requireUser();
  const raw = fields(formData);
  const fail = (message: string, field?: string): AgendaFormState => ({ status: "error", message, field, values: raw, seq: Date.now() });
  const parsed = schemaCita.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return fail(issue?.message ?? "Datos inválidos", issue?.path[0] ? String(issue.path[0]) : undefined);
  }
  const d = parsed.data;

  let lead: typeof leads.$inferSelect | undefined;
  if (d.leadId) {
    [lead] = await db.select().from(leads).where(eq(leads.id, d.leadId));
    if (!lead) return fail("Ese cliente ya no existe en el CRM", "leadId");
  }
  const contactName = d.contactName ?? lead?.contactName ?? null;
  if (!contactName && !d.title) return fail("Escribe con quién es la sesión", "contactName");
  const phone = d.phone ? toE164MX(d.phone) : (lead?.phoneE164 ?? null);
  if (d.phone && !phone) return fail(phoneProblem(d.phone) ?? "Revisa el WhatsApp", "phone");

  const id = await nextSequentialId(appointments, appointments.id, "AG");
  const title = d.title ?? `Sesión: ${lead?.businessName ?? contactName}`;

  let calendarEventId: string | null = null;
  let aviso = "";
  if (calendarConfigured()) {
    const r = await upsertSessionEvent({
      projectId: id,
      leadId: d.leadId ?? "agenda",
      title,
      location: d.location,
      adminLink: adminUrl("/admin/agenda"),
      slot: { date: d.date, time: d.time, minutes: d.duration },
      force: d.force === "1",
      colorId: d.color,
      description: [`Cita ${id} en la agenda del CRM: ${adminUrl("/admin/agenda")}`, phone ? `WhatsApp: ${phone}` : "", d.notes ?? ""]
        .filter(Boolean)
        .join("\n"),
    });
    if (r.ok) calendarEventId = r.eventId;
    else if (r.reason === "conflict") return { status: "conflict", message: r.message, conflicts: r.conflicts ?? [], values: raw, seq: Date.now() };
    else {
      aviso = ` No se pudo poner en Google Calendar (${r.message}).`;
      if (r.reason === "error") {
        await db.insert(integrationErrors).values({ source: "google_calendar", step: "agenda_upsert", message: r.message.slice(0, 1000), externalId: id });
      }
    }
  }

  await db.insert(appointments).values({
    id,
    title,
    contactName,
    phoneE164: phone,
    leadId: d.leadId,
    sessionDate: d.date,
    sessionTime: d.time,
    durationMinutes: d.duration,
    location: d.location,
    notes: d.notes,
    calendarEventId,
    colorId: d.color,
    createdBy: actor,
  });
  if (d.leadId) {
    await db.insert(leadEvents).values({
      leadId: d.leadId,
      type: "note",
      note: `Sesión agendada (${id}) para ${d.date}${d.time ? ` ${d.time}` : ""}`,
      actor,
    });
  }

  revalidatePath("/admin/agenda");
  revalidatePath("/admin");
  return { status: "ok", message: `Sesión agendada para el ${d.date}${d.time ? ` a las ${d.time}` : ""}.${calendarEventId ? " Ya está en Google Calendar." : ""}${aviso}` };
}

const statusSchema = z.object({ id: z.string().min(1), status: z.enum(APPOINTMENT_STATUSES) });

/** Marca una cita como realizada o cancelada. Cancelar la quita de Google Calendar. */
export async function setAppointmentStatus(formData: FormData) {
  const { email: actor } = await requireUser();
  const parsed = statusSchema.safeParse(fields(formData));
  if (!parsed.success) return;
  const { id, status } = parsed.data;
  const [cita] = await db.select().from(appointments).where(eq(appointments.id, id));
  if (!cita) return;

  let calendarEventId = cita.calendarEventId;
  if (status === "cancelada" && calendarEventId) {
    const r = await deleteCalendarEvent(calendarEventId);
    if (r.ok) calendarEventId = null;
    else await db.insert(integrationErrors).values({ source: "google_calendar", step: "agenda_delete", message: r.message.slice(0, 1000), externalId: id });
  }
  await db.update(appointments).set({ status, calendarEventId, updatedAt: new Date() }).where(eq(appointments.id, id));
  if (cita.leadId) {
    await db.insert(leadEvents).values({ leadId: cita.leadId, type: "note", note: `Cita ${id} marcada como ${status}`, actor });
  }
  revalidatePath("/admin/agenda");
  revalidatePath("/admin");
}

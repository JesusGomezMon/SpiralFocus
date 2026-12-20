import "server-only";
import { and, asc, desc, eq, gte, inArray, lte, sum } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { upsertSessionEvent, type CalendarResult } from "./calendar";
import { addDays, addMonths, todayCancun } from "./dates";
import { isMonthlyPackage, projectMargin } from "./finance";
import { nextSequentialId } from "./ids";
import { adminUrl } from "./notify";

const { projects, quotes, payments, leads, leadEvents, expenses, packages, integrationErrors } = schema;

/** Lo cobrado y verificado de una cotización. */
export async function verifiedPaidFor(quoteId: string): Promise<number> {
  const [row] = await db
    .select({ s: sum(payments.amountCents) })
    .from(payments)
    .where(and(eq(payments.quoteId, quoteId), eq(payments.verified, true)));
  return Number(row?.s ?? 0);
}

/**
 * Crea (una sola vez) el proyecto de la cotización con anticipo verificado más reciente del lead.
 * Devuelve el proyecto existente o nuevo, o null si no hay cotización con anticipo verificado.
 */
export async function ensureProjectForLead(leadId: string, actor: string) {
  const [paidQuote] = await db
    .select({ quoteId: payments.quoteId })
    .from(payments)
    .where(and(eq(payments.leadId, leadId), eq(payments.type, "anticipo"), eq(payments.verified, true)))
    .orderBy(desc(payments.verifiedAt))
    .limit(1);
  if (!paidQuote) return null;
  return ensureProjectForQuote(paidQuote.quoteId, actor);
}

export async function ensureProjectForQuote(quoteId: string, actor: string) {
  const [existing] = await db.select().from(projects).where(eq(projects.quoteId, quoteId));
  if (existing) return existing;

  const [q] = await db.select().from(quotes).where(eq(quotes.id, quoteId));
  if (!q) return null;
  const [lead] = await db.select().from(leads).where(eq(leads.id, q.leadId));
  const id = await nextSequentialId(projects, projects.id, "PR");
  const sessionDate = lead?.desiredDate ?? null;
  await db.insert(projects).values({
    id,
    leadId: q.leadId,
    quoteId,
    sessionDate,
    nextRenewal: isMonthlyPackage(q.packageId) ? addMonths(sessionDate ?? todayCancun(), 1) : null,
  });
  await db.insert(leadEvents).values({ leadId: q.leadId, type: "note", note: `Proyecto ${id} creado (cotización ${quoteId})`, actor });
  const [created] = await db.select().from(projects).where(eq(projects.id, id));
  return created;
}

/** Sincroniza el evento de calendario del proyecto y deja rastro en el historial o en errores de integración. */
export async function syncProjectCalendar(projectId: string, actor: string, force = false): Promise<CalendarResult> {
  const [p] = await db.select().from(projects).where(eq(projects.id, projectId));
  if (!p) return { ok: false, reason: "error", message: "Proyecto no encontrado" };
  const [lead] = await db.select().from(leads).where(eq(leads.id, p.leadId));
  const [q] = await db.select().from(quotes).where(eq(quotes.id, p.quoteId));
  const [pkg] = q ? await db.select().from(packages).where(eq(packages.id, q.packageId)) : [];

  const result = await upsertSessionEvent({
    projectId: p.id,
    leadId: p.leadId,
    title: `Sesión: ${lead?.businessName ?? lead?.contactName ?? p.leadId} · ${pkg?.name ?? q?.packageId ?? ""}`.trim(),
    location: p.location,
    adminLink: adminUrl(`/admin/proyectos/${p.id}`),
    slot: p.sessionDate ? { date: p.sessionDate, time: p.sessionTime, minutes: pkg?.productionMinutes ?? 60 } : null,
    force,
  });

  if (result.ok) {
    await db.update(projects).set({ calendarEventId: result.eventId, updatedAt: new Date() }).where(eq(projects.id, p.id));
    await db.insert(leadEvents).values({
      leadId: p.leadId,
      type: "note",
      note: `${result.created ? "Evento creado" : "Evento actualizado"} en Google Calendar (${p.sessionDate}${p.sessionTime ? ` ${p.sessionTime}` : ""})`,
      actor,
    });
  } else if (result.reason === "error") {
    await db.insert(integrationErrors).values({ source: "google_calendar", step: "upsert_event", message: result.message.slice(0, 1000), externalId: p.id });
  }
  return result;
}

/** Ingreso, gastos ligados y margen real de un proyecto. */
export async function projectFinancials(projectId: string) {
  const [p] = await db.select().from(projects).where(eq(projects.id, projectId));
  if (!p) return null;
  const [q] = await db.select().from(quotes).where(eq(quotes.id, p.quoteId));
  const [exp] = await db.select({ s: sum(expenses.amountCents) }).from(expenses).where(eq(expenses.projectId, projectId));
  const verifiedPaid = await verifiedPaidFor(p.quoteId);
  const revenue = p.revenueCents ?? q?.totalCents ?? 0;
  return { quoteTotal: q?.totalCents ?? 0, verifiedPaid, ...projectMargin(revenue, Number(exp?.s ?? 0), p.actualMinutes) };
}

/** W09: renovaciones de planes mensuales entre hoy y dentro de `days` días. */
export async function getUpcomingRenewals(days = 7) {
  const today = todayCancun();
  return db
    .select({
      projectId: projects.id,
      nextRenewal: projects.nextRenewal,
      leadId: leads.id,
      name: leads.businessName,
      contactName: leads.contactName,
      packageId: quotes.packageId,
    })
    .from(projects)
    .innerJoin(leads, eq(leads.id, projects.leadId))
    .innerJoin(quotes, eq(quotes.id, projects.quoteId))
    .where(and(gte(projects.nextRenewal, today), lte(projects.nextRenewal, addDays(today, days)), eq(leads.doNotContact, false)))
    .orderBy(asc(projects.nextRenewal));
}

/** Proyectos que no están entregados, para el panel y la lista. */
export async function getActiveProjects() {
  return db
    .select({ id: projects.id, status: projects.status, sessionDate: projects.sessionDate, leadId: leads.id, name: leads.businessName, contactName: leads.contactName })
    .from(projects)
    .innerJoin(leads, eq(leads.id, projects.leadId))
    .where(inArray(projects.status, ["programado", "en_produccion", "en_edicion", "en_revision"]))
    .orderBy(asc(projects.sessionDate));
}

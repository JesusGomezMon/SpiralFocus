"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { IDEA_KINDS, IDEA_STATUSES, PROJECT_STATUSES } from "@/lib/db/schema";
import { addMonths, todayCancun } from "./dates";
import { canMarkWon, isMonthlyPackage } from "./finance";
import { nextSequentialId } from "./ids";
import { quoteTotals } from "./money";
import { ensureProjectForQuote, syncProjectCalendar, verifiedPaidFor } from "./projects";
import { requireAdmin, requireUser } from "./session";

const { projects, quotes, leads, leadEvents, contentIdeas, packages, settings, payments } = schema;

const optionalText = z
  .string()
  .trim()
  .max(2000)
  .transform((v) => (v === "" ? null : v))
  .optional();
const optionalDate = z
  .string()
  .trim()
  .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Fecha inválida")
  .transform((v) => (v === "" ? null : v))
  .optional();

function fields(formData: FormData) {
  return Object.fromEntries(Array.from(formData.entries()).map(([k, v]) => [k, typeof v === "string" ? v : ""]));
}

function fail(path: string, message: string, campo?: string): never {
  const q = `error=${encodeURIComponent(message)}${campo ? `&campo=${encodeURIComponent(campo)}` : ""}`;
  redirect(`${path}${path.includes("?") ? "&" : "?"}${q}`);
}

function done(path: string, aviso?: string): never {
  revalidatePath(path);
  revalidatePath("/admin");
  revalidatePath("/admin/proyectos");
  redirect(aviso ? `${path}?aviso=${encodeURIComponent(aviso)}` : path);
}

async function getProject(id: string) {
  const [p] = await db.select().from(projects).where(eq(projects.id, id));
  if (!p) fail("/admin/proyectos", "Proyecto no encontrado");
  return p;
}

// ---------- alta ----------

/** Crea el proyecto de una cotización aceptada o con anticipo verificado (si ya existe, abre el existente). */
export async function createProjectFromQuote(formData: FormData) {
  const actor = await requireAdmin();
  const quoteId = String(formData.get("quoteId") ?? "");
  const [q] = await db.select().from(quotes).where(eq(quotes.id, quoteId));
  if (!q) fail("/admin/leads", "Cotización no encontrada");
  const [deposit] = await db
    .select({ id: payments.id })
    .from(payments)
    .where(and(eq(payments.quoteId, quoteId), eq(payments.type, "anticipo"), eq(payments.verified, true)));
  if (q.status !== "aceptada" && !deposit) fail(`/admin/leads/${q.leadId}`, "El proyecto se crea con la cotización aceptada o con anticipo verificado");
  const p = await ensureProjectForQuote(quoteId, actor);
  if (!p) fail(`/admin/leads/${q.leadId}`, "No se pudo crear el proyecto");
  redirect(`/admin/proyectos/${p.id}`);
}

// ---------- producción ----------

const projectSchema = z.object({
  projectId: z.string().min(1),
  sessionDate: optionalDate,
  sessionTime: z
    .string()
    .trim()
    .regex(/^(\d{2}:\d{2})?$/, "Hora inválida")
    .transform((v) => (v === "" ? null : v))
    .optional(),
  location: optionalText,
  status: z.enum(PROJECT_STATUSES),
  deliveryDue: optionalDate,
  deliveryUrl: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .pipe(z.url("Enlace de entrega inválido").nullable())
    .optional(),
  approvalStatus: z.enum(["pendiente", "aprobado", "con_cambios"]),
  publicationPermission: z.enum(["pendiente", "si", "no"]),
  feedback: optionalText,
  actualHours: z
    .string()
    .trim()
    .transform((v, ctx) => {
      if (v === "") return null;
      const n = Number(v.replace(",", "."));
      if (!Number.isFinite(n) || n < 0 || n > 200) {
        ctx.addIssue({ code: "custom", message: "Horas inválidas" });
        return z.NEVER;
      }
      return Math.round(n * 60);
    })
    .optional(),
  nextRenewal: optionalDate,
  notes: optionalText,
});

/** Guarda la ficha de producción. Si cambia fecha, hora o locación y ya hay evento, lo actualiza. */
export async function updateProject(formData: FormData) {
  const { email: actor } = await requireUser();
  const id = String(formData.get("projectId") ?? "");
  const back = `/admin/proyectos/${id}`;
  const parsed = projectSchema.safeParse(fields(formData));
  if (!parsed.success) fail(back, parsed.error.issues[0]?.message ?? "Datos inválidos", parsed.error.issues[0]?.path[0] !== undefined ? String(parsed.error.issues[0].path[0]) : undefined);
  const d = parsed.data;
  const p = await getProject(id);
  if (d.status === "entregado" && p.status !== "entregado") fail(back, "Usa el botón «Marcar entregado» para cerrar la entrega");
  // Un proyecto entregado no vuelve atrás desde este formulario: la entrega fija el ingreso.
  const status = p.status === "entregado" ? "entregado" : d.status;

  await db
    .update(projects)
    .set({
      sessionDate: d.sessionDate ?? null,
      sessionTime: d.sessionTime ?? null,
      location: d.location ?? null,
      status,
      deliveryDue: d.deliveryDue ?? null,
      deliveryUrl: d.deliveryUrl ?? null,
      approvalStatus: d.approvalStatus,
      publicationPermission: d.publicationPermission,
      feedback: d.feedback ?? null,
      actualMinutes: d.actualHours ?? null,
      nextRenewal: d.nextRenewal ?? null,
      notes: d.notes ?? null,
      updatedAt: new Date(),
    })
    .where(eq(projects.id, id));

  // El estado del lead acompaña la producción (sin retroceder un lead ya entregado o ganado).
  const leadStatusFor = { programado: null, en_produccion: "produccion", en_edicion: "edicion", en_revision: "edicion", entregado: null } as const;
  const target = leadStatusFor[status];
  if (target) {
    const [lead] = await db.select().from(leads).where(eq(leads.id, p.leadId));
    if (lead && ["reservado", "produccion", "edicion"].includes(lead.status) && lead.status !== target) {
      await db.update(leads).set({ status: target, updatedAt: new Date() }).where(eq(leads.id, lead.id));
      await db.insert(leadEvents).values({ leadId: lead.id, type: "status_change", fromStatus: lead.status, toStatus: target, note: `Proyecto ${id}`, actor });
    }
  }

  const slotChanged = p.sessionDate !== (d.sessionDate ?? null) || p.sessionTime !== (d.sessionTime ?? null) || p.location !== (d.location ?? null);
  if (slotChanged && p.calendarEventId && d.sessionDate) {
    const r = await syncProjectCalendar(id, actor, true);
    if (!r.ok) done(back, `Guardado. Calendario: ${r.message}`);
  }
  done(back, "Guardado");
}

/** Cierra la entrega: exige enlace, fija el ingreso entregado (total de la cotización) y mueve el lead a «entregado». */
export async function markProjectDelivered(formData: FormData) {
  const { email: actor } = await requireUser();
  const id = String(formData.get("projectId") ?? "");
  const back = `/admin/proyectos/${id}`;
  const p = await getProject(id);
  if (p.status === "entregado") fail(back, "Ya estaba entregado");
  if (!p.deliveryUrl) fail(back, "Guarda primero el enlace de entrega");
  const [q] = await db.select().from(quotes).where(eq(quotes.id, p.quoteId));
  const now = new Date();
  await db
    .update(projects)
    .set({
      status: "entregado",
      deliveredAt: now,
      revenueCents: p.revenueCents ?? q?.totalCents ?? 0,
      nextRenewal: p.nextRenewal ?? (isMonthlyPackage(q?.packageId) ? addMonths(p.sessionDate ?? todayCancun(), 1) : null),
      updatedAt: now,
    })
    .where(eq(projects.id, id));
  const [lead] = await db.select().from(leads).where(eq(leads.id, p.leadId));
  if (lead && !["entregado", "ganado"].includes(lead.status)) {
    await db.update(leads).set({ status: "entregado", updatedAt: now }).where(eq(leads.id, lead.id));
    await db.insert(leadEvents).values({ leadId: lead.id, type: "status_change", fromStatus: lead.status, toStatus: "entregado", note: `Proyecto ${id} entregado`, actor });
  }
  done(back, "Proyecto entregado");
}

/** Ganado: entregado y saldo completo verificado. */
export async function markLeadWon(formData: FormData) {
  const actor = await requireAdmin();
  const id = String(formData.get("projectId") ?? "");
  const back = `/admin/proyectos/${id}`;
  const p = await getProject(id);
  const [q] = await db.select().from(quotes).where(eq(quotes.id, p.quoteId));
  const blocker = canMarkWon({ delivered: p.status === "entregado", totalCents: q?.totalCents ?? 0, verifiedPaidCents: await verifiedPaidFor(p.quoteId) });
  if (blocker) fail(back, blocker);
  const [lead] = await db.select().from(leads).where(eq(leads.id, p.leadId));
  if (lead && lead.status !== "ganado") {
    await db.update(leads).set({ status: "ganado", updatedAt: new Date() }).where(eq(leads.id, lead.id));
    await db.insert(leadEvents).values({ leadId: lead.id, type: "status_change", fromStatus: lead.status, toStatus: "ganado", note: `Proyecto ${id} cobrado y entregado`, actor });
  }
  done(back, "Trabajo marcado como ganado");
}

// ---------- calendario (W06) ----------

export async function syncCalendarAction(formData: FormData) {
  const { email: actor } = await requireUser();
  const id = String(formData.get("projectId") ?? "");
  const force = formData.get("force") === "1";
  const back = `/admin/proyectos/${id}`;
  await getProject(id);
  const r = await syncProjectCalendar(id, actor, force);
  if (r.ok) done(back, r.created ? "Evento creado en Google Calendar" : "Evento actualizado en Google Calendar");
  if (r.reason === "conflict") {
    redirect(`${back}?conflicto=${encodeURIComponent((r.conflicts ?? []).join(" | ").slice(0, 600))}`);
  }
  fail(back, `Calendario: ${r.message}`);
}

// ---------- ideas y guiones (W08) ----------

const ideaSchema = z.object({
  leadId: z.string().min(1),
  projectId: optionalText,
  kind: z.enum(IDEA_KINDS),
  title: z.string().trim().min(1, "Escribe un título").max(200),
  body: optionalText,
  back: z.string().regex(/^\/admin\/(leads|proyectos)\/[\w-]+$/),
});

export async function addIdea(formData: FormData) {
  const { email: actor } = await requireUser();
  const parsed = ideaSchema.safeParse(fields(formData));
  if (!parsed.success) fail(String(formData.get("back") ?? "/admin/leads").replace(/[^\w/-]/g, ""), parsed.error.issues[0]?.message ?? "Datos inválidos");
  const d = parsed.data;
  await db.insert(contentIdeas).values({ leadId: d.leadId, projectId: d.projectId ?? null, kind: d.kind, title: d.title, body: d.body ?? null, actor });
  revalidatePath(d.back);
  redirect(`${d.back}#ideas`);
}

export async function setIdeaStatus(formData: FormData) {
  await requireUser();
  const id = Number(formData.get("id"));
  const status = z.enum(IDEA_STATUSES).safeParse(formData.get("status"));
  const back = z.string().regex(/^\/admin\/(leads|proyectos)\/[\w-]+$/).safeParse(formData.get("back"));
  if (!Number.isInteger(id) || !status.success || !back.success) fail("/admin/leads", "Datos inválidos");
  await db.update(contentIdeas).set({ status: status.data, updatedAt: new Date() }).where(eq(contentIdeas.id, id));
  revalidatePath(back.data);
  redirect(`${back.data}#ideas`);
}

// ---------- renovaciones (W09) ----------

/** Crea el borrador de cotización del siguiente ciclo y mueve la renovación un mes. No cobra ni escribe al cliente. */
export async function createRenewalQuote(formData: FormData) {
  const actor = await requireAdmin();
  const id = String(formData.get("projectId") ?? "");
  const back = `/admin/proyectos/${id}`;
  const p = await getProject(id);
  if (!p.nextRenewal) fail(back, "El proyecto no tiene fecha de renovación");
  const [q] = await db.select().from(quotes).where(eq(quotes.id, p.quoteId));
  const [pkg] = q ? await db.select().from(packages).where(eq(packages.id, q.packageId)) : [];
  if (!pkg) fail(back, "Paquete no encontrado");
  const [pct] = await db.select().from(settings).where(eq(settings.key, "deposit_pct"));
  const t = quoteTotals(pkg.priceCents, 0, Number(pct?.value ?? 50));
  const quoteId = await nextSequentialId(quotes, quotes.id, "Q");
  await db.insert(quotes).values({
    id: quoteId,
    leadId: p.leadId,
    packageId: pkg.id,
    description: `Renovación del ciclo que inicia ${p.nextRenewal}`,
    subtotalCents: t.subtotalCents,
    extrasCents: 0,
    totalCents: t.totalCents,
    depositCents: t.depositCents,
    validUntil: p.nextRenewal,
  });
  await db.update(projects).set({ nextRenewal: addMonths(p.nextRenewal, 1), updatedAt: new Date() }).where(eq(projects.id, id));
  await db.insert(leadEvents).values({ leadId: p.leadId, type: "note", note: `Borrador de renovación ${quoteId} (proyecto ${id})`, actor });
  revalidatePath(`/admin/leads/${p.leadId}`);
  done(back, `Borrador ${quoteId} creado; revísalo y envíalo a mano`);
}

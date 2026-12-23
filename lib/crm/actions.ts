"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { db, schema } from "@/lib/db";
import {
  CONSENT_STATUSES,
  EXPENSE_CATEGORIES,
  LEAD_PRIORITIES,
  LEAD_SOURCES,
  LEAD_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_TYPES,
  QUOTE_STATUSES,
  SECTORS,
} from "@/lib/db/schema";
import { addDays, todayCancun } from "./dates";
import { newLeadId, nextSequentialId } from "./ids";
import { phoneProblem, quoteTotals, toE164MX } from "./money";
import { calendarConfigured } from "./calendar";
import { canMarkWon } from "./finance";
import { ensureProjectForLead, syncProjectCalendar, verifiedPaidFor } from "./projects";
import { requireAdmin, requireUser } from "./session";

const { leads, leadEvents, quotes, payments, packages, expenses, dailyActivity, settings, integrationErrors, projects } = schema;

// ---------- utilidades ----------

const optionalText = z
  .string()
  .trim()
  .max(2000)
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();
const optionalDate = z
  .string()
  .trim()
  .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Fecha inválida")
  .transform((v) => (v === "" ? null : v))
  .optional();
/** Pesos escritos por la persona → centavos enteros. */
const pesosToCents = z
  .string()
  .trim()
  .transform((v, ctx) => {
    if (v === "") return null;
    const n = Number(v.replace(/[$,\s]/g, ""));
    if (!Number.isFinite(n) || n < 0) {
      ctx.addIssue({ code: "custom", message: "Monto inválido" });
      return z.NEVER;
    }
    return Math.round(n * 100);
  });

function fields(formData: FormData) {
  return Object.fromEntries(Array.from(formData.entries()).map(([k, v]) => [k, typeof v === "string" ? v : ""]));
}

/** Regresa al formulario con el error; `campo` marca la casilla que hay que corregir (FormMemory conserva lo demás). */
function fail(path: string, message: string, campo?: string): never {
  const q = `error=${encodeURIComponent(message)}${campo ? `&campo=${encodeURIComponent(campo)}` : ""}`;
  redirect(`${path}${path.includes("?") ? "&" : "?"}${q}`);
}

function firstIssue(err: z.ZodError) {
  const i = err.issues[0];
  return i ? `${i.path.join(".") || "dato"}: ${i.message}` : "Datos inválidos";
}

const issueField = (err: z.ZodError) => (err.issues[0]?.path[0] !== undefined ? String(err.issues[0].path[0]) : undefined);

async function depositPct(): Promise<number> {
  const [row] = await db.select().from(settings).where(eq(settings.key, "deposit_pct"));
  const n = Number(row?.value ?? 50);
  return Number.isFinite(n) ? n : 50;
}

// ---------- sesión ----------

export async function signInWithGoogle() {
  await signIn("google", { redirectTo: "/admin" });
}

export async function signInDev() {
  await signIn("dev", { as: "admin", redirectTo: "/admin" });
}

export async function signInDevStaff() {
  await signIn("dev", { as: "staff", redirectTo: "/admin" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/admin/login" });
}

// ---------- leads ----------

const leadSchema = z.object({
  contactName: z.string().trim().min(1, "El nombre es obligatorio").max(120),
  businessName: optionalText,
  phone: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v.toLowerCase()))
    .pipe(z.email("Correo inválido").nullable()),
  instagram: optionalText,
  source: z.enum(LEAD_SOURCES),
  campaign: optionalText,
  serviceInterest: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v)),
  sector: z.union([z.enum(SECTORS), z.literal("").transform(() => null)]),
  city: optionalText,
  desiredDate: optionalDate,
  estimatedBudget: pesosToCents.optional(),
  priority: z.enum(LEAD_PRIORITIES),
  consentStatus: z.enum(CONSENT_STATUSES),
  nextFollowupAt: optionalDate,
  notes: optionalText,
});

export async function createLead(formData: FormData) {
  const { email: actor } = await requireUser();
  const parsed = leadSchema.safeParse(fields(formData));
  if (!parsed.success) fail("/admin/leads/nuevo", firstIssue(parsed.error), issueField(parsed.error));
  const d = parsed.data;

  const phoneE164 = d.phone ? toE164MX(d.phone) : null;
  if (d.phone && !phoneE164) fail("/admin/leads/nuevo", phoneProblem(d.phone) ?? "Teléfono inválido", "phone");
  if (!phoneE164 && !d.email && !d.instagram) fail("/admin/leads/nuevo", "Agrega al menos teléfono, correo o Instagram", "phone");

  if (phoneE164) {
    const [existing] = await db.select({ id: leads.id }).from(leads).where(eq(leads.phoneE164, phoneE164));
    if (existing) redirect(`/admin/leads/${existing.id}?aviso=duplicado`);
  }

  const id = newLeadId();
  const now = new Date();
  await db.insert(leads).values({
    id,
    contactName: d.contactName,
    businessName: d.businessName ?? null,
    phoneE164,
    email: d.email,
    instagram: d.instagram ?? null,
    source: d.source,
    campaign: d.campaign ?? null,
    serviceInterest: d.serviceInterest,
    sector: d.sector,
    city: d.city ?? null,
    desiredDate: d.desiredDate ?? null,
    estimatedBudgetCents: d.estimatedBudget ?? null,
    priority: d.priority,
    consentStatus: d.consentStatus,
    consentAt: d.consentStatus === "otorgado" ? now : null,
    doNotContact: d.consentStatus === "revocado",
    nextFollowupAt: d.nextFollowupAt ?? todayCancun(),
    notes: d.notes ?? null,
    owner: actor,
  });
  await db.insert(leadEvents).values({ leadId: id, type: "created", toStatus: "nuevo", actor });
  revalidatePath("/admin");
  redirect(`/admin/leads/${id}`);
}

const LEAD_FIELD_LABEL: Record<string, string> = {
  contactName: "nombre",
  businessName: "negocio",
  phoneE164: "teléfono",
  email: "correo",
  instagram: "Instagram",
  source: "origen",
  campaign: "campaña",
  serviceInterest: "servicio",
  sector: "sector",
  city: "ciudad",
  desiredDate: "fecha deseada",
  estimatedBudgetCents: "presupuesto",
  priority: "prioridad",
  consentStatus: "consentimiento",
  nextFollowupAt: "seguimiento",
  notes: "notas",
};

/** Edita los datos de un lead. Deja en el historial qué campos cambiaron (sin copiar los valores). */
export async function updateLead(formData: FormData) {
  const { email: actor } = await requireUser();
  const leadId = String(formData.get("leadId") ?? "");
  const back = `/admin/leads/${leadId}/editar`;
  const parsed = leadSchema.safeParse(fields(formData));
  if (!parsed.success) fail(back, firstIssue(parsed.error), issueField(parsed.error));
  const d = parsed.data;

  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId));
  if (!lead) fail("/admin/leads", "Lead no encontrado");

  const phoneE164 = d.phone ? toE164MX(d.phone) : null;
  if (d.phone && !phoneE164) fail(back, phoneProblem(d.phone) ?? "Teléfono inválido", "phone");
  if (!phoneE164 && !d.email && !d.instagram) fail(back, "Agrega al menos teléfono, correo o Instagram", "phone");
  if (phoneE164) {
    const [dup] = await db.select({ id: leads.id }).from(leads).where(and(eq(leads.phoneE164, phoneE164), ne(leads.id, leadId)));
    if (dup) fail(back, `Ese teléfono ya pertenece al lead ${dup.id}`, "phone");
  }

  const next = {
    contactName: d.contactName,
    businessName: d.businessName ?? null,
    phoneE164,
    email: d.email,
    instagram: d.instagram ?? null,
    source: d.source,
    campaign: d.campaign ?? null,
    serviceInterest: d.serviceInterest,
    sector: d.sector,
    city: d.city ?? null,
    desiredDate: d.desiredDate ?? null,
    estimatedBudgetCents: d.estimatedBudget === undefined ? lead.estimatedBudgetCents : d.estimatedBudget,
    priority: d.priority,
    consentStatus: d.consentStatus,
    nextFollowupAt: d.nextFollowupAt ?? null,
    notes: d.notes ?? null,
  };
  const changed = (Object.keys(next) as (keyof typeof next)[]).filter((k) => (lead[k] ?? null) !== (next[k] ?? null));
  if (changed.length === 0) redirect(`/admin/leads/${leadId}`);

  const now = new Date();
  await db
    .update(leads)
    .set({
      ...next,
      consentAt: next.consentStatus === "otorgado" && lead.consentStatus !== "otorgado" ? now : lead.consentAt,
      doNotContact: next.consentStatus === "revocado" ? true : lead.doNotContact,
      updatedAt: now,
    })
    .where(eq(leads.id, leadId));
  await db.insert(leadEvents).values({
    leadId,
    type: "note",
    note: `Datos editados: ${changed.map((k) => LEAD_FIELD_LABEL[k] ?? k).join(", ")}`,
    actor,
  });
  revalidatePath(`/admin/leads/${leadId}`);
  revalidatePath("/admin");
  redirect(`/admin/leads/${leadId}`);
}

const statusSchema = z.object({
  leadId: z.string().min(1),
  status: z.enum(LEAD_STATUSES),
  lostReason: optionalText,
  note: optionalText,
});

export async function changeLeadStatus(formData: FormData) {
  const { email: actor, role } = await requireUser();
  const parsed = statusSchema.safeParse(fields(formData));
  if (!parsed.success) fail("/admin/leads", firstIssue(parsed.error));
  const { leadId, status, lostReason, note } = parsed.data;
  const back = `/admin/leads/${leadId}`;

  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId));
  if (!lead) fail("/admin/leads", "Lead no encontrado");
  if (lead.status === status) fail(back, "El lead ya está en ese estado");
  if (role !== "admin" && (status === "reservado" || status === "ganado")) fail(back, "Reservar o marcar ganado lo hace un administrador");

  // Regla del plan: no se reserva sin anticipo verificado.
  if (status === "reservado") {
    const [paid] = await db
      .select({ id: payments.id })
      .from(payments)
      .where(and(eq(payments.leadId, leadId), eq(payments.type, "anticipo"), eq(payments.verified, true)));
    if (!paid) fail(back, "Para reservar se necesita un anticipo verificado");
  }
  if (status === "perdido" && !lostReason) fail(back, "Indica el motivo de pérdida", "lostReason");
  // Ganado = entregado y saldo completo verificado en al menos un proyecto del lead.
  if (status === "ganado") {
    const leadProjects = await db.select().from(projects).where(eq(projects.leadId, leadId));
    let blocker: string | null = leadProjects.length ? null : "Para marcar ganado se necesita un proyecto entregado";
    for (const p of leadProjects) {
      const [q] = await db.select().from(quotes).where(eq(quotes.id, p.quoteId));
      blocker = canMarkWon({ delivered: p.status === "entregado", totalCents: q?.totalCents ?? 0, verifiedPaidCents: await verifiedPaidFor(p.quoteId) });
      if (!blocker) break;
    }
    if (blocker) fail(back, blocker);
  }

  await db
    .update(leads)
    .set({
      status,
      lostReason: status === "perdido" ? lostReason : lead.lostReason,
      doNotContact: status === "no_contactar" ? true : lead.doNotContact,
      updatedAt: new Date(),
    })
    .where(eq(leads.id, leadId));
  await db.insert(leadEvents).values({ leadId, type: "status_change", fromStatus: lead.status, toStatus: status, note, actor });

  // Al reservar: proyecto automático y, si está configurado, evento en Google Calendar (W06).
  let aviso: string | null = null;
  if (status === "reservado") {
    const project = await ensureProjectForLead(leadId, actor);
    if (project && calendarConfigured()) {
      const r = await syncProjectCalendar(project.id, actor);
      if (!r.ok) aviso = r.reason === "conflict" ? `Calendario: ${r.message}. Revísalo en el proyecto ${project.id}.` : `Calendario: ${r.message}`;
    }
  }
  revalidatePath(back);
  revalidatePath("/admin");
  redirect(aviso ? `${back}?aviso=${encodeURIComponent(aviso)}` : back);
}

const contactSchema = z.object({
  leadId: z.string().min(1),
  kind: z.enum(["contact", "note"]),
  note: z.string().trim().min(1, "Escribe la nota").max(2000),
  nextFollowupAt: optionalDate,
});

export async function logLeadActivity(formData: FormData) {
  const { email: actor } = await requireUser();
  const parsed = contactSchema.safeParse(fields(formData));
  if (!parsed.success) fail("/admin/leads", firstIssue(parsed.error));
  const { leadId, kind, note, nextFollowupAt } = parsed.data;
  const back = `/admin/leads/${leadId}`;
  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId));
  if (!lead) fail("/admin/leads", "Lead no encontrado");

  const now = new Date();
  await db
    .update(leads)
    .set({
      lastContactAt: kind === "contact" ? now : lead.lastContactAt,
      nextFollowupAt: nextFollowupAt ?? lead.nextFollowupAt,
      status: kind === "contact" && lead.status === "nuevo" ? "contactado" : lead.status,
      updatedAt: now,
    })
    .where(eq(leads.id, leadId));
  await db.insert(leadEvents).values({ leadId, type: kind, note, actor });
  if (kind === "contact" && lead.status === "nuevo") {
    await db.insert(leadEvents).values({ leadId, type: "status_change", fromStatus: "nuevo", toStatus: "contactado", actor });
  }
  revalidatePath(back);
  revalidatePath("/admin");
  redirect(back);
}

// ---------- cotizaciones ----------

const quoteSchema = z.object({
  leadId: z.string().min(1),
  packageId: z.string().min(1, "Elige un paquete"),
  extras: pesosToCents,
  description: optionalText,
  validUntil: optionalDate,
});

export async function createQuote(formData: FormData) {
  await requireAdmin();
  const parsed = quoteSchema.safeParse(fields(formData));
  if (!parsed.success) fail("/admin/leads", firstIssue(parsed.error));
  const d = parsed.data;
  const back = `/admin/leads/${d.leadId}`;

  const [pkg] = await db.select().from(packages).where(eq(packages.id, d.packageId));
  if (!pkg) fail(back, "Paquete no encontrado");
  const t = quoteTotals(pkg.priceCents, d.extras ?? 0, await depositPct());
  const id = await nextSequentialId(quotes, quotes.id, "Q");

  await db.insert(quotes).values({
    id,
    leadId: d.leadId,
    packageId: pkg.id,
    description: d.description ?? null,
    subtotalCents: t.subtotalCents,
    extrasCents: t.extrasCents,
    totalCents: t.totalCents,
    depositCents: t.depositCents,
    validUntil: d.validUntil ?? addDays(todayCancun(), 7),
  });
  revalidatePath(back);
  redirect(`${back}#cotizaciones`);
}

const quoteStatusSchema = z.object({ quoteId: z.string().min(1), status: z.enum(QUOTE_STATUSES) });

export async function setQuoteStatus(formData: FormData) {
  const actor = await requireAdmin();
  const parsed = quoteStatusSchema.safeParse(fields(formData));
  if (!parsed.success) fail("/admin/leads", firstIssue(parsed.error));
  const { quoteId, status } = parsed.data;
  const [q] = await db.select().from(quotes).where(eq(quotes.id, quoteId));
  if (!q) fail("/admin/leads", "Cotización no encontrada");
  const back = `/admin/leads/${q.leadId}`;

  await db
    .update(quotes)
    .set({
      status,
      approvedBy: status === "aprobada" ? actor : q.approvedBy,
      approvedAt: status === "aprobada" ? new Date() : q.approvedAt,
      updatedAt: new Date(),
    })
    .where(eq(quotes.id, quoteId));

  // Enviar la cotización mueve un lead temprano a "cotización enviada".
  if (status === "enviada") {
    const [lead] = await db.select().from(leads).where(eq(leads.id, q.leadId));
    if (lead && ["nuevo", "contactado", "calificado"].includes(lead.status)) {
      await db.update(leads).set({ status: "cotizacion_enviada", updatedAt: new Date() }).where(eq(leads.id, lead.id));
      await db
        .insert(leadEvents)
        .values({ leadId: lead.id, type: "status_change", fromStatus: lead.status, toStatus: "cotizacion_enviada", note: `Cotización ${q.id}`, actor });
    }
  }
  revalidatePath(back);
  redirect(`${back}#cotizaciones`);
}

// ---------- pagos ----------

const paymentSchema = z.object({
  quoteId: z.string().min(1),
  type: z.enum(PAYMENT_TYPES),
  method: z.enum(PAYMENT_METHODS),
  amount: pesosToCents,
  date: optionalDate,
  reference: optionalText,
});

export async function addPayment(formData: FormData) {
  await requireAdmin();
  const parsed = paymentSchema.safeParse(fields(formData));
  if (!parsed.success) fail("/admin/leads", firstIssue(parsed.error));
  const d = parsed.data;
  const [q] = await db.select().from(quotes).where(eq(quotes.id, d.quoteId));
  if (!q) fail("/admin/leads", "Cotización no encontrada");
  const back = `/admin/leads/${q.leadId}`;
  if (!d.amount) fail(back, "Indica el monto", "amount");
  if (d.reference && /\d{12,}/.test(d.reference.replace(/\s/g, ""))) {
    fail(back, "No guardes números completos de tarjeta o cuenta; usa los últimos 4 dígitos", "reference");
  }

  const id = await nextSequentialId(payments, payments.id, "P");
  await db.insert(payments).values({
    id,
    quoteId: q.id,
    leadId: q.leadId,
    type: d.type,
    method: d.method,
    amountCents: d.amount,
    date: d.date ?? todayCancun(),
    reference: d.reference ?? null,
  });
  revalidatePath(back);
  redirect(`${back}#cotizaciones`);
}

export async function verifyPayment(formData: FormData) {
  await requireAdmin();
  const paymentId = String(formData.get("paymentId") ?? "");
  const [p] = await db.select().from(payments).where(eq(payments.id, paymentId));
  if (!p) fail("/admin/leads", "Pago no encontrado");
  await db.update(payments).set({ verified: true, verifiedAt: new Date() }).where(eq(payments.id, paymentId));
  revalidatePath(`/admin/leads/${p.leadId}`);
  revalidatePath("/admin");
  redirect(`/admin/leads/${p.leadId}#cotizaciones`);
}

// ---------- gastos y actividad diaria ----------

const expenseSchema = z.object({
  date: optionalDate,
  projectId: optionalText,
  back: z.enum(["/admin/gastos", "proyecto"]).optional(),
  category: z.enum(EXPENSE_CATEGORIES),
  amount: pesosToCents,
  campaign: optionalText,
  receiptReference: optionalText,
  notes: optionalText,
});

export async function addExpense(formData: FormData) {
  await requireAdmin();
  const parsed = expenseSchema.safeParse(fields(formData));
  if (!parsed.success) fail("/admin/gastos", firstIssue(parsed.error));
  const d = parsed.data;
  const back = d.back === "proyecto" && d.projectId ? `/admin/proyectos/${d.projectId}` : "/admin/gastos";
  if (!d.amount) fail(back, "Indica el monto", "amount");
  if (d.projectId) {
    const [p] = await db.select({ id: projects.id }).from(projects).where(eq(projects.id, d.projectId));
    if (!p) fail(back, "Proyecto no encontrado");
  }
  const id = await nextSequentialId(expenses, expenses.id, "G");
  await db.insert(expenses).values({
    id,
    date: d.date ?? todayCancun(),
    category: d.category,
    amountCents: d.amount,
    projectId: d.projectId ?? null,
    campaign: d.campaign ?? null,
    receiptReference: d.receiptReference ?? null,
    notes: d.notes ?? null,
  });
  revalidatePath("/admin/gastos");
  revalidatePath("/admin");
  if (d.projectId) revalidatePath(`/admin/proyectos/${d.projectId}`);
  redirect(back);
}

export async function setDailyProspects(formData: FormData) {
  await requireUser();
  const n = Number(formData.get("prospectsContacted"));
  if (!Number.isInteger(n) || n < 0 || n > 500) fail("/admin", "Número de contactos inválido");
  const date = todayCancun();
  await db
    .insert(dailyActivity)
    .values({ date, prospectsContacted: n })
    .onConflictDoUpdate({ target: dailyActivity.date, set: { prospectsContacted: n } });
  revalidatePath("/admin");
  redirect("/admin");
}

export async function resolveIntegrationError(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) fail("/admin/integraciones", "Registro inválido");
  await db.update(integrationErrors).set({ resolved: true }).where(eq(integrationErrors.id, id));
  revalidatePath("/admin/integraciones");
  redirect("/admin/integraciones");
}

import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/**
 * CRM de Spiral Focus.
 * - Dinero en centavos MXN (enteros) para evitar errores de redondeo.
 * - Momentos en milisegundos UTC; fechas de calendario como texto YYYY-MM-DD (zona America/Cancun).
 */

export const LEAD_STATUSES = [
  "nuevo",
  "contactado",
  "calificado",
  "cotizacion_enviada",
  "negociando",
  "reservado",
  "produccion",
  "edicion",
  "entregado",
  "ganado",
  "perdido",
  "no_contactar",
] as const;
export const LEAD_PRIORITIES = ["alta", "media", "baja"] as const;
export const LEAD_SOURCES = ["whatsapp_ads", "meta_lead_ads", "web_form", "prospeccion", "organico", "referido"] as const;
export const SECTORS = [
  "restaurante",
  "barberia_estetica",
  "gimnasio",
  "inmobiliaria",
  "tours",
  "hotel_boutique",
  "profesional",
  "personal",
] as const;
export const CONSENT_STATUSES = ["otorgado", "pendiente", "no_aplica", "revocado"] as const;
export const QUOTE_STATUSES = ["borrador", "aprobada", "enviada", "aceptada", "rechazada", "vencida"] as const;
export const PAYMENT_TYPES = ["anticipo", "saldo", "otro"] as const;
export const PAYMENT_METHODS = ["transferencia", "efectivo", "terminal", "otro"] as const;
export const PROJECT_STATUSES = ["programado", "en_produccion", "en_edicion", "en_revision", "entregado"] as const;
export const EXPENSE_CATEGORIES = ["equipo", "publicidad", "transporte", "software", "locaciones", "otros"] as const;

const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`);
const updatedAt = () =>
  integer("updated_at", { mode: "timestamp_ms" }).notNull().default(sql`(unixepoch() * 1000)`);

export const packages = sqliteTable("packages", {
  id: text("id").primaryKey(), // p. ej. BUSINESS_EXPRESS
  name: text("name").notNull(),
  line: text("line", { enum: ["personal", "business"] }).notNull(),
  priceCents: integer("price_cents").notNull(),
  deliverables: text("deliverables").notNull(),
  productionMinutes: integer("production_minutes"),
  revisionLimit: integer("revision_limit"),
  estimatedCostCents: integer("estimated_cost_cents"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  notes: text("notes"),
});

export const leads = sqliteTable(
  "leads",
  {
    id: text("id").primaryKey(), // SF-AAAAMMDD-XXXX
    businessName: text("business_name"),
    contactName: text("contact_name").notNull(),
    status: text("status", { enum: LEAD_STATUSES }).notNull().default("nuevo"),
    priority: text("priority", { enum: LEAD_PRIORITIES }).notNull().default("media"),
    serviceInterest: text("service_interest").references(() => packages.id),
    nextFollowupAt: text("next_followup_at"),
    phoneE164: text("phone_e164"),
    source: text("source", { enum: LEAD_SOURCES }).notNull(),
    campaign: text("campaign"), // nombre de la campaña
    adset: text("adset"), // ID del conjunto de anuncios
    adId: text("ad_id"),
    // De qué anuncio llegó un lead de Meta (nombres tal como están en el Administrador de anuncios).
    adName: text("ad_name"),
    adsetName: text("adset_name"),
    formId: text("form_id"),
    formName: text("form_name"),
    platform: text("platform"), // fb, ig, msg…
    externalId: text("external_id"), // meta_lead_id u otro ID de origen
    desiredDate: text("desired_date"),
    estimatedBudgetCents: integer("estimated_budget_cents"),
    sector: text("sector", { enum: SECTORS }),
    city: text("city"),
    instagram: text("instagram"),
    email: text("email"),
    owner: text("owner"),
    lastContactAt: integer("last_contact_at", { mode: "timestamp_ms" }),
    notes: text("notes"),
    consentStatus: text("consent_status", { enum: CONSENT_STATUSES }).notNull().default("pendiente"),
    consentAt: integer("consent_at", { mode: "timestamp_ms" }),
    doNotContact: integer("do_not_contact", { mode: "boolean" }).notNull().default(false),
    lostReason: text("lost_reason"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("leads_source_external_uq").on(t.source, t.externalId).where(sql`${t.externalId} is not null`),
    uniqueIndex("leads_phone_uq").on(t.phoneE164).where(sql`${t.phoneE164} is not null`),
    index("leads_status_idx").on(t.status),
    index("leads_followup_idx").on(t.nextFollowupAt),
  ],
);

/** Historial: cada alta, cambio de estado, contacto o nota con su marca temporal. */
export const leadEvents = sqliteTable(
  "lead_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    leadId: text("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    type: text("type", { enum: ["created", "status_change", "contact", "note"] }).notNull(),
    fromStatus: text("from_status", { enum: LEAD_STATUSES }),
    toStatus: text("to_status", { enum: LEAD_STATUSES }),
    note: text("note"),
    actor: text("actor"),
    createdAt: createdAt(),
  },
  (t) => [index("lead_events_lead_idx").on(t.leadId)],
);

export const quotes = sqliteTable(
  "quotes",
  {
    id: text("id").primaryKey(), // Q-0001
    leadId: text("lead_id")
      .notNull()
      .references(() => leads.id),
    packageId: text("package_id")
      .notNull()
      .references(() => packages.id),
    description: text("description"),
    subtotalCents: integer("subtotal_cents").notNull(),
    extrasCents: integer("extras_cents").notNull().default(0),
    totalCents: integer("total_cents").notNull(),
    depositCents: integer("deposit_cents").notNull(),
    validUntil: text("valid_until").notNull(),
    status: text("status", { enum: QUOTE_STATUSES }).notNull().default("borrador"),
    approvedBy: text("approved_by"),
    approvedAt: integer("approved_at", { mode: "timestamp_ms" }),
    documentUrl: text("document_url"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("quotes_lead_idx").on(t.leadId)],
);

export const payments = sqliteTable(
  "payments",
  {
    id: text("id").primaryKey(), // P-0001
    quoteId: text("quote_id")
      .notNull()
      .references(() => quotes.id),
    leadId: text("lead_id")
      .notNull()
      .references(() => leads.id),
    date: text("date").notNull(),
    type: text("type", { enum: PAYMENT_TYPES }).notNull(),
    amountCents: integer("amount_cents").notNull(),
    method: text("method", { enum: PAYMENT_METHODS }).notNull(),
    verified: integer("verified", { mode: "boolean" }).notNull().default(false),
    verifiedAt: integer("verified_at", { mode: "timestamp_ms" }),
    reference: text("reference"), // nunca números completos de tarjeta o cuenta
    notes: text("notes"),
    createdAt: createdAt(),
  },
  (t) => [index("payments_quote_idx").on(t.quoteId)],
);

export const projects = sqliteTable(
  "projects",
  {
    id: text("id").primaryKey(), // PR-0001
    leadId: text("lead_id")
      .notNull()
      .references(() => leads.id),
    quoteId: text("quote_id")
      .notNull()
      .references(() => quotes.id),
    sessionDate: text("session_date"),
    sessionTime: text("session_time"), // HH:MM en Cancún; sin hora = evento de día completo
    location: text("location"),
    status: text("status", { enum: PROJECT_STATUSES }).notNull().default("programado"),
    deliveryDue: text("delivery_due"),
    deliveryUrl: text("delivery_url"),
    approvalStatus: text("approval_status", { enum: ["pendiente", "aprobado", "con_cambios"] })
      .notNull()
      .default("pendiente"),
    publicationPermission: text("publication_permission", { enum: ["pendiente", "si", "no"] })
      .notNull()
      .default("pendiente"),
    feedback: text("feedback"),
    nextRenewal: text("next_renewal"),
    actualMinutes: integer("actual_minutes"), // horas reales para medir margen
    revenueCents: integer("revenue_cents"), // ingreso entregado: se fija al marcar entregado
    deliveredAt: integer("delivered_at", { mode: "timestamp_ms" }),
    calendarEventId: text("calendar_event_id"),
    notes: text("notes"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("projects_quote_uq").on(t.quoteId), index("projects_renewal_idx").on(t.nextRenewal)],
);

/** Agenda: sesiones agendadas directo, sin cotización (las de proyectos siguen viviendo en `projects`). */
export const APPOINTMENT_STATUSES = ["agendada", "realizada", "cancelada"] as const;
export const appointments = sqliteTable(
  "appointments",
  {
    id: text("id").primaryKey(), // AG-0001
    title: text("title").notNull(),
    contactName: text("contact_name"),
    phoneE164: text("phone_e164"),
    leadId: text("lead_id").references(() => leads.id, { onDelete: "set null" }),
    sessionDate: text("session_date").notNull(),
    sessionTime: text("session_time"), // HH:MM en Cancún; sin hora = día completo
    durationMinutes: integer("duration_minutes").notNull().default(60),
    location: text("location"),
    notes: text("notes"),
    status: text("status", { enum: APPOINTMENT_STATUSES }).notNull().default("agendada"),
    calendarEventId: text("calendar_event_id"),
    colorId: text("color_id"), // color de Google Calendar (1–11)
    createdBy: text("created_by"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("appointments_date_idx").on(t.sessionDate)],
);

/** W08: ideas de reels, listas de tomas y textos por cliente (se escriben a mano, nada se publica solo). */
export const IDEA_KINDS = ["reel", "tomas", "texto"] as const;
export const IDEA_STATUSES = ["idea", "aprobada", "usada", "descartada"] as const;
export const contentIdeas = sqliteTable(
  "content_ideas",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    leadId: text("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    projectId: text("project_id").references(() => projects.id),
    kind: text("kind", { enum: IDEA_KINDS }).notNull(),
    title: text("title").notNull(),
    body: text("body"),
    status: text("status", { enum: IDEA_STATUSES }).notNull().default("idea"),
    actor: text("actor"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("content_ideas_lead_idx").on(t.leadId)],
);

/** Límite de envíos de formularios públicos. La llave es un hash, nunca la IP en claro. */
export const rateLimits = sqliteTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: integer("window_start").notNull(),
  count: integer("count").notNull().default(0),
});

export const expenses = sqliteTable("expenses", {
  id: text("id").primaryKey(), // G-0001
  date: text("date").notNull(),
  category: text("category", { enum: EXPENSE_CATEGORIES }).notNull(),
  amountCents: integer("amount_cents").notNull(),
  projectId: text("project_id").references(() => projects.id),
  campaign: text("campaign"),
  receiptReference: text("receipt_reference"),
  notes: text("notes"),
  createdAt: createdAt(),
});

/** Captura manual diaria (lo demás se calcula a partir de las otras tablas). */
export const dailyActivity = sqliteTable("daily_activity", {
  date: text("date").primaryKey(),
  prospectsContacted: integer("prospects_contacted").notNull().default(0),
  revenueDeliveredCents: integer("revenue_delivered_cents").notNull().default(0),
  notes: text("notes"),
});

export const integrationErrors = sqliteTable("integration_errors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  source: text("source").notNull(), // p. ej. meta_lead_ads
  step: text("step").notNull(),
  message: text("message").notNull(),
  externalId: text("external_id"),
  resolved: integer("resolved", { mode: "boolean" }).notNull().default(false),
  createdAt: createdAt(),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

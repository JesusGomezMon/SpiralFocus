import "server-only";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { newLeadId } from "./ids";
import { mapFieldData, type LeadgenEvent } from "./meta";
import { toE164MX } from "./money";
import { adminUrl, notifyInternal } from "./notify";
import { todayCancun } from "./dates";

const { leads, leadEvents, integrationErrors } = schema;

type IngestResult = "created" | "duplicate" | "merged" | "error";

async function logError(step: string, message: string, externalId: string | null) {
  await db.insert(integrationErrors).values({ source: "meta_lead_ads", step, message: message.slice(0, 1000), externalId });
}

/** Pide el lead completo a la Graph API con el token de página. */
async function fetchLeadDetails(leadgenId: string) {
  const version = process.env.META_GRAPH_VERSION;
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  if (!version || !token) throw new Error("Faltan META_GRAPH_VERSION o META_PAGE_ACCESS_TOKEN");
  const base = process.env.META_GRAPH_BASE ?? "https://graph.facebook.com";
  const url = `${base}/${version}/${encodeURIComponent(leadgenId)}?fields=field_data,created_time,ad_id,adset_id,campaign_name,form_id`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`Graph API respondió ${res.status}`);
  return (await res.json()) as {
    field_data?: unknown;
    ad_id?: string;
    adset_id?: string;
    campaign_name?: string;
  };
}

/** Idempotente: un mismo leadgen_id nunca crea dos leads; un teléfono existente se fusiona como nota. */
export async function ingestMetaLead(ev: LeadgenEvent): Promise<IngestResult> {
  const [already] = await db
    .select({ id: leads.id })
    .from(leads)
    .where(and(eq(leads.source, "meta_lead_ads"), eq(leads.externalId, ev.leadgenId)));
  if (already) return "duplicate";

  let details: Awaited<ReturnType<typeof fetchLeadDetails>>;
  try {
    details = await fetchLeadDetails(ev.leadgenId);
  } catch (e) {
    await logError("fetch_lead", e instanceof Error ? e.message : "Error desconocido", ev.leadgenId);
    return "error";
  }

  const m = mapFieldData(details.field_data);
  const phoneE164 = toE164MX(m.phone);
  if (!phoneE164 && !m.email) {
    await logError("validate", "Lead sin teléfono válido ni correo", ev.leadgenId);
    return "error";
  }

  const campaign = details.campaign_name ?? null;
  const adId = details.ad_id ?? ev.adId;
  const adset = details.adset_id ?? ev.adsetId;
  const notes = [m.extraNotes, m.phone && !phoneE164 ? `Teléfono no normalizado: ${m.phone}` : null].filter(Boolean).join("\n") || null;

  if (phoneE164) {
    const [existing] = await db.select().from(leads).where(eq(leads.phoneE164, phoneE164));
    if (existing) {
      await db.update(leads).set({ updatedAt: new Date(), nextFollowupAt: todayCancun() }).where(eq(leads.id, existing.id));
      await db.insert(leadEvents).values({
        leadId: existing.id,
        type: "note",
        note: `Nuevo formulario de Meta Lead Ads (${ev.leadgenId})${campaign ? ` · ${campaign}` : ""}${notes ? `\n${notes}` : ""}`,
        actor: "meta_lead_ads",
      });
      return "merged";
    }
  }

  const id = newLeadId();
  const now = new Date();
  try {
    await db.insert(leads).values({
      id,
      contactName: m.contactName ?? "Sin nombre (Meta)",
      businessName: m.businessName,
      email: m.email,
      phoneE164,
      city: m.city,
      source: "meta_lead_ads",
      externalId: ev.leadgenId,
      campaign,
      adset,
      adId,
      priority: "media",
      consentStatus: "otorgado",
      consentAt: now,
      nextFollowupAt: todayCancun(),
      notes,
    });
  } catch (e) {
    // Carrera con un reintento simultáneo de Meta: la restricción única ya lo protegió.
    const [dup] = await db
      .select({ id: leads.id })
      .from(leads)
      .where(and(eq(leads.source, "meta_lead_ads"), eq(leads.externalId, ev.leadgenId)));
    if (dup) return "duplicate";
    await logError("insert", e instanceof Error ? e.message : "Error al guardar", ev.leadgenId);
    return "error";
  }
  await db.insert(leadEvents).values({ leadId: id, type: "created", toStatus: "nuevo", actor: "meta_lead_ads" });
  await notifyInternal(
    `Nuevo lead de Meta: ${m.businessName ?? m.contactName ?? "sin nombre"}`,
    `Campaña: ${campaign ?? "—"}\nAbrir: ${adminUrl(`/admin/leads/${id}`)}`,
  );
  return "created";
}

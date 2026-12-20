import { createHmac, timingSafeEqual } from "node:crypto";

/** Utilidades puras para el webhook de Meta Lead Ads (sin base de datos, fáciles de probar). */

/** Verifica X-Hub-Signature-256 = "sha256=" + HMAC-SHA256(cuerpo crudo, app secret). */
export function verifyMetaSignature(rawBody: string, header: string | null, appSecret: string): boolean {
  if (!header?.startsWith("sha256=") || !appSecret) return false;
  const expected = createHmac("sha256", appSecret).update(rawBody, "utf8").digest("hex");
  const given = header.slice("sha256=".length);
  if (given.length !== expected.length || !/^[0-9a-f]+$/i.test(given)) return false;
  return timingSafeEqual(Buffer.from(given, "hex"), Buffer.from(expected, "hex"));
}

export type LeadgenEvent = {
  leadgenId: string;
  pageId: string | null;
  formId: string | null;
  adId: string | null;
  adsetId: string | null;
};

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null;
const str = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : null);

/** Extrae los eventos "leadgen" de una notificación de webhook de página. Ignora todo lo demás. */
export function parseLeadgenEvents(payload: unknown): LeadgenEvent[] {
  if (!isObj(payload) || payload.object !== "page" || !Array.isArray(payload.entry)) return [];
  const out: LeadgenEvent[] = [];
  for (const entry of payload.entry) {
    if (!isObj(entry) || !Array.isArray(entry.changes)) continue;
    for (const change of entry.changes) {
      if (!isObj(change) || change.field !== "leadgen" || !isObj(change.value)) continue;
      const v = change.value;
      const leadgenId = str(v.leadgen_id);
      if (!leadgenId) continue;
      out.push({
        leadgenId,
        pageId: str(v.page_id),
        formId: str(v.form_id),
        adId: str(v.ad_id),
        adsetId: str(v.adgroup_id),
      });
    }
  }
  return out;
}

export type MappedLead = {
  contactName: string | null;
  email: string | null;
  phone: string | null;
  businessName: string | null;
  city: string | null;
  extraNotes: string | null;
};

const KNOWN: Record<string, keyof Omit<MappedLead, "extraNotes">> = {
  full_name: "contactName",
  nombre: "contactName",
  nombre_completo: "contactName",
  email: "email",
  correo: "email",
  phone_number: "phone",
  telefono: "phone",
  whatsapp: "phone",
  company_name: "businessName",
  negocio: "businessName",
  empresa: "businessName",
  city: "city",
  ciudad: "city",
};

/** Convierte field_data de Graph API en campos del CRM; las preguntas personalizadas van a notas. */
export function mapFieldData(fieldData: unknown): MappedLead {
  const out: MappedLead = { contactName: null, email: null, phone: null, businessName: null, city: null, extraNotes: null };
  if (!Array.isArray(fieldData)) return out;
  const extras: string[] = [];
  let first: string | null = null;
  let last: string | null = null;
  for (const f of fieldData) {
    if (!isObj(f)) continue;
    const name = str(f.name)?.toLowerCase().trim();
    const value = Array.isArray(f.values) ? f.values.map(str).filter(Boolean).join(", ").trim() : "";
    if (!name || !value) continue;
    if (name === "first_name") first = value;
    else if (name === "last_name") last = value;
    else if (KNOWN[name]) out[KNOWN[name]] = value.slice(0, 200);
    else extras.push(`${name.replaceAll("_", " ")}: ${value}`.slice(0, 500));
  }
  if (!out.contactName && (first || last)) out.contactName = [first, last].filter(Boolean).join(" ");
  if (out.email) out.email = out.email.toLowerCase();
  out.extraNotes = extras.length ? extras.join("\n") : null;
  return out;
}

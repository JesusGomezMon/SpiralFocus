"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { todayCancun } from "./dates";
import { newLeadId } from "./ids";
import { toE164Intl, toE164MX } from "./money";
import { adminUrl, notifyInternal } from "./notify";
import { suggestPriority } from "./priority";
import { allowHit } from "./rate-limit";

const { leads, leadEvents, packages } = schema;

const HOUR = 60 * 60 * 1000;
/** Límites por envío público: por IP (anónima, con hash) y por teléfono. */
const LIMITS = { ipPerHour: 5, phonePerDay: 3 };

const formSchema = z.object({
  contactName: z.string().trim().min(2, "Escribe tu nombre").max(120),
  businessName: z.string().trim().max(120).optional(),
  phone: z.string().trim().min(1, "Escribe tu WhatsApp"),
  email: z.union([z.literal(""), z.email("Correo inválido")]).optional(),
  serviceInterest: z.string().trim().max(40).optional(),
  topic: z.string().trim().max(200).optional(),
  desiredDate: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional(),
  message: z.string().trim().max(1500).optional(),
  consent: z.literal("on", { error: "Necesito tu autorización para contactarte" }),
  website: z.string().max(0).optional(), // trampa para bots: debe ir vacío
  startedAt: z.coerce.number().optional(),
  origin: z.string().max(40).optional(), // ruta del sitio que envió el formulario
  lang: z.enum(["es", "en"]).optional(),
});

/** Mensajes de error del formulario en inglés (/en/contact). */
const ERRORS_EN: Record<string, string> = {
  "Escribe tu nombre": "Please enter your name.",
  "Escribe tu WhatsApp": "Please enter your WhatsApp number.",
  "Correo inválido": "That email doesn't look right.",
  "Necesito tu autorización para contactarte": "Please check the box so I can contact you.",
  "Escribe un WhatsApp de 10 dígitos": "Please enter your WhatsApp number with its country code, e.g. +1 555 123 4567.",
  "Recibí varias solicitudes seguidas. Escríbeme por WhatsApp y te atiendo.": "I received several requests in a row. Please message me on WhatsApp.",
  "Revisa los datos": "Please check your details.",
};

type Outcome = { ok: true } | { ok: false; error: string };

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "desconocida";
}

/**
 * Alta pública compartida por /cotiza y los formularios del sitio. Sin sesión: valida, ignora bots,
 * limita envíos y nunca duplica por teléfono. Los bots reciben "ok" sin guardar nada.
 */
async function ingestPublicRequest(formData: FormData): Promise<Outcome> {
  const raw = Object.fromEntries(Array.from(formData.entries()).map(([k, v]) => [k, typeof v === "string" ? v : ""]));
  const parsed = formSchema.safeParse(raw);
  if (!parsed.success) {
    if (parsed.error.issues.some((i) => i.path[0] === "website")) return { ok: true };
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Revisa los datos" };
  }
  const d = parsed.data;
  if (d.startedAt && Date.now() - d.startedAt < 2500) return { ok: true }; // envío demasiado rápido = bot

  const phoneE164 = toE164MX(d.phone) ?? toE164Intl(d.phone);
  if (!phoneE164) return { ok: false, error: "Escribe un WhatsApp de 10 dígitos" };

  const tooMany = { ok: false as const, error: "Recibí varias solicitudes seguidas. Escríbeme por WhatsApp y te atiendo." };
  if (!(await allowHit("form_ip", await clientIp(), LIMITS.ipPerHour, HOUR))) return tooMany;
  if (!(await allowHit("form_phone", phoneE164, LIMITS.phonePerDay, 24 * HOUR))) return tooMany;

  let service: string | null = null;
  if (d.serviceInterest) {
    const [pkg] = await db.select({ id: packages.id }).from(packages).where(eq(packages.id, d.serviceInterest));
    service = pkg?.id ?? null;
  }
  const origin = d.origin ? ` (${d.origin})` : "";
  const note = [d.topic ? `Sobre: ${d.topic}` : null, d.message || null].filter(Boolean).join("\n") || null;

  const [existing] = await db.select({ id: leads.id }).from(leads).where(eq(leads.phoneE164, phoneE164));
  if (existing) {
    await db.update(leads).set({ updatedAt: new Date(), nextFollowupAt: todayCancun() }).where(eq(leads.id, existing.id));
    await db.insert(leadEvents).values({
      leadId: existing.id,
      type: "note",
      note: `Nueva solicitud desde el sitio${origin}${service ? ` · ${service}` : ""}${note ? `\n${note}` : ""}`.slice(0, 2000),
      actor: "web_form",
    });
    return { ok: true };
  }

  const id = newLeadId();
  const now = new Date();
  await db.insert(leads).values({
    id,
    contactName: d.contactName,
    businessName: d.businessName || null,
    phoneE164,
    email: d.email ? d.email.toLowerCase() : null,
    source: "web_form",
    campaign: d.origin ?? null,
    serviceInterest: service,
    desiredDate: d.desiredDate || null,
    priority: suggestPriority({ serviceInterest: service, desiredDate: d.desiredDate || null }),
    sector: service && !service.startsWith("BUSINESS") && !service.endsWith("MENSUAL") && service !== "REEL_INDIVIDUAL" ? "personal" : null,
    consentStatus: "otorgado",
    consentAt: now,
    nextFollowupAt: todayCancun(),
    notes: note,
  });
  await db.insert(leadEvents).values({ leadId: id, type: "created", toStatus: "nuevo", actor: "web_form" });
  await notifyInternal(
    `Nueva solicitud web: ${d.businessName || d.contactName}`,
    `Origen: ${d.origin ?? "/cotiza"}\nServicio: ${service ?? "sin definir"}\nAbrir: ${adminUrl(`/admin/leads/${id}`)}`,
  );
  return { ok: true };
}

/** Formulario de /cotiza (redirige). */
export async function submitQuoteRequest(formData: FormData) {
  const r = await ingestPublicRequest(formData);
  if (!r.ok) redirect(`/cotiza?error=${encodeURIComponent(r.error)}`);
  redirect("/cotiza/gracias");
}

export type ContactFormState = { status: "idle" | "ok" | "error"; error?: string };

/** Formulario de contacto de /, /personas y /empresas (useActionState, sin salir de la página). */
export async function submitContactForm(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const r = await ingestPublicRequest(formData);
  if (r.ok) return { status: "ok" };
  const en = formData.get("lang") === "en";
  return { status: "error", error: en ? (ERRORS_EN[r.error] ?? "Please check your details.") : r.error };
}

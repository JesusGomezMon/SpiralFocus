"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { todayCancun } from "./dates";
import { newLeadId } from "./ids";
import { toE164MX } from "./money";
import { adminUrl, notifyInternal } from "./notify";
import { suggestPriority } from "./priority";

const { leads, leadEvents, packages } = schema;

const formSchema = z.object({
  contactName: z.string().trim().min(2, "Escribe tu nombre").max(120),
  businessName: z.string().trim().max(120).optional(),
  phone: z.string().trim().min(1, "Escribe tu WhatsApp"),
  email: z.union([z.literal(""), z.email("Correo inválido")]).optional(),
  serviceInterest: z.string().trim().max(40).optional(),
  desiredDate: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional(),
  message: z.string().trim().max(1500).optional(),
  consent: z.literal("on", { error: "Necesitamos tu autorización para contactarte" }),
  website: z.string().max(0).optional(), // trampa para bots: debe ir vacío
  startedAt: z.coerce.number().optional(),
});

function back(message: string): never {
  redirect(`/cotiza?error=${encodeURIComponent(message)}`);
}

/** Formulario público de /cotiza. Sin sesión: valida todo, ignora bots y nunca duplica por teléfono. */
export async function submitQuoteRequest(formData: FormData) {
  const raw = Object.fromEntries(Array.from(formData.entries()).map(([k, v]) => [k, typeof v === "string" ? v : ""]));
  const parsed = formSchema.safeParse(raw);
  if (!parsed.success) {
    // Bot que llenó la trampa: respondemos como si todo saliera bien y no guardamos nada.
    if (parsed.error.issues.some((i) => i.path[0] === "website")) redirect("/cotiza/gracias");
    back(parsed.error.issues[0]?.message ?? "Revisa los datos");
  }
  const d = parsed.data;
  if (d.startedAt && Date.now() - d.startedAt < 2500) redirect("/cotiza/gracias"); // envío demasiado rápido = bot

  const phoneE164 = toE164MX(d.phone);
  if (!phoneE164) back("Escribe un WhatsApp de 10 dígitos");

  let service: string | null = null;
  if (d.serviceInterest) {
    const [pkg] = await db.select({ id: packages.id }).from(packages).where(eq(packages.id, d.serviceInterest));
    service = pkg?.id ?? null;
  }
  const note = d.message || null;

  const [existing] = await db.select({ id: leads.id }).from(leads).where(eq(leads.phoneE164, phoneE164));
  if (existing) {
    await db.update(leads).set({ updatedAt: new Date(), nextFollowupAt: todayCancun() }).where(eq(leads.id, existing.id));
    await db.insert(leadEvents).values({
      leadId: existing.id,
      type: "note",
      note: `Nueva solicitud desde /cotiza${service ? ` · ${service}` : ""}${note ? `\n${note}` : ""}`.slice(0, 2000),
      actor: "web_form",
    });
    redirect("/cotiza/gracias");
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
  await notifyInternal(`Nueva solicitud web: ${d.businessName || d.contactName}`, `Servicio: ${service ?? "sin definir"}\nAbrir: ${adminUrl(`/admin/leads/${id}`)}`);
  redirect("/cotiza/gracias");
}

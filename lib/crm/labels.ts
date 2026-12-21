import type { LEAD_STATUSES } from "@/lib/db/schema";

type LeadStatus = (typeof LEAD_STATUSES)[number];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  calificado: "Calificado",
  cotizacion_enviada: "Cotización enviada",
  negociando: "Negociando",
  reservado: "Reservado",
  produccion: "Producción",
  edicion: "Edición",
  entregado: "Entregado",
  ganado: "Ganado",
  perdido: "Perdido",
  no_contactar: "No contactar",
};

export const STATUS_TONE: Record<LeadStatus, string> = {
  nuevo: "bg-stone-200 text-stone-800",
  contactado: "bg-sky-100 text-sky-900",
  calificado: "bg-teal-100 text-teal-900",
  cotizacion_enviada: "bg-violet-100 text-violet-900",
  negociando: "bg-orange-100 text-orange-900",
  reservado: "bg-emerald-100 text-emerald-900",
  produccion: "bg-amber-100 text-amber-900",
  edicion: "bg-amber-50 text-amber-900",
  entregado: "bg-emerald-50 text-emerald-900",
  ganado: "bg-emerald-200 text-emerald-950",
  perdido: "bg-red-100 text-red-900",
  no_contactar: "bg-red-200 text-red-950",
};

export const SOURCE_LABEL: Record<string, string> = {
  whatsapp_ads: "Anuncio WhatsApp",
  meta_lead_ads: "Formulario Meta",
  web_form: "Formulario web",
  prospeccion: "Prospección",
  organico: "Orgánico",
  referido: "Referido",
};

export const SECTOR_LABEL: Record<string, string> = {
  restaurante: "Restaurante o cafetería",
  barberia_estetica: "Barbería, estética o bienestar",
  gimnasio: "Gimnasio o entrenador",
  inmobiliaria: "Inmobiliaria",
  tours: "Tours y experiencias",
  hotel_boutique: "Hotel o boutique",
  profesional: "Profesional independiente",
  personal: "Cliente personal",
};

/** Estados que cuentan como lead calificado y como cliente. */
export const QUALIFIED_STATUSES = [
  "calificado",
  "cotizacion_enviada",
  "negociando",
  "reservado",
  "produccion",
  "edicion",
  "entregado",
  "ganado",
] as const;
export const CLIENT_STATUSES = ["reservado", "produccion", "edicion", "entregado", "ganado"] as const;
export const CLOSED_STATUSES = ["entregado", "ganado", "perdido", "no_contactar"] as const;
export const AD_SOURCES = ["whatsapp_ads", "meta_lead_ads"] as const;

export const PROJECT_STATUS_LABEL: Record<string, string> = {
  programado: "Programado",
  en_produccion: "En producción",
  en_edicion: "En edición",
  en_revision: "En revisión",
  entregado: "Entregado",
};

/** Plataforma de Meta donde se llenó el formulario. */
const PLATFORM_LABEL: Record<string, string> = { fb: "Facebook", ig: "Instagram", msg: "Messenger", an: "Audience Network" };
export const platformLabel = (p: string | null | undefined) => (p ? (PLATFORM_LABEL[p] ?? p) : null);

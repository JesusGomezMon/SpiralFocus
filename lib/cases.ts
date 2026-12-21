/**
 * Casos de trabajo (/portafolio/[caso]): un proyecto contado de principio a fin, con su botón
 * «Quiero algo similar». Un caso con `published: false` es borrador: solo se ve en local y en las
 * vistas previas de Vercel, nunca en spiralfocus.mx.
 *
 * Para publicar uno: completa los textos (los «PENDIENTE»), agrega 8 a 15 fotos y pon `published: true`.
 */
import type { CategoryId } from "./portfolio";
import type { Lang } from "./i18n";

export type L = { es: string; en?: string };
export const tx = (v: L, lang: Lang) => (lang === "en" && v.en ? v.en : v.es);

export type CaseStudy = {
  slug: string;
  client: string;
  service: L;
  place: L;
  goal: L;
  content: L[];
  category: CategoryId;
  cover: string;
  photos: { src: string; alt: L }[];
  wa: L;
  published: boolean;
};

export const cases: CaseStudy[] = [];

/** En producción solo los publicados; en local y en vistas previas también los borradores. */
const showDrafts = process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview";

export function publishedCases() {
  return cases.filter((c) => c.published || showDrafts);
}

export function findCase(slug: string) {
  return publishedCases().find((c) => c.slug === slug);
}

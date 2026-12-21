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

export const cases: CaseStudy[] = [
  {
    // PENDIENTE: confirmar el nombre del negocio, qué se hizo y sumar fotos (equipo, herramientas, proceso, resultado).
    slug: "garage-house",
    client: "Garage House",
    service: { es: "Fotografía comercial", en: "Commercial photography" },
    place: { es: "Cancún, México", en: "Cancun, Mexico" },
    goal: {
      es: "Comunicar la personalidad de la barbería, la experiencia del cliente y la atención al detalle de sus servicios.",
      en: "Show the barbershop's personality, the client experience and the attention to detail in every service.",
    },
    content: [
      { es: "Fotografía del establecimiento", en: "Photos of the space" },
      { es: "Retratos del equipo", en: "Team portraits" },
      { es: "Detalles de herramientas", en: "Tool details" },
      { es: "Proceso de corte", en: "The haircut process" },
      { es: "Resultado final", en: "The final result" },
    ],
    category: "espacios",
    cover: "/img/barbershop.webp",
    photos: [
      { src: "/img/barbershop.webp", alt: { es: "Silueta de un cliente en una barbería con luces hexagonales", en: "Silhouette of a client in a barbershop with hexagonal lights" } },
      { src: "/img/silla-corte.webp", alt: { es: "Silla de barbero con decoración de autos en la pared", en: "Barber chair with car decor on the wall" } },
    ],
    wa: { es: "Hola, vi el proyecto de Garage House y quiero algo similar para mi negocio.", en: "Hi, I saw the Garage House project and I'd like something similar for my business." },
    published: false,
  },
  {
    // PENDIENTE: nombre del evento y lugar.
    slug: "funcion-de-box",
    client: "Función de box",
    service: { es: "Cobertura de eventos", en: "Event coverage" },
    place: { es: "Cancún, México", en: "Cancun, Mexico" },
    goal: {
      es: "Contar la energía de la noche: la tensión en el ring, la esquina de cada peleador y la reacción del público.",
      en: "Capture the energy of the night: the tension in the ring, each fighter's corner and the crowd's reaction.",
    },
    content: [
      { es: "Acción en el ring", en: "Action in the ring" },
      { es: "Esquinas y preparación", en: "Corners and preparation" },
      { es: "Ambiente y público", en: "Atmosphere and crowd" },
    ],
    category: "eventos",
    cover: "/img/boxeo-accion.webp",
    photos: [
      { src: "/img/boxeo-accion.webp", alt: { es: "Boxeador lanzando un golpe en el ring, con un camarógrafo en primer plano", en: "Boxer throwing a punch in the ring, with a camera operator in the foreground" } },
      { src: "/img/boxeo-golpe.webp", alt: { es: "Intercambio de golpes entre dos boxeadores junto a las cuerdas", en: "Two boxers trading punches against the ropes" } },
      { src: "/img/boxeo-ring.webp", alt: { es: "Ring de box iluminado con el público en primer plano", en: "Lit boxing ring with the crowd in the foreground" } },
      { src: "/img/boxeo-esquina.webp", alt: { es: "Boxeador en su esquina bajo luces verdes del escenario", en: "Boxer in his corner under green stage lights" } },
    ],
    wa: { es: "Hola, vi la cobertura de box y quiero cotizar la cobertura de mi evento.", en: "Hi, I saw the boxing coverage and I'd like a quote for my event." },
    published: false,
  },
];

/** En producción solo los publicados; en local y en vistas previas también los borradores. */
const showDrafts = process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview";

export function publishedCases() {
  return cases.filter((c) => c.published || showDrafts);
}

export function findCase(slug: string) {
  return publishedCases().find((c) => c.slug === slug);
}

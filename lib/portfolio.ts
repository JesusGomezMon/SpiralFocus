import { metaFor } from "@/lib/image-meta";

export { WA_GENERAL } from "@/lib/brand";

/* ============================================================
   Portafolio — una sola marca, dos divisiones comerciales.
   Regla: solo fotos que representen el mejor nivel. Si una
   categoría tiene pocas fotos buenas, se publican esas pocas.
   Las categorías sin fotos no se muestran.
   ============================================================ */

export type Line = "marcas" | "personas";

export const lines: Record<Line, { label: string; href: string; pitch: string; cta: string; cover: string }> = {
  marcas: {
    label: "Marcas y negocios",
    href: "/empresas",
    pitch: "Contenido visual que comunica el valor de tu marca.",
    cta: "Explorar proyectos",
    cover: "/img/silla-corte.webp",
  },
  personas: {
    label: "Sesiones personales",
    href: "/personas",
    pitch: "Fotografías que cuentan tu historia.",
    cta: "Explorar sesiones",
    cover: "/img/pareja.webp",
  },
};

export type CategoryId = "gastronomia" | "producto" | "espacios" | "eventos" | "retrato" | "parejas";

export const categories: { id: CategoryId; line: Line; label: string }[] = [
  { id: "gastronomia", line: "marcas", label: "Fotografía gastronómica" },
  { id: "producto", line: "marcas", label: "Fotografía de producto" },
  { id: "espacios", line: "marcas", label: "Espacios y turismo" },
  { id: "eventos", line: "marcas", label: "Cobertura de eventos" },
  { id: "retrato", line: "personas", label: "Retrato cinematográfico" },
  { id: "parejas", line: "personas", label: "Parejas" },
];

export type PortfolioPhoto = { src: string; alt: string; category: CategoryId; featured?: boolean };

/** Orden = orden de aparición. Las `featured` forman el "Trabajo seleccionado" de la portada. */
export const photos: PortfolioPhoto[] = [
  { src: "/img/DSC02507.webp", alt: "Retrato de un hombre mayor tocando un cuenco tibetano en la selva", category: "retrato", featured: true },
  { src: "/img/barbershop.webp", alt: "Silueta de un cliente en una barbería con luces hexagonales", category: "espacios", featured: true },
  { src: "/img/cafe-de-olla.webp", alt: "Taza de café de olla con canela sobre mesa de madera", category: "gastronomia", featured: true },
  { src: "/img/pareja.webp", alt: "Retrato de pareja con luz cálida", category: "parejas", featured: true },
  { src: "/img/moto.webp", alt: "Motocicleta deportiva en un taller", category: "producto", featured: true },
  { src: "/img/boxeo-accion.webp", alt: "Boxeador lanzando un golpe en el ring, con un camarógrafo en primer plano", category: "eventos", featured: true },
  { src: "/img/popusa.webp", alt: "Pan dulce y jarrito de barro en una mesa", category: "gastronomia", featured: true },
  { src: "/img/danny.webp", alt: "Beso de los novios en la pista de su boda", category: "parejas", featured: true },
  { src: "/img/estatua.webp", alt: "Escultura prehispánica iluminada con luz cálida", category: "producto", featured: true },
  { src: "/img/boxeo-golpe.webp", alt: "Intercambio de golpes entre dos boxeadores junto a las cuerdas", category: "eventos" },
  { src: "/img/boxeo-ring.webp", alt: "Ring de box iluminado con el público en primer plano", category: "eventos" },
  { src: "/img/boxeo-esquina.webp", alt: "Boxeador en su esquina bajo luces verdes del escenario", category: "eventos" },
  { src: "/img/DSC02862.webp", alt: "Fachada iluminada de un edificio colonial de noche", category: "espacios" },
  { src: "/img/DSC02449.webp", alt: "Hombre sentado en escalones de piedra con un cuenco", category: "retrato" },
  { src: "/img/silla-corte.webp", alt: "Silla de barbero con decoración de autos en la pared", category: "espacios" },
  { src: "/img/carros.webp", alt: "Autos de colección en repisas sobre muro texturizado", category: "producto" },
  { src: "/img/DSC02882.webp", alt: "Pasillo de hotel en blanco y negro", category: "espacios" },
  { src: "/img/edificios.webp", alt: "Calle estrecha entre edificios altos", category: "espacios" },
  { src: "/img/DSC03950.webp", alt: "Baluarte amarillo bajo cielo azul", category: "espacios" },
  { src: "/img/DSC03960.webp", alt: "Pilotes de madera en el mar", category: "espacios" },
  { src: "/img/faro.webp", alt: "Faro al atardecer frente al mar", category: "espacios" },
];

export function categoriesWithPhotos(line?: Line) {
  return categories.filter((c) => (!line || c.line === line) && photos.some((p) => p.category === c.id));
}

export function photosFor(filter: { line?: Line; category?: CategoryId } = {}) {
  return photos.filter((p) => {
    const cat = categories.find((c) => c.id === p.category)!;
    return (!filter.line || cat.line === filter.line) && (!filter.category || p.category === filter.category);
  });
}

export function categoryLabel(id: CategoryId) {
  return categories.find((c) => c.id === id)!.label;
}

/* ============ Servicios ============ */

export type Service = {
  id: string;
  line: Line;
  title: string;
  summary: string;
  deliverables: string[];
  /** Precios «desde» en MXN: etiqueta opcional (cuando el servicio tiene variantes) y texto del precio. */
  prices?: { label?: string; from: string }[];
  category?: CategoryId;
  wa: string;
};

export const services: Service[] = [
  {
    id: "comercial",
    line: "marcas",
    title: "Fotografía comercial",
    summary: "Tu negocio, tu equipo y tu forma de trabajar, mostrados como realmente son.",
    deliverables: ["Fotografía del espacio y del servicio", "Retratos del equipo", "Detalles que hacen único tu negocio", "Archivos editados listos para web y redes"],
    prices: [{ label: "Fotografía de espacios", from: "$1,400 MXN" }, { label: "Retrato corporativo", from: "$450 MXN" }],
    category: "espacios",
    wa: "Hola, me interesa fotografía comercial para mi negocio.",
  },
  {
    id: "producto",
    line: "marcas",
    title: "Fotografía de producto y gastronomía",
    summary: "Platillos y productos que se antojan y se entienden de un vistazo.",
    deliverables: ["Dirección de arte y estilismo básico", "Fotos para menú, catálogo o tienda en línea", "Versiones para redes sociales"],
    prices: [{ label: "Fotografía de producto", from: "$800 MXN" }, { label: "Fotografía gastronómica", from: "$1,000 MXN" }],
    category: "gastronomia",
    wa: "Hola, me interesa fotografía de producto o gastronomía.",
  },
  {
    id: "reels",
    line: "marcas",
    title: "Producción de reels",
    summary: "Video vertical corto, pensado para detener el scroll y mostrar lo que haces.",
    deliverables: ["Guion y plan de tomas", "Grabación y edición", "Formatos para Instagram y TikTok"],
    prices: [{ from: "$400 MXN" }],
    wa: "Hola, me interesa producción de reels para mi marca.",
  },
  {
    id: "mensual",
    line: "marcas",
    title: "Contenido mensual",
    summary: "Un plan de foto y video cada mes para que tu marca nunca se quede sin material.",
    deliverables: ["Sesión mensual planeada", "Banco de fotos y videos del mes", "Calendario de entregas"],
    prices: [{ from: "$1,350 MXN al mes" }],
    wa: "Hola, me interesa un plan de contenido mensual.",
  },
  {
    id: "eventos",
    line: "marcas",
    title: "Cobertura de eventos",
    summary: "Eventos comerciales y sociales contados con mirada cinematográfica.",
    deliverables: ["Cobertura fotográfica completa", "Selección editada", "Entrega rápida de adelanto para redes"],
    category: "eventos",
    wa: "Hola, me interesa la cobertura de un evento.",
  },
  {
    id: "personales",
    line: "personas",
    title: "Sesiones personales",
    summary: "Retratos, parejas y familias con dirección suave, para que te reconozcas en cada foto.",
    deliverables: ["Plática previa para entender qué quieres conservar", "Sesión dirigida", "Galería editada en alta resolución"],
    category: "retrato",
    wa: "Hola, me interesa una sesión personal.",
  },
];

export const aboutText = {
  title: "Soy Jesús Gómez",
  body: [
    "Fotógrafo y creador audiovisual detrás de Spiral Focus.",
    "Trabajo en Cancún y Riviera Maya, creando contenido visual para personas y marcas. Mi estilo combina la fotografía cinematográfica, el color y las emociones para darle una identidad propia a cada proyecto.",
  ],
};

/** Convierte fotos del portafolio al formato del visor (con tamaños y desenfoque de carga). */
export function metaForPhoto(p: PortfolioPhoto) {
  return metaFor(p.src);
}

export function toGalleryItems(list: PortfolioPhoto[], withCaption = true) {
  return list.map((p) => {
    const m = metaFor(p.src);
    return { src: p.src, alt: p.alt, width: m.width, height: m.height, blurDataURL: m.blurDataURL, caption: withCaption ? categoryLabel(p.category) : undefined };
  });
}

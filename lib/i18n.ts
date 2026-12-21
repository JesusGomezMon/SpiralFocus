/**
 * Español (por omisión, sin prefijo) e inglés (/en/...).
 * Las páginas de campaña (/personas, /empresas), /cotiza y el aviso de privacidad solo existen en español.
 */
export type Lang = "es" | "en";

/** Rutas equivalentes entre idiomas. */
const PAIRS: [es: string, en: string][] = [
  ["/", "/en"],
  ["/portafolio", "/en/portfolio"],
  ["/servicios", "/en/services"],
  ["/sobre-mi", "/en/about"],
  ["/contacto", "/en/contact"],
];

export function langFromPath(pathname: string): Lang {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "es";
}

/** Ruta de una página en el idioma pedido, partiendo de su ruta en español. */
export function route(lang: Lang, esPath: string): string {
  if (lang === "es") return esPath;
  const [path, query] = esPath.split("?");
  const pair = PAIRS.find(([es]) => es === path);
  return pair ? `${pair[1]}${query ? `?${query}` : ""}` : "/en";
}

/** La misma página en el otro idioma (o el inicio de ese idioma si no existe). */
export function switchPath(pathname: string): string {
  const lang = langFromPath(pathname);
  const pair = PAIRS.find(([es, en]) => (lang === "es" ? es : en) === pathname);
  if (pair) return lang === "es" ? pair[1] : pair[0];
  return lang === "es" ? "/en" : "/";
}

/** Alternativas hreflang para la metadata de cada página. */
export function alternates(esPath: string, lang: Lang) {
  const en = route("en", esPath);
  return { canonical: lang === "es" ? esPath : en, languages: { es: esPath, en, "x-default": esPath } };
}

export const ui = {
  es: {
    nav: { home: "Inicio", portfolio: "Portafolio", services: "Servicios", about: "Sobre mí", contact: "Contacto" },
    quote: "Cotizar proyecto",
    quoteHref: "/cotiza",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    mainNav: "Principal",
    homeLabel: "Spiral Focus, inicio",
    switchLabel: "Read in English",
    switchShort: "EN",
    footerPitch: "Fotografía y producción audiovisual en Cancún y Riviera Maya, para marcas, negocios y personas.",
    explore: "Explorar",
    location: "Cancún · Riviera Maya, México",
    privacy: "Aviso de privacidad",
    waFab: "Escribir por WhatsApp",
    motto: "Enfoca lo que importa",
    contactBand: {
      a: "Hagamos realidad",
      b: "tu próximo proyecto.",
      sub: "Cuéntame qué tienes en mente y preparemos una propuesta para ti.",
      wa: "Hablar por WhatsApp",
      form: "Solicitar cotización",
      motto: "Haz que tu primera impresión cuente",
    },
    waGeneral: "Hola, quiero cotizar un proyecto con Spiral Focus.",
    cotizar: "Cotizar",
    priceFrom: "Precio desde",
    terms: { title: "Tiempos y extras", items: ["Entrega en 7 a 15 días, según el proyecto.", "Entrega urgente: +30 % sobre el total.", "Retoque fotográfico adicional: $80 MXN por foto."], note: "Precios en pesos mexicanos. El total exacto lo ves en la cotización, sin sorpresas." },
    seeWork: "Ver trabajo",
    gallery: { enlarge: "Ampliar", viewer: "Visor de fotografías", close: "Cerrar", prev: "Foto anterior", next: "Foto siguiente" },
    browser: { all: "Todo", lines: "Líneas", categories: "Categorías", one: "fotografía", many: "fotografías", hint: "toca una para verla en grande" },
    videos: { eyebrow: "Video", title: "Reels y producción audiovisual.", play: "Reproducir" },
    cases: { eyebrow: "Casos de trabajo", title: "Proyectos completos, contados de principio a fin.", goal: "Objetivo", content: "Contenido visual", similar: "Quiero algo similar para mi negocio", back: "← Volver al portafolio", draft: "Borrador: solo se ve en la vista previa" },
  },
  en: {
    nav: { home: "Home", portfolio: "Portfolio", services: "Services", about: "About", contact: "Contact" },
    quote: "Get a quote",
    quoteHref: "/en/contact",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    mainNav: "Main",
    homeLabel: "Spiral Focus, home",
    switchLabel: "Ver en español",
    switchShort: "ES",
    footerPitch: "Photography and video production in Cancun and the Riviera Maya, for brands, businesses and people.",
    explore: "Explore",
    location: "Cancun · Riviera Maya, Mexico",
    privacy: "Privacy notice (Spanish)",
    waFab: "Message on WhatsApp",
    motto: "Focus on what matters",
    contactBand: {
      a: "Let's bring",
      b: "your next project to life.",
      sub: "Tell me what you have in mind and I'll put together a proposal for you.",
      wa: "Chat on WhatsApp",
      form: "Request a quote",
      motto: "Make your first impression count",
    },
    waGeneral: "Hi, I'd like a quote for a project with Spiral Focus.",
    cotizar: "Get a quote",
    priceFrom: "Starting at",
    terms: { title: "Timing and extras", items: ["Delivery in 7 to 15 days, depending on the project.", "Rush delivery: +30% on the total.", "Extra photo retouching: $80 MXN per photo."], note: "Prices in Mexican pesos. You see the exact total in your quote, no surprises." },
    seeWork: "See work",
    gallery: { enlarge: "Enlarge", viewer: "Photo viewer", close: "Close", prev: "Previous photo", next: "Next photo" },
    browser: { all: "All", lines: "Lines", categories: "Categories", one: "photo", many: "photos", hint: "tap one to see it full size" },
    videos: { eyebrow: "Video", title: "Reels and video production.", play: "Play" },
    cases: { eyebrow: "Case studies", title: "Full projects, told from start to finish.", goal: "Goal", content: "Visual content", similar: "I want something like this for my business", back: "← Back to portfolio", draft: "Draft: only visible in preview" },
  },
} as const;

export type UI = (typeof ui)[Lang];

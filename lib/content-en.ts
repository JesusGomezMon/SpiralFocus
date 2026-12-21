/**
 * Textos en inglés del sitio público. Mismas claves que el español (lib/portfolio.ts y lib/brand.ts);
 * lib/localize.ts los combina. Al agregar una foto, servicio o categoría, agrega aquí su traducción.
 */
import type { CategoryId, Line } from "./portfolio";

export const linesEn: Record<Line, { label: string; pitch: string; cta: string }> = {
  marcas: { label: "Brands & businesses", pitch: "Visual content that shows what your brand is worth.", cta: "Explore projects" },
  personas: { label: "Personal sessions", pitch: "Photographs that tell your story.", cta: "Explore sessions" },
};

export const categoriesEn: Record<CategoryId, string> = {
  gastronomia: "Food photography",
  producto: "Product photography",
  espacios: "Spaces & hospitality",
  eventos: "Event coverage",
  retrato: "Cinematic portraits",
  parejas: "Couples",
};

export const altsEn: Record<string, string> = {
  "/img/DSC02507.webp": "Portrait of an older man playing a Tibetan singing bowl in the jungle",
  "/img/barbershop.webp": "Silhouette of a client in a barbershop with hexagonal lights",
  "/img/cafe-de-olla.webp": "Cup of Mexican café de olla with cinnamon on a wooden table",
  "/img/pareja.webp": "Couple portrait in warm light",
  "/img/moto.webp": "Sport motorcycle in a workshop",
  "/img/boxeo-accion.webp": "Boxer throwing a punch in the ring, with a camera operator in the foreground",
  "/img/popusa.webp": "Mexican sweet bread and a clay mug on a table",
  "/img/danny.webp": "The newlyweds kissing on the dance floor at their wedding",
  "/img/estatua.webp": "Pre-Hispanic sculpture lit with warm light",
  "/img/boxeo-golpe.webp": "Two boxers trading punches against the ropes",
  "/img/boxeo-ring.webp": "Lit boxing ring with the crowd in the foreground",
  "/img/boxeo-esquina.webp": "Boxer in his corner under green stage lights",
  "/img/DSC02862.webp": "Lit facade of a colonial building at night",
  "/img/DSC02449.webp": "Man sitting on stone steps holding a singing bowl",
  "/img/silla-corte.webp": "Barber chair with car decor on the wall",
  "/img/carros.webp": "Collectible cars on shelves against a textured wall",
  "/img/DSC02882.webp": "Hotel hallway in black and white",
  "/img/edificios.webp": "Narrow street between tall buildings",
  "/img/DSC03950.webp": "Yellow bastion under a blue sky",
  "/img/DSC03960.webp": "Wooden pilings in the sea",
  "/img/faro.webp": "Lighthouse at sunset by the sea",
};

export const servicesEn: Record<string, { title: string; summary: string; deliverables: string[]; prices?: { label?: string; from: string }[]; wa: string }> = {
  comercial: {
    title: "Commercial photography",
    summary: "Your business, your team and the way you work, shown as they really are.",
    deliverables: ["Photos of your space and service", "Team portraits", "The details that make your business unique", "Edited files ready for web and social media"],
    prices: [{ label: "Interior & space photos", from: "$1,400 MXN" }, { label: "Corporate portrait", from: "$450 MXN" }],
    wa: "Hi, I'm interested in commercial photography for my business.",
  },
  producto: {
    title: "Product & food photography",
    summary: "Dishes and products that look delicious and make sense at a glance.",
    deliverables: ["Art direction and basic styling", "Photos for menus, catalogs or online stores", "Versions for social media"],
    prices: [{ label: "Product photos", from: "$800 MXN" }, { label: "Food photos", from: "$1,000 MXN" }],
    wa: "Hi, I'm interested in product or food photography.",
  },
  reels: {
    title: "Reels production",
    summary: "Short vertical video made to stop the scroll and show what you do.",
    deliverables: ["Script and shot list", "Filming and editing", "Formats for Instagram and TikTok"],
    prices: [{ from: "$400 MXN" }],
    wa: "Hi, I'm interested in reels production for my brand.",
  },
  mensual: {
    title: "Monthly content",
    summary: "A photo and video plan every month so your brand never runs out of material.",
    deliverables: ["A planned monthly shoot", "A bank of the month's photos and videos", "Delivery calendar"],
    prices: [{ from: "$1,350 MXN per month" }],
    wa: "Hi, I'm interested in a monthly content plan.",
  },
  eventos: {
    title: "Event coverage",
    summary: "Corporate and social events captured with a cinematic eye.",
    deliverables: ["Full photo coverage", "Edited selection", "Quick preview delivery for social media"],
    wa: "Hi, I'm interested in coverage for an event.",
  },
  personales: {
    title: "Personal sessions",
    summary: "Portraits, couples and families with gentle direction, so you recognize yourself in every photo.",
    deliverables: ["A conversation beforehand to understand what you want to keep", "A directed session", "Edited high-resolution gallery"],
    wa: "Hi, I'm interested in a personal session.",
  },
};

export const aboutEn = {
  title: "I'm Jesús Gómez",
  body: [
    "Photographer and visual creator behind Spiral Focus.",
    "I work in Cancun and the Riviera Maya, creating visual content for people and brands. My style blends cinematic photography, color and emotion to give every project its own identity.",
  ],
};

export const photographerEn = {
  eyebrow: "How I work",
  title: "Why I work this way.",
  body: [
    "Before I photograph, I observe. How you move once you stop posing, where the light suits you, the gesture you repeat when you talk about something you care about. That half hour of watching matters more than any camera.",
    "I don't work on an assembly line. An image that truly represents someone doesn't come from repeating a formula on many different people; it comes from paying attention to this person (or this company) in particular.",
    "That's why I take on only a few projects at a time: it's the only way each one gets that attention. It isn't exclusivity or scarcity; it's what it takes for the work to turn out well.",
  ],
};

export const principlesEn = [
  { num: "01", text: "Conversation before camera. I understand what you want to keep or show before I shoot." },
  { num: "02", text: "Direction, not poses. I give you simple cues; you don't have to act or know how to pose." },
  { num: "03", text: "A few chosen images, not a dump. I deliver what represents you, not the whole roll." },
  { num: "04", text: "Attention, not mass production. I take on few projects at a time so each one turns out well." },
] as const;

export const procesoIntroEn = { eyebrow: "The process", title: "How I work, concretely.", intro: "No formulas or vague promises. Here's what happens, step by step." };

export const procesoEn = [
  { n: "01", title: "We talk before the session", desc: "We talk about what you want to keep or show, and what worries you. That conversation shapes the session more than any gear." },
  { n: "02", title: "Simple cues, not poses", desc: "I tell you what to do with your hands, where to look, how to move. You don't have to act or know how to pose: just follow easy directions." },
  { n: "03", title: "We review during the session", desc: "I show you the shots as we go. If something doesn't feel like you, we fix it right there, not when it's too late." },
  { n: "04", title: "Selection and delivery", desc: "You get images chosen for what they say about you or your brand, not a dump of every file for you to sort through." },
] as const;

export const faqEn = [
  { q: "Do you work with people or with businesses?", a: "Both, but differently. Personal and family sessions are about what you want to keep; brand work is about what your business needs to show." },
  { q: "Where do you work?", a: "Mainly Cancun and the Riviera Maya. For projects outside the area, we can talk it through." },
  { q: "How much does it cost?", a: "Each brand service shows its starting price (for example, product photos from $800 MXN or corporate portraits from $450 MXN). The exact total depends on what you need, and you see it in full in your quote, no surprises." },
  { q: "How long does delivery take?", a: "7 to 15 days, depending on the size of the project. If you need it sooner, rush delivery has a 30% surcharge." },
  { q: "How do we start?", a: "With a message. Tell me what you want to keep or show, and I'll reply myself, personally." },
] as const;

export const ctaMicroEn = "I reply myself, personally, within 24 hours. No pressure, no commitment.";

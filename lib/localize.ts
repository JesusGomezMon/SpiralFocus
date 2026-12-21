/** Une los datos del portafolio (español) con sus traducciones según el idioma. */
import { aboutEn, altsEn, categoriesEn, linesEn, servicesEn } from "./content-en";
import type { Lang } from "./i18n";
import { aboutText, categories, lines, metaForPhoto, photos, services, type CategoryId, type Line, type PortfolioPhoto, type Service } from "./portfolio";

export function lineInfo(lang: Lang, line: Line) {
  const base = lines[line];
  if (lang === "es") return base;
  // En inglés no hay páginas de campaña: cada línea lleva a su parte del portafolio.
  return { ...base, ...linesEn[line], href: `/en/portfolio?l=${line}` };
}

export function categoryName(lang: Lang, id: CategoryId) {
  return lang === "es" ? categories.find((c) => c.id === id)!.label : categoriesEn[id];
}

export function photoAlt(lang: Lang, p: PortfolioPhoto) {
  return lang === "es" ? p.alt : (altsEn[p.src] ?? p.alt);
}

export function localServices(lang: Lang): Service[] {
  return lang === "es" ? services : services.map((s) => ({ ...s, ...servicesEn[s.id] }));
}

export function about(lang: Lang) {
  return lang === "es" ? aboutText : aboutEn;
}

/** Fotos en el formato del visor, con textos en el idioma pedido. */
export function galleryItems(lang: Lang, list: PortfolioPhoto[] = photos, withCaption = true) {
  return list.map((p) => {
    const m = metaForPhoto(p);
    return { src: p.src, alt: photoAlt(lang, p), width: m.width, height: m.height, blurDataURL: m.blurDataURL, caption: withCaption ? categoryName(lang, p.category) : undefined };
  });
}

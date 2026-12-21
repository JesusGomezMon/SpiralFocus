/**
 * Videos destacados (3 a 6). Cada uno: archivo MP4 en public/video/ y una imagen de portada.
 * La sección aparece sola en el inicio y en el portafolio en cuanto haya al menos uno.
 * Ejemplo:
 * { id: "reel-lalos", title: { es: "Reel para Lalo's", en: "Reel for Lalo's" }, src: "/video/reel-lalos.mp4", poster: "/img/reel-lalos.webp", vertical: true }
 */
import type { L } from "./cases";

export type FeaturedVideo = { id: string; title: L; src: string; poster: string; vertical: boolean };

export const videos: FeaturedVideo[] = [];

"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Elementos de cuadrícula que aparecen uno tras otro. */
const ITEMS = ".sf-grid > *, .sf-card, .sf-masonry-item, [data-reveal-item]";
/** Bloques que aparecen completos. */
const BLOCKS = ".sf-section .sf-wrap, [data-reveal]";
/** Fotos enmarcadas que se descubren como telón (la de portada ya entra con su propia animación). */
const FRAMES = ".sf-section .sf-frame";

/**
 * Anima la página al hacer scroll. Las clases las agrega este componente por JS, así que sin JavaScript
 * (o con "reducir movimiento") todo se ve normal y nada queda oculto.
 *
 * Usa scroll + requestAnimationFrame en vez de IntersectionObserver a propósito: revela cualquier elemento
 * cuyo borde superior ya haya entrado (o pasado) el umbral, de modo que un scroll rápido nunca deja una
 * sección atascada en opacity 0. En el mismo cuadro mueve los adornos con `data-parallax` (profundidad).
 */
export default function RevealController() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("sf-js");

    const items = Array.from(document.querySelectorAll<HTMLElement>(ITEMS)).filter((el) => !el.classList.contains("is-visible"));
    const blocks = Array.from(document.querySelectorAll<HTMLElement>(BLOCKS)).filter((el) => !el.classList.contains("is-visible"));
    const frames = Array.from(document.querySelectorAll<HTMLElement>(FRAMES)).filter((el) => !el.classList.contains("is-visible"));
    const parallax = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));

    // Retraso escalonado según la posición dentro de su fila (máximo 3 por fila, para no hacer esperar).
    const byParent = new Map<Element | null, number>();
    for (const el of items) {
      const i = byParent.get(el.parentElement) ?? 0;
      byParent.set(el.parentElement, i + 1);
      el.style.setProperty("--sf-delay", `${(i % 3) * 110}ms`);
      el.classList.add("sf-reveal-item");
    }
    for (const el of blocks) el.classList.add("sf-reveal");
    for (const el of frames) el.classList.add("sf-reveal-frame");

    let pending = [...blocks, ...items, ...frames];
    let ticking = false;

    const frame = () => {
      ticking = false;
      const vh = window.innerHeight;
      const threshold = vh * 0.92;
      if (pending.length) {
        pending = pending.filter((el) => {
          if (el.getBoundingClientRect().top < threshold) {
            el.classList.add("is-visible");
            return false;
          }
          return true;
        });
      }
      for (const el of parallax) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const speed = Number(el.dataset.parallax) || 0;
        const offset = (r.top + r.height / 2 - vh / 2) * speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
      if (!pending.length && !parallax.length) stop();
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(frame);
      }
    };

    const stop = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };

    frame(); // pasada inicial: revela lo que ya está a la vista
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return stop;
  }, [pathname]);

  return null;
}

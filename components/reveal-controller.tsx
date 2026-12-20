"use client";

import { useEffect } from "react";

/**
 * Anima elementos al entrar en pantalla. La clase `sf-reveal` la agrega este
 * componente por JS, así que sin JavaScript todo se ve normal (no hay contenido oculto).
 *
 * Usa scroll + requestAnimationFrame en vez de IntersectionObserver a propósito:
 * revela cualquier elemento cuyo borde superior ya haya entrado (o pasado) el umbral,
 * de modo que un scroll rápido nunca deja una sección atascada en opacity 0.
 */
export default function RevealController() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let pending = Array.from(
      document.querySelectorAll<HTMLElement>(".sf-section .sf-wrap, .sf-masonry-item, [data-reveal]"),
    );
    if (pending.length === 0) return;

    for (const el of pending) el.classList.add("sf-reveal");

    let ticking = false;

    const check = () => {
      ticking = false;
      const threshold = window.innerHeight * 0.9;
      pending = pending.filter((el) => {
        if (el.getBoundingClientRect().top < threshold) {
          el.classList.add("is-visible");
          return false;
        }
        return true;
      });
      if (pending.length === 0) {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(check);
      }
    };

    check(); // pasada inicial: revela lo que ya está a la vista
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return null;
}

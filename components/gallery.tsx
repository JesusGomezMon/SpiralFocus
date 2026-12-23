"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { langFromPath, ui } from "@/lib/i18n";

export type GalleryItem = {
  src: string;
  alt: string;
  width: number;
  height: number;
  blurDataURL: string;
  caption?: string;
};

/**
 * Cuadrícula ordenada + visor a pantalla completa. En el visor se avanza con
 * las flechas del teclado, deslizando en el celular o con los botones; Esc cierra.
 */
export function Gallery({ items, sizes = "(max-width: 768px) 50vw, 33vw" }: { items: GalleryItem[]; sizes?: string }) {
  const t = ui[langFromPath(usePathname() || "/")].gallery;
  const [index, setIndex] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setIndex(null);
    openerRef.current?.focus();
  }, []);
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [index, close, step]);

  const current = index === null ? null : items[index];

  return (
    <>
      <div className="sf-grid">
        {items.map((item, i) => (
          <button
            aria-label={`${t.enlarge}: ${item.alt}`}
            className="sf-zoom group relative block cursor-zoom-in bg-[var(--line)]"
            key={item.src}
            onClick={(e) => {
              openerRef.current = e.currentTarget;
              setIndex(i);
            }}
            type="button"
          >
            <Image alt={item.alt} blurDataURL={item.blurDataURL} className="sf-photo" fill loading="lazy" placeholder="blur" quality={85} sizes={sizes} src={item.src} />
            {item.caption && (
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 text-left text-xs font-medium tracking-wide text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                {item.caption}
              </span>
            )}
          </button>
        ))}
      </div>

      {current && index !== null && createPortal(
        <div
          aria-label={t.viewer}
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#120c20]/96"
          onClick={close}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          role="dialog"
        >
          <figure className="relative h-[82dvh] w-[92vw]" onClick={(e) => e.stopPropagation()}>
            <Image
              alt={current.alt}
              blurDataURL={current.blurDataURL}
              className="object-contain"
              fill
              key={current.src}
              placeholder="blur"
              quality={90}
              sizes="92vw"
              src={current.src}
            />
            {/* Precarga la anterior y la siguiente: al pasar de foto ya están listas, sin espera ni pixeleado. */}
            {[items[(index + 1) % items.length], items[(index - 1 + items.length) % items.length]].map((n) => (
              <Image alt="" aria-hidden className="pointer-events-none invisible object-contain" fill key={`pre-${n.src}`} loading="eager" quality={90} sizes="92vw" src={n.src} />
            ))}
          </figure>

          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-xs tracking-[0.2em] text-white/70">
            {index + 1} / {items.length}
            {current.caption ? ` · ${current.caption}` : ""}
          </p>

          <button
            aria-label={t.close}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center text-white/80 hover:text-white"
            onClick={close}
            ref={closeRef}
            type="button"
          >
            <svg aria-hidden fill="none" height="24" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" width="24">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          {items.length > 1 && (
            <>
              <button
                aria-label={t.prev}
                className="absolute left-2 top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center text-white/70 hover:text-white sm:flex"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                type="button"
              >
                <svg aria-hidden fill="none" height="28" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" width="28">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                aria-label={t.next}
                className="absolute right-2 top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center text-white/70 hover:text-white sm:flex"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                type="button"
              >
                <svg aria-hidden fill="none" height="28" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" width="28">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}
        </div>,
        document.body,
      )}
    </>
  );
}

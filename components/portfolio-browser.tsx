"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { langFromPath, route, ui } from "@/lib/i18n";
import { Gallery, type GalleryItem } from "./gallery";

export type BrowserPhoto = { item: GalleryItem; line: string; category: string; categoryLabel: string };
type Opt = { id: string; label: string };

/**
 * Filtros del portafolio en el navegador: la página es estática y cambiar de
 * categoría no vuelve a pedir nada al servidor. La URL (?l= / ?c=) se conserva para compartir.
 */
export function PortfolioBrowser({ photos, lines, categories }: { photos: BrowserPhoto[]; lines: Opt[]; categories: (Opt & { line: string })[] }) {
  const params = useSearchParams();
  const lang = langFromPath(usePathname() || "/");
  const t = ui[lang].browser;
  const base = route(lang, "/portafolio");
  const category = categories.find((c) => c.id === params.get("c"));
  const line = category ? category.line : lines.find((l) => l.id === params.get("l"))?.id;

  const list = photos.filter((p) => (!line || p.line === line) && (!category || p.category === category.id));
  const items = list.map((p) => (category ? { ...p.item, caption: undefined } : { ...p.item, caption: p.categoryLabel }));
  const lineCats = categories.filter((c) => c.line === line && photos.some((p) => p.category === c.id));

  const chip = (href: string, label: string, current: boolean) => (
    <Link aria-current={current ? "true" : undefined} className="sf-chip" href={href} key={href} scroll={false}>
      {label}
    </Link>
  );

  return (
    <>
      <nav aria-label={t.lines} className="flex flex-wrap justify-center gap-2">
        {chip(base, t.all, !line)}
        {lines.map((l) => chip(`${base}?l=${l.id}`, l.label, line === l.id))}
      </nav>
      {line && (
        <nav aria-label={t.categories} className="mt-3 flex flex-wrap justify-center gap-2">
          {lineCats.map((c) => chip(`${base}?c=${c.id}`, c.label, category?.id === c.id))}
        </nav>
      )}
      <p className="mt-8 text-center text-sm text-[var(--muted)]">
        {items.length} {items.length === 1 ? t.one : t.many} · {t.hint}
      </p>
      <div className="mt-6">
        <Gallery items={items} key={`${line ?? "todo"}-${category?.id ?? ""}`} />
      </div>
    </>
  );
}

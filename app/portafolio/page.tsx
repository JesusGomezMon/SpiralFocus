import Link from "next/link";
import { Gallery } from "@/components/gallery";
import { ContactBand, PageIntro } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { categories, categoriesWithPhotos, lines, photosFor, toGalleryItems, type CategoryId, type Line } from "@/lib/portfolio";

export const metadata = {
  title: "Portafolio | Spiral Focus",
  description: "Fotografía gastronómica, de producto, espacios, eventos, retrato y parejas en Cancún y Riviera Maya.",
};

const lineKeys = Object.keys(lines) as Line[];

export default async function PortafolioPage({ searchParams }: { searchParams: Promise<{ l?: string; c?: string }> }) {
  const params = await searchParams;
  const category = categories.find((c) => c.id === params.c)?.id as CategoryId | undefined;
  const line = (category ? categories.find((c) => c.id === category)!.line : lineKeys.find((l) => l === params.l)) as Line | undefined;
  const items = toGalleryItems(photosFor({ line, category }), !category);

  const chip = (href: string, label: string, current: boolean) => (
    <Link aria-current={current ? "true" : undefined} className="sf-chip" href={href} key={href} scroll={false}>
      {label}
    </Link>
  );

  return (
    <div className="sf-shell">
      <SiteHeader />
      <main>
        <PageIntro em="en imágenes." icon="camera" kicker="Portafolio" lead="Mi trabajo" sub="Elige lo que buscas: así encuentras más rápido el tipo de imágenes que necesitas." />

        <section className="pb-24">
          <div className="sf-wrap">
            <nav aria-label="Líneas" className="flex flex-wrap justify-center gap-2">
              {chip("/portafolio", "Todo", !line)}
              {lineKeys.map((l) => chip(`/portafolio?l=${l}`, lines[l].label, line === l))}
            </nav>
            {line && (
              <nav aria-label="Categorías" className="mt-3 flex flex-wrap justify-center gap-2">
                {categoriesWithPhotos(line).map((c) => chip(`/portafolio?c=${c.id}`, c.label, category === c.id))}
              </nav>
            )}
            <p className="mt-8 text-center text-sm text-[var(--muted)]">
              {items.length} {items.length === 1 ? "fotografía" : "fotografías"} · toca una para verla en grande
            </p>
            <div className="mt-6">
              <Gallery items={items} />
            </div>
          </div>
        </section>
      </main>
      <ContactBand />
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

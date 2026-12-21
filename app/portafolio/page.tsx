import { Suspense } from "react";
import { Gallery } from "@/components/gallery";
import { PortfolioBrowser, type BrowserPhoto } from "@/components/portfolio-browser";
import { ContactBand, PageIntro } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { categories, categoryLabel, lines, photos, toGalleryItems, type Line } from "@/lib/portfolio";

export const metadata = {
  title: "Portafolio | Spiral Focus",
  description: "Fotografía gastronómica, de producto, espacios, eventos, retrato y parejas en Cancún y Riviera Maya.",
};

const lineKeys = Object.keys(lines) as Line[];

export default function PortafolioPage() {
  const browserPhotos: BrowserPhoto[] = photos.map((p) => ({
    item: toGalleryItems([p], false)[0],
    line: categories.find((c) => c.id === p.category)!.line,
    category: p.category,
    categoryLabel: categoryLabel(p.category),
  }));
  const lineOpts = lineKeys.map((l) => ({ id: l, label: lines[l].label }));
  const catOpts = categories.map(({ id, label, line }) => ({ id, label, line }));
  const fallback = toGalleryItems(photos, true);

  return (
    <div className="sf-shell">
      <SiteHeader />
      <main>
        <PageIntro em="en imágenes." icon="camera" kicker="Portafolio" lead="Mi trabajo" sub="Elige lo que buscas: así encuentras más rápido el tipo de imágenes que necesitas." />

        <section className="pb-24">
          <div className="sf-wrap">
            <Suspense fallback={<Gallery items={fallback} />}>
              <PortfolioBrowser categories={catOpts} lines={lineOpts} photos={browserPhotos} />
            </Suspense>
          </div>
        </section>
      </main>
      <ContactBand />
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

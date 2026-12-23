import { Suspense } from "react";
import { CaseCards } from "@/components/case-cards";
import { Gallery } from "@/components/gallery";
import { PortfolioBrowser, type BrowserPhoto } from "@/components/portfolio-browser";
import { ContactBand, PageIntro } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { VideoGrid } from "@/components/video-grid";
import { publishedCases } from "@/lib/cases";
import { ui, type Lang } from "@/lib/i18n";
import { categoryName, galleryItems, lineInfo } from "@/lib/localize";
import { categories, lines, photos, type Line } from "@/lib/portfolio";
import { videos } from "@/lib/videos";
import { Headline } from "@/components/brand-art";

const T = {
  es: { kicker: "Portafolio", lead: "Mi trabajo", em: "en imágenes.", sub: "Elige lo que buscas: así encuentras más rápido el tipo de imágenes que necesitas." },
  en: { kicker: "Portfolio", lead: "My work", em: "in pictures.", sub: "Pick what you're looking for to find the kind of images you need faster." },
} as const;

export function PortfolioView({ lang }: { lang: Lang }) {
  const t = T[lang];
  const u = ui[lang];
  const lineKeys = Object.keys(lines) as Line[];
  const browserPhotos: BrowserPhoto[] = photos.map((p) => ({
    item: galleryItems(lang, [p], false)[0],
    line: categories.find((c) => c.id === p.category)!.line,
    category: p.category,
    categoryLabel: categoryName(lang, p.category),
  }));
  const lineOpts = lineKeys.map((l) => ({ id: l, label: lineInfo(lang, l).label }));
  const catOpts = categories.map(({ id, line }) => ({ id, label: categoryName(lang, id), line }));
  const cases = publishedCases();

  return (
    <div className="sf-shell">
      <SiteHeader />
      <main>
        <PageIntro em={t.em} icon="camera" kicker={t.kicker} lead={t.lead} sub={t.sub} />

        <section className="pb-24">
          <div className="sf-wrap">
            <Suspense fallback={<Gallery items={galleryItems(lang)} />}>
              <PortfolioBrowser categories={catOpts} lines={lineOpts} photos={browserPhotos} />
            </Suspense>
          </div>
        </section>

        {cases.length > 0 && (
          <section className="sf-section sf-section-soft">
            <div className="sf-wrap">
              <p className="sf-eyebrow">{u.cases.eyebrow}</p>
              <h2 className="mt-4 max-w-2xl text-[clamp(2.2rem,5vw,3.6rem)]"><Headline text={u.cases.title} /></h2>
              <div className="mt-10">
                <CaseCards cases={cases} lang={lang} />
              </div>
            </div>
          </section>
        )}

        {videos.length > 0 && (
          <section className="sf-section sf-section-dark">
            <div className="sf-wrap">
              <p className="sf-eyebrow">{u.videos.eyebrow}</p>
              <h2 className="mt-4 max-w-2xl text-[clamp(2.2rem,5vw,3.6rem)]"><Headline text={u.videos.title} /></h2>
              <div className="mt-10">
                <VideoGrid lang={lang} list={videos} />
              </div>
            </div>
          </section>
        )}
      </main>
      <ContactBand lang={lang} />
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

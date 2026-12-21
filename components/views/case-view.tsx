import Link from "next/link";
import { Gallery } from "@/components/gallery";
import { ContactBand, PageIntro } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { waLink } from "@/lib/brand";
import { tx, type CaseStudy } from "@/lib/cases";
import { route, ui, type Lang } from "@/lib/i18n";
import { metaFor } from "@/lib/image-meta";

/** Caso de trabajo: objetivo, qué se produjo, galería y «Quiero algo similar». */
export function CaseView({ c, lang }: { c: CaseStudy; lang: Lang }) {
  const t = ui[lang].cases;
  const wa = tx(c.wa, lang);
  const items = c.photos.map((p) => {
    const m = metaFor(p.src);
    return { src: p.src, alt: tx(p.alt, lang), width: m.width, height: m.height, blurDataURL: m.blurDataURL };
  });
  return (
    <div className="sf-shell">
      <SiteHeader />
      <main>
        {!c.published && <p className="bg-[var(--amarillo)] py-2 text-center text-sm font-semibold text-[var(--violeta-hondo)]">{t.draft}</p>}
        <PageIntro em={c.client} icon="camera" kicker={`${tx(c.service, lang)} · ${tx(c.place, lang)}`} lead="" />

        <section className="pb-16">
          <div className="sf-wrap grid gap-10 md:grid-cols-2">
            <div>
              <p className="sf-eyebrow">{t.goal}</p>
              <p className="mt-4 text-lg text-[var(--tinta)]">{tx(c.goal, lang)}</p>
            </div>
            <div>
              <p className="sf-eyebrow">{t.content}</p>
              <ul className="mt-4 space-y-2">
                {c.content.map((x) => (
                  <li className="flex gap-3" key={x.es}>
                    <span aria-hidden className="font-bold text-[var(--naranja)]">✓</span>
                    <span>{tx(x, lang)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="pb-20">
          <div className="sf-wrap">
            <Gallery items={items} />
            <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
              <a className="sf-cta" href={waLink(wa)} rel="noreferrer" target="_blank">
                {t.similar}
              </a>
              <Link className="sf-cta sf-cta-ghost" href={route(lang, `/portafolio?c=${c.category}`)}>
                {t.back}
              </Link>
            </div>
          </div>
        </section>
      </main>
      <ContactBand lang={lang} waMessage={wa} />
      <SiteFooter />
      <WhatsAppFab message={wa} />
    </div>
  );
}

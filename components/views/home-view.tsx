import Link from "next/link";
import { BrandHero } from "@/components/brand-hero";
import { CaseCards } from "@/components/case-cards";
import { Gallery } from "@/components/gallery";
import { ContactBand, LineChooser, ServicesGrid } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { VideoGrid } from "@/components/video-grid";
import { testimonials } from "@/lib/brand";
import { publishedCases } from "@/lib/cases";
import { route, ui, type Lang } from "@/lib/i18n";
import { about, galleryItems } from "@/lib/localize";
import { photos } from "@/lib/portfolio";
import { videos } from "@/lib/videos";
import { Headline } from "@/components/brand-art";

const T = {
  es: {
    lead: "Fotografía y producción audiovisual",
    em: "en Cancún y Riviera Maya.",
    sub: "Creamos imágenes con identidad, intención y una estética cinematográfica.",
    seePortfolio: "Ver portafolio",
    chooser: { eyebrow: "¿Qué buscas?", title: "Dos maneras de trabajar juntos." },
    work: { eyebrow: "Trabajo seleccionado", title: "Imágenes reales, de personas y lugares reales.", all: "Ver portafolio completo →" },
    services: { eyebrow: "Servicios", title: "Lo que puedes contratar.", more: "Ver detalles →" },
    about: { eyebrow: "Sobre mí", cta: "Conóceme" },
    testimonials: { eyebrow: "Testimonios", title: "Lo que dicen mis clientes." },
  },
  en: {
    lead: "Photography and video production",
    em: "in Cancun and the Riviera Maya.",
    sub: "We create images with identity, intention and a cinematic look.",
    seePortfolio: "See portfolio",
    chooser: { eyebrow: "What are you looking for?", title: "Two ways to work together." },
    work: { eyebrow: "Selected work", title: "Real images of real people and places.", all: "See full portfolio →" },
    services: { eyebrow: "Services", title: "What you can book.", more: "See details →" },
    about: { eyebrow: "About", cta: "Get to know me" },
    testimonials: { eyebrow: "Testimonials", title: "What my clients say." },
  },
} as const;

export function HomeView({ lang }: { lang: Lang }) {
  const t = T[lang];
  const u = ui[lang];
  const featured = galleryItems(
    lang,
    photos.filter((p) => p.featured),
  );
  const ab = about(lang);
  const cases = publishedCases();

  return (
    <div className="sf-shell">
      <SiteHeader />

      <main>
        {/* 01 · Portada: una foto fuerte y poco texto */}
        <BrandHero em={t.em} eyebrow="Spiral Focus" icon="spiral" image="/img/DSC02449.webp" lead={t.lead} sub={t.sub}>
          <Link className="sf-cta" href={route(lang, "/portafolio")}>
            {t.seePortfolio}
          </Link>
          <Link className="sf-cta sf-cta-ghost" href={u.quoteHref}>
            {u.quote}
          </Link>
        </BrandHero>

        {/* 02 · Selección de cliente */}
        <section className="sf-section sf-section-dark" id="lineas">
          <div className="sf-wrap">
            <p className="sf-eyebrow">{t.chooser.eyebrow}</p>
            <h2 className="mt-4 max-w-3xl text-[clamp(2.2rem,5vw,3.6rem)]"><Headline text={t.chooser.title} /></h2>
            <div className="mt-12">
              <LineChooser lang={lang} />
            </div>
          </div>
        </section>

        {/* 03 · Trabajo seleccionado */}
        <section className="sf-section" id="trabajo">
          <div className="sf-wrap">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="sf-eyebrow">{t.work.eyebrow}</p>
                <h2 className="mt-4 max-w-2xl text-[clamp(2.2rem,5vw,3.6rem)]"><Headline text={t.work.title} /></h2>
              </div>
              <Link className="sf-cta sf-cta-ghost" href={route(lang, "/portafolio")}>
                {t.work.all}
              </Link>
            </div>
            <div className="mt-10">
              <Gallery items={featured} />
            </div>
          </div>
        </section>

        {/* 03b · Casos de trabajo y videos: aparecen solos cuando haya material publicado. */}
        {cases.length > 0 && (
          <section className="sf-section !pt-0">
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

        {/* 04 · Servicios */}
        <section className="sf-section sf-section-soft" id="servicios">
          <div className="sf-wrap">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="sf-eyebrow">{t.services.eyebrow}</p>
                <h2 className="mt-4 max-w-2xl text-[clamp(2.2rem,5vw,3.6rem)]"><Headline text={t.services.title} /></h2>
              </div>
              <Link className="sf-cta sf-cta-ghost" href={route(lang, "/servicios")}>
                {t.services.more}
              </Link>
            </div>
            <div className="mt-10">
              <ServicesGrid lang={lang} />
            </div>
          </div>
        </section>

        {/* 05 · Sobre mí */}
        <section className="sf-section sf-section-dark">
          <div className="sf-wrap max-w-3xl text-center">
            <p className="sf-eyebrow">{t.about.eyebrow}</p>
            <h2 className="mt-4 text-[clamp(2.2rem,5vw,3.6rem)]"><Headline text={ab.title} /></h2>
            {ab.body.map((p) => (
              <p className="mt-5 text-lg text-[var(--lila)]" key={p}>
                {p}
              </p>
            ))}
            <Link className="sf-cta mt-9" href={route(lang, "/sobre-mi")}>
              {t.about.cta}
            </Link>
          </div>
        </section>

        {/* 06 · Testimonios: solo reales; la sección aparece cuando existan. */}
        {testimonials.length > 0 && (
          <section className="sf-section">
            <div className="sf-wrap">
              <p className="sf-eyebrow">{t.testimonials.eyebrow}</p>
              <h2 className="mt-4 text-[clamp(2.2rem,5vw,3.6rem)]"><Headline text={t.testimonials.title} /></h2>
              <div className="mt-10 grid gap-5 md:grid-cols-3">
                {testimonials.map((tm) => (
                  <figure className="sf-card" key={tm.name}>
                    <blockquote className="sf-quote">&ldquo;{tm.quote}&rdquo;</blockquote>
                    <figcaption className="sf-label mt-6 text-[var(--naranja)]">
                      {tm.name} · {tm.context}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 07 · Contacto */}
      <ContactBand lang={lang} />

      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

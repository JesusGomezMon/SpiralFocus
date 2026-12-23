import { ContactBand, PageIntro } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { photographer, principles } from "@/lib/brand";
import { photographerEn, principlesEn } from "@/lib/content-en";
import type { Lang } from "@/lib/i18n";
import { about } from "@/lib/localize";
import { Headline } from "@/components/brand-art";

// PENDIENTE: retrato profesional de Jesús (trabajando o editorial). Va en la columna izquierda cuando exista.
export function AboutView({ lang }: { lang: Lang }) {
  const ab = about(lang);
  const ph = lang === "es" ? photographer : photographerEn;
  const pr = lang === "es" ? principles : principlesEn;
  return (
    <div className="sf-shell">
      <SiteHeader />
      <main>
        <PageIntro em="Jesús Gómez." icon="eye" kicker={lang === "es" ? "Sobre mí" : "About"} lead={lang === "es" ? "Soy" : "I'm"} sub={ab.body[0]} />

        <section className="pb-24">
          <div className="sf-wrap max-w-3xl">
            <p className="text-lg text-[var(--tinta)]">{ab.body[1]}</p>
          </div>
        </section>

        <section className="sf-section sf-section-dark">
          <div className="sf-wrap grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="sf-eyebrow">{ph.eyebrow}</p>
              <h2 className="mt-4 text-[clamp(2.2rem,5vw,3.4rem)]"><Headline text={ph.title} /></h2>
              <div className="mt-6 space-y-5 text-[var(--lila)]">
                {ph.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <div className="lg:col-span-7">
              {pr.map((x) => (
                <div className="grid gap-4 border-t border-[var(--line-dark)] py-6 md:grid-cols-[4rem_1fr]" key={x.num}>
                  <p className="sf-display text-3xl text-[var(--amarillo)]">{x.num}</p>
                  <p>{x.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <ContactBand lang={lang} />
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

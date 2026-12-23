import { Faq, ProcessSteps } from "@/components/blocks";
import { ContactBand, PageIntro, ServicesGrid } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { faqInicio, inicio, proceso } from "@/lib/brand";
import { faqEn, procesoEn, procesoIntroEn } from "@/lib/content-en";
import { ui, type Lang } from "@/lib/i18n";
import { lineInfo, localServices } from "@/lib/localize";
import { lines, type Line } from "@/lib/portfolio";
import { Headline } from "@/components/brand-art";

const T = {
  es: {
    kicker: "Servicios",
    lead: "Lo que puedes",
    em: "contratar.",
    sub: "Cada servicio explica qué recibes. Si no ves exactamente lo que necesitas, escríbeme y lo armamos a tu medida.",
    faqEyebrow: "Preguntas frecuentes",
    faqTitle: "Antes de escribir.",
  },
  en: {
    kicker: "Services",
    lead: "What you can",
    em: "book.",
    sub: "Each service explains what you get. If you don't see exactly what you need, message me and we'll tailor it to you.",
    faqEyebrow: "FAQ",
    faqTitle: "Before you write.",
  },
} as const;

export function ServicesView({ lang }: { lang: Lang }) {
  const t = T[lang];
  const u = ui[lang];
  const intro = lang === "es" ? inicio.proceso : procesoIntroEn;
  const all = localServices(lang);
  return (
    <div className="sf-shell">
      <SiteHeader />
      <main>
        <PageIntro em={t.em} icon="spiral" kicker={t.kicker} lead={t.lead} sub={t.sub} />

        {(Object.keys(lines) as Line[]).map((l, i) => (
          <section className={`sf-section ${i % 2 ? "bg-[var(--surface)]" : "!pt-4"}`} id={l} key={l}>
            <div className="sf-wrap">
              <h2 className="text-[clamp(2rem,4.5vw,3.2rem)]">{lineInfo(lang, l).label}</h2>
              <p className="mt-3 max-w-2xl text-[var(--muted)]">{lineInfo(lang, l).pitch}</p>
              <div className="mt-10">
                <ServicesGrid detailed lang={lang} list={all.filter((s) => s.line === l)} />
              </div>
            </div>
          </section>
        ))}

        <section className="sf-section !pt-0" id="tiempos">
          <div className="sf-wrap">
            <div className="sf-card max-w-3xl" data-reveal>
              <h2 className="text-[clamp(1.6rem,3.5vw,2.2rem)]">{u.terms.title}</h2>
              <ul className="mt-5 space-y-2">
                {u.terms.items.map((it) => (
                  <li className="flex gap-3" key={it}>
                    <span aria-hidden className="font-bold text-[var(--naranja)]">✓</span>
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-[var(--muted)]">{u.terms.note}</p>
            </div>
          </div>
        </section>

        <section className="sf-section sf-section-dark" id="proceso">
          <div className="sf-wrap">
            <p className="sf-eyebrow">{intro.eyebrow}</p>
            <h2 className="mt-4 max-w-3xl text-[clamp(2.2rem,5vw,3.4rem)]"><Headline text={intro.title} /></h2>
            <p className="mt-6 max-w-2xl text-[var(--lila)]">{intro.intro}</p>
            <ProcessSteps steps={lang === "es" ? proceso : procesoEn} />
          </div>
        </section>

        <section className="sf-section" id="faq">
          <div className="sf-wrap grid gap-14 lg:grid-cols-2">
            <div>
              <p className="sf-eyebrow">{t.faqEyebrow}</p>
              <h2 className="mt-4 text-[clamp(2.2rem,5vw,3.4rem)]"><Headline text={t.faqTitle} /></h2>
            </div>
            <Faq items={lang === "es" ? faqInicio : faqEn} />
          </div>
        </section>
      </main>
      <ContactBand lang={lang} />
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

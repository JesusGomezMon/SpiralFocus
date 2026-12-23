import { splitHeadline, Headline } from "@/components/brand-art";
import { BrandHero } from "@/components/brand-hero";
import Link from "next/link";
import { ContactSection, Faq, ProcessSteps } from "@/components/blocks";
import { Gallery } from "@/components/gallery";
import { ServicesGrid } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { faqPersonas, personas, proceso } from "@/lib/brand";
import { photosFor, services, toGalleryItems } from "@/lib/portfolio";

const heroSrc = "/img/danny.webp";

export const metadata = {
  title: "Para ti | Spiral Focus",
  description: "Conservar una etapa antes de que cambie: imágenes de personas y familias en las que de verdad te reconoces, sin poses rígidas.",
};

export default function PersonasPage() {
  return (
    <div className="sf-shell">
      <SiteHeader />

      <main>
        {/* Portada tipográfica con foto enmarcada */}
        <BrandHero {...splitHeadline(personas.hero.title)} eyebrow={personas.hero.eyebrow} icon="eye" image={heroSrc} sub={personas.hero.sub}>
          <a className="sf-cta" href="#contacto">
            {personas.hero.cta}
          </a>
        </BrandHero>

        {/* Miedos reconocidos + respuesta */}
        <section className="sf-section">
          <div className="sf-wrap">
            <h2 className="max-w-3xl text-[clamp(2.2rem,5vw,3.4rem)]"><Headline text={personas.fearsTitle} /></h2>
            <div className="mt-14 grid gap-5 md:grid-cols-2">
              {personas.fears.map((f) => (
                <div className="sf-card" data-reveal key={f.fear}>
                  <p className="sf-quote font-semibold text-[var(--naranja)]">{f.fear}</p>
                  <p className="mt-4 text-[var(--muted)]">{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Proceso como respuesta a esos miedos */}
        <section className="sf-section sf-section-dark">
          <div className="sf-wrap">
            <p className="sf-eyebrow">El proceso</p>
            <h2 className="mt-5 max-w-3xl text-[clamp(2.2rem,5vw,3.4rem)]"><Headline text={personas.processNote} /></h2>
            <ProcessSteps steps={proceso} />
          </div>
        </section>

        {/* Trabajo y servicios de esta línea */}
        <section className="sf-section sf-section-soft" id="trabajo">
          <div className="sf-wrap">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="sf-eyebrow">Trabajo</p>
                <h2 className="mt-4 max-w-2xl text-[clamp(2.2rem,5vw,3.4rem)]"><Headline text="Sesiones que cuentan historias." /></h2>
              </div>
              <Link className="sf-cta sf-cta-ghost" href="/portafolio?l=personas">
                Ver más en el portafolio →
              </Link>
            </div>
            <div className="mt-10">
              <Gallery items={toGalleryItems(photosFor({ line: "personas" }).slice(0, 9))} />
            </div>
            <h3 className="mt-20 text-[clamp(1.8rem,4vw,2.6rem)]">Servicios</h3>
            <div className="mt-8">
              <ServicesGrid detailed list={services.filter((s) => s.line === "personas")} />
            </div>
          </div>
        </section>

        {/* Preguntas frecuentes de personas */}
        <section className="sf-section">
          <div className="sf-wrap grid gap-16 lg:grid-cols-2">
            <div>
              <p className="sf-eyebrow">Preguntas</p>
              <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.4rem)]"><Headline text="Lo que suelen preguntarme." /></h2>
            </div>
            <Faq items={faqPersonas} />
          </div>
        </section>
      </main>

      <ContactSection
        body="Cuéntame qué etapa quieres conservar y de quién. Me importa de verdad lo tuyo, no cerrar rápido: primero platicamos, y cuando te sientas cómodo, apartamos tu fecha sin prisa. Te respondo yo, en persona, en menos de 24 horas."
        ctaLabel="Apartemos tu sesión"
        eyebrow="Hablemos"
        title="Reservemos tu sesión, sin prisa."
        topicPlaceholder="¿Qué etapa quieres conservar?"
        waMessage="Hola, me gustaría conservar una etapa importante. Te cuento de quién y de qué se trata:"
      />

      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

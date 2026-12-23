import { splitHeadline, Headline } from "@/components/brand-art";
import { BrandHero } from "@/components/brand-hero";
import Link from "next/link";
import { ContactSection, Faq, ProcessSteps } from "@/components/blocks";
import { Gallery } from "@/components/gallery";
import { ServicesGrid } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { empresas, faqEmpresas } from "@/lib/brand";
import { photosFor, services, toGalleryItems } from "@/lib/portfolio";

const heroSrc = "/img/edificios.webp";

export const metadata = {
  title: "Para tu empresa | Spiral Focus",
  description: "Convertimos el trabajo real de tu empresa en imágenes que tus clientes puedan reconocer y creer.",
};

export default function EmpresasPage() {
  return (
    <div className="sf-shell">
      <SiteHeader />

      <main>
        {/* Portada tipográfica con foto enmarcada */}
        <BrandHero {...splitHeadline(empresas.hero.title)} eyebrow={empresas.hero.eyebrow} icon="camera" image={heroSrc} sub={empresas.hero.sub}>
          <a className="sf-cta" href="#contacto">
            {empresas.hero.cta}
          </a>
        </BrandHero>

        {/* El problema */}
        <section className="sf-section">
          <div className="sf-wrap max-w-3xl">
            <p className="sf-eyebrow">{empresas.problem.eyebrow}</p>
            <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.4rem)]"><Headline text={empresas.problem.title} /></h2>
            <p className="mt-6 text-[var(--muted)]">{empresas.problem.body}</p>
          </div>
        </section>

        {/* La propuesta */}
        <section className="sf-section sf-section-dark">
          <div className="sf-wrap max-w-3xl">
            <p className="sf-eyebrow">{empresas.proposal.eyebrow}</p>
            <p className="sf-display mt-6 text-[clamp(2rem,4.5vw,3.2rem)]">{empresas.proposal.statement}</p>
            <p className="mt-6 text-[var(--lila)]">{empresas.proposal.detail}</p>
          </div>
        </section>

        {/* IA vs. fotografía real */}
        <section className="sf-section">
          <div className="sf-wrap max-w-3xl">
            <p className="sf-eyebrow">{empresas.iaVsReal.eyebrow}</p>
            <p className="mt-6 text-[var(--muted)]">{empresas.iaVsReal.legit}</p>
            <div className="sf-card my-10 border-l-8 !border-l-[var(--amarillo)]">
              <p className="sf-display text-2xl text-[var(--violeta)] md:text-3xl">
                Una imagen generada puede representar una idea.
              </p>
              <p className="sf-display mt-2 text-2xl text-[var(--naranja)] md:text-3xl">
                Una fotografía puede demostrar una realidad.
              </p>
            </div>
            <p className="text-[var(--muted)]">{empresas.iaVsReal.body}</p>
          </div>
        </section>

        {/* Proceso empresas */}
        <section className="sf-section sf-section-dark">
          <div className="sf-wrap">
            <p className="sf-eyebrow">{empresas.procesoIntro.eyebrow}</p>
            <h2 className="mt-5 max-w-3xl text-[clamp(2.2rem,5vw,3.4rem)]"><Headline text={empresas.procesoIntro.title} /></h2>
            <ProcessSteps steps={empresas.proceso} />
          </div>
        </section>

        {/* Trabajo y servicios de esta línea */}
        <section className="sf-section sf-section-soft" id="trabajo">
          <div className="sf-wrap">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="sf-eyebrow">Trabajo</p>
                <h2 className="mt-4 max-w-2xl text-[clamp(2.2rem,5vw,3.4rem)]"><Headline text="Negocios que se ven como son." /></h2>
              </div>
              <Link className="sf-cta sf-cta-ghost" href="/portafolio?l=marcas">
                Ver más en el portafolio →
              </Link>
            </div>
            <div className="mt-10">
              <Gallery items={toGalleryItems(photosFor({ line: "marcas" }).slice(0, 9))} />
            </div>
            <h3 className="mt-20 text-[clamp(1.8rem,4vw,2.6rem)]">Servicios</h3>
            <div className="mt-8">
              <ServicesGrid detailed list={services.filter((s) => s.line === "marcas")} />
            </div>
          </div>
        </section>

        {/* Preguntas frecuentes de empresas */}
        <section className="sf-section">
          <div className="sf-wrap grid gap-16 lg:grid-cols-2">
            <div>
              <p className="sf-eyebrow">Preguntas</p>
              <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.4rem)]"><Headline text="Lo que suelen preguntar las marcas." /></h2>
            </div>
            <Faq items={faqEmpresas} />
          </div>
        </section>
      </main>

      <ContactSection
        body="Dime qué hace tu marca y qué sientes que no se está viendo. Reviso tu caso con calma y te digo con honestidad qué haría; si encaja, reservamos una primera sesión. No busco venderte: busco que tus imágenes por fin te representen. Te respondo yo, en persona."
        ctaLabel="Reservemos una llamada"
        eyebrow="Hablemos"
        title="Cuéntame de tu empresa. Me interesa, en serio."
        topicPlaceholder="¿Qué necesita mostrar tu marca?"
        waMessage="Hola, me gustaría platicar sobre las imágenes de mi empresa. Te cuento qué hacemos y qué siento que no se está viendo:"
      />

      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

import Link from "next/link";
import { BrandHero } from "@/components/brand-hero";
import { Gallery } from "@/components/gallery";
import { ContactBand, LineChooser, ServicesGrid } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { testimonials } from "@/lib/brand";
import { aboutText, photos, toGalleryItems } from "@/lib/portfolio";

const featured = toGalleryItems(photos.filter((p) => p.featured));

export default function HomePage() {
  return (
    <div className="sf-shell">
      <SiteHeader />

      <main>
        {/* 01 · Portada: una foto fuerte y poco texto */}
        <BrandHero
          em="en Cancún y Riviera Maya."
          eyebrow="Spiral Focus"
          icon="spiral"
          image="/img/DSC02449.webp"
          lead="Fotografía y producción audiovisual"
          sub="Creamos imágenes con identidad, intención y una estética cinematográfica."
        >
          <Link className="sf-cta" href="/portafolio">
            Ver portafolio
          </Link>
          <Link className="sf-cta sf-cta-ghost" href="/cotiza">
            Cotizar proyecto
          </Link>
        </BrandHero>

        {/* 02 · Selección de cliente */}
        <section className="sf-section sf-section-dark" id="lineas">
          <div className="sf-wrap">
            <p className="sf-eyebrow">¿Qué buscas?</p>
            <h2 className="mt-4 max-w-3xl text-[clamp(2.2rem,5vw,3.6rem)]">Dos maneras de trabajar juntos.</h2>
            <div className="mt-12">
              <LineChooser />
            </div>
          </div>
        </section>

        {/* 03 · Trabajo seleccionado */}
        <section className="sf-section" id="trabajo">
          <div className="sf-wrap">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="sf-eyebrow">Trabajo seleccionado</p>
                <h2 className="mt-4 max-w-2xl text-[clamp(2.2rem,5vw,3.6rem)]">Imágenes reales, de personas y lugares reales.</h2>
              </div>
              <Link className="sf-cta sf-cta-ghost" href="/portafolio">
                Ver portafolio completo →
              </Link>
            </div>
            <div className="mt-10">
              <Gallery items={featured} />
            </div>
          </div>
        </section>

        {/* 04 · Servicios */}
        <section className="sf-section bg-[var(--surface)]" id="servicios">
          <div className="sf-wrap">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="sf-eyebrow">Servicios</p>
                <h2 className="mt-4 max-w-2xl text-[clamp(2.2rem,5vw,3.6rem)]">Lo que puedes contratar.</h2>
              </div>
              <Link className="sf-cta sf-cta-ghost" href="/servicios">
                Ver detalles →
              </Link>
            </div>
            <div className="mt-10">
              <ServicesGrid />
            </div>
          </div>
        </section>

        {/* 05 · Sobre mí */}
        <section className="sf-section sf-section-dark">
          <div className="sf-wrap max-w-3xl text-center">
            <p className="sf-eyebrow">Sobre mí</p>
            <h2 className="mt-4 text-[clamp(2.2rem,5vw,3.6rem)]">{aboutText.title}</h2>
            {aboutText.body.map((p) => (
              <p className="mt-5 text-lg text-[var(--lila)]" key={p}>
                {p}
              </p>
            ))}
            <Link className="sf-cta mt-9" href="/sobre-mi">
              Conóceme
            </Link>
          </div>
        </section>

        {/* 06 · Testimonios: solo reales; la sección aparece cuando existan. */}
        {testimonials.length > 0 && (
          <section className="sf-section">
            <div className="sf-wrap">
              <p className="sf-eyebrow">Testimonios</p>
              <h2 className="mt-4 text-[clamp(2.2rem,5vw,3.6rem)]">Lo que dicen mis clientes.</h2>
              <div className="mt-10 grid gap-5 md:grid-cols-3">
                {testimonials.map((t) => (
                  <figure className="sf-card" key={t.name}>
                    <blockquote className="sf-quote">&ldquo;{t.quote}&rdquo;</blockquote>
                    <figcaption className="sf-label mt-6 text-[var(--naranja)]">
                      {t.name} · {t.context}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 07 · Contacto */}
      <ContactBand />

      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

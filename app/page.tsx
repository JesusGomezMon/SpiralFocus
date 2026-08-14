import Image from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { ContactSection, Faq, ProcessSteps } from "@/components/blocks";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import {
  caseStudies,
  comparison,
  ctaBand,
  diagnosis,
  faqExtra,
  faqInicio,
  gallery,
  heroImage,
  heroMeta,
  inicio,
  INSTAGRAM,
  notForYou,
  phrases,
  photographer,
  principles,
  proceso,
  testimonials,
  waLink,
  type GalleryPhoto,
} from "@/lib/brand";
import { metaFor } from "@/lib/image-meta";

const gallerySizes = "(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw";
const instagramUrl = `https://instagram.com/${INSTAGRAM}`;

type GalleryCell =
  | { type: "photo"; photo: GalleryPhoto }
  | { type: "quote" }
  | { type: "reserve" };

/** Recorre la galería en orden y la reparte en un flujo masonry, respetando la orientación real de cada foto. */
const galleryCells: GalleryCell[] = gallery.map((item) =>
  item.kind === "photo"
    ? { type: "photo", photo: item }
    : item.variant === "quote"
      ? { type: "quote" }
      : { type: "reserve" },
);

function GalleryImage({ orient, src }: { src: string; orient: GalleryPhoto["orient"] }) {
  const photo = metaFor(src);
  return (
    <figure className="sf-gallery-photo overflow-hidden">
      <Image
        alt=""
        blurDataURL={photo.blurDataURL}
        className="sf-gallery-img"
        data-orient={orient}
        height={photo.height}
        loading="lazy"
        placeholder="blur"
        quality={90}
        sizes={gallerySizes}
        src={src}
        width={photo.width}
      />
    </figure>
  );
}

function GalleryCellContent({ cell }: { cell: GalleryCell }) {
  if (cell.type === "photo") {
    return <GalleryImage orient={cell.photo.orient} src={cell.photo.src} />;
  }
  if (cell.type === "quote") {
    return (
      <div className="sf-gallery-quote relative overflow-hidden">
        <Image
          alt=""
          blurDataURL={metaFor("/img/faro.webp").blurDataURL}
          className="sf-photo object-cover object-center"
          fill
          loading="lazy"
          placeholder="blur"
          quality={90}
          sizes={gallerySizes}
          src="/img/faro.webp"
        />
        <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--negro)_68%,transparent)]" />
        <div className="sf-gallery-accent relative z-10 h-full border-0 bg-transparent">
          <LogoMark className="mb-4 h-10 w-10 opacity-90" />
          <div aria-hidden className="sf-rule-dorado mb-6" />
          <p className="sf-quote sf-quote-accent text-[var(--crema)]">&ldquo;{phrases[0]}&rdquo;</p>
        </div>
      </div>
    );
  }
  return (
    <div className="sf-gallery-accent min-h-[14rem]">
      <p className="sf-eyebrow">Trabajo reciente</p>
      <p className="sf-display mt-4 text-2xl text-[var(--crema)]">{phrases[1]}</p>
      <a className="sf-cta mt-8 w-fit" href="#contacto">
        Hablemos
      </a>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="sf-shell">
      <SiteHeader />

      <main>
        {/* 1 · Hero con la idea central + strip de datos */}
        <section className="relative min-h-[100dvh] overflow-hidden">
          <Image alt="" className="sf-photo sf-hero-image object-cover" fill priority quality={90} sizes="100vw" src={heroImage} />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--negro)] via-[var(--negro)]/55 to-[var(--negro)]/20" />
          <div className="sf-hero-in sf-wrap relative z-10 flex min-h-[100dvh] flex-col justify-end pb-16 pt-28">
            <p className="sf-eyebrow text-[var(--terracota)]">{inicio.hero.eyebrow}</p>
            <div aria-hidden className="sf-rule-dorado mt-5" />
            <h1 className="sf-display mt-5 max-w-4xl text-[clamp(2.5rem,7vw,5rem)] leading-[1.05] text-[var(--crema)]">
              {inicio.hero.titleLead} <em className="text-[var(--terracota)]">{inicio.hero.titleEm}</em>
            </h1>
            <p className="mt-6 max-w-2xl text-[0.9375rem] font-normal leading-relaxed text-[var(--arena)]">{inicio.hero.sub}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a className="sf-cta" href="#caminos">
                {inicio.hero.cta}
              </a>
              <a className="sf-cta sf-cta-ghost !border-[var(--crema)] !text-[var(--crema)]" href="#trabajo">
                Ver trabajo
              </a>
            </div>
            <dl className="mt-12 flex flex-wrap gap-x-12 gap-y-5">
              {heroMeta.map((m) => (
                <div key={m.label}>
                  <dt className="sf-label text-[var(--dorado)]">{m.label}</dt>
                  <dd className="mt-1.5 text-sm text-[var(--crema)]">{m.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 2 · Diagnóstico — dolores nombrados */}
        <section className="sf-section" id="diagnostico">
          <div className="sf-wrap">
            <p className="sf-eyebrow">{diagnosis.eyebrow}</p>
            <h2 className="sf-display mt-5 max-w-2xl text-4xl md:text-5xl">{diagnosis.title}</h2>
            <div className="mt-16 grid gap-x-14 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {diagnosis.problems.map((p) => (
                <article key={p.title}>
                  <h3 className="sf-display text-2xl text-[var(--terracota)]">{p.title}</h3>
                  <p className="mt-3 text-[var(--muted)]">{p.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3 · Dos caminos: personas / empresas */}
        <section className="sf-section sf-section-dark" id="caminos">
          <div className="sf-wrap">
            <p className="sf-eyebrow">{inicio.caminos.eyebrow}</p>
            <h2 className="sf-display mt-5 text-4xl text-[var(--crema)]">{inicio.caminos.title}</h2>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {[inicio.caminos.personas, inicio.caminos.empresas].map((path) => (
                <Link
                  className="group flex flex-col border border-[color-mix(in_srgb,var(--dorado)_45%,var(--negro))] bg-[color-mix(in_srgb,var(--dorado)_8%,var(--negro))] p-8 transition duration-300 hover:-translate-y-1 hover:border-[var(--terracota)]"
                  href={path.href}
                  key={path.href}
                >
                  <p className="sf-label text-[var(--dorado)]">{path.label}</p>
                  <h3 className="sf-display mt-4 text-3xl text-[var(--crema)]">{path.title}</h3>
                  <p className="mt-4 text-[var(--arena)]">{path.desc}</p>
                  <span className="sf-cta mt-8 w-fit">{path.cta}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 4 · Esto no es para ti si... (autoexclusión) */}
        <section className="sf-section">
          <div className="sf-wrap grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="sf-eyebrow">{notForYou.eyebrow}</p>
              <h2 className="sf-display mt-5 text-4xl md:text-5xl">{notForYou.title}</h2>
              <p className="mt-6 text-[var(--muted)]">{notForYou.subtitle}</p>
            </div>
            <ul className="space-y-4 lg:col-span-7">
              {notForYou.items.map((item) => (
                <li className="flex gap-4 border-b border-[var(--line)] pb-4 text-[var(--text)]" key={item}>
                  <span aria-hidden className="mt-1 text-[var(--dorado)]">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 5 · Por qué trabajo así + principios */}
        <section className="sf-section sf-section-dark">
          <div className="sf-wrap grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="sf-eyebrow">{photographer.eyebrow}</p>
              <h2 className="sf-display mt-5 text-4xl text-[var(--crema)] md:text-5xl">{photographer.title}</h2>
              <div className="mt-6 space-y-5 text-[var(--arena)]">
                {photographer.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <div className="lg:col-span-7">
              {principles.map((pr) => (
                <div className="grid gap-4 border-t border-[#3a342f] py-6 md:grid-cols-[4rem_1fr]" key={pr.num}>
                  <p className="sf-display text-2xl italic text-[var(--terracota)]">{pr.num}</p>
                  <p className="text-[var(--crema)]">{pr.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6 · Tabla comparativa */}
        <section className="sf-section">
          <div className="sf-wrap">
            <p className="sf-eyebrow">{comparison.eyebrow}</p>
            <h2 className="sf-display mt-5 max-w-2xl text-4xl md:text-5xl">{comparison.title}</h2>
            <div className="mt-14 border-t border-[color-mix(in_srgb,var(--dorado)_28%,transparent)]">
              <div className="hidden py-5 sm:grid sm:grid-cols-[minmax(0,10rem)_1fr_1fr] sm:gap-10">
                <div />
                <p className="sf-label text-[var(--muted)]">{comparison.colA}</p>
                <p className="sf-label text-[var(--terracota)]">{comparison.colB}</p>
              </div>
              {comparison.rows.map((row) => (
                <div
                  className="grid gap-2 border-t border-[color-mix(in_srgb,var(--dorado)_16%,transparent)] py-7 sm:grid-cols-[minmax(0,10rem)_1fr_1fr] sm:gap-10"
                  key={row.category}
                >
                  <p className="sf-label text-[var(--text)]">{row.category}</p>
                  <p className="text-[var(--muted)]">
                    <span className="sf-label mb-1 block text-[var(--muted)] sm:hidden">{comparison.colA}</span>
                    {row.volumen}
                  </p>
                  <p className="text-[var(--text)]">
                    <span className="sf-label mb-1 block text-[var(--terracota)] sm:hidden">{comparison.colB}</span>
                    {row.spiral}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7 · Banda de CTA */}
        <section className="sf-section bg-[var(--surface)]">
          <div className="sf-wrap max-w-3xl text-center" data-reveal>
            <div aria-hidden className="sf-rule-dorado mx-auto" />
            <h2 className="sf-display mt-7 text-3xl leading-snug md:text-[2.75rem]">{ctaBand.title}</h2>
            <p className="mx-auto mt-6 max-w-2xl text-[var(--muted)]">{ctaBand.text}</p>
            <a
              className="sf-cta mt-10"
              href={waLink("Hola, quiero empezar una conversación con Spiral Focus.")}
              rel="noreferrer"
              target="_blank"
            >
              {ctaBand.button}
            </a>
            <p className="mt-4 text-xs tracking-wide text-[var(--muted)]">{ctaBand.note}</p>
          </div>
        </section>

        {/* Portafolio visual (trabajo real) — COLLAGE INTACTO */}
        <section className="sf-section sf-section-dark" id="trabajo">
          <div className="sf-wrap mb-10">
            <p className="sf-eyebrow">Trabajo</p>
            <h2 className="sf-display mt-5 text-4xl">Imágenes reales, de personas y lugares reales.</h2>
            <a
              className="mt-6 inline-flex items-center gap-2 text-sm text-[var(--dorado)] transition-colors hover:text-[var(--terracota)]"
              href={instagramUrl}
              rel="noreferrer"
              target="_blank"
            >
              <span className="sf-label">Más trabajo en Instagram</span>
              <span aria-hidden>→</span>
            </a>
          </div>
          <div className="sf-masonry">
            {galleryCells.map((cell, i) => (
              <div className="sf-masonry-item" key={i}>
                <GalleryCellContent cell={cell} />
              </div>
            ))}
          </div>
        </section>

        {/* 8 · Proceso general */}
        <section className="sf-section sf-section-dark" id="proceso">
          <div className="sf-wrap">
            <p className="sf-eyebrow">{inicio.proceso.eyebrow}</p>
            <h2 className="sf-display mt-5 text-4xl">{inicio.proceso.title}</h2>
            <p className="mt-6 max-w-2xl text-[var(--arena)]">{inicio.proceso.intro}</p>
            <ProcessSteps steps={proceso} />
          </div>
        </section>

        {/* 9 · Casos */}
        {/* PENDIENTE: casos/historias reales de clientes (con nombre y contexto). No fabricar. */}
        <section className="sf-section" id="casos">
          <div className="sf-wrap max-w-3xl">
            <p className="sf-eyebrow">Casos</p>
            <h2 className="sf-display mt-5 text-4xl">Historias de clientes.</h2>
            {caseStudies.length > 0 ? (
              <div className="mt-8 space-y-6">
                {caseStudies.map((c) => (
                  <article className="border border-[var(--line)] p-6" key={c.title}>
                    <h3 className="sf-display text-2xl">{c.title}</h3>
                    <p className="mt-3 text-[var(--muted)]">{c.summary}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-[var(--muted)]">
                Estoy documentando casos reales de clientes. Aquí irán, con nombre y contexto, cuando el material lo permita. No invento historias para llenar el espacio.
              </p>
            )}
          </div>
        </section>

        {/* 10 · Testimonios */}
        {/* PENDIENTE: testimonios reales con arco (miedo antes → qué pasó → qué se reconoció al final). No fabricar. */}
        <section className="sf-section sf-section-dark">
          <div className="sf-wrap max-w-3xl">
            <p className="sf-eyebrow">Testimonios</p>
            <h2 className="sf-display mt-5 text-4xl text-[var(--crema)]">Lo que dicen quienes ya lo vivieron.</h2>
            {testimonials.length > 0 ? (
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {testimonials.map((t) => (
                  <figure className="border border-[#3a342f] p-6" key={t.name}>
                    <blockquote className="sf-quote text-[var(--crema)]">&ldquo;{t.quote}&rdquo;</blockquote>
                    <figcaption className="sf-label mt-6 text-[var(--arena)]">{t.name} · {t.context}</figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-[var(--arena)]">
                Prefiero no poner frases sueltas. Cuando tenga testimonios reales, de personas dispuestas a contar qué sentían antes y qué reconocieron al final, irán aquí, con su nombre.
              </p>
            )}
          </div>
        </section>

        {/* 11 · Preguntas frecuentes */}
        <section className="sf-section" id="faq">
          <div className="sf-wrap grid gap-16 lg:grid-cols-2">
            <div>
              <p className="sf-eyebrow">Preguntas</p>
              <h2 className="sf-display mt-5 text-4xl">Antes de escribir.</h2>
              <p className="mt-6 text-[var(--muted)]">{faqExtra.stillAsking}</p>
              <a
                className="sf-cta mt-4"
                href={waLink("Hola, tengo una duda para Spiral Focus:")}
                rel="noreferrer"
                target="_blank"
              >
                {faqExtra.stillAskingCta}
              </a>
            </div>
            <Faq items={faqInicio} />
          </div>
        </section>
      </main>

      {/* 12 · Llamado a conversación */}
      <ContactSection
        body={inicio.contacto.body}
        ctaLabel="Reservemos una primera charla"
        eyebrow={inicio.contacto.eyebrow}
        title={inicio.contacto.title}
        topicPlaceholder="¿Qué quieres conservar o mostrar?"
        waMessage="Hola, me gustaría platicar contigo sobre unas imágenes. Te cuento lo que traigo en mente:"
      />

      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

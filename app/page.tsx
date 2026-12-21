import Image from "next/image";
import Link from "next/link";
import { BrandIcon, DecorBlob, DecorSun, MarkLast, Signature } from "@/components/brand-art";
import { BrandHero } from "@/components/brand-hero";
import { ContactSection, Faq, ProcessSteps } from "@/components/blocks";
import { LogoMark } from "@/components/logo";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import {
  caseStudies,
  comparison,
  ctaBand,
  diagnosis,
  faqExtra,
  faqInicio,
  gallery,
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

/** Tres fotos reales justo debajo de la portada, inclinadas como impresas. */
const heroStrip = [
  { src: "/img/pareja.webp", tilt: "-rotate-3" },
  { src: "/img/DSC02862.webp", tilt: "rotate-2 sm:-translate-y-6" },
  { src: "/img/barbershop.webp", tilt: "-rotate-1" },
] as const;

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
        <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--violeta-hondo)_72%,transparent)]" />
        <div className="relative z-10 flex h-full flex-col justify-center p-[clamp(1.25rem,3vw,2rem)]">
          <LogoMark className="mb-5 h-11 w-11" />
          <p className="sf-quote sf-quote-accent text-[var(--crema)]">&ldquo;{phrases[0]}&rdquo;</p>
        </div>
      </div>
    );
  }
  return (
    <div className="sf-gallery-accent min-h-[14rem]">
      <p className="sf-eyebrow">Trabajo reciente</p>
      <p className="sf-display mt-4 text-3xl">{phrases[1]}</p>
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
        {/* 1 · Portada tipográfica */}
        <BrandHero em={inicio.hero.titleEm} eyebrow={inicio.hero.eyebrow} icon="spiral" lead={inicio.hero.titleLead} sub={inicio.hero.sub}>
          <a className="sf-cta" href="#caminos">
            {inicio.hero.cta}
          </a>
          <a className="sf-cta sf-cta-ghost" href="#trabajo">
            Ver trabajo
          </a>
        </BrandHero>

        {/* 1b · Tira de fotos + datos clave */}
        <section className="pb-20">
          <div className="sf-wrap">
            <div className="grid grid-cols-3 gap-3 sm:gap-6">
              {heroStrip.map((p) => (
                <div className={`sf-frame aspect-[4/5] !rounded-2xl !shadow-[8px_8px_0_var(--amarillo)] ${p.tilt}`} key={p.src}>
                  <Image
                    alt=""
                    blurDataURL={metaFor(p.src).blurDataURL}
                    className="sf-photo"
                    fill
                    placeholder="blur"
                    quality={85}
                    sizes="33vw"
                    src={p.src}
                  />
                </div>
              ))}
            </div>
            <dl className="mt-16 grid gap-6 text-center sm:grid-cols-3">
              {heroMeta.map((m) => (
                <div key={m.label}>
                  <dt className="sf-label text-[var(--naranja)]">{m.label}</dt>
                  <dd className="mt-1.5 font-semibold text-[var(--violeta)]">{m.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 2 · Diagnóstico — dolores nombrados */}
        <section className="sf-section bg-[var(--surface)]" id="diagnostico">
          <div className="sf-wrap">
            <div className="max-w-3xl">
              <p className="sf-eyebrow">{diagnosis.eyebrow}</p>
              <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.6rem)]">
                <MarkLast text={diagnosis.title} />
              </h2>
            </div>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {diagnosis.problems.map((p, i) => (
                <article className="sf-card" data-reveal key={p.title}>
                  <p className="sf-display text-4xl text-[var(--amarillo)]">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-3 text-2xl text-[var(--naranja)]">{p.title}</h3>
                  <p className="mt-3 text-[var(--muted)]">{p.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3 · Dos caminos: personas / empresas */}
        <section className="sf-section sf-section-dark overflow-hidden" id="caminos">
          <div className="sf-wrap relative z-10">
            <p className="sf-eyebrow">{inicio.caminos.eyebrow}</p>
            <h2 className="mt-5 max-w-3xl text-[clamp(2.2rem,5vw,3.6rem)]">{inicio.caminos.title}</h2>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {[
                { ...inicio.caminos.personas, icon: "eye" as const },
                { ...inicio.caminos.empresas, icon: "camera" as const },
              ].map((path) => (
                <Link
                  className="group flex flex-col rounded-[1.75rem] bg-[var(--crema)] p-8 text-[var(--tinta)] transition duration-300 [--heading:var(--violeta)] [--cta-bg:var(--violeta)] [--cta-fg:var(--crema)] hover:-translate-y-1.5 hover:shadow-[10px_10px_0_var(--amarillo)]"
                  href={path.href}
                  key={path.href}
                >
                  <BrandIcon className="!w-14" name={path.icon} />
                  <p className="sf-label mt-5 text-[var(--naranja)]">{path.label}</p>
                  <h3 className="mt-3 text-[2rem]">{path.title}</h3>
                  <p className="mt-4 text-[var(--gris)]">{path.desc}</p>
                  <span className="sf-cta mt-8 w-fit">{path.cta} →</span>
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
              <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.4rem)]">{notForYou.title}</h2>
              <p className="mt-6 text-[var(--muted)]">{notForYou.subtitle}</p>
            </div>
            <ul className="space-y-3 lg:col-span-7">
              {notForYou.items.map((item) => (
                <li className="flex items-start gap-4 rounded-2xl border-2 border-[var(--line)] bg-[var(--surface)] px-5 py-4" key={item}>
                  <span aria-hidden className="mt-0.5 font-bold text-[var(--naranja)]">✕</span>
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
              <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.4rem)]">{photographer.title}</h2>
              <div className="mt-6 space-y-5 text-[var(--lila)]">
                {photographer.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <div className="lg:col-span-7">
              {principles.map((pr) => (
                <div className="grid gap-4 border-t border-[var(--line-dark)] py-6 md:grid-cols-[4rem_1fr]" key={pr.num}>
                  <p className="sf-display text-3xl text-[var(--amarillo)]">{pr.num}</p>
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
            <h2 className="mt-5 max-w-3xl text-[clamp(2.2rem,5vw,3.4rem)]">{comparison.title}</h2>
            <div className="sf-card mt-12 !p-0">
              <div className="hidden px-8 py-5 sm:grid sm:grid-cols-[minmax(0,10rem)_1fr_1fr] sm:gap-10">
                <div />
                <p className="sf-label text-[var(--muted)]">{comparison.colA}</p>
                <p className="sf-label text-[var(--naranja)]">{comparison.colB}</p>
              </div>
              {comparison.rows.map((row) => (
                <div
                  className="grid gap-2 border-t-2 border-[var(--line)] px-6 py-6 sm:grid-cols-[minmax(0,10rem)_1fr_1fr] sm:gap-10 sm:px-8"
                  key={row.category}
                >
                  <p className="sf-label text-[var(--violeta)]">{row.category}</p>
                  <p className="text-[var(--muted)]">
                    <span className="sf-label mb-1 block text-[var(--muted)] sm:hidden">{comparison.colA}</span>
                    {row.volumen}
                  </p>
                  <p className="font-medium text-[var(--tinta)]">
                    <span className="sf-label mb-1 block text-[var(--naranja)] sm:hidden">{comparison.colB}</span>
                    {row.spiral}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7 · Banda de CTA, como la última lámina del carrusel */}
        <section className="sf-section relative isolate overflow-hidden bg-[var(--surface)]">
          <DecorSun />
          <DecorBlob />
          <div className="sf-wrap relative z-10 max-w-3xl text-center" data-reveal>
            <BrandIcon className="mx-auto" name="camera" />
            <h2 className="mt-6 text-[clamp(2.2rem,5.5vw,3.8rem)]">
              <MarkLast text={ctaBand.title} />
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-[var(--tinta)]">{ctaBand.text}</p>
            <a
              className="sf-cta mt-10"
              href={waLink("Hola, quiero empezar una conversación con Spiral Focus.")}
              rel="noreferrer"
              target="_blank"
            >
              {ctaBand.button}
            </a>
            <p className="mt-4 text-xs tracking-wide text-[var(--muted)]">{ctaBand.note}</p>
            <Signature className="mt-14 text-[var(--violeta)]" motto="Haz que tu primera impresión cuente" />
          </div>
        </section>

        {/* Portafolio visual (trabajo real) */}
        <section className="sf-section sf-section-dark" id="trabajo">
          <div className="sf-wrap mb-10">
            <p className="sf-eyebrow">Trabajo</p>
            <h2 className="mt-5 max-w-3xl text-[clamp(2.2rem,5vw,3.6rem)]">Imágenes reales, de personas y lugares reales.</h2>
            <a className="sf-cta mt-8" href={instagramUrl} rel="noreferrer" target="_blank">
              Más trabajo en Instagram →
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
        <section className="sf-section" id="proceso">
          <div className="sf-wrap">
            <p className="sf-eyebrow">{inicio.proceso.eyebrow}</p>
            <h2 className="mt-5 max-w-3xl text-[clamp(2.2rem,5vw,3.4rem)]">{inicio.proceso.title}</h2>
            <p className="mt-6 max-w-2xl text-[var(--muted)]">{inicio.proceso.intro}</p>
            <ProcessSteps steps={proceso} />
          </div>
        </section>

        {/* 9 · Casos */}
        {/* PENDIENTE: casos/historias reales de clientes (con nombre y contexto). No fabricar. */}
        <section className="sf-section bg-[var(--surface)]" id="casos">
          <div className="sf-wrap max-w-3xl">
            <p className="sf-eyebrow">Casos</p>
            <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.4rem)]">Historias de clientes.</h2>
            {caseStudies.length > 0 ? (
              <div className="mt-8 space-y-6">
                {caseStudies.map((c) => (
                  <article className="sf-card" key={c.title}>
                    <h3 className="text-2xl">{c.title}</h3>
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
            <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.4rem)]">Lo que dicen quienes ya lo vivieron.</h2>
            {testimonials.length > 0 ? (
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {testimonials.map((t) => (
                  <figure className="sf-card" key={t.name}>
                    <blockquote className="sf-quote">&ldquo;{t.quote}&rdquo;</blockquote>
                    <figcaption className="sf-label mt-6 text-[var(--lila)]">
                      {t.name} · {t.context}
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-[var(--lila)]">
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
              <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.4rem)]">Antes de escribir.</h2>
              <p className="mt-6 text-[var(--muted)]">{faqExtra.stillAsking}</p>
              <a className="sf-cta mt-6" href={waLink("Hola, tengo una duda para Spiral Focus:")} rel="noreferrer" target="_blank">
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

import Image from "next/image";
import Link from "next/link";
import { BrandIcon, DecorBlob, DecorSun, MarkLast, Signature } from "@/components/brand-art";
import { EMAIL, INSTAGRAM, waLink } from "@/lib/brand";
import { metaFor } from "@/lib/image-meta";
import { lines, services, type Line, type Service } from "@/lib/portfolio";

/** Encabezado corto de página interior, con el lenguaje de los carruseles. */
export function PageIntro({
  kicker,
  lead,
  em,
  sub,
  icon = "spiral",
}: {
  kicker: string;
  lead: string;
  em: string;
  sub?: string;
  icon?: "spiral" | "eye" | "camera" | "chat";
}) {
  return (
    <section className="relative isolate overflow-hidden pb-14 pt-16 md:pb-20 md:pt-20">
      <DecorSun className="!w-[clamp(9rem,18vw,15rem)]" />
      <div className="sf-wrap relative z-10 sf-hero-in max-w-4xl text-center">
        <BrandIcon className="mx-auto" name={icon} />
        <p className="sf-eyebrow mt-5">{kicker}</p>
        <h1 className="mt-4 text-[clamp(2.6rem,6.4vw,4.8rem)]">
          <span className="sf-tone-violeta">{lead}</span> <span className="sf-tone-naranja"><MarkLast text={em} /></span>
        </h1>
        {sub && <p className="mx-auto mt-6 max-w-2xl text-lg text-[var(--tinta)]">{sub}</p>}
      </div>
    </section>
  );
}

/** Dos accesos grandes con foto: Marcas y negocios / Sesiones personales. */
export function LineChooser() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {(Object.keys(lines) as Line[]).map((key) => {
        const l = lines[key];
        return (
          <Link
            className="group flex flex-col overflow-hidden rounded-[1.75rem] bg-[var(--crema)] text-[var(--tinta)] transition duration-300 [--cta-bg:var(--violeta)] [--cta-fg:var(--crema)] [--heading:var(--violeta)] hover:-translate-y-1.5 hover:shadow-[10px_10px_0_var(--amarillo)]"
            href={l.href}
            key={key}
          >
            <div className="sf-zoom relative aspect-[4/3] overflow-hidden">
              <Image
                alt=""
                blurDataURL={metaFor(l.cover).blurDataURL}
                className="sf-photo"
                fill
                placeholder="blur"
                quality={85}
                sizes="(max-width: 768px) 92vw, 46vw"
                src={l.cover}
              />
            </div>
            <div className="p-7 md:p-8">
              <h3 className="text-[2rem] md:text-[2.4rem]">{l.label}</h3>
              <p className="mt-3 text-[var(--gris)]">{l.pitch}</p>
              <span className="sf-cta mt-6 w-fit">{l.cta} →</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

const serviceIcon: Record<string, "camera" | "eye" | "spiral" | "chat"> = {
  comercial: "camera",
  producto: "eye",
  reels: "spiral",
  mensual: "chat",
  eventos: "camera",
  personales: "eye",
};

/** Tarjetas de servicio, cada una con su botón de cotización por WhatsApp. */
export function ServicesGrid({ list = services, detailed = false }: { list?: Service[]; detailed?: boolean }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((s) => (
        <article className="sf-card flex flex-col" data-reveal id={s.id} key={s.id}>
          <BrandIcon className="!w-12" name={serviceIcon[s.id] ?? "spiral"} />
          <p className="sf-label mt-4 text-[var(--naranja)]">{lines[s.line].label}</p>
          <h3 className="mt-2 text-[1.75rem]">{s.title}</h3>
          <p className="mt-3 text-[var(--muted)]">{s.summary}</p>
          {detailed && (
            <ul className="mt-5 space-y-2 text-sm">
              {s.deliverables.map((d) => (
                <li className="flex gap-3" key={d}>
                  <span aria-hidden className="font-bold text-[var(--naranja)]">✓</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
            <a className="sf-cta !px-5 !py-2.5" href={waLink(s.wa)} rel="noreferrer" target="_blank">
              Cotizar
            </a>
            {s.category && (
              <Link className="text-sm font-semibold text-[var(--violeta)] underline decoration-[var(--amarillo)] decoration-2 underline-offset-4" href={`/portafolio?c=${s.category}`}>
                Ver trabajo
              </Link>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

/** Cierre de página: contacto siempre a la mano, como la última lámina del carrusel. */
export function ContactBand({ waMessage = "Hola, quiero cotizar un proyecto con Spiral Focus." }: { waMessage?: string }) {
  return (
    <section className="sf-section relative isolate overflow-hidden bg-[var(--surface)]" id="contacto">
      <DecorSun />
      <DecorBlob />
      <div className="sf-wrap relative z-10 max-w-3xl text-center" data-reveal>
        <BrandIcon className="mx-auto" name="chat" />
        <h2 className="mt-6 text-[clamp(2.4rem,6vw,4rem)]">
          <span className="sf-tone-violeta block">Hagamos realidad</span>
          <span className="sf-tone-naranja block">
            <MarkLast text="tu próximo proyecto." />
          </span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-[var(--tinta)]">Cuéntame qué tienes en mente y preparemos una propuesta para ti.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a className="sf-cta" href={waLink(waMessage)} rel="noreferrer" target="_blank">
            Hablar por WhatsApp
          </a>
          <Link className="sf-cta sf-cta-ghost" href="/cotiza">
            Solicitar cotización
          </Link>
        </div>
        <p className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-[var(--gris)]">
          <a className="hover:text-[var(--naranja)]" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <a className="hover:text-[var(--naranja)]" href={`https://instagram.com/${INSTAGRAM}`} rel="noreferrer" target="_blank">
            Instagram
          </a>
          <span>Cancún · Riviera Maya</span>
        </p>
        <Signature className="mt-12 text-[var(--violeta)]" motto="Haz que tu primera impresión cuente" />
      </div>
    </section>
  );
}

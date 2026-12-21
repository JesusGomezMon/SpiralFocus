import Image from "next/image";
import Link from "next/link";
import { tx, type CaseStudy } from "@/lib/cases";
import type { Lang } from "@/lib/i18n";
import { metaFor } from "@/lib/image-meta";

export function caseHref(lang: Lang, slug: string) {
  return lang === "en" ? `/en/portfolio/${slug}` : `/portafolio/${slug}`;
}

/** Tarjetas de casos de trabajo: portada grande, cliente y servicio. */
export function CaseCards({ cases, lang }: { cases: CaseStudy[]; lang: Lang }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {cases.map((c) => (
        <Link
          className="group flex flex-col overflow-hidden rounded-[1.75rem] bg-[var(--surface)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[10px_10px_0_var(--amarillo)]"
          href={caseHref(lang, c.slug)}
          key={c.slug}
        >
          <div className="sf-zoom relative aspect-[4/3] overflow-hidden">
            <Image alt="" blurDataURL={metaFor(c.cover).blurDataURL} className="sf-photo" fill placeholder="blur" quality={70} sizes="(max-width: 768px) 92vw, 46vw" src={c.cover} />
          </div>
          <div className="p-7">
            <p className="sf-label text-[var(--naranja)]">
              {tx(c.service, lang)} · {tx(c.place, lang)}
              {!c.published && " · BORRADOR"}
            </p>
            <h3 className="mt-2 text-[2rem]">{c.client}</h3>
          </div>
        </Link>
      ))}
    </div>
  );
}

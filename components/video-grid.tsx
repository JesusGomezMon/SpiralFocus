"use client";

import Image from "next/image";
import { useState } from "react";
import { tx } from "@/lib/cases";
import { ui, type Lang } from "@/lib/i18n";
import type { FeaturedVideo } from "@/lib/videos";

/**
 * Videos propios (sin reproductores de terceros: la política de seguridad no permite iframes).
 * Solo se descarga el video al tocar «Reproducir».
 */
export function VideoGrid({ list, lang }: { list: FeaturedVideo[]; lang: Lang }) {
  const [playing, setPlaying] = useState<string | null>(null);
  const t = ui[lang].videos;
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {list.map((v) => (
        <figure className="overflow-hidden rounded-2xl bg-black" key={v.id}>
          <div className={`relative ${v.vertical ? "aspect-[9/16]" : "aspect-video"}`}>
            {playing === v.id ? (
              <video autoPlay className="absolute inset-0 h-full w-full object-cover" controls playsInline poster={v.poster} src={v.src} />
            ) : (
              <button aria-label={`${t.play}: ${tx(v.title, lang)}`} className="group absolute inset-0" onClick={() => setPlaying(v.id)} type="button">
                <Image alt="" className="object-cover" fill quality={70} sizes="(max-width: 768px) 50vw, 33vw" src={v.poster} />
                <span className="absolute inset-0 grid place-items-center bg-black/25 transition group-hover:bg-black/10">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-[var(--amarillo)] text-[var(--violeta-hondo)] shadow-lg">
                    <svg aria-hidden fill="currentColor" height="26" viewBox="0 0 24 24" width="26">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                </span>
              </button>
            )}
          </div>
          <figcaption className="px-4 py-3 text-sm font-medium text-[var(--crema)]">{tx(v.title, lang)}</figcaption>
        </figure>
      ))}
    </div>
  );
}

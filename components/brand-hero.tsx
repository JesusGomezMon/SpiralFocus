import Image from "next/image";
import type { ReactNode } from "react";
import { BrandIcon, CornerLabels, DecorBlob, DecorSun, MarkLast } from "@/components/brand-art";
import { metaFor } from "@/lib/image-meta";

/**
 * Portada tipográfica al estilo de los carruseles: crema, titular condensado
 * en dos tonos (morado / naranja con subrayado a mano) y manchas en las esquinas.
 * Con `image`, el titular va a la izquierda y la foto enmarcada a la derecha.
 */
export function BrandHero({
  eyebrow,
  lead,
  em,
  sub,
  icon = "spiral",
  image,
  children,
}: {
  eyebrow: string;
  lead: string;
  em: string;
  sub: string;
  icon?: "spiral" | "eye" | "camera";
  image?: string;
  children?: ReactNode;
}) {
  const centered = !image;
  return (
    <section className="relative isolate overflow-hidden">
      <DecorSun />
      <DecorBlob />
      {centered && <CornerLabels />}
      <div
        className={`sf-wrap relative z-10 grid items-center gap-10 pb-20 pt-8 md:min-h-[calc(100dvh-5rem)] md:gap-14 md:pb-24 md:pt-16 ${
          centered ? "" : "md:grid-cols-[1.1fr_0.9fr]"
        }`}
      >
        <div className={`sf-hero-in ${centered ? "mx-auto max-w-4xl text-center" : ""}`}>
          <BrandIcon className={centered ? "mx-auto" : ""} name={icon} />
          <p className="sf-eyebrow mt-6">{eyebrow}</p>
          <h1 className="mt-5 text-[clamp(2.5rem,6.6vw,5.2rem)]">
            <span className="sf-tone-violeta block">{lead}</span> <span className="sf-tone-naranja block"><MarkLast text={em} /></span>
          </h1>
          <p className={`mt-7 max-w-2xl text-[1.05rem] leading-relaxed text-[var(--tinta)] md:text-lg ${centered ? "mx-auto" : ""}`}>{sub}</p>
          {children && <div className={`mt-10 flex flex-wrap gap-3 ${centered ? "justify-center" : ""}`}>{children}</div>}
        </div>
        {image && (
          <div className="sf-hero-in relative order-first mx-auto w-full max-w-md md:order-none md:max-w-none">
            <div className="sf-frame aspect-[4/3] rotate-[1.5deg] md:aspect-[4/5]">
              <div className="sf-parallax-photo" data-parallax="-0.07">
                <Image
                  alt=""
                  blurDataURL={metaFor(image).blurDataURL}
                  className="sf-photo sf-hero-image"
                  fetchPriority="high"
                  fill
                  placeholder="blur"
                  preload
                  quality={90}
                  sizes="(max-width: 768px) 92vw, (max-width: 1280px) 42vw, 540px"
                  src={image}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

import type { ReactNode } from "react";

/* Piezas gráficas de la marca, tomadas del lenguaje de los carruseles de Instagram. */

/** Subrayado amarillo dibujado a mano bajo una palabra. */
export function Mark({ children }: { children: ReactNode }) {
  return (
    <span className="sf-mark">
      {children}
      <svg aria-hidden preserveAspectRatio="none" viewBox="0 0 200 14">
        <path d="M3 9 C 40 3, 90 4, 120 6 S 175 10, 197 5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="5" />
      </svg>
    </span>
  );
}

/** Pone el subrayado a mano en la última palabra de una frase ("…sean tuyas." → tuyas). */
export function MarkLast({ text }: { text: string }) {
  const match = text.match(/^(.*\s)?(\S+?)([.,!?…:;]*)$/u);
  if (!match) return <>{text}</>;
  const [, head = "", word, tail] = match;
  return (
    <>
      {head}
      <Mark>{word}</Mark>
      {tail}
    </>
  );
}

/**
 * Constelación de esquina superior izquierda: un círculo amarillo grande, un aro naranja, un punto morado
 * y un arco punteado (un trozo de espiral). Cada pieza flota a su ritmo y el conjunto se mueve un poco
 * más lento que la página al hacer scroll, para dar profundidad.
 */
export function DecorSun({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden className={`sf-decor sf-decor-sun ${className}`} data-parallax="0.18" fill="none" viewBox="0 0 300 300">
      <g className="sf-float sf-float-a">
        <circle cx="128" cy="128" fill="var(--amarillo)" r="104" />
      </g>
      <g className="sf-float sf-float-b">
        <circle cx="236" cy="214" r="30" stroke="var(--naranja)" strokeWidth="3" />
      </g>
      <g className="sf-float sf-float-c">
        <circle cx="196" cy="270" fill="var(--violeta)" r="8" />
      </g>
      <path
        className="sf-dots"
        d="M28 262 C 70 290, 150 296, 200 250 S 286 120, 276 40"
        stroke="var(--violeta)"
        strokeDasharray="0.1 11"
        strokeLinecap="round"
        strokeWidth="4"
      />
    </svg>
  );
}

/** Constelación de esquina inferior derecha, en espejo: círculo grande, aro, punto y arco punteado. */
export function DecorBlob({ className = "", tone = "violeta" }: { className?: string; tone?: "violeta" | "amarillo" }) {
  const big = tone === "violeta" ? "var(--violeta)" : "var(--amarillo)";
  const ring = tone === "violeta" ? "var(--amarillo)" : "var(--violeta)";
  return (
    <svg aria-hidden className={`sf-decor sf-decor-blob ${className}`} data-parallax="-0.12" fill="none" viewBox="0 0 320 320">
      <g className="sf-float sf-float-b">
        <circle cx="200" cy="200" fill={big} r="118" />
      </g>
      <g className="sf-float sf-float-a">
        <circle cx="64" cy="96" r="26" stroke={ring} strokeWidth="3" />
      </g>
      <g className="sf-float sf-float-c">
        <circle cx="118" cy="44" fill="var(--naranja)" r="9" />
      </g>
      <path
        className="sf-dots"
        d="M14 220 C 40 150, 120 96, 220 70 S 300 60, 314 64"
        stroke={ring}
        strokeDasharray="0.1 11"
        strokeLinecap="round"
        strokeWidth="4"
      />
    </svg>
  );
}

/** Tres puntos que respiran: separador pequeño entre bloques de texto. */
export function Dots({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`sf-dots-trio ${className}`}>
      <i />
      <i />
      <i />
    </span>
  );
}

type IconName = "spiral" | "eye" | "camera" | "chat";

/** Íconos de trazo, con rayitos encima, como en los carruseles. */
export function BrandIcon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden className={`sf-icon ${className}`} fill="none" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 80 80">
      <g className="sf-rays" strokeWidth="3.5">
        <path d="M40 4 L 38 14" stroke="var(--violeta)" />
        <path d="M24 9 L 29 17" stroke="var(--amarillo)" />
        <path d="M56 9 L 51 17" stroke="var(--amarillo)" />
      </g>
      <g stroke="var(--naranja)" strokeWidth="4">
        {name === "spiral" && (
          <path d="M42 50 c -3 2 -7 0 -7 -4 c 0 -5 6 -8 11 -6 c 6 3 7 11 2 16 c -6 6 -18 4 -21 -5 c -4 -11 5 -21 16 -21 c 12 0 20 10 18 22 c -2 12 -14 19 -26 16" />
        )}
        {name === "eye" && (
          <>
            <path d="M10 50 C 22 32, 58 32, 70 50 C 58 68, 22 68, 10 50 Z" />
            <circle cx="40" cy="50" r="9" />
            <circle cx="40" cy="50" fill="var(--naranja)" r="2.5" stroke="none" />
          </>
        )}
        {name === "camera" && (
          <>
            <path d="M14 34 h 12 l 5 -7 h 18 l 5 7 h 12 a 4 4 0 0 1 4 4 v 26 a 4 4 0 0 1 -4 4 h -52 a 4 4 0 0 1 -4 -4 v -26 a 4 4 0 0 1 4 -4 Z" />
            <circle cx="40" cy="50" r="10" />
          </>
        )}
        {name === "chat" && <path d="M16 30 h 48 a 4 4 0 0 1 4 4 v 24 a 4 4 0 0 1 -4 4 h -30 l -12 9 v -9 h -6 a 4 4 0 0 1 -4 -4 v -24 a 4 4 0 0 1 4 -4 Z" />}
      </g>
    </svg>
  );
}

/** Etiquetas diminutas en las esquinas (IMAGEN · IDEAS · IMPACTO). */
export function CornerLabels({ className = "" }: { className?: string }) {
  return (
    <>
      <p aria-hidden className={`sf-corner absolute right-[clamp(1.25rem,4vw,2.5rem)] top-24 z-10 hidden sm:block ${className}`}>
        Imagen
        <br />
        Ideas
        <br />
        Impacto
      </p>
      <p aria-hidden className={`sf-corner absolute bottom-10 left-[clamp(1.25rem,4vw,2.5rem)] z-10 hidden sm:block ${className}`}>
        Personas
        <br />
        Marcas
        <br />
        Historias
      </p>
    </>
  );
}

/** Firma centrada: raya, SPIRAL FOCUS y lema. */
export function Signature({ motto = "Enfoca lo que importa", className = "" }: { motto?: string; className?: string }) {
  return (
    <div className={`text-center ${className}`}>
      <div aria-hidden className="sf-rule-dorado mx-auto" />
      <p className="mt-4 text-[0.8rem] font-semibold uppercase tracking-[0.42em]">Spiral Focus</p>
      <p className="mt-1.5 text-[0.62rem] font-medium uppercase tracking-[0.32em] opacity-75">{motto}</p>
    </div>
  );
}

/** Parte un titular en dos tonos: por la primera oración, o por la mitad si es una sola. */
export function splitHeadline(text: string): { lead: string; em: string } {
  const sentence = text.match(/^(.+?[.!?])\s+(.+)$/u);
  if (sentence) return { lead: sentence[1], em: sentence[2] };
  const words = text.split(" ");
  const cut = Math.ceil(words.length / 2);
  return { lead: words.slice(0, cut).join(" "), em: words.slice(cut).join(" ") };
}

/**
 * Titular de sección en dos tonos, como el de la portada: la primera parte en morado y el remate en naranja
 * con el subrayado a mano, que se dibuja cuando la sección entra en pantalla.
 * Corta por la primera oración; si no hay, por la primera coma; si tampoco, a la mitad.
 */
export function Headline({ text }: { text: string }) {
  const comma = text.match(/^([^.!?]+?,)\s+(.+)$/u);
  const { lead, em } = /[.!?]\s/u.test(text) || !comma ? splitHeadline(text) : { lead: comma[1], em: comma[2] };
  return (
    <>
      <span className="sf-tone-violeta">{lead}</span>{" "}
      <span className="sf-tone-naranja">
        <MarkLast text={em} />
      </span>
    </>
  );
}

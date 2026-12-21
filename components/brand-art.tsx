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

/** Sol amarillo con arco morado (esquina superior izquierda). */
export function DecorSun({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden className={`sf-decor sf-decor-sun ${className}`} fill="none" viewBox="0 0 300 300">
      <circle cx="140" cy="140" fill="var(--amarillo)" r="120" />
      <path d="M40 290 C 120 280, 260 230, 290 40" stroke="var(--violeta)" strokeLinecap="round" strokeWidth="3" />
    </svg>
  );
}

/** Mancha morada con trazo amarillo (esquina inferior derecha). */
export function DecorBlob({ className = "", tone = "violeta" }: { className?: string; tone?: "violeta" | "amarillo" }) {
  const fill = tone === "violeta" ? "var(--violeta)" : "var(--amarillo)";
  const stroke = tone === "violeta" ? "var(--amarillo)" : "var(--violeta)";
  return (
    <svg aria-hidden className={`sf-decor sf-decor-blob ${className}`} fill="none" viewBox="0 0 320 320">
      <path
        d="M120 40 C 175 10, 250 30, 290 90 C 330 150, 320 260, 260 300 C 200 340, 80 330, 40 270 C 0 210, 20 150, 60 110 C 80 90, 95 55, 120 40 Z"
        fill={fill}
      />
      <path d="M10 200 C 60 120, 170 90, 310 130" stroke={stroke} strokeLinecap="round" strokeWidth="3" />
    </svg>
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

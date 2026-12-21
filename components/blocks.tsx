"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useState } from "react";
import { ctaMicro, waLink } from "@/lib/brand";
import { submitContactForm, type ContactFormState } from "@/lib/crm/public-actions";

/** Microcopy humano junto a los CTA (sin urgencia artificial). */
export function CtaMicro({ className = "" }: { className?: string }) {
  return <p className={`mt-4 text-xs leading-relaxed tracking-wide text-[var(--muted)] ${className}`}>{ctaMicro}</p>;
}

/** Pasos de proceso numerados — concreto, sin tecnicismos. */
export function ProcessSteps({ steps }: { steps: readonly { n: string; title: string; desc: string }[] }) {
  return (
    <div className="mt-12">
      {steps.map((s) => (
        <div className="grid gap-4 border-t-2 border-[var(--line)] py-7 md:grid-cols-[5rem_1fr]" key={s.n}>
          <p className="sf-display sf-num text-4xl">{s.n}</p>
          <div>
            <h3 className="text-2xl md:text-[1.7rem]">{s.title}</h3>
            <p className="mt-2 text-[var(--muted)]">{s.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Preguntas frecuentes. */
export function Faq({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <div className="sf-faq divide-y-2 divide-[var(--line)] border-t-2 border-[var(--line)]">
      {items.map((c) => (
        <details className="group py-5" key={c.q}>
          <summary className="cursor-pointer">{c.q}</summary>
          <p className="mt-3">{c.a}</p>
        </details>
      ))}
    </div>
  );
}

const inputCls = "sf-field";

/** Sección de contacto + formulario que llega al CRM. Compartida por las tres rutas. */
export function ContactSection({
  id = "contacto",
  eyebrow,
  title,
  body,
  ctaLabel,
  waMessage,
  topicPlaceholder,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  body: string;
  ctaLabel: string;
  waMessage: string;
  topicPlaceholder: string;
}) {
  const pathname = usePathname();
  const [startedAt] = useState(() => Date.now());
  const [state, formAction, pending] = useActionState<ContactFormState, FormData>(submitContactForm, { status: "idle" });

  return (
    <section className="sf-section sf-section-dark" id={id}>
      <div className="sf-wrap grid gap-12 lg:grid-cols-2">
        <div>
          <p className="sf-eyebrow">{eyebrow}</p>
          <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.4rem)]">{title}</h2>
          <p className="mt-6 text-[var(--lila)]">{body}</p>
          <a className="sf-cta mt-8" href={waLink(waMessage)} rel="noreferrer" target="_blank">
            {ctaLabel}
          </a>
          <CtaMicro className="!text-[var(--lila)]" />
          <p className="mt-4 text-sm text-[var(--lila)]">
            ¿Prefieres darnos todos los detalles?{" "}
            <Link className="font-semibold text-[var(--amarillo)] underline" href="/cotiza">
              Pide tu cotización
            </Link>
            .
          </p>
        </div>
        {state.status === "ok" ? (
          <div className="sf-card grid content-center gap-4" role="status">
            <p className="sf-display text-3xl">Gracias, ya tenemos tu mensaje.</p>
            <p className="text-[var(--lila)]">Te respondemos personalmente por WhatsApp. Si quieres adelantar la conversación, escríbenos directo.</p>
            <a className="sf-cta w-fit" href={waLink(waMessage)} rel="noreferrer" target="_blank">
              Abrir WhatsApp
            </a>
          </div>
        ) : (
          <form action={formAction} className="sf-card grid gap-3">
            <input name="startedAt" type="hidden" value={startedAt} />
            <input name="origin" type="hidden" value={pathname || "/"} />
            <div aria-hidden className="absolute -left-[9999px]">
              <label>
                No llenar
                <input autoComplete="off" name="website" tabIndex={-1} />
              </label>
            </div>
            {state.status === "error" && (
              <p className="border border-red-400/60 bg-red-950/40 p-3 text-sm text-red-100" role="alert">
                {state.error}
              </p>
            )}
            <input autoComplete="name" className={inputCls} name="contactName" placeholder="Nombre" required />
            <input autoComplete="email" className={inputCls} name="email" placeholder="Correo (opcional)" type="email" />
            <input autoComplete="tel" className={inputCls} inputMode="tel" name="phone" placeholder="WhatsApp (10 dígitos)" required type="tel" />
            <input className={inputCls} name="topic" placeholder={topicPlaceholder} required />
            <textarea className={inputCls} maxLength={1500} name="message" placeholder="Cuéntame un poco más" rows={4} />
            <label className="flex items-start gap-3 text-xs text-[var(--lila)]">
              <input className="mt-0.5" name="consent" required type="checkbox" />
              <span>
                Acepto que Spiral Focus use mis datos para responder, conforme al{" "}
                <Link className="underline" href="/aviso-de-privacidad">
                  aviso de privacidad
                </Link>
                .
              </span>
            </label>
            <button className="sf-cta w-full cursor-pointer border-0 disabled:opacity-60" disabled={pending} type="submit">
              {pending ? "Enviando…" : "Enviar"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

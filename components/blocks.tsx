"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useState } from "react";
import { ctaMicro, waLink } from "@/lib/brand";
import { ctaMicroEn } from "@/lib/content-en";
import { langFromPath } from "@/lib/i18n";
import { submitContactForm, type ContactFormState } from "@/lib/crm/public-actions";
import { Headline } from "@/components/brand-art";

/** Microcopy humano junto a los CTA (sin urgencia artificial). */
export function CtaMicro({ className = "" }: { className?: string }) {
  const en = langFromPath(usePathname() || "/") === "en";
  return <p className={`mt-4 text-xs leading-relaxed tracking-wide text-[var(--muted)] ${className}`}>{en ? ctaMicroEn : ctaMicro}</p>;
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

const FORM = {
  es: {
    moreDetails: "¿Prefieres darme todos los detalles?",
    quoteLink: "Pide tu cotización",
    thanks: "Gracias, ya tengo tu mensaje.",
    thanksBody: "Te respondo personalmente por WhatsApp. Si quieres adelantar la conversación, escríbeme directo.",
    openWa: "Abrir WhatsApp",
    honeypot: "No llenar",
    name: "Nombre",
    email: "Correo (opcional)",
    phone: "WhatsApp (10 dígitos)",
    message: "Cuéntame un poco más",
    consent: "Acepto que Spiral Focus use mis datos para responder, conforme al",
    privacy: "aviso de privacidad",
    sending: "Enviando…",
    send: "Enviar",
  },
  en: {
    moreDetails: "",
    quoteLink: "",
    thanks: "Thank you, I got your message.",
    thanksBody: "I'll reply personally on WhatsApp. If you'd like to get the conversation going sooner, message me directly.",
    openWa: "Open WhatsApp",
    honeypot: "Leave empty",
    name: "Name",
    email: "Email (optional)",
    phone: "WhatsApp with country code (e.g. +1 555 123 4567)",
    message: "Tell me a bit more",
    consent: "I agree that Spiral Focus may use my details to reply, under the",
    privacy: "privacy notice (Spanish)",
    sending: "Sending…",
    send: "Send",
  },
} as const;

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
  const lang = langFromPath(pathname || "/");
  const f = FORM[lang];
  const [startedAt] = useState(() => Date.now());
  const [state, formAction, pending] = useActionState<ContactFormState, FormData>(submitContactForm, { status: "idle" });

  return (
    <section className="sf-section sf-section-dark" id={id}>
      <div className="sf-wrap grid gap-12 lg:grid-cols-2">
        <div>
          <p className="sf-eyebrow">{eyebrow}</p>
          <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.4rem)]"><Headline text={title} /></h2>
          <p className="mt-6 text-[var(--lila)]">{body}</p>
          <a className="sf-cta mt-8" href={waLink(waMessage)} rel="noreferrer" target="_blank">
            {ctaLabel}
          </a>
          <CtaMicro className="!text-[var(--lila)]" />
          {lang === "es" && (
            <p className="mt-4 text-sm text-[var(--lila)]">
              {f.moreDetails}{" "}
              <Link className="font-semibold text-[var(--amarillo)] underline" href="/cotiza">
                {f.quoteLink}
              </Link>
              .
            </p>
          )}
        </div>
        {state.status === "ok" ? (
          <div className="sf-card grid content-center gap-4" role="status">
            <p className="sf-display text-3xl">{f.thanks}</p>
            <p className="text-[var(--lila)]">{f.thanksBody}</p>
            <a className="sf-cta w-fit" href={waLink(waMessage)} rel="noreferrer" target="_blank">
              {f.openWa}
            </a>
          </div>
        ) : (
          <form action={formAction} className="sf-card grid gap-3">
            <input name="startedAt" type="hidden" value={startedAt} />
            <input name="origin" type="hidden" value={pathname || "/"} />
            <input name="lang" type="hidden" value={lang} />
            <div aria-hidden className="absolute -left-[9999px]">
              <label>
                {f.honeypot}
                <input autoComplete="off" name="website" tabIndex={-1} />
              </label>
            </div>
            {state.status === "error" && (
              <p className="border border-red-400/60 bg-red-950/40 p-3 text-sm text-red-100" role="alert">
                {state.error}
              </p>
            )}
            <input autoComplete="name" className={inputCls} name="contactName" placeholder={f.name} required />
            <input autoComplete="email" className={inputCls} name="email" placeholder={f.email} type="email" />
            <input autoComplete="tel" className={inputCls} inputMode="tel" name="phone" placeholder={f.phone} required type="tel" />
            <input className={inputCls} name="topic" placeholder={topicPlaceholder} required />
            <textarea className={inputCls} maxLength={1500} name="message" placeholder={f.message} rows={4} />
            <label className="flex items-start gap-3 text-xs text-[var(--lila)]">
              <input className="mt-0.5" name="consent" required type="checkbox" />
              <span>
                {f.consent}{" "}
                <Link className="underline" href="/aviso-de-privacidad">
                  {f.privacy}
                </Link>
                .
              </span>
            </label>
            <button className="sf-cta w-full cursor-pointer border-0 disabled:opacity-60" disabled={pending} type="submit">
              {pending ? f.sending : f.send}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

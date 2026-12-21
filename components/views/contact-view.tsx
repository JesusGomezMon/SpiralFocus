import Link from "next/link";
import { ContactSection } from "@/components/blocks";
import { PageIntro } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { EMAIL, INSTAGRAM, waLink } from "@/lib/brand";
import { ui, type Lang } from "@/lib/i18n";

const T = {
  es: {
    kicker: "Contacto",
    lead: "Hagamos realidad tu",
    em: "próximo proyecto.",
    sub: "Cuéntame qué tienes en mente y preparemos una propuesta para ti.",
    direct: "Escríbeme directo",
    quote: { label: "Cotización", value: "Formulario detallado", href: "/cotiza" },
    email: "Correo",
    note: "Cancún · Riviera Maya, México. Te respondo yo, en persona, normalmente en menos de 24 horas.",
    form: {
      body: "Si prefieres, déjame tus datos aquí y te escribo por WhatsApp.",
      cta: "Hablar por WhatsApp",
      eyebrow: "Mensaje rápido",
      title: "Déjame tus datos.",
      topic: "¿Qué necesitas? (sesión, negocio, evento…)",
    },
  },
  en: {
    kicker: "Contact",
    lead: "Let's bring your",
    em: "next project to life.",
    sub: "Tell me what you have in mind and I'll put together a proposal for you.",
    direct: "Message me directly",
    quote: { label: "Quote", value: "Leave your details below", href: "#contacto" },
    email: "Email",
    note: "Cancun · Riviera Maya, Mexico. I reply myself, personally, usually within 24 hours.",
    form: {
      body: "If you prefer, leave your details here and I'll message you on WhatsApp.",
      cta: "Chat on WhatsApp",
      eyebrow: "Quick message",
      title: "Leave your details.",
      topic: "What do you need? (session, business, event…)",
    },
  },
} as const;

export function ContactView({ lang }: { lang: Lang }) {
  const t = T[lang];
  const wa = ui[lang].waGeneral;
  const cards = [
    { label: "WhatsApp", value: t.direct, href: waLink(wa), external: true },
    { label: t.quote.label, value: t.quote.value, href: t.quote.href, external: false },
    { label: t.email, value: EMAIL, href: `mailto:${EMAIL}`, external: false },
    { label: "Instagram", value: `@${INSTAGRAM}`, href: `https://instagram.com/${INSTAGRAM}`, external: true },
  ];
  return (
    <div className="sf-shell">
      <SiteHeader />
      <main>
        <PageIntro em={t.em} icon="chat" kicker={t.kicker} lead={t.lead} sub={t.sub} />
        <section className="pb-20">
          <div className="sf-wrap grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c) =>
              c.external ? (
                <a className="sf-card block transition hover:-translate-y-1" href={c.href} key={c.label} rel="noreferrer" target="_blank">
                  <p className="sf-label text-[var(--naranja)]">{c.label}</p>
                  <p className="mt-2 break-all font-semibold text-[var(--violeta)]">{c.value}</p>
                </a>
              ) : (
                <Link className="sf-card block transition hover:-translate-y-1" href={c.href} key={c.label}>
                  <p className="sf-label text-[var(--naranja)]">{c.label}</p>
                  <p className="mt-2 break-all font-semibold text-[var(--violeta)]">{c.value}</p>
                </Link>
              ),
            )}
          </div>
          <p className="sf-wrap mt-6 text-center text-sm text-[var(--muted)]">{t.note}</p>
        </section>
      </main>
      <ContactSection body={t.form.body} ctaLabel={t.form.cta} eyebrow={t.form.eyebrow} title={t.form.title} topicPlaceholder={t.form.topic} waMessage={wa} />
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

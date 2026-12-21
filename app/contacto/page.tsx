import Link from "next/link";
import { ContactSection } from "@/components/blocks";
import { PageIntro } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { EMAIL, INSTAGRAM, waLink } from "@/lib/brand";
import { WA_GENERAL } from "@/lib/portfolio";

export const metadata = {
  title: "Contacto | Spiral Focus",
  description: "Escríbeme por WhatsApp o pide una cotización para tu proyecto de foto o video en Cancún y Riviera Maya.",
};

export default function ContactoPage() {
  return (
    <div className="sf-shell">
      <SiteHeader />
      <main>
        <PageIntro em="próximo proyecto." icon="chat" kicker="Contacto" lead="Hagamos realidad tu" sub="Cuéntame qué tienes en mente y preparemos una propuesta para ti." />
        <section className="pb-20">
          <div className="sf-wrap grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "WhatsApp", value: "Escríbeme directo", href: waLink(WA_GENERAL), external: true },
              { label: "Cotización", value: "Formulario detallado", href: "/cotiza", external: false },
              { label: "Correo", value: EMAIL, href: `mailto:${EMAIL}`, external: false },
              { label: "Instagram", value: `@${INSTAGRAM}`, href: `https://instagram.com/${INSTAGRAM}`, external: true },
            ].map((c) =>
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
          <p className="sf-wrap mt-6 text-center text-sm text-[var(--muted)]">Cancún · Riviera Maya, México. Te respondo yo, en persona, normalmente en menos de 24 horas.</p>
        </section>
      </main>
      <ContactSection
        body="Si prefieres, déjame tus datos aquí y te escribo por WhatsApp."
        ctaLabel="Hablar por WhatsApp"
        eyebrow="Mensaje rápido"
        title="Déjame tus datos."
        topicPlaceholder="¿Qué necesitas? (sesión, negocio, evento…)"
        waMessage={WA_GENERAL}
      />
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

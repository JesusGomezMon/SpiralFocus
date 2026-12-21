import { Faq, ProcessSteps } from "@/components/blocks";
import { ContactBand, PageIntro, ServicesGrid } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { faqInicio, inicio, proceso } from "@/lib/brand";
import { lines, services, type Line } from "@/lib/portfolio";

export const metadata = {
  title: "Servicios | Spiral Focus",
  description: "Fotografía comercial, de producto y gastronomía, reels, contenido mensual, eventos y sesiones personales en Cancún y Riviera Maya.",
};

export default function ServiciosPage() {
  return (
    <div className="sf-shell">
      <SiteHeader />
      <main>
        <PageIntro
          em="contratar."
          icon="spiral"
          kicker="Servicios"
          lead="Lo que puedes"
          sub="Cada servicio explica qué recibes. Si no ves exactamente lo que necesitas, escríbeme y lo armamos a tu medida."
        />

        {(Object.keys(lines) as Line[]).map((l, i) => (
          <section className={`sf-section ${i % 2 ? "bg-[var(--surface)]" : "!pt-4"}`} id={l} key={l}>
            <div className="sf-wrap">
              <h2 className="text-[clamp(2rem,4.5vw,3.2rem)]">{lines[l].label}</h2>
              <p className="mt-3 max-w-2xl text-[var(--muted)]">{lines[l].pitch}</p>
              <div className="mt-10">
                <ServicesGrid detailed list={services.filter((s) => s.line === l)} />
              </div>
            </div>
          </section>
        ))}

        <section className="sf-section sf-section-dark" id="proceso">
          <div className="sf-wrap">
            <p className="sf-eyebrow">{inicio.proceso.eyebrow}</p>
            <h2 className="mt-4 max-w-3xl text-[clamp(2.2rem,5vw,3.4rem)]">{inicio.proceso.title}</h2>
            <p className="mt-6 max-w-2xl text-[var(--lila)]">{inicio.proceso.intro}</p>
            <ProcessSteps steps={proceso} />
          </div>
        </section>

        <section className="sf-section" id="faq">
          <div className="sf-wrap grid gap-14 lg:grid-cols-2">
            <div>
              <p className="sf-eyebrow">Preguntas frecuentes</p>
              <h2 className="mt-4 text-[clamp(2.2rem,5vw,3.4rem)]">Antes de escribir.</h2>
            </div>
            <Faq items={faqInicio} />
          </div>
        </section>
      </main>
      <ContactBand />
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

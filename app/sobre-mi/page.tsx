import { ContactBand, PageIntro } from "@/components/sections";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-shell";
import { photographer, principles } from "@/lib/brand";
import { aboutText } from "@/lib/portfolio";

export const metadata = {
  title: "Sobre mí | Spiral Focus",
  description: "Jesús Gómez, fotógrafo y creador audiovisual detrás de Spiral Focus, en Cancún y Riviera Maya.",
};

// PENDIENTE: retrato profesional de Jesús (trabajando o editorial). Va en la columna izquierda cuando exista.
export default function SobreMiPage() {
  return (
    <div className="sf-shell">
      <SiteHeader />
      <main>
        <PageIntro em="Jesús Gómez." icon="eye" kicker="Sobre mí" lead="Soy" sub={aboutText.body[0]} />

        <section className="pb-24">
          <div className="sf-wrap max-w-3xl">
            <p className="text-lg text-[var(--tinta)]">{aboutText.body[1]}</p>
          </div>
        </section>

        <section className="sf-section sf-section-dark">
          <div className="sf-wrap grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="sf-eyebrow">{photographer.eyebrow}</p>
              <h2 className="mt-4 text-[clamp(2.2rem,5vw,3.4rem)]">{photographer.title}</h2>
              <div className="mt-6 space-y-5 text-[var(--lila)]">
                {photographer.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <div className="lg:col-span-7">
              {principles.map((pr) => (
                <div className="grid gap-4 border-t border-[var(--line-dark)] py-6 md:grid-cols-[4rem_1fr]" key={pr.num}>
                  <p className="sf-display text-3xl text-[var(--amarillo)]">{pr.num}</p>
                  <p>{pr.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <ContactBand />
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}

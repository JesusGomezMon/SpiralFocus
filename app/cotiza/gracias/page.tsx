import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-shell";

export const metadata = { title: "Gracias | Spiral Focus", robots: { index: false } };

export default function GraciasPage() {
  return (
    <div className="sf-shell">
      <SiteHeader />
      <main className="sf-section">
        <div className="sf-wrap max-w-2xl">
          <p className="sf-eyebrow">Solicitud recibida</p>
          <h1 className="mt-5 text-[clamp(2.4rem,6vw,4rem)]">Gracias, ya tenemos tus datos</h1>
          <p className="mt-4 text-[var(--muted)]">Te escribimos personalmente por WhatsApp, normalmente en menos de 24 horas.</p>
          <Link href="/" className="sf-cta mt-8">
            Volver al inicio
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

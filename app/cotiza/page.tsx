import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { db, schema } from "@/lib/db";
import { submitQuoteRequest } from "@/lib/crm/public-actions";
import { StartedAt } from "./started-at";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cotiza tu sesión o producción | Spiral Focus",
  description: "Cuéntanos qué quieres mostrar y te respondemos personalmente con una propuesta.",
};

const field = "sf-field";

export default async function CotizaPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const pkgs = await db
    .select({ id: schema.packages.id, name: schema.packages.name, line: schema.packages.line })
    .from(schema.packages)
    .where(eq(schema.packages.active, true))
    .orderBy(asc(schema.packages.sortOrder));

  return (
    <div className="sf-shell">
      <SiteHeader />
      <main className="sf-section">
        <div className="sf-wrap max-w-2xl">
          <p className="sf-eyebrow">Cotización</p>
          <h1 className="mt-5 text-[clamp(2.4rem,6vw,4rem)]">Cuéntanos qué quieres mostrar</h1>
          <p className="mt-4 text-[var(--muted)]">Te respondemos personalmente por WhatsApp. Sin compromiso.</p>

          {error && (
            <p role="alert" className="mt-6 border border-red-300 bg-red-50 p-3 text-sm text-red-900">
              {error}
            </p>
          )}

          <form action={submitQuoteRequest} className="sf-card mt-8 grid gap-4">
            <StartedAt />
            <div aria-hidden className="absolute -left-[9999px]">
              <label>
                No llenar
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <label className="grid gap-1.5 text-sm font-semibold text-[var(--violeta)]">
              Nombre *
              <input name="contactName" required autoComplete="name" className={field} />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-[var(--violeta)]">
              Negocio (si aplica)
              <input name="businessName" autoComplete="organization" className={field} />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-semibold text-[var(--violeta)]">
                WhatsApp *
                <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="998 123 4567" className={field} />
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-[var(--violeta)]">
                Correo
                <input name="email" type="email" autoComplete="email" className={field} />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-semibold text-[var(--violeta)]">
                ¿Qué te interesa?
                <select name="serviceInterest" defaultValue="" className={field}>
                  <option value="">Aún no sé</option>
                  <optgroup label="Para ti">
                    {pkgs.filter((p) => p.line === "personal" && p.id !== "FOTO_EXTRA").map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Para tu negocio">
                    {pkgs.filter((p) => p.line === "business").map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-[var(--violeta)]">
                Fecha aproximada
                <input name="desiredDate" type="date" className={field} />
              </label>
            </div>
            <label className="grid gap-1.5 text-sm font-semibold text-[var(--violeta)]">
              Cuéntanos un poco más
              <textarea name="message" rows={4} maxLength={1500} className={field} />
            </label>
            <label className="flex items-start gap-3 text-sm">
              <input name="consent" type="checkbox" required className="mt-1" />
              <span>
                Acepto que Spiral Focus use mis datos para responder esta solicitud, conforme al{" "}
                <Link href="/aviso-de-privacidad" className="underline">
                  aviso de privacidad
                </Link>
                .
              </span>
            </label>
            <button className="sf-cta w-full cursor-pointer border-0 sm:w-auto">Enviar solicitud</button>
          </form>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

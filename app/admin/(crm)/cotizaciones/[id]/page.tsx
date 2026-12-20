import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "@/lib/db";
import { formatDate } from "@/lib/crm/dates";
import { formatMXN } from "@/lib/crm/money";
import { requireAdmin } from "@/lib/crm/session";

export const dynamic = "force-dynamic";

/** Vista imprimible (Ctrl+P → PDF). Revisar antes de enviar: nada se manda automáticamente. */
export default async function QuotePrintPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { quotes, leads, packages } = schema;
  const [row] = await db
    .select({ q: quotes, l: leads, p: packages })
    .from(quotes)
    .innerJoin(leads, eq(leads.id, quotes.leadId))
    .innerJoin(packages, eq(packages.id, quotes.packageId))
    .where(eq(quotes.id, id));
  if (!row) notFound();
  const { q, l, p } = row;

  return (
    <article className="mx-auto max-w-2xl bg-white p-10 shadow-sm print:shadow-none">
      <header className="flex items-start justify-between border-b border-[var(--dorado)] pb-4">
        <div>
          <h1 className="text-4xl">Spiral Focus</h1>
          <p className="text-sm text-stone-600">Contenido audiovisual cinematográfico · Cancún</p>
        </div>
        <div className="text-right text-sm">
          <div className="font-medium">Cotización {q.id}</div>
          <div className="text-stone-600">Vigente hasta {formatDate(q.validUntil)}</div>
          {q.status === "borrador" && <div className="mt-1 text-red-700">BORRADOR · no enviar</div>}
        </div>
      </header>
      <section className="mt-6 text-sm">
        <p>
          <strong>Para:</strong> {l.businessName ? `${l.businessName} · ` : ""}
          {l.contactName}
        </p>
      </section>
      <table className="mt-6 w-full text-sm">
        <tbody className="divide-y divide-stone-200">
          <tr>
            <td className="py-2">
              <div className="font-medium">{p.name}</div>
              <div className="text-stone-600">{p.deliverables}</div>
              {q.description && <div className="text-stone-600">{q.description}</div>}
            </td>
            <td className="py-2 text-right align-top">{formatMXN(q.subtotalCents)}</td>
          </tr>
          {q.extrasCents > 0 && (
            <tr>
              <td className="py-2">Extras</td>
              <td className="py-2 text-right">{formatMXN(q.extrasCents)}</td>
            </tr>
          )}
          <tr className="font-medium">
            <td className="py-2">Total</td>
            <td className="py-2 text-right">{formatMXN(q.totalCents)}</td>
          </tr>
          <tr>
            <td className="py-2">Anticipo para reservar</td>
            <td className="py-2 text-right">{formatMXN(q.depositCents)}</td>
          </tr>
        </tbody>
      </table>
      <section className="mt-6 space-y-1 text-xs text-stone-600">
        <p>Se reserva la fecha con el anticipo; el saldo se cubre conforme a esta cotización.</p>
        <p>Fecha, locación, duración, entregables, revisiones, plazo y derechos de uso se confirman por escrito.</p>
        <p>No incluye administración de redes, inversión publicitaria, gestión de mensajes ni desarrollo web.</p>
        <p>Transporte y costos de locación se cotizan aparte cuando apliquen.</p>
      </section>
    </article>
  );
}

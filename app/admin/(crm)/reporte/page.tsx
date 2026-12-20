import { addDays, formatDate, todayCancun } from "@/lib/crm/dates";
import { formatMXN } from "@/lib/crm/money";
import { getWeeklyReport } from "@/lib/crm/report";
import { requireAdmin } from "@/lib/crm/session";
import { Card, Stat } from "../../_components/ui";

export const dynamic = "force-dynamic";

const money = (v: number | null) => (v === null ? "N/D" : formatMXN(Math.round(v)));

/** Vista previa del reporte semanal (W07): lo mismo que llega por correo los lunes. */
export default async function ReportPage({ searchParams }: { searchParams: Promise<{ hasta?: string }> }) {
  await requireAdmin();
  const { hasta } = await searchParams;
  // ?hasta=AAAA-MM-DD muestra la semana que termina ese día (incluido); por defecto, hasta ayer.
  const end = hasta && /^\d{4}-\d{2}-\d{2}$/.test(hasta) ? addDays(hasta, 1) : todayCancun();
  const r = await getWeeklyReport(end);
  const emailOn = !!(process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL && process.env.RESEND_FROM && process.env.CRON_SECRET);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl">Reporte semanal</h1>
        <p className="text-stone-600">
          Del {formatDate(r.fromDate)} al {formatDate(r.toDate)} ·{" "}
          {emailOn ? "Llega por correo cada lunes a las 9:00." : "El envío por correo está pendiente de configurar (Resend + CRON_SECRET)."}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Leads nuevos" value={String(r.newLeads)} hint={`De anuncios: ${r.newAdLeads}`} />
        <Stat label="Reservas" value={String(r.reservations)} />
        <Stat label="Ganados" value={String(r.won)} hint={`Perdidos: ${r.lost}`} />
        <Stat label="Cobros verificados" value={formatMXN(r.verifiedCash)} />
        <Stat label="Ingresos entregados" value={formatMXN(r.deliveredRevenue)} hint={`${r.deliveredCount} proyecto(s)`} />
        <Stat label="Gasto en anuncios" value={formatMXN(r.adSpend)} />
        <Stat label="CAC de la semana" value={money(r.cacWeek)} hint={`Acumulado: ${money(r.cacTotal)}`} />
        <Stat label="Saldo para recuperar equipo" value={formatMXN(r.equipmentBalance)} />
      </div>
      <Card>
        <p className="text-sm text-stone-600">
          Seguimientos vencidos hoy: {r.dueFollowups} · Renovaciones en 7 días: {r.renewals}
        </p>
      </Card>
    </div>
  );
}

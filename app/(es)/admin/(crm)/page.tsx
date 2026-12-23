import Link from "next/link";
import { setDailyProspects } from "@/lib/crm/actions";
import { formatDate } from "@/lib/crm/dates";
import { PROJECT_STATUS_LABEL, STATUS_LABEL, STATUS_TONE } from "@/lib/crm/labels";
import { getDueFollowups, getMetrics } from "@/lib/crm/metrics";
import { formatMXN } from "@/lib/crm/money";
import { getActiveProjects, getUpcomingRenewals } from "@/lib/crm/projects";
import { requireUser } from "@/lib/crm/session";
import { Badge, Card, Notice, Stat, buttonClass, inputClass } from "../_components/ui";

export const dynamic = "force-dynamic";

const pct = (v: number | null) => (v === null ? "N/D" : `${(v * 100).toFixed(1)}%`);
const times = (v: number | null) => (v === null ? "N/D" : `${v.toFixed(2)}x`);
const money = (v: number | null) => (v === null ? "N/D" : formatMXN(Math.round(v)));

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { role } = await requireUser();
  const isAdmin = role === "admin";
  const { error } = await searchParams;
  const [m, followups, active, renewals] = await Promise.all([getMetrics(), getDueFollowups(), getActiveProjects(), getUpcomingRenewals(7)]);
  const progress = m.goal14 > 0 ? Math.min(100, (m.verifiedCash / m.goal14) * 100) : 0;

  return (
    <div className="space-y-6">
      <Notice error={error} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl">Panel</h1>
        <form autoComplete="off" action={setDailyProspects} className="flex items-end gap-2">
          <label className="text-sm">
            <span className="mb-1 block text-stone-600">Contactos personalizados hoy (meta 15)</span>
            <input name="prospectsContacted" type="number" min={0} max={500} defaultValue={m.prospectsToday} className={`${inputClass} w-28`} />
          </label>
          <button className={buttonClass}>Guardar</button>
        </form>
      </div>

      {isAdmin && (
      <>
      <Card title="Meta de 14 días">
        <div className="flex items-baseline justify-between text-sm">
          <span>
            Cobros verificados: <strong>{formatMXN(m.verifiedCash)}</strong> de {formatMXN(m.goal14)}
          </span>
          <span className="text-stone-500">{progress.toFixed(0)}%</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-stone-100" aria-hidden>
          <div className="h-2 rounded-full bg-[var(--dorado)]" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-xs text-stone-500">Solo cuenta pagos verificados. Un anticipo no es ingreso ganado hasta entregar.</p>
      </Card>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Leads" value={String(m.totalLeads)} />
        <Stat label="Calificados" value={String(m.qualified)} />
        <Stat label="Clientes" value={String(m.clients)} hint={`Conversión ${pct(m.conversion)}`} />
        <Stat label="Gasto en anuncios" value={formatMXN(m.adSpend)} />
        <Stat label="CPL" value={money(m.cpl)} />
        <Stat label="CPL calificado" value={money(m.cplQualified)} hint="Objetivo: hasta $50" />
        <Stat label="CAC pagado" value={money(m.cacPaid)} hint="Objetivo: hasta $250" />
        <Stat label="ROAS (cobros de anuncios)" value={times(m.roas)} />
        <Stat label="Caja recuperada" value={formatMXN(m.cashRecovered)} hint="Cobros verificados − todos los gastos" />
        <Stat label="Saldo para recuperar equipo" value={formatMXN(m.equipmentBalance)} hint={`Inversión ${formatMXN(m.equipment)}`} />
        <Stat label="Ingresos entregados" value={formatMXN(m.revenueDelivered)} hint="Proyectos marcados como entregados" />
      </div>
      </>
      )}

      <Card title={`Seguimientos para hoy (${followups.length})`}>
        {followups.length === 0 ? (
          <p className="text-sm text-stone-500">Nada vencido. Buen momento para prospectar.</p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {followups.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <Link href={`/admin/leads/${l.id}`} className="font-medium hover:underline">
                  {l.businessName ?? l.contactName}
                  {l.businessName && <span className="font-normal text-stone-500"> · {l.contactName}</span>}
                </Link>
                <span className="flex items-center gap-2">
                  <Badge tone={STATUS_TONE[l.status]}>{STATUS_LABEL[l.status]}</Badge>
                  <span className="text-stone-500">{formatDate(l.nextFollowupAt)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title={`Proyectos activos (${active.length})`}>
          {active.length === 0 ? (
            <p className="text-sm text-stone-500">Sin proyectos en curso.</p>
          ) : (
            <ul className="divide-y divide-stone-100 text-sm">
              {active.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <Link href={`/admin/proyectos/${p.id}`} className="font-medium hover:underline">
                    {p.name ?? p.contactName}
                  </Link>
                  <span className="text-stone-500">
                    {PROJECT_STATUS_LABEL[p.status]} · {formatDate(p.sessionDate)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title={`Renovaciones en 7 días (${renewals.length})`}>
          {renewals.length === 0 ? (
            <p className="text-sm text-stone-500">Ninguna esta semana.</p>
          ) : (
            <ul className="divide-y divide-stone-100 text-sm">
              {renewals.map((r) => (
                <li key={r.projectId} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <Link href={`/admin/proyectos/${r.projectId}`} className="font-medium hover:underline">
                    {r.name ?? r.contactName}
                  </Link>
                  <span className="text-stone-500">
                    {r.packageId} · {formatDate(r.nextRenewal)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

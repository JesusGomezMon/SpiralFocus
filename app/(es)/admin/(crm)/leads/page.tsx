import { and, desc, eq, like, or, type SQL } from "drizzle-orm";
import Link from "next/link";
import { db, schema } from "@/lib/db";
import { LEAD_PRIORITIES, LEAD_STATUSES } from "@/lib/db/schema";
import { formatDate } from "@/lib/crm/dates";
import { SOURCE_LABEL, STATUS_LABEL, STATUS_TONE } from "@/lib/crm/labels";
import { requireUser } from "@/lib/crm/session";
import { Badge, ghostButtonClass, inputClass } from "../../_components/ui";

export const dynamic = "force-dynamic";

type Search = { status?: string; priority?: string; q?: string };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireUser();
  const { status, priority, q } = await searchParams;
  const { leads } = schema;

  const filters: SQL[] = [];
  if (status && (LEAD_STATUSES as readonly string[]).includes(status)) filters.push(eq(leads.status, status as (typeof LEAD_STATUSES)[number]));
  if (priority && (LEAD_PRIORITIES as readonly string[]).includes(priority)) filters.push(eq(leads.priority, priority as (typeof LEAD_PRIORITIES)[number]));
  if (q?.trim()) {
    const term = `%${q.trim()}%`;
    filters.push(or(like(leads.contactName, term), like(leads.businessName, term), like(leads.phoneE164, term), like(leads.instagram, term))!);
  }

  const rows = await db
    .select()
    .from(leads)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(leads.createdAt))
    .limit(200);

  return (
    <div className="space-y-4">
      <h1 className="text-4xl">Leads</h1>
      <form autoComplete="off" className="flex flex-wrap items-end gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Buscar nombre, negocio, teléfono o Instagram" className={`${inputClass} max-w-xs`} />
        <select name="status" defaultValue={status ?? ""} className={`${inputClass} w-auto`} aria-label="Estado">
          <option value="">Todos los estados</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <select name="priority" defaultValue={priority ?? ""} className={`${inputClass} w-auto`} aria-label="Prioridad">
          <option value="">Toda prioridad</option>
          {LEAD_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <button className={ghostButtonClass}>Filtrar</button>
      </form>

      <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
        <table className="sf-rtable w-full text-left text-sm">
          <thead className="bg-stone-100 text-xs uppercase tracking-wide text-stone-600">
            <tr>
              <th className="px-3 py-2">Lead</th>
              <th className="px-3 py-2">Estado</th>
              <th className="px-3 py-2">Prioridad</th>
              <th className="px-3 py-2">Servicio</th>
              <th className="px-3 py-2">Seguimiento</th>
              <th className="px-3 py-2">Origen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-stone-500">
                  Sin leads con estos filtros.
                </td>
              </tr>
            )}
            {rows.map((l) => (
              <tr key={l.id} className="hover:bg-stone-50">
                <td data-label="Lead" className="px-3 py-2">
                  <Link href={`/admin/leads/${l.id}`} className="font-medium hover:underline">
                    {l.businessName ?? l.contactName}
                  </Link>
                  <div className="text-xs text-stone-500">{l.businessName ? l.contactName : l.phoneE164 ?? l.instagram}</div>
                </td>
                <td data-label="Estado" className="px-3 py-2">
                  <Badge tone={STATUS_TONE[l.status]}>{STATUS_LABEL[l.status]}</Badge>
                </td>
                <td data-label="Prioridad" className="px-3 py-2 capitalize">{l.priority}</td>
                <td data-label="Servicio" className="px-3 py-2">{l.serviceInterest ?? "—"}</td>
                <td data-label="Seguimiento" className="px-3 py-2">{formatDate(l.nextFollowupAt)}</td>
                <td data-label="Origen" className="px-3 py-2">
                  {SOURCE_LABEL[l.source]}
                  {(l.adName ?? l.campaign) && (
                    <span className="block text-xs text-stone-500" title={[l.campaign, l.adsetName, l.adName].filter(Boolean).join(" › ")}>
                      {l.adName ?? l.campaign}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

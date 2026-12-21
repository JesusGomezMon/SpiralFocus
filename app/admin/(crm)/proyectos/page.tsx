import { asc, desc, eq, inArray, isNotNull, type SQL } from "drizzle-orm";
import Link from "next/link";
import { db, schema } from "@/lib/db";
import { formatDate } from "@/lib/crm/dates";
import { PROJECT_STATUS_LABEL } from "@/lib/crm/labels";
import { requireUser } from "@/lib/crm/session";
import { Badge, ghostButtonClass } from "../../_components/ui";

export const dynamic = "force-dynamic";

const VIEWS = {
  activos: { label: "Activos", where: inArray(schema.projects.status, ["programado", "en_produccion", "en_edicion", "en_revision"]) },
  entregados: { label: "Entregados", where: eq(schema.projects.status, "entregado") },
  renovaciones: { label: "Con renovación", where: isNotNull(schema.projects.nextRenewal) },
  todos: { label: "Todos", where: undefined as SQL | undefined },
} as const;

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  await requireUser();
  const { v } = await searchParams;
  const view = v && v in VIEWS ? (v as keyof typeof VIEWS) : "activos";
  const { projects, leads, quotes } = schema;

  const rows = await db
    .select({
      id: projects.id,
      status: projects.status,
      sessionDate: projects.sessionDate,
      sessionTime: projects.sessionTime,
      deliveryDue: projects.deliveryDue,
      nextRenewal: projects.nextRenewal,
      calendarEventId: projects.calendarEventId,
      leadId: leads.id,
      name: leads.businessName,
      contactName: leads.contactName,
      packageId: quotes.packageId,
    })
    .from(projects)
    .innerJoin(leads, eq(leads.id, projects.leadId))
    .innerJoin(quotes, eq(quotes.id, projects.quoteId))
    .where(VIEWS[view].where)
    .orderBy(view === "entregados" ? desc(projects.deliveredAt) : view === "renovaciones" ? asc(projects.nextRenewal) : asc(projects.sessionDate));

  return (
    <div className="space-y-4">
      <h1 className="text-4xl">Proyectos</h1>
      <nav className="flex flex-wrap gap-2">
        {(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((k) => (
          <Link key={k} href={`/admin/proyectos?v=${k}`} className={`${ghostButtonClass} ${k === view ? "!border-[var(--negro)] font-medium" : ""}`}>
            {VIEWS[k].label}
          </Link>
        ))}
      </nav>
      <p className="text-sm text-stone-500">Un proyecto se crea solo al reservar con anticipo verificado, o desde la cotización en la ficha del lead.</p>
      <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
        <table className="sf-rtable w-full text-left text-sm">
          <thead className="bg-stone-100 text-xs uppercase tracking-wide text-stone-600">
            <tr>
              <th className="px-3 py-2">Proyecto</th>
              <th className="px-3 py-2">Cliente</th>
              <th className="px-3 py-2">Paquete</th>
              <th className="px-3 py-2">Sesión</th>
              <th className="px-3 py-2">Entrega</th>
              <th className="px-3 py-2">Estado</th>
              <th className="px-3 py-2">Renovación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-stone-500">
                  Sin proyectos en esta vista.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td data-label="Proyecto" className="px-3 py-2">
                  <Link href={`/admin/proyectos/${r.id}`} className="font-medium underline">
                    {r.id}
                  </Link>
                </td>
                <td data-label="Cliente" className="px-3 py-2">
                  <Link href={`/admin/leads/${r.leadId}`} className="hover:underline">
                    {r.name ?? r.contactName}
                  </Link>
                </td>
                <td data-label="Paquete" className="px-3 py-2">{r.packageId}</td>
                <td data-label="Sesión" className="px-3 py-2">
                  {formatDate(r.sessionDate)}
                  {r.sessionTime ? ` ${r.sessionTime}` : ""}
                  {r.calendarEventId && <span title="En Google Calendar"> 📅</span>}
                </td>
                <td data-label="Entrega" className="px-3 py-2">{formatDate(r.deliveryDue)}</td>
                <td data-label="Estado" className="px-3 py-2">
                  <Badge>{PROJECT_STATUS_LABEL[r.status]}</Badge>
                </td>
                <td data-label="Renovación" className="px-3 py-2">{formatDate(r.nextRenewal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

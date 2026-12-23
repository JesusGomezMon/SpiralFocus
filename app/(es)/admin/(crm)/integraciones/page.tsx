import { desc } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { resolveIntegrationError } from "@/lib/crm/actions";
import { calendarConfigured } from "@/lib/crm/calendar";
import { formatDateTime } from "@/lib/crm/dates";
import { requireAdmin } from "@/lib/crm/session";
import { Badge, Card, ghostButtonClass } from "../../_components/ui";

export const dynamic = "force-dynamic";

export default async function IntegrationsPage() {
  await requireAdmin();
  const rows = await db.select().from(schema.integrationErrors).orderBy(desc(schema.integrationErrors.createdAt)).limit(100);
  const configured = {
    meta: !!(process.env.META_APP_SECRET && process.env.META_VERIFY_TOKEN && process.env.META_PAGE_ACCESS_TOKEN && process.env.META_GRAPH_VERSION),
    email: !!(process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL && process.env.RESEND_FROM),
    cron: !!process.env.CRON_SECRET,
    calendar: calendarConfigured(),
    staff: !!process.env.STAFF_EMAILS?.trim(),
  };
  const ok = (v: boolean) => <Badge tone={v ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}>{v ? "Configurado" : "Pendiente"}</Badge>;

  return (
    <div className="space-y-6">
      <h1 className="text-4xl">Integraciones</h1>
      <Card title="Estado">
        <ul className="space-y-2 text-sm">
          <li className="flex justify-between">Meta Lead Ads (webhook /api/webhooks/meta-leads) {ok(configured.meta)}</li>
          <li className="flex justify-between">Avisos por correo (Resend) {ok(configured.email)}</li>
          <li className="flex justify-between">Recordatorio diario, renovaciones y reporte semanal (Vercel Cron) {ok(configured.cron)}</li>
          <li className="flex justify-between">Google Calendar al reservar (W06) {ok(configured.calendar)}</li>
          <li className="flex justify-between">Colaboradores con acceso limitado (STAFF_EMAILS) {ok(configured.staff)}</li>
        </ul>
      </Card>
      <Card title="Errores registrados">
        {rows.length === 0 ? (
          <p className="text-sm text-stone-500">Sin errores.</p>
        ) : (
          <ul className="divide-y divide-stone-100 text-sm">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  <span className="text-stone-500">{formatDateTime(r.createdAt)}</span> · {r.source} · {r.step}: {r.message}
                  {r.externalId && <span className="text-stone-500"> ({r.externalId})</span>}
                </span>
                {r.resolved ? (
                  <Badge>Resuelto</Badge>
                ) : (
                  <form autoComplete="off" action={resolveIntegrationError}>
                    <input type="hidden" name="id" value={r.id} />
                    <button className={ghostButtonClass}>Marcar resuelto</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

import { addDays, formatDate, todayCancun } from "@/lib/crm/dates";
import { STATUS_LABEL } from "@/lib/crm/labels";
import { getDueFollowups } from "@/lib/crm/metrics";
import { adminUrl, notifyInternal } from "@/lib/crm/notify";
import { getUpcomingRenewals } from "@/lib/crm/projects";
import { purgeRateLimits } from "@/lib/crm/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Vercel Cron llama esta ruta a diario con Authorization: Bearer CRON_SECRET. Solo avisa; no escribe a clientes.
 * Incluye seguimientos vencidos y renovaciones de planes mensuales (W09): aviso 7 días antes y el mismo día.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  await purgeRateLimits();

  const today = todayCancun();
  const [due, upcoming] = await Promise.all([getDueFollowups(), getUpcomingRenewals(7)]);
  const renewals = upcoming.filter((r) => r.nextRenewal === addDays(today, 7) || r.nextRenewal === today);
  if (due.length === 0 && renewals.length === 0) return Response.json({ due: 0, renewals: 0, sent: false });

  const lines: string[] = [];
  if (renewals.length > 0) {
    lines.push("Renovaciones (sin cobro automático; confirma con el cliente):");
    for (const r of renewals) {
      lines.push(`• ${r.name ?? r.contactName} — ${r.packageId} — ${r.nextRenewal === today ? "hoy" : `en 7 días (${formatDate(r.nextRenewal)})`}\n  ${adminUrl(`/admin/proyectos/${r.projectId}`)}`);
    }
    lines.push("");
  }
  if (due.length > 0) {
    lines.push("Seguimientos:");
    for (const l of due) {
      lines.push(`• ${l.businessName ?? l.contactName} — ${STATUS_LABEL[l.status]} — desde ${formatDate(l.nextFollowupAt)}\n  ${adminUrl(`/admin/leads/${l.id}`)}`);
    }
  }
  const subject = [due.length ? `${due.length} seguimiento(s)` : null, renewals.length ? `${renewals.length} renovación(es)` : null].filter(Boolean).join(" y ");
  const sent = await notifyInternal(`Spiral Focus: ${subject} para hoy`, lines.join("\n"));
  return Response.json({ due: due.length, renewals: renewals.length, sent });
}

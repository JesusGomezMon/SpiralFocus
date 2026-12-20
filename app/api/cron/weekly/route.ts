import { notifyInternal } from "@/lib/crm/notify";
import { getWeeklyReport, weeklyReportText } from "@/lib/crm/report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** W07: Vercel Cron, lunes 9:00 Cancún. Solo un correo interno con cifras; nunca escribe a clientes. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const report = await getWeeklyReport();
  const sent = await notifyInternal(`Spiral Focus: reporte semanal (${report.fromDate} a ${report.toDate})`, weeklyReportText(report));
  return Response.json({ sent, newLeads: report.newLeads, reservations: report.reservations });
}

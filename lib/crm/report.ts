import "server-only";
import { and, eq, gte, inArray, lt, sql, sum } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { addDays, formatDate, startOfDayCancun, todayCancun } from "./dates";
import { AD_SOURCES } from "./labels";
import { getDueFollowups, getMetrics } from "./metrics";
import { formatMXN, ratio } from "./money";
import { adminUrl } from "./notify";
import { getUpcomingRenewals } from "./projects";

const { leads, leadEvents, payments, projects, expenses } = schema;
const n = (v: unknown) => Number(v ?? 0);

/** W07: resumen de los últimos 7 días completos (hasta ayer, hora de Cancún). */
export async function getWeeklyReport(endExclusive = todayCancun()) {
  const fromDate = addDays(endExclusive, -7);
  const from = startOfDayCancun(fromDate);
  const to = startOfDayCancun(endExclusive);

  const [newLeads] = await db.select({ c: sql<number>`count(*)` }).from(leads).where(and(gte(leads.createdAt, from), lt(leads.createdAt, to)));
  const [newAdLeads] = await db
    .select({ c: sql<number>`count(*)` })
    .from(leads)
    .where(and(gte(leads.createdAt, from), lt(leads.createdAt, to), inArray(leads.source, [...AD_SOURCES])));
  const closes = await db
    .select({ toStatus: leadEvents.toStatus, c: sql<number>`count(*)` })
    .from(leadEvents)
    .where(and(eq(leadEvents.type, "status_change"), inArray(leadEvents.toStatus, ["reservado", "ganado", "perdido"]), gte(leadEvents.createdAt, from), lt(leadEvents.createdAt, to)))
    .groupBy(leadEvents.toStatus);
  const [adReservations] = await db
    .select({ c: sql<number>`count(distinct ${leadEvents.leadId})` })
    .from(leadEvents)
    .innerJoin(leads, eq(leads.id, leadEvents.leadId))
    .where(and(eq(leadEvents.toStatus, "reservado"), gte(leadEvents.createdAt, from), lt(leadEvents.createdAt, to), inArray(leads.source, [...AD_SOURCES])));
  const [cash] = await db
    .select({ s: sum(payments.amountCents) })
    .from(payments)
    .where(and(eq(payments.verified, true), gte(payments.verifiedAt, from), lt(payments.verifiedAt, to)));
  const [delivered] = await db
    .select({ s: sum(projects.revenueCents), c: sql<number>`count(*)` })
    .from(projects)
    .where(and(gte(projects.deliveredAt, from), lt(projects.deliveredAt, to)));
  const [adSpend] = await db
    .select({ s: sum(expenses.amountCents) })
    .from(expenses)
    .where(and(eq(expenses.category, "publicidad"), gte(expenses.date, fromDate), lt(expenses.date, endExclusive)));

  const byStatus = Object.fromEntries(closes.map((r) => [r.toStatus, n(r.c)]));
  const spend = n(adSpend?.s);
  const [m, due, renewals] = await Promise.all([getMetrics(), getDueFollowups(), getUpcomingRenewals(7)]);

  return {
    fromDate,
    toDate: addDays(endExclusive, -1),
    newLeads: n(newLeads?.c),
    newAdLeads: n(newAdLeads?.c),
    reservations: byStatus.reservado ?? 0,
    won: byStatus.ganado ?? 0,
    lost: byStatus.perdido ?? 0,
    verifiedCash: n(cash?.s),
    deliveredRevenue: n(delivered?.s),
    deliveredCount: n(delivered?.c),
    adSpend: spend,
    cacWeek: ratio(spend, n(adReservations?.c)),
    cacTotal: m.cacPaid,
    equipmentBalance: m.equipmentBalance,
    cashRecovered: m.cashRecovered,
    dueFollowups: due.length,
    renewals: renewals.length,
  };
}

export type WeeklyReport = Awaited<ReturnType<typeof getWeeklyReport>>;

/** Texto plano del correo. Solo cifras y enlaces, sin datos personales de leads. */
export function weeklyReportText(r: WeeklyReport): string {
  const money = (v: number | null) => (v === null ? "N/D" : formatMXN(Math.round(v)));
  return [
    `Semana del ${formatDate(r.fromDate)} al ${formatDate(r.toDate)}`,
    "",
    `Leads nuevos: ${r.newLeads} (de anuncios: ${r.newAdLeads})`,
    `Reservas: ${r.reservations} · Ganados: ${r.won} · Perdidos: ${r.lost}`,
    `Cobros verificados: ${formatMXN(r.verifiedCash)}`,
    `Ingresos entregados: ${formatMXN(r.deliveredRevenue)} (${r.deliveredCount} proyecto(s))`,
    `Gasto en anuncios: ${formatMXN(r.adSpend)} · CAC de la semana: ${money(r.cacWeek)} · CAC acumulado: ${money(r.cacTotal)}`,
    `Caja recuperada: ${formatMXN(r.cashRecovered)} · Saldo para recuperar equipo: ${formatMXN(r.equipmentBalance)}`,
    `Seguimientos vencidos hoy: ${r.dueFollowups} · Renovaciones en 7 días: ${r.renewals}`,
    "",
    `Panel: ${adminUrl("/admin")}`,
  ].join("\n");
}

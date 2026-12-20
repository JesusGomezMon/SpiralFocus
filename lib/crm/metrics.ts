import "server-only";
import { and, asc, eq, inArray, lte, ne, notInArray, sql, sum } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { todayCancun } from "./dates";
import { AD_SOURCES, CLIENT_STATUSES, CLOSED_STATUSES, QUALIFIED_STATUSES } from "./labels";
import { equipmentBalance, ratio } from "./money";

const { leads, payments, expenses, dailyActivity, settings, projects } = schema;

const n = (v: unknown) => Number(v ?? 0);

async function countLeads(where?: ReturnType<typeof and>) {
  const [row] = await db.select({ c: sql<number>`count(*)` }).from(leads).where(where);
  return n(row?.c);
}

/** Métricas del plan, calculadas desde la base. Denominador 0 → null ("N/D"). */
export async function getMetrics() {
  const [adSpendRow] = await db.select({ s: sum(expenses.amountCents) }).from(expenses).where(eq(expenses.category, "publicidad"));
  const [equipmentRow] = await db.select({ s: sum(expenses.amountCents) }).from(expenses).where(eq(expenses.category, "equipo"));
  const [nonEquipRow] = await db.select({ s: sum(expenses.amountCents) }).from(expenses).where(ne(expenses.category, "equipo"));
  const [allExpRow] = await db.select({ s: sum(expenses.amountCents) }).from(expenses);
  const [cashRow] = await db.select({ s: sum(payments.amountCents) }).from(payments).where(eq(payments.verified, true));
  const [adCashRow] = await db
    .select({ s: sum(payments.amountCents) })
    .from(payments)
    .innerJoin(leads, eq(leads.id, payments.leadId))
    .where(and(eq(payments.verified, true), inArray(leads.source, [...AD_SOURCES])));

  const [deliveredRow] = await db.select({ s: sum(projects.revenueCents) }).from(projects).where(eq(projects.status, "entregado"));
  const adSpend = n(adSpendRow?.s);
  const equipment = n(equipmentRow?.s);
  const nonEquipment = n(nonEquipRow?.s);
  const verifiedCash = n(cashRow?.s);
  const adCash = n(adCashRow?.s);

  const totalLeads = await countLeads();
  const qualified = await countLeads(inArray(leads.status, [...QUALIFIED_STATUSES]));
  const clients = await countLeads(inArray(leads.status, [...CLIENT_STATUSES]));
  const adLeads = await countLeads(inArray(leads.source, [...AD_SOURCES]));
  const adQualified = await countLeads(and(inArray(leads.source, [...AD_SOURCES]), inArray(leads.status, [...QUALIFIED_STATUSES])));
  const adClients = await countLeads(and(inArray(leads.source, [...AD_SOURCES]), inArray(leads.status, [...CLIENT_STATUSES])));

  const [goalRow] = await db.select().from(settings).where(eq(settings.key, "goal_14_days_cents"));
  const [today] = await db.select().from(dailyActivity).where(eq(dailyActivity.date, todayCancun()));

  return {
    adSpend,
    totalLeads,
    qualified,
    clients,
    verifiedCash,
    nonEquipment,
    equipment,
    cpl: ratio(adSpend, adLeads),
    cplQualified: ratio(adSpend, adQualified),
    cacPaid: ratio(adSpend, adClients),
    conversion: ratio(clients, totalLeads),
    roas: ratio(adCash, adSpend),
    cashRecovered: verifiedCash - n(allExpRow?.s),
    equipmentBalance: equipmentBalance(equipment, verifiedCash, nonEquipment),
    goal14: n(goalRow?.value),
    revenueDelivered: n(deliveredRow?.s),
    prospectsToday: today?.prospectsContacted ?? 0,
  };
}

/** Seguimientos vencidos o de hoy, sin leads cerrados ni marcados como no contactar. */
export async function getDueFollowups() {
  return db
    .select()
    .from(leads)
    .where(
      and(
        lte(leads.nextFollowupAt, todayCancun()),
        notInArray(leads.status, [...CLOSED_STATUSES]),
        eq(leads.doNotContact, false),
      ),
    )
    .orderBy(asc(leads.nextFollowupAt))
    .limit(50);
}

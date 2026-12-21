import "server-only";
import { and, asc, desc, eq, gte, isNotNull, lt, ne, type AnyColumn } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { todayCancun } from "./dates";

const { appointments, projects, leads, quotes, packages } = schema;

export type AgendaItem = {
  kind: "cita" | "proyecto";
  id: string;
  title: string;
  who: string | null;
  date: string;
  time: string | null;
  minutes: number;
  location: string | null;
  status: string;
  inCalendar: boolean;
  /** Color elegido al agendar (solo citas). */
  colorId: string | null;
  href: string | null;
  leadId: string | null;
  phone: string | null;
};

/**
 * Todo lo agendado en un solo lugar: citas directas de la Agenda y sesiones de proyectos.
 * `past` = antes de hoy (más recientes primero); si no, de hoy en adelante (más próximas primero).
 */
export async function getAgenda({
  past = false,
  limit = 200,
  range,
}: { past?: boolean; limit?: number; /** Entre dos fechas (AAAA-MM-DD, `to` exclusivo); ignora `past`. */ range?: { from: string; to: string } } = {}): Promise<AgendaItem[]> {
  const today = todayCancun();
  if (range) past = false;
  const dateCond = (col: AnyColumn, d: string) =>
    range ? and(gte(col, range.from), lt(col, range.to)) : past ? lt(col, d) : gte(col, d);
  const order = past ? desc : asc;

  const citas = await db
    .select()
    .from(appointments)
    .where(and(dateCond(appointments.sessionDate, today), past ? undefined : ne(appointments.status, "cancelada")))
    .orderBy(order(appointments.sessionDate), order(appointments.sessionTime))
    .limit(limit);

  const sesiones = await db
    .select({
      id: projects.id,
      date: projects.sessionDate,
      time: projects.sessionTime,
      location: projects.location,
      status: projects.status,
      calendarEventId: projects.calendarEventId,
      leadId: leads.id,
      name: leads.businessName,
      contactName: leads.contactName,
      phone: leads.phoneE164,
      pkgName: packages.name,
      minutes: packages.productionMinutes,
    })
    .from(projects)
    .innerJoin(leads, eq(leads.id, projects.leadId))
    .innerJoin(quotes, eq(quotes.id, projects.quoteId))
    .leftJoin(packages, eq(packages.id, quotes.packageId))
    .where(and(isNotNull(projects.sessionDate), dateCond(projects.sessionDate, today)))
    .orderBy(order(projects.sessionDate))
    .limit(limit);

  const items: AgendaItem[] = [
    ...citas.map((c) => ({
      kind: "cita" as const,
      id: c.id,
      title: c.title,
      who: c.contactName,
      date: c.sessionDate,
      time: c.sessionTime,
      minutes: c.durationMinutes,
      location: c.location,
      status: c.status,
      inCalendar: !!c.calendarEventId,
      colorId: c.colorId,
      href: c.leadId ? `/admin/leads/${c.leadId}` : null,
      leadId: c.leadId,
      phone: c.phoneE164,
    })),
    ...sesiones.map((s) => ({
      kind: "proyecto" as const,
      id: s.id,
      title: `Sesión · ${s.pkgName ?? "proyecto"}`,
      who: s.name ?? s.contactName,
      date: s.date!,
      time: s.time,
      minutes: s.minutes ?? 60,
      location: s.location,
      status: s.status,
      inCalendar: !!s.calendarEventId,
      colorId: null,
      href: `/admin/proyectos/${s.id}`,
      leadId: s.leadId,
      phone: s.phone,
    })),
  ];

  const key = (i: AgendaItem) => `${i.date} ${i.time ?? "00:00"}`;
  items.sort((a, b) => (past ? key(b).localeCompare(key(a)) : key(a).localeCompare(key(b))));
  return items.slice(0, limit);
}

/** Leads abiertos para ligar una cita (opcional). */
export async function leadsForAgenda() {
  return db
    .select({ id: leads.id, name: leads.businessName, contactName: leads.contactName, phone: leads.phoneE164 })
    .from(leads)
    .where(and(ne(leads.status, "perdido"), ne(leads.status, "no_contactar")))
    .orderBy(desc(leads.updatedAt))
    .limit(100);
}

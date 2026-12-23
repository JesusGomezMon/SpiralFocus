import Link from "next/link";
import { getAgenda, leadsForAgenda, type AgendaItem } from "@/lib/crm/agenda";
import { setAppointmentStatus } from "@/lib/crm/agenda-actions";
import { calendarConfigured } from "@/lib/crm/calendar";
import { addDays, formatDate, todayCancun } from "@/lib/crm/dates";
import { PROJECT_STATUS_LABEL } from "@/lib/crm/labels";
import { requireUser } from "@/lib/crm/session";
import { AgendaForm } from "../../_components/agenda-form";
import { Badge, Card, ghostButtonClass } from "../../_components/ui";

export const dynamic = "force-dynamic";

const DAY = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

function dayLabel(date: string, today: string) {
  if (date === today) return "Hoy";
  if (date === addDays(today, 1)) return "Mañana";
  const s = DAY.format(new Date(`${date}T12:00:00Z`));
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function duration(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m}` : `${h} h`;
}

const STATUS_TONE: Record<string, string> = {
  agendada: "bg-sky-100 text-sky-900",
  realizada: "bg-emerald-100 text-emerald-900",
  cancelada: "bg-stone-200 text-stone-600 line-through",
};

function Item({ item, past }: { item: AgendaItem; past: boolean }) {
  const wa = item.phone ? `https://wa.me/${item.phone.replace(/\D/g, "")}` : null;
  return (
    <li className="flex gap-3 py-3">
      <div className="w-14 shrink-0 pt-0.5 text-right">
        <div className="text-sm font-semibold text-stone-900">{item.time ?? "Día"}</div>
        <div className="text-xs text-stone-500">{item.time ? duration(item.minutes) : "completo"}</div>
      </div>
      <div className="min-w-0 flex-1 border-l-2 border-[var(--dorado)] pl-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-stone-900">{item.title}</span>
          {item.kind === "proyecto" ? (
            <Badge tone="bg-violet-100 text-violet-900">Proyecto · {PROJECT_STATUS_LABEL[item.status as keyof typeof PROJECT_STATUS_LABEL] ?? item.status}</Badge>
          ) : (
            <Badge tone={STATUS_TONE[item.status]}>{item.status}</Badge>
          )}
          {item.inCalendar && <span title="En Google Calendar">📅</span>}
        </div>
        <div className="mt-0.5 text-sm text-stone-600">
          {item.who && (item.href ? <Link className="underline" href={item.href}>{item.who}</Link> : item.who)}
          {item.location && <span> · {item.location}</span>}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {wa && (
            <a className={ghostButtonClass} href={wa} rel="noreferrer" target="_blank">
              WhatsApp
            </a>
          )}
          {item.kind === "proyecto" && item.href && (
            <Link className={ghostButtonClass} href={item.href}>
              Abrir proyecto
            </Link>
          )}
          {item.kind === "cita" && item.status === "agendada" && (
            <>
              <form autoComplete="off" action={setAppointmentStatus}>
                <input name="id" type="hidden" value={item.id} />
                <input name="status" type="hidden" value="realizada" />
                <button className={ghostButtonClass}>Realizada</button>
              </form>
              {!past && (
                <form autoComplete="off" action={setAppointmentStatus}>
                  <input name="id" type="hidden" value={item.id} />
                  <input name="status" type="hidden" value="cancelada" />
                  <button className={`${ghostButtonClass} text-red-700`}>Cancelar</button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </li>
  );
}

export default async function AgendaPage({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  await requireUser();
  const { v } = await searchParams;
  const past = v === "pasadas";
  const today = todayCancun();
  const [items, leads] = await Promise.all([getAgenda({ past }), leadsForAgenda()]);

  const byDay = new Map<string, AgendaItem[]>();
  for (const i of items) byDay.set(i.date, [...(byDay.get(i.date) ?? []), i]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
      <div className="order-2 space-y-4 lg:order-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl sm:text-4xl">Agenda</h1>
          <nav className="flex gap-2">
            <Link className={`${ghostButtonClass} ${!past ? "!border-[var(--negro)] font-medium" : ""}`} href="/admin/agenda">
              Próximas
            </Link>
            <Link className={`${ghostButtonClass} ${past ? "!border-[var(--negro)] font-medium" : ""}`} href="/admin/agenda?v=pasadas">
              Pasadas
            </Link>
          </nav>
        </div>

        {byDay.size === 0 && (
          <Card>
            <p className="text-sm text-stone-500">{past ? "Todavía no hay sesiones pasadas." : "No hay sesiones agendadas. Agenda la primera con el formulario."}</p>
          </Card>
        )}

        {[...byDay.entries()].map(([date, list]) => (
          <section className="rounded-lg border border-stone-200 bg-white px-4 py-2 shadow-sm" key={date}>
            <h2 className="flex items-baseline justify-between gap-2 border-b border-stone-100 py-2 text-lg text-stone-900">
              <span>{dayLabel(date, today)}</span>
              <span className="text-xs font-normal text-stone-500">{formatDate(date)}</span>
            </h2>
            <ul className="divide-y divide-stone-100">
              {list.map((i) => (
                <Item item={i} key={`${i.kind}-${i.id}`} past={past} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <Card className="order-1 lg:sticky lg:top-4 lg:order-2" title="Agendar sesión">
        {!calendarConfigured() && (
          <p className="mb-3 text-xs text-amber-800">Google Calendar no está configurado: la cita se guarda solo en el CRM.</p>
        )}
        <AgendaForm leads={leads} today={today} />
      </Card>
    </div>
  );
}

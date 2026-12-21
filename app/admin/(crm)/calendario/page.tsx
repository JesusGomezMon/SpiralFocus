import Link from "next/link";
import { getAgenda } from "@/lib/crm/agenda";
import { calendarConfigured, listCalendarEvents, readableCalendars } from "@/lib/crm/calendar";
import { colorHex, colorText, EVENT_COLORS } from "@/lib/crm/calendar-colors";
import { addDays, todayCancun } from "@/lib/crm/dates";
import { requireUser } from "@/lib/crm/session";
import { buttonClass, ghostButtonClass } from "../../_components/ui";

export const dynamic = "force-dynamic";

/** Lo que pinta el calendario: eventos de Google y, si no están allá, citas y sesiones del CRM. */
type Ev = {
  key: string;
  title: string;
  date: string;
  endDate: string;
  time: string | null;
  endTime: string | null;
  colorId: string;
  href: string | null;
  external: boolean;
  location: string | null;
  onlyCrm: boolean;
  /** Calendario de origen (clave de readableCalendars); las citas del CRM cuentan como del principal. */
  cal: string;
  /** Etiqueta visible cuando el evento es de otro calendario (p. ej. «Noa»). */
  who: string | null;
};

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MONTH = new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric", timeZone: "UTC" });
const DAY_LONG = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const utc = (date: string) => new Date(`${date}T12:00:00Z`);

function shiftMonth(month: string, n: number) {
  const d = utc(`${month}-01`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
}

function endTimeOf(time: string | null, minutes: number) {
  if (!time) return null;
  const [h, m] = time.split(":").map(Number);
  const t = h * 60 + m + minutes;
  return t >= 24 * 60 ? null : `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/** Color por omisión cuando solo existen en el CRM: proyectos en «Uva», citas en «Pavo real» (o el que se eligió al agendar). */
const CRM_COLOR = { proyecto: "3", cita: "7" } as const;

function Chip({ e }: { e: Ev }) {
  const style = { background: colorHex(e.colorId), color: colorText(e.colorId) };
  const label = (
    <>
      {e.who && <span className="mr-1 rounded-sm bg-black/20 px-1 font-semibold">{e.who.charAt(0)}</span>}
      {e.time && <span className="mr-1 font-semibold opacity-90">{e.time}</span>}
      {e.title}
    </>
  );
  const cls = `block truncate rounded px-1.5 py-0.5 text-[11px] leading-4 ${e.onlyCrm ? "outline-1 outline-offset-[-1px] outline-dashed outline-white/70" : ""}`;
  if (!e.href) return <span className={cls} style={style} title={e.title}>{label}</span>;
  return e.external ? (
    <a className={`${cls} hover:brightness-95`} href={e.href} rel="noreferrer" style={style} target="_blank" title={e.title}>
      {label}
    </a>
  ) : (
    <Link className={`${cls} hover:brightness-95`} href={e.href} style={style} title={e.title}>
      {label}
    </Link>
  );
}

export default async function CalendarioPage({ searchParams }: { searchParams: Promise<{ m?: string; c?: string }> }) {
  await requireUser();
  const { m, c } = await searchParams;
  const today = todayCancun();
  const month = m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) ? m : today.slice(0, 7);

  const first = `${month}-01`;
  const next = `${shiftMonth(month, 1)}-01`;
  const offset = (utc(first).getUTCDay() + 6) % 7;
  const gridStart = addDays(first, -offset);
  const daysInMonth = Math.round((utc(next).getTime() - utc(first).getTime()) / 86_400_000);
  const weeks = Math.ceil((offset + daysInMonth) / 7);
  const gridEnd = addDays(gridStart, weeks * 7);

  const calendars = readableCalendars();
  const main = calendars[0]?.key ?? "jesus";
  const filter = calendars.some((k) => k.key === c) ? c! : "todos";
  const [results, crm] = await Promise.all([
    Promise.all(calendars.map((k) => listCalendarEvents(gridStart, gridEnd, k.id))),
    getAgenda({ range: { from: gridStart, to: gridEnd }, limit: 500 }),
  ]);
  const mainOk = results[0]?.ok === true;
  const failed = calendars.map((k, i) => ({ k, r: results[i] })).filter((x) => !x.r.ok);

  const all: Ev[] = [
    ...calendars.flatMap((k, i) => {
      const r = results[i];
      if (!r.ok) return [];
      return r.events.map((e) => ({
        key: `g-${k.key}-${e.id}`,
        title: e.title,
        date: e.date,
        endDate: e.time ? e.date : e.endDate,
        time: e.time,
        endTime: e.endTime,
        colorId: e.colorId ?? k.defaultColor,
        href: e.link,
        external: true,
        location: e.location,
        onlyCrm: false,
        cal: k.key,
        who: i === 0 ? null : k.label,
      }));
    }),
    // Lo que ya está en Google no se repite; lo demás se muestra con borde punteado.
    ...crm
      .filter((i) => !(mainOk && i.inCalendar) && i.status !== "cancelada")
      .map((i) => ({
        key: `c-${i.kind}-${i.id}`,
        title: i.who && !i.title.includes(i.who) ? `${i.title} · ${i.who}` : i.title,
        date: i.date,
        endDate: i.date,
        time: i.time,
        endTime: endTimeOf(i.time, i.minutes),
        colorId: i.colorId ?? CRM_COLOR[i.kind],
        href: i.href ?? "/admin/agenda",
        external: false,
        location: i.location,
        onlyCrm: true,
        cal: main,
        who: null,
      })),
  ].sort((a, b) => `${a.date} ${a.time ?? "00:00"}`.localeCompare(`${b.date} ${b.time ?? "00:00"}`));
  const events = filter === "todos" ? all : all.filter((e) => e.cal === filter);
  const q = (o: { m?: string; c?: string }) => {
    const p = new URLSearchParams();
    const mm = o.m ?? (m ? month : undefined);
    const cc = o.c ?? filter;
    if (mm) p.set("m", mm);
    if (cc !== "todos") p.set("c", cc);
    const str = p.toString();
    return `/admin/calendario${str ? `?${str}` : ""}`;
  };

  const onDay = (d: string) => events.filter((e) => e.date <= d && d <= e.endDate);
  const days = Array.from({ length: weeks * 7 }, (_, i) => addDays(gridStart, i));
  const monthDays = days.filter((d) => d.startsWith(month) && onDay(d).length > 0);
  const usedColors = [...new Set(events.map((e) => e.colorId))];
  const gcalUrl = `https://calendar.google.com/calendar/r/month/${month.slice(0, 4)}/${Number(month.slice(5))}/1`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl">Calendario</h1>
          <p className="mt-1 text-lg text-stone-600">{cap(MONTH.format(utc(first)))}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link aria-label="Mes anterior" className={ghostButtonClass} href={q({ m: shiftMonth(month, -1) })}>
            ←
          </Link>
          <Link className={ghostButtonClass} href={filter === "todos" ? "/admin/calendario" : `/admin/calendario?c=${filter}`}>
            Hoy
          </Link>
          <Link aria-label="Mes siguiente" className={ghostButtonClass} href={q({ m: shiftMonth(month, 1) })}>
            →
          </Link>
          <Link className={buttonClass} href="/admin/agenda">
            Agendar
          </Link>
          <a className={ghostButtonClass} href={gcalUrl} rel="noreferrer" target="_blank">
            Abrir Google Calendar ↗
          </a>
        </div>
      </div>

      {!calendarConfigured() && (
        <p className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Google Calendar no está configurado aquí: solo se ven las citas y sesiones del CRM.
        </p>
      )}
      {calendars.length > 1 && (
        <nav aria-label="Calendarios" className="flex flex-wrap gap-2">
          {[{ key: "todos", label: "Todos" }, ...calendars].map((k) => (
            <Link
              aria-current={filter === k.key ? "page" : undefined}
              className={`${ghostButtonClass} ${filter === k.key ? "!border-[var(--negro)] font-medium" : ""}`}
              href={q({ c: k.key })}
              key={k.key}
            >
              {k.label}
            </Link>
          ))}
        </nav>
      )}
      {failed.map(({ k, r }) => (
        <p className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-900" key={k.key} role="alert">
          {r.ok
            ? null
            : r.notShared
              ? `No se ve el calendario de ${k.label}: falta compartirlo con el CRM (crm-calendar@spiral-focus-crm.iam.gserviceaccount.com, permiso «Ver todos los detalles de los eventos»).`
              : `No se pudo leer el calendario de ${k.label} (${r.message}).`}
        </p>
      ))}

      <div className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
        <div className="grid grid-cols-7 border-b border-stone-200 bg-stone-50 text-center text-xs font-medium text-stone-500">
          {WEEKDAYS.map((w) => (
            <div className="py-2" key={w}>
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((d, i) => {
            const list = onDay(d);
            const inMonth = d.startsWith(month);
            const isToday = d === today;
            return (
              <div
                className={`min-h-16 border-stone-100 p-1 sm:min-h-28 ${i % 7 ? "border-l" : ""} ${i >= 7 ? "border-t" : ""} ${inMonth ? "" : "bg-stone-50/70"}`}
                key={d}
              >
                <div className="mb-1 flex justify-center sm:justify-start">
                  <span
                    className={`grid size-6 place-items-center rounded-full text-xs ${
                      isToday ? "bg-[var(--negro)] font-semibold text-[var(--dorado)]" : inMonth ? "text-stone-800" : "text-stone-400"
                    }`}
                  >
                    {Number(d.slice(8))}
                  </span>
                </div>
                {/* En celular: puntos de color; en pantallas grandes: los eventos con su hora. */}
                <div className="flex flex-wrap justify-center gap-0.5 sm:hidden">
                  {list.slice(0, 4).map((e) => (
                    <span aria-hidden className="size-1.5 rounded-full" key={e.key} style={{ background: colorHex(e.colorId) }} />
                  ))}
                </div>
                <div className="hidden space-y-0.5 sm:block">
                  {list.slice(0, 3).map((e) => (
                    <Chip e={e} key={e.key} />
                  ))}
                  {list.length > 3 && <p className="px-1 text-[11px] text-stone-500">+{list.length - 3} más</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-stone-600">
        {usedColors.map((id) => (
          <span className="flex items-center gap-1.5" key={id}>
            <span className="size-3 rounded-full" style={{ background: colorHex(id) }} />
            {EVENT_COLORS[id as keyof typeof EVENT_COLORS]?.name ?? "Calendario"}
          </span>
        ))}
        {calendars.slice(1).map((k) => (
          <span className="flex items-center gap-1.5" key={k.key}>
            <span className="rounded-sm bg-stone-700 px-1 text-[10px] font-semibold text-white">{k.label.charAt(0)}</span>
            Evento del calendario de {k.label}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-full bg-stone-300 outline-1 outline-dashed outline-stone-600" />
          Borde punteado: solo está en el CRM, todavía no en Google Calendar
        </span>
      </div>

      <section className="rounded-lg border border-stone-200 bg-white px-4 py-2 shadow-sm">
        <h2 className="border-b border-stone-100 py-2 text-lg">Este mes</h2>
        {monthDays.length === 0 ? (
          <p className="py-3 text-sm text-stone-500">No hay nada agendado en este mes.</p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {monthDays.map((d) => (
              <li className="flex gap-3 py-3" key={d}>
                <div className={`w-12 shrink-0 text-center ${d === today ? "text-[var(--naranja)]" : "text-stone-700"}`}>
                  <div className="text-2xl leading-none font-semibold">{Number(d.slice(8))}</div>
                  <div className="text-[11px] uppercase">{DAY_LONG.format(utc(d)).slice(0, 3)}</div>
                </div>
                <ul className="min-w-0 flex-1 space-y-1.5">
                  {onDay(d).map((e) => (
                    <li className="flex items-start gap-2 text-sm" key={e.key}>
                      <span className="mt-1 size-2.5 shrink-0 rounded-full" style={{ background: colorHex(e.colorId) }} />
                      <div className="min-w-0">
                        <span className="text-stone-500">{e.time ? `${e.time}${e.endTime ? `–${e.endTime}` : ""}` : "Todo el día"} · </span>
                        {e.href ? (
                          e.external ? (
                            <a className="font-medium text-stone-900 underline-offset-2 hover:underline" href={e.href} rel="noreferrer" target="_blank">
                              {e.title}
                            </a>
                          ) : (
                            <Link className="font-medium text-stone-900 underline-offset-2 hover:underline" href={e.href}>
                              {e.title}
                            </Link>
                          )
                        ) : (
                          <span className="font-medium text-stone-900">{e.title}</span>
                        )}
                        {e.who && <span className="text-stone-500"> · {e.who}</span>}
                        {e.location && <span className="text-stone-500"> · {e.location}</span>}
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

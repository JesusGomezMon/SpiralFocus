import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db, schema } from "@/lib/db";
import { EXPENSE_CATEGORIES, PROJECT_STATUSES } from "@/lib/db/schema";
import { addExpense } from "@/lib/crm/actions";
import { calendarConfigured } from "@/lib/crm/calendar";
import { formatDate, formatDateTime, todayCancun } from "@/lib/crm/dates";
import { balanceDue, isMonthlyPackage } from "@/lib/crm/finance";
import { PROJECT_STATUS_LABEL } from "@/lib/crm/labels";
import { formatMXN } from "@/lib/crm/money";
import { createRenewalQuote, markLeadWon, markProjectDelivered, syncCalendarAction, updateProject } from "@/lib/crm/project-actions";
import { projectFinancials } from "@/lib/crm/projects";
import { requireUser } from "@/lib/crm/session";
import { IdeasCard } from "../../../_components/ideas-card";
import { Badge, Card, Field, Notice, Stat, buttonClass, ghostButtonClass, inputClass } from "../../../_components/ui";
import { FormMemory } from "../../../_components/form-memory";

export const dynamic = "force-dynamic";

const pct = (v: number | null) => (v === null ? "N/D" : `${(v * 100).toFixed(1)}%`);

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; aviso?: string; conflicto?: string }>;
}) {
  const { role } = await requireUser();
  const isAdmin = role === "admin";
  const { id } = await params;
  const { error, aviso, conflicto } = await searchParams;
  const { projects, leads, quotes, packages, expenses } = schema;

  const [p] = await db.select().from(projects).where(eq(projects.id, id));
  if (!p) notFound();
  const [[lead], [quote]] = await Promise.all([
    db.select().from(leads).where(eq(leads.id, p.leadId)),
    db.select().from(quotes).where(eq(quotes.id, p.quoteId)),
  ]);
  const [pkg] = quote ? await db.select().from(packages).where(eq(packages.id, quote.packageId)) : [];
  const [fin, projectExpenses] = await Promise.all([
    isAdmin ? projectFinancials(id) : null,
    isAdmin ? db.select().from(expenses).where(eq(expenses.projectId, id)).orderBy(desc(expenses.date)) : [],
  ]);
  const delivered = p.status === "entregado";
  const due = fin ? balanceDue(fin.quoteTotal, fin.verifiedPaid) : 0;
  const back = `/admin/proyectos/${p.id}`;

  return (
    <div className="space-y-6">
      <Notice error={error} aviso={aviso} />
      {conflicto && (
        <div role="alert" className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-medium">Hay otros eventos en ese horario; no se creó nada:</p>
          <ul className="mt-1 list-disc pl-5">
            {conflicto.split(" | ").map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <form autoComplete="off" action={syncCalendarAction} className="mt-2">
            <input type="hidden" name="projectId" value={p.id} />
            <input type="hidden" name="force" value="1" />
            <button className={ghostButtonClass}>Crear de todos modos</button>
          </form>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-stone-500">
            {p.id} · cotización {p.quoteId}
          </p>
          <h1 className="text-4xl">{lead?.businessName ?? lead?.contactName}</h1>
          <p className="text-stone-600">
            <Link href={`/admin/leads/${p.leadId}`} className="underline">
              Ver lead
            </Link>{" "}
            · {pkg?.name ?? quote?.packageId}
            {pkg?.deliverables ? ` · ${pkg.deliverables}` : ""}
          </p>
        </div>
        <Badge tone={delivered ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}>{PROJECT_STATUS_LABEL[p.status]}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Producción y entrega">
            <form autoComplete="off" key={p.updatedAt.getTime()} action={updateProject} className="grid gap-4 sm:grid-cols-3">
              <FormMemory id={`proyecto-${p.id}`} />
              <input type="hidden" name="projectId" value={p.id} />
              <Field label="Fecha de sesión">
                <input name="sessionDate" type="date" defaultValue={p.sessionDate ?? ""} className={inputClass} />
              </Field>
              <Field label="Hora" hint="Vacía = día completo">
                <input name="sessionTime" type="time" defaultValue={p.sessionTime ?? ""} className={inputClass} />
              </Field>
              <Field label="Estado">
                <select name="status" defaultValue={p.status} className={inputClass}>
                  {PROJECT_STATUSES.filter((s) => s !== "entregado" || delivered).map((s) => (
                    <option key={s} value={s}>
                      {PROJECT_STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="sm:col-span-3">
                <Field label="Locación">
                  <input name="location" defaultValue={p.location ?? ""} placeholder="Dirección o punto de encuentro" className={inputClass} />
                </Field>
              </div>
              <Field label="Entrega comprometida">
                <input name="deliveryDue" type="date" defaultValue={p.deliveryDue ?? ""} className={inputClass} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Enlace de entrega">
                  <input name="deliveryUrl" type="url" defaultValue={p.deliveryUrl ?? ""} placeholder="https://drive.google.com/…" className={inputClass} />
                </Field>
              </div>
              <Field label="Aprobación del cliente">
                <select name="approvalStatus" defaultValue={p.approvalStatus} className={inputClass}>
                  <option value="pendiente">Pendiente</option>
                  <option value="aprobado">Aprobado</option>
                  <option value="con_cambios">Con cambios</option>
                </select>
              </Field>
              <Field label="Permiso de publicación">
                <select name="publicationPermission" defaultValue={p.publicationPermission} className={inputClass}>
                  <option value="pendiente">Pendiente</option>
                  <option value="si">Sí</option>
                  <option value="no">No</option>
                </select>
              </Field>
              <Field label="Horas reales" hint="Sesión + edición">
                <input
                  name="actualHours"
                  inputMode="decimal"
                  defaultValue={p.actualMinutes != null ? String(Math.round((p.actualMinutes / 60) * 100) / 100) : ""}
                  className={inputClass}
                />
              </Field>
              <div className="sm:col-span-3">
                <Field label="Comentarios del cliente">
                  <textarea name="feedback" rows={2} defaultValue={p.feedback ?? ""} className={inputClass} />
                </Field>
              </div>
              <Field label="Próxima renovación" hint={isMonthlyPackage(quote?.packageId) ? "Plan mensual" : "Solo planes mensuales"}>
                <input name="nextRenewal" type="date" defaultValue={p.nextRenewal ?? ""} className={inputClass} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Notas internas">
                  <input name="notes" defaultValue={p.notes ?? ""} className={inputClass} />
                </Field>
              </div>
              <div className="sm:col-span-3">
                <button className={buttonClass}>Guardar</button>
              </div>
            </form>
          </Card>

          <IdeasCard leadId={p.leadId} projectId={p.id} back={back} />
        </div>

        <div className="space-y-6">
          <Card title="Cierre">
            {delivered ? (
              <p className="text-sm">
                Entregado {formatDateTime(p.deliveredAt)}
                {p.deliveryUrl && (
                  <>
                    {" · "}
                    <a href={p.deliveryUrl} target="_blank" rel="noreferrer" className="underline">
                      enlace
                    </a>
                  </>
                )}
              </p>
            ) : (
              <form autoComplete="off" action={markProjectDelivered}>
                <input type="hidden" name="projectId" value={p.id} />
                <button className={`${buttonClass} w-full`}>Marcar entregado</button>
                <p className="mt-2 text-xs text-stone-500">Requiere el enlace de entrega guardado. Fija el ingreso entregado.</p>
              </form>
            )}
            {isAdmin && fin && (
              <div className="mt-4 space-y-2 text-sm">
                <p>
                  Total {formatMXN(fin.quoteTotal)} · Cobrado y verificado {formatMXN(fin.verifiedPaid)}
                </p>
                <p className={due > 0 ? "text-amber-800" : "text-emerald-800"}>
                  {due > 0 ? `Saldo pendiente ${formatMXN(due)}` : "Saldo cubierto"}
                </p>
                {due > 0 && (
                  <Link href={`/admin/leads/${p.leadId}#cotizaciones`} className={ghostButtonClass}>
                    Registrar saldo en la cotización
                  </Link>
                )}
                {lead?.status === "ganado" ? (
                  <Badge tone="bg-emerald-200 text-emerald-950">Ganado</Badge>
                ) : (
                  <form autoComplete="off" action={markLeadWon}>
                    <input type="hidden" name="projectId" value={p.id} />
                    <button className={`${ghostButtonClass} w-full`} disabled={!delivered || due > 0}>
                      Marcar ganado
                    </button>
                  </form>
                )}
              </div>
            )}
          </Card>

          <Card title="Google Calendar">
            {!calendarConfigured() ? (
              <p className="text-sm text-stone-500">Sin configurar. Ver docs/PRODUCCION.md.</p>
            ) : (
              <>
                <p className="text-sm">{p.calendarEventId ? "Evento sincronizado." : "Sin evento todavía."}</p>
                <form autoComplete="off" action={syncCalendarAction} className="mt-3">
                  <input type="hidden" name="projectId" value={p.id} />
                  <button className={ghostButtonClass} disabled={!p.sessionDate}>
                    {p.calendarEventId ? "Actualizar evento" : "Crear evento"}
                  </button>
                </form>
                {!p.sessionDate && <p className="mt-2 text-xs text-stone-500">Guarda primero la fecha de sesión.</p>}
              </>
            )}
          </Card>

          {p.nextRenewal && (
            <Card title="Renovación">
              <p className="text-sm">
                Siguiente ciclo: <strong>{formatDate(p.nextRenewal)}</strong>
              </p>
              <p className="mt-1 text-xs text-stone-500">El aviso interno llega 7 días antes. Nada se cobra solo.</p>
              {isAdmin && (
                <form autoComplete="off" action={createRenewalQuote} className="mt-3">
                  <FormMemory id={`renovacion-${p.id}`} />
                  <input type="hidden" name="projectId" value={p.id} />
                  <button className={ghostButtonClass}>Crear cotización de renovación</button>
                </form>
              )}
            </Card>
          )}

          {isAdmin && fin && (
            <Card title="Margen real">
              <div className="grid grid-cols-2 gap-2">
                <Stat label="Ingreso" value={formatMXN(fin.revenueCents)} hint={delivered ? "Entregado" : "Según cotización"} />
                <Stat label="Gastos directos" value={formatMXN(fin.directExpensesCents)} />
                <Stat label="Margen" value={formatMXN(fin.marginCents)} hint={pct(fin.marginPct)} />
                <Stat label="Margen por hora" value={fin.marginPerHourCents === null ? "N/D" : formatMXN(fin.marginPerHourCents)} />
              </div>
              {projectExpenses.length > 0 && (
                <ul className="mt-3 divide-y divide-stone-100 text-sm">
                  {projectExpenses.map((e) => (
                    <li key={e.id} className="flex justify-between py-1.5">
                      <span>
                        {e.id} · {e.category} · {formatDate(e.date)}
                        {e.notes ? ` · ${e.notes}` : ""}
                      </span>
                      <span>{formatMXN(e.amountCents)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <form autoComplete="off" action={addExpense} className="mt-3 grid gap-2">
                <FormMemory id={`gasto-proyecto-${p.id}`} />
                <input type="hidden" name="projectId" value={p.id} />
                <input type="hidden" name="back" value="proyecto" />
                <input type="hidden" name="date" value={todayCancun()} />
                <div className="grid grid-cols-2 gap-2">
                  <select name="category" aria-label="Categoría" defaultValue="transporte" className={inputClass}>
                    {EXPENSE_CATEGORIES.filter((c) => c !== "equipo").map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <input name="amount" inputMode="decimal" required aria-label="Monto" placeholder="Monto" className={inputClass} />
                </div>
                <input name="notes" aria-label="Notas" placeholder="Gasolina, locación, asistente…" className={inputClass} />
                <button className={ghostButtonClass}>Agregar gasto al proyecto</button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

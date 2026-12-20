import { asc, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db, schema } from "@/lib/db";
import { LEAD_STATUSES, PAYMENT_METHODS, PAYMENT_TYPES } from "@/lib/db/schema";
import { addPayment, changeLeadStatus, createQuote, logLeadActivity, setQuoteStatus, verifyPayment } from "@/lib/crm/actions";
import { formatDate, formatDateTime } from "@/lib/crm/dates";
import { SECTOR_LABEL, SOURCE_LABEL, STATUS_LABEL, STATUS_TONE } from "@/lib/crm/labels";
import { formatMXN } from "@/lib/crm/money";
import { requireAdmin } from "@/lib/crm/session";
import { Badge, Card, Field, Notice, buttonClass, ghostButtonClass, inputClass } from "../../../_components/ui";

export const dynamic = "force-dynamic";

const QUOTE_NEXT: Record<string, { status: string; label: string }[]> = {
  borrador: [{ status: "aprobada", label: "Aprobar" }],
  aprobada: [{ status: "enviada", label: "Marcar enviada" }],
  enviada: [
    { status: "aceptada", label: "Aceptada" },
    { status: "rechazada", label: "Rechazada" },
    { status: "vencida", label: "Vencida" },
  ],
};

export default async function LeadPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; aviso?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { error, aviso } = await searchParams;
  const { leads, leadEvents, quotes, payments, packages } = schema;

  const [lead] = await db.select().from(leads).where(eq(leads.id, id));
  if (!lead) notFound();

  const [events, leadQuotes, leadPayments, pkgs] = await Promise.all([
    db.select().from(leadEvents).where(eq(leadEvents.leadId, id)).orderBy(desc(leadEvents.createdAt), desc(leadEvents.id)),
    db.select().from(quotes).where(eq(quotes.leadId, id)).orderBy(desc(quotes.createdAt)),
    db.select().from(payments).where(eq(payments.leadId, id)).orderBy(asc(payments.createdAt)),
    db.select().from(packages).where(eq(packages.active, true)).orderBy(asc(packages.sortOrder)),
  ]);

  const avisoText = aviso === "duplicado" ? "Ya existía un lead con ese teléfono; te traje a su ficha en lugar de crear otro." : undefined;

  return (
    <div className="space-y-6">
      <Notice error={error} aviso={avisoText} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-stone-500">{lead.id}</p>
          <h1 className="text-4xl">{lead.businessName ?? lead.contactName}</h1>
          {lead.businessName && <p className="text-stone-600">{lead.contactName}</p>}
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={STATUS_TONE[lead.status]}>{STATUS_LABEL[lead.status]}</Badge>
          <Badge>Prioridad {lead.priority}</Badge>
          {lead.doNotContact && <Badge tone="bg-red-200 text-red-950">No contactar</Badge>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Datos" className="lg:col-span-1">
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
            <dt className="text-stone-500">WhatsApp</dt>
            <dd>
              {lead.phoneE164 ? (
                <a className="underline" href={`https://wa.me/${lead.phoneE164.slice(1)}`} target="_blank" rel="noreferrer">
                  {lead.phoneE164}
                </a>
              ) : (
                "—"
              )}
            </dd>
            <dt className="text-stone-500">Instagram</dt>
            <dd>{lead.instagram ?? "—"}</dd>
            <dt className="text-stone-500">Correo</dt>
            <dd className="break-all">{lead.email ?? "—"}</dd>
            <dt className="text-stone-500">Origen</dt>
            <dd>
              {SOURCE_LABEL[lead.source]}
              {lead.campaign ? ` · ${lead.campaign}` : ""}
            </dd>
            <dt className="text-stone-500">Servicio</dt>
            <dd>{lead.serviceInterest ?? "—"}</dd>
            <dt className="text-stone-500">Sector</dt>
            <dd>{lead.sector ? SECTOR_LABEL[lead.sector] : "—"}</dd>
            <dt className="text-stone-500">Ciudad</dt>
            <dd>{lead.city ?? "—"}</dd>
            <dt className="text-stone-500">Fecha deseada</dt>
            <dd>{formatDate(lead.desiredDate)}</dd>
            <dt className="text-stone-500">Presupuesto</dt>
            <dd>{lead.estimatedBudgetCents === null ? "—" : formatMXN(lead.estimatedBudgetCents)}</dd>
            <dt className="text-stone-500">Consentimiento</dt>
            <dd>{lead.consentStatus.replace("_", " ")}</dd>
            <dt className="text-stone-500">Seguimiento</dt>
            <dd>{formatDate(lead.nextFollowupAt)}</dd>
            <dt className="text-stone-500">Último contacto</dt>
            <dd>{formatDateTime(lead.lastContactAt)}</dd>
          </dl>
          {lead.notes && <p className="mt-3 whitespace-pre-wrap rounded bg-stone-50 p-3 text-sm">{lead.notes}</p>}
          {lead.lostReason && <p className="mt-3 text-sm text-red-800">Motivo de pérdida: {lead.lostReason}</p>}
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card title="Registrar contacto o nota">
            <form action={logLeadActivity} className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
              <input type="hidden" name="leadId" value={lead.id} />
              <Field label="Qué pasó">
                <input name="note" required placeholder="Le envié ideas por WhatsApp…" className={inputClass} />
              </Field>
              <Field label="Próximo seguimiento">
                <input name="nextFollowupAt" type="date" className={inputClass} />
              </Field>
              <div className="flex gap-2">
                <button name="kind" value="contact" className={buttonClass}>
                  Contacto
                </button>
                <button name="kind" value="note" className={ghostButtonClass}>
                  Nota
                </button>
              </div>
            </form>
          </Card>

          <Card title="Cambiar estado">
            <form action={changeLeadStatus} className="grid gap-3 sm:grid-cols-[auto_1fr_auto] sm:items-end">
              <input type="hidden" name="leadId" value={lead.id} />
              <Field label="Nuevo estado">
                <select name="status" defaultValue={lead.status} className={inputClass}>
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Motivo de pérdida o comentario">
                <input name="lostReason" className={inputClass} />
              </Field>
              <button className={buttonClass}>Actualizar</button>
            </form>
            <p className="mt-2 text-xs text-stone-500">Reservado requiere un anticipo verificado. Perdido requiere motivo.</p>
          </Card>

          <Card title="Cotizaciones y pagos" id="cotizaciones">
            <form action={createQuote} className="grid gap-3 rounded-md bg-stone-50 p-3 sm:grid-cols-4 sm:items-end">
              <input type="hidden" name="leadId" value={lead.id} />
              <Field label="Paquete">
                <select name="packageId" defaultValue={lead.serviceInterest ?? ""} required className={inputClass}>
                  <option value="" disabled>
                    Elegir…
                  </option>
                  {pkgs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {formatMXN(p.priceCents)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Extras (MXN)">
                <input name="extras" inputMode="decimal" placeholder="0" className={inputClass} />
              </Field>
              <Field label="Vigencia">
                <input name="validUntil" type="date" className={inputClass} />
              </Field>
              <button className={buttonClass}>Crear borrador</button>
              <div className="sm:col-span-4">
                <Field label="Descripción">
                  <input name="description" placeholder="Locación, entregables extra, condiciones…" className={inputClass} />
                </Field>
              </div>
            </form>

            {leadQuotes.length === 0 && <p className="mt-4 text-sm text-stone-500">Sin cotizaciones todavía.</p>}
            <div className="mt-4 space-y-4">
              {leadQuotes.map((q) => {
                const qPayments = leadPayments.filter((p) => p.quoteId === q.id);
                const paid = qPayments.filter((p) => p.verified).reduce((a, p) => a + p.amountCents, 0);
                return (
                  <div key={q.id} className="rounded-md border border-stone-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <Link href={`/admin/cotizaciones/${q.id}`} className="font-medium underline">
                          {q.id}
                        </Link>{" "}
                        · {q.packageId} <Badge>{q.status}</Badge>
                      </div>
                      <div className="flex gap-2">
                        {(QUOTE_NEXT[q.status] ?? []).map((n) => (
                          <form key={n.status} action={setQuoteStatus}>
                            <input type="hidden" name="quoteId" value={q.id} />
                            <input type="hidden" name="status" value={n.status} />
                            <button className={ghostButtonClass}>{n.label}</button>
                          </form>
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-sm">
                      Total <strong>{formatMXN(q.totalCents)}</strong> · Anticipo {formatMXN(q.depositCents)} · Cobrado y verificado{" "}
                      {formatMXN(paid)} · Saldo {formatMXN(q.totalCents - paid)}
                    </p>
                    <p className="text-xs text-stone-500">Vigente hasta {formatDate(q.validUntil)}</p>

                    {qPayments.length > 0 && (
                      <ul className="mt-3 divide-y divide-stone-100 text-sm">
                        {qPayments.map((p) => (
                          <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                            <span>
                              {p.id} · {p.type} · {formatMXN(p.amountCents)} · {p.method} · {formatDate(p.date)}
                              {p.reference ? ` · ${p.reference}` : ""}
                            </span>
                            {p.verified ? (
                              <Badge tone="bg-emerald-100 text-emerald-900">Verificado</Badge>
                            ) : (
                              <form action={verifyPayment}>
                                <input type="hidden" name="paymentId" value={p.id} />
                                <button className={ghostButtonClass}>Verificar</button>
                              </form>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}

                    {["aprobada", "enviada", "aceptada"].includes(q.status) && (
                      <form action={addPayment} className="mt-3 grid gap-2 sm:grid-cols-5 sm:items-end">
                        <input type="hidden" name="quoteId" value={q.id} />
                        <select name="type" aria-label="Tipo" className={inputClass}>
                          {PAYMENT_TYPES.map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                        <input name="amount" inputMode="decimal" aria-label="Monto" placeholder={String(q.depositCents / 100)} className={inputClass} />
                        <select name="method" aria-label="Método" className={inputClass}>
                          {PAYMENT_METHODS.map((m) => (
                            <option key={m}>{m}</option>
                          ))}
                        </select>
                        <input name="reference" aria-label="Referencia" placeholder="Últimos 4 dígitos" className={inputClass} />
                        <button className={ghostButtonClass}>Registrar pago</button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card title="Historial">
            <ol className="space-y-2 text-sm">
              {events.map((e) => (
                <li key={e.id} className="border-l-2 border-[var(--dorado)] pl-3">
                  <div className="text-xs text-stone-500">
                    {formatDateTime(e.createdAt)} · {e.actor ?? "sistema"}
                  </div>
                  <div>
                    {e.type === "created" && "Lead creado"}
                    {e.type === "status_change" && `${e.fromStatus ? STATUS_LABEL[e.fromStatus] : "—"} → ${e.toStatus ? STATUS_LABEL[e.toStatus] : "—"}`}
                    {e.type === "contact" && "Contacto"}
                    {e.type === "note" && "Nota"}
                    {e.note && <span className="text-stone-600">: {e.note}</span>}
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}

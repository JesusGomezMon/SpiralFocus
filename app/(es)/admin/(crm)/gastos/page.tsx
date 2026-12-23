import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { db, schema } from "@/lib/db";
import { EXPENSE_CATEGORIES } from "@/lib/db/schema";
import { addExpense } from "@/lib/crm/actions";
import { formatDate, todayCancun } from "@/lib/crm/dates";
import { formatMXN } from "@/lib/crm/money";
import { requireAdmin } from "@/lib/crm/session";
import { Card, Field, Notice, buttonClass, inputClass } from "../../_components/ui";
import { FormMemory } from "../../_components/form-memory";

export const dynamic = "force-dynamic";

export default async function ExpensesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  const [rows, projectOptions] = await Promise.all([
    db.select().from(schema.expenses).orderBy(desc(schema.expenses.date), desc(schema.expenses.id)),
    db
      .select({ id: schema.projects.id, name: schema.leads.businessName, contactName: schema.leads.contactName })
      .from(schema.projects)
      .innerJoin(schema.leads, eq(schema.leads.id, schema.projects.leadId))
      .orderBy(desc(schema.projects.createdAt))
      .limit(100),
  ]);
  const total = rows.reduce((a, r) => a + r.amountCents, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-4xl">Gastos</h1>
      <Notice error={error} />
      <Card title="Registrar gasto">
        <form autoComplete="off" action={addExpense} className="grid gap-3 sm:grid-cols-3">
          <FormMemory id="gasto" />
          <Field label="Fecha">
            <input name="date" type="date" defaultValue={todayCancun()} className={inputClass} />
          </Field>
          <Field label="Categoría" hint="Publicidad alimenta CPL, CAC y ROAS">
            <select name="category" className={inputClass}>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Monto (MXN)">
            <input name="amount" inputMode="decimal" required className={inputClass} />
          </Field>
          <Field label="Campaña">
            <input name="campaign" placeholder="Test01" className={inputClass} />
          </Field>
          <Field label="Comprobante">
            <input name="receiptReference" className={inputClass} />
          </Field>
          <Field label="Notas">
            <input name="notes" className={inputClass} />
          </Field>
          <Field label="Proyecto" hint="Para calcular el margen real por trabajo">
            <select name="projectId" defaultValue="" className={inputClass}>
              <option value="">General (sin proyecto)</option>
              {projectOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} · {p.name ?? p.contactName}
                </option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-3">
            <button className={buttonClass}>Guardar gasto</button>
          </div>
        </form>
      </Card>
      <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
        <table className="sf-rtable w-full text-left text-sm">
          <thead className="bg-stone-100 text-xs uppercase tracking-wide text-stone-600">
            <tr>
              <th className="px-3 py-2">Folio</th>
              <th className="px-3 py-2">Fecha</th>
              <th className="px-3 py-2">Categoría</th>
              <th className="px-3 py-2">Proyecto</th>
              <th className="px-3 py-2 text-right">Monto</th>
              <th className="px-3 py-2">Notas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.map((r) => (
              <tr key={r.id}>
                <td data-label="Folio" className="px-3 py-2">{r.id}</td>
                <td data-label="Fecha" className="px-3 py-2">{formatDate(r.date)}</td>
                <td data-label="Categoría" className="px-3 py-2">{r.category}</td>
                <td data-label="Proyecto" className="px-3 py-2">
                  {r.projectId ? (
                    <Link href={`/admin/proyectos/${r.projectId}`} className="underline">
                      {r.projectId}
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
                <td data-label="Monto" className="px-3 py-2 text-right">{formatMXN(r.amountCents)}</td>
                <td data-label="Notas" className="px-3 py-2 text-stone-600">{r.notes ?? "—"}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-medium">
              <td className="px-3 py-2" colSpan={4}>
                Total
              </td>
              <td className="px-3 py-2 text-right">{formatMXN(total)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

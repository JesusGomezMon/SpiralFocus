import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { CONSENT_STATUSES, LEAD_SOURCES, SECTORS } from "@/lib/db/schema";
import { createLead } from "@/lib/crm/actions";
import { todayCancun } from "@/lib/crm/dates";
import { SECTOR_LABEL, SOURCE_LABEL } from "@/lib/crm/labels";
import { requireAdmin } from "@/lib/crm/session";
import { Card, Field, Notice, buttonClass, inputClass } from "../../../_components/ui";

export default async function NewLeadPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  const pkgs = await db.select().from(schema.packages).where(eq(schema.packages.active, true)).orderBy(asc(schema.packages.sortOrder));

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-4xl">Nuevo lead</h1>
      <Notice error={error} />
      <Card>
        <form action={createLead} className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre de contacto *">
            <input name="contactName" required autoFocus className={inputClass} />
          </Field>
          <Field label="Negocio">
            <input name="businessName" className={inputClass} />
          </Field>
          <Field label="WhatsApp / teléfono" hint="10 dígitos; se guarda como +52">
            <input name="phone" type="tel" inputMode="tel" className={inputClass} />
          </Field>
          <Field label="Instagram">
            <input name="instagram" placeholder="@negocio" className={inputClass} />
          </Field>
          <Field label="Correo">
            <input name="email" type="email" className={inputClass} />
          </Field>
          <Field label="Origen *">
            <select name="source" defaultValue="whatsapp_ads" className={inputClass}>
              {LEAD_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {SOURCE_LABEL[s]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Campaña" hint="p. ej. Test01-A">
            <input name="campaign" className={inputClass} />
          </Field>
          <Field label="Servicio de interés">
            <select name="serviceInterest" defaultValue="" className={inputClass}>
              <option value="">Sin definir</option>
              {pkgs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Sector">
            <select name="sector" defaultValue="" className={inputClass}>
              <option value="">Sin definir</option>
              {SECTORS.map((s) => (
                <option key={s} value={s}>
                  {SECTOR_LABEL[s]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Ciudad">
            <input name="city" defaultValue="Cancún" className={inputClass} />
          </Field>
          <Field label="Fecha deseada">
            <input name="desiredDate" type="date" className={inputClass} />
          </Field>
          <Field label="Presupuesto aproximado (MXN)">
            <input name="estimatedBudget" inputMode="decimal" className={inputClass} />
          </Field>
          <Field label="Prioridad" hint="Alta: servicio + fecha + presupuesto">
            <select name="priority" defaultValue="media" className={inputClass}>
              <option value="alta">Alta</option>
              <option value="media">Media</option>
              <option value="baja">Baja</option>
            </select>
          </Field>
          <Field label="Consentimiento de contacto">
            <select name="consentStatus" defaultValue="otorgado" className={inputClass}>
              {CONSENT_STATUSES.map((c) => (
                <option key={c} value={c}>
                  {c.replace("_", " ")}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Próximo seguimiento">
            <input name="nextFollowupAt" type="date" defaultValue={todayCancun()} className={inputClass} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Notas">
              <textarea name="notes" rows={3} className={inputClass} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <button className={`${buttonClass} w-full sm:w-auto`}>Guardar lead</button>
          </div>
        </form>
      </Card>
    </div>
  );
}

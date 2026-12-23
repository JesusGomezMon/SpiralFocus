import { CONSENT_STATUSES, LEAD_SOURCES, SECTORS } from "@/lib/db/schema";
import type { schema } from "@/lib/db";
import { todayCancun } from "@/lib/crm/dates";
import { SECTOR_LABEL, SOURCE_LABEL } from "@/lib/crm/labels";
import { PhoneInput } from "./phone-input";
import { Field, inputClass } from "./ui";

type Lead = typeof schema.leads.$inferSelect;
type Pkg = { id: string; name: string };

/** Campos del lead, compartidos por el alta y la edición. */
export function LeadFields({ pkgs, lead }: { pkgs: Pkg[]; lead?: Lead }) {
  return (
    <>
      <Field label="Nombre de contacto *">
        <input name="contactName" required autoFocus={!lead} defaultValue={lead?.contactName} className={inputClass} />
      </Field>
      <Field label="Negocio">
        <input name="businessName" defaultValue={lead?.businessName ?? ""} className={inputClass} />
      </Field>
      <Field label="WhatsApp / teléfono" hint="10 dígitos; se guarda como +52">
        <PhoneInput defaultValue={lead?.phoneE164 ?? ""} className={inputClass} placeholder="998 123 4567" />
      </Field>
      <Field label="Instagram">
        <input name="instagram" placeholder="@negocio" defaultValue={lead?.instagram ?? ""} className={inputClass} />
      </Field>
      <Field label="Correo">
        <input name="email" type="email" defaultValue={lead?.email ?? ""} className={inputClass} />
      </Field>
      <Field label="Origen *">
        <select name="source" defaultValue={lead?.source ?? "whatsapp_ads"} className={inputClass}>
          {LEAD_SOURCES.map((s) => (
            <option key={s} value={s}>
              {SOURCE_LABEL[s]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Campaña" hint="p. ej. Test01-A">
        <input name="campaign" defaultValue={lead?.campaign ?? ""} className={inputClass} />
      </Field>
      <Field label="Servicio de interés">
        <select name="serviceInterest" defaultValue={lead?.serviceInterest ?? ""} className={inputClass}>
          <option value="">Sin definir</option>
          {pkgs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Sector">
        <select name="sector" defaultValue={lead?.sector ?? ""} className={inputClass}>
          <option value="">Sin definir</option>
          {SECTORS.map((s) => (
            <option key={s} value={s}>
              {SECTOR_LABEL[s]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Ciudad">
        <input name="city" defaultValue={lead ? (lead.city ?? "") : "Cancún"} className={inputClass} />
      </Field>
      <Field label="Fecha deseada">
        <input name="desiredDate" type="date" defaultValue={lead?.desiredDate ?? ""} className={inputClass} />
      </Field>
      <Field label="Presupuesto aproximado (MXN)">
        <input
          name="estimatedBudget"
          inputMode="decimal"
          defaultValue={lead?.estimatedBudgetCents != null ? String(lead.estimatedBudgetCents / 100) : ""}
          className={inputClass}
        />
      </Field>
      <Field label="Prioridad" hint="Alta: servicio + fecha + presupuesto">
        <select name="priority" defaultValue={lead?.priority ?? "media"} className={inputClass}>
          <option value="alta">Alta</option>
          <option value="media">Media</option>
          <option value="baja">Baja</option>
        </select>
      </Field>
      <Field label="Consentimiento de contacto">
        <select name="consentStatus" defaultValue={lead?.consentStatus ?? "otorgado"} className={inputClass}>
          {CONSENT_STATUSES.map((c) => (
            <option key={c} value={c}>
              {c.replace("_", " ")}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Próximo seguimiento">
        <input name="nextFollowupAt" type="date" defaultValue={lead ? (lead.nextFollowupAt ?? "") : todayCancun()} className={inputClass} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Notas">
          <textarea name="notes" rows={3} defaultValue={lead?.notes ?? ""} className={inputClass} />
        </Field>
      </div>
    </>
  );
}

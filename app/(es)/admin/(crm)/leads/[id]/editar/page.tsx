import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db, schema } from "@/lib/db";
import { updateLead } from "@/lib/crm/actions";
import { requireUser } from "@/lib/crm/session";
import { LeadFields } from "../../../../_components/lead-fields";
import { Card, Notice, buttonClass, ghostButtonClass } from "../../../../_components/ui";
import { FormMemory } from "../../../../_components/form-memory";

export const dynamic = "force-dynamic";

export default async function EditLeadPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireUser();
  const { id } = await params;
  const { error } = await searchParams;
  const [lead] = await db.select().from(schema.leads).where(eq(schema.leads.id, id));
  if (!lead) notFound();
  const pkgs = await db.select().from(schema.packages).orderBy(asc(schema.packages.sortOrder));

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs text-stone-500">{lead.id}</p>
      <h1 className="mb-4 text-4xl">Editar datos</h1>
      <Notice error={error} />
      <Card>
        <form autoComplete="off" action={updateLead} className="grid gap-4 sm:grid-cols-2">
          <FormMemory id={`lead-editar-${lead.id}`} />
          <input type="hidden" name="leadId" value={lead.id} />
          <LeadFields pkgs={pkgs} lead={lead} />
          <div className="flex gap-2 sm:col-span-2">
            <button className={buttonClass}>Guardar cambios</button>
            <Link href={`/admin/leads/${lead.id}`} className={ghostButtonClass}>
              Cancelar
            </Link>
          </div>
        </form>
      </Card>
      <p className="mt-3 text-xs text-stone-500">El historial registra qué campos cambiaron. «Revocado» en consentimiento marca el lead como no contactar.</p>
    </div>
  );
}

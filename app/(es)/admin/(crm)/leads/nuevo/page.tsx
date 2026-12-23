import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { createLead } from "@/lib/crm/actions";
import { requireUser } from "@/lib/crm/session";
import { LeadFields } from "../../../_components/lead-fields";
import { Card, Notice, buttonClass } from "../../../_components/ui";
import { FormMemory } from "../../../_components/form-memory";

export default async function NewLeadPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireUser();
  const { error } = await searchParams;
  const pkgs = await db.select().from(schema.packages).where(eq(schema.packages.active, true)).orderBy(asc(schema.packages.sortOrder));

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-4xl">Nuevo lead</h1>
      <Notice error={error} />
      <Card>
        <form autoComplete="off" action={createLead} className="grid gap-4 sm:grid-cols-2">
          <FormMemory id="lead-nuevo" />
          <LeadFields pkgs={pkgs} />
          <div className="sm:col-span-2">
            <button className={`${buttonClass} w-full sm:w-auto`}>Guardar lead</button>
          </div>
        </form>
      </Card>
    </div>
  );
}

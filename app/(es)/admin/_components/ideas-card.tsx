import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { IDEA_KINDS } from "@/lib/db/schema";
import { formatDateTime } from "@/lib/crm/dates";
import { addIdea, setIdeaStatus } from "@/lib/crm/project-actions";
import { Badge, Card, Field, buttonClass, ghostButtonClass, inputClass } from "./ui";
import { FormMemory } from "./form-memory";

const KIND_LABEL: Record<(typeof IDEA_KINDS)[number], string> = { reel: "Propuesta de reel", tomas: "Lista de tomas", texto: "Texto / copy" };
const STATUS_TONE: Record<string, string> = {
  idea: "bg-stone-100 text-stone-800",
  aprobada: "bg-emerald-100 text-emerald-900",
  usada: "bg-sky-100 text-sky-900",
  descartada: "bg-red-50 text-red-800",
};
const NEXT: Record<string, { status: string; label: string }[]> = {
  idea: [
    { status: "aprobada", label: "Aprobar" },
    { status: "descartada", label: "Descartar" },
  ],
  aprobada: [{ status: "usada", label: "Marcar usada" }],
};

/** W08: ideas, guiones y listas de tomas por cliente. Todo se escribe y se revisa a mano. */
export async function IdeasCard({ leadId, projectId, back }: { leadId: string; projectId?: string; back: string }) {
  const ideas = await db.select().from(schema.contentIdeas).where(eq(schema.contentIdeas.leadId, leadId)).orderBy(desc(schema.contentIdeas.createdAt));

  return (
    <Card title="Ideas y guiones" id="ideas">
      <form autoComplete="off" action={addIdea} className="grid gap-3 rounded-md bg-stone-50 p-3 sm:grid-cols-[auto_1fr]">
        <FormMemory id={`idea-${projectId ?? leadId}`} />
        <input type="hidden" name="leadId" value={leadId} />
        <input type="hidden" name="back" value={back} />
        {projectId && <input type="hidden" name="projectId" value={projectId} />}
        <Field label="Tipo">
          <select name="kind" className={inputClass}>
            {IDEA_KINDS.map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Título">
          <input name="title" required maxLength={200} placeholder="Reel «detrás de la barra», 20 s" className={inputClass} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Detalle" hint="Gancho, escenas, tomas, texto del post, música sugerida…">
            <textarea name="body" rows={3} maxLength={2000} className={inputClass} />
          </Field>
        </div>
        <div>
          <button className={buttonClass}>Agregar</button>
        </div>
      </form>

      {ideas.length === 0 ? (
        <p className="mt-4 text-sm text-stone-500">Sin ideas todavía.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {ideas.map((i) => (
            <li key={i.id} className="rounded-md border border-stone-200 p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  <span className="text-xs text-stone-500">{KIND_LABEL[i.kind]}</span> · <strong>{i.title}</strong>{" "}
                  <Badge tone={STATUS_TONE[i.status]}>{i.status}</Badge>
                  {i.projectId && <span className="text-xs text-stone-500"> · {i.projectId}</span>}
                </span>
                <span className="flex gap-2">
                  {(NEXT[i.status] ?? []).map((n) => (
                    <form autoComplete="off" key={n.status} action={setIdeaStatus}>
                      <input type="hidden" name="id" value={i.id} />
                      <input type="hidden" name="status" value={n.status} />
                      <input type="hidden" name="back" value={back} />
                      <button className={ghostButtonClass}>{n.label}</button>
                    </form>
                  ))}
                </span>
              </div>
              {i.body && <p className="mt-2 whitespace-pre-wrap text-stone-700">{i.body}</p>}
              <p className="mt-1 text-xs text-stone-400">
                {formatDateTime(i.createdAt)} · {i.actor ?? "—"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

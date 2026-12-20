/**
 * Exporta la base (local o Turso) a un archivo SQL con INSERTs, tabla por tabla.
 * Uso: DATABASE_URL=… DATABASE_AUTH_TOKEN=… npx tsx scripts/backup.ts salida.sql
 * Restaurar: crear una base vacía, `npm run db:migrate` y ejecutar el archivo (p. ej. `turso db shell <db> < salida.sql`).
 */
import { writeFileSync } from "node:fs";
import { createClient, type InValue } from "@libsql/client";

const out = process.argv[2] ?? "backup.sql";
const client = createClient({ url: process.env.DATABASE_URL ?? "file:./data/crm.db", authToken: process.env.DATABASE_AUTH_TOKEN });

function literal(v: InValue): string {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number" || typeof v === "bigint") return String(v);
  if (typeof v === "boolean") return v ? "1" : "0";
  if (v instanceof Date) return String(v.getTime());
  if (v instanceof ArrayBuffer || ArrayBuffer.isView(v)) return `X'${Buffer.from(v as ArrayBuffer).toString("hex")}'`;
  return `'${String(v).replaceAll("'", "''")}'`;
}

async function main() {
  const tables = await client.execute(
    "select name from sqlite_master where type = 'table' and name not like 'sqlite_%' and name not like '__drizzle%' and name <> 'rate_limits' order by name",
  );
  const lines = [`-- Respaldo Spiral Focus CRM ${new Date().toISOString()}`, "PRAGMA foreign_keys = OFF;", "BEGIN;"];
  let total = 0;
  for (const row of tables.rows) {
    const name = String(row.name);
    const res = await client.execute(`select * from "${name}"`);
    lines.push(`DELETE FROM "${name}";`);
    for (const r of res.rows) {
      const cols = res.columns.map((c) => `"${c}"`).join(", ");
      const vals = res.columns.map((c) => literal(r[c] as InValue)).join(", ");
      lines.push(`INSERT INTO "${name}" (${cols}) VALUES (${vals});`);
    }
    total += res.rows.length;
    console.log(`${name}: ${res.rows.length}`);
  }
  lines.push("COMMIT;", "PRAGMA foreign_keys = ON;", "");
  writeFileSync(out, lines.join("\n"));
  console.log(`Listo: ${total} filas en ${out}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

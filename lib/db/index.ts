import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

/**
 * Local: DATABASE_URL=file:./data/crm.db (SQLite).
 * Producción (Vercel): DATABASE_URL=libsql://<db>.turso.io + DATABASE_AUTH_TOKEN.
 * Vercel no conserva archivos entre despliegues, por eso producción usa Turso (libSQL, compatible con SQLite).
 */
const url = process.env.DATABASE_URL ?? "file:./data/crm.db";

const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });

export const db = drizzle(client, { schema });
export { schema };

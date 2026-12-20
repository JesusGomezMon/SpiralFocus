import "server-only";
import { createHash } from "node:crypto";
import { eq, lt } from "drizzle-orm";
import { db, schema } from "@/lib/db";

const { rateLimits } = schema;

/** Llave anónima: hash con sal secreta; la IP o el teléfono nunca se guardan en claro. */
function keyFor(scope: string, value: string): string {
  const salt = process.env.AUTH_SECRET ?? "sf-local";
  return `${scope}:${createHash("sha256").update(`${salt}:${scope}:${value}`).digest("hex").slice(0, 40)}`;
}

/**
 * Ventana fija respaldada en la base (funciona en serverless). Devuelve true si el envío está permitido.
 * No es estrictamente atómico; basta para frenar abuso de un formulario público.
 */
export async function allowHit(scope: string, value: string, limit: number, windowMs: number): Promise<boolean> {
  const key = keyFor(scope, value);
  const now = Date.now();
  const [row] = await db.select().from(rateLimits).where(eq(rateLimits.key, key));
  if (!row || row.windowStart + windowMs <= now) {
    await db
      .insert(rateLimits)
      .values({ key, windowStart: now, count: 1 })
      .onConflictDoUpdate({ target: rateLimits.key, set: { windowStart: now, count: 1 } });
    return true;
  }
  if (row.count >= limit) return false;
  await db.update(rateLimits).set({ count: row.count + 1 }).where(eq(rateLimits.key, key));
  return true;
}

/** Limpieza de ventanas viejas; la llama el cron diario. */
export async function purgeRateLimits(olderThanMs = 2 * 24 * 60 * 60 * 1000) {
  await db.delete(rateLimits).where(lt(rateLimits.windowStart, Date.now() - olderThanMs));
}

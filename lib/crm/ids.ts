import "server-only";
import { randomBytes } from "node:crypto";
import { like, sql } from "drizzle-orm";
import type { SQLiteColumn, SQLiteTable } from "drizzle-orm/sqlite-core";
import { db } from "@/lib/db";
import { todayCancun } from "./dates";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I

export function newLeadId(): string {
  const bytes = randomBytes(4);
  const suffix = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `SF-${todayCancun().replaceAll("-", "")}-${suffix}`;
}

/** Siguiente folio secuencial: Q-0001, P-0001, G-0001, PR-0001. */
export async function nextSequentialId(table: SQLiteTable, idColumn: SQLiteColumn, prefix: string): Promise<string> {
  const [row] = await db
    .select({ maxId: sql<string | null>`max(${idColumn})` })
    .from(table)
    .where(like(idColumn, `${prefix}-%`));
  const last = row?.maxId ? Number.parseInt(row.maxId.slice(prefix.length + 1), 10) : 0;
  return `${prefix}-${String(last + 1).padStart(4, "0")}`;
}

/** Reglas de dinero y métricas del CRM. Todo en centavos MXN. */

export const DEFAULT_DEPOSIT_PCT = 50;

export function quoteTotals(subtotalCents: number, extrasCents = 0, depositPct = DEFAULT_DEPOSIT_PCT) {
  if (!Number.isInteger(subtotalCents) || !Number.isInteger(extrasCents)) {
    throw new Error("Los montos deben ser enteros en centavos");
  }
  if (subtotalCents < 0 || extrasCents < 0) throw new Error("Los montos no pueden ser negativos");
  if (depositPct < 0 || depositPct > 100) throw new Error("El anticipo debe estar entre 0 y 100%");
  const totalCents = subtotalCents + extrasCents;
  const depositCents = Math.round((totalCents * depositPct) / 100);
  return { subtotalCents, extrasCents, totalCents, depositCents, balanceCents: totalCents - depositCents };
}

/** División segura: con denominador 0 devuelve null (se muestra "N/D"), nunca infinito. */
export function ratio(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : numerator / denominator;
}

export function formatMXN(cents: number | null): string {
  if (cents === null) return "N/D";
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(cents / 100);
}

/** Saldo para recuperar equipo = MAX(0, inversión − (cobros verificados − gastos sin equipo)). */
export function equipmentBalance(equipmentCents: number, verifiedCashCents: number, nonEquipmentExpensesCents: number) {
  return Math.max(0, equipmentCents - (verifiedCashCents - nonEquipmentExpensesCents));
}

/** Normaliza teléfonos de México a E.164. Devuelve null si no se puede. */
/** Número internacional escrito con «+» y lada (8 a 15 dígitos), para clientes de fuera de México. */
export function toE164Intl(raw: string | null | undefined): string | null {
  if (!raw || !raw.trim().startsWith("+")) return null;
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : null;
}

/** Qué tiene mal un teléfono de México, en palabras; null si está bien o vacío. */
export function phoneProblem(raw: string | null | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  if (toE164MX(raw)) return null;
  const n = raw.replace(/\D/g, "").length;
  return `El WhatsApp debe tener 10 dígitos (escribiste ${n})`;
}

export function toE164MX(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+52${digits}`;
  if (digits.length === 12 && digits.startsWith("52")) return `+${digits}`;
  if (digits.length === 13 && digits.startsWith("521")) return `+52${digits.slice(3)}`;
  return null;
}

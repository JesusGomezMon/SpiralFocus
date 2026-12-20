/** Reglas puras de saldo, cierre y margen por proyecto. Todo en centavos MXN. */
import { ratio } from "./money";

/** Saldo pendiente de una cotización con lo cobrado y verificado. Nunca negativo. */
export function balanceDue(totalCents: number, verifiedPaidCents: number): number {
  return Math.max(0, totalCents - verifiedPaidCents);
}

/** Un trabajo se puede marcar como ganado solo si está entregado y el saldo verificado está completo. */
export function canMarkWon(input: { delivered: boolean; totalCents: number; verifiedPaidCents: number }): string | null {
  if (!input.delivered) return "Primero marca el proyecto como entregado";
  if (balanceDue(input.totalCents, input.verifiedPaidCents) > 0) return "Falta cobrar y verificar el saldo";
  return null;
}

/** Margen real de un trabajo: ingreso − gastos ligados al proyecto. Con horas reales calcula el margen por hora. */
export function projectMargin(revenueCents: number, directExpensesCents: number, actualMinutes: number | null) {
  const marginCents = revenueCents - directExpensesCents;
  return {
    revenueCents,
    directExpensesCents,
    marginCents,
    marginPct: ratio(marginCents, revenueCents),
    marginPerHourCents: actualMinutes ? Math.round(marginCents / (actualMinutes / 60)) : null,
  };
}

/** Paquetes con ciclo mensual (W09): se avisa 7 días antes de renovar; nunca se cobra solo. */
export function isMonthlyPackage(packageId: string | null | undefined): boolean {
  return !!packageId && packageId.endsWith("_MENSUAL");
}

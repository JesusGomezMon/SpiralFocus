/** Regla del plan: alta = servicio + fecha + presupuesto; media = falta alguno; baja = sin servicio. La decide un humano. */
export function suggestPriority(input: {
  serviceInterest?: string | null;
  desiredDate?: string | null;
  estimatedBudgetCents?: number | null;
}): "alta" | "media" | "baja" {
  if (!input.serviceInterest) return "baja";
  if (input.desiredDate && input.estimatedBudgetCents) return "alta";
  return "media";
}

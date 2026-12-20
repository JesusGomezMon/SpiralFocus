/**
 * Datos iniciales idempotentes: paquetes, configuración e inversión en equipo.
 * Uso: npm run db:seed   (se puede correr varias veces sin duplicar)
 */
import { db, schema } from "../lib/db";

const pkg = (
  id: string,
  name: string,
  line: "personal" | "business",
  price: number,
  deliverables: string,
  productionMinutes: number | null,
  revisionLimit: number | null,
  estimatedCost: number | null,
  sortOrder: number,
  active = true,
  notes: string | null = null,
) => ({
  id,
  name,
  line,
  priceCents: price * 100,
  deliverables,
  productionMinutes,
  revisionLimit,
  estimatedCostCents: estimatedCost === null ? null : estimatedCost * 100,
  sortOrder,
  active,
  notes,
});

const packages = [
  pkg("MINI_SESION", "Mini sesión", "personal", 899, "20 min; 5 fotos editadas; hasta 4 personas", 20, null, null, 1),
  pkg("FAMILIAR", "Familiar", "personal", 1499, "40 min; 10 fotos editadas; hasta 6 personas", 40, null, null, 2),
  pkg("PREMIUM_PERSONAL", "Premium personal", "personal", 2199, "60 min; 18 fotos y reel breve; hasta 8 personas", 60, 1, null, 3, false, "Opcional: cotizar según alcance"),
  pkg("FOTO_EXTRA", "Fotografía adicional", "personal", 150, "1 fotografía editada adicional", null, null, null, 4),
  pkg("REEL_INDIVIDUAL", "Reel individual", "business", 899, "1 reel editado; acordar duración, material y producción", null, 1, null, 5, true, "Validar la revisión incluida antes de ofrecer"),
  pkg("BUSINESS_EXPRESS", "Business Express", "business", 1499, "1 h de producción; 10 fotos editadas; 1 reel comercial", 60, 1, 200, 6),
  pkg("BUSINESS_PRO", "Business Pro", "business", 2999, "2 h de producción; 20 fotos; 3 reels; dirección creativa", 120, 1, 350, 7),
  pkg("GROWTH_MENSUAL", "Growth mensual", "business", 4500, "2 sesiones al mes; 30 fotos; 4 reels; planeación de contenido", null, 1, null, 8),
  pkg("PREMIUM_MENSUAL", "Premium mensual", "business", 7500, "4 sesiones al mes; 50 fotos; 8 reels; dirección creativa y calendario", null, 1, null, 9),
];

const settings = [
  { key: "timezone", value: "America/Cancun" },
  { key: "currency", value: "MXN" },
  { key: "deposit_pct", value: "50" },
  { key: "goal_14_days_cents", value: String(10_000 * 100) },
  { key: "goal_monthly_cents", value: String(25_000 * 100) },
  { key: "ads_budget_approved_cents", value: "0" }, // 700 propuesto, NO autorizado
  { key: "target_cpl_qualified_cents", value: String(50 * 100) },
  { key: "target_cac_cents", value: String(250 * 100) },
  { key: "daily_prospects_target", value: "15" },
];

const equipment = [
  { id: "G-0001", amount: 90062, notes: "Neewer ST-200SS" },
  { id: "G-0002", amount: 115000, notes: "Godox EazyFlow Octa 60" },
  { id: "G-0003", amount: 147060, notes: "Reflector Godox 5 en 1. VERIFICAR: la referencia inicial era 673.28" },
  { id: "G-0004", amount: 53189, notes: "Godox S2" },
  { id: "G-0005", amount: 154000, notes: "Godox X3S" },
].map((e) => ({
  id: e.id,
  date: "2026-12-19",
  category: "equipo" as const,
  amountCents: e.amount,
  receiptReference: "Pedido 19 dic",
  notes: e.notes,
}));

async function main() {
  for (const p of packages) {
    await db.insert(schema.packages).values(p).onConflictDoUpdate({ target: schema.packages.id, set: p });
  }
  await db.insert(schema.settings).values(settings).onConflictDoNothing();
  await db.insert(schema.expenses).values(equipment).onConflictDoNothing();
  console.log(`Seed listo: ${packages.length} paquetes, ${settings.length} ajustes, ${equipment.length} gastos de equipo.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

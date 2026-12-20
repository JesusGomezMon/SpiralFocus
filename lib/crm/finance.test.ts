import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, addMonths } from "./dates";
import { balanceDue, canMarkWon, isMonthlyPackage, projectMargin } from "./finance";

test("saldo pendiente nunca es negativo", () => {
  assert.equal(balanceDue(149900, 74950), 74950);
  assert.equal(balanceDue(149900, 149900), 0);
  assert.equal(balanceDue(149900, 200000), 0);
});

test("ganado exige entrega y saldo completo", () => {
  assert.match(canMarkWon({ delivered: false, totalCents: 100, verifiedPaidCents: 100 }) ?? "", /entregado/);
  assert.match(canMarkWon({ delivered: true, totalCents: 100, verifiedPaidCents: 50 }) ?? "", /saldo/);
  assert.equal(canMarkWon({ delivered: true, totalCents: 100, verifiedPaidCents: 100 }), null);
});

test("margen por proyecto", () => {
  const m = projectMargin(149900, 20000, 90);
  assert.equal(m.marginCents, 129900);
  assert.equal(m.marginPerHourCents, 86600);
  assert.ok(Math.abs((m.marginPct ?? 0) - 129900 / 149900) < 1e-9);
  assert.equal(projectMargin(0, 0, null).marginPct, null);
  assert.equal(projectMargin(1000, 0, null).marginPerHourCents, null);
});

test("renovaciones: meses y paquetes mensuales", () => {
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2026-12-15", 1), "2027-01-15");
  assert.equal(addDays("2026-12-28", 7), "2027-01-04");
  assert.ok(isMonthlyPackage("GROWTH_MENSUAL"));
  assert.ok(!isMonthlyPackage("BUSINESS_PRO"));
  assert.ok(!isMonthlyPackage(null));
});

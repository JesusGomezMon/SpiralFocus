import assert from "node:assert/strict";
import { test } from "node:test";
import { equipmentBalance, phoneProblem, quoteTotals, ratio, toE164Intl, toE164MX } from "./money";

test("cotizaciones: casos conocidos del plan", () => {
  assert.deepEqual(quoteTotals(149900), { subtotalCents: 149900, extrasCents: 0, totalCents: 149900, depositCents: 74950, balanceCents: 74950 });
  assert.equal(quoteTotals(299900).depositCents, 149950);
  const familiarMas3 = quoteTotals(149900, 3 * 15000);
  assert.equal(familiarMas3.totalCents, 194900);
  assert.equal(familiarMas3.depositCents, 97450);
});

test("cotizaciones: rechaza montos inválidos", () => {
  assert.throws(() => quoteTotals(1499.5));
  assert.throws(() => quoteTotals(-1));
  assert.throws(() => quoteTotals(100, 0, 120));
});

test("métricas: denominador 0 da N/D", () => {
  assert.equal(ratio(70000, 0), null);
  assert.equal(ratio(1, 4), 0.25);
});

test("saldo de equipo", () => {
  assert.equal(equipmentBalance(559311, 97450, 15000), 476861);
  assert.equal(equipmentBalance(559311, 1_000_000, 0), 0);
});

test("teléfonos a E.164", () => {
  assert.equal(toE164MX("998 123 4567"), "+529981234567");
  assert.equal(toE164MX("+52 1 998 123 4567"), "+529981234567");
  assert.equal(toE164MX("529981234567"), "+529981234567");
  assert.equal(toE164MX("12345"), null);
});

test("teléfono internacional: solo con «+» y de 8 a 15 dígitos", () => {
  assert.equal(toE164Intl("+1 (555) 123-4567"), "+15551234567");
  assert.equal(toE164Intl("+44 7700 900123"), "+447700900123");
  assert.equal(toE164Intl("555 123 4567"), null);
  assert.equal(toE164Intl("+12345"), null);
});

test("phoneProblem explica qué tiene mal un teléfono", () => {
  assert.equal(phoneProblem(""), null);
  assert.equal(phoneProblem("998 123 4567"), null);
  assert.equal(phoneProblem("+52 998 123 4567"), null);
  assert.equal(phoneProblem("99812345678"), "El WhatsApp debe tener 10 dígitos (escribiste 11)");
  assert.equal(phoneProblem("998 123"), "El WhatsApp debe tener 10 dígitos (escribiste 6)");
});

import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { mapFieldData, parseLeadgenEvents, verifyMetaSignature } from "./meta";
import { suggestPriority } from "./priority";

const secret = "app-secret-de-prueba";
const sign = (body: string) => "sha256=" + createHmac("sha256", secret).update(body).digest("hex");

test("firma: acepta la correcta y rechaza alteraciones", () => {
  const body = '{"object":"page"}';
  assert.equal(verifyMetaSignature(body, sign(body), secret), true);
  assert.equal(verifyMetaSignature(body + " ", sign(body), secret), false);
  assert.equal(verifyMetaSignature(body, null, secret), false);
  assert.equal(verifyMetaSignature(body, "sha256=abc", secret), false);
  assert.equal(verifyMetaSignature(body, sign(body), ""), false);
});

test("eventos: solo leadgen de páginas", () => {
  const payload = {
    object: "page",
    entry: [
      {
        changes: [
          { field: "leadgen", value: { leadgen_id: "111", page_id: "9", form_id: "7", ad_id: "5", adgroup_id: "4" } },
          { field: "feed", value: { post_id: "x" } },
          { field: "leadgen", value: {} },
        ],
      },
    ],
  };
  assert.deepEqual(parseLeadgenEvents(payload), [{ leadgenId: "111", pageId: "9", formId: "7", adId: "5", adsetId: "4" }]);
  assert.deepEqual(parseLeadgenEvents({ object: "user", entry: [] }), []);
  assert.deepEqual(parseLeadgenEvents(null), []);
});

test("field_data: campos conocidos y preguntas personalizadas", () => {
  const m = mapFieldData([
    { name: "first_name", values: ["Ana"] },
    { name: "last_name", values: ["Prueba"] },
    { name: "EMAIL", values: ["Ana@Example.com"] },
    { name: "phone_number", values: ["+52 998 123 4567"] },
    { name: "company_name", values: ["Café Prueba"] },
    { name: "que_quieres_mostrar", values: ["Menú nuevo"] },
  ]);
  assert.equal(m.contactName, "Ana Prueba");
  assert.equal(m.email, "ana@example.com");
  assert.equal(m.phone, "+52 998 123 4567");
  assert.equal(m.businessName, "Café Prueba");
  assert.equal(m.extraNotes, "que quieres mostrar: Menú nuevo");
});

test("prioridad sugerida", () => {
  assert.equal(suggestPriority({}), "baja");
  assert.equal(suggestPriority({ serviceInterest: "FAMILIAR" }), "media");
  assert.equal(suggestPriority({ serviceInterest: "FAMILIAR", desiredDate: "2027-01-08", estimatedBudgetCents: 150000 }), "alta");
});

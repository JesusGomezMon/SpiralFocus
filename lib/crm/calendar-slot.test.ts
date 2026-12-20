import assert from "node:assert/strict";
import { test } from "node:test";
import { eventIdFor, slotRange } from "./calendar-slot";

test("ID de evento: determinista y válido para Google (base32hex, 5–1024)", () => {
  const a = eventIdFor("PR-0001", "SF-20261220-4AXG");
  assert.equal(a, eventIdFor("PR-0001", "SF-20261220-4AXG"));
  assert.notEqual(a, eventIdFor("PR-0002", "SF-20261220-4AXG"));
  assert.match(a, /^[a-v0-9]{5,1024}$/);
});

test("horario en Cancún (UTC−5) y día completo", () => {
  const timed = slotRange({ date: "2027-01-10", time: "10:00", minutes: 40 });
  assert.equal(timed.allDay, false);
  assert.equal(timed.start.toISOString(), "2027-01-10T15:00:00.000Z");
  assert.equal(timed.end.toISOString(), "2027-01-10T15:40:00.000Z");
  const day = slotRange({ date: "2027-01-10", time: null, minutes: 60 });
  assert.equal(day.allDay, true);
  assert.equal(day.start.toISOString(), "2027-01-10T05:00:00.000Z");
  assert.equal(day.end.toISOString(), "2027-01-11T05:00:00.000Z");
});

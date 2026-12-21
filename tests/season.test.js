import test from "node:test";
import assert from "node:assert/strict";
import { resolveSeason } from "../netlify/shared/season.js";

const summer = new Date("2026-07-01T12:00:00Z");
const christmas = new Date("2026-12-25T12:00:00Z");

test("Christmas begins and ends at midnight in Accra", () => {
  assert.equal(resolveSeason({ now: new Date("2026-11-30T23:59:00Z") }), null);
  assert.equal(resolveSeason({ now: new Date("2026-12-01T00:00:00Z") }), "christmas");
  assert.equal(resolveSeason({ now: new Date("2027-01-02T23:59:59Z") }), "christmas");
  assert.equal(resolveSeason({ now: new Date("2027-01-03T00:00:00Z") }), null);
});

test("EDOS settings take precedence over the calendar; unknown settings use the date", () => {
  assert.equal(resolveSeason({ setting: "off", now: christmas }), null);
  assert.equal(resolveSeason({ setting: "christmas", now: summer }), "christmas");
  for (const setting of ["auto", undefined, null, "unknown"]) {
    assert.equal(resolveSeason({ setting, now: summer }), null);
    assert.equal(resolveSeason({ setting, now: christmas }), "christmas");
  }
});

test("recognised page overrides take precedence over settings and dates", () => {
  assert.equal(resolveSeason({ setting: "off", now: summer, override: "christmas" }), "christmas");
  assert.equal(resolveSeason({ setting: "christmas", now: christmas, override: "off" }), null);
  assert.equal(resolveSeason({ setting: "off", now: christmas, override: "unknown" }), null);
  assert.equal(resolveSeason({ now: christmas, override: "" }), "christmas");
});

const { test } = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const Module = require("node:module");
const source = ts.transpileModule(
  fs.readFileSync("src/lib/booking-domain.ts", "utf8"),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText;
const m = new Module("domain");
m._compile(source, "domain.js");
const { validWindow, overlaps, pricing, slotInstant } = m.exports;
test("IST midnight crosses UTC date correctly", () =>
  assert.equal(
    slotInstant("2030-01-02", "00:15").toISOString(),
    "2030-01-01T18:45:00.000Z",
  ));
test("invalid dates, past dates, reversed windows are rejected", () => {
  for (const [d, a, b] of [
    ["2030-02-30", "09:00", "10:00"],
    ["bad", "09:00", "10:00"],
    ["2030-01-01", "25:00", "26:00"],
    ["2030-01-01", "10:00", "09:00"],
    ["2020-01-01", "09:00", "10:00"],
  ])
    assert.equal(validWindow(d, a, b), false);
});
test("adjacent windows are allowed; partial and contained overlap rejected", () => {
  const a = { startTime: "09:00", endTime: "10:00" };
  assert.equal(overlaps(a, { startTime: "10:00", endTime: "11:00" }), false);
  assert.equal(overlaps(a, { startTime: "09:30", endTime: "10:30" }), true);
  assert.equal(overlaps(a, { startTime: "09:15", endTime: "09:45" }), true);
});
test("pricing prorates duration and conserves paise", () => {
  assert.deepEqual(pricing(1000, "09:00", "09:30"), {
    totalAmount: 500,
    platformFee: 75,
    trainerPayout: 425,
  });
  const p = pricing(999.99, "09:00", "10:30");
  assert.equal(
    Math.round((p.platformFee + p.trainerPayout) * 100),
    Math.round(p.totalAmount * 100),
  );
});
test("online sessions are half price, with half the admin payout", () => {
  const online = pricing(1000, "09:00", "10:00", 1500, 700, "ONLINE");
  assert.deepEqual(online, { totalAmount: 500, platformFee: 150, trainerPayout: 350 });
  const home = pricing(1000, "09:00", "10:00", 1500, 700, "CLIENT_HOME");
  assert.deepEqual(home, { totalAmount: 1000, platformFee: 300, trainerPayout: 700 });
  const commission = pricing(1000, "09:00", "10:00", 1500, null, "ONLINE");
  assert.deepEqual(commission, { totalAmount: 500, platformFee: 75, trainerPayout: 425 });
});
const areas = new Module("areas");
areas._compile(
  ts.transpileModule(fs.readFileSync("src/lib/service-areas.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  "areas.js",
);
test("every service area has a map point and distances look right", () => {
  const { SERVICE_AREAS, areaDistanceKm } = areas.exports;
  for (const a of SERVICE_AREAS)
    assert.equal(areaDistanceKm(a, "Peenya, Bengaluru") === null, false, a);
  assert.equal(areaDistanceKm("Peenya, Bengaluru", "Peenya, Bengaluru"), 0);
  const near = areaDistanceKm("Peenya, Bengaluru", "Yeshwanthpur, Bengaluru");
  const far = areaDistanceKm("Nelamangala, Bengaluru", "Electronic City, Bengaluru");
  assert.ok(near >= 1 && near <= 5, `Peenya-Yeshwanthpur ${near}`);
  assert.ok(far >= 35 && far <= 60, `Nelamangala-E City ${far}`);
  assert.equal(areaDistanceKm("Mysuru", "Peenya, Bengaluru"), null);
});

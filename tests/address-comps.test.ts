import assert from "node:assert/strict";
import test from "node:test";
import {
  parseDealMachineCollection,
  parsePhotonCollection,
  parsePhotonFeature,
  stateCode,
  formatFullAddress,
} from "../src/lib/address-suggest.ts";
import { mapDealMachineComp, saleDateOnly, selectSoldComps } from "../src/lib/arv-comps.ts";
import { calculateArv } from "../src/lib/arv.ts";

test("Photon and DealMachine address suggestions parse to a full US label", () => {
  const photon = parsePhotonCollection({
    features: [
      {
        properties: {
          housenumber: "2607",
          street: "Boulevard Place",
          city: "Sparrows Point",
          state: "Maryland",
          postcode: "21219",
          countrycode: "US",
        },
      },
      {
        properties: {
          housenumber: "10",
          street: "Downing Street",
          city: "London",
          countrycode: "GB",
        },
      },
    ],
  });
  assert.equal(photon.length, 1);
  assert.equal(photon[0].label, "2607 Boulevard Place, Sparrows Point MD 21219");
  assert.equal(photon[0].state, "MD");
  assert.equal(photon[0].source, "photon");
  assert.equal(parsePhotonFeature({ properties: { name: "Cafe", countrycode: "FR" } }), null);

  const dealmachine = parseDealMachineCollection({
    data: [
      {
        label: "2607 Boulevard Pl, Sparrows Point, MD 21219",
        property_id: "prop_62611469",
        address: { address: "2607 Boulevard Pl", city: "Sparrows Point", state: "MD", zip: "21219" },
      },
    ],
  });
  assert.equal(dealmachine[0].propertyId, "prop_62611469");
  assert.equal(dealmachine[0].street, "2607 Boulevard Pl");
  assert.equal(stateCode("Maryland"), "MD");
  assert.equal(formatFullAddress({ street: "123 Main St", city: "Austin", state: "TX", zip: "78704" }), "123 Main St, Austin TX 78704");
});

test("sold comps are mapped from DealMachine and listings or incomplete rows are dropped", () => {
  const sale = mapDealMachineComp({
    type: "sale",
    address: "2414 ESTELLE AVE",
    display_line_1: "2414 Estelle Ave",
    display_line_2: "Sparrows Point, MD, 21219",
    bedrooms: 0,
    bathrooms: 2,
    sqft: 2512,
    sale_price: 520000,
    sale_date: "2026-09-24T00:00:00.000Z",
    distance: 0.88,
    match_score: { overall: 64 },
  });
  assert.ok(sale);
  assert.equal(sale.address, "2414 Estelle Ave, Sparrows Point, MD, 21219");
  assert.equal(sale.salePrice, 520000);
  assert.equal(sale.sqft, 2512);
  assert.equal(sale.beds, null);
  assert.equal(sale.baths, 2);
  assert.equal(sale.saleDate, "2026-09-24");
  assert.equal(sale.distanceMiles, 0.88);
  assert.equal(saleDateOnly("2026-09-24T00:00:00.000Z"), "2026-09-24");
  assert.equal(mapDealMachineComp({ type: "listing", sale_price: 100, sqft: 1000, display_line_1: "1 Main" }), null);
  assert.equal(mapDealMachineComp({ type: "sale", sale_price: 100, sqft: 0, display_line_1: "1 Main" }), null);
});

test("nearby sold comps are preferred, and an empty source list stays empty", () => {
  const rows = [
    { type: "sale", display_line_1: "Close One", display_line_2: "Town, MD, 21219", sqft: 2600, sale_price: 400000, sale_date: "2026-08-01", distance: 0.4 },
    { type: "sale", display_line_1: "Close Two", display_line_2: "Town, MD, 21219", sqft: 2700, sale_price: 410000, sale_date: "2026-07-01", distance: 0.6 },
    { type: "sale", display_line_1: "Close Three", display_line_2: "Town, MD, 21219", sqft: 2500, sale_price: 390000, sale_date: "2026-06-01", distance: 0.9 },
    { type: "sale", display_line_1: "Farther", display_line_2: "Town, MD, 21219", sqft: 2550, sale_price: 500000, sale_date: "2026-09-01", distance: 1.8 },
    { type: "listing", display_line_1: "Active", display_line_2: "Town, MD, 21219", sqft: 2600, sale_price: 450000, distance: 0.2 },
  ];
  const selected = selectSoldComps(rows, 2760);
  assert.equal(selected.length, 3);
  assert.deepEqual(selected.map((comp) => comp.address.split(",")[0]), ["Close One", "Close Two", "Close Three"]);
  assert.equal(selectSoldComps([], 2760).length, 0);
  assert.equal(selectSoldComps([{ type: "sale", display_line_1: "No price", sqft: 2000 }], 2000).length, 0);
});

test("ARV uses only mapped sold comps and stays blank when none exist", () => {
  const subject = { address: "2607 Boulevard Pl, Sparrows Point, MD 21219", sqft: 2760, beds: null, baths: 2 };
  const empty = calculateArv(subject, [], { repairs: null, assignmentFee: null, arvPercent: 70 });
  assert.equal(empty.arv, null);
  const comps = selectSoldComps(
    [
      { type: "sale", display_line_1: "2414 Estelle Ave", display_line_2: "Sparrows Point, MD, 21219", sqft: 2512, sale_price: 520000, sale_date: "2026-09-24", distance: 0.88 },
    ],
    2760,
  );
  const math = calculateArv(subject, comps, { repairs: null, assignmentFee: null, arvPercent: 70 });
  assert.ok(math.averagePerSqft != null);
  assert.equal(Math.round(math.averagePerSqft ?? 0), 207);
  assert.equal(math.arv != null, true);
  assert.equal(Math.round(math.arv ?? 0), Math.round((520000 / 2512) * 2760));
});

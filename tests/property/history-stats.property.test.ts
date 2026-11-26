import { describe, it } from "vitest";
import fc from "fast-check";
import {
  computeZoneHistory,
  type CatalogEventInput,
} from "@/domain/seismic/history-stats";
import { assertOpts } from "./arbitraries";

const arbEvent: fc.Arbitrary<CatalogEventInput> = fc.record({
  id: fc.uuid(),
  mag: fc.double({ min: 4.5, max: 8.5, noNaN: true }),
  place: fc.constant("test"),
  time: fc
    .integer({ min: 1900, max: 2020 })
    .chain((y) =>
      fc
        .integer({ min: 1, max: 12 })
        .map(
          (m) =>
            `${y}-${String(m).padStart(2, "0")}-15T12:00:00.000Z`,
        ),
    ),
  lat: fc.double({ min: -18, max: -8, noNaN: true }),
  lng: fc.double({ min: -80, max: -70, noNaN: true }),
  depthKm: fc.option(fc.double({ min: 0, max: 200, noNaN: true }), {
    nil: null,
  }),
  url: fc.constant("https://earthquake.usgs.gov/earthquakes/eventpage/x"),
});

const home = { lat: -12.0464, lng: -77.0428 };
const asOf = { year: 2020, month: 12, day: 31 };
const source = {
  name: "USGS ComCat" as const,
  builtAt: "2020-12-31T00:00:00.000Z",
  params: "property-test",
};

describe("zone history properties (22.1)", () => {
  it("byBand sums to total for same period (all scored events)", () => {
    fc.assert(
      fc.property(fc.array(arbEvent, { maxLength: 40 }), (events) => {
        const h = computeZoneHistory(events, {
          home,
          radiusKm: 300,
          asOf,
          source,
        });
        const bandSum = h.byBand.m5 + h.byBand.m6 + h.byBand.m7plus;
        return bandSum === h.totals.since1900;
      }),
      assertOpts(),
    );
  });

  it("larger radius never lowers counts", () => {
    fc.assert(
      fc.property(fc.array(arbEvent, { maxLength: 40 }), (events) => {
        const small = computeZoneHistory(events, {
          home,
          radiusKm: 100,
          asOf,
          source,
        });
        const large = computeZoneHistory(events, {
          home,
          radiusKm: 300,
          asOf,
          source,
        });
        return (
          large.totals.since1900 >= small.totals.since1900 &&
          large.totals.since1973 >= small.totals.since1973 &&
          large.byBand.m5 >= small.byBand.m5 &&
          large.byBand.m6 >= small.byBand.m6 &&
          large.byBand.m7plus >= small.byBand.m7plus
        );
      }),
      assertOpts(),
    );
  });
});

import { describe, expect, it } from "vitest";
import {
  agoYearsMonths,
  computeZoneHistory,
  parseCivilDate,
  type CatalogEventInput,
} from "@/domain/seismic/history-stats";
import fixture from "../fixtures/zone-history-12.json";

const asOf = parseCivilDate(fixture.asOf)!;

describe("zone history stats (22.1)", () => {
  it("fixture of 12 events → exact counts and last-event ago", () => {
    const history = computeZoneHistory(
      fixture.events as CatalogEventInput[],
      {
        home: fixture.home,
        radiusKm: fixture.radiusKm,
        asOf,
        source: fixture.source as {
          name: "USGS ComCat";
          builtAt: string;
          params: string;
        },
      },
    );

    expect(history.totals).toEqual(fixture.expected.totals);
    expect(history.byBand).toEqual(fixture.expected.byBand);
    expect(history.strongest?.id).toBe(fixture.expected.strongestId);
    expect(history.lastM5?.id).toBe(fixture.expected.lastM5.id);
    expect(history.lastM5?.agoYears).toBe(fixture.expected.lastM5.agoYears);
    expect(history.lastM5?.agoMonths).toBe(fixture.expected.lastM5.agoMonths);
    expect(history.lastM6?.id).toBe(fixture.expected.lastM6.id);
    expect(history.lastM6?.agoYears).toBe(fixture.expected.lastM6.agoYears);
    expect(history.lastM6?.agoMonths).toBe(fixture.expected.lastM6.agoMonths);
    expect(history.source.name).toBe("USGS ComCat");
    expect(history.byDecade.length).toBeGreaterThan(0);
  });

  it("agoYearsMonths floors calendar difference", () => {
    expect(
      agoYearsMonths("2018-03-15T10:00:00.000Z", {
        year: 2020,
        month: 12,
        day: 31,
      }),
    ).toEqual({ agoYears: 2, agoMonths: 9 });
  });

  it("excludes events beyond radius (epicentral only)", () => {
    const history = computeZoneHistory(
      fixture.events as CatalogEventInput[],
      {
        home: fixture.home,
        radiusKm: fixture.radiusKm,
        asOf,
        source: fixture.source as {
          name: "USGS ComCat";
          builtAt: string;
          params: string;
        },
      },
    );
    expect(history.totals.since1900).toBe(11);
    expect(history.byBand.m5 + history.byBand.m6 + history.byBand.m7plus).toBe(
      11,
    );
  });
});


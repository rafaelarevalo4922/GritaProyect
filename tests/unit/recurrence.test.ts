import { describe, expect, it } from "vitest";
import {
  computeRecurrenceBand,
  pAtLeastOne,
  rate,
  recurrenceCrossCheck,
  roundProbability,
} from "@/domain/seismic/recurrence";

describe("recurrence (22.2)", () => {
  it("rate = count / years", () => {
    const events = [
      { mag: 6.1, year: 1980 },
      { mag: 6.5, year: 1990 },
      { mag: 7.0, year: 2000 },
      { mag: 5.9, year: 2010 },
    ];
    const r = rate(events, 6, 1973, 2020);
    expect(r.count).toBe(3);
    expect(r.yearsSpan).toBe(47);
    expect(r.lambda).toBeCloseTo(3 / 47, 10);
  });

  it("pAtLeastOne = 1 - exp(-λt)", () => {
    expect(pAtLeastOne(0, 10)).toBe(0);
    expect(pAtLeastOne(0.1, 10)).toBeCloseTo(1 - Math.exp(-1), 10);
  });

  it("rounds probabilities per R50.5", () => {
    expect(roundProbability(0.05)).toEqual({ kind: "less_than", threshold: 10 });
    expect(roundProbability(0.09)).toEqual({ kind: "less_than", threshold: 10 });
    expect(roundProbability(0.12).kind).toBe("percent");
    expect((roundProbability(0.12) as { value: number }).value).toBe(10);
    expect((roundProbability(0.13) as { value: number }).value).toBe(15);
    expect((roundProbability(0.42) as { value: number }).value).toBe(40);
  });

  it("guard: fewer than 3 events → tooShort, no probability", () => {
    const band = computeRecurrenceBand(
      [
        { mag: 6.2, year: 1980 },
        { mag: 6.1, year: 2000 },
      ],
      6,
      1973,
      2020,
      [10, 50],
      3,
    );
    expect(band.tooShort).toBe(true);
    expect(band.lambda).toBeNull();
    expect(band.pAtLeastOne[10]).toBeNull();
  });

  it("cross-check flags coarse hazard when recurrence is frequent", () => {
    const band = computeRecurrenceBand(
      [
        { mag: 6.2, year: 1980 },
        { mag: 6.3, year: 1990 },
        { mag: 6.1, year: 2000 },
        { mag: 6.4, year: 2010 },
      ],
      6,
      1973,
      2020,
      [10, 50],
      3,
    );
    expect(band.tooShort).toBe(false);
    expect(band.meanRecurrenceYears!).toBeLessThan(50);

    const check = recurrenceCrossCheck(band, "country_zone", {
      frequentMeanRecurrenceYears: 50,
      crossCheckHazardSources: [
        "conservative_default",
        "city_table",
        "country_zone",
      ],
    });
    expect(check.discrepancy).toBe(true);
    expect(check.tip).toBe("verify_hazard_vs_recurrence");

    const gridOk = recurrenceCrossCheck(band, "grid", {
      frequentMeanRecurrenceYears: 50,
      crossCheckHazardSources: [
        "conservative_default",
        "city_table",
        "country_zone",
      ],
    });
    expect(gridOk.discrepancy).toBe(false);
  });
});

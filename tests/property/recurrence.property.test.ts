import { describe, it } from "vitest";
import fc from "fast-check";
import { pAtLeastOne, rate } from "@/domain/seismic/recurrence";
import { assertOpts } from "./arbitraries";

describe("recurrence properties (22.2)", () => {
  it("P is monotonic in years and λ; P ∈ [0, 1)", () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 2, noNaN: true }),
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 1, max: 100 }),
        (lambda, y1, y2) => {
          const lo = Math.min(y1, y2);
          const hi = Math.max(y1, y2);
          const pLo = pAtLeastOne(lambda, lo);
          const pHi = pAtLeastOne(lambda, hi);
          if (!(pLo >= 0 && pLo < 1 && pHi >= 0 && pHi < 1)) return false;
          if (pHi + 1e-12 < pLo) return false;

          const pA = pAtLeastOne(lambda, 10);
          const pB = pAtLeastOne(lambda * 1.5, 10);
          return pB + 1e-12 >= pA;
        },
      ),
      assertOpts(),
    );
  });

  it("more qualifying events never lower λ", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            mag: fc.double({ min: 5.5, max: 8, noNaN: true }),
            year: fc.integer({ min: 1973, max: 2020 }),
          }),
          { maxLength: 40 },
        ),
        fc.record({
          mag: fc.double({ min: 6, max: 8, noNaN: true }),
          year: fc.integer({ min: 1973, max: 2020 }),
        }),
        (events, extra) => {
          const a = rate(events, 6, 1973, 2020);
          const b = rate([...events, extra], 6, 1973, 2020);
          return b.lambda + 1e-12 >= a.lambda && b.count >= a.count;
        },
      ),
      assertOpts(),
    );
  });
});

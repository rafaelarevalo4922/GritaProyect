import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  approxDistanceMeters,
  cellCenter,
  gridCellId,
  roundCoord,
} from "@/lib/geo/grid";
import { parseCrackAnalysisJson } from "@/lib/ai/parse-analysis";
import { assertOpts } from "./arbitraries";

describe("geo properties (design §9.10)", () => {
  it("gridCellId(cellCenter(id)) === id", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -9000, max: 9000 }),
        fc.integer({ min: -18000, max: 18000 }),
        (latBin, lngBin) => {
          const id = `${latBin}:${lngBin}`;
          const center = cellCenter(id);
          expect(gridCellId(center.lat, center.lng)).toBe(id);
        },
      ),
      assertOpts(),
    );
  });

  it("rounding never moves a point more than ~80 m", () => {
    fc.assert(
      fc.property(
        fc.double({ min: -85, max: 85, noNaN: true }),
        fc.double({ min: -179.9, max: 179.9, noNaN: true }),
        (lat, lng) => {
          const rounded = { lat: roundCoord(lat), lng: roundCoord(lng) };
          const metres = approxDistanceMeters({ lat, lng }, rounded);
          expect(metres).toBeLessThanOrEqual(80);
        },
      ),
      assertOpts(),
    );
  });
});

describe("AI JSON boundary (design §9.9)", () => {
  it("arbitrary JSON → ok suggestion or ok:false, never throws", () => {
    fc.assert(
      fc.property(fc.jsonValue(), (value) => {
        const result = parseCrackAnalysisJson(value);
        expect(result.ok === true || result.ok === false).toBe(true);
        if (result.ok) {
          expect(result.suggestion.element.length).toBeGreaterThan(0);
        } else {
          expect(result.reason).toBeTruthy();
        }
      }),
      assertOpts(),
    );
  });
});

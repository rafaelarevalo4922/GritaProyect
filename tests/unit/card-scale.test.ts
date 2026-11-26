import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  CARD_WIDTH_MM,
  measureCrackWidth,
  obliquityScore,
  widthMmToBand,
  type CardCorners,
} from "@/domain/measurement/card-scale";

/** Face-on card: 856×540 px → 0.1 mm/px */
function faceOnCard(): CardCorners {
  return [
    { x: 100, y: 100 },
    { x: 956, y: 100 },
    { x: 956, y: 640 },
    { x: 100, y: 640 },
  ];
}

describe("card-scale measurement (20.4)", () => {
  it("measures 2.0 mm line → fine band with ±0.4-ish sigma", () => {
    const corners = faceOnCard();
    // 20 px at 0.1 mm/px = 2.0 mm
    const m = measureCrackWidth({
      corners,
      imageWidth: 1200,
      imageHeight: 900,
      edgeA: { x: 200, y: 200 },
      edgeB: { x: 220, y: 200 },
      tapSigmaPx: 1.5,
    });
    expect(m.rejection).toBe("ok");
    expect(m.widthMm).toBeCloseTo(2.0, 1);
    expect(m.sigmaMm!).toBeLessThanOrEqual(0.5);
    expect(m.band).toBe("fine");
  });

  it("rejects ~45° oblique card with hold_phone_straight tip", () => {
    // Heavy taper / foreshortening
    const oblique: CardCorners = [
      { x: 100, y: 200 },
      { x: 900, y: 180 },
      { x: 600, y: 280 },
      { x: 250, y: 300 },
    ];
    expect(obliquityScore(oblique)).toBeGreaterThan(0.45);
    const m = measureCrackWidth({
      corners: oblique,
      imageWidth: 1000,
      imageHeight: 800,
      edgeA: { x: 10, y: 10 },
      edgeB: { x: 20, y: 10 },
    });
    expect(m.rejection).toBe("too_oblique");
    expect(m.band).toBe("unknown");
    expect(m.tip).toBe("hold_phone_straight");
  });

  it("rejects missing card", () => {
    const m = measureCrackWidth({
      corners: null,
      imageWidth: 800,
      imageHeight: 600,
      edgeA: { x: 0, y: 0 },
      edgeB: { x: 10, y: 0 },
    });
    expect(m.rejection).toBe("no_card");
    expect(m.band).toBe("unknown");
  });

  it("boundary → higher band; bands monotonic in width", () => {
    // Exactly 3.0 mm with zero sigma → wide (boundary → higher)
    expect(widthMmToBand(3.0, 0)).toBe("wide");
    expect(widthMmToBand(2.9, 0)).toBe("fine");
    expect(widthMmToBand(2.9, 0.2)).toBe("wide"); // margin crosses 3

    fc.assert(
      fc.property(fc.double({ min: 0.05, max: 12, noNaN: true }), (w) => {
        const a = widthMmToBand(w, 0);
        const b = widthMmToBand(w + 0.5, 0);
        const order = ["hairline", "fine", "wide", "very_wide"] as const;
        expect(order.indexOf(a as (typeof order)[number])).toBeGreaterThanOrEqual(0);
        expect(order.indexOf(b as (typeof order)[number])).toBeGreaterThanOrEqual(
          order.indexOf(a as (typeof order)[number]),
        );
      }),
      { numRuns: 200 },
    );
  });

  it("ISO card width constant", () => {
    expect(CARD_WIDTH_MM).toBe(85.6);
  });
});

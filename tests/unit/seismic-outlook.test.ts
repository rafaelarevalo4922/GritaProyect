import { describe, expect, it } from "vitest";
import { listSeismicHotspots } from "@/lib/map/seismic-outlook";

describe("listSeismicHotspots", () => {
  it("returns finite coords sorted by event count", () => {
    const spots = listSeismicHotspots(10);
    expect(spots.length).toBeGreaterThan(0);
    expect(spots.length).toBeLessThanOrEqual(10);
    for (let i = 1; i < spots.length; i++) {
      expect(spots[i - 1]!.eventCount).toBeGreaterThanOrEqual(
        spots[i]!.eventCount,
      );
    }
    for (const s of spots) {
      expect(Number.isFinite(s.lat)).toBe(true);
      expect(Number.isFinite(s.lng)).toBe(true);
      expect(s.intensity).toBeGreaterThan(0);
      expect(s.intensity).toBeLessThanOrEqual(1);
      expect(s.eventCount).toBeGreaterThanOrEqual(15);
    }
  });

  it("includes high-activity LatAm hubs among top spots", () => {
    const names = new Set(listSeismicHotspots(24).map((s) => s.name));
    expect(names.has("Chile")).toBe(true);
    expect(names.has("Peru") || names.has("Mexico")).toBe(true);
  });
});

import { describe, expect, it, beforeEach } from "vitest";
import {
  nearbyFromHistory,
  resetQuakeHistoryCache,
  loadQuakeHistoryCatalog,
} from "@/lib/seismic/quake-history";

describe("quake history catalog (20.1)", () => {
  beforeEach(() => {
    resetQuakeHistoryCache();
  });

  it("loads seed catalog", () => {
    const cat = loadQuakeHistoryCatalog();
    expect(cat).not.toBeNull();
    expect(cat!.events.length).toBeGreaterThan(0);
    expect(cat!.provenance.source).toContain("USGS");
  });

  it("returns nearby strong events for Lima", () => {
    const events = nearbyFromHistory(-12.0464, -77.0428, {
      minMag: 5.5,
      maxRadiusKm: 500,
      limit: 5,
    });
    expect(events.length).toBeGreaterThan(0);
    expect(events[0].mag).toBeGreaterThanOrEqual(5.5);
  });

  it("returns nearby events for Cochabamba area", () => {
    const events = nearbyFromHistory(-17.3895, -66.1568, {
      minMag: 5,
      maxRadiusKm: 400,
      limit: 5,
    });
    expect(events.length).toBeGreaterThan(0);
  });
});

import { describe, expect, it, beforeEach } from "vitest";
import { resetQuakeHistoryCache } from "@/lib/seismic/quake-history";
import { zoneHistoryAt } from "@/lib/seismic/zone-history";

describe("zone history from local catalog (22.1)", () => {
  beforeEach(() => {
    resetQuakeHistoryCache();
  });

  it("Lima shows real counts with source and build date", () => {
    const bundle = zoneHistoryAt(-12.0464, -77.0428);
    expect(bundle).not.toBeNull();
    expect(bundle!.mode).toBe("local_catalog");
    expect(bundle!.source.name).toBe("USGS ComCat");
    expect(bundle!.source.builtAt.length).toBeGreaterThan(0);
    const r300 = bundle!.radii.find((r) => r.radiusKm === 300);
    expect(r300).toBeDefined();
    expect(r300!.history.totals.since1900).toBeGreaterThan(0);
    expect(r300!.history.source.builtAt).toBe(bundle!.source.builtAt);
  });

  it("Cochabamba shows real counts with source and build date", () => {
    const bundle = zoneHistoryAt(-17.3895, -66.1568);
    expect(bundle).not.toBeNull();
    expect(bundle!.source.name).toBe("USGS ComCat");
    const r300 = bundle!.radii.find((r) => r.radiusKm === 300);
    expect(r300).toBeDefined();
    expect(r300!.history.totals.since1900).toBeGreaterThan(0);
  });
});

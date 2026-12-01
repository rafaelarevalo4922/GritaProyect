import { afterEach, describe, expect, it } from "vitest";
import {
  CityTableHazardProvider,
  ConservativeDefaultHazardProvider,
  CountryZoneHazardProvider,
  getHazardProvider,
  resetHazardProviderForTests,
} from "@/lib/seismic/hazard";
import { countryConfigSchema } from "@/lib/config/schemas";
import { readFileSync } from "fs";
import path from "path";

afterEach(() => {
  resetHazardProviderForTests();
});

function load(cc: "pe" | "bo") {
  return countryConfigSchema.parse(
    JSON.parse(
      readFileSync(
        path.join(process.cwd(), "config", "countries", `${cc}.json`),
        "utf8",
      ),
    ),
  );
}

describe("HazardProvider", () => {
  it("resolves Lima from city table", () => {
    const provider = new CityTableHazardProvider([load("pe"), load("bo")]);
    const hit = provider.resolve(-12.046, -77.043);
    expect(hit?.source).toBe("city_table");
    expect(hit?.level).toBe(4);
    expect(hit?.city).toBe("Lima");
    expect(hit?.attribution).toBeTruthy();
  });

  it("resolves Cochabamba from city table", () => {
    const provider = new CityTableHazardProvider([load("pe"), load("bo")]);
    const hit = provider.resolve(-17.414, -66.165);
    expect(hit?.city).toBe("Cochabamba");
    expect(hit?.level).toBe(3);
  });

  it("rural Bolivia uses country zone instead of always defaulting to 4", () => {
    const zone = new CountryZoneHazardProvider().resolve(-14.83, -64.9);
    expect(zone?.source).toBe("country_zone");
    expect(zone?.countryCode).toBe("BO");
    expect(zone?.level).toBe(2);
  });

  it("deep ocean far from any country → conservative default level 4", () => {
    const chained = getHazardProvider();
    // South Atlantic mid-ocean — outside LatAm bboxes and >1200 km from centroids.
    const hit = chained.resolve(-30, -15);
    expect(hit.source).toBe("conservative_default");
    expect(hit.level).toBe(4);
    expect(hit.attribution.toLowerCase()).toContain("cauteloso");
  });

  it("resolves Santiago via city table or country zone", () => {
    const chained = getHazardProvider();
    const hit = chained.resolve(-33.45, -70.67);
    expect(["city_table", "country_zone"]).toContain(hit.source);
    expect(hit.level).toBeGreaterThanOrEqual(3);
    expect(hit.countryCode).toBe("CL");
  });

  it("resolves Bogotá via city table or country zone", () => {
    const chained = getHazardProvider();
    const hit = chained.resolve(4.71, -74.07);
    expect(["city_table", "country_zone"]).toContain(hit.source);
    expect(hit.countryCode).toBe("CO");
  });

  it("resolves Mexico City via city table or country zone", () => {
    const chained = getHazardProvider();
    const hit = chained.resolve(19.43, -99.13);
    expect(["city_table", "country_zone"]).toContain(hit.source);
    expect(hit.countryCode).toBe("MX");
  });

  it("resolves Tokyo from worldwide USGS country history", () => {
    const chained = getHazardProvider();
    const hit = chained.resolve(35.68, 139.69);
    expect(hit.source).toBe("world_seismicity");
    expect(hit.level).toBeGreaterThanOrEqual(3);
    expect(hit.attribution.toLowerCase()).toMatch(/japan|usgs/);
  });

  it("ConservativeDefault always returns level 4", () => {
    const hit = new ConservativeDefaultHazardProvider().resolve(10, 10);
    expect(hit.level).toBe(4);
    expect(hit.source).toBe("conservative_default");
  });
});

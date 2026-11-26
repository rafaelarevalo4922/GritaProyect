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

  it("outside PE/BO → conservative default level 4", () => {
    const chained = getHazardProvider();
    const hit = chained.resolve(0, 0);
    expect(hit.source).toBe("conservative_default");
    expect(hit.level).toBe(4);
    expect(hit.attribution.toLowerCase()).toContain("cauteloso");
  });

  it("ConservativeDefault always returns level 4", () => {
    const hit = new ConservativeDefaultHazardProvider().resolve(10, 10);
    expect(hit.level).toBe(4);
    expect(hit.source).toBe("conservative_default");
  });
});

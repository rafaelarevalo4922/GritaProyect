import { describe, expect, it } from "vitest";
import {
  composeScenarioImpact,
  mmiMidpoint,
} from "@/domain/seismic/scenario-impact";
import { scenarioImpactAt } from "@/lib/seismic/scenario-impact";

const levels = {
  IV: { roman: "IV" as const, es: "iv", en: "iv" },
  V: { roman: "V" as const, es: "v", en: "v" },
  VI: { roman: "VI" as const, es: "vi", en: "vi" },
  VII: { roman: "VII" as const, es: "vii", en: "vii" },
  VIII: { roman: "VIII" as const, es: "viii", en: "viii" },
  IX: { roman: "IX" as const, es: "ix", en: "ix" },
  X: { roman: "X" as const, es: "x", en: "x" },
};

describe("scenario impact (22.4)", () => {
  it("midpoint and compose keep scenario label", () => {
    expect(mmiMidpoint("VI", "VIII")).toBe("VII");
    const s = composeScenarioImpact(
      {
        mmiLow: "VI",
        mmiHigh: "VIII",
        homeLevel: "yellow",
        vulnerabilityReasonCodes: ["typology_base"],
      },
      {
        sourceUrl: "https://www.usgs.gov/programs/earthquake-hazards/modified-mercalli-intensity-scale",
        levels,
      },
    );
    expect(s?.mmiMid).toBe("VII");
    expect(s?.label).toBe("scenario_not_forecast");
  });

  it("Lima demo returns MMI range and description", () => {
    const s = scenarioImpactAt({
      lat: -12.046,
      lng: -77.043,
      homeLevel: "red",
      reasonCodes: ["typology_base"],
      city: "Lima",
      countryCode: "PE",
      locale: "en",
    });
    expect(s).not.toBeNull();
    expect(s!.mmiMid).toBe("VII");
    expect(s!.mmiLow).toBe("VI");
    expect(s!.mmiHigh).toBe("VIII");
    expect(s!.description.length).toBeGreaterThan(20);
    expect(s!.sourceUrl).toContain("usgs.gov");
  });
});

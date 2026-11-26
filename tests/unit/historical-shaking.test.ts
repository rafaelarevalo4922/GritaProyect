import { describe, expect, it, beforeEach } from "vitest";
import {
  historicalShakingAt,
  resetHistoricalShakingCache,
} from "@/lib/seismic/historical-shaking";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { answers, baseInput } from "../helpers/assessment";

describe("historical shaking (20.2)", () => {
  beforeEach(() => resetHistoricalShakingCache());

  it("returns Lima estimate with MMI and year", () => {
    const hit = historicalShakingAt(-12.046, -77.043, { city: "Lima" });
    expect(hit).not.toBeNull();
    expect(hit!.maxMmiLabel).toBe("VII");
    expect(hit!.year).toBe(2007);
    expect(hit!.estimate).toBe(true);
    expect(hit!.url).toContain("usgs.gov");
  });

  it("does not change risk index", () => {
    const config = loadEngineConfig();
    const input = baseInput({
      typology: "unreinforced_masonry",
      floors: 3,
      hazardLevel: 4,
      answers: answers({
        open_ground_floor: "yes",
        added_floors_no_engineer: "yes",
        heavy_roof_or_tank: "yes",
      }),
    });
    const a = diagnose(input, config).riskIndex;
    void historicalShakingAt(-12.046, -77.043);
    const b = diagnose(input, config).riskIndex;
    expect(a).toBe(b);
  });
});

import { describe, expect, it } from "vitest";
import { formatRiskDisplay } from "@/components/result/risk-gauge";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { answers, baseInput } from "../helpers/assessment";

describe("result copy fixes (review 1–5)", () => {
  it("formats high risk as 90+", () => {
    expect(formatRiskDisplay(99)).toBe("90+");
    expect(formatRiskDisplay(90)).toBe("90+");
    expect(formatRiskDisplay(40)).toBe("35–49");
  });

  it("links actions to concrete reasons for Lima-like red case", () => {
    const config = loadEngineConfig();
    const d = diagnose(
      baseInput({
        typology: "unreinforced_masonry",
        floors: 3,
        hazardLevel: 4,
        hazardSource: "city_table",
        soil: "slope",
        answers: answers({
          open_ground_floor: "yes",
          added_floors_no_engineer: "yes",
          heavy_roof_or_tank: "yes",
        }),
      }),
      config,
    );
    expect(d.level).toBe("red");
    const maintenance = d.recommendations.find(
      (a) => a.code === "maintenance_tips",
    );
    expect(maintenance?.because).toBe("modifier.heavy_roof_or_tank");
    const immediate = d.recommendations.find(
      (a) => a.code === "immediate_precautions",
    );
    expect(immediate?.because).toContain("open_ground_plus_added_floors");
    expect(d.confidence?.score ?? 1).toBeLessThan(1);
  });
});

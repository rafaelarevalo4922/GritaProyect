import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { answers, baseInput } from "../helpers/assessment";

const config = loadEngineConfig();

describe("diagnose — clean green example", () => {
  it("confined masonry 1-floor, firm soil, hazard 2, no cracks → green", () => {
    const result = diagnose(baseInput(), config);
    expect(result.level).toBe("green");
    expect(result.redFlags).toEqual([]);
    expect(result.riskIndex).toBeLessThan(config.thresholds.yellowAt);
    expect(result.configVersion).toBe(config.configVersion);
  });
});

describe("diagnose — combination red flags (design §2.2)", () => {
  it("adobe ∧ floors ≥ 2 ∧ hazard ≥ 3 → red", () => {
    const result = diagnose(
      baseInput({
        typology: "adobe",
        floors: 2,
        hazardLevel: 3,
      }),
      config,
    );
    expect(result.redFlags.some((f) => f.code === "adobe_multistorey_high_hazard")).toBe(
      true,
    );
    expect(result.level).toBe("red");
  });

  it("open_ground_floor ∧ added_floors → red", () => {
    const result = diagnose(
      baseInput({
        answers: answers({
          open_ground_floor: "yes",
          added_floors_no_engineer: "yes",
        }),
      }),
      config,
    );
    expect(
      result.redFlags.some((f) => f.code === "open_ground_plus_added_floors"),
    ).toBe(true);
    expect(result.level).toBe("red");
  });

  it("unreinforced_masonry ∧ floors ≥ 3 ∧ hazard ≥ 3 → yellow min", () => {
    const result = diagnose(
      baseInput({
        typology: "unreinforced_masonry",
        floors: 3,
        hazardLevel: 3,
      }),
      config,
    );
    expect(result.redFlags.some((f) => f.code === "urm_tall_high_hazard")).toBe(
      true,
    );
    expect(["yellow", "red"]).toContain(result.level);
  });

  it("previous_damage_unrepaired → yellow min", () => {
    const result = diagnose(
      baseInput({
        answers: answers({ previous_damage_unrepaired: "yes" }),
      }),
      config,
    );
    expect(
      result.redFlags.some((f) => f.code === "previous_damage_unrepaired"),
    ).toBe(true);
    expect(["yellow", "red"]).toContain(result.level);
  });

  it("growing structural crack → yellow min", () => {
    const result = diagnose(
      baseInput({
        cracks: [
          {
            id: "c1",
            element: "load_bearing_wall",
            pattern: "vertical",
            width: "hairline",
            growing: true,
          },
        ],
      }),
      config,
    );
    expect(
      result.redFlags.some((f) => f.code === "growing_structural_crack"),
    ).toBe(true);
    expect(["yellow", "red"]).toContain(result.level);
  });
});

describe("diagnose — per-finding crack red flags", () => {
  it("wide diagonal on load-bearing wall → red", () => {
    const result = diagnose(
      baseInput({
        cracks: [
          {
            id: "c1",
            element: "load_bearing_wall",
            pattern: "diagonal",
            width: "wide",
            growing: false,
          },
        ],
      }),
      config,
    );
    expect(result.level).toBe("red");
    expect(result.redFlags.length).toBeGreaterThan(0);
  });

  it("horizontal fine crack on column → red", () => {
    const result = diagnose(
      baseInput({
        cracks: [
          {
            id: "c1",
            element: "column",
            pattern: "horizontal",
            width: "fine",
            growing: false,
          },
        ],
      }),
      config,
    );
    expect(result.level).toBe("red");
  });

  it("reasons put red flags first", () => {
    const result = diagnose(
      baseInput({
        typology: "adobe",
        floors: 2,
        hazardLevel: 3,
      }),
      config,
    );
    expect(result.reasons[0].code.startsWith("red_flag.")).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { loadEngineConfig } from "@/lib/config/load";
import type { ScoringConfig } from "@/domain/scoring/config";
import { scoreVulnerability } from "@/domain/scoring/vulnerability";
import { scoreContext } from "@/domain/scoring/context";
import { scoreDamage } from "@/domain/scoring/damage";
import { scoreRiskIndex } from "@/domain/scoring/risk-index";
import type {
  AssessmentInput,
  ModifierId,
  Soil,
  Typology,
  YesNoUnknown,
} from "@/domain/types";
import { ALL_MODIFIERS } from "@/domain/modifiers";


function answers(
  overrides: Partial<Record<ModifierId, YesNoUnknown>> = {},
): Record<ModifierId, YesNoUnknown> {
  const base = Object.fromEntries(
    ALL_MODIFIERS.map((id) => [id, "no"]),
  ) as Record<ModifierId, YesNoUnknown>;
  return { ...base, ...overrides };
}

function input(partial: Partial<AssessmentInput> = {}): AssessmentInput {
  return {
    hazardLevel: 2,
    hazardSource: "city_table",
    soil: "firm_flat",
    typology: "confined_masonry",
    floors: 1,
    answers: answers(),
    ageBand: "lt10",
    cracks: [],
    ...partial,
  };
}

function asScoringConfig(): ScoringConfig {
  return loadEngineConfig();
}

describe("scoreVulnerability", () => {
  const config = asScoringConfig();

  it.each<[Typology, number]>([
    ["adobe", 70],
    ["unreinforced_masonry", 60],
    ["confined_masonry", 30],
    ["rc_frame_infill", 40],
    ["light_frame", 25],
    ["unknown", 60],
  ])("typology %s contributes base %i", (typology, base) => {
    const v = scoreVulnerability(input({ typology, floors: 1 }), config);
    expect(v.typologyBase).toBe(base);
  });
});

describe("scoreContext", () => {
  const config = asScoringConfig();

  it.each<[Soil, number]>([
    ["firm_flat", 1.0],
    ["unknown", 1.1],
    ["slope", 1.15],
    ["fill", 1.15],
    ["riverbank", 1.15],
  ])("soil %s factor %f", (soil, soilFactor) => {
    const c = scoreContext(input({ soil, hazardLevel: 3 }), config);
    expect(c.soilFactor).toBe(soilFactor);
    expect(c.hazardFactor).toBe(1.0);
  });

  it.each([1, 2, 3, 4] as const)("hazard level %i applies factor", (hazardLevel) => {
    const c = scoreContext(input({ hazardLevel }), config);
    expect(c.hazardFactor).toBe(
      config.thresholds.hazardFactor[String(hazardLevel) as "1" | "2" | "3" | "4"],
    );
  });
});

describe("scoreDamage", () => {
  const config = asScoringConfig();

  it("growing flag increases damage by 1 (capped at 3)", () => {
    const base = scoreDamage(
      input({
        cracks: [
          {
            id: "1",
            element: "load_bearing_wall",
            pattern: "diagonal",
            width: "fine",
            growing: false,
          },
        ],
      }),
      config,
    );
    const growing = scoreDamage(
      input({
        cracks: [
          {
            id: "1",
            element: "load_bearing_wall",
            pattern: "diagonal",
            width: "fine",
            growing: true,
          },
        ],
      }),
      config,
    );
    expect(base.findings[0].damageLevel).toBe(2);
    expect(growing.findings[0].damageLevel).toBe(3);
  });

  it("maps unknown element/pattern/width conservatively", () => {
    const d = scoreDamage(
      input({
        cracks: [
          {
            id: "1",
            element: "unknown",
            pattern: "unknown",
            width: "unknown",
            growing: false,
          },
        ],
      }),
      config,
    );
    expect(d.findings[0].mapped).toEqual({
      element: "load_bearing_wall",
      pattern: "diagonal",
      width: "fine",
    });
    expect(d.findings[0].damageLevel).toBe(2);
  });
});

describe("scoreRiskIndex", () => {
  const config = asScoringConfig();

  it("combines V, context and D", () => {
    const r = scoreRiskIndex(40, 1.0, 15, config);
    expect(r).toBe(Math.round(40 * 1.0 * config.thresholds.vulnWeight + 15));
  });
});

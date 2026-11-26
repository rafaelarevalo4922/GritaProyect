import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { computeConfidence } from "@/domain/scoring/confidence";
import { loadEngineConfig } from "@/lib/config/load";
import { levelRank } from "@/domain/types";
import { answers, baseInput } from "../helpers/assessment";

const config = loadEngineConfig();

describe("confidence (19.2)", () => {
  it("unknown crack width lowers score and adds card tip", () => {
    const withScale = computeConfidence(
      baseInput({
        hazardSource: "city_table",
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
      "yellow",
      40,
      config,
    );
    const noScale = computeConfidence(
      baseInput({
        hazardSource: "city_table",
        cracks: [
          {
            id: "1",
            element: "load_bearing_wall",
            pattern: "diagonal",
            width: "unknown",
            growing: false,
          },
        ],
      }),
      "yellow",
      40,
      config,
    );
    expect(noScale.score).toBeLessThan(withScale.score);
    expect(noScale.tips).toContain("add_card_scale");
  });

  it("never lowers level (property)", () => {
    fc.assert(
      fc.property(
        fc.constantFrom("green" as const, "yellow" as const, "red" as const),
        fc.integer({ min: 0, max: 100 }),
        fc.constantFrom(
          "grid" as const,
          "city_table" as const,
          "conservative_default" as const,
        ),
        (level, riskIndex, hazardSource) => {
          const input = baseInput({
            hazardSource,
            answers: answers({
              deterioration: "unknown",
              previous_damage_unrepaired: "unknown",
            }),
          });
          const c = computeConfidence(input, level, riskIndex, config);
          expect(levelRank(c.adjustedLevel)).toBeGreaterThanOrEqual(
            levelRank(level),
          );
        },
      ),
      { numRuns: 1000 },
    );
  });

  it("city_table without unknowns stays under 100% and tips zoning penalty", () => {
    const c = computeConfidence(
      baseInput({
        hazardSource: "city_table",
        soil: "firm_flat",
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
      "red",
      90,
      config,
    );
    expect(c.score).toBeLessThan(1);
    expect(Math.round(c.score * 100)).toBeLessThan(100);
    expect(c.tips).toContain("hazard_from_zoning");
    expect(c.tips).not.toContain("answer_unknowns");
  });

  it("never pairs a 100% display with tips", () => {
    const c = computeConfidence(
      baseInput({ hazardSource: "grid", soil: "firm_flat", cracks: [] }),
      "green",
      10,
      config,
    );
    expect(Math.round(c.score * 100)).toBeLessThan(100);
    if (Math.round(c.score * 100) >= 100) {
      expect(c.tips).toEqual([]);
    }
  });

  it("borderline only raises when confidence is low", () => {
    const yellowAt = config.thresholds.yellowAt;
    const unknownAnswers = answers();
    for (const key of Object.keys(unknownAnswers) as (keyof typeof unknownAnswers)[]) {
      unknownAnswers[key] = "unknown";
    }
    const input = baseInput({
      hazardSource: "conservative_default",
      answers: unknownAnswers,
      cracks: [
        {
          id: "1",
          element: "load_bearing_wall",
          pattern: "diagonal",
          width: "unknown",
          growing: false,
        },
      ],
    });
    const c = computeConfidence(
      input,
      "green",
      yellowAt - 3,
      config,
    );
    expect(c.band).toBe("low");
    expect(c.borderlineRaised).toBe(true);
    expect(c.adjustedLevel).toBe("yellow");
  });
});


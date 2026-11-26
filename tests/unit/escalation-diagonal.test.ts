import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { answers, baseInput } from "../helpers/assessment";

const config = loadEngineConfig();

describe("diagonal unknown + previous damage → red (20.5)", () => {
  it("escalates to red", () => {
    const input = baseInput({
      typology: "confined_masonry",
      answers: answers({ previous_damage_unrepaired: "yes" }),
      cracks: [
        {
          id: "d1",
          element: "load_bearing_wall",
          pattern: "diagonal",
          width: "unknown",
          growing: false,
        },
      ],
    });
    const d = diagnose(input, config);
    expect(d.level).toBe("red");
    expect(
      d.redFlags.some((f) => f.code === "diagonal_unknown_with_previous_damage"),
    ).toBe(true);
  });

  it("unknown width alone without previous damage stays below red from this flag", () => {
    const input = baseInput({
      typology: "confined_masonry",
      answers: answers({ previous_damage_unrepaired: "no" }),
      cracks: [
        {
          id: "d1",
          element: "load_bearing_wall",
          pattern: "diagonal",
          width: "unknown",
          growing: false,
        },
      ],
    });
    const d = diagnose(input, config);
    expect(
      d.redFlags.some((f) => f.code === "diagonal_unknown_with_previous_damage"),
    ).toBe(false);
  });
});

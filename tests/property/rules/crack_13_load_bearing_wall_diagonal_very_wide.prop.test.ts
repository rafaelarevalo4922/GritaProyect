import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { levelRank } from "@/domain/types";
import { baseInput } from "../../helpers/assessment";

const config = loadEngineConfig();
const MIN = "red" as const;

describe("rule crack_13_load_bearing_wall_diagonal_very_wide", () => {
  it("finding matching this card has level ≥ red", () => {
    const input = baseInput({
      cracks: [
        {
          id: "r1",
          element: "load_bearing_wall",
          pattern: "diagonal",
          width: "very_wide",
          growing: false,
        },
      ],
    });
    const d = diagnose(input, config);
    expect(levelRank(d.level)).toBeGreaterThanOrEqual(levelRank(MIN));
  });
});

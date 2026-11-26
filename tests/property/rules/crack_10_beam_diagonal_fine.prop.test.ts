import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { levelRank } from "@/domain/types";
import { baseInput } from "../../helpers/assessment";

const config = loadEngineConfig();
const MIN = "yellow" as const;

describe("rule crack_10_beam_diagonal_fine", () => {
  it("finding matching this card has level ≥ yellow", () => {
    const input = baseInput({
      cracks: [
        {
          id: "r1",
          element: "beam",
          pattern: "diagonal",
          width: "fine",
          growing: false,
        },
      ],
    });
    const d = diagnose(input, config);
    expect(levelRank(d.level)).toBeGreaterThanOrEqual(levelRank(MIN));
  });
});

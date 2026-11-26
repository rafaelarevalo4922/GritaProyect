import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { levelRank } from "@/domain/types";
import { answers, baseInput } from "../../helpers/assessment";

const config = loadEngineConfig();

describe("rule diagonal_unknown_with_previous_damage", () => {
  it("fires minLevel when conditions match", () => {
    const input = baseInput({
      typology: "confined_masonry",
      floors: 1 as 1 | 2 | 3 | 4 | 5,
      hazardLevel: 2 as 1 | 2 | 3 | 4,
      answers: answers({
        "previous_damage_unrepaired": "yes" as const
      }),
      cracks: [{ id: "c1", element: "load_bearing_wall", pattern: "diagonal", width: "unknown", growing: false }],
    });
    const d = diagnose(input, config);
    expect(levelRank(d.level)).toBeGreaterThanOrEqual(
      levelRank("red"),
    );
  });
});

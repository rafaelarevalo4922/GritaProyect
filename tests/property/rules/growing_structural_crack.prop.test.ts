import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { levelRank } from "@/domain/types";
import { answers, baseInput } from "../../helpers/assessment";

const config = loadEngineConfig();

describe("rule growing_structural_crack", () => {
  it("fires minLevel when conditions match", () => {
    const input = baseInput({
      typology: "confined_masonry",
      floors: 1 as 1 | 2 | 3 | 4 | 5,
      hazardLevel: 2 as 1 | 2 | 3 | 4,
      answers: answers({

      }),
      cracks: [{ id: "g1", element: "column", pattern: "horizontal", width: "wide", growing: true }],
    });
    const d = diagnose(input, config);
    expect(levelRank(d.level)).toBeGreaterThanOrEqual(
      levelRank("yellow"),
    );
  });
});

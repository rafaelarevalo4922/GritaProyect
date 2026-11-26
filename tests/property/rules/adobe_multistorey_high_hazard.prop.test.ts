import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { levelRank } from "@/domain/types";
import { answers, baseInput } from "../../helpers/assessment";

const config = loadEngineConfig();

describe("rule adobe_multistorey_high_hazard", () => {
  it("fires minLevel when conditions match", () => {
    const input = baseInput({
      typology: "adobe",
      floors: 2 as 1 | 2 | 3 | 4 | 5,
      hazardLevel: 3 as 1 | 2 | 3 | 4,
      answers: answers({

      }),
      cracks: [],
    });
    const d = diagnose(input, config);
    expect(levelRank(d.level)).toBeGreaterThanOrEqual(
      levelRank("red"),
    );
  });
});

import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import { diagnose } from "@/domain/scoring/diagnose";
import { levelRank } from "@/domain/types";
import { reDiagnoseWithMonitoring, trend } from "@/domain/monitoring";
import { WIDTH_BAND_ORDER } from "@/domain/monitoring/width-band";
import { loadEngineConfig } from "@/lib/config/load";
import { arbAssessmentInput, arbCrack } from "./arbitraries";

const config = loadEngineConfig();

describe("monitoring properties", () => {
  it("band increase ⇒ growing ⇒ level not lower (invariant 5)", () => {
    fc.assert(
      fc.property(
        arbAssessmentInput,
        arbCrack,
        fc.constantFrom(...WIDTH_BAND_ORDER),
        fc.constantFrom(...WIDTH_BAND_ORDER),
        (input, crack, a, b) => {
          if (widthRank(a) >= widthRank(b)) return;
          const finding = { ...crack, id: "mon-1", width: a, growing: false };
          const baseInput = {
            ...input,
            cracks: [
              ...input.cracks.filter((c) => c.id !== "mon-1").slice(0, 7),
              finding,
            ],
          };
          const before = diagnose(baseInput, config);
          const records = {
            "mon-1": [
              { recordedAt: "2026-01-01T00:00:00.000Z", width: a },
              { recordedAt: "2026-02-01T00:00:00.000Z", width: b },
            ],
          };
          expect(trend(records["mon-1"])).toBe("growing");
          const after = reDiagnoseWithMonitoring(baseInput, records, config);
          expect(after.input.cracks.find((c) => c.id === "mon-1")?.growing).toBe(
            true,
          );
          expect(levelRank(after.diagnosis.level)).toBeGreaterThanOrEqual(
            levelRank(before.level),
          );
        },
      ),
      { numRuns: Number(process.env.FC_NUM_RUNS ?? 100) },
    );
  });
});

function widthRank(w: (typeof WIDTH_BAND_ORDER)[number]): number {
  return WIDTH_BAND_ORDER.indexOf(w);
}

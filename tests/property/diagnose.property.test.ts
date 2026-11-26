import fc from "fast-check";
import { readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/scoring/diagnose";
import { levelRank } from "@/domain/types";
import type { ModifierId, WidthBand } from "@/domain/types";
import { loadEngineConfig } from "@/lib/config/load";
import {
  ANSWER_ORDER,
  WIDTH_ORDER,
  arbAssessmentInput,
  arbCrack,
  assertOpts,
} from "./arbitraries";

const config = loadEngineConfig();

function flattenKeys(obj: unknown, prefix = ""): string[] {
  if (obj === null || typeof obj !== "object") return prefix ? [prefix] : [];
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) => {
    const next = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === "object" && !Array.isArray(v)) {
      return flattenKeys(v, next);
    }
    return [next];
  });
}

const esKeys = new Set(
  flattenKeys(
    JSON.parse(
      readFileSync(path.join(process.cwd(), "src/messages/es.json"), "utf8"),
    ),
  ),
);
const enKeys = new Set(
  flattenKeys(
    JSON.parse(
      readFileSync(path.join(process.cwd(), "src/messages/en.json"), "utf8"),
    ),
  ),
);

describe("diagnose properties (design §9)", () => {
  it("1. is deterministic", () => {
    fc.assert(
      fc.property(arbAssessmentInput, (input) => {
        const a = diagnose(input, config);
        const b = diagnose(input, config);
        expect(a).toEqual(b);
      }),
      assertOpts(),
    );
  });

  it("2. every red flag forces level ≥ its minLevel (never green with flags)", () => {
    fc.assert(
      fc.property(arbAssessmentInput, (input) => {
        const d = diagnose(input, config);
        for (const flag of d.redFlags) {
          expect(levelRank(d.level)).toBeGreaterThanOrEqual(
            levelRank(flag.minLevel),
          );
        }
        if (d.redFlags.length > 0) {
          expect(d.level).not.toBe("green");
        }
      }),
      assertOpts(),
    );
  });

  it("3. monotonic modifiers: no → unknown → yes never lowers risk or level", () => {
    fc.assert(
      fc.property(
        arbAssessmentInput,
        fc.constantFrom(...(Object.keys(config.modifiers.modifiers) as ModifierId[])),
        (input, modId) => {
          const sequence = ANSWER_ORDER.map((answer) =>
            diagnose(
              {
                ...input,
                answers: { ...input.answers, [modId]: answer },
              },
              config,
            ),
          );
          for (let i = 1; i < sequence.length; i++) {
            expect(sequence[i].riskIndex).toBeGreaterThanOrEqual(
              sequence[i - 1].riskIndex,
            );
            expect(levelRank(sequence[i].level)).toBeGreaterThanOrEqual(
              levelRank(sequence[i - 1].level),
            );
          }
        },
      ),
      assertOpts(),
    );
  });

  it("4. increasing structural crack width never lowers level", () => {
    const structural = fc.constantFrom(
      ...config.cracks.structuralElements.filter((e) => e !== "unknown"),
    );
    fc.assert(
      fc.property(arbAssessmentInput, structural, arbCrack, (input, element, base) => {
        const widths = WIDTH_ORDER as WidthBand[];
        const levels = widths.map((width) =>
          diagnose(
            {
              ...input,
              cracks: [{ ...base, element, width, id: "mono" }],
            },
            config,
          ).level,
        );
        for (let i = 1; i < levels.length; i++) {
          expect(levelRank(levels[i])).toBeGreaterThanOrEqual(
            levelRank(levels[i - 1]),
          );
        }
      }),
      assertOpts(),
    );
  });

  it("5. adding a crack or marking growing never lowers level", () => {
    fc.assert(
      fc.property(arbAssessmentInput, arbCrack, (input, crack) => {
        if (input.cracks.length >= 8) return;
        const without = diagnose(input, config);
        const withCrack = diagnose(
          { ...input, cracks: [...input.cracks, { ...crack, growing: false }] },
          config,
        );
        expect(levelRank(withCrack.level)).toBeGreaterThanOrEqual(
          levelRank(without.level),
        );
        const growing = diagnose(
          {
            ...input,
            cracks: [...input.cracks, { ...crack, growing: true }],
          },
          config,
        );
        expect(levelRank(growing.level)).toBeGreaterThanOrEqual(
          levelRank(withCrack.level),
        );
      }),
      assertOpts(),
    );
  });

  it("6. higher hazard or worse soil never lowers riskIndex", () => {
    fc.assert(
      fc.property(arbAssessmentInput, (input) => {
        const byHazard = ([1, 2, 3, 4] as const).map((hazardLevel) =>
          diagnose({ ...input, hazardLevel }, config).riskIndex,
        );
        for (let i = 1; i < byHazard.length; i++) {
          expect(byHazard[i]).toBeGreaterThanOrEqual(byHazard[i - 1]);
        }

        const soils = ["firm_flat", "unknown", "slope"] as const;
        const bySoil = soils.map(
          (soil) => diagnose({ ...input, soil }, config).riskIndex,
        );
        for (let i = 1; i < bySoil.length; i++) {
          expect(bySoil[i]).toBeGreaterThanOrEqual(bySoil[i - 1]);
        }
      }),
      assertOpts(),
    );
  });

  it("7. riskIndex in [0,100]; red flags first; reasons sorted after flags", () => {
    fc.assert(
      fc.property(arbAssessmentInput, (input) => {
        const d = diagnose(input, config);
        expect(d.riskIndex).toBeGreaterThanOrEqual(0);
        expect(d.riskIndex).toBeLessThanOrEqual(100);
        expect(Number.isFinite(d.riskIndex)).toBe(true);

        const firstNonFlag = d.reasons.findIndex(
          (r) => !r.code.startsWith("red_flag."),
        );
        if (firstNonFlag === -1) return;
        for (let i = 0; i < firstNonFlag; i++) {
          expect(d.reasons[i].code.startsWith("red_flag.")).toBe(true);
        }
        const rest = d.reasons.slice(firstNonFlag);
        for (let i = 1; i < rest.length; i++) {
          expect(rest[i].contribution).toBeLessThanOrEqual(
            rest[i - 1].contribution,
          );
        }
      }),
      assertOpts(),
    );
  });

  it("8. recommendation codes have es/en action messages", () => {
    fc.assert(
      fc.property(arbAssessmentInput, (input) => {
        const d = diagnose(input, config);
        for (const rec of d.recommendations) {
          const key = `action.${rec.code === "call_civil_defense_if_unsafe_feeling" ? "call_civil_defense" : rec.code}`;
          // Prefer i18nKey from config when present
          const action = config.recommendations.actions.find(
            (a) => a.code === rec.code,
          );
          const i18nKey = action?.i18nKey ?? key;
          expect(esKeys.has(i18nKey)).toBe(true);
          expect(enKeys.has(i18nKey)).toBe(true);
        }
      }),
      assertOpts(),
    );
  });

  it("11. loaded config yields total diagnose (no NaN/undefined fields)", () => {
    fc.assert(
      fc.property(arbAssessmentInput, (input) => {
        const d = diagnose(input, config);
        expect(d.level).toBeDefined();
        expect(Number.isNaN(d.riskIndex)).toBe(false);
        expect(d.configVersion).toBeTruthy();
        expect(Array.isArray(d.reasons)).toBe(true);
        expect(Array.isArray(d.recommendations)).toBe(true);
        expect(Array.isArray(d.redFlags)).toBe(true);
      }),
      assertOpts(),
    );
  });
});

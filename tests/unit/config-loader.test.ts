import { describe, expect, it } from "vitest";
import {
  buildCrackTable,
  crackKey,
  loadEngineConfig,
} from "@/lib/config/load";
import {
  ELEMENTS,
  PATTERNS,
  WIDTHS,
  cracksConfigSchema,
  thresholdsConfigSchema,
} from "@/lib/config/schemas";
import { readFileSync } from "fs";
import path from "path";

describe("loadEngineConfig", () => {
  it("loads and freezes a valid config with a version hash", () => {
    const config = loadEngineConfig();
    expect(config.configVersion).toMatch(/^[a-f0-9]{16}$/);
    expect(Object.isFrozen(config)).toBe(true);
    expect(config.thresholds.yellowAt).toBe(35);
    expect(config.countries.pe.cities.Lima.hazardLevel).toBe(4);
  });

  it("crack table is total for every element×pattern×width", () => {
    const config = loadEngineConfig();
    const expected = ELEMENTS.length * PATTERNS.length * WIDTHS.length;
    expect(config.crackTable.size).toBe(expected);
    for (const element of ELEMENTS) {
      for (const pattern of PATTERNS) {
        for (const width of WIDTHS) {
          const rule = config.crackTable.get(
            crackKey(element, pattern, width),
          );
          expect(rule).toBeDefined();
          expect(rule!.damageLevel).toBeGreaterThanOrEqual(0);
          expect(rule!.damageLevel).toBeLessThanOrEqual(3);
        }
      }
    }
  });

  it("reports a readable path when a required field is removed", () => {
    const raw = JSON.parse(
      readFileSync(path.join(process.cwd(), "config/thresholds.json"), "utf8"),
    ) as Record<string, unknown>;
    delete raw.yellowAt;
    const bad = thresholdsConfigSchema.safeParse(raw);
    expect(bad.success).toBe(false);
    if (!bad.success) {
      const paths = bad.error.issues.map((i) => i.path.join("."));
      expect(paths).toContain("yellowAt");
    }
  });

  it("buildCrackTable applies later rules over defaults", () => {
    const cracks = cracksConfigSchema.parse(
      JSON.parse(
        readFileSync(path.join(process.cwd(), "config/cracks.json"), "utf8"),
      ),
    );
    const table = buildCrackTable(cracks);
    const lbw = table.get(
      crackKey("load_bearing_wall", "diagonal", "wide"),
    );
    expect(lbw?.damageLevel).toBe(3);
    expect(lbw?.minLevel).toBe("red");
  });
});


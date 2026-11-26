import { readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { answers, baseInput } from "../helpers/assessment";

const config = loadEngineConfig();

function flattenKeys(obj: unknown, prefix = ""): string[] {
  if (obj === null || typeof obj !== "object") {
    return prefix ? [prefix] : [];
  }
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) => {
    const next = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === "object" && !Array.isArray(v)) {
      return flattenKeys(v, next);
    }
    return [next];
  });
}

describe("recommendations", () => {
  it("every level yields ≥ 1 action", () => {
    const green = diagnose(baseInput(), config);
    expect(green.level).toBe("green");
    expect(green.recommendations.length).toBeGreaterThanOrEqual(1);

    const yellow = diagnose(
      baseInput({
        answers: answers({ previous_damage_unrepaired: "yes" }),
      }),
      config,
    );
    expect(["yellow", "red"]).toContain(yellow.level);
    expect(yellow.recommendations.length).toBeGreaterThanOrEqual(1);

    const red = diagnose(
      baseInput({
        typology: "adobe",
        floors: 2,
        hazardLevel: 3,
      }),
      config,
    );
    expect(red.level).toBe("red");
    expect(red.recommendations.length).toBeGreaterThanOrEqual(1);
    expect(red.recommendations.some((a) => a.urgency === "now")).toBe(true);
  });

  it("every action code has es/en messages", () => {
    const es = JSON.parse(
      readFileSync(path.join(process.cwd(), "src/messages/es.json"), "utf8"),
    ) as Record<string, unknown>;
    const en = JSON.parse(
      readFileSync(path.join(process.cwd(), "src/messages/en.json"), "utf8"),
    ) as Record<string, unknown>;
    const esKeys = new Set(flattenKeys(es));
    const enKeys = new Set(flattenKeys(en));

    for (const action of config.recommendations.actions) {
      expect(esKeys.has(action.i18nKey)).toBe(true);
      expect(enKeys.has(action.i18nKey)).toBe(true);
    }
  });
});

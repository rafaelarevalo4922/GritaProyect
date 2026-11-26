import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "fs";
import path from "path";
import { parseRuleCard } from "../../scripts/lib/parse-rule-card";

describe("rules as specs", () => {
  const rulesDir = path.join(process.cwd(), ".kiro/specs/rules");
  const files = readdirSync(rulesDir).filter((f) => f.endsWith(".md"));

  it("parses every card", () => {
    const ids = new Set<string>();
    for (const file of files) {
      const full = path.join(rulesDir, file);
      const { card } = parseRuleCard(full, readFileSync(full, "utf8"));
      expect(card.text.es.length).toBeGreaterThan(0);
      expect(card.text.en.length).toBeGreaterThan(0);
      expect(ids.has(card.id)).toBe(false);
      ids.add(card.id);
    }
    expect(ids.size).toBeGreaterThanOrEqual(30);
  });

  it("compiled cracks/modifiers/recommendations match engine-loaded shape", () => {
    const cracks = JSON.parse(
      readFileSync(path.join(process.cwd(), "config/cracks.json"), "utf8"),
    );
    const mods = JSON.parse(
      readFileSync(path.join(process.cwd(), "config/modifiers.json"), "utf8"),
    );
    const recs = JSON.parse(
      readFileSync(
        path.join(process.cwd(), "config/recommendations.json"),
        "utf8",
      ),
    );
    expect(cracks.rules.length).toBe(13);
    expect(Object.keys(mods.modifiers)).toHaveLength(12);
    expect(mods.combinationRedFlags.map((r: { code: string }) => r.code)).toEqual(
      [
        "adobe_multistorey_high_hazard",
        "open_ground_plus_added_floors",
        "urm_tall_high_hazard",
        "previous_damage_unrepaired",
        "growing_structural_crack",
        "diagonal_unknown_with_previous_damage",
      ],
    );
    expect(recs.actions.map((a: { code: string }) => a.code)).toEqual([
      "immediate_precautions",
      "call_civil_defense_if_unsafe_feeling",
      "engineer_review",
      "monitor_cracks_monthly",
      "maintenance_tips",
      "discuss_reinforcement",
      "recheck_reminder",
    ]);
  });
});

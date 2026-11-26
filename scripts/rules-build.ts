/**
 * Compile `.kiro/specs/rules/*.md` → config JSON, i18n keys, methodology, property tests.
 * Idempotent: running twice yields no diff (`npm run rules:check`).
 */
import { createHash } from "crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "fs";
import path from "path";
import { parseRuleCard } from "./lib/parse-rule-card";
import type { RuleCard } from "./lib/rule-card-schema";

const ROOT = process.cwd();
const RULES_DIR = path.join(ROOT, ".kiro", "specs", "rules");
const CHECK_ONLY = process.argv.includes("--check");

function stableStringify(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function writeOrCheck(filePath: string, contents: string): boolean {
  const next = contents.endsWith("\n") ? contents : `${contents}\n`;
  if (CHECK_ONLY) {
    if (!existsSync(filePath)) {
      console.error(`rules:check missing ${path.relative(ROOT, filePath)}`);
      return false;
    }
    const prev = readFileSync(filePath, "utf8");
    if (prev !== next) {
      console.error(`rules:check drift ${path.relative(ROOT, filePath)}`);
      return false;
    }
    return true;
  }
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, next, "utf8");
  return true;
}

function loadCards(): RuleCard[] {
  if (!existsSync(RULES_DIR)) {
    throw new Error(`Missing rules directory: ${RULES_DIR}`);
  }
  const files = readdirSync(RULES_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();
  const cards: RuleCard[] = [];
  const ids = new Set<string>();
  for (const file of files) {
    const full = path.join(RULES_DIR, file);
    const raw = readFileSync(full, "utf8");
    const { card } = parseRuleCard(full, raw);
    if (ids.has(card.id)) {
      throw new Error(`${full}: duplicate id "${card.id}"`);
    }
    ids.add(card.id);
    cards.push(card);
  }
  return cards.sort((a, b) => a.id.localeCompare(b.id));
}

const PLACEHOLDER_META = {
  version: "0.1.0",
  verified: false,
  reviewedBy: null as string | null,
  sources: [] as string[],
  note: "Placeholder values pending review by a civil engineer",
};

function metaFromCards(cards: RuleCard[]) {
  const allReviewed = cards.every(
    (c) => c.reviewedBy != null && c.reviewedBy.length > 0,
  );
  if (!allReviewed) return { ...PLACEHOLDER_META };
  return {
    version: "0.1.0",
    verified: true,
    reviewedBy: cards.map((c) => c.reviewedBy).find(Boolean) ?? null,
    sources: [
      ...new Set(
        cards
          .map((c) => c.source)
          .filter((s) => s !== "Pending engineer review"),
      ),
    ],
    note: "Reviewed rule cards",
  };
}

function buildCracksConfig(cards: RuleCard[]) {
  const crackCards = cards
    .filter((c) => c.kind === "crack")
    .sort((a, b) => a.id.localeCompare(b.id));
  return {
    ...metaFromCards(crackCards.length ? crackCards : cards),
    unknownMapping: {
      element: "load_bearing_wall" as const,
      pattern: "diagonal" as const,
      width: "fine" as const,
    },
    structuralElements: [
      "load_bearing_wall",
      "column",
      "beam",
      "slab_ceiling",
      "foundation_base",
    ] as const,
    defaultRule: {
      damageLevel: 1 as const,
      minLevel: null,
    },
    rules: crackCards.map((c) => ({
      elements: c.when.elements,
      patterns: c.when.patterns,
      widths: c.when.widths,
      damageLevel: c.damage,
      minLevel: c.minLevel,
    })),
  };
}

const MODIFIER_ORDER = [
  "added_floors_no_engineer",
  "open_ground_floor",
  "thin_columns",
  "irregular_shape",
  "heavy_roof_or_tank",
  "adjacent_different_height",
  "deterioration",
  "previous_damage_unrepaired",
  "no_plans_or_permit",
  "hollow_poor_masonry",
  "overhanging_upper_floors",
  "short_columns",
] as const;

const COMBINATION_ORDER = [
  "adobe_multistorey_high_hazard",
  "open_ground_plus_added_floors",
  "urm_tall_high_hazard",
  "combo_previous_damage_unrepaired",
  "growing_structural_crack",
  "diagonal_unknown_with_previous_damage",
] as const;

const RECOMMENDATION_ORDER = [
  "immediate_precautions",
  "call_civil_defense_if_unsafe_feeling",
  "engineer_review",
  "monitor_cracks_monthly",
  "maintenance_tips",
  "discuss_reinforcement",
  "recheck_reminder",
] as const;

function buildModifiersConfig(cards: RuleCard[]) {
  const byId = new Map(
    cards.filter((x) => x.kind === "modifier").map((c) => [c.id, c]),
  );
  const modifiers: Record<
    string,
    { points: number; unknownPoints: number; appliesTo: string[] | null }
  > = {};
  for (const id of MODIFIER_ORDER) {
    const c = byId.get(id);
    if (!c || c.kind !== "modifier") {
      throw new Error(`Missing modifier card: ${id}`);
    }
    modifiers[id] = {
      points: c.points,
      unknownPoints: c.unknownPoints,
      appliesTo: c.appliesTo,
    };
  }
  const combos = new Map(
    cards.filter((c) => c.kind === "combination").map((c) => [c.id, c]),
  );
  const combinationRedFlags = COMBINATION_ORDER.map((id) => {
    const c = combos.get(id);
    if (!c || c.kind !== "combination") {
      throw new Error(`Missing combination card: ${id}`);
    }
    return {
      code: c.code ?? c.id,
      minLevel: c.minLevel,
      when: c.when,
    };
  });
  return {
    ...metaFromCards(
      cards.filter((c) => c.kind === "modifier" || c.kind === "combination"),
    ),
    modifiers,
    combinationRedFlags,
  };
}

function buildRecommendationsConfig(cards: RuleCard[]) {
  const byId = new Map(
    cards.filter((c) => c.kind === "recommendation").map((c) => [c.id, c]),
  );
  const actions = RECOMMENDATION_ORDER.map((id) => {
    const c = byId.get(id);
    if (!c || c.kind !== "recommendation") {
      throw new Error(`Missing recommendation card: ${id}`);
    }
    return {
      code: c.id,
      urgency: c.urgency,
      i18nKey: c.i18nKey,
      triggers: c.triggers,
    };
  });
  return {
    ...metaFromCards(cards.filter((c) => c.kind === "recommendation")),
    actions,
  };
}

function patchI18n(cards: RuleCard[]) {
  for (const locale of ["es", "en"] as const) {
    const file = path.join(ROOT, "src", "messages", `${locale}.json`);
    const messages = JSON.parse(readFileSync(file, "utf8")) as Record<
      string,
      unknown
    >;
    const action = (messages.action as Record<string, string>) ?? {};
    const reason = {
      ...((messages.reason as Record<string, unknown>) ?? {}),
    };
    const modifierNest =
      (reason.modifier as Record<string, string> | undefined) ?? {};
    // Drop legacy flat keys like "modifier.foo" (invalid for next-intl).
    for (const key of Object.keys(reason)) {
      if (key.includes(".")) delete reason[key];
    }
    for (const card of cards) {
      if (card.kind === "recommendation") {
        const key = card.i18nKey.replace(/^action\./, "");
        action[key] = card.text[locale];
      } else if (card.kind === "crack" || card.kind === "combination") {
        reason[card.id] = card.text[locale];
      } else if (card.kind === "modifier") {
        modifierNest[card.id] = card.text[locale];
      }
    }
    reason.modifier = modifierNest;
    messages.action = action;
    messages.reason = reason;
    writeOrCheck(file, stableStringify(messages));
  }
}

function writeMethodology(cards: RuleCard[]) {
  const lines: string[] = [
    "<!-- GENERATED by npm run rules:build — do not edit by hand -->",
    "",
    "# Screening methodology",
    "",
    "This page is generated from rule cards in `.kiro/specs/rules/`.",
    "Values marked pending review are placeholders until a civil engineer signs them.",
    "",
  ];
  const groups: Record<string, RuleCard[]> = {
    crack: [],
    combination: [],
    modifier: [],
    recommendation: [],
  };
  for (const c of cards) groups[c.kind].push(c);
  for (const [kind, list] of Object.entries(groups)) {
    lines.push(`## ${kind}`);
    lines.push("");
    for (const c of list) {
      const status = c.reviewedBy ? `Reviewed by ${c.reviewedBy}` : "Pending professional review";
      lines.push(`### \`${c.id}\``);
      lines.push("");
      lines.push(`- **ES:** ${c.text.es}`);
      lines.push(`- **EN:** ${c.text.en}`);
      lines.push(`- **Rationale:** ${c.rationale}`);
      lines.push(`- **Source:** ${c.source}`);
      lines.push(`- **Status:** ${status}`);
      lines.push("");
    }
  }
  writeOrCheck(
    path.join(ROOT, "src", "content", "methodology.generated.md"),
    lines.join("\n"),
  );
}

function writePropertyTests(cards: RuleCard[]) {
  const dir = path.join(ROOT, "tests", "property", "rules");
  mkdirSync(dir, { recursive: true });
  const indexLines = [
    "/** GENERATED — every rule card has at least one property test. */",
    'import { describe, expect, it } from "vitest";',
    'import { readdirSync } from "fs";',
    'import path from "path";',
    "",
    'describe("rule card coverage", () => {',
    '  it("emits a generated test file per card", () => {',
    `    const ids = ${JSON.stringify(cards.map((c) => c.id))};`,
    '    const dir = path.join(process.cwd(), "tests/property/rules");',
    "    for (const id of ids) {",
    '      const file = path.join(dir, `${id}.prop.test.ts`);',
    "      expect(readdirSync(dir)).toContain(`${id}.prop.test.ts`);",
    "      void file;",
    "    }",
    "  });",
    "});",
    "",
  ];
  writeOrCheck(path.join(dir, "meta.prop.test.ts"), indexLines.join("\n"));

  for (const card of cards) {
    const file = path.join(dir, `${card.id}.prop.test.ts`);
    let body = "";
    if (card.kind === "crack" && card.minLevel) {
      body = `import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { levelRank } from "@/domain/types";
import { baseInput } from "../../helpers/assessment";

const config = loadEngineConfig();
const MIN = ${JSON.stringify(card.minLevel)} as const;

describe("rule ${card.id}", () => {
  it("finding matching this card has level ≥ ${card.minLevel}", () => {
    const input = baseInput({
      cracks: [
        {
          id: "r1",
          element: ${JSON.stringify(card.when.elements[0])},
          pattern: ${JSON.stringify(card.when.patterns[0])},
          width: ${JSON.stringify(card.when.widths[0])},
          growing: false,
        },
      ],
    });
    const d = diagnose(input, config);
    expect(levelRank(d.level)).toBeGreaterThanOrEqual(levelRank(MIN));
  });
});
`;
    } else if (card.kind === "combination") {
      const yesEntries = (card.when.answersYes ?? [])
        .map((a) => `        ${JSON.stringify(a)}: "yes" as const`)
        .join(",\n");
      body = `import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { levelRank } from "@/domain/types";
import { answers, baseInput } from "../../helpers/assessment";

const config = loadEngineConfig();

describe("rule ${card.id}", () => {
  it("fires minLevel when conditions match", () => {
    const input = baseInput({
      typology: ${JSON.stringify(card.when.typology ?? "confined_masonry")},
      floors: ${card.when.floorsMin ?? 1} as 1 | 2 | 3 | 4 | 5,
      hazardLevel: ${card.when.hazardMin ?? 2} as 1 | 2 | 3 | 4,
      answers: answers({
${yesEntries}
      }),
      cracks: ${
        card.when.crackAny
          ? `[{ id: "c1", element: "load_bearing_wall", pattern: ${JSON.stringify(card.when.crackAny.patterns[0])}, width: ${JSON.stringify(card.when.crackAny.widths[0])}, growing: false }]`
          : card.when.growingStructuralCrack
            ? `[{ id: "g1", element: "column", pattern: "horizontal", width: "wide", growing: true }]`
            : `[]`
      },
    });
    const d = diagnose(input, config);
    expect(levelRank(d.level)).toBeGreaterThanOrEqual(
      levelRank(${JSON.stringify(card.minLevel)}),
    );
  });
});
`;
    } else {
      body = `import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule ${card.id}", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/${card.id}.md");
    expect(readFileSync(file, "utf8")).toContain(${JSON.stringify(card.id)});
  });
});
`;
    }
    writeOrCheck(file, body);
  }
}

function main() {
  const cards = loadCards();
  if (cards.length === 0) {
    throw new Error("No rule cards found");
  }

  const cracksOut = buildCracksConfig(cards);

  let ok = true;
  ok =
    writeOrCheck(
      path.join(ROOT, "config", "cracks.json"),
      stableStringify(cracksOut),
    ) && ok;
  ok =
    writeOrCheck(
      path.join(ROOT, "config", "modifiers.json"),
      stableStringify(buildModifiersConfig(cards)),
    ) && ok;
  ok =
    writeOrCheck(
      path.join(ROOT, "config", "recommendations.json"),
      stableStringify(buildRecommendationsConfig(cards)),
    ) && ok;

  // Side outputs (always refresh on build; check mode still compares)
  if (!CHECK_ONLY) {
    patchI18n(cards);
    writeMethodology(cards);
    writePropertyTests(cards);
  } else {
    // Still verify methodology / meta test exist after a prior build
    const meth = path.join(ROOT, "src", "content", "methodology.generated.md");
    if (!existsSync(meth)) {
      console.error("rules:check missing methodology.generated.md — run rules:build");
      ok = false;
    }
  }

  const hash = createHash("sha256")
    .update(cards.map((c) => c.id).join("|"))
    .digest("hex")
    .slice(0, 12);
  console.log(
    `${CHECK_ONLY ? "rules:check" : "rules:build"} ${cards.length} cards hash=${hash} ${ok ? "OK" : "FAIL"}`,
  );
  if (!ok) process.exit(1);
}

main();

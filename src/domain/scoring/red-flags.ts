import type { AssessmentInput, RedFlag } from "../types";
import { levelMax } from "../types";
import type { ScoringConfig } from "./config";
import type { PerCrackDamage } from "./damage";

/**
 * Collect red flags from per-finding crack rules and combination rules.
 */
export function collectRedFlags(
  input: AssessmentInput,
  crackDamages: PerCrackDamage[],
  config: ScoringConfig,
): RedFlag[] {
  const flags: RedFlag[] = [];

  for (const finding of crackDamages) {
    if (finding.minLevel) {
      flags.push({
        code: `crack_${finding.id}_${finding.minLevel}`,
        minLevel: finding.minLevel,
      });
    }
  }

  const hasGrowingStructural = input.cracks.some((c) => {
    if (!c.growing) return false;
    const mapped =
      crackDamages.find((d) => d.id === c.id)?.mapped.element ?? c.element;
    return config.cracks.structuralElements.includes(mapped);
  });

  for (const rule of config.modifiers.combinationRedFlags) {
    const { when } = rule;
    if (when.typology !== undefined && input.typology !== when.typology) {
      continue;
    }
    if (when.floorsMin !== undefined && input.floors < when.floorsMin) {
      continue;
    }
    if (when.hazardMin !== undefined && input.hazardLevel < when.hazardMin) {
      continue;
    }
    if (when.answersYes) {
      const allYes = when.answersYes.every((id) => input.answers[id] === "yes");
      if (!allYes) continue;
    }
    if (when.growingStructuralCrack === true && !hasGrowingStructural) {
      continue;
    }
    if (when.crackAny) {
      const { patterns, widths } = when.crackAny;
      const hit = input.cracks.some(
        (c) => patterns.includes(c.pattern) && widths.includes(c.width),
      );
      if (!hit) continue;
    }
    flags.push({ code: rule.code, minLevel: rule.minLevel });
  }

  return dedupeByCodeKeepingWorse(flags);
}

function dedupeByCodeKeepingWorse(flags: RedFlag[]): RedFlag[] {
  const map = new Map<string, RedFlag>();
  for (const flag of flags) {
    const prev = map.get(flag.code);
    if (!prev) {
      map.set(flag.code, flag);
      continue;
    }
    map.set(flag.code, {
      code: flag.code,
      minLevel: levelMax(prev.minLevel, flag.minLevel),
    });
  }
  return [...map.values()];
}

import type { AssessmentInput, CrackFinding, Element, Pattern, WidthBand } from "../types";
import type { CrackRuleView, ScoringConfig } from "./config";
import { crackLookupKey } from "./config";

export type PerCrackDamage = {
  id: string;
  damageLevel: 0 | 1 | 2 | 3;
  minLevel: CrackRuleView["minLevel"];
  mapped: { element: Element; pattern: Pattern; width: WidthBand };
};

function mapUnknowns(
  finding: CrackFinding,
  config: ScoringConfig,
): { element: Element; pattern: Pattern; width: WidthBand } {
  const map = config.cracks.unknownMapping;
  return {
    element: finding.element === "unknown" ? map.element : finding.element,
    pattern: finding.pattern === "unknown" ? map.pattern : finding.pattern,
    width: finding.width === "unknown" ? map.width : finding.width,
  };
}

function capDamage(level: number): 0 | 1 | 2 | 3 {
  if (level <= 0) return 0;
  if (level === 1) return 1;
  if (level === 2) return 2;
  return 3;
}

/** Per-finding damage after unknown mapping and optional growing +1. */
export function scoreCrackFinding(
  finding: CrackFinding,
  config: ScoringConfig,
): PerCrackDamage {
  const mapped = mapUnknowns(finding, config);
  const rule = config.crackTable.get(
    crackLookupKey(mapped.element, mapped.pattern, mapped.width),
  ) ?? { damageLevel: 1 as const, minLevel: null };

  let damageLevel = rule.damageLevel;
  if (finding.growing) {
    damageLevel = capDamage(damageLevel + 1);
  }

  return {
    id: finding.id,
    damageLevel,
    minLevel: rule.minLevel,
    mapped,
  };
}

export type DamageBreakdown = {
  total: number;
  maxLevel: 0 | 1 | 2 | 3;
  findings: PerCrackDamage[];
};

/**
 * Aggregate crack damage D from confirmed findings.
 */
export function scoreDamage(
  input: AssessmentInput,
  config: ScoringConfig,
): DamageBreakdown {
  const findings = input.cracks.map((c) => scoreCrackFinding(c, config));
  const maxLevel = findings.reduce<0 | 1 | 2 | 3>(
    (max, f) => (f.damageLevel > max ? f.damageLevel : max),
    0,
  );
  const severeCount = findings.filter((f) => f.damageLevel >= 2).length;
  const extra =
    config.thresholds.extraPerSevere * Math.max(0, severeCount - 1);
  const raw =
    config.thresholds.damagePoints[String(maxLevel) as "0" | "1" | "2" | "3"] +
    extra;
  const total = Math.min(config.thresholds.maxDamage, raw);

  return { total, maxLevel, findings };
}

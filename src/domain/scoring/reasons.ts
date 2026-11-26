import type { Reason, RedFlag } from "../types";
import type { VulnerabilityBreakdown } from "./vulnerability";
import type { DamageBreakdown } from "./damage";

const RED_FLAG_CONTRIBUTION = 10_000;

/**
 * Build explainable reasons: red flags first, then contribution terms sorted desc.
 */
export function buildReasons(
  vulnerability: VulnerabilityBreakdown,
  contextFactor: number,
  damage: DamageBreakdown,
  redFlags: RedFlag[],
): Reason[] {
  const reasons: Reason[] = [];

  for (const flag of redFlags) {
    reasons.push({
      code: `red_flag.${flag.code}`,
      contribution: RED_FLAG_CONTRIBUTION,
      params: { minLevel: flag.minLevel },
    });
  }

  reasons.push({
    code: "typology_base",
    contribution: vulnerability.typologyBase,
    params: {},
  });
  reasons.push({
    code: "floors",
    contribution: vulnerability.floorsPoints,
    params: {},
  });
  if (vulnerability.agePoints > 0) {
    reasons.push({
      code: "age",
      contribution: vulnerability.agePoints,
      params: {},
    });
  }
  for (const mod of vulnerability.modifiers) {
    reasons.push({
      code: `modifier.${mod.id}`,
      contribution: mod.points,
      params: { modifierId: mod.id },
    });
  }

  // Context as a relative contribution signal (factor above 1.0).
  const contextContribution = Math.round((contextFactor - 1) * 100);
  if (contextContribution !== 0) {
    reasons.push({
      code: "context",
      contribution: Math.abs(contextContribution),
      params: { factor: contextFactor },
    });
  }

  for (const finding of damage.findings) {
    if (finding.damageLevel > 0) {
      reasons.push({
        code: "crack_damage",
        contribution: finding.damageLevel * 10,
        params: {
          findingId: finding.id,
          damageLevel: finding.damageLevel,
        },
      });
    }
  }

  const flags = reasons.filter((r) => r.code.startsWith("red_flag."));
  const rest = reasons
    .filter((r) => !r.code.startsWith("red_flag."))
    .sort((a, b) => b.contribution - a.contribution);

  return [...flags, ...rest];
}

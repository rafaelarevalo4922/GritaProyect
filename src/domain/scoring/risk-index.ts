import type { ScoringConfig } from "./config";

function clamp01to100(n: number): number {
  if (n < 0) return 0;
  if (n > 100) return 100;
  return n;
}

/**
 * Risk index R = clamp(round(V × contextFactor × vulnWeight + D), 0, 100).
 */
export function scoreRiskIndex(
  vulnerability: number,
  contextFactor: number,
  damage: number,
  config: ScoringConfig,
): number {
  const raw =
    vulnerability * contextFactor * config.thresholds.vulnWeight + damage;
  return clamp01to100(Math.round(raw));
}

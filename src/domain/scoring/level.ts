import type { Level, RedFlag } from "../types";
import { levelMax } from "../types";
import type { ScoringConfig } from "./config";

/** Base traffic-light level from risk index thresholds. */
export function baseLevelFromRisk(
  riskIndex: number,
  config: ScoringConfig,
): Level {
  if (riskIndex >= config.thresholds.redAt) return "red";
  if (riskIndex >= config.thresholds.yellowAt) return "yellow";
  return "green";
}

/**
 * Final level = max(base level, all red-flag minLevels).
 * Any red flag forces at least its minLevel (never green when a flag exists).
 */
export function resolveLevel(
  riskIndex: number,
  redFlags: RedFlag[],
  config: ScoringConfig,
): Level {
  let level = baseLevelFromRisk(riskIndex, config);
  for (const flag of redFlags) {
    level = levelMax(level, flag.minLevel);
  }
  return level;
}

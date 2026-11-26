import type { AssessmentInput } from "../types";
import type { ScoringConfig } from "./config";

/**
 * Context factor = hazardFactor × soilFactor.
 */
export function scoreContext(
  input: AssessmentInput,
  config: ScoringConfig,
): { factor: number; hazardFactor: number; soilFactor: number } {
  const hazardKey = String(input.hazardLevel) as "1" | "2" | "3" | "4";
  const hazardFactor = config.thresholds.hazardFactor[hazardKey];
  const soilFactor = config.thresholds.soilFactor[input.soil];
  return {
    factor: hazardFactor * soilFactor,
    hazardFactor,
    soilFactor,
  };
}

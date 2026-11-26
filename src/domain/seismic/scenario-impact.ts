/**
 * "If a similar earthquake happened" scenario copy (Epic 22.4 / R51).
 * Pure: no Date / I/O. Does not state collapse probability.
 */
import type { Level } from "../types";

export type MmiRoman = "IV" | "V" | "VI" | "VII" | "VIII" | "IX" | "X";

export type MmiDescription = {
  roman: MmiRoman;
  es: string;
  en: string;
};

export type MmiDescriptionsConfig = {
  sourceUrl: string;
  levels: Record<MmiRoman, MmiDescription>;
};

export type ScenarioImpactInput = {
  /** Inclusive MMI range at the home (from IPE / ShakeMap estimate). */
  mmiLow: MmiRoman;
  mmiHigh: MmiRoman;
  homeLevel: Level;
  /** Top vulnerability reason codes (plain keys already resolved elsewhere). */
  vulnerabilityReasonCodes: string[];
};

export type ScenarioImpact = {
  mmiLow: MmiRoman;
  mmiHigh: MmiRoman;
  /** Mid of the range used for the primary description. */
  mmiMid: MmiRoman;
  descriptionKey: MmiRoman;
  homeLevel: Level;
  vulnerabilityReasonCodes: string[];
  label: "scenario_not_forecast";
  sourceUrl: string;
};

const ORDER: MmiRoman[] = ["IV", "V", "VI", "VII", "VIII", "IX", "X"];

export function mmiIndex(r: MmiRoman): number {
  return ORDER.indexOf(r);
}

export function mmiMidpoint(low: MmiRoman, high: MmiRoman): MmiRoman {
  const a = mmiIndex(low);
  const b = mmiIndex(high);
  if (a < 0 || b < 0) return low;
  const mid = Math.round((a + b) / 2);
  return ORDER[Math.min(ORDER.length - 1, Math.max(0, mid))];
}

/**
 * Compose scenario impact metadata. UI loads the cited MMI text for `mmiMid`.
 */
export function composeScenarioImpact(
  input: ScenarioImpactInput,
  config: Pick<MmiDescriptionsConfig, "sourceUrl" | "levels">,
): ScenarioImpact | null {
  if (!(input.mmiLow in config.levels) || !(input.mmiHigh in config.levels)) {
    return null;
  }
  const mmiMid = mmiMidpoint(input.mmiLow, input.mmiHigh);
  return {
    mmiLow: input.mmiLow,
    mmiHigh: input.mmiHigh,
    mmiMid,
    descriptionKey: mmiMid,
    homeLevel: input.homeLevel,
    vulnerabilityReasonCodes: input.vulnerabilityReasonCodes.slice(0, 5),
    label: "scenario_not_forecast",
    sourceUrl: config.sourceUrl,
  };
}

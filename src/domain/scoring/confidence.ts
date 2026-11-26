import type {
  AssessmentInput,
  ConfidenceTip,
  Level,
  ModifierId,
} from "../types";
import { levelMax, levelRank } from "../types";
import type { ScoringConfig } from "./config";

export type ConfidenceBand = "low" | "medium" | "high";

export type { ConfidenceTip };

export type ConfidenceResult = {
  score: number;
  band: ConfidenceBand;
  tips: ConfidenceTip[];
  /** Level after borderline raise (never lower than input level). */
  adjustedLevel: Level;
  borderlineRaised: boolean;
};

/** Only count modifiers that apply to this typology (same filter as vulnerability). */
function applicableAnswers(
  input: AssessmentInput,
  config: ScoringConfig,
): ("yes" | "no" | "unknown")[] {
  const out: ("yes" | "no" | "unknown")[] = [];
  for (const id of Object.keys(config.modifiers.modifiers) as ModifierId[]) {
    const mod = config.modifiers.modifiers[id];
    if (mod.appliesTo !== null && !mod.appliesTo.includes(input.typology)) {
      continue;
    }
    out.push(input.answers[id] ?? "unknown");
  }
  return out;
}

function pushTip(tips: ConfidenceTip[], tip: ConfidenceTip | null | undefined) {
  if (tip && !tips.includes(tip)) tips.push(tip);
}

/**
 * Honest diagnosis confidence (Epic 19.2).
 * Penalties come from `config/confidence.json` via ScoringConfig.
 * Never claims 100%. Tips only when a matching penalty fired.
 */
export function computeConfidence(
  input: AssessmentInput,
  level: Level,
  riskIndex: number,
  config: ScoringConfig,
): ConfidenceResult {
  const conf = config.confidence;
  const applicable = applicableAnswers(input, config);
  const unknownCount = applicable.filter((a) => a === "unknown").length;
  const unknownFraction =
    applicable.length === 0 ? 0 : unknownCount / applicable.length;

  const hasUnknownWidth = input.cracks.some((c) => c.width === "unknown");
  const hasCracks = input.cracks.length > 0;
  const tips: ConfidenceTip[] = [];

  let score =
    conf.baseByHazardSource[input.hazardSource] ??
    conf.baseByHazardSource.conservative_default;

  if (unknownFraction > 0) {
    score -= unknownFraction * conf.penalties.unknownAnswersFraction.weight;
    pushTip(tips, conf.penalties.unknownAnswersFraction.tip);
  }

  if (hasUnknownWidth) {
    score -= conf.penalties.unknownCrackWidth.delta;
    pushTip(tips, conf.penalties.unknownCrackWidth.tip);
  } else if (hasCracks) {
    score += conf.bonuses.classifiedCracks.delta;
  } else {
    score -= conf.penalties.noCracksPhotographed.delta;
    pushTip(tips, conf.penalties.noCracksPhotographed.tip);
  }

  if (input.soil === "unknown") {
    score -= conf.penalties.unknownSoil.delta;
    pushTip(tips, conf.penalties.unknownSoil.tip);
  }

  if (conf.penalties.hazardFromZoning.sources.includes(input.hazardSource)) {
    score -= conf.penalties.hazardFromZoning.delta;
    pushTip(tips, conf.penalties.hazardFromZoning.tip);
  }

  if (
    conf.penalties.hazardConservativeDefault.sources.includes(
      input.hazardSource,
    )
  ) {
    score -= conf.penalties.hazardConservativeDefault.delta;
    pushTip(tips, conf.penalties.hazardConservativeDefault.tip);
  }

  score = Math.max(0, Math.min(conf.maxScore, score));

  const band: ConfidenceBand =
    score < conf.bands.lowBelow
      ? "low"
      : score < conf.bands.mediumBelow
        ? "medium"
        : "high";

  if (Math.round(score * 100) >= 100) {
    tips.length = 0;
  }

  let adjustedLevel = level;
  let borderlineRaised = false;
  if (band === "low") {
    const { yellowAt, redAt } = config.thresholds;
    const margin = conf.borderlineMargin;
    if (level === "green" && riskIndex >= yellowAt - margin) {
      adjustedLevel = "yellow";
      borderlineRaised = true;
    } else if (level === "yellow" && riskIndex >= redAt - margin) {
      adjustedLevel = "red";
      borderlineRaised = true;
    }
  }

  if (levelRank(adjustedLevel) < levelRank(level)) {
    adjustedLevel = level;
    borderlineRaised = false;
  }
  adjustedLevel = levelMax(level, adjustedLevel);

  return { score, band, tips, adjustedLevel, borderlineRaised };
}

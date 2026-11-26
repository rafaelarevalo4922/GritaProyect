import type { AssessmentInput, Diagnosis } from "../types";
import {
  buildRecommendations,
  ensureRedHasNow,
} from "../recommendations";
import type { ScoringConfig } from "./config";
import { computeConfidence } from "./confidence";
import { scoreContext } from "./context";
import { scoreDamage } from "./damage";
import { resolveLevel } from "./level";
import { collectRedFlags } from "./red-flags";
import { buildReasons } from "./reasons";
import { scoreRiskIndex } from "./risk-index";
import { scoreVulnerability } from "./vulnerability";

export type DiagnoseOptions = {
  appVersion?: string;
  aiModelId?: string | null;
  soilSource?: string;
  rulesVersion?: string;
};

/**
 * Pure entry point: AssessmentInput + ScoringConfig → Diagnosis.
 * Deterministic; no I/O, Date, or randomness.
 */
export function diagnose(
  input: AssessmentInput,
  config: ScoringConfig,
  options: DiagnoseOptions = {},
): Diagnosis {
  const vulnerability = scoreVulnerability(input, config);
  const context = scoreContext(input, config);
  const damage = scoreDamage(input, config);
  const riskIndex = scoreRiskIndex(
    vulnerability.total,
    context.factor,
    damage.total,
    config,
  );
  const redFlags = collectRedFlags(input, damage.findings, config);
  const baseLevel = resolveLevel(riskIndex, redFlags, config);
  const confidence = computeConfidence(input, baseLevel, riskIndex, config);
  const level = confidence.adjustedLevel;
  const reasons = buildReasons(
    vulnerability,
    context.factor,
    damage,
    redFlags,
  );
  const reasonCodes = reasons.map((r) => r.code);
  const recommendations = ensureRedHasNow(
    level,
    buildRecommendations(level, reasonCodes, config),
    reasonCodes,
  );

  return {
    level,
    riskIndex,
    redFlags,
    reasons,
    recommendations,
    configVersion: config.configVersion,
    confidence: {
      score: confidence.score,
      band: confidence.band,
      tips: confidence.tips,
      borderlineRaised: confidence.borderlineRaised,
    },
    provenance: {
      hazardSource: input.hazardSource,
      soilSource: options.soilSource ?? "user",
      configVersion: config.configVersion,
      rulesVersion: options.rulesVersion ?? config.configVersion,
      aiModelId: options.aiModelId ?? null,
      appVersion: options.appVersion ?? "0.1.0",
    },
  };
}

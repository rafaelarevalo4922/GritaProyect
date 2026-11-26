import type { AssessmentInput, CrackFinding, Diagnosis } from "../types";
import type { ScoringConfig } from "../scoring/config";
import { diagnose } from "../scoring/diagnose";
import { trend, type CrackRecord } from "./trend";

/** Mark a finding as growing when its monitoring records show a band increase. */
export function applyTrendToFinding(
  finding: CrackFinding,
  records: CrackRecord[],
): CrackFinding {
  if (trend(records) === "growing") {
    return { ...finding, growing: true };
  }
  return finding;
}

/**
 * Re-diagnose after applying monitoring trends to matching findings.
 * `recordsByFindingId` maps finding id → timeline records.
 */
export function reDiagnoseWithMonitoring(
  input: AssessmentInput,
  recordsByFindingId: Record<string, CrackRecord[]>,
  config: ScoringConfig,
): { input: AssessmentInput; diagnosis: Diagnosis; growingIds: string[] } {
  const growingIds: string[] = [];
  const cracks = input.cracks.map((finding) => {
    const records = recordsByFindingId[finding.id] ?? [];
    const next = applyTrendToFinding(finding, records);
    if (trend(records) === "growing") growingIds.push(finding.id);
    return next;
  });

  const nextInput = { ...input, cracks };
  return {
    input: nextInput,
    diagnosis: diagnose(nextInput, config),
    growingIds,
  };
}

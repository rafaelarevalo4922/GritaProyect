import type { HazardSource } from "./types";

/**
 * Data / method provenance stored with each assessment (Epic 19.6).
 * Versions are strings so re-scoring with the same set is deterministic.
 */
export type AssessmentProvenance = {
  hazardSource: HazardSource;
  hazardDatasetVersion?: string;
  soilSource: "user" | "vs30_grid" | "combined_worse" | "unknown";
  soilDatasetVersion?: string;
  configVersion: string;
  rulesVersion?: string;
  aiModelId?: string | null;
  appVersion: string;
  quakeHistoryBuiltAt?: string | null;
};

export function buildProvenance(partial: {
  hazardSource: HazardSource;
  hazardDatasetVersion?: string;
  soilSource?: AssessmentProvenance["soilSource"];
  soilDatasetVersion?: string;
  configVersion: string;
  rulesVersion?: string;
  aiModelId?: string | null;
  appVersion?: string;
  quakeHistoryBuiltAt?: string | null;
}): AssessmentProvenance {
  return {
    hazardSource: partial.hazardSource,
    hazardDatasetVersion: partial.hazardDatasetVersion,
    soilSource: partial.soilSource ?? "user",
    soilDatasetVersion: partial.soilDatasetVersion,
    configVersion: partial.configVersion,
    rulesVersion: partial.rulesVersion ?? partial.configVersion,
    aiModelId: partial.aiModelId ?? null,
    appVersion: partial.appVersion ?? "0.1.0",
    quakeHistoryBuiltAt: partial.quakeHistoryBuiltAt ?? null,
  };
}

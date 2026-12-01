/**
 * Core domain types for the seismic screening engine.
 * Pure TypeScript — no I/O, no framework imports.
 */

/** Traffic-light screening level. */
export type Level = "green" | "yellow" | "red";

/** Building typology ids (stable across DB + i18n). */
export type Typology =
  | "adobe"
  | "unreinforced_masonry"
  | "confined_masonry"
  | "rc_frame_infill"
  | "light_frame"
  | "unknown";

/** Structural / non-structural element where a crack appears. */
export type Element =
  | "load_bearing_wall"
  | "partition_wall"
  | "column"
  | "beam"
  | "slab_ceiling"
  | "foundation_base"
  | "plaster_only"
  | "unknown";

/** Crack pattern classification. */
export type Pattern =
  | "diagonal"
  | "x_shape"
  | "horizontal"
  | "vertical"
  | "stair_step"
  | "map_pattern"
  | "unknown";

/** Crack width band (scale-referenced when possible). */
export type WidthBand =
  | "hairline"
  | "fine"
  | "wide"
  | "very_wide"
  | "unknown";

/** Soil / site class from the location step. */
export type Soil =
  | "firm_flat"
  | "slope"
  | "fill"
  | "riverbank"
  | "unknown";

/** Questionnaire modifier answers. */
export type ModifierId =
  | "added_floors_no_engineer"
  | "open_ground_floor"
  | "thin_columns"
  | "irregular_shape"
  | "heavy_roof_or_tank"
  | "adjacent_different_height"
  | "deterioration"
  | "previous_damage_unrepaired"
  | "no_plans_or_permit"
  | "hollow_poor_masonry"
  | "overhanging_upper_floors"
  | "short_columns";

/** Approximate building age band. */
export type AgeBand = "lt10" | "10to25" | "25to40" | "gt40" | "unknown";

/** Recommendation urgency bucket. */
export type Urgency = "now" | "month" | "plan";

/** Yes / no / unknown answer used for modifiers. */
export type YesNoUnknown = "yes" | "no" | "unknown";

/** Where the hazard level came from. */
export type HazardSource =
  | "grid"
  | "city_table"
  | "country_zone"
  | "world_seismicity"
  | "conservative_default";

/** Confirmed crack finding (AI suggestions are not trusted until confirmed). */
export interface CrackFinding {
  id: string;
  element: Element;
  pattern: Pattern;
  width: WidthBand;
  growing: boolean;
}

/** Full input to the screening engine. */
export interface AssessmentInput {
  hazardLevel: 1 | 2 | 3 | 4;
  hazardSource: HazardSource;
  soil: Soil;
  typology: Typology;
  /** Storeys; 5 means 5 or more. */
  floors: 1 | 2 | 3 | 4 | 5;
  answers: Record<ModifierId, YesNoUnknown>;
  ageBand: AgeBand;
  cracks: CrackFinding[];
}

export interface RedFlag {
  code: string;
  minLevel: Level;
}

export interface Reason {
  code: string;
  contribution: number;
  params: Record<string, string | number>;
}

export interface Recommendation {
  code: string;
  urgency: Urgency;
  because: string;
}

export type ConfidenceBand = "low" | "medium" | "high";

export type ConfidenceTip =
  | "answer_unknowns"
  | "add_card_scale"
  | "move_pin_coverage"
  | "hazard_from_zoning"
  | "verify_hazard_vs_recurrence";

export type DiagnosisConfidence = {
  score: number;
  band: ConfidenceBand;
  tips: ConfidenceTip[];
  borderlineRaised: boolean;
};

/** Data sources used for this diagnosis (Epic 19.6). */
export type DiagnosisProvenance = {
  hazardSource: HazardSource;
  soilSource: string;
  configVersion: string;
  rulesVersion?: string;
  aiModelId?: string | null;
  appVersion: string;
};

/** Engine output. */
export interface Diagnosis {
  level: Level;
  riskIndex: number;
  redFlags: RedFlag[];
  reasons: Reason[];
  recommendations: Recommendation[];
  configVersion: string;
  confidence?: DiagnosisConfidence;
  provenance?: DiagnosisProvenance;
}

/** Severity rank: green < yellow < red. */
export const LEVEL_RANK: Record<Level, number> = {
  green: 0,
  yellow: 1,
  red: 2,
};

/** Numeric rank of a level (0–2). */
export function levelRank(level: Level): number {
  return LEVEL_RANK[level];
}

/** Returns the more severe of two levels. */
export function levelMax(a: Level, b: Level): Level {
  return levelRank(a) >= levelRank(b) ? a : b;
}

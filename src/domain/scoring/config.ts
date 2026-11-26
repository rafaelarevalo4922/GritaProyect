import type {
  AgeBand,
  ConfidenceTip,
  Element,
  HazardSource,
  Level,
  ModifierId,
  Pattern,
  Soil,
  Typology,
  Urgency,
  WidthBand,
} from "../types";

/** Crack lookup result used by the damage scorer. */
export type CrackRuleView = {
  damageLevel: 0 | 1 | 2 | 3;
  minLevel: Level | null;
};

export type CombinationRedFlag = {
  code: string;
  minLevel: Level;
  when: {
    typology?: Typology;
    floorsMin?: number;
    hazardMin?: number;
    answersYes?: ModifierId[];
    growingStructuralCrack?: boolean;
    crackAny?: {
      patterns: Pattern[];
      widths: WidthBand[];
    };
  };
};

export type RecommendationAction = {
  code: string;
  urgency: Urgency;
  i18nKey: string;
  triggers: {
    levels?: Level[];
    reasonCodes?: string[];
  };
};

/**
 * Config slice the pure engine needs.
 * Produced by `loadEngineConfig` in `src/lib/config` — never loaded inside domain.
 */
export type ScoringConfig = {
  configVersion: string;
  typologies: {
    base: Record<Typology, number>;
    floorsPoints: {
      default: Record<"1" | "2" | "3" | "4" | "5", number>;
      adobe: Record<"1" | "2" | "3" | "4" | "5", number>;
    };
  };
  modifiers: {
    modifiers: Record<
      ModifierId,
      {
        points: number;
        unknownPoints: number;
        appliesTo: Typology[] | null;
      }
    >;
    combinationRedFlags: CombinationRedFlag[];
  };
  recommendations: {
    actions: RecommendationAction[];
  };
  thresholds: {
    yellowAt: number;
    redAt: number;
    hazardFactor: Record<"1" | "2" | "3" | "4", number>;
    soilFactor: Record<Soil, number>;
    damagePoints: Record<"0" | "1" | "2" | "3", number>;
    extraPerSevere: number;
    maxDamage: number;
    vulnWeight: number;
    agePoints: Record<AgeBand, number>;
  };
  cracks: {
    unknownMapping: {
      element: Element;
      pattern: Pattern;
      width: WidthBand;
    };
    structuralElements: Element[];
  };
  /** Total table from the config loader. */
  crackTable: ReadonlyMap<string, CrackRuleView>;
  /** Confidence penalties from `config/confidence.json` (loaded outside domain). */
  confidence: ConfidenceConfig;
};

export type ConfidenceConfig = {
  baseByHazardSource: Record<HazardSource, number>;
  maxScore: number;
  penalties: {
    unknownAnswersFraction: { weight: number; tip: ConfidenceTip | null };
    unknownCrackWidth: { delta: number; tip: ConfidenceTip | null };
    unknownSoil: { delta: number; tip: ConfidenceTip | null };
    hazardFromZoning: {
      sources: HazardSource[];
      delta: number;
      tip: ConfidenceTip | null;
    };
    hazardConservativeDefault: {
      sources: HazardSource[];
      delta: number;
      tip: ConfidenceTip | null;
    };
    noCracksPhotographed: { delta: number; tip: ConfidenceTip | null };
  };
  bonuses: { classifiedCracks: { delta: number } };
  bands: { lowBelow: number; mediumBelow: number };
  borderlineMargin: number;
};

export function crackLookupKey(
  element: Element,
  pattern: Pattern,
  width: WidthBand,
): string {
  return `${element}|${pattern}|${width}`;
}

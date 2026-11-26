/**
 * Long-term Poisson recurrence statistics (Epic 22.2 / R50).
 * Pure: no Date / Date.now(). Does not change the risk index.
 */
import type { HazardSource } from "../types";

export type RecurrenceMagBand = "6.0" | "7.0";

export type RecurrenceConfig = {
  completenessStartYear: Record<RecurrenceMagBand, number>;
  horizonsYears: number[];
  minQualifyingEvents: number;
  frequentMeanRecurrenceYears: number;
  crossCheckHazardSources: HazardSource[];
};

export type RecurrenceEventInput = {
  mag: number;
  /** UTC year of the event (from catalog time prefix). */
  year: number;
};

export type RoundedProbability =
  | { kind: "percent"; value: number }
  | { kind: "less_than"; threshold: 10 };

export type RecurrenceBandResult = {
  mMin: number;
  startYear: number;
  asOfYear: number;
  count: number;
  yearsSpan: number;
  /** Annual rate λ; null when record too short. */
  lambda: number | null;
  /** Mean recurrence 1/λ in years; null when unavailable. */
  meanRecurrenceYears: number | null;
  /** P(at least one) per horizon; null when unavailable. */
  pAtLeastOne: Record<number, RoundedProbability | null>;
  tooShort: boolean;
};

export type RecurrenceCrossCheck = {
  /** True when catalog implies frequent strong quakes but hazard source is coarse. */
  discrepancy: boolean;
  tip: "verify_hazard_vs_recurrence" | null;
};

/** λ = count / yearsBetween(startYear, asOfYear). */
export function rate(
  events: RecurrenceEventInput[],
  mMin: number,
  startYear: number,
  asOfYear: number,
): { count: number; yearsSpan: number; lambda: number } {
  const yearsSpan = Math.max(0, asOfYear - startYear);
  const count = events.filter(
    (e) => e.mag >= mMin && e.year >= startYear && e.year <= asOfYear,
  ).length;
  const lambda = yearsSpan > 0 ? count / yearsSpan : 0;
  return { count, yearsSpan, lambda };
}

/** P(at least one in `years`) under Poisson = 1 − exp(−λ · years). */
export function pAtLeastOne(lambda: number, years: number): number {
  if (lambda <= 0 || years <= 0) return 0;
  const x = lambda * years;
  // Avoid Math.exp underflow to 0 (which would yield exactly 1.0).
  if (x >= 700) return 1 - Number.EPSILON;
  const p = 1 - Math.exp(-x);
  return p >= 1 ? 1 - Number.EPSILON : p;
}

/**
 * Round display probability: nearest 5% when ≥ 10%, else "less than 10%".
 * Input is a fraction in [0, 1).
 */
export function roundProbability(p: number): RoundedProbability {
  const clamped = Math.max(0, Math.min(0.999999, p));
  const pct = clamped * 100;
  if (pct < 10) return { kind: "less_than", threshold: 10 };
  return { kind: "percent", value: Math.round(pct / 5) * 5 };
}

export function computeRecurrenceBand(
  events: RecurrenceEventInput[],
  mMin: number,
  startYear: number,
  asOfYear: number,
  horizonsYears: number[],
  minQualifyingEvents: number,
): RecurrenceBandResult {
  const { count, yearsSpan, lambda } = rate(
    events,
    mMin,
    startYear,
    asOfYear,
  );
  const tooShort = count < minQualifyingEvents || yearsSpan <= 0 || lambda <= 0;

  const pMap: Record<number, RoundedProbability | null> = {};
  for (const h of horizonsYears) {
    pMap[h] = tooShort ? null : roundProbability(pAtLeastOne(lambda, h));
  }

  return {
    mMin,
    startYear,
    asOfYear,
    count,
    yearsSpan,
    lambda: tooShort ? null : lambda,
    meanRecurrenceYears: tooShort ? null : 1 / lambda,
    pAtLeastOne: pMap,
    tooShort,
  };
}

/**
 * Cross-check only — never mutates risk index.
 * Frequent M≥6 (mean recurrence below threshold) + coarse hazard source → tip.
 */
export function recurrenceCrossCheck(
  band: RecurrenceBandResult,
  hazardSource: HazardSource,
  config: Pick<
    RecurrenceConfig,
    "frequentMeanRecurrenceYears" | "crossCheckHazardSources"
  >,
): RecurrenceCrossCheck {
  if (
    band.tooShort ||
    band.meanRecurrenceYears == null ||
    band.meanRecurrenceYears > config.frequentMeanRecurrenceYears
  ) {
    return { discrepancy: false, tip: null };
  }
  if (!config.crossCheckHazardSources.includes(hazardSource)) {
    return { discrepancy: false, tip: null };
  }
  return { discrepancy: true, tip: "verify_hazard_vs_recurrence" };
}

export type ZoneRecurrence = {
  radiusKm: number;
  bands: { m6: RecurrenceBandResult; m7: RecurrenceBandResult };
  crossCheck: RecurrenceCrossCheck;
};

export function computeZoneRecurrence(
  events: RecurrenceEventInput[],
  opts: {
    asOfYear: number;
    hazardSource: HazardSource;
    config: RecurrenceConfig;
    radiusKm?: number;
  },
): ZoneRecurrence {
  const { asOfYear, hazardSource, config } = opts;
  const horizons = config.horizonsYears;
  const minN = config.minQualifyingEvents;

  const m6 = computeRecurrenceBand(
    events,
    6,
    config.completenessStartYear["6.0"],
    asOfYear,
    horizons,
    minN,
  );
  const m7 = computeRecurrenceBand(
    events,
    7,
    config.completenessStartYear["7.0"],
    asOfYear,
    horizons,
    minN,
  );

  return {
    radiusKm: opts.radiusKm ?? 300,
    bands: { m6, m7 },
    crossCheck: recurrenceCrossCheck(m6, hazardSource, config),
  };
}

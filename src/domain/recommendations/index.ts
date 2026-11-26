import type { Diagnosis, Level, Recommendation, Urgency } from "../types";
import type { ScoringConfig } from "../scoring/config";

function reasonMatches(
  reasonSet: Set<string>,
  code: string,
): boolean {
  if (reasonSet.has(code)) return true;
  for (const r of reasonSet) {
    if (r === code || r.endsWith(`.${code}`) || r.includes(code)) return true;
  }
  return false;
}

/** Preferred because codes per action (first match in diagnosis wins). */
const ACTION_BECAUSE_PREFERENCE: Record<string, string[]> = {
  maintenance_tips: [
    "modifier.heavy_roof_or_tank",
    "modifier.deterioration",
    "typology_base",
  ],
  discuss_reinforcement: [
    "red_flag.urm_tall_high_hazard",
    "red_flag.adobe_multistorey_high_hazard",
    "red_flag.open_ground_plus_added_floors",
    "typology_base",
  ],
  immediate_precautions: [
    "red_flag.open_ground_plus_added_floors",
    "red_flag.diagonal_unknown_with_previous_damage",
    "red_flag.adobe_multistorey_high_hazard",
  ],
  engineer_review: [
    "red_flag.urm_tall_high_hazard",
    "red_flag.open_ground_plus_added_floors",
    "typology_base",
  ],
  monitor_cracks_monthly: ["crack_damage"],
  call_civil_defense_if_unsafe_feeling: ["growing_structural_crack"],
};

/** Prefer a concrete reason over a bare level.red fallback. */
function pickBecause(
  level: Level,
  reasonCodes: string[],
  triggerCodes: string[] | undefined,
  actionCode?: string,
): string {
  const preferred = actionCode
    ? ACTION_BECAUSE_PREFERENCE[actionCode]
    : undefined;
  if (preferred) {
    for (const want of preferred) {
      const hit = reasonCodes.find(
        (r) => r === want || r.endsWith(`.${want}`) || r.includes(want),
      );
      if (hit) return hit;
    }
  }

  if (triggerCodes && triggerCodes.length > 0) {
    const set = new Set(reasonCodes);
    const hit = triggerCodes.find((c) => reasonMatches(set, c));
    if (hit) {
      const full = reasonCodes.find(
        (r) => r === hit || r.endsWith(`.${hit}`) || r.includes(hit),
      );
      return full ?? hit;
    }
  }

  const redFlag = reasonCodes.find((r) => r.startsWith("red_flag."));
  if (redFlag) return redFlag;

  const modifier = reasonCodes.find((r) => r.startsWith("modifier."));
  if (modifier) return modifier;

  const typology = reasonCodes.find((r) => r === "typology_base");
  if (typology) return typology;

  return level === "red"
    ? "level.red"
    : level === "yellow"
      ? "level.yellow"
      : "level.green";
}

/**
 * Map level + reason codes → de-duplicated actions grouped by urgency.
 * Red always includes at least one "now" action when configured.
 * `because` points at a concrete reason when possible.
 */
export function buildRecommendations(
  level: Level,
  reasonCodes: string[],
  config: ScoringConfig,
): Recommendation[] {
  const reasonSet = new Set(reasonCodes);
  const byCode = new Map<string, Recommendation>();

  for (const action of config.recommendations.actions) {
    const { triggers } = action;
    const levelOk =
      !triggers.levels || triggers.levels.length === 0
        ? true
        : triggers.levels.includes(level);
    if (!levelOk) continue;

    if (triggers.reasonCodes && triggers.reasonCodes.length > 0) {
      const hit = triggers.reasonCodes.some((code) =>
        reasonMatches(reasonSet, code),
      );
      if (!hit) continue;
    }

    const because = pickBecause(
      level,
      reasonCodes,
      triggers.reasonCodes,
      action.code,
    );

    if (!byCode.has(action.code)) {
      byCode.set(action.code, {
        code: action.code,
        urgency: action.urgency,
        because,
      });
    }
  }

  const order: Record<Urgency, number> = { now: 0, month: 1, plan: 2 };
  return [...byCode.values()].sort(
    (a, b) => order[a.urgency] - order[b.urgency] || a.code.localeCompare(b.code),
  );
}

/** Ensures red diagnoses always expose ≥1 "now" action. */
export function ensureRedHasNow(
  level: Level,
  actions: Recommendation[],
  reasonCodes: string[] = [],
): Recommendation[] {
  if (level !== "red") return actions;
  if (actions.some((a) => a.urgency === "now")) return actions;
  return [
    {
      code: "immediate_precautions",
      urgency: "now",
      because: pickBecause("red", reasonCodes, undefined),
    },
    ...actions,
  ];
}

export type DiagnosisLike = Pick<Diagnosis, "level" | "reasons">;

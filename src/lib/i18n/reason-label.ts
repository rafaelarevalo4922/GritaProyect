/**
 * Resolve a human-readable reason / because label from diagnosis codes.
 * Keeps UI free of raw snake_case ids and avoids next-intl MISSING_MESSAGE noise.
 */

const RED_FLAG_PREFIX = "red_flag.";
const MODIFIER_PREFIX = "modifier.";

/** next-intl translator subset (has + call). */
export type MessageLookup = {
  (key: string, values?: Record<string, string | number | Date>): string;
  has: (key: string) => boolean;
};

export function stripReasonPrefix(code: string): string {
  if (code.startsWith(RED_FLAG_PREFIX)) return code.slice(RED_FLAG_PREFIX.length);
  if (code.startsWith(MODIFIER_PREFIX)) return code.slice(MODIFIER_PREFIX.length);
  return code;
}

export function isRedFlagReason(code: string): boolean {
  return code.startsWith(RED_FLAG_PREFIX);
}

/** Keys under `result.reasons.*` for engine contribution terms. */
export const ENGINE_REASON_KEYS = new Set([
  "typology_base",
  "floors",
  "age",
  "context",
  "crack_damage",
]);

/** Keys under `result.becauseReasons.*` for action "because" lines. */
export const LEVEL_BECAUSE = new Set([
  "level.red",
  "level.yellow",
  "level.green",
]);

const CRACK_FORCE = /^crack_.+_(red|yellow|green)$/;

function humanize(id: string): string {
  return id.replace(/_/g, " ").replace(/-/g, " ");
}

function firstExisting(
  t: MessageLookup,
  keys: string[],
): string | null {
  for (const key of keys) {
    if (t.has(key)) return t(key);
  }
  return null;
}

/**
 * Title for a diagnosis reason / red-flag code.
 * Never calls `t(key)` when the key is missing (prevents console MISSING_MESSAGE).
 */
export function resolveReasonTitle(
  code: string,
  tReason: MessageLookup,
  tResult?: MessageLookup,
): string {
  if (isRedFlagReason(code)) {
    const id = stripReasonPrefix(code);
    const crack = CRACK_FORCE.exec(id);
    if (crack) {
      const level = crack[1];
      const key = `crackForces.${level}`;
      if (tReason.has(key)) return tReason(key);
      return humanize(id);
    }
    const hit = firstExisting(tReason, [
      id,
      `modifier.${id}`,
      `combo_${id}`,
    ]);
    if (hit) return hit;
    return humanize(id);
  }

  if (code.startsWith(MODIFIER_PREFIX)) {
    const id = stripReasonPrefix(code);
    const hit = firstExisting(tReason, [`modifier.${id}`, id]);
    if (hit) return hit;
    return humanize(id);
  }

  if (ENGINE_REASON_KEYS.has(code) && tResult?.has(`reasons.${code}`)) {
    return tResult(`reasons.${code}`);
  }

  const hit = firstExisting(tReason, [code, `modifier.${code}`]);
  if (hit) return hit;
  return humanize(code);
}

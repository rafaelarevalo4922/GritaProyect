/**
 * Re-exports level helpers for callers that imported `@/domain/levels`.
 * Canonical definitions live in `types.ts`.
 */
export { type Level, levelMax, levelRank, LEVEL_RANK } from "./types";

import { levelMax } from "./types";
import type { Level } from "./types";

/** @deprecated Prefer `levelMax`. Kept for early scaffolding tests. */
export function worseLevel(a: Level, b: Level): Level {
  return levelMax(a, b);
}

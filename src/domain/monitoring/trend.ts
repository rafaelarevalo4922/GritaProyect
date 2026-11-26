import type { WidthBand } from "../types";
import { widthBandIndex } from "./width-band";

export type CrackTrend = "stable" | "growing" | "insufficient_data";

export type CrackRecord = {
  /** ISO timestamp; ordering uses this string lexicographically when sorted. */
  recordedAt: string;
  width: WidthBand;
};

/**
 * Growing when the band index increases between the first and latest record,
 * or between any two consecutive records (after chronological sort).
 * Unknown widths are skipped for index comparison.
 */
export function trend(records: CrackRecord[]): CrackTrend {
  if (records.length < 2) return "insufficient_data";

  const ordered = [...records].sort((a, b) =>
    a.recordedAt < b.recordedAt ? -1 : a.recordedAt > b.recordedAt ? 1 : 0,
  );

  const indices = ordered
    .map((r) => widthBandIndex(r.width))
    .filter((i): i is number => i !== null);

  if (indices.length < 2) return "insufficient_data";

  for (let i = 1; i < indices.length; i++) {
    if (indices[i] > indices[i - 1]) return "growing";
  }

  if (indices[indices.length - 1] > indices[0]) return "growing";

  return "stable";
}

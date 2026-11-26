import type { WidthBand } from "../types";

/** Ordered bands excluding `unknown` (unknown does not move the trend). */
export const WIDTH_BAND_ORDER: Exclude<WidthBand, "unknown">[] = [
  "hairline",
  "fine",
  "wide",
  "very_wide",
];

export function widthBandIndex(band: WidthBand): number | null {
  if (band === "unknown") return null;
  const i = WIDTH_BAND_ORDER.indexOf(band);
  return i >= 0 ? i : null;
}

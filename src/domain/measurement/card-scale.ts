import type { WidthBand } from "../types";

/** ISO/IEC 7810 ID-1 (bank / ID card). Prefer over coins. */
export const CARD_WIDTH_MM = 85.6;
export const CARD_HEIGHT_MM = 53.98;

export type Point2 = { x: number; y: number };

export type CardCorners = [Point2, Point2, Point2, Point2];

export type MeasurementRejection =
  | "no_card"
  | "too_oblique"
  | "card_too_small"
  | "ok";

export type WidthMeasurement = {
  widthMm: number | null;
  sigmaMm: number | null;
  band: WidthBand;
  rejection: MeasurementRejection;
  tip?: string;
};

/** Conservative band boundaries (mm). Boundary → higher band. */
export const WIDTH_BAND_EDGES_MM = {
  hairline: 0.2,
  fine: 1.0,
  wide: 3.0,
  very_wide: 5.0,
} as const;

/**
 * Map measured width + uncertainty to a band.
 * If the margin spans two categories, use the higher (safer).
 */
export function widthMmToBand(
  widthMm: number,
  sigmaMm: number,
): WidthBand {
  const hi = widthMm + Math.abs(sigmaMm);
  if (hi >= WIDTH_BAND_EDGES_MM.very_wide) return "very_wide";
  if (hi >= WIDTH_BAND_EDGES_MM.wide) return "wide";
  if (hi >= WIDTH_BAND_EDGES_MM.fine) return "fine";
  if (hi >= WIDTH_BAND_EDGES_MM.hairline) return "hairline";
  return "hairline";
}

/** Quad area via shoelace (pixel²). */
export function quadArea(corners: CardCorners): number {
  let sum = 0;
  for (let i = 0; i < 4; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % 4];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}

/**
 * Rough obliquity: ratio of projected card height/width vs ISO aspect.
 * Returns angle-like score in [0,1] where 0 is face-on.
 */
export function obliquityScore(corners: CardCorners): number {
  const [tl, tr, br, bl] = corners;
  const top = Math.hypot(tr.x - tl.x, tr.y - tl.y);
  const bottom = Math.hypot(br.x - bl.x, br.y - bl.y);
  const left = Math.hypot(bl.x - tl.x, bl.y - tl.y);
  const right = Math.hypot(br.x - tr.x, br.y - tr.y);
  if (top < 1 || left < 1) return 1;
  const widthAvg = (top + bottom) / 2;
  const heightAvg = (left + right) / 2;
  const aspect = widthAvg / heightAvg;
  const ideal = CARD_WIDTH_MM / CARD_HEIGHT_MM;
  const aspectErr = Math.abs(aspect - ideal) / ideal;
  const taper =
    Math.abs(top - bottom) / widthAvg + Math.abs(left - right) / heightAvg;
  return Math.min(1, aspectErr + taper);
}

/**
 * mm per pixel from the longer card edge (width 85.60 mm).
 */
export function mmPerPixel(corners: CardCorners): number {
  const [tl, tr, br, bl] = corners;
  const top = Math.hypot(tr.x - tl.x, tr.y - tl.y);
  const bottom = Math.hypot(br.x - bl.x, br.y - bl.y);
  const left = Math.hypot(bl.x - tl.x, bl.y - tl.y);
  const right = Math.hypot(br.x - tr.x, br.y - tr.y);
  const widthPx = (top + bottom) / 2;
  const heightPx = (left + right) / 2;
  // Prefer the edge closer to ISO aspect orientation
  if (widthPx >= heightPx) {
    return CARD_WIDTH_MM / Math.max(widthPx, 1);
  }
  return CARD_HEIGHT_MM / Math.max(heightPx, 1);
}

const MIN_CARD_AREA_FRAC = 0.02; // of image area
const MAX_OBLIQUITY = 0.45; // ~45° heavy foreshortening

/**
 * Validate card corners against image size; reject bad captures.
 */
export function validateCardInImage(
  corners: CardCorners | null,
  imageWidth: number,
  imageHeight: number,
): { rejection: MeasurementRejection; tip?: string } {
  if (!corners) {
    return {
      rejection: "no_card",
      tip: "place_card",
    };
  }
  const area = quadArea(corners);
  const imgArea = Math.max(1, imageWidth * imageHeight);
  if (area / imgArea < MIN_CARD_AREA_FRAC) {
    return {
      rejection: "card_too_small",
      tip: "move_closer",
    };
  }
  if (obliquityScore(corners) > MAX_OBLIQUITY) {
    return {
      rejection: "too_oblique",
      tip: "hold_phone_straight",
    };
  }
  return { rejection: "ok" };
}

/**
 * Two-tap crack width in mm from card scale.
 * AI never measures — this is pure geometry from user taps.
 */
export function measureCrackWidth(opts: {
  corners: CardCorners | null;
  imageWidth: number;
  imageHeight: number;
  edgeA: Point2;
  edgeB: Point2;
  /** Optional pixel localization uncertainty (default 1.5 px). */
  tapSigmaPx?: number;
}): WidthMeasurement {
  const check = validateCardInImage(
    opts.corners,
    opts.imageWidth,
    opts.imageHeight,
  );
  if (check.rejection !== "ok" || !opts.corners) {
    return {
      widthMm: null,
      sigmaMm: null,
      band: "unknown",
      rejection: check.rejection,
      tip: check.tip,
    };
  }

  const mpp = mmPerPixel(opts.corners);
  const dx = opts.edgeB.x - opts.edgeA.x;
  const dy = opts.edgeB.y - opts.edgeA.y;
  const distPx = Math.hypot(dx, dy);
  const widthMm = distPx * mpp;
  const tapSigma = opts.tapSigmaPx ?? 1.5;
  // Two taps → σ scales with √2; plus small scale uncertainty (~3%)
  const sigmaMm = Math.sqrt(2) * tapSigma * mpp + 0.03 * widthMm;

  return {
    widthMm: Math.round(widthMm * 100) / 100,
    sigmaMm: Math.round(sigmaMm * 100) / 100,
    band: widthMmToBand(widthMm, sigmaMm),
    rejection: "ok",
  };
}

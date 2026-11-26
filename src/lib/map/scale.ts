/**
 * Five-step green→yellow→orange→red ramp (Epic 22.5 / R52).
 * Checked for deuteranopia: lightness steps stay distinguishable
 * even when hue collapses (green/yellow/orange → similar chroma).
 */
export const RISK_PALETTE = [
  "#2f8f5b", // green
  "#c9b02b", // yellow
  "#e08a2e", // orange
  "#c8553d", // red-orange
  "#8f1d2c", // dark red
] as const;

/** Elevated (yellow+red) share → fill. Ranges shown in the legend. */
export const ELEVATED_SCALE = [
  { max: 0.2, fill: RISK_PALETTE[0], labelKey: "scale.step1" as const, range: "0–20%" },
  { max: 0.4, fill: RISK_PALETTE[1], labelKey: "scale.step2" as const, range: "20–40%" },
  { max: 0.6, fill: RISK_PALETTE[2], labelKey: "scale.step3" as const, range: "40–60%" },
  { max: 0.8, fill: RISK_PALETTE[3], labelKey: "scale.step4" as const, range: "60–80%" },
  { max: 1.01, fill: RISK_PALETTE[4], labelKey: "scale.step5" as const, range: "80–100%" },
];

/**
 * Hazard level 1–4 → muted wash colors (same hue family as RISK_PALETTE).
 * Kept lighter so homes cells on the pane above stay readable.
 */
export const HAZARD_SCALE = [
  { level: 1, fill: "#7eb892", range: "1" },
  { level: 2, fill: "#d4c56a", range: "2" },
  { level: 3, fill: "#e0a66a", range: "3" },
  { level: 4, fill: "#c47a7a", range: "4" },
] as const;

export function elevatedFill(share: number): string {
  const s = Math.min(1, Math.max(0, share));
  for (const step of ELEVATED_SCALE) {
    if (s < step.max) return step.fill;
  }
  return ELEVATED_SCALE[ELEVATED_SCALE.length - 1].fill;
}

export function elevatedStepIndex(share: number): number {
  const s = Math.min(1, Math.max(0, share));
  for (let i = 0; i < ELEVATED_SCALE.length; i++) {
    if (s < ELEVATED_SCALE[i].max) return i;
  }
  return ELEVATED_SCALE.length - 1;
}

export function hazardFill(level: number): string {
  const row = HAZARD_SCALE.find((h) => h.level === level);
  return row?.fill ?? RISK_PALETTE[2];
}

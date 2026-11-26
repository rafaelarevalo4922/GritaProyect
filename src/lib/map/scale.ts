/** Five-step sequential fill for elevated (yellow+red) share. */
export const ELEVATED_SCALE = [
  { max: 0.2, fill: "#edf8e9", labelKey: "scale.step1" as const },
  { max: 0.4, fill: "#bae4b3", labelKey: "scale.step2" as const },
  { max: 0.6, fill: "#74c476", labelKey: "scale.step3" as const },
  { max: 0.8, fill: "#31a354", labelKey: "scale.step4" as const },
  { max: 1.01, fill: "#006d2c", labelKey: "scale.step5" as const },
];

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

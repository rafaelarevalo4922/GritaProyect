/** Relative luminance (sRGB), WCAG 2.1. */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const [R, G, B] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const L1 = relativeLuminance(hexA);
  const L2 = relativeLuminance(hexB);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const raw = hex.replace("#", "").trim();
  if (raw.length !== 6) {
    throw new Error(`Expected 6-digit hex, got ${hex}`);
  }
  return {
    r: parseInt(raw.slice(0, 2), 16),
    g: parseInt(raw.slice(2, 4), 16),
    b: parseInt(raw.slice(4, 6), 16),
  };
}

/** Token pairs that must meet WCAG AA (≥ 4.5 for normal text). */
export const AA_TEXT_PAIRS: ReadonlyArray<{
  name: string;
  fg: string;
  bg: string;
  min: number;
}> = [
  { name: "ink on paper", fg: "#142033", bg: "#f6f3ee", min: 4.5 },
  { name: "ink on raised", fg: "#142033", bg: "#ffffff", min: 4.5 },
  { name: "brand on white", fg: "#0f6b6b", bg: "#ffffff", min: 4.5 },
  { name: "white on brand", fg: "#ffffff", bg: "#0f6b6b", min: 4.5 },
  { name: "level green on bg", fg: "#1f6b3a", bg: "#e6f4ea", min: 4.5 },
  { name: "level amber on bg", fg: "#8a5a00", bg: "#fff4d6", min: 4.5 },
  { name: "level red on bg", fg: "#9b2c2c", bg: "#fde8e8", min: 4.5 },
  { name: "muted on paper", fg: "#3d4a5c", bg: "#f6f3ee", min: 4.5 },
];

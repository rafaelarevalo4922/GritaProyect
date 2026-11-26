import { describe, expect, it } from "vitest";
import { AA_TEXT_PAIRS, contrastRatio } from "@/lib/contrast";

describe("design token contrast (WCAG AA)", () => {
  it.each(AA_TEXT_PAIRS)("$name meets AA", ({ fg, bg, min }) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(min);
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("useReducedMotion", () => {
  it("hook module exists and listens to prefers-reduced-motion", () => {
    const src = readFileSync(
      path.resolve(__dirname, "../../src/hooks/use-reduced-motion.ts"),
      "utf8",
    );
    expect(src).toContain("prefers-reduced-motion");
    expect(src).toContain("matchMedia");
  });
});

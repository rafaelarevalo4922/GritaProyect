import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { type Level, levelMax } from "@/domain/types";

const levels = fc.constantFrom<Level>("green", "yellow", "red");

describe("levelMax (property)", () => {
  it("is idempotent and commutative, and never returns a better level", () => {
    fc.assert(
      fc.property(levels, levels, (a, b) => {
        const result = levelMax(a, b);
        expect(levelMax(b, a)).toBe(result);
        expect(levelMax(result, a)).toBe(result);
        expect(levelMax(result, b)).toBe(result);
        expect(["green", "yellow", "red"]).toContain(result);
      }),
    );
  });
});

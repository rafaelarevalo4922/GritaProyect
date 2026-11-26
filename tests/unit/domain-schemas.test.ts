import { describe, expect, it } from "vitest";
import {
  assessmentInputSchema,
  MAX_CRACKS,
} from "@/domain/schemas";
import { levelMax, levelRank } from "@/domain/types";
import type { ModifierId, YesNoUnknown } from "@/domain/types";
import { ALL_MODIFIERS } from "@/domain/modifiers";


function answers(
  fill: YesNoUnknown = "no",
): Record<ModifierId, YesNoUnknown> {
  return Object.fromEntries(ALL_MODIFIERS.map((id) => [id, fill])) as Record<
    ModifierId,
    YesNoUnknown
  >;
}

function baseInput() {
  return {
    hazardLevel: 2 as const,
    hazardSource: "city_table" as const,
    soil: "firm_flat" as const,
    typology: "confined_masonry" as const,
    floors: 1 as const,
    answers: answers(),
    ageBand: "lt10" as const,
    cracks: [],
  };
}

describe("assessmentInputSchema", () => {
  it("accepts a valid minimal input", () => {
    const parsed = assessmentInputSchema.parse(baseInput());
    expect(parsed.floors).toBe(1);
    expect(parsed.cracks).toEqual([]);
  });

  it("rejects floors 0 and 6", () => {
    expect(
      assessmentInputSchema.safeParse({ ...baseInput(), floors: 0 }).success,
    ).toBe(false);
    expect(
      assessmentInputSchema.safeParse({ ...baseInput(), floors: 6 }).success,
    ).toBe(false);
  });

  it("rejects more than MAX_CRACKS findings", () => {
    const cracks = Array.from({ length: MAX_CRACKS + 1 }, (_, i) => ({
      id: `c${i}`,
      element: "partition_wall" as const,
      pattern: "map_pattern" as const,
      width: "hairline" as const,
      growing: false,
    }));
    expect(cracks).toHaveLength(9);
    expect(
      assessmentInputSchema.safeParse({ ...baseInput(), cracks }).success,
    ).toBe(false);
  });

  it("accepts exactly MAX_CRACKS findings", () => {
    const cracks = Array.from({ length: MAX_CRACKS }, (_, i) => ({
      id: `c${i}`,
      element: "plaster_only" as const,
      pattern: "map_pattern" as const,
      width: "hairline" as const,
      growing: false,
    }));
    expect(
      assessmentInputSchema.safeParse({ ...baseInput(), cracks }).success,
    ).toBe(true);
  });

  it("rejects incomplete modifier answers", () => {
    const incomplete = { ...answers() };
    delete (incomplete as Partial<typeof incomplete>).thin_columns;
    expect(
      assessmentInputSchema.safeParse({
        ...baseInput(),
        answers: incomplete,
      }).success,
    ).toBe(false);
  });
});

describe("level helpers", () => {
  it("levelRank orders green < yellow < red", () => {
    expect(levelRank("green")).toBeLessThan(levelRank("yellow"));
    expect(levelRank("yellow")).toBeLessThan(levelRank("red"));
  });

  it("levelMax returns the worse level", () => {
    expect(levelMax("green", "red")).toBe("red");
    expect(levelMax("yellow", "green")).toBe("yellow");
  });
});

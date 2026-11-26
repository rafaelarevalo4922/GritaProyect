import { describe, expect, it } from "vitest";
import {
  isHomeComplete,
  visibleQuestions,
  type HomeAnswers,
} from "@/components/check/flow";

describe("questionnaire v2 flow (20.5)", () => {
  it("keeps visible questions ≤ 14 for confined masonry 2+ floors", () => {
    const answers: HomeAnswers = {
      typology: "confined_masonry",
      floors: 3,
      modifiers: {},
    };
    expect(visibleQuestions(answers).length).toBeLessThanOrEqual(14);
  });

  it("shows pandereta only for adobe/URM", () => {
    const adobe = visibleQuestions({
      typology: "adobe",
      floors: 1,
      modifiers: {},
    }).map((q) => q.id);
    expect(adobe).toContain("hollow_poor_masonry");
    expect(adobe).not.toContain("short_columns");

    const framed = visibleQuestions({
      typology: "rc_frame_infill",
      floors: 2,
      modifiers: {},
    }).map((q) => q.id);
    expect(framed).toContain("short_columns");
    expect(framed).toContain("overhanging_upper_floors");
    expect(framed).not.toContain("hollow_poor_masonry");
  });

  it("allows completion without age", () => {
    expect(
      isHomeComplete({
        typology: "confined_masonry",
        floors: 1,
        modifiers: {
          added_floors_no_engineer: "no",
          open_ground_floor: "no",
          thin_columns: "no",
          irregular_shape: "no",
          heavy_roof_or_tank: "no",
          adjacent_different_height: "no",
          deterioration: "no",
          previous_damage_unrepaired: "no",
          no_plans_or_permit: "no",
          short_columns: "no",
        },
      }),
    ).toBe(true);
  });
});

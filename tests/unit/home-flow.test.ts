import { describe, expect, it } from "vitest";
import {
  isHomeComplete,
  showAddedFloors,
  showThinColumns,
  visibleQuestions,
  type HomeAnswers,
} from "@/components/check/flow";

function base(partial: Partial<HomeAnswers> = {}): HomeAnswers {
  return {
    modifiers: {},
    ...partial,
  };
}

describe("showIf / thin columns", () => {
  it("hides thin_columns for adobe", () => {
    expect(showThinColumns(base({ typology: "adobe" }))).toBe(false);
    const ids = visibleQuestions(base({ typology: "adobe" })).map((q) => q.id);
    expect(ids).not.toContain("thin_columns");
  });

  it("hides thin_columns for unknown typology", () => {
    expect(showThinColumns(base({ typology: "unknown" }))).toBe(false);
  });

  it("shows thin_columns for confined_masonry and rc_frame_infill", () => {
    expect(showThinColumns(base({ typology: "confined_masonry" }))).toBe(true);
    expect(showThinColumns(base({ typology: "rc_frame_infill" }))).toBe(true);
  });

  it("hides thin_columns until typology is chosen", () => {
    expect(showThinColumns(base())).toBe(false);
  });
});

describe("showAddedFloors", () => {
  it("hides added-floor question on 1-storey homes", () => {
    expect(showAddedFloors(base({ floors: 1 }))).toBe(false);
    const ids = visibleQuestions(base({ floors: 1, typology: "adobe" })).map(
      (q) => q.id,
    );
    expect(ids).not.toContain("added_floors_no_engineer");
  });

  it("shows added-floor question from 2 storeys up", () => {
    expect(showAddedFloors(base({ floors: 2 }))).toBe(true);
    expect(showAddedFloors(base({ floors: 3 }))).toBe(true);
  });
});

describe("isHomeComplete", () => {
  it("requires all visible answers", () => {
    expect(isHomeComplete(base({ typology: "adobe", floors: 1 }))).toBe(false);
    const complete: HomeAnswers = {
      typology: "adobe",
      floors: 2,
      ageBand: "lt10",
      modifiers: {
        added_floors_no_engineer: "no",
        open_ground_floor: "no",
        irregular_shape: "no",
        heavy_roof_or_tank: "no",
        adjacent_different_height: "no",
        deterioration: "no",
        previous_damage_unrepaired: "no",
        no_plans_or_permit: "yes",
        hollow_poor_masonry: "no",
        overhanging_upper_floors: "no",
      },
    };
    expect(isHomeComplete(complete)).toBe(true);
    expect(visibleQuestions(complete).some((q) => q.id === "thin_columns")).toBe(
      false,
    );
  });
});

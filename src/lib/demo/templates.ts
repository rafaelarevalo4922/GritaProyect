import type { AssessmentInput, CrackFinding } from "@/domain/types";
import { ALL_MODIFIERS } from "@/domain/modifiers";

function answers(
  overrides: Partial<AssessmentInput["answers"]> = {},
): AssessmentInput["answers"] {
  const base = Object.fromEntries(
    ALL_MODIFIERS.map((id) => [id, "no" as const]),
  ) as AssessmentInput["answers"];
  return { ...base, ...overrides };
}

function crack(finding: CrackFinding): CrackFinding {
  return finding;
}

/** Template A — Lima: 3-floor unreinforced masonry → expected red. */
export const DEMO_LIMA_INPUT: AssessmentInput = {
  hazardLevel: 4,
  hazardSource: "city_table",
  soil: "fill",
  typology: "unreinforced_masonry",
  floors: 3,
  ageBand: "25to40",
  answers: answers({
    added_floors_no_engineer: "yes",
    open_ground_floor: "yes",
    thin_columns: "yes",
    previous_damage_unrepaired: "yes",
    no_plans_or_permit: "yes",
  }),
  cracks: [
    crack({
      id: "lima-1",
      element: "load_bearing_wall",
      pattern: "x_shape",
      width: "wide",
      growing: true,
    }),
    crack({
      id: "lima-2",
      element: "column",
      pattern: "horizontal",
      width: "wide",
      growing: false,
    }),
    crack({
      id: "lima-3",
      element: "plaster_only",
      pattern: "map_pattern",
      width: "fine",
      growing: false,
    }),
  ],
};

/** Template B — Cochabamba: 2-storey confined masonry + roof tank → yellow-ish. */
export const DEMO_COCHABAMBA_INPUT: AssessmentInput = {
  hazardLevel: 3,
  hazardSource: "city_table",
  soil: "slope",
  typology: "confined_masonry",
  floors: 2,
  ageBand: "10to25",
  answers: answers({
    heavy_roof_or_tank: "yes",
    added_floors_no_engineer: "yes",
    no_plans_or_permit: "unknown",
  }),
  cracks: [
    crack({
      id: "cbba-1",
      element: "partition_wall",
      pattern: "diagonal",
      width: "fine",
      growing: true,
    }),
    crack({
      id: "cbba-2",
      element: "beam",
      pattern: "vertical",
      width: "hairline",
      growing: false,
    }),
  ],
};

export const DEMO_TEMPLATES = {
  lima: {
    id: "lima",
    city: "Lima",
    countryCode: "PE",
    input: DEMO_LIMA_INPUT,
  },
  cochabamba: {
    id: "cochabamba",
    city: "Cochabamba",
    countryCode: "BO",
    input: DEMO_COCHABAMBA_INPUT,
  },
} as const;

export type DemoTemplateId = keyof typeof DEMO_TEMPLATES;

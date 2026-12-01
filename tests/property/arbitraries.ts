import fc from "fast-check";
import type {
  AgeBand,
  AssessmentInput,
  CrackFinding,
  Element,
  ModifierId,
  Pattern,
  Soil,
  Typology,
  WidthBand,
  YesNoUnknown,
} from "@/domain/types";
import { ALL_MODIFIERS } from "../helpers/assessment";

export const arbTypology: fc.Arbitrary<Typology> = fc.constantFrom(
  "adobe",
  "unreinforced_masonry",
  "confined_masonry",
  "rc_frame_infill",
  "light_frame",
  "unknown",
);

export const arbSoil: fc.Arbitrary<Soil> = fc.constantFrom(
  "firm_flat",
  "slope",
  "fill",
  "riverbank",
  "unknown",
);

export const arbAgeBand: fc.Arbitrary<AgeBand> = fc.constantFrom(
  "lt10",
  "10to25",
  "25to40",
  "gt40",
  "unknown",
);

export const arbElement: fc.Arbitrary<Element> = fc.constantFrom(
  "load_bearing_wall",
  "partition_wall",
  "column",
  "beam",
  "slab_ceiling",
  "foundation_base",
  "plaster_only",
  "unknown",
);

export const arbPattern: fc.Arbitrary<Pattern> = fc.constantFrom(
  "diagonal",
  "x_shape",
  "horizontal",
  "vertical",
  "stair_step",
  "map_pattern",
  "unknown",
);

export const arbWidth: fc.Arbitrary<WidthBand> = fc.constantFrom(
  "hairline",
  "fine",
  "wide",
  "very_wide",
  "unknown",
);

export const arbYesNoUnknown: fc.Arbitrary<YesNoUnknown> = fc.constantFrom(
  "yes",
  "no",
  "unknown",
);

export const arbAnswers: fc.Arbitrary<
  Record<ModifierId, YesNoUnknown>
> = fc.record(
  Object.fromEntries(
    ALL_MODIFIERS.map((id) => [id, arbYesNoUnknown]),
  ) as Record<ModifierId, fc.Arbitrary<YesNoUnknown>>,
);

export const arbCrack: fc.Arbitrary<CrackFinding> = fc.record({
  id: fc.uuid(),
  element: arbElement,
  pattern: arbPattern,
  width: arbWidth,
  growing: fc.boolean(),
});

export const arbAssessmentInput: fc.Arbitrary<AssessmentInput> = fc.record({
  hazardLevel: fc.constantFrom(1, 2, 3, 4),
  hazardSource: fc.constantFrom(
    "grid",
    "city_table",
    "country_zone",
    "world_seismicity",
    "conservative_default",
  ),
  soil: arbSoil,
  typology: arbTypology,
  floors: fc.constantFrom(1, 2, 3, 4, 5),
  answers: arbAnswers,
  ageBand: arbAgeBand,
  cracks: fc.array(arbCrack, { maxLength: 8 }),
});

export const WIDTH_ORDER: WidthBand[] = [
  "hairline",
  "fine",
  "wide",
  "very_wide",
];

export const SOIL_ORDER: Soil[] = [
  "firm_flat",
  "unknown",
  "slope",
  "fill",
  "riverbank",
];

export const ANSWER_ORDER: YesNoUnknown[] = ["no", "unknown", "yes"];

export function numRuns(): number {
  const raw = process.env.FC_NUM_RUNS;
  if (!raw) return 200;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 200;
}

export function assertOpts(): { numRuns: number; verbose: boolean } {
  return { numRuns: numRuns(), verbose: true };
}

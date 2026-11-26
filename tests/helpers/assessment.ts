import type {
  AssessmentInput,
  ModifierId,
  YesNoUnknown,
} from "@/domain/types";
export { ALL_MODIFIERS } from "@/domain/modifiers";
import { ALL_MODIFIERS } from "@/domain/modifiers";

export function answers(
  overrides: Partial<Record<ModifierId, YesNoUnknown>> = {},
): Record<ModifierId, YesNoUnknown> {
  const base = Object.fromEntries(
    ALL_MODIFIERS.map((id) => [id, "no"]),
  ) as Record<ModifierId, YesNoUnknown>;
  return { ...base, ...overrides };
}

export function baseInput(
  partial: Partial<AssessmentInput> = {},
): AssessmentInput {
  return {
    hazardLevel: 2,
    hazardSource: "city_table",
    soil: "firm_flat",
    typology: "confined_masonry",
    floors: 1,
    answers: answers(),
    ageBand: "lt10",
    cracks: [],
    ...partial,
  };
}

import type {
  AgeBand,
  ModifierId,
  Typology,
  YesNoUnknown,
} from "@/domain/types";

export type HomeAnswers = {
  typology?: Typology;
  floors?: 1 | 2 | 3 | 4 | 5;
  modifiers: Partial<Record<ModifierId, YesNoUnknown>>;
  ageBand?: AgeBand;
};

export type QuestionId =
  | "typology"
  | "floors"
  | "added_floors_no_engineer"
  | "open_ground_floor"
  | "thin_columns"
  | "irregular_shape"
  | "heavy_roof_or_tank"
  | "adjacent_different_height"
  | "deterioration"
  | "previous_damage_unrepaired"
  | "no_plans_or_permit"
  | "hollow_poor_masonry"
  | "overhanging_upper_floors"
  | "short_columns"
  | "ageBand";

export type QuestionKind = "choice" | "stepper";

export type QuestionDef = {
  id: QuestionId;
  kind: QuestionKind;
  /** i18n key under check.home.questions.<id> */
  copyKey: string;
  /** Modifier id when this question writes a yes/no/unknown answer. */
  modifierId?: ModifierId;
  /** Optional photo-help feature (Epic 4.3). */
  photoHelp?: boolean;
  showIf: (answers: HomeAnswers) => boolean;
};

/**
 * Column thickness only applies to framed / confined systems — hidden for adobe
 * and for explicit "unknown" typology (conservative questionnaire path).
 */
export function showThinColumns(answers: HomeAnswers): boolean {
  const t = answers.typology;
  if (!t) return false;
  return t === "confined_masonry" || t === "rc_frame_infill";
}

/** Hollow / pandereta brick — adobe and unreinforced masonry. */
export function showHollowPoorMasonry(answers: HomeAnswers): boolean {
  const t = answers.typology;
  return t === "adobe" || t === "unreinforced_masonry";
}

/** Volados — only meaningful with 2+ storeys. */
export function showOverhanging(answers: HomeAnswers): boolean {
  return (answers.floors ?? 1) >= 2;
}

/** Added floor — impossible to answer “yes” on a true 1-storey house. */
export function showAddedFloors(answers: HomeAnswers): boolean {
  return (answers.floors ?? 1) >= 2;
}

/** Short-column detail — framed / confined systems. */
export function showShortColumns(answers: HomeAnswers): boolean {
  const t = answers.typology;
  if (!t) return false;
  return t === "confined_masonry" || t === "rc_frame_infill";
}

export const HOME_QUESTIONS: QuestionDef[] = [
  {
    id: "typology",
    kind: "choice",
    copyKey: "typology",
    photoHelp: true,
    showIf: () => true,
  },
  {
    id: "floors",
    kind: "stepper",
    copyKey: "floors",
    showIf: () => true,
  },
  {
    id: "added_floors_no_engineer",
    kind: "choice",
    copyKey: "added_floors_no_engineer",
    modifierId: "added_floors_no_engineer",
    showIf: showAddedFloors,
  },
  {
    id: "open_ground_floor",
    kind: "choice",
    copyKey: "open_ground_floor",
    modifierId: "open_ground_floor",
    photoHelp: true,
    showIf: () => true,
  },
  {
    id: "thin_columns",
    kind: "choice",
    copyKey: "thin_columns",
    modifierId: "thin_columns",
    showIf: showThinColumns,
  },
  {
    id: "irregular_shape",
    kind: "choice",
    copyKey: "irregular_shape",
    modifierId: "irregular_shape",
    showIf: () => true,
  },
  {
    id: "heavy_roof_or_tank",
    kind: "choice",
    copyKey: "heavy_roof_or_tank",
    modifierId: "heavy_roof_or_tank",
    showIf: () => true,
  },
  {
    id: "adjacent_different_height",
    kind: "choice",
    copyKey: "adjacent_different_height",
    modifierId: "adjacent_different_height",
    showIf: () => true,
  },
  {
    id: "deterioration",
    kind: "choice",
    copyKey: "deterioration",
    modifierId: "deterioration",
    showIf: () => true,
  },
  {
    id: "previous_damage_unrepaired",
    kind: "choice",
    copyKey: "previous_damage_unrepaired",
    modifierId: "previous_damage_unrepaired",
    showIf: () => true,
  },
  {
    id: "no_plans_or_permit",
    kind: "choice",
    copyKey: "no_plans_or_permit",
    modifierId: "no_plans_or_permit",
    showIf: () => true,
  },
  {
    id: "hollow_poor_masonry",
    kind: "choice",
    copyKey: "hollow_poor_masonry",
    modifierId: "hollow_poor_masonry",
    showIf: showHollowPoorMasonry,
  },
  {
    id: "overhanging_upper_floors",
    kind: "choice",
    copyKey: "overhanging_upper_floors",
    modifierId: "overhanging_upper_floors",
    showIf: showOverhanging,
  },
  {
    id: "short_columns",
    kind: "choice",
    copyKey: "short_columns",
    modifierId: "short_columns",
    showIf: showShortColumns,
  },
  {
    id: "ageBand",
    kind: "choice",
    copyKey: "ageBand",
    /** Skippable — missing age defaults to unknown at score time. */
    showIf: () => true,
  },
];

export function visibleQuestions(answers: HomeAnswers): QuestionDef[] {
  return HOME_QUESTIONS.filter((q) => q.showIf(answers));
}

export function questionIndex(
  answers: HomeAnswers,
  id: QuestionId,
): number {
  return visibleQuestions(answers).findIndex((q) => q.id === id);
}

/** True when every required visible question has an answer (age is skippable). */
export function isHomeComplete(answers: HomeAnswers): boolean {
  return missingRequiredQuestions(answers).length === 0;
}

/** Visible questions still unanswered (ageBand omitted — skippable). */
export function missingRequiredQuestions(answers: HomeAnswers): QuestionId[] {
  const missing: QuestionId[] = [];
  for (const q of visibleQuestions(answers)) {
    if (q.id === "ageBand") continue;
    if (q.id === "typology" && !answers.typology) missing.push("typology");
    else if (q.id === "floors" && !answers.floors) missing.push("floors");
    else if (q.modifierId && !answers.modifiers[q.modifierId]) {
      missing.push(q.id);
    }
  }
  return missing;
}

/** Conservative default for a single question so the user can keep moving. */
export function applyQuestionDefault(
  answers: HomeAnswers,
  question: QuestionDef,
): HomeAnswers {
  const next: HomeAnswers = {
    ...answers,
    modifiers: { ...answers.modifiers },
  };
  if (question.id === "typology" && !next.typology) {
    next.typology = "unknown";
  } else if (question.id === "floors" && !next.floors) {
    next.floors = 1;
  } else if (question.id === "ageBand" && !next.ageBand) {
    next.ageBand = "unknown";
  } else if (question.modifierId && !next.modifiers[question.modifierId]) {
    next.modifiers[question.modifierId] = "unknown";
  }
  return next;
}

/**
 * Fill every unanswered visible question with cautious defaults
 * (unknown / 1 floor) so scoring and navigation never stall.
 */
export function fillHomeDefaults(answers: HomeAnswers): HomeAnswers {
  let next: HomeAnswers = {
    ...answers,
    modifiers: { ...answers.modifiers },
  };
  for (const q of visibleQuestions(next)) {
    next = applyQuestionDefault(next, q);
  }
  if (!next.ageBand) next.ageBand = "unknown";
  return next;
}

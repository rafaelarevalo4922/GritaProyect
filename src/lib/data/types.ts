import type { HomeAnswers, QuestionId } from "@/components/check/flow";
import type { LocationDraft } from "@/lib/check/draft-store";
import type { CracksDraft } from "@/lib/check/cracks-draft";

export type DraftAnswers = {
  location?: LocationDraft;
  home?: HomeAnswers;
  currentQuestionId?: QuestionId;
  cracks?: Omit<CracksDraft, "findings"> & {
    findings: Array<
      Omit<CracksDraft["findings"][number], "previewUrl"> & {
        storagePath?: string;
      }
    >;
  };
  updatedAt?: string;
};

export type DraftSnapshot = {
  id: string;
  homeId: string;
  currentStep: string | null;
  answers: DraftAnswers;
  updatedAt: string;
  status: "draft" | "completed";
};

export type DraftPatch = {
  currentStep?: string;
  answers?: DraftAnswers;
  location?: LocationDraft;
  home?: HomeAnswers;
  currentQuestionId?: QuestionId;
  cracks?: DraftAnswers["cracks"];
  soil?: LocationDraft["soil"];
  typology?: HomeAnswers["typology"];
  floors?: HomeAnswers["floors"];
  hazardLevel?: LocationDraft["hazardLevel"];
  hazardSource?: string;
  city?: string;
  countryCode?: string;
  lat?: number;
  lng?: number;
  gridCellId?: string;
};

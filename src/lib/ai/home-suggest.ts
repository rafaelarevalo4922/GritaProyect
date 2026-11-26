import { z } from "zod";
import type { Typology, YesNoUnknown } from "@/domain/types";

const resultSchema = z.object({
  typology: z
    .enum([
      "adobe",
      "unreinforced_masonry",
      "confined_masonry",
      "rc_frame_infill",
      "light_frame",
      "unknown",
    ])
    .optional(),
  openGroundFloor: z.enum(["yes", "no", "unknown"]).optional(),
  confidence: z.number().min(0).max(1),
  fixtureId: z.string().optional(),
});

export type HomeSuggestResult = z.infer<typeof resultSchema>;

/**
 * Mock façade fixtures (hashes / name keys). Replace with real vision in Epic 5.
 * Photos should be own or openly licensed when shipped in demo assets.
 */
const FIXTURES: Record<
  string,
  { typology?: Typology; openGroundFloor?: YesNoUnknown; confidence: number }
> = {
  facade_confined: {
    typology: "confined_masonry",
    confidence: 0.82,
  },
  facade_adobe: {
    typology: "adobe",
    confidence: 0.78,
  },
  facade_open_shop: {
    typology: "rc_frame_infill",
    openGroundFloor: "yes",
    confidence: 0.74,
  },
};

function pickFixture(nameHint: string): string {
  const lower = nameHint.toLowerCase();
  if (lower.includes("adobe")) return "facade_adobe";
  if (lower.includes("open") || lower.includes("shop") || lower.includes("garage")) {
    return "facade_open_shop";
  }
  return "facade_confined";
}

/**
 * Suggest typology / open-ground from a photo. Mock adapter — never throws.
 */
export async function suggestFromHomePhoto(input: {
  fileName?: string;
  question: "typology" | "open_ground_floor";
}): Promise<HomeSuggestResult | null> {
  try {
    const id = pickFixture(input.fileName ?? "");
    const fixture = FIXTURES[id];
    if (!fixture) return null;

    if (input.question === "typology" && !fixture.typology) return null;
    if (input.question === "open_ground_floor" && !fixture.openGroundFloor) {
      // Still allow typology-only fixtures to no-op quietly
      if (!fixture.openGroundFloor) return null;
    }

    const parsed = resultSchema.safeParse({
      ...fixture,
      fixtureId: id,
    });
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export const HOME_SUGGEST_FIXTURE_IDS = Object.keys(FIXTURES);

import { z } from "zod";

/**
 * Minimal AI JSON boundary used by PBT (full CrackAnalyzer lands in Epic 5).
 * Never throws — invalid input becomes `{ ok: false }`.
 */
const suggestionSchema = z.object({
  element: z.string().min(1),
  pattern: z.string().min(1),
  width: z.string().min(1),
  confidence: z.number().min(0).max(1).optional(),
});

export type ParsedCrackAnalysis =
  | { ok: true; suggestion: z.infer<typeof suggestionSchema> }
  | { ok: false; reason: string };

export function parseCrackAnalysisJson(input: unknown): ParsedCrackAnalysis {
  try {
    const parsed = suggestionSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, reason: "VALIDATION" };
    }
    return { ok: true, suggestion: parsed.data };
  } catch {
    return { ok: false, reason: "UNEXPECTED" };
  }
}

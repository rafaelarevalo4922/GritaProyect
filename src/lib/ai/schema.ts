import { z } from "zod";
import { elementSchema, patternSchema, widthBandSchema } from "@/domain/schemas";

export const rawCrackAnalysisSchema = z.object({
  element: z.string(),
  pattern: z.string(),
  width: z.string(),
  confidence: z.object({
    element: z.number(),
    pattern: z.number(),
    width: z.number(),
  }),
  scaleReferenceDetected: z.boolean(),
  qualityIssues: z.array(z.string()),
});

export const crackSuggestionSchema = z.object({
  element: elementSchema,
  pattern: patternSchema,
  width: widthBandSchema,
});

export const analyzeOkSchema = z.object({
  ok: z.literal(true),
  suggestion: crackSuggestionSchema,
  questions: z.array(
    z.object({
      field: z.enum(["element", "pattern", "width"]),
      reason: z.string(),
    }),
  ),
});

export const analyzeFailSchema = z.object({
  ok: z.literal(false),
  reason: z.string(),
});

export type AnalyzeResponse = z.infer<typeof analyzeOkSchema> | z.infer<typeof analyzeFailSchema>;

const MIN_CONFIDENCE = 0.55;

export function toAnalyzeResponse(raw: unknown): AnalyzeResponse {
  const parsed = rawCrackAnalysisSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, reason: "VALIDATION" };
  }

  const data = parsed.data;
  const element = elementSchema.safeParse(data.element);
  const pattern = patternSchema.safeParse(data.pattern);
  const width = widthBandSchema.safeParse(
    data.scaleReferenceDetected ? data.width : "unknown",
  );

  if (!element.success || !pattern.success || !width.success) {
    return { ok: false, reason: "VALIDATION" };
  }

  const questions: { field: "element" | "pattern" | "width"; reason: string }[] =
    [];
  if (
    data.confidence.element < MIN_CONFIDENCE ||
    element.data === "unknown"
  ) {
    questions.push({ field: "element", reason: "low_confidence" });
  }
  if (
    data.confidence.pattern < MIN_CONFIDENCE ||
    pattern.data === "unknown"
  ) {
    questions.push({ field: "pattern", reason: "low_confidence" });
  }
  if (
    !data.scaleReferenceDetected ||
    data.confidence.width < MIN_CONFIDENCE ||
    width.data === "unknown"
  ) {
    questions.push({ field: "width", reason: "no_scale_or_low_confidence" });
  }

  return {
    ok: true,
    suggestion: {
      element: element.data,
      pattern: pattern.data,
      width: width.data,
    },
    questions,
  };
}

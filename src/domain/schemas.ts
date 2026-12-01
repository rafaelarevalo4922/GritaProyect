import { z } from "zod";

/** Zod schemas for domain inputs. Domain may only import `zod`. */

export const levelSchema = z.enum(["green", "yellow", "red"]);

export const typologySchema = z.enum([
  "adobe",
  "unreinforced_masonry",
  "confined_masonry",
  "rc_frame_infill",
  "light_frame",
  "unknown",
]);

export const elementSchema = z.enum([
  "load_bearing_wall",
  "partition_wall",
  "column",
  "beam",
  "slab_ceiling",
  "foundation_base",
  "plaster_only",
  "unknown",
]);

export const patternSchema = z.enum([
  "diagonal",
  "x_shape",
  "horizontal",
  "vertical",
  "stair_step",
  "map_pattern",
  "unknown",
]);

export const widthBandSchema = z.enum([
  "hairline",
  "fine",
  "wide",
  "very_wide",
  "unknown",
]);

export const soilSchema = z.enum([
  "firm_flat",
  "slope",
  "fill",
  "riverbank",
  "unknown",
]);

export const modifierIdSchema = z.enum([
  "added_floors_no_engineer",
  "open_ground_floor",
  "thin_columns",
  "irregular_shape",
  "heavy_roof_or_tank",
  "adjacent_different_height",
  "deterioration",
  "previous_damage_unrepaired",
  "no_plans_or_permit",
  "hollow_poor_masonry",
  "overhanging_upper_floors",
  "short_columns",
]);

export const ageBandSchema = z.enum([
  "lt10",
  "10to25",
  "25to40",
  "gt40",
  "unknown",
]);

export const urgencySchema = z.enum(["now", "month", "plan"]);

export const yesNoUnknownSchema = z.enum(["yes", "no", "unknown"]);

export const hazardSourceSchema = z.enum([
  "grid",
  "city_table",
  "country_zone",
  "world_seismicity",
  "conservative_default",
]);

export const crackFindingSchema = z.object({
  id: z.string().min(1),
  element: elementSchema,
  pattern: patternSchema,
  width: widthBandSchema,
  growing: z.boolean(),
});

const modifierAnswerRecordSchema = z
  .record(modifierIdSchema, yesNoUnknownSchema)
  .superRefine((answers, ctx) => {
    for (const id of modifierIdSchema.options) {
      if (answers[id] === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Missing modifier answer: ${id}`,
          path: [id],
        });
      }
    }
  });

/** Max confirmed cracks per assessment (UX cap). */
export const MAX_CRACKS = 8;

export const assessmentInputSchema = z.object({
  hazardLevel: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
  ]),
  hazardSource: hazardSourceSchema,
  soil: soilSchema,
  typology: typologySchema,
  floors: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  answers: modifierAnswerRecordSchema,
  ageBand: ageBandSchema,
  cracks: z.array(crackFindingSchema).max(MAX_CRACKS),
});

export type AssessmentInputParsed = z.infer<typeof assessmentInputSchema>;

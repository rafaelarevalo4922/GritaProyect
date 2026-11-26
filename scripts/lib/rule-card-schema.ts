import { z } from "zod";

const levelSchema = z.enum(["green", "yellow", "red"]);
const elementSchema = z.enum([
  "load_bearing_wall",
  "partition_wall",
  "column",
  "beam",
  "slab_ceiling",
  "foundation_base",
  "plaster_only",
  "unknown",
]);
const patternSchema = z.enum([
  "diagonal",
  "x_shape",
  "horizontal",
  "vertical",
  "stair_step",
  "map_pattern",
  "unknown",
]);
const widthSchema = z.enum([
  "hairline",
  "fine",
  "wide",
  "very_wide",
  "unknown",
]);
const typologySchema = z.enum([
  "adobe",
  "unreinforced_masonry",
  "confined_masonry",
  "rc_frame_infill",
  "light_frame",
  "unknown",
]);
const urgencySchema = z.enum(["now", "month", "plan"]);

const textSchema = z.object({
  es: z.string().min(1),
  en: z.string().min(1),
});

const baseCard = z.object({
  id: z.string().min(1).regex(/^[a-z0-9_]+$/),
  rationale: z.string().min(1),
  source: z.string().min(1),
  reviewedBy: z.string().nullable(),
  text: textSchema,
});

export const crackCardSchema = baseCard.extend({
  kind: z.literal("crack"),
  when: z.object({
    elements: z.array(elementSchema).min(1),
    patterns: z.array(patternSchema).min(1),
    widths: z.array(widthSchema).min(1),
  }),
  damage: z.union([
    z.literal(0),
    z.literal(1),
    z.literal(2),
    z.literal(3),
  ]),
  minLevel: levelSchema.nullable(),
});

export const combinationCardSchema = baseCard.extend({
  kind: z.literal("combination"),
  /** Engine code when different from card id (avoids colliding with modifier ids). */
  code: z.string().min(1).optional(),
  when: z.object({
    typology: typologySchema.optional(),
    floorsMin: z.number().int().min(1).optional(),
    hazardMin: z.number().int().min(1).max(5).optional(),
    answersYes: z.array(z.string()).optional(),
    growingStructuralCrack: z.boolean().optional(),
    crackAny: z
      .object({
        patterns: z.array(patternSchema).min(1),
        widths: z.array(widthSchema).min(1),
      })
      .optional(),
  }),
  minLevel: levelSchema,
});

export const modifierCardSchema = baseCard.extend({
  kind: z.literal("modifier"),
  points: z.number(),
  unknownPoints: z.number(),
  appliesTo: z.array(typologySchema).nullable(),
});

export const recommendationCardSchema = baseCard.extend({
  kind: z.literal("recommendation"),
  urgency: urgencySchema,
  i18nKey: z.string().min(1),
  triggers: z.object({
    levels: z.array(levelSchema).min(1),
    reasonCodes: z.array(z.string()).optional(),
  }),
});

export const ruleCardSchema = z.discriminatedUnion("kind", [
  crackCardSchema,
  combinationCardSchema,
  modifierCardSchema,
  recommendationCardSchema,
]);

export type RuleCard = z.infer<typeof ruleCardSchema>;

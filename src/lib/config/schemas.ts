import { z } from "zod";

const metaSchema = z.object({
  version: z.string().min(1),
  verified: z.boolean(),
  reviewedBy: z.string().nullable(),
  sources: z.array(z.string()),
  note: z.string().min(1),
});

const levelSchema = z.enum(["green", "yellow", "red"]);
const typologySchema = z.enum([
  "adobe",
  "unreinforced_masonry",
  "confined_masonry",
  "rc_frame_infill",
  "light_frame",
  "unknown",
]);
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
const widthBandSchema = z.enum([
  "hairline",
  "fine",
  "wide",
  "very_wide",
  "unknown",
]);
const modifierIdSchema = z.enum([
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
const urgencySchema = z.enum(["now", "month", "plan"]);

const floorsPointsSchema = z.object({
  "1": z.number(),
  "2": z.number(),
  "3": z.number(),
  "4": z.number(),
  "5": z.number(),
});

const typologyBaseSchema = z.object({
  adobe: z.number(),
  unreinforced_masonry: z.number(),
  confined_masonry: z.number(),
  rc_frame_infill: z.number(),
  light_frame: z.number(),
  unknown: z.number(),
});

export const typologiesConfigSchema = metaSchema.extend({
  base: typologyBaseSchema,
  floorsPoints: z.object({
    default: floorsPointsSchema,
    adobe: floorsPointsSchema,
  }),
});

const modifierEntrySchema = z.object({
  points: z.number(),
  unknownPoints: z.number(),
  appliesTo: z.array(typologySchema).nullable(),
});

export const modifiersConfigSchema = metaSchema.extend({
  modifiers: z.object({
    added_floors_no_engineer: modifierEntrySchema,
    open_ground_floor: modifierEntrySchema,
    thin_columns: modifierEntrySchema,
    irregular_shape: modifierEntrySchema,
    heavy_roof_or_tank: modifierEntrySchema,
    adjacent_different_height: modifierEntrySchema,
    deterioration: modifierEntrySchema,
    previous_damage_unrepaired: modifierEntrySchema,
    no_plans_or_permit: modifierEntrySchema,
    hollow_poor_masonry: modifierEntrySchema,
    overhanging_upper_floors: modifierEntrySchema,
    short_columns: modifierEntrySchema,
  }),
  combinationRedFlags: z.array(
    z.object({
      code: z.string().min(1),
      minLevel: levelSchema,
      when: z.object({
        typology: typologySchema.optional(),
        floorsMin: z.number().optional(),
        hazardMin: z.number().optional(),
        answersYes: z.array(modifierIdSchema).optional(),
        growingStructuralCrack: z.boolean().optional(),
        crackAny: z
          .object({
            patterns: z.array(patternSchema).min(1),
            widths: z.array(widthBandSchema).min(1),
          })
          .optional(),
      }),
    }),
  ),
});

export const cracksConfigSchema = metaSchema.extend({
  unknownMapping: z.object({
    element: elementSchema,
    pattern: patternSchema,
    width: widthBandSchema,
  }),
  structuralElements: z.array(elementSchema).min(1),
  defaultRule: z.object({
    damageLevel: z.union([
      z.literal(0),
      z.literal(1),
      z.literal(2),
      z.literal(3),
    ]),
    minLevel: levelSchema.nullable(),
  }),
  rules: z.array(
    z.object({
      elements: z.array(elementSchema).min(1),
      patterns: z.array(patternSchema).min(1),
      widths: z.array(widthBandSchema).min(1),
      damageLevel: z.union([
        z.literal(0),
        z.literal(1),
        z.literal(2),
        z.literal(3),
      ]),
      minLevel: levelSchema.nullable(),
    }),
  ),
});

export const recommendationsConfigSchema = metaSchema.extend({
  actions: z.array(
    z.object({
      code: z.string().min(1),
      urgency: urgencySchema,
      i18nKey: z.string().min(1),
      triggers: z.object({
        levels: z.array(levelSchema).optional(),
        reasonCodes: z.array(z.string()).optional(),
      }),
    }),
  ),
});

export const thresholdsConfigSchema = metaSchema.extend({
  yellowAt: z.number(),
  redAt: z.number(),
  hazardFactor: z.object({
    "1": z.number(),
    "2": z.number(),
    "3": z.number(),
    "4": z.number(),
  }),
  soilFactor: z.object({
    firm_flat: z.number(),
    slope: z.number(),
    fill: z.number(),
    riverbank: z.number(),
    unknown: z.number(),
  }),
  damagePoints: z.object({
    "0": z.number(),
    "1": z.number(),
    "2": z.number(),
    "3": z.number(),
  }),
  extraPerSevere: z.number(),
  maxDamage: z.number(),
  vulnWeight: z.number(),
  agePoints: z.object({
    lt10: z.number(),
    "10to25": z.number(),
    "25to40": z.number(),
    gt40: z.number(),
    unknown: z.number(),
  }),
});

export const countryConfigSchema = metaSchema.extend({
  countryCode: z.string().length(2),
  name: z.string().min(1),
  civilDefenseUrl: z.string().url(),
  currency: z.string().min(1).optional(),
  localeDefault: z.string().min(2).optional(),
  /** Distance to coast (km) within which tsunami section may show. */
  coastalKm: z.number().positive().optional(),
  /** Official tsunami evacuation / preparedness information URL. */
  tsunamiInfoUrl: z.string().url().optional(),
  cities: z.record(
    z.string(),
    z.object({
      hazardLevel: z.union([
        z.literal(1),
        z.literal(2),
        z.literal(3),
        z.literal(4),
      ]),
      lat: z.number(),
      lng: z.number(),
    }),
  ),
});


export const ELEMENTS = elementSchema.options;
export const PATTERNS = patternSchema.options;
export const WIDTHS = widthBandSchema.options;

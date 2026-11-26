import { z } from "zod";

export const countryCardSchema = z.object({
  id: z.string().regex(/^[a-z]{2}$/),
  countryCode: z.string().length(2),
  name: z.string().min(1),
  civilDefenseUrl: z.string().url(),
  currency: z.string().min(1),
  localeDefault: z.string().min(2),
  reviewedBy: z.string().nullable(),
  source: z.string().min(1),
  cities: z
    .array(
      z.object({
        name: z.string().min(1),
        hazardLevel: z.union([
          z.literal(1),
          z.literal(2),
          z.literal(3),
          z.literal(4),
        ]),
        lat: z.number(),
        lng: z.number(),
      }),
    )
    .min(1),
});

export type CountryCard = z.infer<typeof countryCardSchema>;

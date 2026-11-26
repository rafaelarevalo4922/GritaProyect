import { createHash } from "crypto";
import { readFileSync } from "fs";
import path from "path";
import type { Element, Level, Pattern, WidthBand } from "@/domain/types";
import {
  ELEMENTS,
  PATTERNS,
  WIDTHS,
  countryConfigSchema,
  cracksConfigSchema,
  modifiersConfigSchema,
  recommendationsConfigSchema,
  thresholdsConfigSchema,
  typologiesConfigSchema,
} from "./schemas";
import type { z } from "zod";

export type CrackRule = {
  damageLevel: 0 | 1 | 2 | 3;
  minLevel: Level | null;
};

export type EngineConfig = {
  configVersion: string;
  typologies: z.infer<typeof typologiesConfigSchema>;
  modifiers: z.infer<typeof modifiersConfigSchema>;
  cracks: z.infer<typeof cracksConfigSchema>;
  recommendations: z.infer<typeof recommendationsConfigSchema>;
  thresholds: z.infer<typeof thresholdsConfigSchema>;
  countries: {
    pe: z.infer<typeof countryConfigSchema>;
    bo: z.infer<typeof countryConfigSchema>;
  };
  /** Total lookup: every element×pattern×width → rule. */
  crackTable: ReadonlyMap<string, CrackRule>;
  confidence: import("@/domain/scoring/config").ConfidenceConfig;
};

function configPath(...parts: string[]): string {
  return path.join(process.cwd(), "config", ...parts);
}

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, "utf8"));
}

export function crackKey(
  element: Element,
  pattern: Pattern,
  width: WidthBand,
): string {
  return `${element}|${pattern}|${width}`;
}

/**
 * Expand compact crack rules into a total table.
 * Later rules override earlier ones for the same key.
 */
export function buildCrackTable(
  cracks: z.infer<typeof cracksConfigSchema>,
): Map<string, CrackRule> {
  const table = new Map<string, CrackRule>();

  for (const element of ELEMENTS) {
    for (const pattern of PATTERNS) {
      for (const width of WIDTHS) {
        table.set(crackKey(element, pattern, width), {
          damageLevel: cracks.defaultRule.damageLevel,
          minLevel: cracks.defaultRule.minLevel,
        });
      }
    }
  }

  for (const rule of cracks.rules) {
    for (const element of rule.elements) {
      for (const pattern of rule.patterns) {
        for (const width of rule.widths) {
          table.set(crackKey(element, pattern, width), {
            damageLevel: rule.damageLevel,
            minLevel: rule.minLevel,
          });
        }
      }
    }
  }

  return table;
}

function formatZodError(error: z.ZodError, file: string): string {
  return error.issues
    .map((i) => `${file}: ${i.path.join(".") || "(root)"} — ${i.message}`)
    .join("\n");
}

/** Load, validate and freeze engine configuration. */
export function loadEngineConfig(): EngineConfig {
  const files = {
    typologies: configPath("typologies.json"),
    modifiers: configPath("modifiers.json"),
    cracks: configPath("cracks.json"),
    recommendations: configPath("recommendations.json"),
    thresholds: configPath("thresholds.json"),
    confidence: configPath("confidence.json"),
    pe: configPath("countries", "pe.json"),
    bo: configPath("countries", "bo.json"),
  };

  const raw = {
    typologies: readJson(files.typologies),
    modifiers: readJson(files.modifiers),
    cracks: readJson(files.cracks),
    recommendations: readJson(files.recommendations),
    thresholds: readJson(files.thresholds),
    confidence: readJson(files.confidence),
    pe: readJson(files.pe),
    bo: readJson(files.bo),
  };

  const typologies = typologiesConfigSchema.safeParse(raw.typologies);
  if (!typologies.success) {
    throw new Error(formatZodError(typologies.error, "typologies.json"));
  }
  const modifiers = modifiersConfigSchema.safeParse(raw.modifiers);
  if (!modifiers.success) {
    throw new Error(formatZodError(modifiers.error, "modifiers.json"));
  }
  const cracks = cracksConfigSchema.safeParse(raw.cracks);
  if (!cracks.success) {
    throw new Error(formatZodError(cracks.error, "cracks.json"));
  }
  const recommendations = recommendationsConfigSchema.safeParse(
    raw.recommendations,
  );
  if (!recommendations.success) {
    throw new Error(
      formatZodError(recommendations.error, "recommendations.json"),
    );
  }
  const thresholds = thresholdsConfigSchema.safeParse(raw.thresholds);
  if (!thresholds.success) {
    throw new Error(formatZodError(thresholds.error, "thresholds.json"));
  }
  const pe = countryConfigSchema.safeParse(raw.pe);
  if (!pe.success) {
    throw new Error(formatZodError(pe.error, "countries/pe.json"));
  }
  const bo = countryConfigSchema.safeParse(raw.bo);
  if (!bo.success) {
    throw new Error(formatZodError(bo.error, "countries/bo.json"));
  }

  const hash = createHash("sha256");
  for (const file of Object.values(files)) {
    hash.update(readFileSync(file));
    hash.update("\0");
  }
  const configVersion = hash.digest("hex").slice(0, 16);

  const crackTable = buildCrackTable(cracks.data);

  const confidence = raw.confidence as EngineConfig["confidence"];
  if (
    !confidence?.baseByHazardSource ||
    typeof confidence.maxScore !== "number"
  ) {
    throw new Error("confidence.json: missing baseByHazardSource or maxScore");
  }

  const config: EngineConfig = {
    configVersion,
    typologies: typologies.data,
    modifiers: modifiers.data,
    cracks: cracks.data,
    recommendations: recommendations.data,
    thresholds: thresholds.data,
    countries: { pe: pe.data, bo: bo.data },
    crackTable,
    confidence,
  };

  return Object.freeze(config);
}

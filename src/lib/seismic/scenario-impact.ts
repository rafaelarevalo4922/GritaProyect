import { readFileSync } from "fs";
import path from "path";
import {
  composeScenarioImpact,
  type MmiRoman,
  type ScenarioImpact,
} from "@/domain/seismic/scenario-impact";
import type { Level } from "@/domain/types";
import { historicalShakingAt } from "@/lib/seismic/historical-shaking";

const ROMANS: MmiRoman[] = ["IV", "V", "VI", "VII", "VIII", "IX", "X"];

type MmiFile = {
  sources: string[];
  levels: Record<
    MmiRoman,
    { roman: MmiRoman; es: string; en: string }
  >;
};

let cached: MmiFile | null = null;

export function loadMmiDescriptions(): MmiFile {
  if (cached) return cached;
  cached = JSON.parse(
    readFileSync(
      path.join(process.cwd(), "config", "mmi-descriptions.json"),
      "utf8",
    ),
  ) as MmiFile;
  return cached;
}

export function resetMmiCache(): void {
  cached = null;
}

function asRoman(label: string): MmiRoman | null {
  const u = label.toUpperCase() as MmiRoman;
  return ROMANS.includes(u) ? u : null;
}

/** Build a ±0 band around the estimated MMI for scenario display. */
function rangeAround(mid: MmiRoman): { low: MmiRoman; high: MmiRoman } {
  const i = ROMANS.indexOf(mid);
  const low = ROMANS[Math.max(0, i - 1)];
  const high = ROMANS[Math.min(ROMANS.length - 1, i + 1)];
  return { low, high };
}

export function scenarioImpactAt(opts: {
  lat: number;
  lng: number;
  homeLevel: Level;
  reasonCodes: string[];
  city?: string;
  countryCode?: string;
  locale?: "es" | "en";
}): (ScenarioImpact & {
  description: string;
  homeLinkSentenceKey: "green" | "yellow" | "red";
}) | null {
  const hit = historicalShakingAt(opts.lat, opts.lng, {
    city: opts.city,
    countryCode: opts.countryCode,
  });
  if (!hit) return null;

  const mid = asRoman(hit.maxMmiLabel);
  if (!mid) return null;

  const { low, high } = rangeAround(mid);
  const file = loadMmiDescriptions();
  const sourceUrl =
    file.sources.find((s) => s.startsWith("http")) ??
    "https://www.usgs.gov/programs/earthquake-hazards/modified-mercalli-intensity-scale";

  const impact = composeScenarioImpact(
    {
      mmiLow: low,
      mmiHigh: high,
      homeLevel: opts.homeLevel,
      vulnerabilityReasonCodes: opts.reasonCodes,
    },
    { sourceUrl, levels: file.levels },
  );
  if (!impact) return null;

  const desc = file.levels[impact.mmiMid];
  const locale = opts.locale === "en" ? "en" : "es";
  return {
    ...impact,
    description: desc[locale],
    homeLinkSentenceKey: opts.homeLevel,
  };
}

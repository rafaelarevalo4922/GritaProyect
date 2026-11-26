import { readFileSync } from "fs";
import path from "path";
import {
  computeZoneRecurrence,
  type RecurrenceConfig,
  type ZoneRecurrence,
} from "@/domain/seismic/recurrence";
import { haversineKm } from "@/domain/seismic/geo";
import type { HazardSource } from "@/domain/types";
import { loadQuakeHistoryCatalog } from "@/lib/seismic/quake-history";
import { parseCivilDate } from "@/domain/seismic/history-stats";

let cachedConfig: RecurrenceConfig | null | undefined;

export function loadRecurrenceConfig(): RecurrenceConfig {
  if (cachedConfig) return cachedConfig;
  const raw = JSON.parse(
    readFileSync(path.join(process.cwd(), "config", "seismic.json"), "utf8"),
  ) as {
    completenessStartYear: { "6.0": number; "7.0": number };
    recurrence: {
      horizonsYears: number[];
      minQualifyingEvents: number;
      frequentMeanRecurrenceYears: number;
      crossCheckHazardSources: HazardSource[];
      radiusKm?: number;
    };
  };
  cachedConfig = {
    completenessStartYear: raw.completenessStartYear,
    horizonsYears: raw.recurrence.horizonsYears,
    minQualifyingEvents: raw.recurrence.minQualifyingEvents,
    frequentMeanRecurrenceYears: raw.recurrence.frequentMeanRecurrenceYears,
    crossCheckHazardSources: raw.recurrence.crossCheckHazardSources,
  };
  return cachedConfig;
}

/** Reset cache (tests). */
export function resetRecurrenceConfigCache(): void {
  cachedConfig = undefined;
}

export function zoneRecurrenceAt(
  lat: number,
  lng: number,
  hazardSource: HazardSource,
  opts?: { asOfYear?: number; radiusKm?: number },
): ZoneRecurrence | null {
  const catalog = loadQuakeHistoryCatalog();
  if (!catalog) return null;

  const config = loadRecurrenceConfig();
  const radiusKm = opts?.radiusKm ?? 300;
  const asOfYear =
    opts?.asOfYear ??
    parseCivilDate(catalog.provenance.endtime)?.year ??
    2020;

  const events = catalog.events
    .filter((e) => {
      const d = haversineKm({ lat, lng }, { lat: e.lat, lng: e.lng });
      return d <= radiusKm;
    })
    .map((e) => ({
      mag: e.mag,
      year: Number(e.time.slice(0, 4)),
    }));

  return computeZoneRecurrence(events, {
    asOfYear,
    hazardSource,
    config,
    radiusKm,
  });
}

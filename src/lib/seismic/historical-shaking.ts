import { readFileSync, existsSync } from "fs";
import path from "path";
import { approxDistanceMeters } from "@/lib/geo/grid";

export type HistoricalShakingHit = {
  cityName: string;
  maxMmi: number;
  maxMmiLabel: string;
  eventName: string;
  year: number;
  mag: number;
  url: string;
  estimate: true;
  sourceNote: string;
};

type CityRow = {
  id: string;
  name: string;
  countryCode: string;
  lat: number;
  lng: number;
  radiusKm: number;
  maxMmi: number;
  maxMmiLabel: string;
  event: {
    id: string;
    name: string;
    year: number;
    mag: number;
    url: string;
  };
};

type FileShape = {
  provenance: { source: string; note: string };
  cities: CityRow[];
};

let cached: FileShape | null | undefined;

function loadFile(): FileShape | null {
  if (cached !== undefined) return cached;
  const file = path.join(
    process.cwd(),
    "data",
    "historical-shaking",
    "demo-cities.json",
  );
  if (!existsSync(file)) {
    cached = null;
    return null;
  }
  cached = JSON.parse(readFileSync(file, "utf8")) as FileShape;
  return cached;
}

export function resetHistoricalShakingCache(): void {
  cached = undefined;
}

/**
 * Strongest estimated historical shaking near a pin (Epic 20.2 seed).
 * Does not change risk index — display / credibility only.
 */
export function historicalShakingAt(
  lat: number,
  lng: number,
  opts?: { city?: string; countryCode?: string },
): HistoricalShakingHit | null {
  const file = loadFile();
  if (!file) return null;

  let best: { row: CityRow; dist: number } | null = null;
  for (const row of file.cities) {
    if (
      opts?.countryCode &&
      row.countryCode.toUpperCase() !== opts.countryCode.toUpperCase()
    ) {
      continue;
    }
    if (
      opts?.city &&
      row.name.toLowerCase() === opts.city.toLowerCase()
    ) {
      best = { row, dist: 0 };
      break;
    }
    const dist =
      approxDistanceMeters({ lat, lng }, { lat: row.lat, lng: row.lng }) /
      1000;
    if (dist > row.radiusKm) continue;
    if (!best || dist < best.dist) best = { row, dist };
  }
  if (!best) return null;
  const { row } = best;
  return {
    cityName: row.name,
    maxMmi: row.maxMmi,
    maxMmiLabel: row.maxMmiLabel,
    eventName: row.event.name,
    year: row.event.year,
    mag: row.event.mag,
    url: row.event.url,
    estimate: true,
    sourceNote: file.provenance.note,
  };
}

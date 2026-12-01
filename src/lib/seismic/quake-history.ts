import { readFileSync, existsSync } from "fs";
import path from "path";
import { approxDistanceMeters } from "@/lib/geo/grid";
import type { QuakeEvent } from "@/lib/seismic/usgs";

export type HistoryCatalogEvent = {
  id: string;
  mag: number;
  place: string;
  time: string;
  lat: number;
  lng: number;
  depthKm: number | null;
  url: string;
};

export type HistoryCatalog = {
  provenance: {
    source: string;
    endtime: string;
    builtAt: string;
    contentHash: string;
    minmagnitude?: number;
    query?: string;
    starttime?: string;
  };
  events: HistoryCatalogEvent[];
};

let cached: HistoryCatalog | null | undefined;

const CATALOG_CANDIDATES = ["usgs-m5-latam.json", "usgs-m5-pe-bo.json"] as const;

export function loadQuakeHistoryCatalog(): HistoryCatalog | null {
  if (cached !== undefined) return cached;
  for (const name of CATALOG_CANDIDATES) {
    const file = path.join(process.cwd(), "data", "quake-history", name);
    if (!existsSync(file)) continue;
    try {
      cached = JSON.parse(readFileSync(file, "utf8")) as HistoryCatalog;
      return cached;
    } catch {
      continue;
    }
  }
  cached = null;
  return null;
}

/** Reset module cache (tests). */
export function resetQuakeHistoryCache(): void {
  cached = undefined;
}

/**
 * Nearby strong events from the local catalog (preferred over live USGS).
 * Distance includes a simple depth contribution: √(horiz² + depth²).
 */
export function nearbyFromHistory(
  lat: number,
  lng: number,
  opts?: { minMag?: number; maxRadiusKm?: number; limit?: number },
): QuakeEvent[] {
  const catalog = loadQuakeHistoryCatalog();
  if (!catalog) return [];
  const minMag = opts?.minMag ?? 5.5;
  const maxRadiusKm = opts?.maxRadiusKm ?? 300;
  const limit = opts?.limit ?? 5;

  const scored = catalog.events
    .filter((e) => e.mag >= minMag)
    .map((e) => {
      const horizKm =
        approxDistanceMeters({ lat, lng }, { lat: e.lat, lng: e.lng }) / 1000;
      const depth = e.depthKm ?? 0;
      const distanceKm =
        Math.round(Math.sqrt(horizKm * horizKm + depth * depth) * 10) / 10;
      return {
        mag: e.mag,
        place: e.place,
        date: e.time.slice(0, 10),
        distanceKm,
        url: e.url,
      };
    })
    .filter((e) => e.distanceKm <= maxRadiusKm)
    .sort((a, b) => b.mag - a.mag || a.distanceKm - b.distanceKm)
    .slice(0, limit);

  return scored.map(({ mag, place, date, distanceKm }) => ({
    mag,
    place,
    date,
    distanceKm,
  }));
}

export function quakeHistoryBuiltAt(): string | null {
  return loadQuakeHistoryCatalog()?.provenance.builtAt ?? null;
}

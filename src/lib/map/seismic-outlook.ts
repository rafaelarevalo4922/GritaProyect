/**
 * Statistical seismic hotspots for the map "outlook" layer.
 * Derived from USGS M≥6 country history — relative recurrence, not a timed forecast.
 */
import lookup from "../../../config/seismicity-countries.json";

export type SeismicHotspot = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  eventCount: number;
  hazardLevel: 1 | 2 | 3 | 4;
  /** 0–1 visual intensity for pulse size / speed */
  intensity: number;
};

type CountryRow = {
  iso: string;
  name: string;
  eventCount: number;
  hazardLevel: 1 | 2 | 3 | 4;
  lat?: number;
  lng?: number;
};

const countries = (lookup as { countries: CountryRow[] }).countries;

/** Top worldwide hubs by significant-quake history (USGS M≥6). */
export function listSeismicHotspots(limit = 24): SeismicHotspot[] {
  const eligible = countries.filter(
    (c) =>
      c.eventCount >= 15 &&
      typeof c.lat === "number" &&
      typeof c.lng === "number" &&
      Number.isFinite(c.lat) &&
      Number.isFinite(c.lng),
  );
  const maxCount = Math.max(1, ...eligible.map((c) => c.eventCount));
  return [...eligible]
    .sort((a, b) => b.eventCount - a.eventCount)
    .slice(0, limit)
    .map((c) => ({
      id: c.iso || c.name,
      name: c.name,
      lat: c.lat as number,
      lng: c.lng as number,
      eventCount: c.eventCount,
      hazardLevel: c.hazardLevel,
      intensity: Math.min(1, 0.35 + (c.eventCount / maxCount) * 0.65),
    }));
}

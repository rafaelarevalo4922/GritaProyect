/**
 * Tsunami information from NOAA NCEI only (Epic 22.3 / R49).
 * Never treats the USGS ComCat `tsunami` flag as occurrence proof.
 */
import { readFileSync, existsSync } from "fs";
import path from "path";
import { haversineKm, type LatLng } from "@/domain/seismic/geo";

export type TsunamiEvent = {
  id: string;
  date: string;
  year: number;
  sourceEarthquake: string;
  countryCodes: string[];
  effectsReported: string;
  runupLocations: { name: string; lat: number; lng: number }[];
  sourceUrl: string;
};

export type TsunamiCatalog = {
  provenance: {
    source: string;
    doi: string;
    url: string;
    note: string;
    builtAt: string;
  };
  events: TsunamiEvent[];
};

export type TsunamiSection = {
  coastal: true;
  distanceToCoastKm: number;
  coastalKm: number;
  events: TsunamiEvent[];
  preparednessUrl: string;
  source: {
    name: string;
    doi: string;
    builtAt: string;
  };
};

let catalogCache: TsunamiCatalog | null | undefined;
let coastCache: LatLng[] | null | undefined;

function loadCatalog(): TsunamiCatalog | null {
  if (catalogCache !== undefined) return catalogCache;
  const file = path.join(process.cwd(), "data", "tsunami", "ncei-pe-bo.json");
  if (!existsSync(file)) {
    catalogCache = null;
    return null;
  }
  catalogCache = JSON.parse(readFileSync(file, "utf8")) as TsunamiCatalog;
  return catalogCache;
}

/** Sample points along the simplified PE coastline polyline. */
function loadCoastPoints(): LatLng[] {
  if (coastCache) return coastCache;
  const file = path.join(
    process.cwd(),
    "public",
    "geo",
    "coastline-pe-demo.geojson",
  );
  if (!existsSync(file)) {
    coastCache = [];
    return coastCache;
  }
  const geo = JSON.parse(readFileSync(file, "utf8")) as {
    features: {
      geometry: { type: string; coordinates: number[][] };
    }[];
  };
  const pts: LatLng[] = [];
  for (const f of geo.features) {
    if (f.geometry.type !== "LineString") continue;
    for (const [lng, lat] of f.geometry.coordinates) {
      pts.push({ lat, lng });
    }
  }
  coastCache = pts;
  return pts;
}

export function resetTsunamiCaches(): void {
  catalogCache = undefined;
  coastCache = undefined;
}

export function distanceToCoastKm(home: LatLng): number | null {
  const coast = loadCoastPoints();
  if (coast.length === 0) return null;
  let min = Infinity;
  for (const p of coast) {
    const d = haversineKm(home, p);
    if (d < min) min = d;
  }
  return Number.isFinite(min) ? min : null;
}

export function isCoastal(
  home: LatLng,
  coastalKm: number,
): { coastal: boolean; distanceKm: number | null } {
  const distanceKm = distanceToCoastKm(home);
  if (distanceKm == null) return { coastal: false, distanceKm: null };
  return { coastal: distanceKm <= coastalKm, distanceKm };
}

/**
 * Tsunami section only for coastal homes. Inland → null.
 * Events cite NOAA NCEI; USGS tsunami flags are unused here.
 */
export function tsunamiSectionAt(
  lat: number,
  lng: number,
  opts: {
    countryCode: string;
    coastalKm: number;
    tsunamiInfoUrl: string;
  },
): TsunamiSection | null {
  const { coastal, distanceKm } = isCoastal(
    { lat, lng },
    opts.coastalKm,
  );
  if (!coastal || distanceKm == null) return null;

  const catalog = loadCatalog();
  if (!catalog) return null;

  const cc = opts.countryCode.toUpperCase();
  const events = catalog.events.filter((e) =>
    e.countryCodes.map((c) => c.toUpperCase()).includes(cc),
  );

  return {
    coastal: true,
    distanceToCoastKm: Math.round(distanceKm * 10) / 10,
    coastalKm: opts.coastalKm,
    events,
    preparednessUrl: opts.tsunamiInfoUrl,
    source: {
      name: catalog.provenance.source,
      doi: catalog.provenance.doi,
      builtAt: catalog.provenance.builtAt,
    },
  };
}

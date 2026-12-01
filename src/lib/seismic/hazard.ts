import { readFileSync, existsSync, readdirSync } from "fs";
import path from "path";
import { z } from "zod";
import { approxDistanceMeters } from "@/lib/geo/grid";
import { countryConfigSchema } from "@/lib/config/schemas";
import { getFeatures } from "@/lib/features";

export type HazardLevel = 1 | 2 | 3 | 4;
export type HazardSource =
  | "grid"
  | "city_table"
  | "country_zone"
  | "world_seismicity"
  | "conservative_default";

export type HazardResult = {
  level: HazardLevel;
  source: HazardSource;
  attribution: string;
  city?: string;
  countryCode?: string;
  licenseNote?: string;
};

export interface HazardProvider {
  resolve(lat: number, lng: number): HazardResult | null;
}

const hazardGridSchema = z.object({
  version: z.string(),
  source: z.string(),
  license: z.string(),
  attribution: z.string(),
  cellSizeDeg: z.number(),
  cells: z.array(
    z.object({
      lat: z.number(),
      lng: z.number(),
      level: z.union([
        z.literal(1),
        z.literal(2),
        z.literal(3),
        z.literal(4),
      ]),
    }),
  ),
});

type HazardGrid = z.infer<typeof hazardGridSchema>;
type CountryConfig = z.infer<typeof countryConfigSchema>;

/** Prefer city match within this radius; then country bands. */
const CITY_MATCH_RADIUS_M = 80_000;

type CountryBBox = {
  countryCode: string;
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
};

const COUNTRY_BBOXES: CountryBBox[] = [
  {
    countryCode: "PE",
    minLat: -18.4,
    maxLat: 0.1,
    minLng: -81.4,
    maxLng: -68.6,
  },
  {
    countryCode: "BO",
    minLat: -22.9,
    maxLat: -9.6,
    minLng: -69.7,
    maxLng: -57.4,
  },
  {
    countryCode: "EC",
    minLat: -5.1,
    maxLat: 1.5,
    minLng: -81.1,
    maxLng: -75.1,
  },
  {
    countryCode: "CL",
    minLat: -56.0,
    maxLat: -17.5,
    minLng: -76.0,
    maxLng: -66.0,
  },
  {
    countryCode: "CO",
    minLat: -4.3,
    maxLat: 12.5,
    minLng: -79.1,
    maxLng: -66.8,
  },
  {
    countryCode: "MX",
    minLat: 14.5,
    maxLat: 32.7,
    minLng: -118.5,
    maxLng: -86.5,
  },
];

function loadOptionalGrid(country: string): HazardGrid | null {
  const file = path.join(
    process.cwd(),
    "config",
    "hazard-grid",
    `${country}.json`,
  );
  if (!existsSync(file)) return null;
  const parsed = hazardGridSchema.safeParse(
    JSON.parse(readFileSync(file, "utf8")),
  );
  return parsed.success ? parsed.data : null;
}

function loadCountryFile(cc: string): CountryConfig {
  const file = path.join(process.cwd(), "config", "countries", `${cc}.json`);
  return countryConfigSchema.parse(JSON.parse(readFileSync(file, "utf8")));
}

/** Active country codes based on feature flags + shipped country cards. */
export function activeCountryCodes(): string[] {
  const codes = ["pe", "bo", "cl", "co", "mx"];
  if (getFeatures().countryEC) codes.push("ec");
  return codes;
}

export function loadActiveCountries(): CountryConfig[] {
  return activeCountryCodes()
    .filter((cc) =>
      existsSync(path.join(process.cwd(), "config", "countries", `${cc}.json`)),
    )
    .map(loadCountryFile);
}

function countryContaining(lat: number, lng: number): string | null {
  for (const b of COUNTRY_BBOXES) {
    if (
      lat >= b.minLat &&
      lat <= b.maxLat &&
      lng >= b.minLng &&
      lng <= b.maxLng
    ) {
      return b.countryCode;
    }
  }
  return null;
}

/**
 * Coarse national bands when outside city radius but still in PE/BO/EC.
 * PE bands approximate E.030 coastal → Andean → eastern gradient (not a site study).
 * BO: higher west (altiplano/valles), lower east (llanos).
 */
export function countryZoneLevel(
  countryCode: string,
  lat: number,
  lng: number,
): { level: HazardLevel; attribution: string } | null {
  void lat;
  if (countryCode === "PE") {
    // West / coast → Zona 4; central Andes → 3; east → 2
    const level: HazardLevel = lng <= -77 ? 4 : lng <= -72 ? 3 : 2;
    return {
      level,
      attribution:
        "E.030-2018 (aproximación por franja longitudinal — no es un estudio de sitio)",
    };
  }
  if (countryCode === "BO") {
    const level: HazardLevel = lng <= -65.5 ? 3 : 2;
    return {
      level,
      attribution:
        "Zonificación sísmica Bolivia (aproximación regional — pendiente revisión)",
    };
  }
  if (countryCode === "EC") {
    const level: HazardLevel = lng <= -78.5 ? 4 : 3;
    return {
      level,
      attribution:
        "Zonificación sísmica Ecuador (aproximación regional — pendiente revisión)",
    };
  }
  if (countryCode === "CL") {
    // Coast / west often higher; inland valleys slightly lower (placeholder).
    const level: HazardLevel = lng <= -71.2 ? 4 : 3;
    return {
      level,
      attribution:
        "Zonificación sísmica Chile (aproximación regional — pendiente revisión)",
    };
  }
  if (countryCode === "CO") {
    const level: HazardLevel = lng <= -74.5 ? 3 : 2;
    return {
      level,
      attribution:
        "Zonificación sísmica Colombia (aproximación regional — pendiente revisión)",
    };
  }
  if (countryCode === "MX") {
    // Pacific / south-central typically higher than northeast (placeholder).
    const level: HazardLevel = lat <= 21 ? 3 : 2;
    return {
      level,
      attribution:
        "Zonificación sísmica México (aproximación regional — pendiente revisión)",
    };
  }
  return null;
}

/** Nearest-cell lookup on a 0.1° pre-sampled hazard grid. */
export class GridHazardProvider implements HazardProvider {
  constructor(private readonly grids: Record<string, HazardGrid | null>) {}

  resolve(lat: number, lng: number): HazardResult | null {
    for (const grid of Object.values(this.grids)) {
      if (!grid || grid.cells.length === 0) continue;
      let best: { level: HazardLevel; dist: number } | null = null;
      for (const cell of grid.cells) {
        const dist = approxDistanceMeters(
          { lat, lng },
          { lat: cell.lat, lng: cell.lng },
        );
        if (dist > 12_000) continue;
        if (!best || dist < best.dist) {
          best = { level: cell.level, dist };
        }
      }
      if (best) {
        return {
          level: best.level,
          source: "grid",
          attribution: grid.attribution,
          licenseNote: grid.license,
        };
      }
    }
    return null;
  }
}

/** Match against city tables in config/countries/*.json. */
export class CityTableHazardProvider implements HazardProvider {
  constructor(private readonly countries: CountryConfig[]) {}

  resolve(lat: number, lng: number): HazardResult | null {
    let best: {
      level: HazardLevel;
      city: string;
      countryCode: string;
      dist: number;
      sourceNote: string;
    } | null = null;

    for (const country of this.countries) {
      for (const [city, info] of Object.entries(country.cities)) {
        const dist = approxDistanceMeters(
          { lat, lng },
          { lat: info.lat, lng: info.lng },
        );
        if (dist > CITY_MATCH_RADIUS_M) continue;
        if (!best || dist < best.dist) {
          best = {
            level: info.hazardLevel,
            city,
            countryCode: country.countryCode,
            dist,
            sourceNote: country.sources[0] ?? country.name,
          };
        }
      }
    }

    if (!best) return null;
    const matched = this.countries.find(
      (c) => c.countryCode === best!.countryCode,
    );
    return {
      level: best.level,
      source: "city_table",
      attribution: best.sourceNote,
      city: best.city,
      countryCode: best.countryCode,
      licenseNote: matched?.verified
        ? (matched.sources[0] ?? best.sourceNote)
        : "Tablas de zonificación nacional (revisión pendiente)",
    };
  }
}

/**
 * Fallback when inside a mapped country but far from a listed city.
 * Avoids showing "outside coverage → 4" for every rural pin in-country.
 */
export class CountryZoneHazardProvider implements HazardProvider {
  resolve(lat: number, lng: number): HazardResult | null {
    const cc = countryContaining(lat, lng);
    if (!cc) return null;
    const zone = countryZoneLevel(cc, lat, lng);
    if (!zone) return null;
    return {
      level: zone.level,
      source: "country_zone",
      attribution: zone.attribution,
      countryCode: cc,
      licenseNote: zone.attribution,
    };
  }
}

type WorldCountryRow = {
  iso: string;
  name: string;
  eventCount: number;
  hazardLevel: 1 | 2 | 3 | 4;
  lat?: number;
  lng?: number;
};

function loadWorldCountrySeismicity(): WorldCountryRow[] {
  const file = path.join(process.cwd(), "config", "seismicity-countries.json");
  if (!existsSync(file)) return [];
  try {
    const raw = JSON.parse(readFileSync(file, "utf8")) as {
      countries?: WorldCountryRow[];
    };
    return raw.countries ?? [];
  } catch {
    return [];
  }
}

/**
 * Worldwide relative risk from USGS M≥6 country history (1990–2025).
 * Matches the nearest country centroid within ~1200 km.
 */
export class WorldCountrySeismicityProvider implements HazardProvider {
  constructor(private readonly rows: WorldCountryRow[]) {}

  resolve(lat: number, lng: number): HazardResult | null {
    if (this.rows.length === 0) return null;
    let best: { row: WorldCountryRow; dist: number } | null = null;
    for (const row of this.rows) {
      if (row.lat == null || row.lng == null) continue;
      const dist = approxDistanceMeters(
        { lat, lng },
        { lat: row.lat, lng: row.lng },
      );
      if (!best || dist < best.dist) best = { row, dist };
    }
    if (!best || best.dist > 1_200_000) return null;
    return {
      level: best.row.hazardLevel,
      source: "world_seismicity",
      attribution: `USGS ComCat M≥6 history — ${best.row.name} (${best.row.eventCount} eventos 1990–2025)`,
      countryCode: best.row.iso,
      licenseNote: "USGS public domain; relative country history, not PGA zoning",
    };
  }
}

/** Last resort outside mapped LatAm countries. */
export class ConservativeDefaultHazardProvider implements HazardProvider {
  resolve(lat: number, lng: number): HazardResult {
    void lat;
    void lng;
    return {
      level: 4,
      source: "conservative_default",
      attribution:
        "Fuera de la cobertura mapeada — usamos el ajuste más cauteloso",
      licenseNote: "Sin raster comercial en este fallback",
    };
  }
}

/** Chain: Grid → CityTable → CountryZone → WorldSeismicity → ConservativeDefault. */
export class ChainedHazardProvider implements HazardProvider {
  constructor(private readonly providers: HazardProvider[]) {}

  resolve(lat: number, lng: number): HazardResult {
    for (const provider of this.providers) {
      const hit = provider.resolve(lat, lng);
      if (hit) return hit;
    }
    return new ConservativeDefaultHazardProvider().resolve(lat, lng);
  }
}

let cached: ChainedHazardProvider | null = null;

export function getHazardProvider(): ChainedHazardProvider {
  if (cached) return cached;
  const countries = loadActiveCountries();
  const grids: Record<string, HazardGrid | null> = {};
  for (const cc of activeCountryCodes()) {
    grids[cc] = loadOptionalGrid(cc);
  }
  const gridDir = path.join(process.cwd(), "config", "hazard-grid");
  if (existsSync(gridDir)) {
    for (const name of readdirSync(gridDir)) {
      if (!name.endsWith(".json")) continue;
      const id = name.replace(/\.json$/, "");
      if (!(id in grids)) grids[id] = loadOptionalGrid(id);
    }
  }
  cached = new ChainedHazardProvider([
    new GridHazardProvider(grids),
    new CityTableHazardProvider(countries),
    new CountryZoneHazardProvider(),
    new WorldCountrySeismicityProvider(loadWorldCountrySeismicity()),
    new ConservativeDefaultHazardProvider(),
  ]);
  return cached;
}

/** Test helper. */
export function resetHazardProviderForTests(): void {
  cached = null;
}

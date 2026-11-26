import type { Level, Typology } from "@/domain/types";
import { cellCenter, gridCellId } from "@/lib/geo/grid";
import type { MapCell, MapCity } from "./types";

/**
 * Synthetic vulnerability cells for PE / BO demo cities (Epic 22 / R52).
 * Every cell has ≥ 5 homes so k-anonymity holds without a live DB.
 * Ecuador cities are listed only when the caller opts in (FEATURE_COUNTRY_EC).
 */

export const MAP_CITIES: MapCity[] = [
  {
    id: "lima",
    name: "Lima",
    countryCode: "PE",
    center: { lat: -12.05, lng: -77.04 },
    zoom: 12,
  },
  {
    id: "arequipa",
    name: "Arequipa",
    countryCode: "PE",
    center: { lat: -16.41, lng: -71.54 },
    zoom: 12,
  },
  {
    id: "cochabamba",
    name: "Cochabamba",
    countryCode: "BO",
    center: { lat: -17.39, lng: -66.16 },
    zoom: 12,
  },
  {
    id: "la_paz",
    name: "La Paz",
    countryCode: "BO",
    center: { lat: -16.5, lng: -68.15 },
    zoom: 12,
  },
  {
    id: "santa_cruz",
    name: "Santa Cruz",
    countryCode: "BO",
    center: { lat: -17.78, lng: -63.18 },
    zoom: 12,
  },
];

export const EC_MAP_CITIES: MapCity[] = [
  {
    id: "quito",
    name: "Quito",
    countryCode: "EC",
    center: { lat: -0.18, lng: -78.47 },
    zoom: 12,
  },
  {
    id: "guayaquil",
    name: "Guayaquil",
    countryCode: "EC",
    center: { lat: -2.17, lng: -79.92 },
    zoom: 12,
  },
];

/** Regional view: all PE+BO demo cells at once. */
export const ALL_CITIES_META: MapCity = {
  id: "all",
  name: "LatAm (PE + BO)",
  countryCode: "LATAM",
  center: { lat: -15.0, lng: -70.0 },
  zoom: 5,
};

type SeedCell = {
  lat: number;
  lng: number;
  green: number;
  yellow: number;
  red: number;
  typologies: { typology: Typology; count: number }[];
};

function seedCluster(
  baseLat: number,
  baseLng: number,
  profiles: Array<[number, number, number]>,
): SeedCell[] {
  const offsets: Array<[number, number]> = [
    [0, 0],
    [0.01, 0.012],
    [-0.012, 0.008],
    [0.008, -0.014],
    [-0.008, -0.01],
    [0.015, -0.005],
    [-0.015, 0.015],
    [0.005, 0.02],
  ];
  const typoSets: SeedCell["typologies"][] = [
    [
      { typology: "unreinforced_masonry", count: 4 },
      { typology: "confined_masonry", count: 2 },
    ],
    [
      { typology: "confined_masonry", count: 3 },
      { typology: "rc_frame_infill", count: 2 },
    ],
    [
      { typology: "adobe", count: 3 },
      { typology: "unreinforced_masonry", count: 3 },
    ],
    [
      { typology: "rc_frame_infill", count: 4 },
      { typology: "confined_masonry", count: 2 },
    ],
    [
      { typology: "light_frame", count: 2 },
      { typology: "unreinforced_masonry", count: 4 },
    ],
    [
      { typology: "confined_masonry", count: 4 },
      { typology: "adobe", count: 2 },
    ],
    [
      { typology: "adobe", count: 4 },
      { typology: "unknown", count: 2 },
    ],
    [
      { typology: "rc_frame_infill", count: 5 },
      { typology: "confined_masonry", count: 1 },
    ],
  ];
  return profiles.map(([green, yellow, red], i) => {
    const [dLat, dLng] = offsets[i % offsets.length];
    return {
      lat: baseLat + dLat,
      lng: baseLng + dLng,
      green,
      yellow,
      red,
      typologies: typoSets[i % typoSets.length],
    };
  });
}

const LIMA_SEEDS: SeedCell[] = [
  ...seedCluster(-12.05, -77.04, [
    [2, 3, 2],
    [4, 1, 0],
    [1, 2, 4],
    [3, 2, 1],
    [0, 3, 3],
    [5, 1, 0],
    [2, 4, 1],
    [1, 1, 5],
  ]),
  // Extra Lima cells farther out so the metro has clear green→red variety
  {
    lat: -12.02,
    lng: -77.0,
    green: 6,
    yellow: 0,
    red: 0,
    typologies: [
      { typology: "rc_frame_infill", count: 5 },
      { typology: "confined_masonry", count: 1 },
    ],
  },
  {
    lat: -12.08,
    lng: -77.06,
    green: 2,
    yellow: 2,
    red: 2,
    typologies: [
      { typology: "confined_masonry", count: 3 },
      { typology: "unreinforced_masonry", count: 2 },
      { typology: "unknown", count: 1 },
    ],
  },
];

const AREQUIPA_SEEDS = seedCluster(-16.409, -71.537, [
  [3, 2, 1],
  [1, 3, 2],
  [4, 1, 1],
  [2, 2, 3],
  [0, 4, 2],
  [5, 1, 0],
]);

const COCHABAMBA_SEEDS = seedCluster(-17.39, -66.16, [
  [3, 3, 0],
  [1, 2, 3],
  [4, 2, 0],
  [2, 1, 2],
  [0, 4, 2],
  [5, 1, 0],
  [2, 3, 1],
  [1, 2, 4],
]);

const LA_PAZ_SEEDS = seedCluster(-16.5, -68.15, [
  [2, 3, 1],
  [4, 1, 1],
  [1, 2, 3],
  [3, 2, 2],
  [0, 3, 3],
  [5, 0, 1],
]);

const SANTA_CRUZ_SEEDS = seedCluster(-17.783, -63.182, [
  [4, 2, 0],
  [3, 2, 1],
  [5, 1, 0],
  [2, 3, 1],
  [1, 2, 2],
  [3, 1, 2],
]);

const QUITO_SEEDS = seedCluster(-0.18, -78.467, [
  [2, 2, 2],
  [1, 3, 2],
  [4, 1, 1],
  [0, 3, 3],
  [3, 2, 1],
  [5, 1, 0],
]);

const GUAYAQUIL_SEEDS = seedCluster(-2.17, -79.922, [
  [1, 2, 3],
  [2, 3, 1],
  [0, 4, 2],
  [3, 2, 2],
  [4, 1, 1],
  [2, 2, 2],
]);

function toMapCell(seed: SeedCell): MapCell {
  const id = gridCellId(seed.lat, seed.lng);
  const center = cellCenter(id);
  const total = seed.green + seed.yellow + seed.red;
  return {
    gridCellId: id,
    centerLat: Math.round(center.lat * 1000) / 1000,
    centerLng: Math.round(center.lng * 1000) / 1000,
    totalCount: total,
    greenCount: seed.green,
    yellowCount: seed.yellow,
    redCount: seed.red,
    topTypologies: seed.typologies,
    elevatedShare: total === 0 ? 0 : (seed.yellow + seed.red) / total,
  };
}

const BY_CITY: Record<string, MapCell[]> = {
  lima: LIMA_SEEDS.map(toMapCell).filter((c) => c.totalCount >= 5),
  arequipa: AREQUIPA_SEEDS.map(toMapCell).filter((c) => c.totalCount >= 5),
  cochabamba: COCHABAMBA_SEEDS.map(toMapCell).filter((c) => c.totalCount >= 5),
  la_paz: LA_PAZ_SEEDS.map(toMapCell).filter((c) => c.totalCount >= 5),
  santa_cruz: SANTA_CRUZ_SEEDS.map(toMapCell).filter((c) => c.totalCount >= 5),
  quito: QUITO_SEEDS.map(toMapCell).filter((c) => c.totalCount >= 5),
  guayaquil: GUAYAQUIL_SEEDS.map(toMapCell).filter((c) => c.totalCount >= 5),
};

/** City id → hazard level for cell panel (from country cards / E.030 table). */
export const CITY_HAZARD_LEVEL: Record<string, number> = {
  lima: 4,
  arequipa: 4,
  cochabamba: 3,
  la_paz: 3,
  santa_cruz: 2,
  quito: 4,
  guayaquil: 4,
};

export function listMapCities(opts?: {
  includeEC?: boolean;
  includeAll?: boolean;
}): MapCity[] {
  const base = [...MAP_CITIES];
  if (opts?.includeEC) base.push(...EC_MAP_CITIES);
  if (opts?.includeAll) return [ALL_CITIES_META, ...base];
  return base;
}

export function getDemoCells(opts: {
  city: string;
  level?: Level;
  typology?: Typology;
  includeEC?: boolean;
}): MapCell[] {
  const key = opts.city.toLowerCase();
  let cells: MapCell[];

  if (key === "all") {
    const ids = listMapCities({ includeEC: opts.includeEC }).map((c) => c.id);
    cells = ids.flatMap((id) => BY_CITY[id] ?? []);
  } else {
    cells = BY_CITY[key] ?? [];
  }

  if (opts.level) {
    cells = cells.filter((c) => {
      if (opts.level === "green") return c.greenCount > 0;
      if (opts.level === "yellow") return c.yellowCount > 0;
      return c.redCount > 0;
    });
  }

  if (opts.typology) {
    cells = cells.filter((c) =>
      c.topTypologies.some((t) => t.typology === opts.typology),
    );
  }

  return cells.filter((c) => c.totalCount >= 5);
}

export function hazardGeoForCity(cityId: string, countryCode: string): string {
  if (cityId === "all" || countryCode === "LATAM") {
    return "/geo/hazard-latam.geojson";
  }
  if (countryCode === "BO") return "/geo/hazard-bo.geojson";
  if (countryCode === "EC") return "/geo/hazard-latam.geojson";
  return "/geo/hazard-pe.geojson";
}

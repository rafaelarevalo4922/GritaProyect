import type { Level, Typology } from "@/domain/types";
import { cellCenter, gridCellId } from "@/lib/geo/grid";
import type { MapCell, MapCity } from "./types";

/**
 * Synthetic vulnerability cells for the community / landing map.
 * Every cell has ≥ 5 homes (k-anonymity). All seeds are Sample data.
 *
 * Core PE/BO follow country cards. Extra LatAm cities are demo-only
 * screening cells (UNVERIFIED hazard / pending country cards).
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
    id: "trujillo",
    name: "Trujillo",
    countryCode: "PE",
    center: { lat: -8.12, lng: -79.03 },
    zoom: 12,
  },
  {
    id: "cusco",
    name: "Cusco",
    countryCode: "PE",
    center: { lat: -13.53, lng: -71.97 },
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

/** Always shown on the map as Sample data (product check may still gate EC). */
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

/**
 * Extra LatAm metro samples so the map is not PE/BO-only.
 * Hazard for these is not claimed as official zoning.
 */
export const EXTENDED_MAP_CITIES: MapCity[] = [
  {
    id: "santiago",
    name: "Santiago",
    countryCode: "CL",
    center: { lat: -33.45, lng: -70.67 },
    zoom: 12,
  },
  {
    id: "bogota",
    name: "Bogotá",
    countryCode: "CO",
    center: { lat: 4.71, lng: -74.07 },
    zoom: 12,
  },
  {
    id: "medellin",
    name: "Medellín",
    countryCode: "CO",
    center: { lat: 6.25, lng: -75.56 },
    zoom: 12,
  },
  {
    id: "mexico_city",
    name: "Mexico City",
    countryCode: "MX",
    center: { lat: 19.43, lng: -99.13 },
    zoom: 11,
  },
];

/**
 * World framing for "all" — vulnerability sample cells remain LatAm pilot.
 * Zoomed out so the basemap reads as global; markers stay where we have data.
 */
export const ALL_CITIES_META: MapCity = {
  id: "all",
  name: "World view (LatAm samples)",
  countryCode: "WORLD",
  center: { lat: 5.0, lng: -40.0 },
  zoom: 2,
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
  // Spaced ≥ 0.02° so each seed lands in a distinct 0.01° privacy grid cell.
  const offsets: Array<[number, number]> = [
    [0, 0],
    [0.025, 0.03],
    [-0.03, 0.02],
    [0.02, -0.035],
    [-0.025, -0.025],
    [0.04, -0.015],
    [-0.04, 0.035],
    [0.015, 0.05],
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
  {
    lat: -12.12,
    lng: -76.98,
    green: 6,
    yellow: 0,
    red: 0,
    typologies: [
      { typology: "rc_frame_infill", count: 5 },
      { typology: "confined_masonry", count: 1 },
    ],
  },
  {
    lat: -11.98,
    lng: -77.1,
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

/** Merge same-grid seeds so React keys stay unique (k still summed). */
export function mergeCellsByGridId(cells: MapCell[]): MapCell[] {
  const map = new Map<string, MapCell>();
  for (const cell of cells) {
    const existing = map.get(cell.gridCellId);
    if (!existing) {
      map.set(cell.gridCellId, { ...cell, topTypologies: [...cell.topTypologies] });
      continue;
    }
    const greenCount = existing.greenCount + cell.greenCount;
    const yellowCount = existing.yellowCount + cell.yellowCount;
    const redCount = existing.redCount + cell.redCount;
    const totalCount = greenCount + yellowCount + redCount;
    const typoMap = new Map<Typology, number>();
    for (const row of [...existing.topTypologies, ...cell.topTypologies]) {
      typoMap.set(row.typology, (typoMap.get(row.typology) ?? 0) + row.count);
    }
    map.set(cell.gridCellId, {
      gridCellId: existing.gridCellId,
      centerLat: existing.centerLat,
      centerLng: existing.centerLng,
      greenCount,
      yellowCount,
      redCount,
      totalCount,
      topTypologies: [...typoMap.entries()]
        .map(([typology, count]) => ({ typology, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5),
      elevatedShare:
        totalCount === 0 ? 0 : (yellowCount + redCount) / totalCount,
    });
  }
  return [...map.values()].filter((c) => c.totalCount >= 5);
}

function cellsFor(
  lat: number,
  lng: number,
  profiles: Array<[number, number, number]>,
): MapCell[] {
  return mergeCellsByGridId(
    seedCluster(lat, lng, profiles).map(toMapCell),
  );
}

const BY_CITY: Record<string, MapCell[]> = {
  lima: mergeCellsByGridId(LIMA_SEEDS.map(toMapCell)),
  arequipa: cellsFor(-16.409, -71.537, [
    [3, 2, 1],
    [1, 3, 2],
    [4, 1, 1],
    [2, 2, 3],
    [0, 4, 2],
    [5, 1, 0],
  ]),
  trujillo: cellsFor(-8.112, -79.029, [
    [2, 3, 1],
    [4, 1, 1],
    [1, 2, 3],
    [3, 2, 2],
    [0, 3, 3],
    [5, 1, 0],
  ]),
  cusco: cellsFor(-13.532, -71.967, [
    [3, 2, 1],
    [2, 3, 1],
    [1, 2, 3],
    [4, 1, 1],
    [0, 4, 2],
    [5, 0, 1],
  ]),
  cochabamba: cellsFor(-17.39, -66.16, [
    [3, 3, 0],
    [1, 2, 3],
    [4, 2, 0],
    [2, 1, 2],
    [0, 4, 2],
    [5, 1, 0],
    [2, 3, 1],
    [1, 2, 4],
  ]),
  la_paz: cellsFor(-16.5, -68.15, [
    [2, 3, 1],
    [4, 1, 1],
    [1, 2, 3],
    [3, 2, 2],
    [0, 3, 3],
    [5, 0, 1],
  ]),
  santa_cruz: cellsFor(-17.783, -63.182, [
    [4, 2, 0],
    [3, 2, 1],
    [5, 1, 0],
    [2, 3, 1],
    [1, 2, 2],
    [3, 1, 2],
  ]),
  quito: cellsFor(-0.18, -78.467, [
    [2, 2, 2],
    [1, 3, 2],
    [4, 1, 1],
    [0, 3, 3],
    [3, 2, 1],
    [5, 1, 0],
  ]),
  guayaquil: cellsFor(-2.17, -79.922, [
    [1, 2, 3],
    [2, 3, 1],
    [0, 4, 2],
    [3, 2, 2],
    [4, 1, 1],
    [2, 2, 2],
  ]),
  santiago: cellsFor(-33.45, -70.67, [
    [4, 1, 1],
    [3, 2, 1],
    [2, 2, 2],
    [1, 3, 2],
    [5, 1, 0],
    [0, 3, 3],
  ]),
  bogota: cellsFor(4.71, -74.07, [
    [3, 2, 1],
    [2, 3, 1],
    [1, 2, 3],
    [4, 1, 1],
    [0, 4, 2],
    [5, 1, 0],
  ]),
  medellin: cellsFor(6.25, -75.56, [
    [4, 2, 0],
    [3, 2, 1],
    [2, 2, 2],
    [1, 3, 2],
    [5, 0, 1],
    [0, 3, 3],
  ]),
  mexico_city: cellsFor(19.43, -99.13, [
    [2, 2, 2],
    [1, 3, 2],
    [0, 3, 3],
    [3, 2, 1],
    [4, 1, 1],
    [5, 1, 0],
    [2, 3, 1],
    [1, 2, 3],
  ]),
};

/** City id → hazard level hint for cell panel (country card or placeholder). */
export const CITY_HAZARD_LEVEL: Record<string, number> = {
  lima: 4,
  arequipa: 4,
  trujillo: 4,
  cusco: 3,
  cochabamba: 3,
  la_paz: 3,
  santa_cruz: 2,
  quito: 4,
  guayaquil: 4,
  santiago: 3,
  bogota: 3,
  medellin: 3,
  mexico_city: 3,
};

export function listMapCities(opts?: {
  /** @deprecated Map always includes EC sample cities; kept for callers. */
  includeEC?: boolean;
  includeAll?: boolean;
  includeExtended?: boolean;
}): MapCity[] {
  const includeExtended = opts?.includeExtended !== false;
  const base = [
    ...MAP_CITIES,
    ...EC_MAP_CITIES,
    ...(includeExtended ? EXTENDED_MAP_CITIES : []),
  ];
  if (opts?.includeAll) return [ALL_CITIES_META, ...base];
  return base;
}

export function citiesGroupedByCountry(
  cities: MapCity[],
): { countryCode: string; cities: MapCity[] }[] {
  const order = ["WORLD", "LATAM", "PE", "BO", "EC", "CL", "CO", "MX"];
  const map = new Map<string, MapCity[]>();
  for (const c of cities) {
    if (c.id === "all") continue;
    const list = map.get(c.countryCode) ?? [];
    list.push(c);
    map.set(c.countryCode, list);
  }
  const groups: { countryCode: string; cities: MapCity[] }[] = [];
  for (const code of order) {
    const list = map.get(code);
    if (list?.length) groups.push({ countryCode: code, cities: list });
  }
  for (const [code, list] of map) {
    if (!order.includes(code)) groups.push({ countryCode: code, cities: list });
  }
  return groups;
}

export function getDemoCells(opts: {
  city: string;
  level?: Level;
  typology?: Typology;
  includeEC?: boolean;
  includeExtended?: boolean;
}): MapCell[] {
  const key = opts.city.toLowerCase();
  let cells: MapCell[];

  if (key === "all") {
    const ids = listMapCities({
      includeEC: true,
      includeExtended: opts.includeExtended !== false,
    }).map((c) => c.id);
    cells = mergeCellsByGridId(ids.flatMap((id) => BY_CITY[id] ?? []));
  } else {
    cells = mergeCellsByGridId(BY_CITY[key] ?? []);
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
  // World view: country choropleth from USGS significant quakes (M≥6, 1990–2025).
  if (cityId === "all" || countryCode === "LATAM" || countryCode === "WORLD") {
    return "/geo/seismicity-countries.geojson";
  }
  switch (countryCode) {
    case "PE":
      return "/geo/hazard-pe.geojson";
    case "BO":
      return "/geo/hazard-bo.geojson";
    case "EC":
      return "/geo/hazard-ec.geojson";
    case "CL":
      return "/geo/hazard-cl.geojson";
    case "CO":
      return "/geo/hazard-co.geojson";
    case "MX":
      return "/geo/hazard-mx.geojson";
    default:
      return "/geo/hazard-latam.geojson";
  }
}

import type { Level, Typology } from "@/domain/types";
import { cellCenter, gridCellId } from "@/lib/geo/grid";
import type { MapCell, MapCity } from "./types";

/**
 * Synthetic vulnerability cells for Lima and Cochabamba (Epic 9 demo seed shape).
 * Every cell has ≥ 5 homes so k-anonymity holds without a live DB.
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
    id: "cochabamba",
    name: "Cochabamba",
    countryCode: "BO",
    center: { lat: -17.39, lng: -66.16 },
    zoom: 12,
  },
];

type SeedCell = {
  lat: number;
  lng: number;
  green: number;
  yellow: number;
  red: number;
  typologies: { typology: Typology; count: number }[];
};

const LIMA_SEEDS: SeedCell[] = [
  {
    lat: -12.046,
    lng: -77.043,
    green: 2,
    yellow: 3,
    red: 2,
    typologies: [
      { typology: "unreinforced_masonry", count: 4 },
      { typology: "confined_masonry", count: 2 },
      { typology: "adobe", count: 1 },
    ],
  },
  {
    lat: -12.055,
    lng: -77.03,
    green: 4,
    yellow: 1,
    red: 0,
    typologies: [
      { typology: "confined_masonry", count: 3 },
      { typology: "rc_frame_infill", count: 2 },
    ],
  },
  {
    lat: -12.04,
    lng: -77.05,
    green: 1,
    yellow: 2,
    red: 4,
    typologies: [
      { typology: "adobe", count: 3 },
      { typology: "unreinforced_masonry", count: 3 },
      { typology: "unknown", count: 1 },
    ],
  },
  {
    lat: -12.062,
    lng: -77.048,
    green: 3,
    yellow: 2,
    red: 1,
    typologies: [
      { typology: "confined_masonry", count: 4 },
      { typology: "rc_frame_infill", count: 2 },
    ],
  },
  {
    lat: -12.035,
    lng: -77.025,
    green: 0,
    yellow: 3,
    red: 3,
    typologies: [
      { typology: "unreinforced_masonry", count: 4 },
      { typology: "light_frame", count: 2 },
    ],
  },
  {
    lat: -12.07,
    lng: -77.035,
    green: 5,
    yellow: 1,
    red: 0,
    typologies: [
      { typology: "rc_frame_infill", count: 4 },
      { typology: "confined_masonry", count: 2 },
    ],
  },
  {
    lat: -12.048,
    lng: -77.06,
    green: 2,
    yellow: 4,
    red: 1,
    typologies: [
      { typology: "confined_masonry", count: 3 },
      { typology: "unreinforced_masonry", count: 3 },
      { typology: "unknown", count: 1 },
    ],
  },
  {
    lat: -12.028,
    lng: -77.04,
    green: 1,
    yellow: 1,
    red: 5,
    typologies: [
      { typology: "adobe", count: 4 },
      { typology: "light_frame", count: 3 },
    ],
  },
  {
    lat: -12.058,
    lng: -77.02,
    green: 6,
    yellow: 0,
    red: 0,
    typologies: [
      { typology: "rc_frame_infill", count: 5 },
      { typology: "confined_masonry", count: 1 },
    ],
  },
  {
    lat: -12.042,
    lng: -77.015,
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

const COCHABAMBA_SEEDS: SeedCell[] = [
  {
    lat: -17.389,
    lng: -66.157,
    green: 3,
    yellow: 3,
    red: 0,
    typologies: [
      { typology: "confined_masonry", count: 4 },
      { typology: "adobe", count: 2 },
    ],
  },
  {
    lat: -17.4,
    lng: -66.165,
    green: 1,
    yellow: 2,
    red: 3,
    typologies: [
      { typology: "adobe", count: 3 },
      { typology: "unreinforced_masonry", count: 2 },
      { typology: "light_frame", count: 1 },
    ],
  },
  {
    lat: -17.38,
    lng: -66.15,
    green: 4,
    yellow: 2,
    red: 0,
    typologies: [
      { typology: "confined_masonry", count: 4 },
      { typology: "rc_frame_infill", count: 2 },
    ],
  },
  {
    lat: -17.395,
    lng: -66.175,
    green: 2,
    yellow: 1,
    red: 2,
    typologies: [
      { typology: "unreinforced_masonry", count: 3 },
      { typology: "confined_masonry", count: 2 },
    ],
  },
  {
    lat: -17.41,
    lng: -66.14,
    green: 0,
    yellow: 4,
    red: 2,
    typologies: [
      { typology: "adobe", count: 3 },
      { typology: "unknown", count: 2 },
      { typology: "light_frame", count: 1 },
    ],
  },
  {
    lat: -17.375,
    lng: -66.17,
    green: 5,
    yellow: 1,
    red: 0,
    typologies: [
      { typology: "rc_frame_infill", count: 3 },
      { typology: "confined_masonry", count: 3 },
    ],
  },
  {
    lat: -17.385,
    lng: -66.145,
    green: 2,
    yellow: 3,
    red: 1,
    typologies: [
      { typology: "confined_masonry", count: 4 },
      { typology: "adobe", count: 2 },
    ],
  },
  {
    lat: -17.405,
    lng: -66.155,
    green: 1,
    yellow: 2,
    red: 4,
    typologies: [
      { typology: "unreinforced_masonry", count: 4 },
      { typology: "adobe", count: 3 },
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

const BY_CITY: Record<string, MapCell[]> = {
  lima: LIMA_SEEDS.map(toMapCell).filter((c) => c.totalCount >= 5),
  cochabamba: COCHABAMBA_SEEDS.map(toMapCell).filter((c) => c.totalCount >= 5),
};

export function listMapCities(): MapCity[] {
  return MAP_CITIES;
}

export function getDemoCells(opts: {
  city: string;
  level?: Level;
  typology?: Typology;
}): MapCell[] {
  const key = opts.city.toLowerCase();
  let cells = BY_CITY[key] ?? [];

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

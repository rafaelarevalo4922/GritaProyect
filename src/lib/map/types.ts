import type { Level, Typology } from "@/domain/types";

export type CellTypologyCount = {
  typology: Typology;
  count: number;
};

/** Aggregated cell returned by `/api/map/cells` — no assessment ids, no exact coords. */
export type MapCell = {
  gridCellId: string;
  centerLat: number;
  centerLng: number;
  totalCount: number;
  greenCount: number;
  yellowCount: number;
  redCount: number;
  topTypologies: CellTypologyCount[];
  /** Share of yellow+red in [0, 1]. */
  elevatedShare: number;
};

export type MapCity = {
  id: string;
  name: string;
  countryCode: string;
  /** Default map center for the city switcher. */
  center: { lat: number; lng: number };
  zoom: number;
};

export type MapCellsQuery = {
  city: string;
  level?: Level;
  typology?: Typology;
};

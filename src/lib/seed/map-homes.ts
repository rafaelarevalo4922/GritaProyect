import { getDemoCells, listMapCities } from "@/lib/map/demo-cells";
import { roundCoord } from "@/lib/geo/grid";
import type { Level, Typology } from "@/domain/types";

export type SeedHome = {
  city: string;
  countryCode: string;
  lat: number;
  lng: number;
  gridCellId: string;
  level: Level;
  typology: Typology;
};

/** Expand synthetic cells into ≥5 completed homes per cell for DB seed. */
export function expandSeedHomes(): SeedHome[] {
  const homes: SeedHome[] = [];
  for (const city of listMapCities()) {
    for (const cell of getDemoCells({ city: city.id })) {
      const mix: Level[] = [
        ...Array(cell.greenCount).fill("green"),
        ...Array(cell.yellowCount).fill("yellow"),
        ...Array(cell.redCount).fill("red"),
      ];
      mix.forEach((level, i) => {
        const t =
          cell.topTypologies[i % cell.topTypologies.length]?.typology ??
          "unknown";
        homes.push({
          city: city.name,
          countryCode: city.countryCode,
          lat: roundCoord(cell.centerLat + (i % 3) * 0.0001),
          lng: roundCoord(cell.centerLng + Math.floor(i / 3) * 0.0001),
          gridCellId: cell.gridCellId,
          level,
          typology: t,
        });
      });
    }
  }
  return homes;
}

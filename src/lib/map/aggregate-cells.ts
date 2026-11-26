import type { MapCell } from "./types";
import type { Typology } from "@/domain/types";

/**
 * At low zoom, merge ~1 km cells into larger blocks so they stay visible.
 * zoom ≥ 11 → raw cells; 9–10 → 0.05°; below 9 → 0.1°.
 */
export function aggregateBinDegrees(zoom: number): number | null {
  if (zoom >= 11) return null;
  if (zoom >= 9) return 0.05;
  return 0.1;
}

function mergeTypologies(
  a: MapCell["topTypologies"],
  b: MapCell["topTypologies"],
): MapCell["topTypologies"] {
  const map = new Map<Typology, number>();
  for (const row of [...a, ...b]) {
    map.set(row.typology, (map.get(row.typology) ?? 0) + row.count);
  }
  return [...map.entries()]
    .map(([typology, count]) => ({ typology, count }))
    .sort((x, y) => y.count - x.count)
    .slice(0, 5);
}

export function aggregateCellsForZoom(
  cells: MapCell[],
  zoom: number,
): MapCell[] {
  const bin = aggregateBinDegrees(zoom);
  if (bin == null || cells.length === 0) return cells;

  const groups = new Map<string, MapCell>();
  for (const cell of cells) {
    const latBin = Math.floor(cell.centerLat / bin);
    const lngBin = Math.floor(cell.centerLng / bin);
    const key = `${latBin}:${lngBin}`;
    const existing = groups.get(key);
    if (!existing) {
      groups.set(key, {
        ...cell,
        gridCellId: `agg:${key}`,
        centerLat: Math.round((latBin * bin + bin / 2) * 1000) / 1000,
        centerLng: Math.round((lngBin * bin + bin / 2) * 1000) / 1000,
      });
      continue;
    }
    const greenCount = existing.greenCount + cell.greenCount;
    const yellowCount = existing.yellowCount + cell.yellowCount;
    const redCount = existing.redCount + cell.redCount;
    const totalCount = greenCount + yellowCount + redCount;
    groups.set(key, {
      gridCellId: existing.gridCellId,
      centerLat: existing.centerLat,
      centerLng: existing.centerLng,
      greenCount,
      yellowCount,
      redCount,
      totalCount,
      topTypologies: mergeTypologies(existing.topTypologies, cell.topTypologies),
      elevatedShare: totalCount === 0 ? 0 : (yellowCount + redCount) / totalCount,
    });
  }

  return [...groups.values()].filter((c) => c.totalCount >= 5);
}

/** Bounds for an aggregated or raw cell (for map rectangles). */
export function displayCellBounds(
  cell: MapCell,
  zoom: number,
): { south: number; west: number; north: number; east: number } {
  const bin = aggregateBinDegrees(zoom);
  if (bin != null && cell.gridCellId.startsWith("agg:")) {
    const parts = cell.gridCellId.slice(4).split(":").map(Number);
    const latBin = parts[0];
    const lngBin = parts[1];
    return {
      south: latBin * bin,
      west: lngBin * bin,
      north: (latBin + 1) * bin,
      east: (lngBin + 1) * bin,
    };
  }
  // fall back to ~1 km grid from id, or small box around center
  if (cell.gridCellId.includes(":") && !cell.gridCellId.startsWith("agg:")) {
    const [latBin, lngBin] = cell.gridCellId.split(":").map(Number);
    if (Number.isFinite(latBin) && Number.isFinite(lngBin)) {
      return {
        south: latBin * 0.01,
        west: lngBin * 0.01,
        north: (latBin + 1) * 0.01,
        east: (lngBin + 1) * 0.01,
      };
    }
  }
  const half = 0.005;
  return {
    south: cell.centerLat - half,
    west: cell.centerLng - half,
    north: cell.centerLat + half,
    east: cell.centerLng + half,
  };
}

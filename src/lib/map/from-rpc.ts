import type { Level, Typology } from "@/domain/types";
import type { MapCell } from "./types";

export type RpcCell = {
  grid_cell_id: string;
  center_lat: number;
  center_lng: number;
  total_count: number;
  green_count: number;
  yellow_count: number;
  red_count: number;
  top_typologies: { typology: Typology; count: number }[] | unknown;
};

export function mapRpcCell(row: RpcCell): MapCell {
  const total = Number(row.total_count);
  const yellow = Number(row.yellow_count);
  const red = Number(row.red_count);
  const top = Array.isArray(row.top_typologies)
    ? (row.top_typologies as { typology: Typology; count: number }[])
    : [];
  return {
    gridCellId: row.grid_cell_id,
    centerLat: Number(row.center_lat),
    centerLng: Number(row.center_lng),
    totalCount: total,
    greenCount: Number(row.green_count),
    yellowCount: yellow,
    redCount: red,
    topTypologies: top,
    elevatedShare: total === 0 ? 0 : (yellow + red) / total,
  };
}

export function filterRpcCells(
  cells: MapCell[],
  opts: { level?: Level; typology?: Typology },
): MapCell[] {
  return cells.filter((c) => {
    if (c.totalCount < 5) return false;
    if (opts.level === "green" && c.greenCount === 0) return false;
    if (opts.level === "yellow" && c.yellowCount === 0) return false;
    if (opts.level === "red" && c.redCount === 0) return false;
    if (
      opts.typology &&
      !c.topTypologies.some((t) => t.typology === opts.typology)
    ) {
      return false;
    }
    return true;
  });
}

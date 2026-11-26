import { describe, expect, it } from "vitest";
import { filterRpcCells, mapRpcCell } from "@/lib/map/from-rpc";
import { expandSeedHomes } from "@/lib/seed/map-homes";
import { readFileSync } from "fs";
import path from "path";

describe("map RPC mapping", () => {
  it("drops cells with fewer than 5 homes", () => {
    const four = mapRpcCell({
      grid_cell_id: "1:2",
      center_lat: -12.046,
      center_lng: -77.043,
      total_count: 4,
      green_count: 4,
      yellow_count: 0,
      red_count: 0,
      top_typologies: [],
    });
    expect(filterRpcCells([four], {}).length).toBe(0);
  });

  it("keeps cells with k ≥ 5", () => {
    const five = mapRpcCell({
      grid_cell_id: "1:2",
      center_lat: -12.046,
      center_lng: -77.043,
      total_count: 5,
      green_count: 2,
      yellow_count: 2,
      red_count: 1,
      top_typologies: [{ typology: "adobe", count: 5 }],
    });
    expect(filterRpcCells([five], {}).length).toBe(1);
  });

  it("seed expansion never emits a cell with fewer than 5 homes", () => {
    const homes = expandSeedHomes();
    const byCell = new Map<string, number>();
    for (const h of homes) {
      byCell.set(h.gridCellId, (byCell.get(h.gridCellId) ?? 0) + 1);
    }
    for (const n of byCell.values()) {
      expect(n).toBeGreaterThanOrEqual(5);
    }
  });

  it("map API does not serve getDemoCells", () => {
    const src = readFileSync(
      path.join(process.cwd(), "src/app/api/map/cells/route.ts"),
      "utf8",
    );
    expect(src).not.toMatch(/getDemoCells\(/);
  });
});

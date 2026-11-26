import { describe, expect, it } from "vitest";
import {
  cellBounds,
  cellCenter,
  gridCellId,
  roundCoord,
} from "@/lib/geo/grid";

describe("geo grid", () => {
  it("rounds to 3 decimals", () => {
    expect(roundCoord(-12.046412)).toBe(-12.046);
    expect(roundCoord(-77.042789)).toBe(-77.043);
  });

  it("builds grid cell ids", () => {
    expect(gridCellId(-12.046, -77.043)).toBe("-1205:-7705");
  });

  it("cellCenter round-trips with gridCellId", () => {
    const id = "-1205:-7705";
    const c = cellCenter(id);
    expect(gridCellId(c.lat, c.lng)).toBe(id);
  });

  it("cellBounds covers the cell", () => {
    const b = cellBounds("10:20");
    expect(b.south).toBe(0.1);
    expect(b.west).toBe(0.2);
    expect(b.north).toBeCloseTo(0.11);
    expect(b.east).toBeCloseTo(0.21);
  });
});

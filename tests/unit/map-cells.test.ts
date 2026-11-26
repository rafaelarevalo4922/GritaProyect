import { describe, expect, it } from "vitest";
import { getDemoCells, listMapCities } from "@/lib/map/demo-cells";
import { elevatedFill, elevatedStepIndex } from "@/lib/map/scale";

describe("map demo cells", () => {
  it("lists Lima and Cochabamba", () => {
    const cities = listMapCities().map((c) => c.id);
    expect(cities).toEqual(["lima", "cochabamba"]);
  });

  it("never returns cells with fewer than 5 homes", () => {
    for (const city of listMapCities()) {
      const cells = getDemoCells({ city: city.id });
      expect(cells.length).toBeGreaterThan(0);
      for (const cell of cells) {
        expect(cell.totalCount).toBeGreaterThanOrEqual(5);
      }
    }
  });

  it("payload has no assessment ids or exact address fields", () => {
    const cells = getDemoCells({ city: "lima" });
    for (const cell of cells) {
      const keys = Object.keys(cell);
      expect(keys).not.toContain("id");
      expect(keys).not.toContain("assessmentId");
      expect(keys).not.toContain("lat");
      expect(keys).not.toContain("lng");
      expect(keys).not.toContain("address");
      expect(cell.centerLat).toEqual(expect.any(Number));
      expect(cell.centerLng).toEqual(expect.any(Number));
    }
  });

  it("filters by typology", () => {
    const adobe = getDemoCells({ city: "lima", typology: "adobe" });
    expect(adobe.length).toBeGreaterThan(0);
    for (const cell of adobe) {
      expect(cell.topTypologies.some((t) => t.typology === "adobe")).toBe(true);
    }
  });
});

describe("elevated scale", () => {
  it("maps shares into five sequential green→red steps", () => {
    expect(elevatedStepIndex(0)).toBe(0);
    expect(elevatedStepIndex(0.19)).toBe(0);
    expect(elevatedStepIndex(0.39)).toBe(1);
    expect(elevatedStepIndex(0.99)).toBe(4);
    expect(elevatedFill(0.05)).toBe("#2f8f5b");
    expect(elevatedFill(0.5)).toBe("#e08a2e");
    expect(elevatedFill(0.95)).toBe("#8f1d2c");
  });

  it("palette steps have distinct lightness for colorblind separation", () => {
    const fills = [
      elevatedFill(0.1),
      elevatedFill(0.3),
      elevatedFill(0.5),
      elevatedFill(0.7),
      elevatedFill(0.9),
    ];
    expect(new Set(fills).size).toBe(5);
  });
});


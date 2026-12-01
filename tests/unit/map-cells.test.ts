import { describe, expect, it } from "vitest";
import {
  aggregateBinDegrees,
  aggregateCellsForZoom,
} from "@/lib/map/aggregate-cells";
import {
  citiesGroupedByCountry,
  getDemoCells,
  hazardGeoForCity,
  listMapCities,
} from "@/lib/map/demo-cells";
import { elevatedFill, elevatedStepIndex } from "@/lib/map/scale";

describe("map demo cells", () => {
  it("lists PE, BO, EC and extended LatAm cities plus regional aggregate", () => {
    const ids = listMapCities({ includeAll: true }).map((c) => c.id);
    expect(ids).toContain("all");
    expect(ids).toContain("lima");
    expect(ids).toContain("arequipa");
    expect(ids).toContain("trujillo");
    expect(ids).toContain("cusco");
    expect(ids).toContain("cochabamba");
    expect(ids).toContain("la_paz");
    expect(ids).toContain("santa_cruz");
    expect(ids).toContain("quito");
    expect(ids).toContain("guayaquil");
    expect(ids).toContain("santiago");
    expect(ids).toContain("bogota");
    expect(ids).toContain("medellin");
    expect(ids).toContain("mexico_city");
  });

  it("groups cities by country for the switcher", () => {
    const groups = citiesGroupedByCountry(listMapCities({ includeAll: true }));
    const codes = groups.map((g) => g.countryCode);
    expect(codes).toEqual(
      expect.arrayContaining(["PE", "BO", "EC", "CL", "CO", "MX"]),
    );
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

  it("all-cities view spans multiple latitudes (several countries)", () => {
    const cells = getDemoCells({ city: "all" });
    expect(cells.length).toBeGreaterThan(40);
    const lats = cells.map((c) => c.centerLat);
    expect(Math.min(...lats)).toBeLessThan(-16);
    expect(Math.max(...lats)).toBeGreaterThan(4);
  });

  it("never emits duplicate gridCellId keys (React list safety)", () => {
    for (const city of ["all", "lima", "cochabamba", "mexico_city"]) {
      const cells = getDemoCells({ city });
      const ids = cells.map((c) => c.gridCellId);
      expect(new Set(ids).size).toBe(ids.length);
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

  it("picks hazard geo by country / regional view", () => {
    expect(hazardGeoForCity("lima", "PE")).toBe("/geo/hazard-pe.geojson");
    expect(hazardGeoForCity("cochabamba", "BO")).toBe("/geo/hazard-bo.geojson");
    expect(hazardGeoForCity("all", "LATAM")).toBe("/geo/hazard-latam.geojson");
    expect(hazardGeoForCity("medellin", "CO")).toBe("/geo/hazard-co.geojson");
    expect(hazardGeoForCity("mexico_city", "MX")).toBe("/geo/hazard-mx.geojson");
    expect(hazardGeoForCity("santiago", "CL")).toBe("/geo/hazard-cl.geojson");
    expect(hazardGeoForCity("quito", "EC")).toBe("/geo/hazard-ec.geojson");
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

describe("zoom aggregation", () => {
  it("keeps raw cells at zoom ≥ 11", () => {
    expect(aggregateBinDegrees(11)).toBeNull();
    expect(aggregateBinDegrees(14)).toBeNull();
  });

  it("merges cells at low zoom and keeps k ≥ 5", () => {
    const cells = getDemoCells({ city: "lima" });
    const agg = aggregateCellsForZoom(cells, 8);
    expect(agg.length).toBeGreaterThan(0);
    expect(agg.length).toBeLessThanOrEqual(cells.length);
    for (const cell of agg) {
      expect(cell.totalCount).toBeGreaterThanOrEqual(5);
    }
  });
});

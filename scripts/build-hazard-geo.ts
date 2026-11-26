/**
 * Build land-clipped, non-overlapping hazard-band GeoJSON for PE / BO / LatAm.
 * Usage: npm run build:hazard-geo
 */
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

type Pt = [number, number];
type Ring = Pt[];

type Feature = {
  type: "Feature";
  properties: { hazardLevel: number; name: string; source: string };
  geometry: { type: "Polygon"; coordinates: Ring[] };
};

type Collection = {
  type: "FeatureCollection";
  properties: {
    source: string;
    license: string;
    countryCode: string | string[];
    verified: false;
  };
  features: Feature[];
};

function close(ring: Ring): Ring {
  const a = ring[0];
  const b = ring[ring.length - 1];
  return a[0] === b[0] && a[1] === b[1] ? ring : [...ring, a];
}

function feature(
  hazardLevel: number,
  name: string,
  source: string,
  ring: Ring,
): Feature {
  return {
    type: "Feature",
    properties: { hazardLevel, name, source },
    geometry: { type: "Polygon", coordinates: [close(ring)] },
  };
}

/**
 * Coast kept inland of Pacific (never paints sea). Shared edges between bands
 * so polygons do not overlap.
 */
const PE_Z4 = feature(
  4,
  "Peru Zona 4 (costa)",
  "E.030-2018 (simplified land-clipped demo contour)",
  [
    [-81.0, -4.1],
    [-80.4, -5.2],
    [-79.6, -6.5],
    [-78.9, -8.0],
    [-78.2, -9.5],
    [-77.7, -11.0],
    [-77.2, -11.85],
    [-77.05, -12.1],
    [-76.75, -12.55],
    [-76.3, -13.4],
    [-75.9, -14.4],
    [-75.1, -15.3],
    [-74.1, -15.9],
    [-73.1, -16.4],
    [-72.1, -16.95],
    [-71.2, -17.5],
    [-70.3, -18.15],
    [-69.9, -18.2],
    // shared Z4|Z3 edge (south→north)
    [-70.5, -17.8],
    [-71.4, -17.0],
    [-72.4, -16.3],
    [-73.3, -15.6],
    [-74.15, -14.8],
    [-74.7, -13.6],
    [-75.15, -12.4],
    [-75.55, -11.2],
    [-76.05, -9.8],
    [-76.7, -8.0],
    [-77.4, -6.4],
    [-78.2, -5.0],
    [-79.2, -4.3],
    [-81.0, -4.1],
  ],
);

const PE_Z3 = feature(
  3,
  "Peru Zona 3 (Andes)",
  "E.030-2018 (simplified land-clipped demo contour)",
  [
    // west edge = inland edge of Z4 (north→south), then east shared with Z2 (south→north)
    [-79.2, -4.3],
    [-78.2, -5.0],
    [-77.4, -6.4],
    [-76.7, -8.0],
    [-76.05, -9.8],
    [-75.55, -11.2],
    [-75.15, -12.4],
    [-74.7, -13.6],
    [-74.15, -14.8],
    [-73.3, -15.6],
    [-72.4, -16.3],
    [-71.4, -17.0],
    [-70.5, -17.8],
    [-69.9, -18.2],
    [-69.55, -17.4],
    // shared Z3|Z2 (south→north)
    [-69.7, -16.0],
    [-70.15, -14.2],
    [-70.8, -12.2],
    [-71.55, -10.2],
    [-72.4, -8.0],
    [-73.3, -5.8],
    [-74.3, -4.0],
    [-75.5, -2.9],
    [-76.8, -2.6],
    [-78.0, -3.3],
    [-79.2, -4.3],
  ],
);

const PE_Z2 = feature(
  2,
  "Peru Zona 2 (oriente andino)",
  "E.030-2018 (simplified land-clipped demo contour)",
  [
    [-76.8, -2.6],
    [-75.5, -2.9],
    [-74.3, -4.0],
    [-73.3, -5.8],
    [-72.4, -8.0],
    [-71.55, -10.2],
    [-70.8, -12.2],
    [-70.15, -14.2],
    [-69.7, -16.0],
    [-69.55, -17.4],
    [-69.4, -16.0],
    // shared Z2|Z1
    [-69.55, -14.0],
    [-70.0, -11.8],
    [-70.8, -9.5],
    [-71.7, -7.2],
    [-72.7, -5.0],
    [-73.8, -3.4],
    [-75.0, -2.4],
    [-76.8, -2.6],
  ],
);

const PE_Z1 = feature(
  1,
  "Peru Zona 1 (Amazonía)",
  "E.030-2018 (simplified land-clipped demo contour)",
  [
    [-76.8, -2.6],
    [-75.0, -2.4],
    [-73.8, -3.4],
    [-72.7, -5.0],
    [-71.7, -7.2],
    [-70.8, -9.5],
    [-70.0, -11.8],
    [-69.55, -14.0],
    [-69.4, -16.0],
    [-69.55, -17.4],
    [-69.45, -14.5],
    [-69.85, -12.5],
    [-70.55, -10.5],
    [-71.55, -8.2],
    [-72.7, -5.8],
    [-73.8, -3.8],
    [-75.0, -2.5],
    [-76.8, -2.6],
  ],
);

const BO_WEST = feature(
  3,
  "Bolivia oeste (Andes / altiplano)",
  "config/countries/bo.json (unverified zoning placeholder)",
  [
    [-69.55, -11.2],
    [-67.6, -11.5],
    [-65.8, -12.8],
    [-65.2, -14.8],
    [-65.1, -17.0],
    [-65.5, -19.2],
    [-66.4, -21.2],
    [-67.8, -21.0],
    [-69.4, -19.5],
    [-69.65, -17.5],
    [-69.7, -15.0],
    [-69.55, -11.2],
  ],
);

const BO_EAST = feature(
  2,
  "Bolivia este (llanos)",
  "config/countries/bo.json (unverified zoning placeholder)",
  [
    [-67.6, -11.5],
    [-65.0, -12.2],
    [-62.8, -13.5],
    [-61.2, -15.2],
    [-59.5, -16.8],
    [-58.2, -18.2],
    [-57.9, -19.5],
    [-59.2, -21.0],
    [-61.2, -22.4],
    [-63.5, -22.7],
    [-65.8, -22.2],
    [-66.4, -21.2],
    [-65.5, -19.2],
    [-65.1, -17.0],
    [-65.2, -14.8],
    [-65.8, -12.8],
    [-67.6, -11.5],
  ],
);

const PE_FEATURES = [PE_Z4, PE_Z3, PE_Z2, PE_Z1];
const BO_FEATURES = [BO_WEST, BO_EAST];

function writeCollection(file: string, col: Collection) {
  const out = path.join(process.cwd(), "public", "geo", file);
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(col)}\n`, "utf8");
  const kb = Buffer.byteLength(JSON.stringify(col)) / 1024;
  console.log(`wrote ${file} (${kb.toFixed(1)} KB, ${col.features.length} features)`);
}

writeCollection("hazard-pe.geojson", {
  type: "FeatureCollection",
  properties: {
    source:
      "Peru E.030-2018 seismic zoning — simplified land-clipped band contours for demo (not official annex geometries)",
    license:
      "Zoning reference public; map geometries © Grieta demo (UNVERIFIED vs cadastral annex)",
    countryCode: "PE",
    verified: false,
  },
  features: PE_FEATURES,
});

writeCollection("hazard-bo.geojson", {
  type: "FeatureCollection",
  properties: {
    source:
      "Bolivia national seismic zoning placeholder — simplified land polygons (pending engineer review)",
    license:
      "Placeholder geometries for Grieta demo — UNVERIFIED; replace with licensed official annex",
    countryCode: "BO",
    verified: false,
  },
  features: BO_FEATURES,
});

writeCollection("hazard-latam.geojson", {
  type: "FeatureCollection",
  properties: {
    source:
      "Combined PE (E.030-2018 simplified) + BO (placeholder) hazard bands for regional map view",
    license:
      "Demo composite; see hazard-pe.geojson and hazard-bo.geojson for per-country notes",
    countryCode: ["PE", "BO"],
    verified: false,
  },
  features: [...PE_FEATURES, ...BO_FEATURES],
});

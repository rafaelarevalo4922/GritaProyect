/**
 * Country-level significant seismicity choropleth (USGS ComCat M≥6, 1990–2025).
 * Uses Natural Earth 110m boundaries (small). Offshore events map to nearest country.
 *
 * Usage: npx tsx scripts/data/build-country-seismicity.ts
 */
import { createHash } from "crypto";
import { mkdirSync, writeFileSync } from "fs";
import path from "path";

const ROOT = process.cwd();
const OUT_GEO = path.join(ROOT, "public", "geo", "seismicity-countries.geojson");
const OUT_LOOKUP = path.join(ROOT, "config", "seismicity-countries.json");
const COUNTRIES_URL =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson";
const START = "1990-01-01";
const END = "2025-12-01";
const MIN_MAG = 6;
const NEAREST_KM = 450;

type LngLat = [number, number];
type Ring = LngLat[];
type Polygon = Ring[];
type MultiPolygon = Polygon[];

type CountryFeature = {
  type: "Feature";
  properties: Record<string, unknown>;
  geometry:
    | { type: "Polygon"; coordinates: Polygon }
    | { type: "MultiPolygon"; coordinates: MultiPolygon }
    | null;
};

function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function pointInRing(lng: number, lat: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi || 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInPolygon(lng: number, lat: number, polygon: Polygon): boolean {
  if (!pointInRing(lng, lat, polygon[0])) return false;
  for (let h = 1; h < polygon.length; h++) {
    if (pointInRing(lng, lat, polygon[h])) return false;
  }
  return true;
}

function pointInCountry(
  lng: number,
  lat: number,
  geom: CountryFeature["geometry"],
): boolean {
  if (!geom) return false;
  if (geom.type === "Polygon") return pointInPolygon(lng, lat, geom.coordinates);
  for (const poly of geom.coordinates) {
    if (pointInPolygon(lng, lat, poly)) return true;
  }
  return false;
}

function countryName(props: Record<string, unknown>): string {
  return String(props.NAME_EN ?? props.ADMIN ?? props.NAME ?? "Unknown");
}

function countryIso(props: Record<string, unknown>): string {
  return String(props.ADM0_A3 ?? props.ISO_A3 ?? props.ISO_A3_EH ?? "");
}

function centroidOf(geom: CountryFeature["geometry"]): { lat: number; lng: number } {
  let n = 0;
  let sumLat = 0;
  let sumLng = 0;
  const walk = (ring: Ring) => {
    for (const [lng, lat] of ring) {
      sumLng += lng;
      sumLat += lat;
      n++;
    }
  };
  if (!geom) return { lat: 0, lng: 0 };
  if (geom.type === "Polygon") {
    walk(geom.coordinates[0]);
  } else {
    for (const poly of geom.coordinates) walk(poly[0]);
  }
  return n ? { lat: sumLat / n, lng: sumLng / n } : { lat: 0, lng: 0 };
}

async function fetchSignificantEvents(
  fetchImpl: typeof fetch,
): Promise<Array<{ lat: number; lng: number; mag: number }>> {
  const all: Array<{ lat: number; lng: number; mag: number }> = [];
  for (let year = 1990; year <= 2025; year++) {
    const endtime = year === 2025 ? END : `${year}-12-31`;
    const url = new URL("https://earthquake.usgs.gov/fdsnws/event/1/query");
    url.searchParams.set("format", "geojson");
    url.searchParams.set("starttime", `${year}-01-01`);
    url.searchParams.set("endtime", endtime);
    url.searchParams.set("minmagnitude", String(MIN_MAG));
    url.searchParams.set("orderby", "time-asc");
    url.searchParams.set("limit", "20000");
    process.stdout.write(`USGS M≥${MIN_MAG} ${year}… `);
    const res = await fetchImpl(url.toString());
    if (!res.ok) throw new Error(`USGS ${year}: HTTP ${res.status}`);
    const body = (await res.json()) as {
      features?: Array<{
        properties?: { mag?: number | null };
        geometry?: { coordinates?: number[] };
      }>;
    };
    let n = 0;
    for (const f of body.features ?? []) {
      const mag = f.properties?.mag;
      const c = f.geometry?.coordinates;
      if (mag == null || !c || c.length < 2) continue;
      all.push({ lng: c[0], lat: c[1], mag });
      n++;
    }
    console.log(n);
    await new Promise((r) => setTimeout(r, 120));
  }
  return all;
}

function levelFromCount(count: number): 1 | 2 | 3 | 4 {
  if (count >= 80) return 4;
  if (count >= 35) return 3;
  if (count >= 10) return 2;
  if (count >= 1) return 1;
  return 1;
}

async function main() {
  console.log("Downloading Natural Earth 110m countries…");
  const countriesRes = await fetch(COUNTRIES_URL);
  if (!countriesRes.ok) {
    throw new Error(`Countries geojson HTTP ${countriesRes.status}`);
  }
  const countries = (await countriesRes.json()) as {
    features: CountryFeature[];
  };

  const events = await fetchSignificantEvents(fetch);
  console.log(`Total events: ${events.length}`);

  const indexed = countries.features
    .filter((f) => f.geometry)
    .map((f, idx) => {
      let minLng = 180,
        maxLng = -180,
        minLat = 90,
        maxLat = -90;
      const walk = (ring: Ring) => {
        for (const [lng, lat] of ring) {
          minLng = Math.min(minLng, lng);
          maxLng = Math.max(maxLng, lng);
          minLat = Math.min(minLat, lat);
          maxLat = Math.max(maxLat, lat);
        }
      };
      if (f.geometry!.type === "Polygon") {
        for (const ring of f.geometry!.coordinates) walk(ring);
      } else {
        for (const poly of f.geometry!.coordinates) {
          for (const ring of poly) walk(ring);
        }
      }
      const center = centroidOf(f.geometry);
      return {
        idx,
        f,
        minLng,
        maxLng,
        minLat,
        maxLat,
        center,
        count: 0,
      };
    });

  for (const e of events) {
    let hit = false;
    for (const row of indexed) {
      if (
        e.lng < row.minLng ||
        e.lng > row.maxLng ||
        e.lat < row.minLat ||
        e.lat > row.maxLat
      ) {
        continue;
      }
      if (pointInCountry(e.lng, e.lat, row.f.geometry)) {
        row.count += 1;
        hit = true;
        break;
      }
    }
    if (hit) continue;
    // Offshore / trench events → nearest country within NEAREST_KM
    let best: (typeof indexed)[number] | null = null;
    let bestKm = Infinity;
    for (const row of indexed) {
      const d = haversineKm({ lat: e.lat, lng: e.lng }, row.center);
      if (d < bestKm) {
        bestKm = d;
        best = row;
      }
    }
    if (best && bestKm <= NEAREST_KM) best.count += 1;
  }

  const features = indexed.map((row) => {
    const name = countryName(row.f.properties);
    const iso = countryIso(row.f.properties);
    const hazardLevel = levelFromCount(row.count);
    return {
      type: "Feature" as const,
      properties: {
        hazardLevel,
        eventCount: row.count,
        name,
        iso,
        source: `USGS ComCat M≥${MIN_MAG} ${START.slice(0, 4)}–${END.slice(0, 4)} (+offshore→nearest ≤${NEAREST_KM}km)`,
      },
      geometry: row.f.geometry,
    };
  });

  const ranked = [...features].sort(
    (a, b) => b.properties.eventCount - a.properties.eventCount,
  );
  console.log("Top countries:");
  for (const f of ranked.slice(0, 18)) {
    if (f.properties.eventCount === 0) continue;
    console.log(
      `  ${f.properties.name}: ${f.properties.eventCount} (L${f.properties.hazardLevel})`,
    );
  }

  const payload = {
    type: "FeatureCollection" as const,
    properties: {
      source: "USGS ComCat M≥6 by country (1990–2025), Natural Earth 110m",
      license: "USGS public domain; Natural Earth (public domain)",
      attribution: "Earthquake counts: USGS ComCat. Boundaries: Natural Earth.",
      minmagnitude: MIN_MAG,
      starttime: START,
      endtime: END,
      totalEvents: events.length,
      nearestOffshoreKm: NEAREST_KM,
      builtAt: new Date().toISOString(),
      contentHash: createHash("sha256")
        .update(
          JSON.stringify(
            ranked.map((f) => [f.properties.iso, f.properties.eventCount]),
          ),
        )
        .digest("hex"),
      verified: false as const,
      note: "Relative significant-quake history by country — not official PGA zoning.",
    },
    features,
  };

  const lookup = {
    version: "1.0.0",
    source: payload.properties.source,
    builtAt: payload.properties.builtAt,
    countries: ranked.map((f) => ({
      iso: f.properties.iso,
      name: f.properties.name,
      eventCount: f.properties.eventCount,
      hazardLevel: f.properties.hazardLevel,
      lat: indexed.find((r) => countryIso(r.f.properties) === f.properties.iso)
        ?.center.lat,
      lng: indexed.find((r) => countryIso(r.f.properties) === f.properties.iso)
        ?.center.lng,
    })),
  };

  mkdirSync(path.dirname(OUT_GEO), { recursive: true });
  mkdirSync(path.dirname(OUT_LOOKUP), { recursive: true });
  writeFileSync(OUT_GEO, `${JSON.stringify(payload)}\n`, "utf8");
  writeFileSync(OUT_LOOKUP, `${JSON.stringify(lookup, null, 2)}\n`, "utf8");
  console.log(`Wrote ${features.length} countries → ${OUT_GEO}`);
  console.log(`Wrote lookup → ${OUT_LOOKUP}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

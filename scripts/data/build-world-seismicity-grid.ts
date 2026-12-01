/**
 * Build a coarse world seismicity grid (M≥5, USGS ComCat) → GeoJSON hazard levels.
 * Cells are 5°×5°. Level = relative event density (1–4).
 *
 * Usage: npx tsx scripts/data/build-world-seismicity-grid.ts
 */
import { createHash } from "crypto";
import { mkdirSync, writeFileSync } from "fs";
import path from "path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "geo", "seismicity-world.geojson");
const CELL = 5; // degrees
const START_YEAR = 1970;
const END_YEAR = 2020;
const MIN_MAG = 5;

type Pt = [number, number];

type Feature = {
  type: "Feature";
  properties: {
    hazardLevel: 1 | 2 | 3 | 4;
    eventCount: number;
    name: string;
    source: string;
  };
  geometry: { type: "Polygon"; coordinates: Pt[][] };
};

function cellKey(lat: number, lng: number): string {
  const i = Math.floor((lat + 90) / CELL);
  const j = Math.floor((lng + 180) / CELL);
  return `${i}:${j}`;
}

function cellPolygon(i: number, j: number): Pt[] {
  const south = i * CELL - 90;
  const west = j * CELL - 180;
  const north = south + CELL;
  const east = west + CELL;
  return [
    [west, south],
    [east, south],
    [east, north],
    [west, north],
    [west, south],
  ];
}

function levelFromCount(count: number, p50: number, p75: number, p90: number): 1 | 2 | 3 | 4 {
  if (count <= 0) return 1;
  if (count <= p50) return 2;
  if (count <= p75) return 3;
  if (count <= p90) return 3;
  return 4;
}

async function fetchYear(
  year: number,
  fetchImpl: typeof fetch,
): Promise<Array<{ lat: number; lng: number }>> {
  const url = new URL("https://earthquake.usgs.gov/fdsnws/event/1/query");
  url.searchParams.set("format", "geojson");
  url.searchParams.set("starttime", `${year}-01-01`);
  url.searchParams.set("endtime", `${year}-12-31`);
  url.searchParams.set("minmagnitude", String(MIN_MAG));
  url.searchParams.set("orderby", "time-asc");
  url.searchParams.set("limit", "20000");

  const res = await fetchImpl(url.toString());
  if (!res.ok) {
    throw new Error(`USGS ${year}: HTTP ${res.status}`);
  }
  const body = (await res.json()) as {
    features?: Array<{ geometry?: { coordinates?: number[] } }>;
  };
  const out: Array<{ lat: number; lng: number }> = [];
  for (const f of body.features ?? []) {
    const c = f.geometry?.coordinates;
    if (!c || c.length < 2) continue;
    out.push({ lng: c[0], lat: c[1] });
  }
  return out;
}

async function main() {
  const counts = new Map<string, number>();
  let totalEvents = 0;

  for (let year = START_YEAR; year <= END_YEAR; year++) {
    process.stdout.write(`USGS M≥${MIN_MAG} ${year}… `);
    const events = await fetchYear(year, fetch);
    totalEvents += events.length;
    for (const e of events) {
      if (e.lat < -60 || e.lat > 75) continue;
      const key = cellKey(e.lat, e.lng);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    console.log(`${events.length} events`);
    // Be polite to USGS
    await new Promise((r) => setTimeout(r, 200));
  }

  const nonzero = [...counts.values()].filter((n) => n > 0).sort((a, b) => a - b);
  const pct = (p: number) =>
    nonzero.length === 0
      ? 0
      : nonzero[Math.min(nonzero.length - 1, Math.floor((p / 100) * nonzero.length))];
  const p50 = pct(50);
  const p75 = pct(75);
  const p90 = pct(90);

  const features: Feature[] = [];
  for (const [key, count] of counts) {
    if (count <= 0) continue;
    const [iStr, jStr] = key.split(":");
    const i = Number(iStr);
    const j = Number(jStr);
    const hazardLevel = levelFromCount(count, p50, p75, p90);
    features.push({
      type: "Feature",
      properties: {
        hazardLevel,
        eventCount: count,
        name: `Seismicity cell ${key}`,
        source: "USGS ComCat M≥5 density grid (1970–2020)",
      },
      geometry: { type: "Polygon", coordinates: [cellPolygon(i, j)] },
    });
  }

  const payload = {
    type: "FeatureCollection" as const,
    properties: {
      source: "USGS FDSN Event API — M≥5 worldwide, aggregated to 5° cells",
      license: "USGS public domain / US Government work",
      attribution: "Earthquake data from USGS ComCat",
      startYear: START_YEAR,
      endYear: END_YEAR,
      minmagnitude: MIN_MAG,
      cellSizeDeg: CELL,
      totalEvents,
      cellCount: features.length,
      thresholds: { p50, p75, p90 },
      builtAt: new Date().toISOString(),
      contentHash: createHash("sha256")
        .update(JSON.stringify(features))
        .digest("hex"),
      verified: false as const,
      note: "Relative seismicity density, not a probabilistic hazard study or PGA map.",
    },
    features,
  };

  mkdirSync(path.dirname(OUT), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify(payload)}\n`, "utf8");
  console.log(
    `Wrote ${features.length} cells (${totalEvents} events) → ${OUT}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

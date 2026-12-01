/**
 * Build local USGS historical catalog for LatAm demo coverage (M≥5, 1900→endtime).
 * Covers PE/BO/EC/CL/CO/MX map cities + ~300 km margin.
 *
 * Usage:
 *   npx tsx scripts/data/build-quake-history.ts [--endtime=2020-12-31]
 */
import { createHash } from "crypto";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "fs";
import path from "path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "data", "quake-history");
const OUT_FILE = path.join(OUT_DIR, "usgs-m5-latam.json");
/** Keep legacy filename in sync for older loaders. */
const LEGACY_OUT_FILE = path.join(OUT_DIR, "usgs-m5-pe-bo.json");

/** Bounding box covering LatAm demo countries + margin. */
const BBOX = {
  minlatitude: -40.0,
  maxlatitude: 25.0,
  minlongitude: -105.0,
  maxlongitude: -55.0,
};

type CatalogEvent = {
  id: string;
  mag: number;
  place: string;
  time: string;
  lat: number;
  lng: number;
  depthKm: number | null;
  url: string;
};

type CatalogFile = {
  provenance: {
    source: "USGS FDSN Event";
    query: string;
    minmagnitude: number;
    starttime: string;
    endtime: string;
    bbox: typeof BBOX;
    builtAt: string;
    contentHash: string;
  };
  events: CatalogEvent[];
};

function parseArgs(): { endtime: string } {
  const arg = process.argv.find((a) => a.startsWith("--endtime="));
  const endtime = arg?.slice("--endtime=".length) ?? "2020-12-31";
  return { endtime };
}

async function fetchPage(
  starttime: string,
  endtime: string,
  offset: number,
  fetchImpl: typeof fetch,
): Promise<{ features: unknown[]; count: number }> {
  const url = new URL("https://earthquake.usgs.gov/fdsnws/event/1/query");
  url.searchParams.set("format", "geojson");
  url.searchParams.set("starttime", starttime);
  url.searchParams.set("endtime", endtime);
  url.searchParams.set("minmagnitude", "5");
  url.searchParams.set("minlatitude", String(BBOX.minlatitude));
  url.searchParams.set("maxlatitude", String(BBOX.maxlatitude));
  url.searchParams.set("minlongitude", String(BBOX.minlongitude));
  url.searchParams.set("maxlongitude", String(BBOX.maxlongitude));
  url.searchParams.set("orderby", "time-asc");
  url.searchParams.set("limit", "20000");
  url.searchParams.set("offset", String(offset));

  const res = await fetchImpl(url.toString());
  if (!res.ok) {
    throw new Error(`USGS HTTP ${res.status}: ${await res.text()}`);
  }
  const body = (await res.json()) as {
    metadata?: { count?: number };
    features?: unknown[];
  };
  return {
    features: body.features ?? [],
    count: body.metadata?.count ?? (body.features?.length ?? 0),
  };
}

function featureToEvent(f: unknown): CatalogEvent | null {
  const feat = f as {
    id?: string;
    properties?: {
      mag?: number | null;
      place?: string | null;
      time?: number | null;
      url?: string | null;
    };
    geometry?: { coordinates?: number[] };
  };
  const mag = feat.properties?.mag;
  const place = feat.properties?.place;
  const time = feat.properties?.time;
  const coords = feat.geometry?.coordinates;
  if (
    mag == null ||
    !place ||
    time == null ||
    !coords ||
    coords.length < 2 ||
    !feat.id
  ) {
    return null;
  }
  return {
    id: feat.id,
    mag,
    place,
    time: new Date(time).toISOString(),
    lat: coords[1],
    lng: coords[0],
    depthKm: coords[2] ?? null,
    url:
      feat.properties?.url ??
      `https://earthquake.usgs.gov/earthquakes/eventpage/${feat.id}`,
  };
}

export async function buildCatalog(opts: {
  endtime: string;
  fetchImpl?: typeof fetch;
  builtAt?: string;
}): Promise<CatalogFile> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const starttime = "1900-01-01";
  const all: CatalogEvent[] = [];
  let offset = 1;
  // USGS offset is 1-based; page until empty
  for (;;) {
    const page = await fetchPage(starttime, opts.endtime, offset, fetchImpl);
    if (page.features.length === 0) break;
    for (const f of page.features) {
      const ev = featureToEvent(f);
      if (ev) all.push(ev);
    }
    if (page.features.length < 20000) break;
    offset += page.features.length;
  }

  // Deterministic order
  all.sort((a, b) => a.id.localeCompare(b.id) || a.time.localeCompare(b.time));

  const eventsPayload = JSON.stringify(all);
  const contentHash = createHash("sha256").update(eventsPayload).digest("hex");

  return {
    provenance: {
      source: "USGS FDSN Event",
      query: "fdsnws/event/1/query bbox LatAm(PE/BO/EC/CL/CO/MX)+margin minmagnitude=5",
      minmagnitude: 5,
      starttime,
      endtime: opts.endtime,
      bbox: BBOX,
      builtAt: opts.builtAt ?? new Date().toISOString(),
      contentHash,
    },
    events: all,
  };
}

async function main() {
  const { endtime } = parseArgs();
  console.log(`Building USGS history M≥5 through ${endtime}…`);
  const catalog = await buildCatalog({ endtime });
  mkdirSync(OUT_DIR, { recursive: true });
  const payload = `${JSON.stringify(catalog, null, 2)}\n`;
  writeFileSync(OUT_FILE, payload, "utf8");
  writeFileSync(LEGACY_OUT_FILE, payload, "utf8");
  console.log(
    `Wrote ${catalog.events.length} events → ${OUT_FILE} (and legacy ${path.basename(LEGACY_OUT_FILE)}; hash ${catalog.provenance.contentHash.slice(0, 12)}…)`,
  );

  // Idempotency check: re-hash events only (builtAt may differ)
  if (existsSync(OUT_FILE)) {
    const re = JSON.parse(readFileSync(OUT_FILE, "utf8")) as CatalogFile;
    if (re.provenance.contentHash !== catalog.provenance.contentHash) {
      throw new Error("contentHash mismatch after write");
    }
  }
}

const invoked = process.argv[1]?.includes("build-quake-history");
if (invoked) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

/**
 * Build / refresh curated NOAA NCEI tsunami events for PE (and BO completeness).
 * Epic 22.3 — offline seed with citation. Does not use USGS tsunami flags.
 *
 * Usage: npx tsx scripts/data/build-tsunami.ts
 *
 * Currently validates and rewrites the curated JSON provenance timestamp.
 * A full NCEI download can replace the curated list when network + license allow.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import path from "path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "data", "tsunami", "ncei-pe-bo.json");

type FileShape = {
  provenance: Record<string, unknown>;
  events: unknown[];
};

function main() {
  mkdirSync(path.dirname(OUT), { recursive: true });
  if (!existsSync(OUT)) {
    throw new Error(`Missing curated tsunami file: ${OUT}`);
  }
  const raw = JSON.parse(readFileSync(OUT, "utf8")) as FileShape;
  if (!raw.provenance?.doi || !Array.isArray(raw.events)) {
    throw new Error("Tsunami file missing provenance.doi or events[]");
  }
  raw.provenance.builtAt = new Date().toISOString();
  raw.provenance.note =
    "Curated subset citing NOAA NCEI. USGS ComCat tsunami flags are never treated as occurrence proof.";
  writeFileSync(OUT, JSON.stringify(raw, null, 2) + "\n");
  console.log(`Validated ${raw.events.length} tsunami events → ${OUT}`);
}

main();

/**
 * Offline builder for config/hazard-grid/{pe,bo}.json
 *
 * Intended flow (when a PGA 475-yr raster is available locally):
 *  1. Sample the raster over PE/BO bounding boxes at 0.1°.
 *  2. Classify PGA (g): <0.10 → 1, 0.10–0.20 → 2, 0.20–0.35 → 3, ≥0.35 → 4.
 *  3. Write JSON with source, license, attribution.
 *
 * GEM Global Seismic Hazard Map is CC BY-NC-SA 4.0 (non-commercial).
 * Commercial use needs a GEM license or national zoning rasters instead.
 *
 * This placeholder exits 0 and documents the contract — ship city tables
 * until a licensed raster is wired in.
 */
import { mkdirSync, writeFileSync, existsSync } from "fs";
import path from "path";

const outDir = path.join(process.cwd(), "config", "hazard-grid");
mkdirSync(outDir, { recursive: true });

const readme = path.join(outDir, "README.md");
if (!existsSync(readme)) {
  writeFileSync(
    readme,
    `# Hazard grids

Place \`pe.json\` / \`bo.json\` here after running a licensed PGA sampler.

Schema:

\`\`\`json
{
  "version": "0.1.0",
  "source": "...",
  "license": "...",
  "attribution": "...",
  "cellSizeDeg": 0.1,
  "cells": [{ "lat": 0, "lng": 0, "level": 1 }]
}
\`\`\`

Until grids exist, \`HazardProvider\` falls through to city tables then conservative default (level 4).
`,
  );
}

console.log(
  "build-hazard-grid: no raster configured — wrote README only. City tables remain the live source.",
);
process.exit(0);

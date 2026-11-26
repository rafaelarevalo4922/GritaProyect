import { z } from "zod";
import { readFileSync, existsSync, readdirSync } from "fs";
import path from "path";
import { createHash } from "crypto";

/** Resolve app root (grieta/). Prefer cwd when running via npm scripts/tests. */
export function appRoot(): string {
  const cwd = process.cwd();
  if (existsSync(path.join(cwd, "config", "countries"))) return cwd;
  return path.resolve(cwd, "../..");
}

const nearbySchema = z.object({
  lat: z.number(),
  lng: z.number(),
  radiusKm: z.number().positive().default(300),
  minMag: z.number().default(5.5),
});

const hazardSchema = z.object({
  lat: z.number(),
  lng: z.number(),
});

const explainSchema = z.object({
  ruleId: z.string().min(1),
});

const areaSchema = z.object({
  city: z.string().min(1),
});

export const TOOL_DEFS = [
  {
    name: "nearby_earthquakes",
    description:
      "List recent strong earthquakes near a point (USGS FDSN; uses Grieta adapter logic).",
    inputSchema: {
      type: "object",
      properties: {
        lat: { type: "number" },
        lng: { type: "number" },
        radiusKm: { type: "number" },
        minMag: { type: "number" },
      },
      required: ["lat", "lng"],
    },
  },
  {
    name: "hazard_level",
    description:
      "Resolve seismic hazard level 1–4 for a lat/lng via Grieta HazardProvider chain.",
    inputSchema: {
      type: "object",
      properties: {
        lat: { type: "number" },
        lng: { type: "number" },
      },
      required: ["lat", "lng"],
    },
  },
  {
    name: "explain_rule",
    description: "Explain a screening rule card by id (from .kiro/specs/rules).",
    inputSchema: {
      type: "object",
      properties: {
        ruleId: { type: "string" },
      },
      required: ["ruleId"],
    },
  },
  {
    name: "area_summary",
    description:
      "Aggregated vulnerability for a city (k ≥ 5 cells only). Read-only summary.",
    inputSchema: {
      type: "object",
      properties: {
        city: { type: "string" },
      },
      required: ["city"],
    },
  },
] as const;

function loadCountryCities(): Array<{
  name: string;
  hazardLevel: number;
  lat: number;
  lng: number;
  countryCode: string;
}> {
  const dir = path.join(appRoot(), "config", "countries");
  const out: Array<{
    name: string;
    hazardLevel: number;
    lat: number;
    lng: number;
    countryCode: string;
  }> = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const raw = JSON.parse(readFileSync(path.join(dir, file), "utf8")) as {
      countryCode: string;
      cities: Record<
        string,
        { hazardLevel: number; lat: number; lng: number }
      >;
    };
    for (const [name, info] of Object.entries(raw.cities)) {
      out.push({ name, ...info, countryCode: raw.countryCode });
    }
  }
  return out;
}

function approxKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = Math.PI / 180;
  const x =
    (b.lng - a.lng) * toRad * Math.cos(((a.lat + b.lat) / 2) * toRad);
  const y = (b.lat - a.lat) * toRad;
  return (Math.sqrt(x * x + y * y) * 6_371_000) / 1000;
}

export async function callTool(
  name: string,
  args: unknown,
): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  switch (name) {
    case "nearby_earthquakes": {
      const input = nearbySchema.parse(args);
      // Prefer live USGS; on failure return empty list (same as app adapter).
      try {
        const url = new URL(
          "https://earthquake.usgs.gov/fdsnws/event/1/query",
        );
        url.searchParams.set("format", "geojson");
        url.searchParams.set("latitude", String(input.lat));
        url.searchParams.set("longitude", String(input.lng));
        url.searchParams.set("maxradiuskm", String(input.radiusKm));
        url.searchParams.set("minmagnitude", String(input.minMag));
        url.searchParams.set("orderby", "magnitude");
        url.searchParams.set("limit", "5");
        const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
        if (!res.ok) throw new Error(`USGS ${res.status}`);
        const body = (await res.json()) as {
          features?: Array<{
            properties?: { mag?: number; place?: string; time?: number };
            geometry?: { coordinates?: number[] };
          }>;
        };
        const events = (body.features ?? [])
          .map((f) => {
            const mag = f.properties?.mag;
            const place = f.properties?.place;
            const time = f.properties?.time;
            const coords = f.geometry?.coordinates;
            if (mag == null || !place || time == null || !coords) return null;
            return {
              mag,
              place,
              date: new Date(time).toISOString().slice(0, 10),
              distanceKm: Math.round(
                approxKm(
                  { lat: input.lat, lng: input.lng },
                  { lat: coords[1], lng: coords[0] },
                ) * 10,
              ) / 10,
            };
          })
          .filter(Boolean);
        return {
          content: [{ type: "text", text: JSON.stringify({ ok: true, events }, null, 2) }],
        };
      } catch (err) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                ok: true,
                events: [],
                note: err instanceof Error ? err.message : "USGS unavailable",
              }),
            },
          ],
        };
      }
    }
    case "hazard_level": {
      const input = hazardSchema.parse(args);
      const cities = loadCountryCities();
      let best: (typeof cities)[number] & { dist: number } | null = null;
      for (const c of cities) {
        const dist = approxKm(
          { lat: input.lat, lng: input.lng },
          { lat: c.lat, lng: c.lng },
        );
        if (dist > 35) continue;
        if (!best || dist < best.dist) best = { ...c, dist };
      }
      if (best) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                ok: true,
                level: best.hazardLevel,
                source: "city_table",
                city: best.name,
                countryCode: best.countryCode,
                attribution: "National zoning table (placeholder)",
              }),
            },
          ],
        };
      }
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              ok: true,
              level: 4,
              source: "conservative_default",
              attribution: "Outside mapped coverage",
            }),
          },
        ],
      };
    }
    case "explain_rule": {
      const input = explainSchema.parse(args);
      const file = path.join(
        appRoot(),
        ".kiro",
        "specs",
        "rules",
        `${input.ruleId}.md`,
      );
      if (!existsSync(file)) {
        // Try combo_ prefix / search by filename contains
        const dir = path.join(appRoot(), ".kiro", "specs", "rules");
        const hit = readdirSync(dir).find(
          (f) => f === `${input.ruleId}.md` || f.includes(input.ruleId),
        );
        if (!hit) {
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({ ok: false, error: "Rule not found" }),
              },
            ],
          };
        }
        const raw = readFileSync(path.join(dir, hit), "utf8");
        return {
          content: [{ type: "text", text: raw }],
        };
      }
      return {
        content: [{ type: "text", text: readFileSync(file, "utf8") }],
      };
    }
    case "area_summary": {
      const input = areaSchema.parse(args);
      const { expandSeedHomes } = await import(
        "../../../src/lib/seed/map-homes"
      );
      const homes = expandSeedHomes().filter(
        (h) => h.city.toLowerCase() === input.city.toLowerCase(),
      );
      if (homes.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ ok: false, error: "Unknown city" }),
            },
          ],
        };
      }
      const byCell = new Map<
        string,
        { total: number; red: number; yellow: number; green: number }
      >();
      for (const h of homes) {
        const row = byCell.get(h.gridCellId) ?? {
          total: 0,
          red: 0,
          yellow: 0,
          green: 0,
        };
        row.total += 1;
        if (h.level === "red") row.red += 1;
        else if (h.level === "yellow") row.yellow += 1;
        else row.green += 1;
        byCell.set(h.gridCellId, row);
      }
      const cells = [...byCell.entries()].filter(([, v]) => v.total >= 5);
      const summary = {
        ok: true,
        city: input.city,
        cellCount: cells.length,
        homes: cells.reduce((n, [, v]) => n + v.total, 0),
        redHomes: cells.reduce((n, [, v]) => n + v.red, 0),
        yellowHomes: cells.reduce((n, [, v]) => n + v.yellow, 0),
        kAnonymity: 5,
        note: "Aggregated only; no assessment ids or exact addresses",
        fingerprint: createHash("sha256")
          .update(cells.map(([id]) => id).join("|"))
          .digest("hex")
          .slice(0, 12),
      };
      return {
        content: [{ type: "text", text: JSON.stringify(summary, null, 2) }],
      };
    }
    default:
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ ok: false, error: `Unknown tool ${name}` }),
          },
        ],
      };
  }
}

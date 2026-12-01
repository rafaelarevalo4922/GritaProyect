import { NextResponse } from "next/server";
import type { Level, Typology } from "@/domain/types";
import {
  CITY_HAZARD_LEVEL,
  getDemoCells,
  hazardGeoForCity,
  listMapCities,
} from "@/lib/map/demo-cells";
import { filterRpcCells, mapRpcCell, type RpcCell } from "@/lib/map/from-rpc";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const runtime = "nodejs";

const LEVELS = new Set<Level>(["green", "yellow", "red"]);
const TYPOLOGIES = new Set<Typology>([
  "adobe",
  "unreinforced_masonry",
  "confined_masonry",
  "rc_frame_infill",
  "light_frame",
  "unknown",
]);

/**
 * Aggregated vulnerability cells (k ≥ 5). Prefers live RPC; falls back to
 * demo seed cells so landing / map always show colored cells.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const cityParam = (url.searchParams.get("city") ?? "all").toLowerCase();
  const levelRaw = url.searchParams.get("level");
  const typologyRaw = url.searchParams.get("typology");
  // Map demo always includes EC + extended LatAm sample cities (Sample data).
  const cities = listMapCities({
    includeEC: true,
    includeExtended: true,
    includeAll: true,
  });
  const cityMeta = cities.find((c) => c.id === cityParam);
  if (!cityMeta) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", message: "Unknown city" },
      { status: 400 },
    );
  }

  let level: Level | undefined;
  if (levelRaw) {
    if (!LEVELS.has(levelRaw as Level)) {
      return NextResponse.json(
        { ok: false, code: "VALIDATION", message: "Invalid level" },
        { status: 400 },
      );
    }
    level = levelRaw as Level;
  }

  let typology: Typology | undefined;
  if (typologyRaw) {
    if (!TYPOLOGIES.has(typologyRaw as Typology)) {
      return NextResponse.json(
        { ok: false, code: "VALIDATION", message: "Invalid typology" },
        { status: 400 },
      );
    }
    typology = typologyRaw as Typology;
  }

  let cells: ReturnType<typeof mapRpcCell>[] = [];
  let isDemo = false;

  if (cityParam !== "all" && isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("vulnerability_cells", {
      p_city: cityMeta.name,
      p_level: level ?? null,
      p_typology: typology ?? null,
    });
    if (!error && data) {
      cells = filterRpcCells(
        (data as RpcCell[]).map(mapRpcCell),
        { level, typology },
      );
    }
  }

  if (cells.length === 0) {
    isDemo = true;
    cells = getDemoCells({
      city: cityParam,
      level,
      typology,
      includeEC: true,
      includeExtended: true,
    });
  }

  return NextResponse.json(
    {
      ok: true,
      city: cityParam,
      isDemo,
      hazardGeo: hazardGeoForCity(cityMeta.id, cityMeta.countryCode),
      hazardLevel: CITY_HAZARD_LEVEL[cityParam] ?? null,
      cities: cities.map((c) => ({
        id: c.id,
        name: c.name,
        countryCode: c.countryCode,
        center: c.center,
        zoom: c.zoom,
      })),
      cells: cells.map((c) => ({
        gridCellId: c.gridCellId,
        centerLat: c.centerLat,
        centerLng: c.centerLng,
        totalCount: c.totalCount,
        greenCount: c.greenCount,
        yellowCount: c.yellowCount,
        redCount: c.redCount,
        topTypologies: c.topTypologies,
        elevatedShare: Math.round(c.elevatedShare * 1000) / 1000,
      })),
    },
    {
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=60",
      },
    },
  );
}

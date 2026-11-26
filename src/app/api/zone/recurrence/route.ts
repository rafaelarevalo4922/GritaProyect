import { NextResponse } from "next/server";
import type { HazardSource } from "@/domain/types";
import { zoneRecurrenceAt } from "@/lib/seismic/recurrence";

export const runtime = "nodejs";

const HAZARD_SOURCES: HazardSource[] = [
  "grid",
  "city_table",
  "country_zone",
  "conservative_default",
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const hazardRaw = searchParams.get("hazardSource") ?? "city_table";

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", message: "lat and lng required" },
      { status: 400 },
    );
  }

  const hazardSource = HAZARD_SOURCES.includes(hazardRaw as HazardSource)
    ? (hazardRaw as HazardSource)
    : "city_table";

  const recurrence = zoneRecurrenceAt(lat, lng, hazardSource);
  if (!recurrence) {
    return NextResponse.json(
      { ok: false, code: "NO_CATALOG", message: "Local quake catalog unavailable" },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true, recurrence });
}

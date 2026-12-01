import { NextResponse } from "next/server";
import { zoneHistoryAtWithLiveFallback } from "@/lib/seismic/zone-history";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", message: "lat and lng required" },
      { status: 400 },
    );
  }

  const bundle = await zoneHistoryAtWithLiveFallback(lat, lng);
  if (!bundle) {
    return NextResponse.json(
      {
        ok: false,
        code: "NO_CATALOG",
        message: "Quake catalog unavailable (local and live USGS)",
      },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true, ...bundle });
}

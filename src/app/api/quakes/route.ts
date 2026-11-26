import { NextResponse } from "next/server";
import { fetchNearbyQuakes } from "@/lib/seismic/usgs";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION",
        message: "lat and lng are required numbers",
      },
      { status: 400 },
    );
  }

  const events = await fetchNearbyQuakes(lat, lng);
  return NextResponse.json({ ok: true, events });
}

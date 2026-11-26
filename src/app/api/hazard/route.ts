import { NextResponse } from "next/server";
import { getHazardProvider } from "@/lib/seismic/hazard";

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

  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", message: "lat/lng out of range" },
      { status: 400 },
    );
  }

  const result = getHazardProvider().resolve(lat, lng);
  return NextResponse.json({ ok: true, ...result });
}

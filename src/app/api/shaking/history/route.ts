import { NextResponse } from "next/server";
import { historicalShakingAt } from "@/lib/seismic/historical-shaking";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const city = searchParams.get("city") ?? undefined;
  const countryCode = searchParams.get("countryCode") ?? undefined;

  if ((!Number.isFinite(lat) || !Number.isFinite(lng)) && !city) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION",
        message: "lat/lng or city required",
      },
      { status: 400 },
    );
  }

  const hit = historicalShakingAt(
    Number.isFinite(lat) ? lat : 0,
    Number.isFinite(lng) ? lng : 0,
    { city, countryCode },
  );

  return NextResponse.json({ ok: true, shaking: hit });
}

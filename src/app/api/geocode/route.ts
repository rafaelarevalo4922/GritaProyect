import { NextResponse } from "next/server";
import {
  GeocodeError,
  reverseNominatim,
  searchNominatim,
} from "@/lib/geo/nominatim";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const locale = searchParams.get("locale") ?? "es";
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const q = searchParams.get("q") ?? "";

  try {
    // Reverse: pin → place label (city / street / country)
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      const place = await reverseNominatim(lat, lng, locale);
      return NextResponse.json({ ok: true, place });
    }

    // Forward: query → suggestions
    const results = await searchNominatim(q, locale);
    return NextResponse.json({ ok: true, results });
  } catch (err) {
    if (err instanceof GeocodeError) {
      const status =
        err.code === "VALIDATION"
          ? 400
          : err.code === "RATE_LIMITED"
            ? 429
            : 502;
      return NextResponse.json(
        { ok: false, code: err.code, message: err.message },
        { status },
      );
    }
    return NextResponse.json(
      {
        ok: false,
        code: "UPSTREAM_UNAVAILABLE",
        message: "Geocoding failed",
      },
      { status: 502 },
    );
  }
}

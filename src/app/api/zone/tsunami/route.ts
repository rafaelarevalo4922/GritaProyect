import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import path from "path";
import { countryConfigSchema } from "@/lib/config/schemas";
import { tsunamiSectionAt } from "@/lib/seismic/tsunami";

export const runtime = "nodejs";

function loadCountry(code: string) {
  const file = path.join(
    process.cwd(),
    "config",
    "countries",
    `${code.toLowerCase()}.json`,
  );
  try {
    const raw = JSON.parse(readFileSync(file, "utf8"));
    const parsed = countryConfigSchema.safeParse(raw);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const countryCode = (searchParams.get("countryCode") ?? "PE").toUpperCase();

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", message: "lat and lng required" },
      { status: 400 },
    );
  }

  const country = loadCountry(countryCode);
  if (!country) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", message: "Unknown country" },
      { status: 400 },
    );
  }

  const coastalKm = country.coastalKm ?? 5;
  const tsunamiInfoUrl = country.tsunamiInfoUrl ?? country.civilDefenseUrl;

  const section = tsunamiSectionAt(lat, lng, {
    countryCode,
    coastalKm,
    tsunamiInfoUrl,
  });

  return NextResponse.json({
    ok: true,
    tsunami: section,
    note: "USGS ComCat tsunami flags are never used as occurrence proof.",
  });
}

import { NextResponse } from "next/server";
import type { Level } from "@/domain/types";
import { scenarioImpactAt } from "@/lib/seismic/scenario-impact";

export const runtime = "nodejs";

const LEVELS = new Set<Level>(["green", "yellow", "red"]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const homeLevel = (searchParams.get("level") ?? "yellow") as Level;
  const city = searchParams.get("city") ?? undefined;
  const countryCode = searchParams.get("countryCode") ?? undefined;
  const locale = (searchParams.get("locale") === "en" ? "en" : "es") as
    | "es"
    | "en";
  const reasons = (searchParams.get("reasons") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", message: "lat and lng required" },
      { status: 400 },
    );
  }
  if (!LEVELS.has(homeLevel)) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", message: "invalid level" },
      { status: 400 },
    );
  }

  const scenario = scenarioImpactAt({
    lat,
    lng,
    homeLevel,
    reasonCodes: reasons,
    city,
    countryCode,
    locale,
  });

  return NextResponse.json({ ok: true, scenario });
}

import { NextResponse } from "next/server";
import { createCrackAnalyzer, usesRealVisionBytes } from "@/lib/ai";
import { toAnalyzeResponse } from "@/lib/ai/schema";
import { hasGpsExif } from "@/lib/images/exif";
import { getSharedStore, StoreUnavailableError } from "@/lib/store";

export const runtime = "nodejs";

/**
 * Analyze crack photos. Accepts multipart `file`, or a Storage `path`
 * after the client uploaded an EXIF-stripped JPEG.
 * Adapter failures return ok:false so the client can use the manual path.
 */
export async function POST(request: Request) {
  try {
    const store = await getSharedStore();
    const allowed = await store.hitRateLimit("ai:analyze", 3600, 40);
    if (!allowed) {
      return NextResponse.json(
        { ok: false, reason: "RATE_LIMITED" },
        { status: 429 },
      );
    }
  } catch (err) {
    if (err instanceof StoreUnavailableError) {
      return NextResponse.json(
        { ok: false, reason: "STORE_UNAVAILABLE" },
        { status: 503 },
      );
    }
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    const fixtureHint = String(form.get("fixtureHint") ?? "");

    if (!file || typeof file !== "object" || !("arrayBuffer" in file)) {
      if (fixtureHint) {
        const analyzer = createCrackAnalyzer({ forceMock: true });
        const raw = await analyzer.analyze([
          { bytes: new TextEncoder().encode(fixtureHint), mimeType: "text/plain" },
        ]);
        return NextResponse.json(toAnalyzeResponse(raw));
      }
      return NextResponse.json(
        { ok: false, reason: "VALIDATION" },
        { status: 400 },
      );
    }

    const bytes = new Uint8Array(await (file as File).arrayBuffer());
    if (hasGpsExif(bytes)) {
      return NextResponse.json(
        { ok: false, reason: "GPS_EXIF", message: "Image still contains GPS EXIF" },
        { status: 400 },
      );
    }

    const analyzer = createCrackAnalyzer();
    const mime = (file as File).type || "image/jpeg";
    const analyzeBytes = usesRealVisionBytes()
      ? bytes
      : new TextEncoder().encode(fixtureHint || "default");

    const raw = await Promise.race([
      analyzer.analyze([{ bytes: analyzeBytes, mimeType: mime }]),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("timeout")), 30_000),
      ),
    ]);

    return NextResponse.json(toAnalyzeResponse(raw));
  } catch {
    // Fail closed to manual confirmation path — never invent a width band.
    return NextResponse.json({ ok: false, reason: "UPSTREAM_UNAVAILABLE" });
  }
}

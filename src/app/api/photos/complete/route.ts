import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { hasGpsExif } from "@/lib/images/exif";
import { isOwnedPhotoPath } from "@/lib/data/photos";
import type { Json } from "@/lib/supabase/database.types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, code: "STORE_UNAVAILABLE" },
      { status: 503 },
    );
  }
  try {
    const body = (await request.json()) as {
      findingId?: string;
      path?: string;
      kind?: "close" | "context";
      quality?: Json;
    };
    if (!body.findingId || !body.path) {
      return NextResponse.json(
        { ok: false, code: "VALIDATION" },
        { status: 400 },
      );
    }
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      return NextResponse.json(
        { ok: false, code: "UNAUTHENTICATED" },
        { status: 401 },
      );
    }
    if (!isOwnedPhotoPath(auth.user.id, body.path)) {
      return NextResponse.json({ ok: false, code: "FORBIDDEN" }, { status: 403 });
    }

    const { data: file, error: downError } = await supabase.storage
      .from("photos")
      .download(body.path);
    if (downError || !file) {
      return NextResponse.json(
        { ok: false, code: "NOT_FOUND", message: "Object missing" },
        { status: 404 },
      );
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (hasGpsExif(bytes)) {
      await supabase.storage.from("photos").remove([body.path]);
      return NextResponse.json(
        { ok: false, code: "GPS_EXIF", message: "Image still contains GPS EXIF" },
        { status: 400 },
      );
    }

    const { data: row, error } = await supabase
      .from("crack_photos")
      .insert({
        finding_id: body.findingId,
        path: body.path,
        kind: body.kind ?? "close",
        quality: body.quality ?? null,
      })
      .select("id, path")
      .single();
    if (error || !row) {
      return NextResponse.json(
        { ok: false, code: "VALIDATION", message: error?.message },
        { status: 400 },
      );
    }
    return NextResponse.json({ ok: true, photo: row });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        code: "UPSTREAM_UNAVAILABLE",
        message: err instanceof Error ? err.message : "complete failed",
      },
      { status: 500 },
    );
  }
}

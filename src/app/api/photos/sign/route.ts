import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { photoObjectPath } from "@/lib/data/photos";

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
      assessmentId?: string;
      findingId?: string;
      kind?: "close" | "context";
      n?: number;
    };
    if (!body.assessmentId || !body.findingId) {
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

    const { data: finding } = await supabase
      .from("crack_findings")
      .select("id, assessment_id")
      .eq("id", body.findingId)
      .maybeSingle();

    if (!finding) {
      const { error } = await supabase.from("crack_findings").insert({
        id: body.findingId,
        assessment_id: body.assessmentId,
        label: "crack",
      });
      if (error) {
        return NextResponse.json(
          { ok: false, code: "VALIDATION", message: error.message },
          { status: 400 },
        );
      }
    }

    const n = body.n ?? 1;
    const path = photoObjectPath(
      auth.user.id,
      body.assessmentId,
      body.findingId,
      n,
    );
    const { data, error } = await supabase.storage
      .from("photos")
      .createSignedUploadUrl(path);
    if (error || !data) {
      return NextResponse.json(
        { ok: false, code: "UPSTREAM_UNAVAILABLE", message: error?.message },
        { status: 502 },
      );
    }
    return NextResponse.json({
      ok: true,
      path,
      token: data.token,
      signedUrl: data.signedUrl,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        code: "UPSTREAM_UNAVAILABLE",
        message: err instanceof Error ? err.message : "sign failed",
      },
      { status: 500 },
    );
  }
}

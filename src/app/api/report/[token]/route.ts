import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { payloadFromSharedRow } from "@/lib/report/share";

export const runtime = "nodejs";

type Params = { params: Promise<{ token: string }> };

export async function GET(_request: Request, { params }: Params) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, code: "STORE_UNAVAILABLE" },
      { status: 503 },
    );
  }
  const { token } = await params;
  const decoded = decodeURIComponent(token);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_shared_report", {
    p_token: decoded,
  });
  if (error) {
    return NextResponse.json(
      { ok: false, code: "UPSTREAM_UNAVAILABLE" },
      { status: 502 },
    );
  }
  const payload = payloadFromSharedRow(
    (data ?? null) as unknown as Parameters<typeof payloadFromSharedRow>[0],
  );
  if (!payload) {
    return NextResponse.json(
      { ok: false, code: "NOT_FOUND", message: "Invalid token" },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true, report: payload });
}

export async function DELETE(_request: Request, { params }: Params) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, code: "STORE_UNAVAILABLE" },
      { status: 503 },
    );
  }
  const { token } = await params;
  const supabase = await createClient();
  const { error } = await supabase
    .from("report_shares")
    .update({ revoked_at: new Date().toISOString() })
    .eq("token", decodeURIComponent(token));
  if (error) {
    return NextResponse.json(
      { ok: false, code: "UPSTREAM_UNAVAILABLE" },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true });
}

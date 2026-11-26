import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { ReportDocument } from "@/lib/pdf/report-document";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { payloadFromSharedRow } from "@/lib/report/share";
import { getSharedStore, StoreUnavailableError } from "@/lib/store";

export const runtime = "nodejs";

type Params = { params: Promise<{ token: string }> };

export async function GET(request: Request, { params }: Params) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, code: "STORE_UNAVAILABLE" },
      { status: 503 },
    );
  }

  try {
    const store = await getSharedStore();
    const ip = request.headers.get("x-forwarded-for") ?? "local";
    const allowed = await store.hitRateLimit(`pdf:${ip}`, 60, 10);
    if (!allowed) {
      return NextResponse.json(
        { ok: false, code: "RATE_LIMITED" },
        { status: 429 },
      );
    }
  } catch (err) {
    if (err instanceof StoreUnavailableError) {
      return NextResponse.json(
        { ok: false, code: "STORE_UNAVAILABLE" },
        { status: 503 },
      );
    }
  }

  const { token } = await params;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_shared_report", {
    p_token: decodeURIComponent(token),
  });
  const report = payloadFromSharedRow(
    (data ?? null) as unknown as Parameters<typeof payloadFromSharedRow>[0],
  );
  if (!report) {
    return NextResponse.json({ ok: false, code: "NOT_FOUND" }, { status: 404 });
  }

  const buffer = await renderToBuffer(
    ReportDocument({
      report,
      title: "Pre-diagnosis report",
      disclaimer:
        "This report is a rapid visual screening. It does not replace a structural engineer assessment.",
    }),
  );

  if (buffer.byteLength > 2 * 1024 * 1024) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", message: "PDF too large" },
      { status: 500 },
    );
  }

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="grieta-report.pdf"',
    },
  });
}

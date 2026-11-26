import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/** Keep-alive + readiness. Daily cron hits this so free-tier DB does not pause. */
export async function GET() {
  const started = Date.now();
  let db: "ok" | "skipped" | "error" = "skipped";
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.from("professionals").select("id").limit(1);
      db = error ? "error" : "ok";
    } catch {
      db = "error";
    }
  }
  const status = db === "error" ? 503 : 200;
  return NextResponse.json(
    {
      ok: db !== "error",
      db,
      uptimePlan: "cron:/api/health daily until 2027-01-29",
      ms: Date.now() - started,
    },
    { status },
  );
}

import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { cloneDemoTemplate, resetDemoClones } from "@/lib/data/demo-clone";

export const runtime = "nodejs";

export async function POST() {
  if (isSupabaseConfigured()) {
    try {
      await resetDemoClones();
      const cloned = await cloneDemoTemplate("lima");
      return NextResponse.json({
        ok: true,
        assessmentId: cloned.assessmentId,
      });
    } catch (err) {
      return NextResponse.json(
        {
          ok: false,
          message: err instanceof Error ? err.message : "Reset failed",
        },
        { status: 500 },
      );
    }
  }
  return NextResponse.json({
    ok: true,
    message: "Clear client demo state and reload templates.",
  });
}

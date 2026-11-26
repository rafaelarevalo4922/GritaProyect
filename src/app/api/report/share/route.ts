import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { completeAssessment } from "@/lib/data/assessments";
import { randomShareToken } from "@/lib/report/share";
import type { Diagnosis } from "@/domain/types";
import type { Json } from "@/lib/supabase/database.types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, code: "STORE_UNAVAILABLE", message: "Sharing needs a live database" },
      { status: 503 },
    );
  }
  try {
    const body = (await request.json()) as {
      diagnosis?: Diagnosis;
      assessmentId?: string;
    };
    if (!body.diagnosis?.level || body.diagnosis.riskIndex == null) {
      return NextResponse.json(
        { ok: false, code: "VALIDATION", message: "Missing diagnosis" },
        { status: 400 },
      );
    }
    if (!body.assessmentId) {
      return NextResponse.json(
        { ok: false, code: "VALIDATION", message: "assessmentId required" },
        { status: 400 },
      );
    }

    await completeAssessment(body.assessmentId, {
      diagnosis: body.diagnosis as unknown as Json,
      level: body.diagnosis.level,
      riskIndex: body.diagnosis.riskIndex,
      configVersion: body.diagnosis.configVersion,
    });

    const supabase = await createClient();
    const token = randomShareToken();
    const { error } = await supabase.from("report_shares").insert({
      assessment_id: body.assessmentId,
      token,
    });
    if (error) {
      return NextResponse.json(
        { ok: false, code: "VALIDATION", message: error.message },
        { status: 400 },
      );
    }
    return NextResponse.json({ ok: true, token });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Share failed";
    const status = message === "UNAUTHENTICATED" ? 401 : 500;
    return NextResponse.json(
      { ok: false, code: "UPSTREAM_UNAVAILABLE", message },
      { status },
    );
  }
}

import { NextResponse } from "next/server";
import { assessmentInputSchema } from "@/domain/schemas";
import { diagnose } from "@/domain/scoring/diagnose";
import type { AssessmentInput } from "@/domain/types";
import { loadEngineConfig } from "@/lib/config/load";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = assessmentInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          code: "VALIDATION",
          message: parsed.error.issues[0]?.message ?? "Invalid input",
        },
        { status: 400 },
      );
    }

    const config = loadEngineConfig();
    const diagnosis = diagnose(parsed.data as AssessmentInput, config);

    const assessmentId =
      typeof body === "object" && body && "assessmentId" in body
        ? String((body as { assessmentId?: string }).assessmentId ?? "")
        : "";
    if (assessmentId) {
      try {
        const { completeAssessment } = await import("@/lib/data/assessments");
        await completeAssessment(assessmentId, {
          diagnosis: diagnosis as unknown as import("@/lib/supabase/database.types").Json,
          level: diagnosis.level,
          riskIndex: diagnosis.riskIndex,
          configVersion: diagnosis.configVersion,
        });
      } catch {
        // Offline / unauthenticated scoring still returns the diagnosis.
      }
    }

    return NextResponse.json({ ok: true, diagnosis, assessmentId: assessmentId || null });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        code: "UPSTREAM_UNAVAILABLE",
        message: err instanceof Error ? err.message : "Scoring failed",
      },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import {
  DEMO_TEMPLATES,
  type DemoTemplateId,
} from "@/lib/demo/templates";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { cloneDemoTemplate } from "@/lib/data/demo-clone";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      template?: string;
    };
    const id = (body.template ?? "lima") as DemoTemplateId;
    const template = DEMO_TEMPLATES[id];
    if (!template) {
      return NextResponse.json(
        { ok: false, code: "VALIDATION", message: "Unknown template" },
        { status: 400 },
      );
    }

    const config = loadEngineConfig();
    let diagnosis = diagnose(template.input, config);
    let assessmentId: string | null = null;

    if (isSupabaseConfigured()) {
      const cloned = await cloneDemoTemplate(id);
      diagnosis = cloned.diagnosis;
      assessmentId = cloned.assessmentId;
    }

    return NextResponse.json({
      ok: true,
      isDemo: true,
      template: template.id,
      city: template.city,
      countryCode: template.countryCode,
      input: template.input,
      diagnosis,
      assessmentId,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        code: "UPSTREAM_UNAVAILABLE",
        message: err instanceof Error ? err.message : "Demo failed",
      },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import {
  getOrCreateDraft,
  saveAnswers,
} from "@/lib/data/assessments";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { DraftPatch } from "@/lib/data/types";

export const runtime = "nodejs";

function unavailable() {
  return NextResponse.json(
    { ok: false, code: "STORE_UNAVAILABLE", message: "Database is not configured" },
    { status: 503 },
  );
}

export async function POST() {
  if (!isSupabaseConfigured()) return unavailable();
  try {
    const draft = await getOrCreateDraft();
    return NextResponse.json({ ok: true, draft });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Draft failed";
    const status = message === "UNAUTHENTICATED" ? 401 : 500;
    return NextResponse.json({ ok: false, code: message, message }, { status });
  }
}

export async function PATCH(request: Request) {
  if (!isSupabaseConfigured()) return unavailable();
  try {
    const body = (await request.json()) as DraftPatch & { id?: string };
    if (!body.id) {
      return NextResponse.json(
        { ok: false, code: "VALIDATION", message: "id required" },
        { status: 400 },
      );
    }
    const draft = await saveAnswers(body.id, body);
    return NextResponse.json({ ok: true, draft });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Save failed";
    const status = message === "UNAUTHENTICATED" ? 401 : 500;
    return NextResponse.json({ ok: false, code: message, message }, { status });
  }
}

export async function GET() {
  return POST();
}

import "server-only";
import { createClient } from "@/lib/supabase/server";
import { gridCellId, roundCoord } from "@/lib/geo/grid";
import type { Json } from "@/lib/supabase/database.types";
import type { DraftAnswers, DraftPatch, DraftSnapshot } from "./types";

function asAnswers(raw: Json | null): DraftAnswers {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return raw as DraftAnswers;
}

async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new Error("UNAUTHENTICATED");
  }
  return { supabase, user: data.user };
}

export async function getOrCreateDraft(): Promise<DraftSnapshot> {
  const { supabase, user } = await requireUser();

  const { data: homes, error: homesError } = await supabase
    .from("homes")
    .select("id")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(8);

  if (homesError) throw new Error(homesError.message);

  const homeIds = (homes ?? []).map((h) => h.id);
  if (homeIds.length > 0) {
    const { data: drafts, error } = await supabase
      .from("assessments")
      .select("id, home_id, current_step, answers, status, updated_at")
      .in("home_id", homeIds)
      .eq("status", "draft")
      .order("updated_at", { ascending: false })
      .limit(1);
    if (error) throw new Error(error.message);
    const row = drafts?.[0];
    if (row) {
      return {
        id: row.id,
        homeId: row.home_id,
        currentStep: row.current_step,
        answers: asAnswers(row.answers),
        updatedAt: row.updated_at,
        status: "draft",
      };
    }
  }

  const lat = -12.046;
  const lng = -77.043;
  const { data: home, error: homeInsertError } = await supabase
    .from("homes")
    .insert({
      owner_id: user.id,
      country_code: "PE",
      city: "Lima",
      lat_r: roundCoord(lat),
      lng_r: roundCoord(lng),
      grid_cell_id: gridCellId(lat, lng),
    })
    .select("id")
    .single();
  if (homeInsertError || !home) {
    throw new Error(homeInsertError?.message ?? "Could not create home");
  }

  const { data: assessment, error: aError } = await supabase
    .from("assessments")
    .insert({
      home_id: home.id,
      status: "draft",
      current_step: "location",
      answers: { updatedAt: new Date().toISOString() },
    })
    .select("id, home_id, current_step, answers, status, updated_at")
    .single();
  if (aError || !assessment) {
    throw new Error(aError?.message ?? "Could not create draft");
  }

  return {
    id: assessment.id,
    homeId: assessment.home_id,
    currentStep: assessment.current_step,
    answers: asAnswers(assessment.answers),
    updatedAt: assessment.updated_at,
    status: "draft",
  };
}

export async function saveAnswers(
  id: string,
  patch: DraftPatch,
): Promise<DraftSnapshot> {
  const { supabase } = await requireUser();
  const { data: existing, error: readError } = await supabase
    .from("assessments")
    .select("id, home_id, current_step, answers, status, updated_at")
    .eq("id", id)
    .single();
  if (readError || !existing) {
    throw new Error(readError?.message ?? "Draft not found");
  }

  const prev = asAnswers(existing.answers);
  const next: DraftAnswers = {
    ...prev,
    location: patch.location ?? patch.answers?.location ?? prev.location,
    home: patch.home ?? patch.answers?.home ?? prev.home,
    currentQuestionId:
      patch.currentQuestionId ??
      patch.answers?.currentQuestionId ??
      prev.currentQuestionId,
    cracks: patch.cracks ?? patch.answers?.cracks ?? prev.cracks,
    updatedAt: new Date().toISOString(),
  };

  const { data: updated, error } = await supabase
    .from("assessments")
    .update({
      answers: next as unknown as Json,
      current_step: patch.currentStep ?? existing.current_step,
      soil: patch.soil ?? next.location?.soil ?? undefined,
      typology: patch.typology ?? next.home?.typology ?? undefined,
      floors: patch.floors ?? next.home?.floors ?? undefined,
      hazard_level: patch.hazardLevel ?? next.location?.hazardLevel ?? undefined,
      hazard_source: patch.hazardSource ?? next.location?.hazardSource ?? undefined,
    })
    .eq("id", id)
    .select("id, home_id, current_step, answers, status, updated_at")
    .single();
  if (error || !updated) throw new Error(error?.message ?? "Save failed");

  if (
    patch.lat != null &&
    patch.lng != null &&
    patch.city &&
    patch.countryCode &&
    patch.gridCellId
  ) {
    await supabase
      .from("homes")
      .update({
        city: patch.city,
        country_code: patch.countryCode,
        lat_r: roundCoord(patch.lat),
        lng_r: roundCoord(patch.lng),
        grid_cell_id: patch.gridCellId,
      })
      .eq("id", existing.home_id);
  }

  return {
    id: updated.id,
    homeId: updated.home_id,
    currentStep: updated.current_step,
    answers: asAnswers(updated.answers),
    updatedAt: updated.updated_at,
    status: updated.status === "completed" ? "completed" : "draft",
  };
}

export async function setStep(id: string, step: string): Promise<void> {
  await saveAnswers(id, { currentStep: step });
}

export async function completeAssessment(
  id: string,
  payload: {
    diagnosis: Json;
    level: "green" | "yellow" | "red";
    riskIndex: number;
    configVersion: string;
  },
): Promise<void> {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("assessments")
    .update({
      status: "completed",
      diagnosis: payload.diagnosis,
      level: payload.level,
      risk_index: payload.riskIndex,
      config_version: payload.configVersion,
      completed_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function getDraftById(id: string): Promise<DraftSnapshot | null> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("assessments")
    .select("id, home_id, current_step, answers, status, updated_at")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return {
    id: data.id,
    homeId: data.home_id,
    currentStep: data.current_step,
    answers: asAnswers(data.answers),
    updatedAt: data.updated_at,
    status: data.status === "completed" ? "completed" : "draft",
  };
}

import "server-only";
import { createClient } from "@/lib/supabase/server";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { DEMO_TEMPLATES, type DemoTemplateId } from "@/lib/demo/templates";
import { gridCellId, roundCoord } from "@/lib/geo/grid";
import type { Json } from "@/lib/supabase/database.types";

const CITY_PIN: Record<string, { lat: number; lng: number }> = {
  Lima: { lat: -12.046, lng: -77.043 },
  Cochabamba: { lat: -17.389, lng: -66.157 },
};

export async function cloneDemoTemplate(templateId: DemoTemplateId) {
  const template = DEMO_TEMPLATES[templateId];
  const config = loadEngineConfig();
  const diagnosis = diagnose(template.input, config);
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { diagnosis, assessmentId: null as string | null };

  const pin = CITY_PIN[template.city] ?? CITY_PIN.Lima;
  const { data: home, error: hErr } = await supabase
    .from("homes")
    .insert({
      owner_id: auth.user.id,
      country_code: template.countryCode,
      city: template.city,
      lat_r: roundCoord(pin.lat),
      lng_r: roundCoord(pin.lng),
      grid_cell_id: gridCellId(pin.lat, pin.lng),
    })
    .select("id")
    .single();
  if (hErr || !home) return { diagnosis, assessmentId: null };

  const { data: assessment } = await supabase
    .from("assessments")
    .insert({
      home_id: home.id,
      status: "completed",
      is_demo: true,
      soil: template.input.soil,
      typology: template.input.typology,
      floors: template.input.floors,
      hazard_level: template.input.hazardLevel,
      hazard_source: template.input.hazardSource,
      level: diagnosis.level,
      risk_index: diagnosis.riskIndex,
      config_version: diagnosis.configVersion,
      diagnosis: diagnosis as unknown as Json,
      completed_at: new Date().toISOString(),
      answers: { demo: template.id } as unknown as Json,
    })
    .select("id")
    .single();

  return { diagnosis, assessmentId: assessment?.id ?? null };
}

export async function resetDemoClones(): Promise<void> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;
  const { data: homes } = await supabase
    .from("homes")
    .select("id")
    .eq("owner_id", auth.user.id);
  const ids = (homes ?? []).map((h) => h.id);
  if (!ids.length) return;
  await supabase.from("assessments").delete().in("home_id", ids).eq("is_demo", true);
}

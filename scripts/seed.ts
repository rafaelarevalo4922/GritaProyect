/**
 * Demo seed. Always validates templates locally.
 * When Supabase service-role env is set, writes map homes (≥5 / cell),
 * sample professionals, and demo template rows.
 */
import { createClient } from "@supabase/supabase-js";
import { diagnose } from "../src/domain/scoring/diagnose";
import { loadEngineConfig } from "../src/lib/config/load";
import { DEMO_TEMPLATES } from "../src/lib/demo/templates";
import { getDemoCells, listMapCities } from "../src/lib/map/demo-cells";
import { expandSeedHomes } from "../src/lib/seed/map-homes";
import { SAMPLE_PROFESSIONALS } from "../src/lib/pros/sample";
import type { Database } from "../src/lib/supabase/database.types";

const config = loadEngineConfig();

console.log("Grieta demo seed");
console.log(`configVersion=${config.configVersion}`);

for (const [id, template] of Object.entries(DEMO_TEMPLATES)) {
  const d = diagnose(template.input, config);
  console.log(
    `  template ${id} (${template.city}): level=${d.level} riskIndex=${d.riskIndex} flags=${d.redFlags.length}`,
  );
}

for (const city of listMapCities()) {
  const cells = getDemoCells({ city: city.id });
  const homes = cells.reduce((n, c) => n + c.totalCount, 0);
  console.log(
    `  map ${city.name}: ${cells.length} cells (≥5), ~${homes} synthetic homes`,
  );
}

const lima = diagnose(DEMO_TEMPLATES.lima.input, config);
const cbba = diagnose(DEMO_TEMPLATES.cochabamba.input, config);
if (lima.level !== "red") {
  console.warn("warn: Lima template expected red, got", lima.level);
}
if (cbba.level === "green") {
  console.warn("warn: Cochabamba template expected elevated, got green");
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
const configured =
  url?.startsWith("https://") &&
  service &&
  !url.includes("your-project") &&
  !service.includes("your-service");

if (!configured) {
  console.log("seed OK (local fixtures; set Supabase env to write the database)");
  process.exit(0);
}

const admin = createClient<Database>(url!, service!, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function seedUser(email: string) {
  const { data, error } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    password: crypto.randomUUID(),
  });
  if (data.user) return data.user.id;
  const { data: list } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const existing = list.users.find((u) => u.email === email);
  if (existing) return existing.id;
  throw new Error(error?.message ?? `Could not create ${email}`);
}

const ownerId = await seedUser("seed-map@grieta.invalid");

const homes = expandSeedHomes();
for (const home of homes) {
  const { data: row, error } = await admin
    .from("homes")
    .insert({
      owner_id: ownerId,
      country_code: home.countryCode,
      city: home.city,
      lat_r: home.lat,
      lng_r: home.lng,
      grid_cell_id: home.gridCellId,
    })
    .select("id")
    .single();
  if (error || !row) {
    console.warn("home insert skipped", error?.message);
    continue;
  }
  const { error: aErr } = await admin.from("assessments").insert({
    home_id: row.id,
    status: "completed",
    level: home.level,
    typology: home.typology,
    floors: 2,
    is_demo: true,
    completed_at: new Date().toISOString(),
    diagnosis: { seed: true },
  });
  if (aErr) console.warn("assessment insert skipped", aErr.message);
}

for (const pro of SAMPLE_PROFESSIONALS) {
  const { error } = await admin.from("professionals").insert({
    city: pro.city,
    country_code: pro.city === "Lima" ? "PE" : "BO",
    name: pro.name,
    specialty: pro.specialty,
    is_sample: true,
  });
  if (error) console.warn("pro insert skipped", error.message);
}

console.log(`seed OK (wrote ${homes.length} map homes + sample professionals)`);
process.exit(0);

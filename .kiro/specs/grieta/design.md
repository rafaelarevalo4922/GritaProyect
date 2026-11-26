# Design Document (Architecture)

## 1. Overview
Grieta is a Next.js application on Vercel with Supabase as backend. The heart is a **pure TypeScript screening engine** (`src/domain`) driven by versioned configuration and verified with property-based tests. External services (OpenStreetMap/Nominatim, USGS, a vision LLM, hazard data) are isolated behind adapters in `src/lib`, so each can be replaced without touching the domain.

```mermaid
flowchart LR
  subgraph Client["Browser (mobile-first PWA-style web app)"]
    UI[Check wizard · Result · Report · Map · Monitoring]
    IMG[Image pipeline: resize · EXIF strip · quality check]
  end
  subgraph Next["Next.js route handlers (thin)"]
    GEO[/api/geocode/]
    HZ[/api/hazard/]
    QK[/api/quakes/]
    CA[/api/cracks/analyze/]
    SC[/api/assessments/:id/score/]
    RP[/api/report/:token/pdf/]
    MAP[/api/map/cells/]
  end
  subgraph Domain["src/domain (pure)"]
    ENG[Scoring engine]
    CRK[Crack classifier rules]
    REC[Recommendations]
    MON[Monitoring]
  end
  subgraph Adapters["src/lib adapters"]
    NOM[Nominatim client + cache + 1 rps]
    HP[HazardProvider: grid → city table → conservative]
    USGS[USGS FDSN client + 24h cache]
    AI[CrackAnalyzer: vision LLM | mock]
    PDF[PDF renderer]
  end
  DB[(Supabase Postgres + RLS)]
  ST[(Private Storage: photos)]
  UI --> GEO & HZ & QK & CA & SC & RP & MAP
  IMG --> ST
  GEO --> NOM
  HZ --> HP
  QK --> USGS
  CA --> AI
  SC --> ENG --> CRK & REC
  SC --> DB
  MAP --> DB
  RP --> PDF
```

## 2. Screening model (normative)
Inspired by the structure of rapid visual screening (basic score per building type + modifiers), adapted to LATAM self-built homes. **All numbers below are initial placeholders in `config/`, marked `verified:false`, to be reviewed by a civil engineer before the demo.** The engine reads them; it never hard-codes them.

### 2.1 Inputs
```ts
interface AssessmentInput {
  hazardLevel: 1|2|3|4; hazardSource: 'grid'|'city_table'|'conservative_default';
  soil: 'firm_flat'|'slope'|'fill'|'riverbank'|'unknown';
  typology: 'adobe'|'unreinforced_masonry'|'confined_masonry'|'rc_frame_infill'|'light_frame'|'unknown';
  floors: 1|2|3|4|5;                       // 5 = 5 or more
  answers: Record<ModifierId, 'yes'|'no'|'unknown'>;
  ageBand: 'lt10'|'10to25'|'25to40'|'gt40'|'unknown';
  cracks: CrackFinding[];                   // confirmed values only
}
interface CrackFinding { id; element: Element; pattern: Pattern; width: WidthBand; growing: boolean }
```
Modifier ids: `added_floors_no_engineer`, `open_ground_floor`, `thin_columns`, `irregular_shape`, `heavy_roof_or_tank`, `adjacent_different_height`, `deterioration`, `previous_damage_unrepaired`, `no_plans_or_permit`.

### 2.2 Computation
1. **Vulnerability V** = `typology.base` + `floorsPoints[typology][floors]` + Σ modifier points (`yes` → `points`, `unknown` → `unknownPoints`, `no` → 0) + age points; clamp 0–100.
2. **Context factor** = `hazardFactor[hazardLevel]` × `soilFactor[soil]`.
3. **Crack damage** per finding from `cracks.json` lookup `(element, pattern, width) → damageLevel 0–3` (+1 if `growing`, cap 3). Unknown element → treated as `load_bearing_wall`; unknown width → `fine`; unknown pattern → `diagonal`.
   **D** = `damagePoints[maxLevel]` + `extraPerSevere` × (count of findings with level ≥ 2 − 1, min 0); cap `maxDamage`.
4. **Risk index R** = clamp(round(V × contextFactor × `vulnWeight` + D), 0, 100).
5. **Base level** from `thresholds.json` (`yellowAt`, `redAt`).
6. **Red flags** (from `cracks.json` per finding, and `modifiers.json` combinations) each carry `minLevel`; final level = max(base level, all minLevels).
7. **Reasons**: contribution of each term (typology base, floors, each modifier, context, each crack) → sorted desc → top 3 + full list. Red flags always appear first in reasons.
8. **Recommendations**: from `recommendations.json`, triggered by reason codes and level, grouped `now | month | plan`, de-duplicated, each linked to its trigger.

Initial placeholder values (to be reviewed):
| Item | Value |
|---|---|
| typology.base | adobe 70 · unreinforced_masonry 60 · unknown 60 · rc_frame_infill 40 · confined_masonry 30 · light_frame 25 |
| floors points | 1→0 · 2→5 · 3→10 · 4→15 · 5+→20 (adobe: 2→15, 3+→30) |
| modifiers (yes / unknown) | added_floors 15/8 · open_ground_floor 15/8 · thin_columns 10/5 · irregular 8/4 · heavy_roof_or_tank 6/3 · adjacent_diff_height 5/3 · deterioration 8/4 · previous_damage 10/5 · no_plans 5/3 |
| hazardFactor | 1→0.6 · 2→0.8 · 3→1.0 · 4→1.15 |
| soilFactor | firm 1.0 · unknown 1.1 · slope/fill/riverbank 1.15 |
| damagePoints | 0→0 · 1→5 · 2→15 · 3→30; extraPerSevere 5; maxDamage 40; vulnWeight 0.75 |
| thresholds | yellowAt 35 · redAt 65 |

Crack rules (excerpt of `cracks.json`, conservative):
| Element | Pattern | Width | Damage | Red flag min level |
|---|---|---|---|---|
| plaster_only / partition_wall | map_pattern | hairline/fine | 0 | — |
| partition_wall | diagonal | fine / wide | 1 / 2 | — / yellow |
| load_bearing_wall | any | hairline | 1 | — |
| load_bearing_wall | diagonal, x_shape, stair_step | fine | 2 | yellow |
| load_bearing_wall | diagonal, x_shape, stair_step | wide, very_wide | 3 | red |
| column | horizontal | hairline / fine+ | 2 / 3 | yellow / red |
| column | diagonal | fine+ | 3 | red |
| beam | diagonal near support | fine+ | 2 | yellow |
| foundation_base | any | fine / wide+ | 2 / 3 | yellow / red |
| any structural | any | very_wide | 3 | red |

Combination red flags (`modifiers.json`): adobe ∧ floors ≥ 2 ∧ hazard ≥ 3 → red; open_ground_floor ∧ added_floors → red; unreinforced_masonry ∧ floors ≥ 3 ∧ hazard ≥ 3 → yellow; previous_damage_unrepaired → yellow; any growing structural crack → yellow.

### 2.3 Output
```ts
interface Diagnosis {
  level: 'green'|'yellow'|'red'; riskIndex: number;
  redFlags: { code: string; minLevel: Level }[];
  reasons: { code: string; contribution: number; params: Record<string, string|number> }[]; // sorted
  recommendations: { code: string; urgency: 'now'|'month'|'plan'; because: string }[];
  configVersion: string;
}
```

## 3. Seismic context
- **HazardProvider** (`src/lib/seismic/hazard.ts`), chain of responsibility:
  1. `GridHazardProvider`: reads `config/hazard-grid/<country>.json`, a pre-sampled grid (0.1°) built offline by `scripts/build-hazard-grid` from a published PGA (475-year return period) raster, classified: < 0.10 g → 1, 0.10–0.20 → 2, 0.20–0.35 → 3, ≥ 0.35 → 4. Must carry source + license attribution. Note: the GEM Global Seismic Hazard Map raster is CC BY-NC-SA 4.0 (non-commercial); commercial use requires a license from GEM or switching to national code zoning.
  2. `CityTableHazardProvider`: `config/countries/<cc>.json` lists hazard level per supported city/municipality taken from the national seismic code zoning (to be filled from official sources, `verified:false` until checked).
  3. `ConservativeDefault`: level 4 with `hazardSource:'conservative_default'`, shown to the user.
- **USGS nearby earthquakes** (`src/lib/seismic/usgs.ts`): FDSN Event web service `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&latitude={lat}&longitude={lng}&maxradiuskm=300&minmagnitude=5.5&orderby=magnitude&limit=5`; server-side only, 24 h cache keyed by grid cell, 5 s timeout, failure → empty list. Displayed as context ("Strong earthquakes recorded near you"), never used in scoring.

## 4. Crack analysis pipeline
```mermaid
sequenceDiagram
  participant U as User
  participant C as Client
  participant S as Storage
  participant A as /api/cracks/analyze
  participant V as CrackAnalyzer
  U->>C: take photo (overlay guide, coin for scale)
  C->>C: resize ≤2000px · strip EXIF · blur/dark check
  C->>S: upload to <uid>/<assessment>/<crack>/<n>.jpg (private)
  C->>A: {crackId}
  A->>S: download (server)
  A->>V: analyze(images)
  V-->>A: raw JSON
  A->>A: Zod validate · low-confidence → questions
  A-->>C: {suggested, questions[]}
  U->>C: confirm / correct (illustrated pickers)
  C->>A: save confirmed finding
```
- `CrackAnalyzer.analyze(images) → RawCrackAnalysis` with fields from Requirement 5.1, `scaleReferenceDetected: boolean`, `qualityIssues: string[]`, confidence per field.
- Prompt rules (`src/lib/ai/prompt.ts`): describe only; output strict JSON; width band only if a coin/card/ruler is visible; never assess safety; never describe people.
- Adapters: `mock.ts` (fixtures keyed by image hash, used in demo/tests), one real vision LLM adapter by `AI_PROVIDER`. Timeout 30 s; rate limit 20 images/hour/user.
- Stored: raw AI output (jsonb) + confirmed values + `confirmedBy:'user'`.

## 5. Data model (Supabase)
| Table | Columns (main) |
|---|---|
| `homes` | id, owner_id, country_code, city, lat_r, lng_r, grid_cell_id, created_at |
| `assessments` | id, home_id, status (draft/completed), current_step, hazard_level, hazard_source, soil, typology, floors, age_band, answers jsonb, level, risk_index, diagnosis jsonb, config_version, is_demo, created_at, completed_at |
| `crack_findings` | id, assessment_id, label, element, pattern, width, growing, ai_raw jsonb, confirmed jsonb, created_at |
| `crack_photos` | id, finding_id, path, kind (close/context), quality jsonb, created_at |
| `crack_records` | id, finding_id, width, photo_path, recorded_at (monitoring timeline) |
| `report_shares` | id, assessment_id, token (≥ 128-bit random), revoked_at, created_at |
| `professionals` | id, city, country_code, name, specialty, contact_email, contact_phone, is_sample |
| `leads` | id, assessment_id, professional_id, share_id, consent_at, status |

- RLS: owner-only via `homes.owner_id = auth.uid()` and joins; `professionals` public read; `leads` insert by owner.
- `get_shared_report(token)` security-definer function returns one report payload if token valid and not revoked.
- `vulnerability_cells(p_city, p_level, p_typology)` security-definer function: aggregated per `grid_cell_id` with `count(*) >= 5`; returns cell id, center, counts per level, top typologies. No ids, no exact coordinates.
- Storage bucket `photos` private; policy: first path segment = `auth.uid()`; report thumbnails served via short-lived signed URLs generated server-side for valid share tokens.

## 6. API (route handlers)
| Route | Method | Purpose |
|---|---|---|
| `/api/geocode?q=` | GET | Nominatim proxy (cache 24 h, 1 rps, max 5 results) |
| `/api/hazard?lat=&lng=` | GET | `{ level, source, attribution }` |
| `/api/quakes?lat=&lng=` | GET | up to 5 events `{ mag, place, date, distanceKm }` |
| `/api/cracks/analyze` | POST | `{ findingId }` → suggestions + questions |
| `/api/assessments/:id/score` | POST | runs engine, persists diagnosis |
| `/api/report/:token` | GET | shared report JSON |
| `/api/report/:token/pdf` | GET | PDF |
| `/api/map/cells?city=&level=&typology=` | GET | aggregated cells |
| `/api/leads` | POST | create lead with consent |
| `/api/demo/start`, `/api/demo/reset` | POST | demo clone / reset |
Errors: `{ ok:false, code: 'VALIDATION'|'NOT_FOUND'|'FORBIDDEN'|'RATE_LIMITED'|'UPSTREAM_UNAVAILABLE', message }`.

## 7. Frontend architecture
- Routes under `src/app/[locale]/`: `/` landing · `/check/location` · `/check/home` · `/check/cracks` · `/check/confirm` · `/result/[assessmentId]` · `/report/[token]` · `/home` (my homes, history, monitoring) · `/cracks/[findingId]` timeline · `/map` · `/pros` · `/demo`.
- Wizard state: server is source of truth (assessment row); client keeps a small store (Zustand or React context) for the current step; every answer PATCHes the draft (debounced 400 ms).
- Image pipeline in a Web Worker: decode → resize → re-encode (drops EXIF) → Laplacian-variance blur score + mean luminance → upload.
- Map components dynamic-imported with `ssr:false`.
- Full UX in `docs/ux/front-end-spec.md`.

## 8. Security & privacy
- EXIF stripped client-side and re-checked server-side (reject uploads still containing GPS tags).
- Location rounded (3 decimals) + grid cell (`floor(lat/0.01):floor(lng/0.01)`); map k ≥ 5.
- Share tokens random, revocable; reports show area name, never address.
- Rate limits per user/IP on AI, geocoding, PDF.
- Deletion: assessment cascade + storage objects; "delete all my data" in settings.
- Copy guard: `npm run copy:check` fails if message files contain forbidden claims (safe/seguro, certified/certificado, approved/aprobado) in result namespaces.

## 9. Testing strategy
Property-based (fast-check, `tests/property/`):
1. Determinism of `diagnose(input, config)`.
2. Red flag ⇒ level ≥ its minLevel (never green with any red flag).
3. Monotonic modifiers: switching any modifier from `no` to `unknown` or `yes` never lowers riskIndex or level.
4. Monotonic cracks: increasing width of a structural finding never lowers level.
5. Adding a crack finding never lowers level; marking it `growing` never lowers level.
6. Higher hazard level or worse soil never lowers riskIndex.
7. riskIndex ∈ [0, 100]; reasons sorted by contribution; red flags first.
8. Every reason/recommendation code exists in both `es` and `en` message files.
9. Arbitrary JSON from the AI → valid suggestions or `{ ok:false }`, never throws.
10. `gridCellId(cellCenter(id)) === id`; rounding never moves a point more than ~80 m.
11. Config schemas: any config passing Zod yields a total engine function (no NaN/undefined).
Unit tests: worked examples (one per typology and per red flag). E2E (Playwright + axe): full check with mock AI; demo path; shared report; map.

## 10. Kiro usage plan (for the write-up)
- **Specs**: this folder; stories executed from `tasks.md`.
- **Steering**: product, tech, structure, hackathon-rules (+ optional `safety-copy.md` with wording rules).
- **Hooks** (create in Kiro, commit `.kiro/hooks/`):
  - on save `src/domain/**` → run property tests, summarize failures.
  - on save `config/**` → `npm run config:check`.
  - on save `src/messages/**` → `npm run i18n:check && npm run copy:check`.
  - on new/changed file in `src/components/check/**` → review accessible names and touch targets.
  - on `tasks.md` change → append DEVLOG entry template.
- **MCP**: Supabase MCP (schema, RLS checks), fetch/browser MCP (USGS API docs, official zoning tables), Playwright MCP (visual check of screens).
- **Custom agent**: "Safety reviewer" that audits copy and rules for overclaiming before each epic closes.
- **PBT**: section 9; record findings in DEVLOG.

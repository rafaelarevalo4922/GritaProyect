# Dev log

Format per entry: `YYYY-MM-DD · <story id> · Tool: <Kiro IDE | Kiro CLI | Cursor> · summary · decisions · tests`.

**Tooling note:** Entries dated **2026-11-24** and **2026-11-25** (epics 1–18 + P1/P2) were prototyped in **Cursor** during the submission period and consolidated into this repository on **2026-11-26** (large first commit). Entries from **2026-11-26** onward (Epic 22 and later) were done in **Kiro IDE**. Hackathon rules require using Kiro, not using *only* Kiro — tool tags below are intentional.

## Entries

### 2026-11-26 · check-flow · Tool: Kiro IDE · Skip defaults + perf on check wizard
Location/home no longer block Next: missing soil → `unknown` + alert; unanswered home Qs → cautious defaults + amber alert; “Skip remaining” fills all and continues. Navigation watchdog avoids stuck `navigating`. Image quality Laplacian runs on ≤480px sample. Unit/perf tests for defaults + laplacian budget.

**Tests:** home-defaults, home-flow, flow-v2, image-pipeline; lint/typecheck/i18n green.

### 2026-11-26 · ui-header · Tool: Kiro IDE · Sticky adaptive header + landing dashboard
Fixed `AppHeader` with dark→light tone via IntersectionObserver (`darkZoneId`); landing wraps hero + `LandingDashboard` in `#landing-dark` so menu stays night-toned through the dashboard strip, then switches on paper sections. Home dashboard gets matching night hero band + same header. i18n `landing.dashboard.*` / `ctaDashboard`.

**Tests:** lint/typecheck/i18n green.

### 2026-11-26 · 22.5-fix · Tool: Kiro IDE · Risk map layers polish (R52)
Land-clipped PE/BO/LatAm hazard bands (no sea boxes, non-overlapping, opacity ~0.22, pane below homes); layer controls Clean / Hazard / Homes with localStorage (default Homes ON, Hazard OFF); city switcher + `all` LatAm view; Arequipa / La Paz / Santa Cruz demo cells (k≥5); zoom aggregation; result location map with pin + cell/hazard colors; Sample data + UNVERIFIED legend; Playwright screenshots at 390/1280.

**Tests:** map-cells, layer-prefs; lint/typecheck/FC suite/copy/i18n green.

### 2026-11-26 · 22.6 · Tool: Kiro IDE · Report order and footnotes
Reordered result / shared report / PDF per R53.1; SourceFootnote tooltips; data-and-methods block; PDF numbered footnotes; `docs/media/epic-22-report-order.md` snapshot.

**Tests:** lint/typecheck/FC_NUM_RUNS=1000/copy/i18n green.

### 2026-11-26 · 22.3 · Tool: Kiro IDE · Tsunami section (coastal)
NOAA NCEI curated seed + doi, PE coastline distance check, country `coastalKm`/`tsunamiInfoUrl`, result section only when coastal. Lima shows; Cochabamba does not. Never uses USGS tsunami flag.

**Tests:** tsunami unit; lint/typecheck/copy/i18n/config green.

### 2026-11-26 · 22.4 · Tool: Kiro IDE · Scenario impact section
`config/mmi-descriptions.json` (USGS MMI IV–X cited), pure `composeScenarioImpact`, API/UI with MMI range + home-level message and “Scenario, not a forecast”. Lima demo returns VI–VIII around VII. No collapse probability.

**Tests:** scenario-impact unit; lint/typecheck/copy/i18n green.

### 2026-11-26 · 22.5 · Tool: Kiro IDE · Risk heat map layers
Colorblind 5-step green→red palette; hazard GeoJSON (PE/BO) + vulnerability toggles; fitBounds to city cells; Sample data badge; demo-cell API fallback so landing Lima shows colored cells; smooth circle view; cell panel hazard + zone-history link. No individual homes in payloads.

**Tests:** map-cells palette; lint/typecheck/copy/i18n; FC_NUM_RUNS=1000 suite.

### 2026-11-26 · 22.2 · Tool: Kiro IDE · Recurrence statistics
Pure Poisson `recurrence.ts` (rate, P=1−e^(−λt), rounding, &lt;3 guard). `config/seismic.json` completeness years verified:false. Result section with required long-term-statistic wording; cross-check tip when frequent M≥6 vs coarse hazard — does not change risk index. Methodology + AUDIT UNVERIFIED for completeness years.

**Tests:** unit + FC_NUM_RUNS=1000 properties (monotonic P/λ; more events never lower λ); lint/typecheck/copy/i18n green.

### 2026-11-26 · 22.1 · Tool: Kiro IDE · Zone history section
Pure `computeZoneHistory` / `agoYearsMonths` with civil dates (no `Date` in domain). API `/api/zone/history`, result `ZoneHistorySection` (100/300 km, bands, strongest, last M5/M6 ago, decade bars, USGS links, source+build date). Rebuilt local USGS catalog (3179 events). Fixture of 12 events + Lima/Cochabamba catalog tests; properties: byBand sums, larger radius never lowers counts.

**Decisions:** Domain takes `CivilDate` to satisfy no-restricted-globals; catalog `asOf` defaults to provenance endtime.

**Tests:** lint, typecheck, FC_NUM_RUNS=1000 test, copy:check, i18n:check green.

### 2026-11-25 · P2 · Tool: Cursor · Confidence config + demo copy e2e
Added `config/confidence.json` and wired into `ScoringConfig` / `computeConfidence` (zoning tip, soil unknown, no 100%+tips). Fixed crack-analyzer fixture assertion. e2e asserts `/es/demo` result main text has no snake_case / `level.red` tokens.

**Tests:** `confidence.test.ts`, `crack-analyzer.test.ts` green; typecheck + config:check green.

### 2026-11-25 · P1 audit · Tool: Cursor · Pre-submission re-audit
Copied `docs/submission/*` from delivery pack. Recreated missing `docs/prompts/AUDIT_PROMPT.md`. Rewrote `docs/AUDIT.md` (verdict **NO-GO**). Ignored `grieta-entrega/` so Spanish outreach stays off GitHub; copies at `../fuera-del-repo/`. Command gates: lint/typecheck/i18n/copy/config/rules PASS; tinypool teardown noise; 0 git commits.

**Decisions:** Human must send eligibility email, rotate keys, request Kiro credits, outreach today.

**Tests:** lint, typecheck, i18n, copy, config, rules green this pass.

### 2026-11-24 · 1.1 · Tool: Cursor · Repository and tooling
Scaffolded Next.js 15 App Router + TypeScript strict + Tailwind, Vitest/Testing Library/jsdom, fast-check, Playwright + @axe-core/playwright. Added scripts (`dev build start lint typecheck test test:e2e config:check i18n:check copy:check seed`), folder skeleton from `structure.md`, MIT LICENSE, `.env.example`, README skeleton. `.gitignore` covers Node/Next/Playwright and does **not** ignore `.kiro/`. Placeholder unit + property tests for `worseLevel`. Placeholder scripts for config/i18n/copy/seed exit 0 until later stories.

**Decisions:** Manual scaffold (create-next-app failed under sandbox network); Vitest uses `pool: forks` + `singleFork` for stable CI/sandbox runs.

**Tests:** `lint`, `typecheck`, `test` green (1 unit + 1 property).

### 2026-11-24 · 1.2 · Tool: Cursor · Supabase schema, RLS and storage
Added `supabase/migrations/0001_init.sql` (enums, tables from design §5, cascade FKs, indexes, RLS owner policies, `professionals` public read, `get_shared_report`, `vulnerability_cells` with k≥5, private `photos` bucket with uid path prefix). Clients: `browser.ts`, `server.ts`, `admin.ts` (`server-only` + service role). Hand-written `database.types.ts`. README documents anonymous sign-in. Verify snippets in `supabase/verify/rls_and_cells.sql`.

**Decisions:** Types authored by hand (no live project for `supabase gen types` yet). Extra enums `photo_kind` and `lead_status` for table columns.

**RLS proof (user B cannot read user A's assessment):**
```sql
-- As authenticated user B:
set local role authenticated;
set local request.jwt.claim.sub = '<USER_B_UUID>';
select * from public.assessments where id = '<ASSESSMENT_OWNED_BY_A>';
-- → 0 rows (policy assessments_select_own / is_home_owner)
```

**vulnerability_cells k≥5:**
```sql
-- After 4 completed assessments in the same city+cell:
select count(*) from public.vulnerability_cells('Lima', null, null); -- 0
-- After 5th in that cell:
select total_count from public.vulnerability_cells('Lima', null, null); -- >= 5
```

**Tests:** unit suite asserts admin is `server-only`, browser/server never reference `SUPABASE_SERVICE_ROLE_KEY`, no page imports admin.

### 2026-11-24 · 1.3 · Tool: Cursor · Design system and app shell
Tokens in `src/styles/tokens.css` (ink/paper/concrete/brand/levels/focus). Fonts via `next/font` (DM Sans + Source Sans 3). UI: Button, ChoiceCard, Stepper, ProgressSteps, LevelBadge, BottomSheet, Toast, Skeleton, EmptyState, Disclaimer. Brand: Logo, CrackLine, Mascot. Shell: AppHeader (desktop top nav), BottomNav (mobile), AppShell. Hook `useReducedMotion`. Dev gallery `/dev/ui`. Amber token darkened for AA.

**Decisions:** Radix deferred — ChoiceCard uses native radio group semantics; BottomSheet is a lightweight dialog. Nav labels still English literals until 1.4 i18n.

**Tests:** token AA contrast pairs; `useReducedMotion` presence; lint/typecheck/test/build green.

### 2026-11-24 · 1.4 · Tool: Cursor · Internationalization and copy guard
Wired `next-intl` with `es` default, `en`, middleware, `src/app/[locale]/`. Message files with namespaces common/landing/check/result/report/map/pros/home/errors/demo (+dev). Language switch keeps the current path. Real `scripts/i18n-check.ts` and `scripts/copy-check.ts` (forbidden words in result/report/landing; allowlist for "does not replace" / "no reemplaza"). Shell and pages consume translations; LevelBadge/BottomSheet require localized labels.

**Decisions:** `localePrefix: "always"` so routes are explicit (`/es`, `/en`). Dev gallery moved under `[locale]/dev/ui`.

**Tests:** parity + forbidden-word unit tests (pass + deliberate fail cases); no-hardcoded-copy grep; lint/typecheck/test/build green. `i18n:check` / `copy:check` scripts pass.

### 2026-11-24 · 2.1 · Tool: Cursor · Domain types and schemas
Added `src/domain/types.ts` (enums, AssessmentInput, Diagnosis, `levelRank`/`levelMax`) and `schemas.ts` (Zod; floors 1–5; max 8 cracks; full modifier answers). Domain purity test enforces imports only from `zod` / relative / `@/domain`.

**Tests:** schema edge cases (floors 0/6, 9 cracks); level helpers; purity.

### 2026-11-24 · 2.2 · Tool: Cursor · Configuration files and loader
Added placeholder configs (`typologies`, `modifiers`, `cracks`, `recommendations`, `thresholds`, `countries/pe|bo`) all with `verified:false`. Zod schemas + `loadEngineConfig` (SHA-256 `configVersion`, frozen object, total 280-cell crack table). `npm run config:check` live.

**Decisions:** Crack rules stored compactly and expanded at load time so the table is total without a 280-row JSON.

**Tests:** total crack table enumeration; missing-field path (`yellowAt`); config:check green.

### 2026-11-24 · 2.3 · Tool: Cursor · Vulnerability, context and damage scoring
Pure scorers in `src/domain/scoring/`: vulnerability, context, damage (unknown mapping + growing), riskIndex. Config injected as `ScoringConfig` (no I/O in domain). ESLint restricts `Date` / `Math.random` / `fetch` under `src/domain`.

**Tests:** one case per typology, soil, hazard level; growing crack; unknown mapping.

### 2026-11-24 · 2.4 · Tool: Cursor · Red flags, levels and reasons
Added `red-flags.ts`, `level.ts`, `reasons.ts`, `diagnose.ts`. Combination + per-finding flags; final level = max(base, minLevels); reasons with red flags first.

**Tests:** clean confined-masonry green example; unit test per design §2.2 combination flag; wide LB wall / column horizontal → red.

### 2026-11-24 · 2.5 · Tool: Cursor · Recommendations
`src/domain/recommendations` maps level + reason codes → de-duplicated actions; red always has a `now` action. Action copy in `es`/`en` under `action.*`.

**Tests:** ≥1 action per level; red has `now`; every action i18nKey present in both locales.

### 2026-11-24 · 2.6 · Tool: Cursor · Property-based test suite
`tests/property/arbitraries.ts` + diagnose/geo/AI property suites covering design §9 invariants 1–8, 9 (minimal `parseCrackAnalysisJson`), 10 (`gridCellId`/`roundCoord`), 11. Default 200 runs; `FC_NUM_RUNS` override. Also added pure `src/domain/geo.ts` for cell helpers used by PBT (full Nominatim proxy is Epic 3).

**Tests:** all properties green with `FC_NUM_RUNS=1000`.

### 2026-11-24 · 3.1 · Tool: Cursor · Geo utilities and Nominatim proxy
`src/lib/geo/grid.ts` (roundCoord, gridCellId, cellCenter, cellBounds) and server-only `nominatim.ts` (24h LRU, 1 rps, PE/BO filter, User-Agent). `/api/geocode` returns typed errors. Isolation test: browser never hits Nominatim host.

**Tests:** grid unit + property round-trip; nominatim cache/429/validation with mocked fetch.

### 2026-11-24 · 3.2 · Tool: Cursor · Hazard provider
Chain Grid → CityTable → ConservativeDefault in `src/lib/seismic/hazard.ts`. Expanded PE/BO city tables (Lima, Arequipa, Trujillo, Cusco, La Paz, Cochabamba, Santa Cruz, Sucre). `/api/hazard`. Offline `build-hazard-grid` script + README (no raster yet).

**Tests:** Lima/Cochabamba city hits; outside coverage → level 4 conservative_default.

### 2026-11-24 · 3.3 · Tool: Cursor · USGS nearby earthquakes
`src/lib/seismic/usgs.ts` (FDSN, 5s timeout, 24h grid-cell cache, M≥5.5, 300km, top 5). `/api/quakes`. Failures → `[]`.

**Tests:** fixture mapping; network failure → []; cache hit.

### 2026-11-24 · 3.4 · Tool: Cursor · Location step UI
`/check/location` with debounced geocode search, geolocation, Leaflet MapPicker (`ssr:false` + OSM attribution), HazardBadge, QuakeList, soil ChoiceCards, localStorage draft resume. Progress 1/5. Anonymous Supabase draft sync deferred until credentials; local draft covers reload AC for now.

**Tests:** lint/typecheck/test/build green; i18n keys for location namespace.

### 2026-11-24 · 4.1 · Tool: Cursor · Wizard framework and autosave
`flow.ts` with ordered questions + `showIf` (thin columns hidden for adobe/unknown). Debounced localStorage draft (400 ms) resumes question + answers. Pre-start disclaimer notice.

**Tests:** showIf unit tests for column visibility.

### 2026-11-24 · 4.2 · Tool: Cursor · Illustrated question set
Full question order with ChoiceCards / Stepper, original SVG illustrations, es/en plain copy. `no_plans_or_permit` UI inverted vs modifier semantics.

### 2026-11-24 · 4.3 · Tool: Cursor · Optional AI help from a home photo
Photo help on typology / open-ground → `/api/home/suggest` mock fixtures (3 façades). Suggestion chip never auto-selects; failures silent.

**Tests:** 99 tests green; build includes `/check/home` and `/api/home/suggest`.

### 2026-11-24 · 5.1 · Tool: Cursor · Client image pipeline
`lib/images`: EXIF GPS detect/strip, Laplacian blur + luminance quality, canvas resize/JPEG encode. Fixtures for GPS strip, blurry, dark.

### 2026-11-24 · 5.2–5.4 · Tool: Cursor · Cracks UI + AI + confirm
`/check/cracks` (camera overlay, quality chips, list ≤8, no-cracks path). Mock CrackAnalyzer (6 fixtures) + `/api/cracks/analyze` (GPS reject). `/check/confirm` confirmed pickers → `/api/assessments/score` → `/result/local`. Upload to Supabase storage still deferred (local blob previews).

### 2026-11-24 · 6.1 · Tool: Cursor · Scoring API
`POST /api/assessments/score` validates with Zod and returns `diagnose()` output.

**Tests:** 107 green; build OK. Manual Safari/Chrome camera check pending device pass (file picker works on desktop).

### 2026-11-24 · 6.2–6.3 · Tool: Cursor · Result screen + shareable PDF
Result UI: RiskGauge, ReasonRows (top 3 + expand), ActionItems by urgency, red banner, ShareSheet. Signed HMAC share tokens (city/area only, no coords); `/report/[token]` + `/api/report/[token]/pdf` via `@react-pdf/renderer`. In-memory revoke for demo. Share unit tests.

**Decisions:** Offline draft diagnosis in `sessionStorage`; live `report_shares` table deferred until Supabase sync.

**Tests:** 110 green; i18n/copy/lint/typecheck/build OK.

### 2026-11-24 · 8.1 · Tool: Cursor · Community vulnerability map
`/map` Leaflet (`ssr:false`) with OSM attribution, city switcher (Lima / Cochabamba), filter chips, 5-step elevated-share legend, cell bottom sheet, top-5 accessible list, optional home pin from location draft. `/api/map/cells` (Cache-Control 60s) serves synthetic k≥5 cells (live RPC deferred).

**Tests:** 115 green; i18n/copy/lint/typecheck OK.

### 2026-11-24 · 9.1–9.2 · Tool: Cursor · Demo + landing
Demo templates Lima (red) / Cochabamba (yellow); `npm run seed` validates engine + map cells; `/demo` → score → `/result/demo` with banner; `/api/demo/reset`. Landing: night-band hero, how-it-works, means/does-not-mean, live map teaser, B2B indicative pricing, methodology + footer (Kiroween).

**Decisions:** Offline seed fixtures; live Supabase clone deferred.

**Tests:** 117 green; seed/lint/build OK.

### 2026-11-24 · 7.1 · Tool: Cursor · Monitoring domain
`src/domain/monitoring`: `trend` (stable/growing/insufficient_data), `widthBandIndex`, `reDiagnoseWithMonitoring`. Unit cases for 1/2/4 records; PBT band↑ ⇒ growing ⇒ level not lower.

**Tests:** 124 green.

### 2026-11-24 · 7.2 · Tool: Cursor · Home dashboard + crack timeline
`/home` localStorage homes with demo Cochabamba entry (stable + growing cracks, reminder chip). `/cracks/[id]` band step chart + add record; growing amber notice.

**Tests:** 124 green; build OK.

### 2026-11-24 · 8.2 · Tool: Cursor · Professionals directory + leads
`/pros` sample list (Lima/Cochabamba) with Sample badge, specialty chips, consent sheet (report link + city + level only), local lead store with `consentedAt` + signed report token. Requires completed result in session.

**Tests:** sample badge unit coverage.

### 2026-11-24 · 7.3 · Tool: Cursor · Reminders
Home dashboard banner when `reminderAt` ≤ today; demo growing crack due. No email without saved address (settings gate).

### 2026-11-24 · 8.3 · Tool: Cursor · Institutional view
`/institutions` B2G preview: totals + CSV export of k≥5 aggregated cells only.

### 2026-11-24 · 9.3 · Tool: Cursor · Settings and privacy
`/settings` language, optional email prefs, delete drafts / delete all local data; `/privacy` storage explanation. Unit test clears known keys.

### 2026-11-24 · 10.1–10.4 · Tool: Cursor · Quality + submission package
`vercel.json` + README deploy steps; Playwright mobile+desktop + axe smoke; `.kiro/hooks/` + Safety reviewer agent; `docs/KIRO.md`, `VIDEO.md`, `DEVPOST.md`, `docs/media/`. Live Supabase/Vercel URL still needs project credentials.

**Tests:** unit suite expanded; run `npm run test:e2e` with server.

### 2026-11-24 · 11.1–11.6 · Tool: Cursor · Production backend wiring
Draft sync via `/api/assessments/draft` with local queue + retry banner (offline replay). Signed Storage uploads (`/api/photos/sign|complete`) and finding delete. Share links use `report_shares` + `get_shared_report` (HMAC in-memory tokens removed). Map `/api/map/cells` reads `vulnerability_cells` RPC. SharedStore (memory locally, Supabase RPCs in prod) for Nominatim 1 rps, geo/USGS 24h cache, AI/PDF limits. `npm run seed` writes map homes + sample pros when service role is set; `/api/demo/start|reset` clones templates into the visitor account.

**Decisions:** Fail closed when the shared store is down (no Nominatim call). Local/dev without credentials keeps answering on-device.

**Tests:** merge/replay, photo path ownership, concurrent rate-limit, share grep (no HMAC helpers), map k≥5 mapping.

### 2026-11-24 · 12.3 · Tool: Cursor · Uptime plan
`GET /api/health` (optional DB ping) + Vercel Cron daily in `vercel.json`. README Operations section documents keep-alive until 29 Jan 2027. Live cron requires a Vercel project.

### 2026-11-24 · 13.1–13.4, 13.6 · Tool: Cursor · Rules as specs
Rule cards in `.kiro/specs/rules/` (34 cards). `npm run rules:build` / `rules:check` compile cracks/modifiers/recommendations, i18n reason/action keys, `methodology.generated.md`, and per-card property tests. Hooks `rules-on-save`, `methodology-stale-check`, `country-on-save`. Safety guarantees panel from `src/content/guarantees.json` on result + `/methodology`.

**Decisions:** No gray-matter (npm network flaky) — tiny YAML front-matter parser. Combination id `combo_previous_damage_unrepaired` maps to engine code `previous_damage_unrepaired`.

### 2026-11-24 · 15.1 · Tool: Cursor · Haunted X-ray house
`XRayHouse` parametric SVG on the result screen (floors, typology fill, open ground, added floor tag, tank, slope, neighbor, crack strokes, pulsing weak points + ghost marks). Shake animation with reduced-motion off. Ordered list text alternative.

### 2026-11-24 · 17.1 · Tool: Cursor · Feature flags
`config/features.json` + `getFeatures` / `getClientFeatures`. Gates `/institutions`, `/pros` nav, reminders banner, X-ray. Env overrides `FEATURE_*`.

### 2026-11-24 · 13.5 · Tool: Cursor · Country cards
`.kiro/specs/countries/{pe,bo,ec}.md` → `npm run countries:build`. EC behind `countryEC` flag; hazard provider loads active countries dynamically.

### 2026-11-24 · 14.1–14.3 · Tool: Cursor · seismic-mcp
`packages/seismic-mcp` stdio MCP (4 tools). `.kiro/settings/mcp.json`. README institution section. Unit tests for list/hazard/explain/area_summary (k≥5).

### 2026-11-24 · 15.2 · Tool: Cursor · Live crack overlay
Worker Sobel + line/coin heuristics; `LiveOverlay` + optional getUserMedia path. Gated by `liveOverlay` (default off). Guidance only.

### 2026-11-24 · 16.2–16.3 · Tool: Cursor · Golden cases + hazard licenses
5 golden fixtures in `tests/golden/`. README documents city-table placeholders and non-commercial GEM note if rasters are added.

### 2026-11-24 · 17.3 · Tool: Cursor · Legal pages
`/terms`, `/disclaimer` linked from landing footer (+ privacy/methodology). Real DB delete verification still needs live Supabase.

### 2026-11-24 · 15.3 · Tool: Cursor · Storytelling + OG
Result order level → crack-line once → X-ray → reasons → actions. `/api/og/report` + report layout `generateMetadata` (city + level only).

### 2026-11-24 · 16.1 · Tool: Cursor · Real AI + eval
`OpenAiCrackAnalyzer`, factory gated by `FEATURE_REAL_AI` / `AI_PROVIDER`. Failures → manual path. `eval/cracks/` (20 synthetic labels) + `npm run ai:eval` → `docs/ai-eval.md`.

### 2026-11-24 · 17.2 · Tool: Cursor · UX pass
Share failure toast; map load error + empty states; pending-review banner on result/methodology. Checklist (reviewed / fixed):
1. Landing CTA · 2. Demo start · 3. Location map · 4. Hazard badge · 5. Quakes empty · 6. Home cards · 7. Cracks camera · 8. Analyzing crack-line · 9. Analyze fail copy · 10. Confirm · 11. Result level · 12. X-ray · 13. Reasons · 14. Actions · 15. Share error · 16. Report OG meta · 17. Map loading · 18. Map error · 19. Map empty · 20. Settings / delete local · Terms · Disclaimer · Methodology pending banner.

### 2026-11-24 · 18.1–18.2 / 18.4 · Tool: Cursor · Submission drafts
Media checklist, KIRO.md rewrite, DEVPOST.md + VIDEO.md timeline. Captures + YouTube still human.

## PBT findings

_None yet._ (input that failed · bug found · fix) — no counterexamples at 1000 runs.

## Tool used per story

| Story | Tool |
| --- | --- |
| check-flow | Kiro IDE |
| ui-header | Kiro IDE |
| 22.5-fix | Kiro IDE |
| 22.6 | Kiro IDE |
| 22.3 | Kiro IDE |
| 22.4 | Kiro IDE |
| 22.5 | Kiro IDE |
| 22.2 | Kiro IDE |
| 22.1 | Kiro IDE |
| P2 | Cursor |
| P1 audit | Cursor |
| 1.1 | Cursor |
| 1.2 | Cursor |
| 1.3 | Cursor |
| 1.4 | Cursor |
| 2.1 | Cursor |
| 2.2 | Cursor |
| 2.3 | Cursor |
| 2.4 | Cursor |
| 2.5 | Cursor |
| 2.6 | Cursor |
| 3.1 | Cursor |
| 3.2 | Cursor |
| 3.3 | Cursor |
| 3.4 | Cursor |
| 4.1 | Cursor |
| 4.2 | Cursor |
| 4.3 | Cursor |
| 5.1 | Cursor |
| 5.2–5.4 | Cursor |
| 6.1 | Cursor |
| 6.2–6.3 | Cursor |
| 8.1 | Cursor |
| 9.1–9.2 | Cursor |
| 7.1 | Cursor |
| 7.2 | Cursor |
| 8.2 | Cursor |
| 7.3 | Cursor |
| 8.3 | Cursor |
| 9.3 | Cursor |
| 10.1–10.4 | Cursor |
| 11.1–11.6 | Cursor |
| 12.3 | Cursor |
| 13.1–13.4, 13.6 | Cursor |
| 15.1 | Cursor |
| 17.1 | Cursor |
| 13.5 | Cursor |
| 14.1–14.3 | Cursor |
| 15.2 | Cursor |
| 16.2–16.3 | Cursor |
| 17.3 | Cursor |
| 15.3 | Cursor |
| 16.1 | Cursor |
| 17.2 | Cursor |
| 18.1–18.2 / 18.4 | Cursor |

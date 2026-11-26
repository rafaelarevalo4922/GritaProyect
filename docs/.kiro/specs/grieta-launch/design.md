# Design Document — Phase 2

## 1. Production backend wiring
```mermaid
flowchart LR
  W[Wizard UI] -- debounced PATCH --> SA[Server action: saveDraft]
  SA --> DB[(assessments)]
  C[Camera/pipeline] -- signed upload URL --> ST[(Storage photos/)]
  C --> CP[(crack_photos)]
  R[Result] --> RS[(report_shares)]
  M[Map] --> RPC[[vulnerability_cells]]
  subgraph Shared state
    RL[(rate_limits)]
    GC[(geo_cache)]
    QC[(quake_cache)]
  end
  API[Route handlers] --> RL & GC & QC
```
- **Drafts**: a repository layer `src/lib/data/assessments.ts` with `getOrCreateDraft(session)`, `saveAnswers(id, patch)`; local cache (IndexedDB/localStorage) mirrors unsynced patches and replays them on reconnect (Requirement 16.5).
- **Uploads**: server route returns a signed upload URL (`createSignedUploadUrl`) scoped to the user path; client uploads the already EXIF-stripped JPEG; server verifies object exists and EXIF-free before analysis.
- **Shares**: `report_shares(token text primary key default encode(gen_random_bytes(24),'base64url'), assessment_id, revoked_at)`; `get_shared_report(token)` RPC already in phase 1 schema.
- **Shared state** (migration `0003_shared_state.sql`):
  - `rate_limits(key text, window_start timestamptz, count int, primary key(key, window_start))` + SQL function `hit_rate_limit(key, window_seconds, max)` returning allowed boolean (atomic upsert).
  - `geo_cache(query_hash text pk, payload jsonb, expires_at)`, `quake_cache(cell_id text pk, payload jsonb, expires_at)`.
  - Nominatim global 1 rps: `hit_rate_limit('nominatim', 1, 1)`; on deny, wait up to 1 s once, then return `RATE_LIMITED`.
  - Alternative: Upstash Redis/Vercel KV behind the same `SharedStore` interface; choose one, document it.

## 2. Deployment
- Supabase: production project, run migrations 0001–0003, enable anonymous sign-ins, create bucket, `npm run seed` (demo templates + map cells + sample pros).
- Vercel: env vars from `.env.example`; `NEXT_PUBLIC_DEMO_MODE` per environment; production branch `main`.
- Uptime until Jan 29, 2027: scheduled job (Vercel Cron, daily) hitting `/api/health` which runs a trivial DB query — prevents idle pausing; document the plan, or use a paid tier for that period.
- Monitoring: Vercel logs + simple error boundary reporting to a `client_errors` table (optional).

## 3. Rules as specs
```mermaid
flowchart LR
  RC[".kiro/specs/rules/*.md (rule cards)"] -->|Kiro hook on save| K[Kiro agent]
  RC --> CMP["npm run rules:build (compiler)"]
  K --> CMP
  CMP --> CFG["config/cracks.json, modifiers.json, recommendations.json"]
  CMP --> PBT["tests/property/rules/<id>.prop.test.ts"]
  CMP --> I18N["src/messages/es.json + en.json"]
  CMP --> MET["src/content/methodology.generated.md → /methodology"]
```
Rule card format:
```markdown
---
id: column-horizontal-crack
kind: crack            # crack | combination | modifier | recommendation
when: { element: column, pattern: horizontal, width: [fine, wide, very_wide] }
damage: 3
minLevel: red
text:
  es: "Grieta horizontal en una columna"
  en: "Horizontal crack in a column"
rationale: "Horizontal cracks in columns can indicate flexural or compression damage."
source: "Pending engineer review"
reviewedBy: null
---
Optional notes for engineers.
```
- Compiler (`scripts/rules-build.ts`): parse with gray-matter + Zod, validate unique ids and both languages, merge into config deterministically (sorted by id), emit property test from a template per kind (e.g. crack rule with minLevel → property "any input containing this finding has level ≥ minLevel"), update i18n keys, regenerate methodology content. Idempotent: running twice yields no diff (checked in CI).
- Kiro hooks (`.kiro/hooks/`): `rules-on-save` (run compiler, run the generated tests, summarize), `country-on-save` (scaffold country), `methodology-check` (fail if generated page is stale).
- Country cards in `.kiro/specs/countries/<cc>.md` with hazard table, civil-defense links, currency, locale strings → `config/countries/<cc>.json`.

## 4. seismic-mcp
- `packages/seismic-mcp` using the official MCP TypeScript SDK, stdio transport for Kiro, optional HTTP transport for demo.
- Tools map to existing code: `nearby_earthquakes` → `src/lib/seismic/usgs.ts`; `hazard_level` → `HazardProvider`; `explain_rule` → compiled rules + i18n; `area_summary` → `vulnerability_cells` (k ≥ 5, read-only service key restricted to the RPC).
- Kiro config `.kiro/settings/mcp.json` registers `seismic-mcp` and Context7 for library docs.
- Write-up angle: Kiro used `seismic-mcp` while building (e.g. to check real hazard levels for seed data) and the same server is a B2G product surface.

## 5. Haunted X-ray view
- Component `src/components/result/XRayHouse.tsx`: parametric SVG built from answers: floors (1–5), typology wall texture (adobe blocks, bricks, bricks with columns/beams, frame), open ground floor (missing walls), added floor (different shade + "added later" tag), water tank on roof, slope ground, neighbor of different height.
- Weak points: derived from `diagnosis.reasons` + red flags (mapping reason code → anchor in the drawing). Each weak point: pulsing marker (static under reduced motion), label, tap → reason detail.
- Cracks: drawn as crack lines at their element anchor with damage color.
- Shaking: CSS transform animation (lateral sway increasing per floor, weak points glow); banner "Illustration, not a structural simulation".
- Halloween touch: ghosts ("weak-point spirits") float out of weak points only in the X-ray view; never on red banner copy.
- Accessible: SVG `role="img"` + an ordered list of weak points beside it.

## 6. Live crack overlay
- Web Worker with OffscreenCanvas: downscale frame (320 px), grayscale, Sobel/Canny-like edges, Hough transform for the dominant line and circle detection for the coin (or OpenCV.js if bundle size allows, lazy-loaded).
- Draw outline on an overlay canvas at ≥ 10 fps; show "Coin detected ✓" chip.
- Guidance only (Requirement 22.2). Feature-detect; fallback to static overlay.

## 7. Real AI and credibility
- Enable real adapter for non-demo sessions; spending cap at provider; per-user rate limit (Requirement 17).
- `scripts/ai-eval.ts`: runs adapter on `eval/cracks/*.jpg` with `labels.json`, prints per-field agreement and confusion; results in `docs/ai-eval.md`.
- Engineer review workflow: reviewer edits rule cards (Requirement 19) → compiler → `verified` + `reviewedBy` set by the compiler only when every card in a file is reviewed.
- Golden cases: `tests/unit/golden.test.ts` with inputs/expected levels in `tests/golden/*.json`.

## 8. Feature flags
`config/features.json` (+ env override): `institutionalView`, `reminders`, `prosDirectory`, `liveOverlay`, `realAI`. Read via `src/lib/features.ts`; hidden routes return 404 when off.

## 9. Testing additions
- Integration tests against local Supabase (supabase CLI) for drafts, uploads, shares, RPC k ≥ 5, delete-all-data.
- Property tests generated per rule card; a meta-property: every rule card yields at least one generated test.
- E2E on production URL with `BASE_URL`.
- Visual check of X-ray view at 360/768/1280 (Playwright screenshots).

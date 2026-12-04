# Grieta

Rapid visual seismic screening for self-built homes in Latin America.

> Families answer simple visual questions, photograph cracks, and get a clear traffic-light pre-diagnosis that tells them **whether they should call a structural engineer, and how urgently**.

This is **not** a structural certificate. The app never says a home is "safe", "certified", or "approved".

## Live demo

- **App:** https://grita-proyect.vercel.app
- **One-click demo:** https://grita-proyect.vercel.app/en/demo — Lima red template, no login.
- **Application information (PDF + Word downloads):** https://grita-proyect.vercel.app/en/info
- **Default locale:** Spanish (`/es`), English at `/en`.

Overview files also live in [`docs/overview/`](./docs/overview/) and are served from `/docs/` on the live site.

## The problem

Many families in seismic cities live in homes built without an engineer, often with floors added later. They see cracks and cannot tell a cosmetic crack from a dangerous one. An engineer's visit costs money, so they pay only if they know it is needed.

## How it works

1. Pin an approximate area (≈100 m cell — never a street address).
2. Answer illustrated home questions.
3. Photograph cracks (bank or ID card for scale); confirm AI suggestions.
4. Read green / yellow / red result with reasons, actions, share link + PDF.
5. Optional: monitor cracks over time; explore the community map (k ≥ 5).

```mermaid
flowchart LR
  A[Location + hazard] --> B[Home questionnaire]
  B --> C[Crack photos]
  C --> D[diagnose]
  D --> E[Result / share / PDF]
  E --> F[Map + monitoring]
```

## What Grieta is and is not

| Is | Is not |
| --- | --- |
| A visual pre-diagnosis | A structural certificate |
| A way to decide whether and how soon to call an engineer | A prediction of earthquakes |
| Conservative: unknown answers never help | A replacement for a professional visit |

All rule configs are `verified: false` until a civil engineer reviews them. The result screen shows a "pending review" banner.

## Methodology

- A pure scoring engine in `src/domain/` (no I/O, no dates, no randomness).
- Screening rules are plain-language cards in `.kiro/specs/rules/` (38 cards). `npm run rules:build` compiles them into config, property tests, es/en strings and `src/content/methodology.generated.md`.
- Red flags set a minimum level. The final level is the maximum of the base level and every minimum.
- Public page: `/methodology`. Specs: `.kiro/specs/`.

## Stack

- Next.js 15 (App Router) + TypeScript `strict`
- Tailwind CSS + design tokens
- Supabase (Postgres + RLS + Auth + Storage) — schema ready
- Vitest + fast-check + Playwright (+ axe)
- next-intl (`es` default, `en`)
- Leaflet / OSM · USGS catalog · `@react-pdf/renderer`

## Getting started

```bash
cp .env.example .env.local
npm install
npm run seed    # validates demo templates + map cells
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (redirects to `/es`).

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Local development |
| `npm run build` / `start` | Production build |
| `npm run lint` / `typecheck` | Quality gates |
| `npm test` | Unit + property tests |
| `npm run test:e2e` | Playwright (mobile + desktop) |
| `npm run config:check` | Engine config validation |
| `npm run i18n:check` / `copy:check` | Locale parity + forbidden words |
| `npm run seed` | Demo template + map fixture check |
| `npm run ai:eval` | Crack analyzer agreement report → `docs/ai-eval.md` |

## Deployment (10.1 / Epic 12)

1. Create a Supabase project; run `supabase/migrations/0001_init.sql`, `0002_assessments_updated.sql`, `0003_shared_state.sql`; enable **anonymous** sign-in; confirm the private `photos` bucket.
2. Create a Vercel project from this repo; set env vars from `.env.example` (`NEXT_PUBLIC_*`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_PROVIDER=mock` for demo, `APP_BASE_URL`).
3. Keep `AI_PROVIDER=mock` until a spend cap is configured for a live vision provider.
4. Smoke: private window → `/demo` → red result → Share → PDF; `/map` shows OSM attribution.
5. `npm run seed` with service-role env writes map cells (k ≥ 5) and sample professionals.

## Operations (uptime until 29 Jan 2027)

Vercel Cron (`vercel.json`) hits `/api/health` daily (14:00 UTC). That endpoint runs a trivial Supabase query so the free-tier project does not idle-pause. Alternative: paid Vercel/Supabase for the judging window. Live URL: https://grita-proyect.vercel.app.

**Secrets:** never commit `.env.local`. Service role is server-only. Share links use `report_shares` tokens, not HMAC secrets.

## Data sources & licenses

- OpenStreetMap tiles / Nominatim — © OSM contributors; attribution always shown.
- USGS earthquake catalog — public API via server proxy.
- **Hazard:** city tables in `config/countries/` (national zoning placeholders, `verified:false`). Optional pre-sampled grids in `config/hazard-grid/` — if a GEM-derived raster is ever added, it is **CC BY-NC-SA (non-commercial)** and must stay flagged in the UI/README. Outside coverage → conservative level 4.
- Scoring rules: authored as Markdown cards in `.kiro/specs/rules/` → `npm run rules:build` → `config/` (MIT with the app).

## For institutions: connect Grieta to your AI assistant

`packages/seismic-mcp` exposes four MCP tools over stdio (reuse app logic; `area_summary` respects k ≥ 5):

```bash
npm run mcp:seismic
# or: npx tsx packages/seismic-mcp/src/index.ts
```

Register in Kiro via `.kiro/settings/mcp.json`. Sample questions:

- “What hazard level is Lima at -12.046, -77.043?”
- “Explain rule `crack_08_column_horizontal_fine`.”
- “Which areas of Cochabamba have the highest share of red homes?” → `area_summary`

## Third-party notices

See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) (Lucide ISC, fonts OFL, data sources).

## Privacy

Approximate grid cells only. Shared reports carry city + level, not coordinates. Delete local data in **Settings**. Terms `/terms`, disclaimer `/disclaimer`, privacy `/privacy`.

## Specs & Kiro

Spec-driven via [AGENTS.md](./AGENTS.md) and `.kiro/`. Write-up: [docs/KIRO.md](./docs/KIRO.md), video outline [docs/VIDEO.md](./docs/VIDEO.md), Devpost draft [docs/DEVPOST.md](./docs/DEVPOST.md). Dev log: [docs/DEVLOG.md](./docs/DEVLOG.md).

**CUSTOM AGENT** (`.kiro/agents/safety-reviewer.md`): a safety-reviewer agent checks user-facing changes against Grieta’s safety rules — no wording that calls a home “safe”, “certified” or “approved”, no earthquake predictions, red flags always shown first, and share/map APIs that never leak exact coordinates or assessment ids. It reports **PASS** or **BLOCK** with file:key citations before an epic closes.

### Pre-existing / early tooling note

Early stories (epics **1–18** and the 25 Nov audit/confidence polish) were prototyped in **Cursor** during the submission period and consolidated into this repository on **26 Nov 2026** (that is why git history starts with a large first commit). From that cutover onward, Epic **22** and the continued work in `.kiro/` (specs, steering, hooks, the safety-reviewer agent, MCP registration) were done in **Kiro**. Rules require using Kiro — not using *only* Kiro — so each `docs/DEVLOG.md` entry names the real tool.

## License

MIT — see [LICENSE](./LICENSE).

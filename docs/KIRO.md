# How Grieta was built with Kiro

Honest write-up for Kiroween 2026. Claims below map to `docs/DEVLOG.md` and files in the repo.

## Surfaces used

- **Specs** in `.kiro/specs/` (`grieta`, `grieta-accuracy`, `grieta-evidence`, `grieta-zone-report`, plus `rules/` and `countries/` cards) and epic docs under `docs/epics/`.
- **Steering** in `.kiro/steering/` (`product`, `tech`, `structure`, `hackathon-rules`).
- **Hooks** in `.kiro/hooks/` (8 files: `domain-pbt`, `config-check`, `messages-copy`, `check-a11y-review`, `rules-on-save`, `country-on-save`, `methodology-stale-check`, `tasks-devlog`).
- **Rule / country cards** in `.kiro/specs/rules/*.md` and `.kiro/specs/countries/*.md` → `npm run rules:build` / `countries:build`.
- **Custom agent** (`.kiro/agents/safety-reviewer.md`): a safety-reviewer agent checks user-facing changes against Grieta’s safety rules — no wording that calls a home “safe”, “certified” or “approved”, no earthquake predictions, and red flags always shown first. It also guards playful copy on red results and coordinate leaks on share/map APIs, then returns **PASS** or **BLOCK** with citations.
- **Property-based tests** under `tests/property/` (diagnose invariants, geo rounding, monitoring, generated rule props).
- **MCP**: `packages/seismic-mcp` (stdio) registered in `.kiro/settings/mcp.json`. Context7 is listed there but disabled, and we did not use it.

Early product stories (epics 1–18 + 25 Nov polish) were prototyped in **Cursor** during the submission period and consolidated into this repository on **26 Nov 2026**. From that cutover onward, Epic 22 and continued `.kiro/` work (specs, steering, hooks, safety-reviewer agent, MCP registration) were done in **Kiro**. Each `docs/DEVLOG.md` entry names the real tool.

## Specs vs vibe coding (examples)

| Spec-driven | Would have been vibe-coded without specs |
| --- | --- |
| Pure `src/domain` scoring with injected config + SHA `configVersion` | Mixing fetch/Date into scorers |
| k≥5 map cells; never return assessment ids | Showing raw homes on the map |
| Forbidden-word guard on result/report/landing | Soft “your home is safe” copy |
| Share tokens strip lat/lng/address | Putting coordinates in share URLs |
| Rule cards → compiler → config + i18n + methodology | Editing JSON by hand and drifting copy |

## Steering impact

`tech.md` forced Leaflet `ssr:false`, server-only Nominatim/USGS proxies, and domain purity. `product.md` kept the product promise as “whether/when to call an engineer,” not a certificate.

## Rules-as-spec and hooks

Editing a rule card and running `npm run rules:build` regenerates `config/cracks.json` (and related), property tests under `tests/property/rules/`, i18n reason strings, and `src/content/methodology.generated.md`. The methodology page and result “pending review” banner stay honest while `verified:false`.

## seismic-mcp

Four tools reuse app logic: `nearby_earthquakes`, `hazard_level`, `explain_rule`, `area_summary` (k ≥ 5). Intended both as a Kiro build aid and a B2G surface for institutions.

## Property-based testing

PBT covers design invariants (level monotonicity, growing never lowers level, grid rounding) plus generated rule props. Findings: none that unit tests missed yet at 1000 runs (see DEVLOG).

## Live Kiro run

PENDING: record the `rules-on-save` hook and a `seismic-mcp` call in Kiro IDE, then describe it here with the date and screenshots in `docs/media/`. Do not claim it before it happens.

## What was *not* built only in Kiro

Epics 1–18 and the 25 Nov audit/confidence polish were prototyped in Cursor before the Nov 26 git consolidation — see DEVLOG tool tags. Deploy credentials (Supabase/Vercel), video recording, engineer sign-off, and sales calls are human/ops. Live vision (`FEATURE_REAL_AI`) ships behind a flag with a mock default.

## Powers / third parties

OpenStreetMap tiles + Nominatim, USGS earthquake catalog, Supabase (RLS + Storage + anonymous auth), `@react-pdf/renderer`, optional OpenAI vision when keyed.

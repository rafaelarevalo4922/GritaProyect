# How Grieta was built with Kiro

Honest write-up for Kiroween 2026. Claims below map to `docs/DEVLOG.md` and files in the repo.

## Surfaces used

- **Specs** in `.kiro/specs/grieta/` and `.kiro/specs/grieta-launch/` (`requirements.md`, `design.md`, `tasks.md`) plus epic docs under `docs/epics/`.
- **Steering** in `.kiro/steering/` (`product`, `tech`, `structure`, `hackathon-rules`).
- **Hooks** in `.kiro/hooks/` (domain PBT, config check, i18n/copy guard, rules-on-save, country-on-save, methodology-check, tasks→DEVLOG).
- **Rule / country cards** in `.kiro/specs/rules/*.md` and `.kiro/specs/countries/*.md` → `npm run rules:build` / `countries:build`.
- **Custom agent**: Safety reviewer (`.kiro/agents/safety-reviewer.md`) — audits overclaiming before epic close.
- **Property-based tests** under `tests/property/` (diagnose invariants, geo rounding, monitoring, generated rule props).
- **MCP**: `packages/seismic-mcp` (stdio) registered in `.kiro/settings/mcp.json` with Context7 for library docs.

Implementation also used **Cursor** agents while keeping `.kiro/` as the source of truth (see DEVLOG tool column). Phase 1 epics 1–10 were largely built outside a live Kiro session; phase 2 multiplier work (13–15) is documented here so judges are not misled.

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

## What was *not* built only in Kiro

Deploy credentials (Supabase/Vercel), video recording, engineer sign-off, and sales calls are human/ops. Live vision (`FEATURE_REAL_AI`) ships behind a flag with a mock default.

## Powers / third parties

OpenStreetMap tiles + Nominatim, USGS earthquake catalog, Supabase (RLS + Storage + anonymous auth), `@react-pdf/renderer`, optional OpenAI vision when keyed.

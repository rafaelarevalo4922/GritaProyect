# Epic 22 · Zone history report, recurrence, scenario impact and heat map

**Goal:** A richer, sourced report ("12 earthquakes M ≥ 5 within 100 km, last one 3 years ago…") and a map that sells at a glance, without forecasting.
**Refs:** `.kiro/specs/grieta-zone-report/requirements.md` (R48–R53), `design.md`. **Tool:** Kiro preferred.

## Story 22.1 · Zone history section (P0)
Scope: `history-stats.ts` (pure) + section in result, report and PDF: totals since 1900/1973, magnitude bands, strongest, last M5/M6 with "ago", decade timeline, USGS links, source line.
Acceptance criteria:
- [ ] Fixture of 12 events → exact counts and "last event X years Y months ago".
- [ ] Lima and Cochabamba show real counts from the local catalog with source and build date.

## Story 22.2 · Recurrence statistics (P0)
Scope: `recurrence.ts` (Poisson), completeness years in config, guard < 3 events, rounding, wording with "long-term statistic, not a forecast"; confidence cross-check rule.
Acceptance criteria:
- [ ] Properties green (monotonic in λ and years; P in [0,1)).
- [ ] copy:check passes; no forecast phrasing.

## Story 22.3 · Tsunami section for coastal homes (P1)
Scope: build NOAA tsunami data; coastline distance check; section with reported events and official evacuation link; never use USGS `tsunami` flag as occurrence.
Acceptance criteria:
- [ ] Coastal Lima point shows the section; Cochabamba does not.
- [ ] Each event cites NOAA NCEI.

## Story 22.4 · Scenario impact section (P1)
Scope: MMI descriptions config (es/en, cited), message combining intensity range and home level/reasons, "Scenario, not a forecast" label; no collapse probability.
Acceptance criteria:
- [ ] Demo Lima shows a scenario with MMI range and the matching description.

## Story 22.5 · Risk heat map layers (P0)
Scope: hazard layer (real data) + vulnerability layer (k ≥ 5) with 5-step colorblind-checked green→red palette, legend with ranges and source, "Sample data" badge, fit to city cells, landing map auto-zoom to demo city, optional smooth view, cell panel with link to zone history.
Acceptance criteria:
- [ ] Landing "Neighborhood signal" opens on Lima with visible colored cells (not the whole continent).
- [ ] Deuteranopia simulation screenshot shows distinguishable steps.
- [ ] No request exposes individual homes.

## Story 22.6 · Report order and footnoted sources (P1)
Scope: reorder report sections per R53.1; every number with its source (tooltip in UI, footnote in PDF).
Acceptance criteria:
- [ ] PDF shows sections in order with footnotes; visual snapshot committed.

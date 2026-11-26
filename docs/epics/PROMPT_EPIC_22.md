# Prompt for the agent — Epic 22

```
Read AGENTS.md, .kiro/steering/*, and the new spec .kiro/specs/grieta-zone-report/
(requirements.md, design.md, tasks.md) plus docs/epics/epic-22-zone-report-heatmap.md.

Implement the stories in this order, one at a time: 22.1 → 22.2 → 22.5 → 22.4 → 22.3 → 22.6.
After each story: lint, typecheck, test (property tests at FC_NUM_RUNS=1000), copy:check,
i18n:check, tick tasks.md, DEVLOG entry with the tool used, commit.

Non-negotiable rules:
1. Never forecast. Probabilities are long-term Poisson statistics from the catalog, always followed by
   "This is a long-term statistic, not a forecast. Nobody can predict when an earthquake will occur."
   Round them (nearest 5% above 10%, "less than 10%" below). Fewer than 3 qualifying events → no probability.
2. Recurrence statistics must NOT change the risk index; use them only as a confidence cross-check.
3. Never use the USGS "tsunami" flag as proof that a tsunami happened; only NOAA NCEI records confirm it.
   Show the tsunami section only for coastal homes.
4. Every number shows its source (USGS ComCat with build date, NOAA NCEI with doi, hazard source + license).
5. Do not invent coefficients, completeness years or intensity descriptions: cite the source in code and
   /methodology; if you cannot cite, keep verified:false and mark it UNVERIFIED in docs/AUDIT.md.
6. Map: green→yellow→orange→red 5-step palette checked for color blindness, legend with numeric ranges,
   "Sample data" badge on demo layers, k ≥ 5 cells only, initial view fitted to the city with data
   (landing map must open on Lima with visible colored cells, not the whole continent).
7. Domain functions stay pure (pass `asOf` date in; no Date.now() in src/domain).

When done, show me screenshots of: the result's "Seismic history of your area" for Lima and Cochabamba,
the recurrence sentence, the scenario impact block, the tsunami section (Lima only), and the map with both
layers and legend at 390 and 1280 px.
```

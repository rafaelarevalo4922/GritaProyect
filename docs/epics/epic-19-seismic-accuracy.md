# Epic 19 · Seismic accuracy, uncertainty and confidence

**Goal:** Quantitative, sourced seismic context and an honest confidence level, without ever claiming to predict earthquakes.
**Refs:** `.kiro/specs/grieta-accuracy/requirements.md` (R27–R34) and `design.md`. **Tool: Kiro required** for 19.1–19.6 (core evidence).

## Story 19.1 · No-prediction guarantee (P0)
Scope: add the no-prediction sentence (es/en) to methodology and result; extend `copy:check` with prediction phrases (es/en list in design); add steering rule in `.kiro/steering/product.md`: "Never claim to predict earthquakes".
Acceptance criteria:
- [ ] `copy:check` fails on a test string "el próximo terremoto será" and passes on current copy.

## Story 19.2 · Diagnosis confidence (P0)
Scope: `confidence.ts` per design §3, borderline rule, result chip + "How to improve" tips, stored in diagnosis; property tests (never lowers level; borderline only raises).
Acceptance criteria:
- [ ] Demo Lima shows confidence; removing the coin from a crack lowers confidence and shows the tip.
- [ ] Properties green at 1,000 runs.

## Story 19.3 · Probabilistic hazard value + cross-check (P1)
Scope: `build-hazard-grid` produces numeric PGA grids with provenance; `HazardProvider.getPga`; `hazardLevelFromPga`; cross-check with zoning (max); plain-language probability sentence; provenance stored.
Acceptance criteria:
- [ ] Lima and Cochabamba show a PGA value, source and license; disagreement case test uses the higher level.
- [ ] If grid missing, falls back and states the source.

## Story 19.4 · Site amplification from Vs30 (P1)
Scope: `build-vs30-grid`; `SiteProvider`; `siteClass` combining dataset + answer (worse wins); amplification in config; result "Ground type" line with sources.
Acceptance criteria:
- [ ] Property: worse soil never lowers estimated site shaking.
- [ ] Test where dataset says firm and user says fill → soft/fill class used.

## Story 19.5 · Scenario shaking and recent activity (P1)
Scope: `config/scenarios/{pe,bo}.json` (strongest USGS event within 300 km per demo city + optional published reference scenario with citation); `ScenarioEngine` with a cited IPE; scenario cards labelled "Scenario, not a forecast"; X-ray intensity selector; recent activity counts with "does not indicate imminence" note.
Acceptance criteria:
- [ ] Property: MMI non-increasing with distance.
- [ ] Equation and coefficients cited in code + methodology; if not citable, marked UNVERIFIED in AUDIT.md (no invented coefficients).

## Story 19.6 · Provenance in report (P0)
Scope: store versions/sources per assessment (R33.1); "Data and methods" section in report and PDF; determinism test with stored versions.
Acceptance criteria:
- [ ] Report lists hazard source, soil source, config/rules version, AI model id, app version.

## Story 19.7 · Reference cases (P2)
Scope: `tests/reference/*.json` from public post-earthquake housing damage reports in Latin America (each with citation and URL), expected level ranges, test comparing engine output; mismatches documented in `docs/reference-cases.md`.
Acceptance criteria:
- [ ] ≥ 3 sourced cases, or explicitly reported as not met in AUDIT.md.

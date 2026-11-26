# Epic 2 · Screening engine (P0) — the core

**Goal:** A pure, deterministic, explainable engine that turns inputs into a diagnosis, proven by property-based tests.
**Refs:** design.md §2 (normative), §9; requirements R6, R7.

---

## Story 2.1 · Domain types and schemas
Scope:
- `src/domain/types.ts` and `schemas.ts` (Zod): `AssessmentInput`, `CrackFinding`, `Diagnosis`, enums (Level, Typology, Element, Pattern, WidthBand, Soil, ModifierId, AgeBand, Urgency).
- `levelMax(a,b)`, `levelRank` helpers.
Acceptance criteria:
- [ ] No `any`; JSDoc on exports; `src/domain` imports only `zod`.
- [ ] Unit tests for schema edge cases (floors 0/6 rejected, 9 cracks rejected).

## Story 2.2 · Configuration files and loader
Scope:
- `config/typologies.json`, `modifiers.json` (points, unknownPoints, appliesTo typologies, combination red flags), `cracks.json` (rule table + red flags), `recommendations.json` (code, urgency, triggers, i18n key), `thresholds.json` (yellowAt, redAt, factors, damagePoints, extraPerSevere, maxDamage, vulnWeight), `countries/pe.json`, `countries/bo.json` (city hazard table, civil-defense links, sources).
- Every file: `version`, `verified:false`, `reviewedBy:null`, `sources:[]`, `note:"Placeholder values pending review by a civil engineer"`. Use the placeholder values in design.md §2.2.
- `src/lib/config/schemas.ts` + `load.ts` → frozen typed `EngineConfig` with `configVersion` = hash of all files; `npm run config:check`.
Acceptance criteria:
- [ ] `config:check` passes; removing a field fails with a readable path.
- [ ] Crack rule table is total: every (element, pattern, width) combination resolves (test enumerates all).

## Story 2.3 · Vulnerability, context and damage scoring
Scope (`src/domain/scoring/`): `vulnerability.ts`, `context.ts`, `damage.ts` (incl. unknown → conservative mapping and `growing` +1), `riskIndex.ts`.
Acceptance criteria:
- [ ] Worked-example unit tests: one per typology, one per soil, one per hazard level, cracks with growing flag.
- [ ] Pure: no Date/Math.random/I/O (lint rule `no-restricted-globals` in `src/domain`).

## Story 2.4 · Red flags, levels and reasons
Scope (`src/domain/scoring/`): `redFlags.ts` (per-finding + combinations), `level.ts` (base level from thresholds, max with minLevels), `reasons.ts` (contributions, sorting, red flags first, params for i18n), `diagnose.ts` entry point returning `Diagnosis` with `configVersion`.
Acceptance criteria:
- [ ] Unit test per red flag in design.md §2.2.
- [ ] A clean confined-masonry 1-floor home on firm soil, hazard 2, no cracks → green (example test).

## Story 2.5 · Recommendations
Scope: `src/domain/recommendations/` maps reason codes + level → actions grouped now/month/plan, de-duplicated, each with `because` reason code; red level always includes immediate precautions; cost lines only if configured with a source.
Acceptance criteria:
- [ ] Every level yields ≥ 1 action; red yields ≥ 1 "now" action.
- [ ] Every action code has es/en messages (test reads message files).

## Story 2.6 · Property-based test suite
Scope: `tests/property/arbitraries.ts` (inputs, configs, AI JSON) and suites implementing invariants 1–11 of design.md §9. Default 200 runs, `FC_NUM_RUNS` env override, seed printed on failure. Failures → fix code; log each real finding in DEVLOG "PBT findings" (input, bug, fix).
Acceptance criteria:
- [ ] All properties green with `FC_NUM_RUNS=1000`.
- [ ] DEVLOG updated.

# Epic 13 · Rules as specs with Kiro hooks (P0) — the Kiro multiplier

**Goal:** An engineer edits a plain-language rule card and Kiro wires it end to end: config, property test, translations, methodology page.
**Refs:** R19, R23; design §3. **Tool: Kiro required** (this epic is core evidence for the write-up).

## Story 13.1 · Rule card format and compiler
Scope: define card schema (Zod) for kinds crack | combination | modifier | recommendation; `scripts/rules-build.ts` (gray-matter + Zod) merging deterministically into `config/*.json`; idempotency check; `npm run rules:build`, `npm run rules:check` (no diff after build) in CI.
Acceptance criteria:
- [ ] Invalid card, duplicate id or missing language → build fails with file and field.
- [ ] Running the build twice produces no diff.

## Story 13.2 · Migrate current rules to cards
Scope: convert every existing crack rule, combination red flag, modifier and recommendation into `.kiro/specs/rules/*.md`; compiled config must equal current config (snapshot test) so behavior does not change.
Acceptance criteria:
- [ ] Snapshot test: compiled config == previous config.
- [ ] All existing tests stay green.

## Story 13.3 · Generated property tests, i18n and methodology
Scope: templates per rule kind generating `tests/property/rules/<id>.prop.test.ts`; i18n keys written to es/en; generated methodology content rendered at `/methodology` (rules table grouped by kind, rationale, source, review status).
Acceptance criteria:
- [ ] Meta-test: every card has a generated test that runs.
- [ ] Adding a new card (e.g. "foundation stair-step crack") updates config, test, both languages and `/methodology` in one build.

## Story 13.4 · Kiro hooks
Scope (create inside Kiro, commit `.kiro/hooks/`): `rules-on-save` (compile + run generated tests + summarize), `country-on-save`, `methodology-stale-check`; record a short screen capture of a hook run for the video (`docs/media/hook-run.mp4` or GIF).
Acceptance criteria:
- [ ] Saving a rule card in Kiro triggers the full chain; captured on video.

## Story 13.5 · Country cards
Scope: `.kiro/specs/countries/<cc>.md` → `config/countries/<cc>.json` via the compiler; convert PE and BO; add an example third country card (e.g. EC) behind a feature flag to show extensibility.
Acceptance criteria:
- [ ] New country appears in the location step when its flag is on, with hazard table and civil-defense link.

## Story 13.6 · Safety guarantees panel
Scope: CI writes `public/guarantees.json` (property names, runs, last pass date); methodology page and result "How we decide" render it in plain language.
Acceptance criteria:
- [ ] Panel shows at least: never green with a red flag; wider structural crack never lowers level; "I don't know" never improves the result.

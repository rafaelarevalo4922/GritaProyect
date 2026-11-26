# Epic 16 · Credibility and real AI (P1)

**Goal:** Judges and buyers trust the result.
**Refs:** R24; design §7. **Tool:** any (rule edits go through Epic 13 cards).

## Story 16.1 · Real vision adapter and evaluation
Scope: enable real `CrackAnalyzer` for non-demo sessions (spending cap, rate limit from 11.5); build `eval/cracks/` with ≥ 20 labelled photos (own or openly licensed, attribution file); `scripts/ai-eval.ts` → `docs/ai-eval.md` with per-field agreement; tune prompt; keep mock in demo.
Acceptance criteria:
- [ ] Eval report committed; adapter failures fall back to manual path in production.

## Story 16.2 · Engineer review and golden cases
Scope: share rule cards + methodology page with a civil engineer; apply edits via cards; set `reviewedBy`; add ≥ 5 golden cases (`tests/golden/*.json`) as unit tests. If no reviewer by Dec 2, show "Rules pending professional review" banner on methodology and result.
Acceptance criteria:
- [ ] Either `reviewedBy` filled with consent to be named, or the pending banner is visible.

## Story 16.3 · Hazard data and licenses
Scope: decide grid vs city table; if grid, run `scripts/build-hazard-grid` and include attribution + license note (non-commercial flag); README "Data sources & licenses" (OSM, USGS, hazard source, sample photos).
Acceptance criteria:
- [ ] Attribution visible wherever hazard level is shown; README section complete.

## Story 16.4 · Sales validation evidence (non-code)
Scope: contact ≥ 3 engineers/reinforcement firms and ≥ 1 microfinance institution in Lima or Cochabamba with the demo link; record outcomes (anonymized unless consented) in `docs/validation.md`; ask for a one-line quote usable in the video.
Acceptance criteria:
- [ ] `docs/validation.md` with contacts made, responses, and any consented quote.

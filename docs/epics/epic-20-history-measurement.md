# Epic 20 · Seismic history, crack measurement and questionnaire v2

**Goal:** Evidence-based context (what past earthquakes did here) and a reproducible crack measurement, plus a questionnaire tuned to LATAM self-built homes.
**Refs:** `.kiro/specs/grieta-evidence/requirements.md` (R35–R41), `design.md`. **Tool: Kiro required** for 20.2–20.5.

## Story 20.1 · Historical catalog build (P0)
Scope: `scripts/data/build-quake-history.ts` (USGS FDSN, PE/BO + 300 km, M ≥ 5, 1900→today, paged), output table/JSON with provenance; app reads local first, live API only after `builtAt`.
Acceptance criteria:
- [ ] Re-running the script yields identical output for the same `endtime`.
- [ ] Lima and Cochabamba show nearby strong events from local data with source links.

## Story 20.2 · Historical shaking at location (P1)
Scope: `build-historical-shaking.py` with libcomcat + ShakeMap Atlas; per-cell max MMI and top 5 events; location card line and result card; X-ray "what if" uses these events.
Acceptance criteria:
- [ ] Demo cities show "strongest estimated shaking since 1900" with event, year and USGS link, labelled estimate.
- [ ] Property: risk index unchanged by historical data unless a rule card uses it.

## Story 20.3 · Regional impact of past earthquakes (P1)
Scope: `build-impact.ts` from NOAA NCEI significant earthquakes (PE/BO) with citation; 1–3 events with documented housing impact on methodology and seismic section.
Acceptance criteria:
- [ ] Values match the source exactly; "not reported" for missing fields; doi cited.

## Story 20.4 · Crack measurement with card reference (P0)
Scope: design §3 pipeline: card detection + manual corner adjust, homography, two-tap width with loupe, uncertainty, conservative band mapping, rejections; store mm + σ + method; show in report.
Acceptance criteria:
- [ ] Fixture: card + printed 2.0 mm line → measured 2.0 ± 0.4 mm → band "fine".
- [ ] 45° oblique fixture rejected with tip "hold the phone straight to the wall".
- [ ] Properties green (monotonic bands, boundary → higher band).

## Story 20.5 · Questionnaire v2 + escalation rule (P0)
Scope: three new modifier rule cards and one combination card (design §5) via Epic 13 compiler; flow ≤ 14 visible questions; age skippable.
Acceptance criteria:
- [ ] Generated property tests for the 4 new cards pass.
- [ ] Diagonal crack, width unknown, with previous unrepaired damage → red (test).

## Story 20.6 · Printable crack gauge (P1)
Scope: `/api/gauge.pdf` with card outline check, width lines, ruler, monitoring instructions; link from crack step and monitoring screen.
Acceptance criteria:
- [ ] Printed at 100%, the card outline matches a real card (manual check logged).

## Story 20.7 · Usability timing and messaging (P0, non-code + copy)
Scope: run timed test with ≥ 3 people, log `docs/usability.md`; extend `copy:check` with timing claims (R41) across landing and `docs/DEVPOST.md`.
Acceptance criteria:
- [ ] Median time recorded; if > 6 min, a follow-up trimming task is created.
- [ ] `copy:check` fails on "el próximo terremoto viene" and passes current copy.

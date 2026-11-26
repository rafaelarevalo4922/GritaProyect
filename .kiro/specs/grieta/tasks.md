# Implementation Plan

One story = one prompt. Execute in order. Tick only when the story's acceptance criteria pass and `npm run lint && npm run typecheck && npm test` is green. Details live in `docs/epics/`.

Priority: **P0** required for the demo · **P1** strongly recommended · **P2** if time allows.

## Epic 1 · Foundation — `docs/epics/epic-01-foundation.md`
- [x] 1.1 Repository and tooling (P0) · _R13, R14_
- [x] 1.2 Supabase schema, RLS and storage (P0) · _R1.1, R2.2, R4.6, R8.4, R10.2, R14_
- [x] 1.3 Design system and app shell (P0) · _R13_
- [x] 1.4 Internationalization and copy guard (P0) · _R6.6, R13.1_

## Epic 2 · Screening engine — `docs/epics/epic-02-screening-engine.md`
- [x] 2.1 Domain types and schemas (P0) · _R6_
- [x] 2.2 Configuration files and loader (P0) · _R6.1, R6.4_
- [x] 2.3 Vulnerability, context and damage scoring (P0) · _R6.1_
- [x] 2.4 Red flags, levels and reasons (P0) · _R6.2–R6.5_
- [x] 2.5 Recommendations (P0) · _R7_
- [x] 2.6 Property-based test suite (P0) · _R6.4, R6.5_

## Epic 3 · Location and seismic context — `docs/epics/epic-03-location-seismic.md`
- [x] 3.1 Geo utilities and Nominatim proxy (P0) · _R2.1, R2.2_
- [x] 3.2 Hazard provider (P0) · _R2.3_
- [x] 3.3 USGS nearby earthquakes (P0) · _R2.5_
- [x] 3.4 Location step UI (P0) · _R1, R2_

## Epic 4 · Home questionnaire — `docs/epics/epic-04-home-questionnaire.md`
- [x] 4.1 Wizard framework and autosave (P0) · _R1.2–R1.4_
- [x] 4.2 Illustrated question set (P0) · _R3.1–R3.3, R3.5_
- [x] 4.3 Optional AI help from a home photo (P1) · _R3.4_

## Epic 5 · Crack capture and AI — `docs/epics/epic-05-cracks-ai.md`
- [x] 5.1 Client image pipeline (P0) · _R4.2–R4.4_
- [x] 5.2 Guided camera and crack list (P0) · _R4.1, R4.5, R4.6_
- [x] 5.3 CrackAnalyzer adapters and API (P0) · _R5.1, R5.2, R5.4_
- [x] 5.4 Confirmation step (P0) · _R5.3, R5.5_

## Epic 6 · Diagnosis and report — `docs/epics/epic-06-diagnosis-report.md`
- [x] 6.1 Scoring API (P0) · _R6.4_
- [x] 6.2 Result screen (P0) · _R6.3, R6.6, R7_
- [x] 6.3 Shareable report and PDF (P0) · _R8_

## Epic 7 · Crack monitoring — `docs/epics/epic-07-monitoring.md`
- [x] 7.1 Monitoring domain (P1) · _R9.2_
- [x] 7.2 Home dashboard and crack timeline (P1) · _R9.1, R9.3_
- [x] 7.3 Reminders (P2) · _R9.4_

## Epic 8 · Map and professionals — `docs/epics/epic-08-map-professionals.md`
- [x] 8.1 Community vulnerability map (P0) · _R10_
- [x] 8.2 Professionals directory and leads (P1) · _R11_
- [x] 8.3 Institutional view (P2) · _R15_

## Epic 9 · Landing, demo and monetization — `docs/epics/epic-09-landing-demo.md`
- [x] 9.1 Demo seed and demo mode (P0) · _R12_
- [x] 9.2 Landing page (P0) · _R15_
- [x] 9.3 Settings and data control (P1) · _R14.3_

## Epic 10 · Quality, deployment and submission — `docs/epics/epic-10-quality-launch.md`
- [x] 10.1 Deployment (P0) · _docs + vercel.json; live URL pending credentials_
- [x] 10.2 End-to-end and accessibility (P1) · _R13_
- [x] 10.3 Kiro evidence (P0)
- [x] 10.4 Submission package (P0)

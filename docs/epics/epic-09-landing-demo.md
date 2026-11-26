# Epic 9 · Landing, demo and monetization (P0)

**Goal:** Judges and buyers understand the product in 10 seconds and see it working in one click.
**Refs:** requirements R12, R15; front-end-spec §4.1; product.md (business model).

---

## Story 9.1 · Demo seed and demo mode
Scope:
- `supabase/seed/demo.ts` (admin client, `npm run seed`):
  - Template A "Lima": 3-floor unreinforced masonry with added floor and open ground floor, hazard 4, fill soil, 3 cracks (X-shape wide on load-bearing wall, horizontal on column, plaster map-pattern) → red.
  - Template B "Cochabamba": 2-floor confined masonry, hazard 3, slope, 2 cracks (diagonal fine on partition wall monitored 3 times: growing; hairline vertical beam: stable) → yellow.
  - Map: ~60 synthetic assessments per city over 8–12 cells (≥ 5 per cell), varied levels/typologies, `is_demo=true`.
  - Sample professionals (fictional names, `is_sample=true`).
  - Sample crack photos in `public/demo/` (own photos or openly licensed with attribution in README), recognized by the mock adapter.
- `/demo`: anonymous sign-in → clone templates into the visitor's account → redirect to the Lima result; banner "Demo data"; "Reset demo" (`/api/demo/reset`).
- Demo forces `AI_PROVIDER=mock`.
Acceptance criteria:
- [ ] Fresh private window → result visible in < 20 s on the deployed URL.
- [ ] Two simultaneous visitors are isolated; reset restores templates.

## Story 9.2 · Landing page
Scope: `/` per front-end-spec §4.1 (hero with night band + crack line + small ghost easter egg, how it works, what it means/does not mean, map teaser using demo cells, professionals & institutions with indicative pricing, data & methodology with sources and licenses, footer with GitHub, MIT, OSM attribution, "Built with Kiro for Kiroween 2026").
Acceptance criteria:
- [ ] Lighthouse mobile performance ≥ 80, accessibility ≥ 95.
- [ ] No invented statistics or testimonials; any number has a cited source.

## Story 9.3 · Settings and data control
Scope: language, delete an assessment (cascade + storage), delete all my data, optional email to keep results across devices (magic link), privacy page explaining what is stored.
Acceptance criteria:
- [ ] After "delete all my data", no rows or storage objects remain for that user (test against local Supabase).

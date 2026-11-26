---
inclusion: always
---

# Tech stack and conventions

## Stack
- Next.js (App Router) + TypeScript `strict`.
- Tailwind CSS + design tokens (`src/styles/tokens.css`); Radix primitives where accessibility is hard (dialog, radio group, tabs).
- Supabase: Postgres with RLS, Auth (anonymous sign-in, optional email magic link to keep results), private Storage.
- Zod for every boundary (forms, API, AI output, config).
- Maps: Leaflet + react-leaflet, OpenStreetMap tiles, Nominatim geocoding via server proxy. Client-only (dynamic import, `ssr:false`).
- Seismic data: `HazardProvider` interface (national zoning tables and/or a pre-sampled hazard grid), USGS FDSN Event web service for nearby historical earthquakes (server-side, cached).
- AI (vision): provider-agnostic `CrackAnalyzer` interface; one real vision-LLM adapter chosen by `AI_PROVIDER`; `mock` adapter for tests and demo.
- PDF report: @react-pdf/renderer (server route) + a print-friendly HTML report page.
- i18n: next-intl (`es` default, `en`).
- Tests: Vitest + Testing Library, fast-check (property-based), Playwright (+ @axe-core/playwright).
- Hosting: Vercel + Supabase. License: MIT.

## Hard rules
1. `src/domain/` is pure and deterministic: no I/O, no `Date.now()`, no randomness. The AI never decides the risk level; it only describes photos. The scoring engine decides.
2. All scores, weights, thresholds, hazard tables and copy keys live in `config/` (validated with Zod). Every config file has `verified: boolean`, `reviewedBy: string|null`, `sources: string[]`. Values ship as `verified:false` until reviewed by a civil engineer.
3. **Red flags dominate**: no combination of inputs may produce green when any red flag is present. Covered by property-based tests.
4. Unknown answers are never treated as "good": "I don't know" applies a conservative default.
5. AI output is untrusted: validate; low confidence → ask the user; failure → manual description path. Never crash, never block the flow.
6. Privacy: strip EXIF (incl. GPS) on the client before upload; private bucket, signed URLs; store location rounded to 3 decimals + grid cell; aggregated map shows only cells with ≥ 5 homes.
7. Never output the words "safe", "certified" or "approved" about a home (lint check on message files).
8. Accessibility WCAG 2.1 AA; `prefers-reduced-motion`; works from 360 px.
9. OpenStreetMap: attribution "© OpenStreetMap contributors" on every map; Nominatim max 1 request/second, cached, identified User-Agent.
10. Every story ends with `npm run lint && npm run typecheck && npm test` green.

## Commands
`dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`, `config:check`, `i18n:check`, `copy:check` (forbidden words), `seed`.

## Environment variables
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server), `AI_PROVIDER`, `AI_API_KEY` (server), `NOMINATIM_CONTACT_EMAIL`, `NEXT_PUBLIC_DEMO_MODE`, `APP_BASE_URL`. All documented in `.env.example`.

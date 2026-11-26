# Devpost submission text (draft — verify every claim before submitting)

**Project name:** Grieta

**Tagline:** A 5-minute seismic pre-diagnosis that tells families in self-built homes whether they need an engineer — and how urgently.

**Category:** Frankenstein

**Bonus prizes to tick (only if applicable):** Best Startup Project (only if founder requirements are met) · Bonus Blog Prize · Social Blitz Prize

## Inspiration
Across seismic Latin American cities, many families live in homes built without an engineer, with floors added over time. They see cracks but cannot tell whether they matter, and an engineer's visit is a cost they only pay if they know it is needed.

## What it does
- Places the home on OpenStreetMap and shows the area's seismic hazard (national zoning), nearby earthquakes and historical shaking estimates from USGS data.
- Asks 10–14 illustrated questions about how the home was built ("I don't know" never improves the result).
- Guides crack photos with a standard bank card for scale; AI describes element and pattern, the user confirms, and width is measured from the card.
- Produces a green / yellow / red pre-diagnosis with reasons, red flags, actions by urgency, a confidence level, an X-ray illustration of weak points, and a shareable report/PDF with data provenance.
- Builds an anonymized neighborhood vulnerability map (cells shown only with ≥ 5 homes).
- Never claims a home is safe and never predicts earthquakes.

## How we built it
Next.js, TypeScript, Supabase (Postgres with RLS, private storage), Leaflet + OpenStreetMap, USGS data, a pure scoring engine with property-based tests (fast-check), and Kiro: specs and steering from day one, screening rules authored as rule cards compiled by Kiro hooks into config, tests, translations and methodology, and our own `seismic-mcp` server. Details in `docs/KIRO.md`.

## Challenges
Being useful without overclaiming: separating what science can estimate (hazard, site effects, scenarios) from what it cannot (prediction); measuring cracks reliably from phone photos; keeping a 5-minute flow while staying conservative.

## Accomplishments
- Engine guarantees verified by property-based tests (e.g. a red flag never yields green; a wider structural crack never lowers the level).
- Every result explains itself and states its data sources and versions.

## What we learned
(Write from DEVLOG: what spec-driven development and PBT changed for you.)

## What's next
Civil engineer review of all rules, more countries via country cards, professional marketplace, municipal dashboards.

## Built with
nextjs · typescript · react · tailwindcss · supabase · postgresql · leaflet · openstreetmap · usgs · fast-check · playwright · vercel · kiro · mcp

## Links
- Live app: (production URL)
- Demo (no login): (production URL)/en/demo
- GitHub: (public repo URL)
- Video: (YouTube URL)

## Rules checklist before pressing submit
See `docs/submission/FINAL_CHECKLIST.md`.

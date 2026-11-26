# Devpost draft

**Tagline:** A 5-minute visual check that tells families whether to call a structural engineer — and how urgently.

**Category:** Frankenstein (serious civic tool with a light Kiroween ghost in the X-ray view).

## Description

Grieta helps households in seismic Latin America who live in self-built or informal construction. In about five minutes they pin an approximate area, answer illustrated questions, photograph cracks (coin for scale), and receive a green / yellow / red pre-diagnosis with reasons, actions, an optional X-ray house illustration, and a shareable PDF. The app never claims a home is “safe” or “certified.”

A community map shows anonymized neighborhood cells (k ≥ 5). Families can monitor cracks over time; professionals receive consented leads with a report link (city + level only). Scoring rules live as Markdown cards compiled into config, tests, i18n, and methodology. Institutions can query the same logic through `seismic-mcp`.

## Built with

Next.js 15 · TypeScript · Tailwind · Supabase · Leaflet/OSM · USGS · Vitest · fast-check · Playwright · next-intl · @react-pdf/renderer · Kiro specs/hooks/steering · seismic-mcp · (optional) OpenAI vision

## How to try

1. Open the live URL (add after Vercel deploy).
2. Tap **See a demo** → Lima red template, no login (`/demo`).
3. Or walk the full check: location → home → cracks → result → share / map.

## Links

- Live URL: _(add after Vercel deploy)_
- Demo: `/demo`
- Repo: _(this repository)_
- Video: _(YouTube public link after Epic 18.3)_
- Write-up: [docs/KIRO.md](./KIRO.md)

## Pre-submission checklist (from hackathon rules)

- [ ] Public demo URL works in a private window
- [ ] Video &lt; 3:00, public YouTube, no copyrighted music
- [ ] README has live URL, architecture, licenses, limits
- [ ] KIRO.md honest about tools used
- [ ] Devpost category + built-with filled
- [ ] Submit before Dec 4, 2026, 2:00 pm PT

# Devpost draft

**Tagline:** A 5-minute visual check that tells families whether to call a structural engineer — and how urgently.

**Category:** Frankenstein (serious civic tool with a light Kiroween ghost in the X-ray view).

## Description

Grieta helps households in seismic Latin America who live in self-built or informal construction. In about five minutes they pin an approximate area, answer illustrated questions, photograph cracks (a bank or ID card for scale), and receive a green / yellow / red pre-diagnosis with reasons, actions, an optional X-ray house illustration, and a shareable PDF. The app never claims a home is “safe” or “certified.”

A community map shows anonymized neighborhood cells (k ≥ 5). Families can monitor cracks over time; professionals receive consented leads with a report link (city + level only). Scoring rules live as Markdown cards compiled into config, tests, i18n, and methodology. Institutions can query the same logic through `seismic-mcp`.

## Built with

Next.js 15 · TypeScript · Tailwind · Supabase · Leaflet/OSM · USGS · Vitest · fast-check · Playwright · next-intl · @react-pdf/renderer · Kiro specs/hooks/steering · seismic-mcp · (optional) OpenAI vision

## Inspiration

In seismic cities across Latin America, many families live in homes built without an engineer, often with floors added later. They see cracks but cannot tell whether they matter, and they pay for an engineer only if they know it is needed.

## Challenges

Being useful without overclaiming: separating what science can estimate (hazard, scenarios) from what it cannot (prediction), measuring cracks from phone photos with a bank card for scale, and staying conservative inside a 5-minute flow.

## What we learned

- Writing rules as plain-language cards keeps docs, tests and code in sync (38 cards compiled by `npm run rules:build`).
- A forbidden-word check on result, report and landing text keeps copy honest.
- Property tests state what the engine must never do. At 1,000 runs they found no counterexample yet.
- Built with Kiro for specs, steering, hooks, the safety-reviewer agent and MCP; early product stories were prototyped in Cursor and consolidated on 26 Nov. See `docs/KIRO.md`.

## What's next

Civil engineer review of every rule, more countries through country cards, a professional directory and municipal dashboards.

## How to try

1. Open https://grita-proyect.vercel.app
2. Tap **See a demo** → Lima red template, no login (`/en/demo`).
3. Or walk the full check: location → home → cracks → result → share / map.

## Links

- Live URL: https://grita-proyect.vercel.app
- Demo: https://grita-proyect.vercel.app/en/demo
- Repo: https://github.com/rafaelarevalo4922/GritaProyect
- Video: _(YouTube public link after Epic 18.3)_
- Write-up: [docs/KIRO.md](./KIRO.md)

## Pre-submission checklist (from hackathon rules)

- [ ] Public demo URL works in a private window
- [ ] Video &lt; 3:00, public YouTube, no copyrighted music
- [ ] README has live URL, architecture, licenses, limits
- [ ] KIRO.md honest about tools used
- [ ] Devpost category + built-with filled
- [ ] Submit before Dec 4, 2026, 2:00 pm PT

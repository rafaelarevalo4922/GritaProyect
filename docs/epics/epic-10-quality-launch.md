# Epic 10 · Quality, deployment and submission (P0)

**Goal:** A stable public app and a complete Devpost submission before Dec 4, 2026, 2:00 pm PT.
**Refs:** hackathon-rules.md; requirements R13, R14.

---

## Story 10.1 · Deployment
Scope: Supabase production project (migrations, anonymous auth, bucket, seed); Vercel linked to GitHub with env vars; AI spending cap + rate limits; uptime plan until Jan 29, 2027 (avoid free-tier project pausing: weekly ping job or paid tier); smoke checklist in DEVLOG.
Acceptance criteria:
- [ ] Public URL works in a private window on phone and desktop; demo needs no credentials.
- [ ] No secrets in client bundle or git history.

## Story 10.2 · End-to-end and accessibility
Scope: Playwright (mobile 390×844 + desktop): full check with mock AI (location → home → 2 cracks → confirm → yellow result → share → PDF), demo path, shared report, map cell selection, language switch; axe on landing, check steps, result, report, map (no serious/critical); Lighthouse scores logged.
Acceptance criteria:
- [ ] `npm run test:e2e` green locally and with `BASE_URL` = production.

## Story 10.3 · Kiro evidence
Scope: create the hooks in design.md §10 inside Kiro and commit `.kiro/hooks/`; configure MCP servers used; create the "Safety reviewer" custom agent; make sure DEVLOG records tool used per story and PBT findings.
Acceptance criteria:
- [ ] `.kiro/` contains specs, steering and hooks; screenshots of hooks/MCP for the write-up saved in `docs/media/`.

## Story 10.4 · Submission package
Scope:
- `README.md`: problem, how it works, screenshots/GIF, live URL + demo, architecture (Mermaid from design.md), methodology & limits, data sources and licenses (OSM, USGS, hazard data), privacy, local setup, license.
- `docs/KIRO.md`: Kiro surfaces, specs vs vibe coding (examples), steering impact, hooks, MCP, custom agent, PBT (what it caught that unit tests missed), powers if used.
- `docs/VIDEO.md` (< 3 min): 0:00 problem (self-built homes, cracks, no engineer) · 0:20 start check, map + hazard + nearby quakes · 0:50 home cards · 1:10 crack photo with coin → AI description → user confirms · 1:35 result, reasons, actions, share report · 2:00 monitoring (growing crack) + community map · 2:20 how it was built with Kiro (specs, hooks, PBT running) · 2:50 closing + URL. No copyrighted music or logos.
- `docs/DEVPOST.md`: tagline, description, category Frankenstein, built-with list.
- Run the pre-submission checklist in hackathon-rules.md.
Acceptance criteria:
- [ ] Every checklist item ticked; submitted before the deadline.

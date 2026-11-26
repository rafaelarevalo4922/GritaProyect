# Project status — Grieta (as of 2026-11-24)

Single source of truth for what is done and what remains before the Kiroween deadline (**Dec 4, 2026, 2:00 pm PT / 6:00 pm Bolivia**). Phase 1 = spec `.kiro/specs/grieta/` (epics 1–10). Phase 2 = spec `.kiro/specs/grieta-launch/` (epics 11–18).

## Done (phase 1, local/offline)
| Area | Delivered |
|---|---|
| Foundation | Next.js 15, design system, i18n es/en, Supabase schema + RLS (migrations), tests |
| Engine | Scoring, red flags, recommendations, property-based tests |
| Location | OSM map, Nominatim proxy, hazard (city table + conservative default), USGS quakes |
| Questionnaire | Illustrated wizard, autosave (local), optional AI help (mock) |
| Cracks | Camera flow, quality checks, GPS EXIF strip, mock analysis, confirmation |
| Result | Traffic light, reasons, actions, share + PDF |
| Monitoring | Dashboard, timeline, trend, reminders |
| Map / pros | Community map (synthetic cells), directory, institutional view |
| Landing / demo | `/demo`, landing, settings/privacy |
| Quality | `vercel.json`, Playwright/axe, Kiro hooks, KIRO/VIDEO/DEVPOST drafts |

## Remaining — consolidated
### A. Production backend → Epic 11 (code complete; needs live credentials)
- Draft sync, photo upload, DB shares, map RPC, shared rate-limit/cache, seed + demo clone are implemented.
- Without Supabase env the app still works offline (local drafts; map cells empty until seed).

### B. Deployment and reliability → Epic 12
- Supabase production project (migrations, anonymous auth, bucket, seed), Vercel project + env vars
- Public URL; demo works in a private window without login
- Hosting stays up and free for judges until **Jan 29, 2027** (Supabase free projects can pause when idle)
- E2E + axe against production (`BASE_URL`), Lighthouse on production
- Manual camera test on mobile Safari and Chrome

### C. Kiro "multiplier" features → Epics 13, 14
- Done: rule cards, country cards (PE/BO/EC), seismic-mcp, hooks, methodology, guarantees

### D. Demo "wow" layer → Epic 15
- Done: X-ray house, live overlay (flagged off by default), storytelling + OG image route (15.3)

### E. Credibility and real AI → Epic 16
- Done: 5 golden cases; hazard license notes; OpenAI adapter + `npm run ai:eval` (mock baseline); pending-review banner
- Pending: engineer `reviewedBy` sign-off; replace synthetic eval photos; sales evidence (16.4 → `docs/validation.md`)

### F. Product polish and scope control → Epic 17
- Done: feature flags; `/terms` + `/disclaimer`; UX pass notes in DEVLOG (17.2)
- Pending: delete-all verification against live DB

### G. Submission and bonus prizes → Epic 18
- Done (drafts): KIRO.md, DEVPOST.md, VIDEO.md, media checklist
- Pending: live URL in README; real screenshots/GIFs; record video (18.3); submit Devpost (18.4)
- Bonus: blog post, Social Blitz, optional Best Startup Project

## Risks
| Risk | Mitigation |
|---|---|
| Little visible Kiro usage (phase 1 mostly built elsewhere) | Build epics 13–15 in Kiro; document truthfully in DEVLOG/KIRO.md |
| Production wiring takes longer than expected | Epic 11 first; keep mock fallbacks behind flags |
| Demo breaks during judging | Isolated demo clones, uptime plan, e2e against prod |
| Overclaiming safety | copy:check, disclaimer, engineer review line or "pending review" label |

# Implementation Plan — Phase 2

One story = one prompt. Details in `docs/epics/epic-11 … epic-18`. Tick only when acceptance criteria pass and `npm run lint && npm run typecheck && npm test` is green. Record the tool used in `docs/DEVLOG.md`.

**Tool tags:** [K] = build in Kiro (core evidence for judges) · [A] = any tool allowed.

## Epic 11 · Production backend wiring (P0)
- [x] 11.1 Draft sync [A] · _R16.1, R16.5_
- [x] 11.2 Photo upload to Storage [A] · _R16.2_
- [x] 11.3 Report shares in DB [A] · _R16.3_
- [x] 11.4 Map from RPC [A] · _R16.4_
- [x] 11.5 Shared state for limits and caches [A] · _R17_
- [x] 11.6 Database seed and demo clone [A] · _R18.1_

## Epic 12 · Deployment and reliability (P0)
- [ ] 12.1 Supabase production [A] · _R18_
- [ ] 12.2 Vercel production [A] · _R18.1, R18.3_
- [x] 12.3 Uptime plan [A] · _R18.2_ · _cron + /api/health in repo; live Vercel cron pending deploy_
- [ ] 12.4 Production verification [A] · _R18.4_

## Epic 13 · Rules as specs with Kiro hooks (P0)
- [x] 13.1 Rule card format and compiler [K] · _R19.1, R19.3, R19.4_
- [x] 13.2 Migrate current rules to cards [K] · _R19.1_
- [x] 13.3 Generated property tests, i18n and methodology [K] · _R19.2_
- [x] 13.4 Kiro hooks [K] · _R19.2_ · _hook JSON committed; activate inside Kiro for video_
- [x] 13.5 Country cards [K] · _R19.5_ (P1)
- [x] 13.6 Safety guarantees panel [K] · _R23_

## Epic 14 · Seismic MCP server (P1)
- [x] 14.1 seismic-mcp package [K] · _R20.1, R20.2_
- [x] 14.2 Kiro integration [K] · _R20.2_ · _mcp.json committed; live Kiro session notes pending_
- [x] 14.3 Product documentation [A] · _R20.3_

## Epic 15 · Wow layer
- [x] 15.1 Haunted X-ray house [K] (P0) · _R21_
- [x] 15.2 Live crack overlay [K] (P1) · _R22_ · _behind FEATURE_LIVE_OVERLAY_
- [x] 15.3 Result storytelling polish [K] (P1) · _R21_ · _OG route + crack-line once; WhatsApp preview needs live URL_

## Epic 16 · Credibility and real AI (P1)
- [x] 16.1 Real vision adapter and evaluation [A] · _R24.1, R24.2_ · _openai adapter; mock eval committed; real photos pending_
- [x] 16.2 Engineer review and golden cases [A] · _R24.3, R24.4_ · _5 golden fixtures; pending-review banner while verified:false_
- [x] 16.3 Hazard data and licenses [A] · _R24.5_
- [ ] 16.4 Sales validation evidence [A] (non-code) · _template in docs/validation.md_

## Epic 17 · Scope control and polish (P1)
- [x] 17.1 Feature flags [A] · _R25.1_
- [x] 17.2 Production UX pass [A] · _R25.2_ · _checklist in DEVLOG_
- [x] 17.3 Legal and data control on real DB [A] · _R25.3_ · _/terms+/disclaimer linked; real DB delete still needs live Supabase_

## Epic 18 · Submission and bonus prizes (P0)
- [x] 18.1 Media and README [A] · _checklist + structure; captures after deploy_
- [x] 18.2 Honest Kiro write-up [A] · _R26.2_
- [ ] 18.3 Video [A] · _R26.1_ · _script ready in VIDEO.md_
- [x] 18.4 Devpost and final checklist [A] · _R26.1_ · _draft ready; submit after URL + video_
- [ ] 18.5 Bonus prizes [A] (optional) · _R26.3_

## Suggested schedule (Bolivia time)
| Date | Stories |
|---|---|
| Nov 24–25 | 11.1–11.6 |
| Nov 26 | 12.1–12.3, 17.1 |
| Nov 27–28 | 13.1–13.4 (Kiro) |
| Nov 29 | 15.1 (Kiro), 13.6 |
| Nov 30 | 14.1–14.2 (Kiro), 16.3 |
| Dec 1 | 16.1, 16.2, 16.4, 15.2 if time |
| Dec 2 | 12.4, 17.2, 17.3, 15.3 |
| Dec 3 | 18.1, 18.2, 18.3 (record video) |
| Dec 4 (morning) | 18.4, 18.5 · submit well before 6:00 pm |
Cut order if late: 15.3, 15.2, 13.5, 14.3, 16.1, 14.x.

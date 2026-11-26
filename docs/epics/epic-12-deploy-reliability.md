# Epic 12 · Deployment and reliability (P0)

**Goal:** A public URL that works for judges until Jan 29, 2027.
**Refs:** R18; design §2. **Tool:** any.

## Story 12.1 · Supabase production
Scope: create project; run migrations 0001–0003; enable anonymous sign-ins; create `photos` bucket + policies; run seed; store keys only in Vercel env.
Acceptance criteria:
- [ ] RLS check script passes against production (user B cannot read user A).

## Story 12.2 · Vercel production
Scope: link GitHub repo; set env vars; production build; custom domain optional; `/api/health`.
Acceptance criteria:
- [ ] Private window on phone: landing → demo → result in < 20 s.
- [ ] No secret in client bundle (build output grep).

## Story 12.3 · Uptime plan
Scope: daily Vercel Cron → `/api/health` (DB query) to prevent idle pausing, or paid tier until Jan 29, 2027; document in README "Operations".
Acceptance criteria:
- [ ] Cron visible in Vercel; health endpoint returns 200 with DB check.

## Story 12.4 · Production verification
Scope: run Playwright + axe with `BASE_URL`=production; Lighthouse mobile on landing and result; manual camera test on iOS Safari and Android Chrome; log results and screenshots in DEVLOG and `docs/media/`.
Acceptance criteria:
- [ ] E2E green on production; Lighthouse perf ≥ 80, a11y ≥ 95; camera works on both browsers.

# Epic 7 · Crack monitoring (P1) — the differentiator

**Goal:** Show whether a crack is growing over time, and react.
**Refs:** requirements R9; design.md §2.2 (growing), §5 (`crack_records`); front-end-spec §4.8–4.9.

---

## Story 7.1 · Monitoring domain
Scope: `src/domain/monitoring/`: `trend(records) → 'stable'|'growing'|'insufficient_data'` (growing when band index increases between the first and latest record, or between any two consecutive records); applying growing to a finding and re-diagnosing.
Acceptance criteria:
- [ ] Property: a band increase ⇒ growing ⇒ level not lower than before (invariant 5).
- [ ] Unit tests for 1, 2 and 4 records.

## Story 7.2 · Home dashboard and crack timeline
Scope: `/home` (homes, last level, re-check CTA, monitored cracks with trend arrows, reminder chip) and `/cracks/[id]` (side-by-side photos by date, band steps chart, "Add new photo" with the same overlay + width picker, growing → amber notice and updated level; link to new report).
Acceptance criteria:
- [ ] Demo data shows one stable and one growing crack.
- [ ] Re-scoring after a growing record updates the result and keeps history.

## Story 7.3 · Reminders (P2)
Scope: reminder date per crack; in-app banner on next visit when due; optional email only if the user saved an email (magic link account).
Acceptance criteria:
- [ ] No email is ever sent without a saved, confirmed email.

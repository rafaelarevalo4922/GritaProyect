# Epic 17 · Scope control and polish (P1)

**Goal:** Judges see a focused, finished product.
**Refs:** R25; design §8. **Tool:** any.

## Story 17.1 · Feature flags
Scope: `config/features.json` + env override; flags `institutionalView`, `reminders`, `prosDirectory`, `liveOverlay`, `realAI`, `countryEC`; hidden routes 404; nav hides links.
Acceptance criteria:
- [ ] Production demo shows only the core path + map + X-ray (+ pros if polished).

## Story 17.2 · Production UX pass
Scope: walk the full flow on a phone; fix spacing, tap targets, loading/empty/error states for network, Storage, AI and RPC failures; copy review against content rules; check Spanish and English.
Acceptance criteria:
- [ ] Checklist of 20 screens/states reviewed in DEVLOG with fixes.

## Story 17.3 · Legal and data control on real DB
Scope: `/terms`, `/disclaimer` (pre-diagnosis, not a certificate), linked from landing, result, report; verify "delete all my data" against production DB + Storage.
Acceptance criteria:
- [ ] After deletion, no rows or objects remain for that user (script output in DEVLOG).

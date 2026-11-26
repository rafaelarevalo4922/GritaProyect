# Epic 6 · Diagnosis and report (P0)

**Goal:** A clear, honest result that drives action, and a report professionals and lenders take seriously.
**Refs:** requirements R6–R8; design.md §2.3, §5–6; front-end-spec §4.6–4.7.

---

## Story 6.1 · Scoring API
Scope: `/api/assessments/:id/score` POST: load assessment + confirmed findings + config → `diagnose()` → persist `level`, `risk_index`, `diagnosis`, `config_version`, `status=completed`, `completed_at` → return Diagnosis. Idempotent for same inputs.
Acceptance criteria:
- [ ] Re-scoring unchanged input returns identical diagnosis.
- [ ] Typed errors; owner-only.

## Story 6.2 · Result screen
Scope: `/result/[id]` per front-end-spec §4.6: level header (LevelBadge + exact wording), RiskGauge with "risk index, not a probability", top 3 ReasonRows + expandable full factor list with contribution bars, actions grouped Now / This month / Plan with "because…", cracks with damage chips, seismic context, action bar (Share, Find a professional for yellow/red, Monitor), disclaimer always visible. Red: precautions banner + civil-defense link from country config, no mascot/playful copy.
Acceptance criteria:
- [ ] `copy:check` passes; no forbidden words rendered (e2e text assertion).
- [ ] Level conveyed by icon + word, not color only (axe + manual).
- [ ] Looks complete at 360 and 1280 px (screenshots in DEVLOG).

## Story 6.3 · Shareable report and PDF
Scope:
- Create/revoke share token (`report_shares`), copy link, WhatsApp share URL (`https://wa.me/?text=` + encoded message with link).
- `/report/[token]` print-first page (front-end-spec §4.7) using `get_shared_report`; thumbnails via short-lived signed URLs; area name only.
- `/api/report/:token/pdf` with @react-pdf/renderer mirroring the page (logo, sections, config version, disclaimer).
Acceptance criteria:
- [ ] Revoked token → 404 page.
- [ ] Report never shows exact coordinates, address or other assessments.
- [ ] PDF opens and is ≤ 2 MB with 4 thumbnails.

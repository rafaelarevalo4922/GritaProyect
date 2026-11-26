# Epic 21 · Professional visual polish

**Goal:** Make Grieta look and feel like a funded, trustworthy product for the video and judges.
**Refs:** `.kiro/specs/grieta-polish/requirements.md` (R42–R47), `design.md`. **Tool:** Kiro preferred (use a steering file `.kiro/steering/design-system.md` summarizing design.md §2 so every UI task follows it).

## Story 21.1 · Tokens v2, fonts and icons (P0)
Scope: extend `tokens.css` (color scales, `paper-sunken`, `line`, brand states, level tint/line, typography scale, spacing, radius, shadows, motion tokens); load Plus Jakarta Sans + Inter via `next/font`; tabular numerals utility; install Lucide; create `.kiro/steering/design-system.md`.
Acceptance criteria:
- [ ] Contrast test passes for all new pairs; existing screens still render.
- [ ] `/dev/ui` shows the new scale, shadows, icons and buttons in all states.

## Story 21.2 · Motion primitives (P0)
Scope: `src/components/motion/` with `PageTransition`, `StaggerList`, `CountUp`, `CrackDraw`, `PressScale`, `SheetSpring`, `Skeleton`; `useReducedMotion` wiring; durations/easing from tokens.
Acceptance criteria:
- [ ] Reduced-motion e2e: no transforms, no count-up.

## Story 21.3 · Navigation (P0)
Scope: desktop top app bar; animated mobile bottom nav indicator; sticky check step header with animated 5-segment progress.
Acceptance criteria:
- [ ] Every main section reachable on desktop without the landing.

## Story 21.4 · Result screen redesign (P0) — video hero
Scope: level panel (tint, edge stripe, icon chip, confidence chip, gauge count-up), red-flag block, reason rows with bars, action timeline with linked reasons, framed X-ray with numbered markers and scenario control, 3 seismic stat cards, sticky mobile action bar.
Acceptance criteria:
- [ ] Screenshots for green/yellow/red at 390/768/1280 committed; CLS < 0.05.

## Story 21.5 · Check flow polish (P0)
Scope: choice card states with spring check, dashed "I don't know", auto-advance + undo toast, location hazard card tween on pin move with skeleton, camera dark UI, confirm layout with measurement chip.
Acceptance criteria:
- [ ] Completing the flow with keyboard still works; auto-advance can be undone.

## Story 21.6 · Dashboard redesign (P1)
Scope: header with "New check", home cards with mini X-ray thumbnail, level and confidence chips, results history timeline, cracks with trend badges and next reminder, demo tag + remove, Supabase-first data, empty state.
Acceptance criteria:
- [ ] Demo can be removed; real homes load from Supabase when configured.

## Story 21.7 · Landing hero and sections (P1)
Scope: night hero with animated glowing crack over house illustration, floating result preview card, how-it-works icons, is/is-not columns, map teaser, data sources as text badges (no logos), pros/institutions, footer.
Acceptance criteria:
- [ ] Lighthouse mobile ≥ 85 / a11y ≥ 95; no third-party logos.

## Story 21.8 · Map, professionals and report polish (P1)
Scope: floating glass filter panel + legend, animated cell selection, bottom sheet with mini chart, sample badges; pro cards with sample ribbon and consent sheet; report/PDF document styling with level stripe and tabular numbers.
Acceptance criteria:
- [ ] Screenshots committed; PDF visually matches report page.

## Story 21.9 · States and visual regression (P1)
Scope: skeleton/empty/error/offline for all async surfaces; accessible toasts; Playwright visual snapshots for all screens in design.md §6.
Acceptance criteria:
- [ ] Snapshot suite green; every async surface has 4 states reviewed in DEVLOG.

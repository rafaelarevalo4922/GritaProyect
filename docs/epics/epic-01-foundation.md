# Epic 1 · Foundation (P0)

**Goal:** A runnable, secure, bilingual skeleton with the design system, so every later story only adds features.
**Refs:** tech.md, structure.md, hackathon-rules.md, design.md §5–8, front-end-spec §2, §5.

---

## Story 1.1 · Repository and tooling
**As a** developer **I want** a clean Next.js + TypeScript repo with all tooling **so that** later stories never fight setup.

Scope:
- Next.js App Router with `src/`, TS strict, Tailwind, ESLint, path alias `@/*`.
- Vitest + Testing Library + jsdom; fast-check; Playwright (config + placeholder test); @axe-core/playwright.
- Scripts: `dev build start lint typecheck test test:e2e config:check i18n:check copy:check seed` (placeholders allowed for the last four).
- Folder skeleton from structure.md; `LICENSE` (MIT); `.env.example` with every variable and a comment; `README.md` skeleton; `docs/DEVLOG.md` (header + "PBT findings" + "Tool used per story" sections).
- `.gitignore` for Node/Next/Playwright that does **not** ignore `.kiro/`.

Acceptance criteria:
- [ ] `npm run dev` serves a placeholder; `lint`, `typecheck`, `test` pass (1 unit + 1 property test).
- [ ] `git check-ignore -v .kiro` prints nothing; LICENSE is MIT.

## Story 1.2 · Supabase schema, RLS and storage
**As a** user **I want** my data private by default **so that** nobody else sees my home.

Scope:
- `supabase/migrations/0001_init.sql`: enums (level, typology, element, pattern, width_band, soil, assessment_status, urgency), tables from design.md §5, FKs with `on delete cascade`, indexes (`home_id`, `assessment_id`, `grid_cell_id`).
- RLS on all tables (owner via `homes.owner_id = auth.uid()`); `professionals` public read.
- Functions: `get_shared_report(token)`, `vulnerability_cells(p_city, p_level, p_typology)` (k ≥ 5), both security definer, returning no ids or exact coordinates.
- Private bucket `photos` with path-prefix policy = `auth.uid()`.
- Anonymous sign-in enabled (document dashboard setting in README).
- `src/lib/supabase/{browser,server,admin}.ts`, generated types.

Acceptance criteria:
- [ ] Migration applies on a fresh project.
- [ ] DEVLOG contains an SQL snippet proving user B cannot read user A's assessment.
- [ ] `vulnerability_cells` returns nothing for 4 homes in a cell and a row for 5.
- [ ] Service-role key never appears in client bundles.

## Story 1.3 · Design system and app shell
**As a** user **I want** a calm, trustworthy, consistent interface **so that** I trust the result.

Scope:
- Tokens (`src/styles/tokens.css`): ink, paper, concrete greys, brand accent, level colors (green/amber/brick red), focus ring; AA contrast verified in a unit test of the token pairs.
- Fonts via `next/font` (sans heading + sans body) with fallbacks.
- Components from front-end-spec §5 that are generic: Button, ChoiceCard (radio group semantics), Stepper, ProgressSteps, LevelBadge, BottomSheet, Toast, Skeleton, EmptyState, Disclaimer.
- Brand: logo with crack-line motif (SVG), `CrackLine` divider/loader component, optional mascot SVG for empty/loading states.
- Layout: header (logo, language switch), bottom nav (Home, Check, Map, Pros) on mobile, top nav on desktop.
- Dev-only page `/dev/ui` showing all components and states.

Acceptance criteria:
- [ ] Works at 360/768/1280 px without horizontal scroll.
- [ ] All interactive components keyboard accessible with visible focus; `useReducedMotion` hook exists.

## Story 1.4 · Internationalization and copy guard
**As a** judge or user **I want** Spanish and English **so that** I can understand everything.

Scope:
- next-intl, `src/app/[locale]/`, middleware, `es` default, switch keeps route.
- `src/messages/es.json`, `en.json` with namespaces: common, landing, check, result, report, map, pros, home, errors, demo.
- `scripts/i18n-check.ts` (same keys in both files) and `scripts/copy-check.ts` (fails on forbidden words in `result`, `report` and `landing` namespaces: safe, seguro/segura, certified, certificado, approved, aprobado; allowlist for phrases like "no reemplaza").

Acceptance criteria:
- [ ] `npm run i18n:check` and `npm run copy:check` pass, and fail when a key is missing or a forbidden word is added (tests).
- [ ] No hard-coded user-facing strings in components (lint rule or grep test).

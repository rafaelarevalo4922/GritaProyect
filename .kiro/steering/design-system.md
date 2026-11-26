# Design system — Grieta (“precisión cívica tranquila”)

Use this on every UI task. Tokens live in `src/styles/tokens.css`.

## Direction
Feel like a well-funded public-safety app: clean surfaces, one accent (teal), traffic-light colors only for meaning, motion that explains rather than decorates.

## Color
- **Chrome / actions:** `--color-brand` teal only. Never purple gradients, never level colors for buttons/nav.
- **Levels:** green / amber / red tokens — badges, tint panels, edge stripes. Pair icon + word.
- **Surfaces:** `--color-paper`, `--color-paper-raised`, `--color-paper-sunken`, hairline `--color-line`.
- **Shadows:** `--shadow-1` cards, `--shadow-2` panels, `--shadow-3` sheets/modals. Soft, not multi-layer glow.

## Typography
- **Headings:** Plus Jakarta Sans (`--font-heading`).
- **Body:** Inter (`--font-body`).
- **Numbers** (risk index, tables, gauges): `.tabular-nums`.
- Scale: caption → body → body-lg → title → display. Prefer one clear headline per section.

## Icons
- **Lucide only**, stroke ~1.75–2, same weight app-wide. No emoji in chrome.
- Import from `@/components/icons/lucide` (local Lucide-compatible set). Prefer `lucide-react` when the package is installed.

## Layout & rhythm
- Touch targets ≥ `--touch-min` (48px).
- Wizard max `--wizard-max`; content max `--content-max`.
- Prefer spacing tokens (`--space-*`) over ad-hoc margins.
- Cards: thin border + shadow-1; avoid nesting cards inside cards.

## Motion
- Durations/easing from tokens. Use `src/components/motion/*`.
- Purposeful: crack draw, gauge fill, stagger lists, page slide.
- **Always** respect `prefers-reduced-motion` via `useReducedMotion` — no transforms / count-up when reduced.

## Navigation
- Mobile: bottom nav with animated indicator.
- Desktop (md+): top app bar links (home, check, map, pros). Never leave desktop without a way into main sections.

## Result screen (video hero)
- Large tinted level panel + edge stripe + icon + gauge + confidence chip.
- Separate “why” block; red alerts as plain-language badges (not “0”).
- Actions as Now → Month → Plan timeline with concrete because-lines.
- Sticky mobile action bar: Share + Find a pro.

## Do not
- Invent seismic coefficients or prediction copy.
- Use level red/amber as brand decoration.
- Add second icon libraries or decorative animation noise.

# Epic 4 · Home questionnaire (P0)

**Goal:** Non-technical users describe their home correctly in ~2 minutes through illustrated cards.
**Refs:** requirements R1, R3; front-end-spec §4.3; design.md §2.1.

---

## Story 4.1 · Wizard framework and autosave
Scope:
- Wizard engine: ordered step/question definitions in `src/components/check/flow.ts` with `showIf(answers)` conditions; ProgressSteps (5 steps), back/next, estimated time.
- Draft persistence: every answer PATCHes the assessment (debounced 400 ms) through a server action; `current_step` stored; resume on return.
- Pre-start notice (one line, links to "What this check is").
Acceptance criteria:
- [ ] Killing the tab mid-step and reopening resumes at the same question with answers.
- [ ] Unit tests for `showIf` logic (column questions hidden for adobe/unknown).

## Story 4.2 · Illustrated question set
Scope:
- Questions (order in front-end-spec §4.3) with ChoiceCards and an equal-weight "I don't know".
- Line illustrations (SVG components, consistent stroke, two-tone) for: 6 typologies, added floors, open ground floor, thin vs robust columns, irregular shape/setbacks, heavy roof/water tank, adjacent different height, humidity/exposed rebar, previous damage, plans/permit, age bands. Original drawings only.
- Floors stepper 1–5+.
- All copy in es/en, plain language (< 20 words per hint).
Acceptance criteria:
- [ ] Every question navigable with arrow keys (radio group), each card has an accessible name and alt text.
- [ ] Copy reviewed against content rules (no jargon without drawing).

## Story 4.3 · Optional AI help from a home photo (P1)
Scope: "Help me with a photo" on typology/open-ground-floor questions → client image pipeline (Epic 5.1) → `/api/home/suggest` using the same AI adapter pattern (mock + real) returning `{ typology?, openGroundFloor?, confidence }` → suggestion chip "Looks like: … Is that right?". User decides; suggestion never auto-selects.
Acceptance criteria:
- [ ] Mock adapter fixtures for 3 sample façades (own or openly licensed photos, attributed).
- [ ] Failure is silent (chip not shown) and never blocks the step.

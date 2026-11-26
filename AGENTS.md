# Instructions for coding agents

This repository is spec-driven. Any agent (Kiro, Cursor, Claude, others) follows this workflow.

## Before writing code
1. Read `.kiro/steering/hackathon-rules.md` (mandatory competition rules), `product.md`, `tech.md`, `structure.md`.
2. Read `.kiro/specs/grieta/requirements.md` and `design.md` (at least the sections your story references). For UI stories also read `docs/ux/front-end-spec.md`.
3. Take the first unchecked story in `.kiro/specs/grieta/tasks.md` (or the one the human names) and read it in `docs/epics/`.

## While working
- Implement only that story. No unrelated refactors.
- If the story conflicts with `design.md` or `requirements.md`, stop and report the conflict.
- Keep `src/domain/` pure. Scores and thresholds come only from `config/`.
- Every user-facing string goes in `src/messages/es.json` and `en.json`. Never write "safe", "certified" or "approved" about a home.
- Never commit secrets. Never add `.kiro/` to `.gitignore`. Never create editor-specific rule files as source of truth.

## Before finishing
0. Confirm nothing breaks `hackathon-rules.md` (MUST / MUST NOT / tool-agnostic rule).
1. Run `npm run lint`, `npm run typecheck`, `npm test` (+ `npm run test:e2e` if the story touches a user flow).
2. Check every acceptance criterion.
3. Tick the story in `tasks.md`.
4. Add a `docs/DEVLOG.md` entry: date, story, **tool used**, what was done, decisions, PBT findings.
5. Commit: `feat(<story id>): <summary>`.

# Pre-submission audit prompt (read-only)

Run this as a **read-only** audit. Do not implement fixes until the human approves.

## Scope
Repo root: this project (`grieta/`). Read:
- `AGENTS.md`, `.kiro/steering/*`
- `.kiro/specs/grieta/{requirements,design,tasks}.md`
- `docs/epics/*` (including 19–21), `docs/STATUS.md`, `docs/DEVLOG.md`, `docs/KIRO.md`, `README.md`
- `docs/submission/FINAL_CHECKLIST.md`

## Commands (record exit + one-line evidence)
```
npm run lint
npm run typecheck
npm test
FC_NUM_RUNS=100 npm test -- tests/property
npm run config:check
npm run i18n:check
npm run copy:check
npm run rules:build && git diff --exit-code config/
```
Also note: git commit count, whether `.kiro/` is tracked, presence of `THIRD_PARTY_NOTICES.md`, production URL.

## Output
Overwrite `docs/AUDIT.md` with:
1. Summary table PASS / FAIL / UNVERIFIED counts
2. Command gate table
3. Story × criterion table for open epics 19–21 and known submission blockers
4. Human checklist (eligibility, keys, Vercel, video, Devpost)
5. Verdict: **GO** or **NO-GO** with top 10 blockers ordered by risk
6. Proposed next prompts (P2→P10) — do not start them in this pass

## Rules
- Mark **PASS** only with file + command evidence from this run
- Mark over-ticked `[x]` stories without prod evidence as **UNVERIFIED** or **FAIL**
- Never invent seismic coefficients or claim prediction accuracy
- English only in `docs/AUDIT.md`

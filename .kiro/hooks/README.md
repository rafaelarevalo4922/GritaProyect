# Kiro agent hooks

Committed so the repo demonstrates deliberate Kiro usage (hackathon G5).
Create/activate these inside Kiro IDE; keep this folder in git (never gitignore `.kiro/`).

| Hook file | Trigger | Action |
| --- | --- | --- |
| `domain-pbt.json` | save `src/domain/**` | `npm test -- tests/property` |
| `config-check.json` | save `config/**` | `npm run config:check` |
| `messages-copy.json` | save `src/messages/**` | `npm run i18n:check && npm run copy:check` |
| `check-a11y-review.json` | save `src/components/check/**` | Prompt: review accessible names + ≥48 px targets |
| `tasks-devlog.json` | change `.kiro/specs/grieta/tasks.md` | Prompt: append DEVLOG entry template |
| `rules-on-save.json` | save `.kiro/specs/rules/**` | `npm run rules:build` + generated tests |
| `methodology-stale-check.json` | pre-commit | `npm run rules:check` |
| `country-on-save.json` | save `.kiro/specs/countries/**` | `npm run rules:build` |

Custom agent: [../agents/safety-reviewer.md](../agents/safety-reviewer.md).

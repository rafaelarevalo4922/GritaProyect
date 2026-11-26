# How we used Kiro (template for docs/KIRO.md)

Fill every section from `docs/DEVLOG.md` and repo files. Write only what actually happened; judges can check `.kiro/` and git history. Delete any section that does not apply.

## Summary
One paragraph: which parts were built with Kiro, which with other tools and why (e.g. "the initial scaffold was built with another editor while we waited for hackathon credits; specs and steering existed in Kiro format from day one; the rules-as-spec system, hooks, MCP server and stories X–Y were built in Kiro").

## Kiro surfaces used
IDE / CLI / Web / Crew: what each was used for and how they differed in practice.

## Spec-driven development
- How `requirements.md` (EARS), `design.md` and `tasks.md` were structured across four specs (`grieta`, `grieta-launch`, `grieta-accuracy`, `grieta-evidence`, `grieta-polish`).
- One concrete example where the spec prevented a mistake or rework.
- Spec vs vibe coding: when we used each and what we observed.

## Steering
`product.md`, `tech.md`, `structure.md`, `hackathon-rules.md`, `design-system.md`: one example of a response that changed because of steering (e.g. agent refused to write "safe" in copy; kept `src/domain` pure).

## Agent hooks
For each hook in `.kiro/hooks/`: trigger, what it does, what it saved us. Highlight the rules-as-spec chain (rule card → config + property test + i18n + methodology). Link the screen capture in `docs/media/`.

## MCP
- `seismic-mcp` (our own): tools, and two real moments it was used during development.
- Context7 / others: what documentation it provided and an error it avoided.

## Property-based testing
Invariants (list), number of runs in CI, and "PBT findings" from DEVLOG: what PBT caught that unit tests missed (input, bug, fix). If nothing was caught, say so.

## Custom agents / powers
Only if used: name, purpose, effect.

## What we would do differently
Two honest lines.

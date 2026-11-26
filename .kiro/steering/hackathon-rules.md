---
inclusion: always
---

# Kiroween 2026 rules: compliance guardrails for every agent

Source: official Kiroween 2026 page and rules on Devpost (kiroween.devpost.com and /rules), read on 2026-11-23. If anything here conflicts with the official rules, the official rules win.

## Key dates (Pacific Time → Bolivia time)
- Submission deadline: **Dec 4, 2026, 2:00 pm PT (6:00 pm Bolivia)**. No extensions.
- Kiro credits request deadline: Dec 1, 2026, 12:00 pm PT (4:00 pm Bolivia). Credits expire Dec 31, 2026.
- Judging: Dec 16, 2026 – Jan 29, 2027. Winners around Feb 3, 2027.
- The app must stay **online and free for judges until Jan 29, 2027**.

## MUST
1. Build with **Kiro** (IDE, CLI, Web and/or Crew). Insufficient Kiro use can lead to disqualification.
2. **`/.kiro` at repo root** with specs, hooks and steering. **Never add `.kiro/` or subfolders to `.gitignore`.**
3. **New project only** (work started on/after Oct 30, 2026). Disclose any pre-existing code. Frameworks and starter templates are allowed.
4. **Public GitHub repo** with all code, assets and setup instructions.
5. **Open-source license** (MIT) detected in the GitHub "About" section.
6. **Working public URL.** Our plan: one-click demo, no credentials.
7. **Text description** of features.
8. **Demo video < 3 minutes**, public on YouTube, app running on its intended device.
9. **Kiro usage write-up**: surfaces used, custom agents, agent hooks, specs vs vibe coding, steering, MCP, property-based testing, powers, third-party integrations.
10. **All materials in English** (or with English translation).
11. **One category**: this project = **Frankenstein** (fallback: Costume Contest).
12. **Authorized use** of every SDK, API, dataset and asset: OpenStreetMap/Nominatim policies and attribution; check data licenses (e.g. GEM hazard map is CC BY-NC-SA: attribution, non-commercial; commercial use needs a license).

## MUST NOT
1. Do not delete, rename or ignore `.kiro/`.
2. No third-party trademarks, logos, copyrighted music or images without permission (sample photos must be our own or openly licensed with attribution).
3. No reuse of pre-Oct-30 code without disclosure.
4. No funding/contracts/commercial licenses from the Sponsor or Administrator.
5. No paywall or expiring trial before Jan 29, 2027.
6. No secrets in the repo or its history.
7. Video not longer than 3 minutes.

## Tool-agnostic rule
- Specs and steering live only in `.kiro/`. No editor-specific source-of-truth files (`.cursor/rules`, `.cursorrules`, `.windsurfrules`...). A pointer file may only say "read AGENTS.md and .kiro/".
- The project runs with plain `npm` commands; no editor-specific dependencies.
- Every story is tracked in `.kiro/specs/grieta/tasks.md`.
- `docs/DEVLOG.md` records **which tool built each story** (Kiro IDE / Kiro CLI / other). The write-up must reflect real Kiro usage.

## Judging (20% each)
Potential impact · Technological implementation (deliberate, varied Kiro use) · Design (complete, polished) · Innovation/idea (unusual combinations, public data) · Presentation (end-to-end video, problem + audience, memorable). Stage one is pass/fail on theme fit and required tools.

## Pre-submission checklist
- [ ] `.kiro/` committed at root with specs, steering, hooks; `git check-ignore -v .kiro` prints nothing
- [ ] Repo public, MIT detected in About
- [ ] Public URL works in a private window; demo needs no credentials; hosting will not pause before Jan 29, 2027
- [ ] Video < 3:00, public on YouTube, no copyrighted music/logos
- [ ] README, KIRO.md and Devpost text in English
- [ ] Category: Frankenstein
- [ ] No secrets in history
- [ ] Submitted before Dec 4, 2026, 2:00 pm PT (6:00 pm Bolivia)

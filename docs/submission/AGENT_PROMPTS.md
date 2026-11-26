# Final prompts for the coding agent (one block = one prompt)

Each prompt assumes the agent first reads `AGENTS.md` and `.kiro/steering/*`. Run them in order. After each: lint, typecheck, test, tick tasks, DEVLOG entry with the tool used.

## P1 · Audit (run first)
Use `docs/prompts/AUDIT_PROMPT.md` as-is. Wait for `docs/AUDIT.md` and approve fixes.

## P2 · Result review leftovers
```
Fix remaining items from the Lima result review:
1) Confidence must apply every penalty in config/confidence.json (hazard from zoning/default, soil source, photos without card, unconfirmed cracks). Never show "100%" together with an improvement tip; show tips only when a penalty exists.
2) Next to the gauge show "Home vulnerability index — not an earthquake probability" (es/en) and render values ≥ 90 as "90+".
3) Every action's "because" must reference its triggering reason in plain language, never "level.red".
4) No raw enum or code may render anywhere (typology, element, pattern, reason ids): add an e2e assertion that scans visible text of /result/demo for snake_case tokens.
Acceptance: unit tests for confidence edge cases; e2e passes on demo red, yellow and a green fixture.
```

## P3 · Hazard follows the pin (Kiro)
```
On the location step, recompute hazard every time the pin moves (debounced 400 ms) via /api/hazard. Fix the "outside coverage" default for points inside Peru/Bolivia: map coordinates to the correct department/province zoning (point-in-polygon over a simplified admin boundary GeoJSON with license noted, or a lat/lng lookup table for supported cities with the nearest-city fallback within 50 km). Verify Lima = zone 4 against the official E.030-2018 annex and update the source label to "E.030-2018 seismic zoning" (keep engine configs verified:false). Show which source was used.
Acceptance: moving the pin from Lima to Cusco to Cochabamba changes level/source correctly; test with 6 fixed coordinates.
```

## P4 · Historical shaking at location — story 20.2 (Kiro)
```
Implement story 20.2 from docs/epics/epic-20-history-measurement.md. If ShakeMap grids cannot be processed in time, implement a reduced version: for the top significant events within 300 km (local catalog), compute an estimated intensity at the site with a published intensity prediction equation cited in code and /methodology, label it "estimate", and show "Strongest estimated shaking here since 1900". Never invent coefficients: if no citable equation is implemented, show only the event list and mark the requirement UNVERIFIED in docs/AUDIT.md.
```

## P5 · Persist results in Supabase
```
When Supabase is configured, save every completed assessment (answers, findings, diagnosis, provenance) to the database under the anonymous user and list homes/results on /home from the DB; keep localStorage only as offline cache that syncs on reconnect. Demo homes stay isolated per visitor and tagged Demo.
Acceptance: complete a check, open /home in the same browser after clearing localStorage → result still listed.
```

## P6 · Production (with human)
```
Walk me through stories 12.1–12.4 step by step (I run dashboard actions): apply migrations 0001–0003, enable anonymous auth, create bucket, run seed with the service key, configure Vercel env vars, deploy, enable daily cron on /api/health, run e2e + axe against PLAYWRIGHT_BASE_URL, and record results in DEVLOG. Stop after each step and ask me to confirm.
```

## P7 · Kiro evidence (in Kiro, recorded)
```
In Kiro: (1) add a new rule card .kiro/specs/rules/foundation-stair-step-crack.md, let the rules-on-save hook compile config, generate the property test, update es/en and /methodology; (2) call seismic-mcp hazard_level and nearby_earthquakes for Lima and use the result to validate seed data; (3) log both in DEVLOG with screenshots in docs/media/.
```

## P8 · Third-party notices
```
Create THIRD_PARTY_NOTICES.md with the Lucide ISC license (icons were vendored locally), font licenses (SIL OFL for Inter and Plus Jakarta Sans), and other bundled assets; link it from README and the footer. Retry `npm install lucide-react` and switch to the package if network allows.
```

## P9 · Dashboard and landing polish (21.6, 21.7)
```
Implement stories 21.6 and 21.7 from docs/epics/epic-21-visual-polish.md following .kiro/steering/design-system.md. Commit Playwright screenshots at 390/768/1280.
```

## P10 · Submission docs
```
Using docs/submission/README_OUTLINE.md, KIRO_TEMPLATE.md and DEVPOST.md, write README.md, docs/KIRO.md and docs/DEVPOST.md from DEVLOG and the repo. Every claim must be traceable; do not overstate Kiro usage; do not present synthetic AI eval as real accuracy. Insert real screenshots from docs/media/.
```

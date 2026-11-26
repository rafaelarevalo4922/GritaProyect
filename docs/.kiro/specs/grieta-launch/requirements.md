# Requirements Document — Phase 2: Launch, Kiro multipliers and wow layer

## Introduction
Phase 1 (`.kiro/specs/grieta/`) delivered the full product locally. Phase 2 makes it live, credible and memorable for Kiroween judges: production backend, deployment, rules-as-spec automation with Kiro hooks, an own MCP server, a visual "wow" layer, real AI, and the submission package. Phase 1 requirements still apply.

## Requirement 16: Production persistence
**User story:** As a user, I want my check, photos and report saved in the cloud, so I can return and share it.
1. WHEN a user answers a question THE SYSTEM SHALL persist the draft assessment in Supabase (debounced) and resume it from the database on any visit with the same session.
2. THE SYSTEM SHALL upload crack photos to the private `photos` bucket under `<uid>/<assessment>/<finding>/` and store their paths in `crack_photos`.
3. THE SYSTEM SHALL create, resolve and revoke share links through the `report_shares` table (random tokens ≥ 128 bits); in-memory tokens SHALL be removed.
4. THE community map SHALL read from the `vulnerability_cells` RPC (k ≥ 5); synthetic in-code cells SHALL only be used in unit tests.
5. IF Supabase is unreachable THEN THE SYSTEM SHALL show a clear retry state and SHALL NOT lose answers already entered on the device.

## Requirement 17: Serverless-safe shared state
1. Rate limits (AI analysis, geocoding, PDF) SHALL be enforced with a shared store (database table or KV), not process memory.
2. The Nominatim 1 request/second limit and caches (geocoding 24 h, USGS 24 h) SHALL be shared across instances.
3. WHEN the shared store is unavailable THE SYSTEM SHALL fail safe (deny AI/geocoding with a friendly message), never exceed provider limits.

## Requirement 18: Live deployment and uptime
1. THE app SHALL be reachable at a public HTTPS URL, with the demo usable in a private window without login.
2. THE deployment SHALL remain available and free for judges until Jan 29, 2027, including a keep-alive or plan that prevents database pausing.
3. Secrets SHALL exist only in server environment variables.
4. E2E and accessibility suites SHALL pass against the production URL.

## Requirement 19: Rules as specs (Kiro multiplier)
**User story:** As a civil engineer without coding skills, I want to add or edit a screening rule in plain language, so it reaches the app with tests and documentation automatically.
1. Each screening rule SHALL be authored as a Markdown rule card in `.kiro/specs/rules/` with front matter (id, kind, conditions, damage level or points, minLevel, i18n texts es/en, rationale, source, reviewedBy).
2. WHEN a rule card is created or changed THE Kiro hook SHALL regenerate the corresponding `config/*.json` entries, generate or update its property-based test, update `es.json`/`en.json` keys and regenerate the public methodology page.
3. A compiler script (`npm run rules:build`) SHALL perform the same generation deterministically so CI and non-Kiro environments produce identical output.
4. THE build SHALL fail if a rule card is invalid, duplicates an id, or lacks either language.
5. A country card in `.kiro/specs/countries/` SHALL scaffold a new country (hazard table, civil-defense links, locale texts) through a hook and the same compiler.

## Requirement 20: Seismic MCP server
1. THE repository SHALL include an MCP server package (`packages/seismic-mcp`) exposing tools: `nearby_earthquakes(lat,lng,radiusKm,minMag)`, `hazard_level(lat,lng)`, `explain_rule(ruleId)`, `area_summary(city)` (aggregated, k ≥ 5).
2. THE server SHALL reuse the app's adapters/domain (no duplicated logic) and SHALL be configured in `.kiro/settings/mcp.json` for development.
3. THE README SHALL document how institutions could connect it to an AI assistant (product angle).

## Requirement 21: Haunted X-ray view (wow layer)
**User story:** As a user, I want to see where my home is weak, so I understand the result instantly.
1. THE result screen SHALL offer an "X-ray" view: an illustrated cross-section generated from the answers (floors, typology, open ground floor, added floors, tank on roof) with each weak point highlighted and labelled by its reason.
2. THE view SHALL include an optional shaking animation that emphasizes weak points, labelled "Illustration, not a structural simulation", disabled under reduced motion.
3. Confirmed cracks SHALL appear at their element (wall, column, beam, base) in the drawing.
4. The X-ray view SHALL be keyboard accessible and every highlighted point SHALL have a text equivalent.

## Requirement 22: Live crack overlay
1. WHEN the camera is open THE SYSTEM SHOULD detect and outline a dominant crack-like line and a circular reference (coin) on-device, at ≥ 10 fps on a mid-range phone, as visual guidance only.
2. The overlay SHALL never set the width band automatically; it only helps framing. Final values come from the analysis + user confirmation.
3. IF the device cannot run it THEN THE SYSTEM SHALL fall back to the static guide overlay.

## Requirement 23: Safety guarantees panel
1. THE methodology page and result "How we decide" section SHALL list the engine guarantees verified by property-based tests (e.g. never green with a red flag; a wider structural crack never lowers the level; "I don't know" never improves the result) with the number of generated cases in the latest CI run.

## Requirement 24: Real AI and credibility
1. A real vision AI adapter SHALL be enabled for non-demo users with a spending cap, while demo mode stays on the mock adapter.
2. An evaluation set of ≥ 20 labelled crack photos (own or openly licensed) SHALL measure agreement per field; results SHALL be recorded in `docs/ai-eval.md`.
3. Config files SHALL show `verified:true` and `reviewedBy` only after a civil engineer review; otherwise the UI SHALL display "Rules pending professional review".
4. ≥ 5 golden cases (inputs + expected level) SHALL be added as unit tests; if reviewed, the reviewer is named.
5. THE hazard data source and its license SHALL be stated in the UI and README; non-commercial data SHALL be flagged.

## Requirement 25: Scope control and polish
1. Feature flags SHALL hide surfaces not ready for judges (e.g. institutional view, reminders) without deleting code.
2. All production error and empty states SHALL be designed and translated.
3. Terms and disclaimer pages SHALL exist and be linked from the landing, result and report.

## Requirement 26: Submission and bonus prizes
1. Video < 3 min on YouTube, README with live URL and screenshots, Devpost text in English, category Frankenstein.
2. KIRO.md SHALL truthfully state which parts were built with Kiro and which with other tools, based on DEVLOG.
3. Optional bonus entries: public blog post about Kiro and the project (Bonus Blog Prize), social post starting with #KiroweenHackathon26 (Social Blitz), Best Startup Project materials if the team qualifies.

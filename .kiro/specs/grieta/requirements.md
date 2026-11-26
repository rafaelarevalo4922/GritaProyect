# Requirements Document (PRD)

## Introduction
Grieta is a mobile-first web app that performs a guided rapid visual seismic screening of self-built homes in Latin America. It combines (1) the seismic hazard of the location, (2) a visual questionnaire about how the home was built, and (3) AI-assisted classification of crack photos confirmed by the user, into an explainable traffic-light pre-diagnosis with prioritized actions and a shareable report for engineers.

### Goals
- G1: A family completes a check in ≤ 5 minutes on a phone.
- G2: Every result is explainable (reasons + data) and never claims the home is safe.
- G3: Conservative by design: any red flag leads to yellow or red.
- G4: Produce value for B2B buyers (qualified leads, anonymized vulnerability map).
- G5: Demonstrate deliberate Kiro usage (specs, steering, hooks, MCP, property-based tests).

### Out of scope (hackathon)
Structural calculations, official certificates, payments, native apps, offline mode, IoT sensors.

### Glossary
- **Assessment**: one check of one home at one moment.
- **Hazard level**: seismic hazard class of the location (1 low – 4 very high) derived from configuration.
- **Typology**: construction system (adobe, unreinforced masonry, confined masonry, RC frame with infill, light frame, unknown).
- **Modifier**: a vulnerability factor that adds or subtracts points (soft story, added floors, slope...).
- **Crack finding**: one confirmed crack with element, pattern, width band and damage level.
- **Red flag**: a finding or answer that forces at least a minimum level regardless of the score.
- **Level**: green, yellow or red.

---

## Requirement 1: Start without friction
**User story:** As a family member, I want to start the check immediately, so I don't give up before seeing value.
1. WHEN a visitor taps "Start my check" THE SYSTEM SHALL create an anonymous session without email or password.
2. THE SYSTEM SHALL show a 5-step progress indicator (Location, Home, Cracks, Confirm, Result) and an estimated time.
3. THE SYSTEM SHALL autosave every answer so that WHEN the user returns on the same device THE SYSTEM SHALL resume at the last step.
4. THE SYSTEM SHALL show, before the first step, a one-line notice: the check is a pre-diagnosis and does not replace an engineer.

## Requirement 2: Location and seismic context
**User story:** As a user, I want to place my home on a map, so the check considers how strongly the ground may shake there.
1. THE SYSTEM SHALL let the user search an address (Nominatim through a server proxy) or drop/drag a pin on an OpenStreetMap map, or use device location after explicit permission.
2. THE SYSTEM SHALL store only coordinates rounded to 3 decimals and the grid cell id; search text SHALL NOT be stored.
3. THE SYSTEM SHALL compute the hazard level (1–4) through the `HazardProvider` for supported countries (PE, BO); IF the location is outside supported coverage THEN THE SYSTEM SHALL use the most conservative level (4) and say so.
4. THE SYSTEM SHALL ask one soil question ("Is your home on a slope, on filled ground, near a riverbank, or on firm flat ground / I don't know") and map it to a soil class; "I don't know" SHALL map to the conservative class.
5. THE SYSTEM SHALL show up to 5 significant historical earthquakes (M ≥ 5.5) within 300 km from the USGS catalog, cached server-side for 24 h; IF the service fails THEN THE SYSTEM SHALL continue without them.
6. Every map SHALL display "© OpenStreetMap contributors".

## Requirement 3: Home questionnaire
**User story:** As a user with no technical knowledge, I want simple visual questions, so I can describe my home correctly.
1. THE SYSTEM SHALL present each question as illustrated cards with one-line explanations and an "I don't know" option.
2. THE SYSTEM SHALL collect: typology, number of floors (1–5+), floors added later without an engineer, open ground floor (garage/shop with few walls), column thickness relative to floors, irregular shape or setbacks, heavy roof or water tank on the roof, attached to a neighbor of different height, visible humidity/corrosion/exposed rebar, previous earthquake damage, built with plans or permit, approximate age.
3. THE SYSTEM SHALL show only relevant questions (e.g. column questions only for typologies with columns).
4. THE SYSTEM SHALL allow optional photos of the façade and ground floor to help the user answer (AI may suggest an answer; the user always decides).
5. "I don't know" SHALL apply the conservative value defined in configuration.

## Requirement 4: Guided crack photos
**User story:** As a user, I want help taking useful photos of cracks, so the analysis is reliable.
1. THE SYSTEM SHALL guide each photo with a camera overlay: frame the whole crack, place a coin or card next to it, good light, one photo close and one from 2 m away.
2. THE SYSTEM SHALL accept 0–8 cracks per assessment, each with 1–2 photos (JPG/PNG/HEIC converted), max 10 MB each, resized client-side to ≤ 2000 px.
3. THE SYSTEM SHALL strip EXIF metadata (including GPS) on the device before upload.
4. THE SYSTEM SHALL run a quality check (blur, darkness, crack not visible) and ask to retake when it fails, allowing the user to continue anyway.
5. THE SYSTEM SHALL allow "I have no cracks" and SHALL still produce a result.
6. Photos SHALL be stored in a private bucket accessible only to the owner; the user SHALL be able to delete them.

## Requirement 5: AI crack description and user confirmation
**User story:** As a user, I want the app to read my photos but let me confirm, so the result is not a black box.
1. WHEN photos are uploaded THE SYSTEM SHALL request from the `CrackAnalyzer`: element (load-bearing wall, partition wall, column, beam, slab/ceiling, foundation/base, plaster only, unknown), pattern (diagonal, x_shape, horizontal, vertical, stair_step, map_pattern, unknown), width band (hairline <1 mm, fine 1–3 mm, wide 3–10 mm, very wide >10 mm, unknown — only if a scale reference is detected), and a confidence per field.
2. THE SYSTEM SHALL validate the AI output; fields with confidence below threshold or invalid SHALL become questions for the user.
3. THE SYSTEM SHALL ask the user to confirm the element and pattern with yes/no or picker questions illustrated with reference drawings.
4. IF the AI is unavailable THEN THE SYSTEM SHALL let the user describe the crack with the same pickers (manual path).
5. THE confirmed values (not the raw AI values) SHALL be used for scoring; both SHALL be stored for audit.

## Requirement 6: Scoring and diagnosis
**User story:** As a user, I want a clear, honest result, so I know what to do next.
1. THE SYSTEM SHALL compute a vulnerability score from the typology basic score and modifiers, adjusted by hazard level and soil class, and a damage level from crack findings, all from configuration.
2. THE SYSTEM SHALL evaluate red flags (e.g. diagonal or X crack ≥ fine on a load-bearing wall or column; horizontal crack on a column; very wide crack on any structural element; adobe ≥ 2 floors in hazard ≥ 3; open ground floor + added floors) and SHALL enforce each red flag's minimum level.
3. THE SYSTEM SHALL output level (green/yellow/red), a 0–100 risk index, the top 3 reasons ranked by contribution, and the full list of factors used.
4. THE SYSTEM SHALL be deterministic: same inputs and config version → same output; the config version SHALL be stored with the assessment.
5. THE SYSTEM SHALL never produce green when any red flag is present, and SHALL never lower the level when a structural crack gets wider (everything else equal).
6. Result copy SHALL never contain "safe", "certified" or "approved".

## Requirement 7: Recommendations
1. THE SYSTEM SHALL list actions grouped by urgency: "Now" (precautions), "This month" (professional review, monitoring), "Plan" (reinforcement types to discuss with an engineer, maintenance).
2. EACH action SHALL state why it appears (the reason it is linked to).
3. FOR red results THE SYSTEM SHALL show immediate precautions (e.g. avoid adding load, identify safe zones and exits, consult a professional soon) and links to official civil-defense guidance configured per country.
4. Cost information SHALL only appear if configured with a source; otherwise it is omitted.

## Requirement 8: Shareable report
**User story:** As a user, I want a report to show an engineer or a lender.
1. THE SYSTEM SHALL generate a report page with a private unguessable link (token) the user can share or revoke.
2. THE report SHALL include: date, approximate location (area name, no exact address), hazard context, answers, crack findings with thumbnails, level, reasons, actions, config version, and the disclaimer.
3. THE SYSTEM SHALL export the report as PDF.
4. Shared reports SHALL be read-only and SHALL NOT expose other assessments of the user.

## Requirement 9: Crack monitoring (P1)
1. THE SYSTEM SHALL let the user re-photograph a saved crack with the same scale reference and record its width band.
2. WHEN a crack's width band increases between two records THE SYSTEM SHALL mark it as "growing", re-score the assessment and notify the user in-app.
3. THE SYSTEM SHALL show a timeline per crack (photos side by side, band per date).
4. THE SYSTEM SHALL let the user set a reminder (in-app on next visit; email only if the user saved an email).

## Requirement 10: Community vulnerability map
1. THE SYSTEM SHALL show an OpenStreetMap map with grid cells (~1 km) colored by the share of yellow/red assessments.
2. Cells SHALL be shown only with ≥ 5 assessed homes; no individual home SHALL be identifiable.
3. THE SYSTEM SHALL let users filter by level and by typology and see per-cell counts.
4. THE user's own home marker SHALL be visible only to that user.

## Requirement 11: Find a professional (P1)
1. THE SYSTEM SHALL list professionals (engineers, reinforcement contractors) by city with specialty and contact, from a curated table.
2. WHEN a user with a yellow/red result requests contact THE SYSTEM SHALL create a lead with the shared report link after explicit consent.
3. Demo data professionals SHALL be clearly marked as sample.

## Requirement 12: Demo mode
1. THE SYSTEM SHALL offer "Try the demo" that loads, without credentials, a completed red assessment (Lima), a yellow one (Cochabamba) with monitored crack history, and populated map cells for both cities.
2. Demo mode SHALL use the mock AI adapter with sample crack photos so analysis always succeeds.
3. Each visitor gets an isolated copy; a "Reset demo" action restores it.

## Requirement 13: Localization, accessibility and performance
1. Spanish (default) and English, with a visible switch; no hard-coded user strings.
2. WCAG 2.1 AA, keyboard navigation, accessible names, `prefers-reduced-motion`.
3. Works from 360 px; Lighthouse mobile performance ≥ 80 and accessibility ≥ 95 on landing and result.

## Requirement 14: Security, privacy and data
1. RLS on every table: users access only their own rows; aggregated map via a security-definer function enforcing k ≥ 5.
2. Secrets only server-side; rate limits on AI analysis (e.g. 20 photos/hour/user) and geocoding.
3. THE user SHALL be able to delete an assessment and all its photos, and their whole account data.
4. THE SYSTEM SHALL store the config version and raw AI output per assessment for auditability.

## Requirement 15: Landing and monetization
1. Public landing explaining the problem, how it works, what the result means and does not mean, the map, and pricing for professionals and institutions (indicative).
2. Links to the demo and the GitHub repo; footer with MIT license, OSM attribution, data sources and "Built with Kiro for Kiroween 2026".

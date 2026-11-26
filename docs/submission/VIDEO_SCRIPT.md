# Grieta — Demo video script (target 2:45, hard limit < 3:00)

Format: screen recording of the live production URL (phone frame 390×844 for the check flow, desktop 1280 for result details and Kiro), English voice-over (or Spanish voice-over with English subtitles). Royalty-free or self-made music only, low volume. No third-party logos. Record at 1080p; export ≤ 2:55.

Word budget: ~370 words of narration (≈ 2.3 words/second).

| Time | Screen | Voice-over | On-screen text |
|---|---|---|---|
| 0:00–0:15 | Real (own) photo of a self-built multi-storey brick house with a diagonal crack; slow zoom | "Millions of families in Latin America live in homes built without an engineer, often with floors added over the years. They see cracks… but can't tell a cosmetic crack from a dangerous one." | "Self-built homes · seismic cities" |
| 0:15–0:22 | Landing hero: crack draws across the house | "Grieta is a free, five-minute pre-diagnosis that tells them whether they need a structural engineer, and how urgently." | "Grieta" |
| 0:22–0:40 | Phone: location step, drop pin in Lima, hazard card animates to "Very high · E.030 zone 4", nearby quakes + strongest historical shaking line | "First, location. Grieta combines the national seismic zoning, the USGS earthquake catalog and historical shaking estimates for this exact area… without storing the address." | "OpenStreetMap · USGS · E.030" |
| 0:40–0:58 | Home cards: brick without columns, 3 floors, floor added later, open garage; auto-advance; one "I don't know" | "Then the home, with simple illustrated questions. Unknown answers never improve the result — the engine is conservative by design." | "\"I don't know\" never helps the score" |
| 0:58–1:22 | Camera: card silhouette guide, photo, AI suggests "load-bearing wall · diagonal"; user confirms; measurement: corners on the card, two taps, "2.1 mm ± 0.4 · Fine" | "For cracks, a standard bank card gives real scale. AI only describes the crack; the family confirms. Width is measured from the card, never guessed by the AI." | "AI describes · you confirm · the card measures" |
| 1:22–1:50 | Result: red level panel, gauge count-up, confidence chip, "Why it is red" block, action timeline; then X-ray → press "Shake it" | "The result: red. Open ground floor plus an added floor. Clear reasons, actions by urgency, and an X-ray view that shows where this home is weak. This is an illustration, not a simulation — and Grieta never predicts earthquakes." | "Pre-diagnosis · not a certificate · no prediction" |
| 1:50–2:05 | Share report → report page / PDF; community map with anonymized cells | "Families share a report with an engineer or a lender, and anonymized results build a neighborhood vulnerability map for municipalities." | "Report · PDF · anonymized map" |
| 2:05–2:35 | Kiro IDE: open `.kiro/specs/rules/`, edit or add a rule card; agent hook runs; generated property test passes; `/methodology` updates; quick shot of `seismic-mcp` tool call | "We built Grieta spec-first with Kiro. Every screening rule is a plain-language card. When a card changes, a Kiro hook regenerates the config, the property-based tests, both languages and the public methodology. Property tests guarantee, across a thousand generated cases, that a red flag can never produce green." | "Rules as specs · hooks · PBT · own MCP" |
| 2:35–2:50 | Validation quote (only if real and consented) or the business slide: who pays | "Families use it free. Engineers, lenders and municipalities pay to find the homes that need help first." | Consented quote, or "Free for families · paid by professionals and institutions" |
| 2:50–2:55 | Logo + URL | "Grieta. Know before the ground shakes." | Live URL · GitHub |

Recording checklist
- [ ] Use production URL and a fresh private window (shows no-login demo)
- [ ] Disable notifications; clean browser chrome; 100% zoom
- [ ] Kiro segment recorded live (real hook run), not mocked
- [ ] Subtitles burned in or uploaded (English)
- [ ] Final length checked < 3:00; uploaded public on YouTube; link tested logged out

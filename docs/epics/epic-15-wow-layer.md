# Epic 15 · Wow layer (P0 for 15.1, P1 for 15.2)

**Goal:** A memorable 10-second moment for the video and an instantly understandable result.
**Refs:** R21, R22; design §5, §6; front-end-spec. **Tool: Kiro required.**

## Story 15.1 · Haunted X-ray house
Scope: `XRayHouse` parametric SVG from answers (floors, typology texture, open ground floor, added floor tag, tank on roof, slope, neighbor height); weak points mapped from reasons/red flags with labels and tap-to-detail; cracks drawn at their element; "Shake it" button with lateral sway animation and banner "Illustration, not a structural simulation"; small "weak-point spirits" ghosts in this view only; reduced-motion static version; ordered list text alternative; place as a tab/section on the result and in the shared report (static).
Acceptance criteria:
- [ ] Lima demo shows open ground floor + added floor + column crack highlighted; Cochabamba demo shows slope + growing crack.
- [ ] Looks correct at 360/768/1280 (Playwright screenshots in DEVLOG).
- [ ] Keyboard navigable; axe clean.

## Story 15.2 · Live crack overlay
Scope: Web Worker + OffscreenCanvas edge detection, dominant line (Hough) and coin circle detection on downscaled frames; overlay outline + "Coin detected" chip; feature detection and fallback; guidance only.
Acceptance criteria:
- [ ] ≥ 10 fps on a mid-range Android (measured, logged); fallback works on unsupported browsers.
- [ ] Never writes width band automatically.

## Story 15.3 · Result storytelling polish
Scope: result top area order: level → X-ray → reasons → actions; micro-animation of the crack-line on load; share preview image (Open Graph) per report with level + area name (no address).
Acceptance criteria:
- [ ] Sharing a report link on WhatsApp shows a preview card.

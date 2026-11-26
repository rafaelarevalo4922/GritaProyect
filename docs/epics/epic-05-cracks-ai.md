# Epic 5 · Crack capture and AI description (P0)

**Goal:** Useful crack photos, AI-described, user-confirmed, privacy-safe.
**Refs:** requirements R4, R5; design.md §4, §8; front-end-spec §4.4–4.5.

---

## Story 5.1 · Client image pipeline
Scope (`src/lib/images/`, Web Worker):
- Decode (HEIC via a converter if available, else ask for JPG), resize ≤ 2000 px, re-encode JPEG 0.85 (drops EXIF), verify no EXIF remains.
- Quality: blur score (variance of Laplacian on a downscaled grayscale), mean luminance; thresholds in config.
- Upload to `photos/<uid>/<assessmentId>/<findingId>/<n>.jpg` with progress.
- Server check on `/api/cracks/analyze`: reject images that still contain GPS EXIF.
Acceptance criteria:
- [ ] Unit test with a fixture JPEG containing GPS EXIF → output has none.
- [ ] Blurry and dark fixtures flagged.

## Story 5.2 · Guided camera and crack list
Scope: `/check/cracks` per front-end-spec §4.4: intro guide (3 frames), "I have no cracks", CameraOverlay (frame + coin silhouette; `<input capture="environment">` fallback), quality chips with Retake / Use anyway, crack list (≤ 8, 1–2 photos each, label + room), delete crack/photo.
Acceptance criteria:
- [ ] Works on mobile Safari and Chrome (manual check logged in DEVLOG) and with file picker on desktop.
- [ ] "I have no cracks" proceeds to Confirm with zero findings.

## Story 5.3 · CrackAnalyzer adapters and API
Scope:
- `src/lib/ai/types.ts` (`CrackAnalyzer`, `RawCrackAnalysis`), `schema.ts` (Zod → `{ ok:true, suggestion, questions[] } | { ok:false, reason }`), `prompt.ts` (rules in design.md §4), `mock.ts` (6 fixtures covering: hairline plaster map-pattern, diagonal fine load-bearing wall, X-shape wide wall, horizontal column crack, vertical beam hairline, no scale reference), real adapter selected by `AI_PROVIDER`, `index.ts` factory.
- `/api/cracks/analyze` POST `{findingId}`: auth, rate limit (20 images/h/user), download from storage, analyze with 30 s timeout, store `ai_raw`, return suggestion + questions (fields with confidence < `minConfidence` or `unknown`).
Acceptance criteria:
- [ ] With `AI_PROVIDER=mock` all fixtures produce expected suggestions (tests).
- [ ] Garbage AI output → `{ok:false}` and the UI offers the manual path (property invariant 9).
- [ ] Width band is `unknown` whenever `scaleReferenceDetected` is false.

## Story 5.4 · Confirmation step
Scope: `/check/confirm` per front-end-spec §4.5: per finding, plain-language suggestion sentences with Yes / correct via illustrated pickers (element, pattern drawings, width bands with life-size coin comparison); manual path identical when AI failed; save `confirmed` values; summary count; "See my result" triggers scoring (Epic 6.1).
Acceptance criteria:
- [ ] Scoring uses confirmed values only (test with AI suggestion ≠ user correction).
- [ ] All pickers keyboard accessible with alt texts.

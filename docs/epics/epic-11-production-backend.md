# Epic 11 · Production backend wiring (P0)

**Goal:** Everything that works locally persists in Supabase.
**Refs:** requirements R16, R17; design §1. **Tool:** any (Kiro preferred).

## Story 11.1 · Draft sync
Scope: `src/lib/data/assessments.ts` (`getOrCreateDraft`, `saveAnswers`, `setStep`); wizard autosave uses it (debounced 400 ms); local mirror of unsynced patches replayed on reconnect; retry banner when offline.
Acceptance criteria:
- [ ] Answer on phone, reload in same browser → restored from DB (not only local).
- [ ] Airplane mode mid-step → answers kept, synced after reconnect (integration test with local Supabase + manual check).

## Story 11.2 · Photo upload to Storage
Scope: route returning signed upload URL for `<uid>/<assessment>/<finding>/<n>.jpg`; client uploads processed JPEG; insert `crack_photos`; server verifies existence + no GPS EXIF before analysis; delete removes object + row.
Acceptance criteria:
- [ ] User B cannot read or list user A's photos (integration test).
- [ ] Deleting a crack removes its storage objects.

## Story 11.3 · Report shares in DB
Scope: replace in-memory HMAC with `report_shares`; create/revoke from result; `/report/[token]` and PDF use `get_shared_report`; thumbnails via short-lived signed URLs.
Acceptance criteria:
- [ ] Share link works from another device/browser; revoked link → 404.
- [ ] No in-memory token code remains (grep test).

## Story 11.4 · Map from RPC
Scope: `/api/map/cells` calls `vulnerability_cells`; synthetic cells only in unit fixtures.
Acceptance criteria:
- [ ] With seed, cells appear; with 4 homes in a cell nothing appears (integration test).

## Story 11.5 · Shared state for limits and caches
Scope: migration `0003_shared_state.sql` (`rate_limits` + `hit_rate_limit()`, `geo_cache`, `quake_cache`); `SharedStore` interface; refactor AI, geocode, PDF limits and Nominatim/USGS caches to it.
Acceptance criteria:
- [ ] Two parallel serverless invocations cannot exceed 1 Nominatim request/second (test with concurrent calls against local DB).
- [ ] Store unavailable → friendly deny, no provider call.

## Story 11.6 · Database seed and demo clone
Scope: `npm run seed` writes demo templates, map assessments (≥ 5 per cell), sample pros to the DB; `/api/demo/start` clones templates into the visitor's anonymous account; `/api/demo/reset` re-clones.
Acceptance criteria:
- [ ] Two private windows get isolated demo data; reset restores.

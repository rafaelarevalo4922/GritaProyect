# Epic 3 · Location and seismic context (P0)

**Goal:** Place the home on OpenStreetMap and get hazard level, soil class and nearby earthquakes, privately.
**Refs:** requirements R2; design.md §3, §8; front-end-spec §4.2.

---

## Story 3.1 · Geo utilities and Nominatim proxy
Scope:
- `src/lib/geo/grid.ts`: `roundCoord` (3 decimals), `gridCellId`, `cellCenter`, `cellBounds`.
- `src/lib/geo/nominatim.ts` (server-only): LRU cache 24 h, token bucket 1 req/s global, `User-Agent: Grieta/0.1 (+APP_BASE_URL; NOMINATIM_CONTACT_EMAIL)`, `accept-language` from locale, country filter `pe,bo`.
- `/api/geocode?q=` → max 5 `{label, lat, lng}`; 429/timeout → typed error.
Acceptance criteria:
- [ ] Unit tests for grid functions; property test for round-trip (invariant 10).
- [ ] Browser never calls nominatim.openstreetmap.org directly.

## Story 3.2 · Hazard provider
Scope:
- `src/lib/seismic/hazard.ts`: `HazardProvider` interface + chain `Grid → CityTable → ConservativeDefault`.
- `scripts/build-hazard-grid.(py|ts)`: offline script that samples a PGA (475-yr) raster over PE/BO bounding boxes at 0.1°, classifies into levels 1–4 (design.md §3), writes `config/hazard-grid/{pe,bo}.json` with `source`, `license`, `attribution`. If the raster is not available yet, ship only the city table and keep the script documented.
- City tables in `countries/*.json` for at least Lima, Arequipa, Trujillo, Cusco, La Paz, Cochabamba, Santa Cruz, Sucre (values `verified:false`).
- `/api/hazard?lat=&lng=` → `{ level, source, attribution }`.
Acceptance criteria:
- [ ] Outside coverage → level 4, source `conservative_default`.
- [ ] Attribution string rendered wherever the level is shown.

## Story 3.3 · USGS nearby earthquakes
Scope: `src/lib/seismic/usgs.ts` using the FDSN Event query in design.md §3 (server-side, 5 s timeout, 24 h cache per grid cell, M ≥ 5.5, 300 km, top 5 by magnitude); `/api/quakes`. Map to `{ mag, place, date, distanceKm }` (Haversine).
Acceptance criteria:
- [ ] Network failure → `[]` and the step continues.
- [ ] Recorded fixture test (no live network in unit tests).

## Story 3.4 · Location step UI
Scope: `/check/location` per front-end-spec §4.2: search with debounce 600 ms, "Use my location" (permission prompt, fallback message), Leaflet map (`ssr:false`) with OSM tiles + attribution, draggable pin, privacy note, context card (HazardBadge + QuakeList), soil ChoiceCards. Creates the anonymous session + draft assessment on first interaction; saves rounded location, grid cell, hazard, soil.
Acceptance criteria:
- [ ] Keyboard-only completion possible (search → select result → soil card → Next).
- [ ] Reload resumes with pin and answers restored.
- [ ] Map attribution visible at 360 px.

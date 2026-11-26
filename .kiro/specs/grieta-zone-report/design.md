# Design Document — Phase 6

## 1. Zone history (`src/domain/seismic/history-stats.ts`, pure)
Inputs: local catalog events `{id, time, mag, depthKm, lat, lng, url}`, home point, radius, `asOf` date (passed in, never `Date.now()` inside domain).
Outputs:
```ts
interface ZoneHistory {
  radiusKm: number;
  totals: { since1900: number; since1973: number };
  byBand: { m5: number; m6: number; m7plus: number };
  strongest: EventSummary | null;          // mag, date, distanceKm, depthKm, url
  lastM5: EventSummary & { agoYears: number; agoMonths: number } | null;
  lastM6: (EventSummary & { agoYears: number; agoMonths: number }) | null;
  byDecade: { decade: number; m5: number; m6: number; m7plus: number }[];
  source: { name: 'USGS ComCat'; builtAt: string; params: string };
}
```
Distance: Haversine (epicentral); show depth separately.

## 2. Recurrence (`src/domain/seismic/recurrence.ts`, pure)
- `rate(events, mMin, startYear, asOf) = count(events with mag ≥ mMin and year ≥ startYear) / yearsBetween(startYear, asOf)`.
- `pAtLeastOne(λ, years) = 1 − exp(−λ · years)`; `recurrence = 1/λ`.
- Completeness start years in `config/seismic.json`: `{ "6.0": 1973, "7.0": 1900 }` (placeholders, document rationale; agent must cite a catalog completeness reference or keep `verified:false`).
- Guard: count < 3 → `null` (R50.4). Rounding per R50.5.
- Properties: P monotonic in years and λ; P ∈ [0,1); more events never lower λ.

## 3. Tsunami (`src/lib/seismic/tsunami.ts`)
- Offline build `scripts/data/build-tsunami.ts` from NOAA NCEI tsunami/significant earthquake data for PE (and BO for completeness, likely empty) with citation, storing events affecting the coast with runup locations when available.
- Coastal check: distance to coastline (simplified coastline GeoJSON with license) ≤ `coastalKm`, or elevation if available.
- UI shows reported effects verbatim from the source fields (deaths, damage descriptions) with "reported" wording.
- Country config: `tsunamiInfoUrl` (official evacuation information page, verified by the team).

## 4. Scenario impact (`src/domain/seismic/scenario-impact.ts`)
- Input: `mmiRange` (from 20.2 or IPE), home `level`, key vulnerability reasons.
- `config/mmi-descriptions.json`: MMI IV–X descriptions (es/en) adapted from the USGS Modified Mercalli Intensity scale, with source URL.
- Message composition: description for `mmiMid` + sentence linking to the home's level/reasons. No collapse probability.

## 5. Heat map (`src/components/map/`)
- Layers:
  - `HazardLayer`: pre-built GeoJSON of hazard zones (land-clipped zoning bands, non-overlapping) in `public/geo/hazard-{pe,bo,latam}.geojson` with `source`, `license`, `verified:false` until annex-checked. Fill opacity 0.18–0.25, thin outline, Leaflet pane below homes. Layer toggles default Homes ON / Hazard OFF; Clean view hides overlays.
  - `VulnerabilityLayer`: k ≥ 5 grid cells from `vulnerability_cells`; fill by share yellow+red (0–20, 20–40, 40–60, 60–80, 80–100%).
- Palette (colorblind-checked, 5 steps): `#2f8f5b` (green) · `#c9b02b` (yellow) · `#e08a2e` (orange) · `#c8553d` (red-orange) · `#8f1d2c` (dark red). Verify contrast of legend labels; simulate deuteranopia and adjust lightness so steps stay distinguishable.
- Optional `leaflet.heat` smoothed view computed from cell centroids weighted by share, radius ≥ cell size, toggled "Smooth view".
- Initial view: `fitBounds` to cells of the selected city; city switcher; landing map auto-selects the demo city.
- Legend component: title, steps with ranges, source line, "Sample data" badge when `is_demo`.
- Cell panel: counts by level, top typologies, hazard level, link "Seismic history of this area" (opens zone history for the cell centroid).

## 6. Report layout
Order per R53.1. Charts: decade timeline as small stacked bars (HTML bars or SVG), magnitude band chips. PDF mirrors with footnoted sources.

## 7. Tests
- Property: recurrence monotonicity; history counts consistent (byBand sums to total for same period); radius increase never lowers counts.
- Unit: fixtures with known catalogs (e.g. 12 synthetic events) → exact counts, last event "ago", P values.
- E2E: coastal Lima shows tsunami section; Cochabamba (inland) does not; map opens zoomed with visible colored cells and legend.
- Copy: forecast phrases blocked; "long-term statistic, not a forecast" present wherever probabilities appear.

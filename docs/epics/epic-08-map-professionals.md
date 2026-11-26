# Epic 8 · Community map and professionals

**Goal:** The civic and commercial layer: an anonymized neighborhood vulnerability map (P0) and a path to professionals (P1).
**Refs:** requirements R10, R11; design.md §5 (`vulnerability_cells`, `professionals`, `leads`); front-end-spec §4.10–4.11.

---

## Story 8.1 · Community vulnerability map (P0)
Scope: `/map` full-height Leaflet (`ssr:false`), OSM tiles + attribution, city switcher (cities with data), `/api/map/cells` (cache 60 s) → rectangles per grid cell colored on a 5-step sequential scale by share of yellow+red; filter chips (level, typology); legend; bottom sheet with counts per level and top typologies; own home pin (from the user's own home, never from the RPC); accessible list of top 5 cells.
Acceptance criteria:
- [ ] Network responses never contain ids or exact coordinates.
- [ ] Cells with < 5 homes never rendered (test against seed).
- [ ] No horizontal scroll at 360 px; attribution always visible.

## Story 8.2 · Professionals directory and leads (P1)
Scope: `/pros` list by city with specialty chips; "Request a review" only with a completed result; consent dialog explaining exactly what is shared (report link, city, level; no address); creates `report_shares` + `leads`; confirmation screen. Seed sample professionals flagged `is_sample` and shown with a "Sample" badge.
Acceptance criteria:
- [ ] No lead without explicit consent timestamp.
- [ ] Sample badge visible on every sample professional.

## Story 8.3 · Institutional view (P2)
Scope: `/institutions` read-only page for a city: totals by level and typology, map, CSV export of aggregated cells (k ≥ 5). Marked as preview of the B2G product.
Acceptance criteria:
- [ ] Export contains only aggregated rows.

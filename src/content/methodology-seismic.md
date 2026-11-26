## Zone history and recurrence (Epic 22)

### Catalog
- Source: USGS ComCat via FDSN Event (`data/quake-history/usgs-m5-pe-bo.json`).
- Counts use epicentral Haversine distance; depth is shown separately.

### Completeness years (`config/seismic.json`)
- M ≥ 6.0: start year **1973** (placeholder: modern instrumental era often treated as more complete for moderate events).
- M ≥ 7.0: start year **1900** (placeholder: large events more likely recorded earlier).
- **Status: UNVERIFIED.** These years are design placeholders until cited against a published regional completeness study for Peru/Bolivia. See `docs/AUDIT.md`.

### Recurrence model
- Annual rate λ = count / years in the complete period.
- P(at least one in t years) = 1 − e^(−λ·t) (Poisson).
- Display rounding: nearest 5% when ≥ 10%; otherwise “less than 10%”.
- Fewer than 3 qualifying events → no probability shown.
- These statistics **do not** change the home vulnerability / risk index. They may surface a confidence cross-check when frequent strong earthquakes coexist with a coarse hazard source (zoning / default).

### Tsunami (coastal only)
- Source: NOAA NCEI Global Historical Tsunami Database (doi: https://doi.org/10.7289/V5PN93H7).
- The USGS ComCat `tsunami` flag is **not** used as proof a tsunami occurred.
- Section shown only when distance to the configured coastline ≤ `coastalKm` in country config.
- Coastline geometry in `public/geo/coastline-pe-demo.geojson` is a demo polyline (**UNVERIFIED** for production hydrography).

### Scenario impact (MMI)
- Descriptions adapted from the USGS Modified Mercalli Intensity scale:
  https://www.usgs.gov/programs/earthquake-hazards/modified-mercalli-intensity-scale
- Combined with the home screening level into a plain message. Labelled “Scenario, not a forecast”. No collapse probability for the specific home.

### Honesty
- Probabilities are long-term statistics, not forecasts. Nobody can predict when an earthquake will occur.

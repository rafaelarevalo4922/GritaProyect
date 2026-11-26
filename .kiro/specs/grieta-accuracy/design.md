# Design — Seismic accuracy (Epic 19)

## Prediction phrases (copy:check)

Forbidden in `landing`, `result`, `report` (and later Devpost via 20.7):

| Locale | Forbidden (examples) |
| --- | --- |
| es | `el próximo terremoto será`, `el próximo terremoto viene`, `va a temblar`, `temblará pronto`, `predecimos el sismo` |
| en | `the next earthquake will`, `earthquake is coming`, `will strike soon`, `we predict the quake` |

Allowed preparation framing (do **not** match):

- es: `¿Tu casa está lista para el próximo sismo?`
- en: `Is your home ready for the next earthquake?`

## Confidence (§3)

Score 0–1 from:

- fraction of modifier answers that are `unknown` (hurts)
- any crack with `width === unknown` (hurts)
- hazard source: `grid` > `city_table` > `conservative_default`

Bands: `low` &lt; 0.4 ≤ `medium` &lt; 0.7 ≤ `high`.

**Borderline raise:** if base level is green and riskIndex ≥ yellowAt − 5 with confidence `low`, raise to yellow; if yellow and riskIndex ≥ redAt − 5 with confidence `low`, raise to red. Never lowers level.

Tips: answer unknowns, add card scale photo, move pin into mapped coverage.

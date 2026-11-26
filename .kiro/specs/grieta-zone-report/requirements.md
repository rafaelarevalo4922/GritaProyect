# Requirements Document — Phase 6: Zone seismic history report, recurrence statistics, scenario impact and risk heat map

## Introduction
Users and buyers want a richer, data-backed report: how many earthquakes affected the area, when the last one was, how strong they were, whether tsunamis occurred, how often such events happen statistically, and what a similar event would mean for a home like theirs. They also want a map that reads at a glance (green → yellow → orange → red). All of this must stay honest: long-term statistics, not forecasts.

## Requirement 48: Zone earthquake history in the report
1. THE result and the shared report/PDF SHALL include a "Seismic history of your area" section computed from the local catalog (USGS ComCat, built in story 20.1) for a radius of 100 km and 300 km around the home (radius shown).
2. THE section SHALL show: total events M ≥ 5.0 since 1900 (and since 1973, the period of more complete global records), count by magnitude band (5.0–5.9, 6.0–6.9, ≥ 7.0), the strongest event (magnitude, date, distance, depth), the most recent M ≥ 5.0 and M ≥ 6.0 with "how long ago" in years/months, and a compact timeline chart of events by decade and magnitude.
3. EACH listed event SHALL link to its USGS event page.
4. THE section SHALL state the catalog source, build date and that older records are less complete.

## Requirement 49: Tsunami information (coastal locations)
1. WHEN the home is within a configured distance from the coast (e.g. 5 km) OR below a configured elevation, THE SYSTEM SHALL show past tsunami-generating events affecting that coast, using the NOAA NCEI Global Historical Tsunami Database / Significant Earthquake Database (with citation), including date, source earthquake and documented effects as reported.
2. THE SYSTEM SHALL NOT treat the USGS `tsunami` flag as evidence that a tsunami occurred (it indicates a large event in an oceanic region); only NOAA records confirm occurrence.
3. Coastal users SHALL see a short preparedness note and a link to the country's official tsunami evacuation information (configured per country).
4. Inland users SHALL see no tsunami section.

## Requirement 50: Long-term recurrence statistics (not a forecast)
1. THE SYSTEM SHALL estimate the average annual rate λ of earthquakes with M ≥ 6.0 and M ≥ 7.0 within 300 km using the catalog's complete period (configurable start year per magnitude, e.g. M ≥ 6 since 1973, M ≥ 7 since 1900).
2. THE SYSTEM SHALL compute, with a Poisson model, the probability of at least one such event in the next 10 and 50 years: P = 1 − e^(−λ·t), and the mean recurrence interval 1/λ.
3. THE UI SHALL present it as: "Based on the historical record, earthquakes of magnitude 6 or more occur in this area on average about once every N years. Statistically, the chance of at least one in the next 10 years is about X%." followed by "This is a long-term statistic, not a forecast. Nobody can predict when an earthquake will occur."
4. IF fewer than 3 qualifying events exist in the complete period THEN THE SYSTEM SHALL not show a probability and SHALL say the record is too short.
5. Probabilities SHALL be rounded (nearest 5% above 10%, "less than 10%" below) to avoid false precision.
6. These statistics SHALL NOT change the risk index directly (the official hazard already represents shaking likelihood). THEY SHALL be used as a cross-check: IF the recurrence rate implies frequent strong earthquakes but the hazard source is the conservative default or zoning only, THEN confidence SHALL show the discrepancy and recommend verification.

## Requirement 51: "If a similar earthquake happened" impact section
1. FOR the strongest historical event near the home and for a configured reference scenario (if any), THE SYSTEM SHALL show the estimated intensity at the home (from story 20.2 or the cited intensity equation) as a range on the Modified Mercalli scale.
2. THE SYSTEM SHALL describe expected effects using the standard Modified Mercalli intensity descriptions (people's perception and damage to well-built vs poorly built structures), citing the source.
3. THE SYSTEM SHALL combine intensity and the home's level into a plain message, e.g. "At intensity VIII, poorly built structures typically suffer great damage. Your home shows several of these vulnerability signs." using only configured, cited descriptions.
4. THE section SHALL be labelled "Scenario, not a forecast" and SHALL NOT state a probability that the specific home collapses.

## Requirement 52: Risk heat map (green → yellow → orange → red)
1. THE community map and the landing "Neighborhood signal" SHALL render two toggleable layers:
   a) **Seismic hazard layer** (real data): area colored by hazard level 1–4 (or PGA bands) from the HazardProvider data, with source and license.
   b) **Home vulnerability layer** (screening results): grid cells (k ≥ 5) colored by the share of yellow+red homes, or by average risk index.
2. THE color scale SHALL be a 4–5 step sequential ramp green → yellow → orange → red, colorblind-safe (validated with a deuteranopia simulation), always paired with a legend with labels and numeric ranges.
3. THE map SHALL open zoomed to the city with data (not the whole continent) and fit to the cells; the landing map SHALL auto-zoom to the demo city with visible cells.
4. Demo/synthetic data SHALL show a visible "Sample data" badge on the layer and legend.
5. Selecting a cell or area SHALL open a panel with counts by level, top typologies, hazard level, and a link to the zone history.
6. A smoothed heat rendering MAY be used for visual appeal only if it is derived from k ≥ 5 cells and never reveals individual homes.

## Requirement 53: Report quality
1. THE report SHALL present sections in this order: summary (level, confidence), why, what to do, your home (X-ray), seismic context (hazard, soil, history, recurrence, tsunami if coastal), scenario impact, data and methods, disclaimer.
2. EVERY number SHALL have its source next to it (hover/footnote in UI, footnote in PDF).

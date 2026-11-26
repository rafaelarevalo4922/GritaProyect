# Epic 22.6 — Report / PDF section order snapshot

Visual contract for judges and QA (R53.1).

## Shared HTML report (`/report/[token]`)

1. Summary (level, risk index*, confidence)
2. Why
3. What to do
4. Seismic context (hazard, soil, typology, floors + provenance line)
5. Data and methods (footnoted sources)
6. Disclaimer + no-prediction line

\* Risk index footnote: not an earthquake probability.

## PDF (`ReportDocument`)

1. Summary  
2. Why  
3. What to do  
4. Seismic context (+ note that live history/recurrence/tsunami live on HTML result)  
5. Scenario impact (pointer + USGS MMI citation)  
6. Data and methods (numbered footnotes 1–5)  
7. Disclaimer (includes long-term statistic / no forecast wording)

## Result view (`ResultView`)

1. Summary + confidence  
2. Why / What to do  
3. Your home (X-ray)  
4. Seismic context (hazard, soil, historical shaking, zone history, recurrence, tsunami if coastal)  
5. Scenario impact  
6. Data and methods  
7. Disclaimer  

Committed: 2026-11-26 · story 22.6

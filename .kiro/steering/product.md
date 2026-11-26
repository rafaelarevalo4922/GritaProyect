---
inclusion: always
---

# Product: Grieta

## One-liner
Grieta is a 5-minute guided seismic check for self-built homes in Latin America. Families answer simple visual questions, photograph cracks, and get a clear traffic-light pre-diagnosis that tells them **whether they should call a structural engineer, and how urgently**.

Hackathon hook (Kiroween): *"Is your home haunted by the next earthquake?"* The Halloween touch is light (naming, micro-copy, one mascot moment). Trust and clarity come first: this is a safety product.

## Problem
- Millions of families in Lima, Quito, Mexico City, Cochabamba and other seismic cities live in homes built without an engineer, often with floors added over the years.
- They see cracks but cannot tell a cosmetic crack from a dangerous one, and a structural engineer costs money they will only spend if they know it is necessary.
- Engineers, reinforcement contractors, microfinance institutions and municipalities cannot find which homes need help most.

## What Grieta is (and is not)
- IS: a **rapid visual screening** tool inspired by recognized engineering practice (e.g. FEMA P-154 rapid visual screening: a basic score by building type, adjusted by modifiers), adapted to Latin American self-built housing.
- IS NOT: a structural certificate, a calculation, or a guarantee. The app never says "safe". It always ends with "what to do next" and a report to hand to a professional.

## How it works (user view)
1. **Location** on an OpenStreetMap map → seismic hazard of the area and recent nearby earthquakes.
2. **Your home**: visual multiple-choice questions (material, floors, added floors, open ground floor, columns, slope, water tank on roof, previous damage...).
3. **Cracks**: guided photos with a coin or card for scale. AI describes each crack (where, pattern, width band); the user confirms with yes/no questions.
4. **Diagnosis**: traffic light (green / yellow / red), the top reasons, actions prioritized by urgency, and a shareable report for an engineer.
5. **Follow-up**: re-photograph a crack monthly to see if it grows; neighborhood map; find a professional.

## Result levels (exact wording matters)
- Green: "No priority warning signs found." + maintenance tips + re-check reminder.
- Yellow: "We recommend a review by a structural engineer."
- Red: "Get a professional assessment as soon as possible." + immediate precautions.
Never: "safe", "certified", "approved", "your house will not collapse".

## Users
- Primary: families living in self-built 1–4 storey homes in seismic LATAM cities, mobile phone, low technical knowledge. Launch countries: **Peru and Bolivia** (demo cities: Lima and Cochabamba). Architecture supports adding countries by config.
- Buyers (B2B): structural engineers and reinforcement contractors (qualified leads), hardware/cement brands with safe-construction programs, microfinance institutions with home-improvement loans, insurers, municipalities and civil defense (anonymized vulnerability map by neighborhood).

## Business model
- Free for families (core check, report, map).
- Leads: professionals pay per qualified request ("a red/yellow home near you wants a review").
- B2B/B2G: municipal dashboard with aggregated, anonymized vulnerability by zone; white-label for microfinance/brands.
- Pricing shown on the landing page as indicative.

## Hackathon category
**Frankenstein**: stitches together seismic hazard science, computer vision on phone photos, a structured engineering-style screening model and an open-map civic layer (OpenStreetMap) into one app. (Costume Contest is the fallback if the team decides so.)

## Principles
1. Safety over drama: conservative rules; any red flag forces at least yellow/red.
2. Explainable: every result shows the reasons and the data used.
3. 5 minutes, one hand, outdoor light: big targets, short steps, autosave.
4. Spanish first, English available (judges read English).
5. Privacy by default: approximate location only, EXIF stripped, private photos.
6. **Never claim to predict earthquakes.** Preparation copy is OK (“ready for the next quake?”); forecasts are not (“the next earthquake will…”, “va a temblar”).
7. Prefer a bank/ID card (ISO 85.60×53.98 mm) as the crack scale reference; coins are secondary. AI never measures width.

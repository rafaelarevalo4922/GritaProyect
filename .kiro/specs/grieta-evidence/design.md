# Design — History & measurement (Epic 20)

## Card scale (ISO/IEC 7810 ID-1)

- Card: 85.60 × 53.98 mm (preferred over coins).
- Pipeline: detect/adjust 4 corners → homography → mm/px → two-tap width + σ → conservative width band.
- Reject: no card, high obliquity, card too small → width `unknown`.

## Escalation (questionnaire v2)

Diagonal (or X) crack + `width: unknown` + `previous_damage_unrepaired: yes` → combination red flag `diagonal_unknown_with_previous_damage`.

New modifiers (showIf when relevant):

- `hollow_poor_masonry` (pandereta / hollow brick in load-bearing walls) — masonry typologies
- `overhanging_upper_floors` (volados)
- `short_columns` (tall windows next to columns) — framed/confined typologies

---
id: "diagonal_unknown_with_previous_damage"
kind: "combination"
code: "diagonal_unknown_with_previous_damage"
when: {"answersYes":["previous_damage_unrepaired"],"crackAny":{"patterns":["diagonal","x_shape"],"widths":["unknown"]}}
minLevel: "red"
text: {"es":"Grieta diagonal de ancho desconocido y daño sísmico previo sin reparar","en":"Diagonal crack of unknown width plus unrepaired previous earthquake damage"}
rationale: "Unknown width alone stays yellow (consult engineer). With unrepaired prior seismic damage, escalate to red as a precaution."
source: "Epic 20.5 product rule — conservative screening, pending engineer review"
reviewedBy: null
---

Diagonal or X-shaped crack + width unknown + previous_damage_unrepaired = yes → red.

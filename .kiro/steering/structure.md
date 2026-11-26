---
inclusion: always
---

# Repository structure

```
/
├── .kiro/
│   ├── steering/            product.md, tech.md, structure.md, hackathon-rules.md
│   ├── specs/grieta/        requirements.md (PRD), design.md (architecture), tasks.md (story checklist)
│   └── hooks/               created in Kiro
├── docs/
│   ├── epics/               epic-01 … epic-10 (stories = one prompt each)
│   ├── ux/front-end-spec.md UX/UI specification
│   ├── DEVLOG.md            log per story (tool used, decisions, PBT findings)
│   └── GUIA-ES.md           Spanish guide
├── config/
│   ├── countries/           pe.json, bo.json (hazard zoning, soil defaults, sources)
│   ├── hazard-grid/         pre-sampled hazard grids for demo cities (optional)
│   ├── typologies.json      building types + basic scores
│   ├── modifiers.json       vulnerability modifiers
│   ├── cracks.json          crack classification → damage level, red flags
│   ├── recommendations.json actions by trigger and urgency
│   └── thresholds.json      level cut-offs
├── supabase/migrations/, supabase/seed/
├── src/
│   ├── app/[locale]/        landing, check/*, result/[id], report/[token], home, map, pros, demo
│   ├── app/api/             geocode, hazard, quakes, cracks/analyze, assessments/score, report/pdf, demo/reset
│   ├── components/          ui/, check/, result/, map/, camera/, brand/
│   ├── domain/              PURE: types, schemas, scoring/, cracks/, recommendations/, monitoring/
│   ├── lib/                 ai/, seismic/, geo/, supabase/, config/, pdf/, images/
│   ├── messages/            es.json, en.json
│   └── styles/
├── tests/unit, tests/property, tests/e2e
├── AGENTS.md, README.md, LICENSE (MIT)
```

## Naming
- kebab-case files, PascalCase components.
- Stable ids (DB + i18n): typologies `adobe`, `unreinforced_masonry`, `confined_masonry`, `rc_frame_infill`, `light_frame`, `unknown`; levels `green`, `yellow`, `red`.
- i18n keys `check.<step>.<field>`, `result.level.<level>.*`, `reason.<code>`, `action.<code>`.

## Layer rules
- `src/domain` imports only from `src/domain` and `zod`.
- UI never computes scores; API routes call domain functions.
- External services only inside `src/lib/*` adapters behind interfaces.

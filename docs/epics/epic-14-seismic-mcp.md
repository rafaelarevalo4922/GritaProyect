# Epic 14 · Seismic MCP server (P1)

**Goal:** An own MCP server that Kiro uses while building and that doubles as a B2G product surface.
**Refs:** R20; design §4. **Tool: Kiro required.**

## Story 14.1 · seismic-mcp package
Scope: `packages/seismic-mcp` with the official MCP TypeScript SDK (stdio), tools `nearby_earthquakes`, `hazard_level`, `explain_rule`, `area_summary`, reusing app adapters/domain; Zod input schemas; unit tests per tool.
Acceptance criteria:
- [ ] `npx seismic-mcp` lists 4 tools; tests green; `area_summary` respects k ≥ 5.

## Story 14.2 · Kiro integration
Scope: `.kiro/settings/mcp.json` registering `seismic-mcp` and Context7; use them in at least two real tasks (e.g. validating seed hazard levels; checking Leaflet/react-pdf APIs) and note it in DEVLOG.
Acceptance criteria:
- [ ] DEVLOG has two entries showing MCP usage with what it changed.

## Story 14.3 · Product documentation
Scope: README section "For institutions: connect Grieta to your AI assistant" with config example and sample questions ("Which areas of Cochabamba have the highest share of red homes?").
Acceptance criteria:
- [ ] Example runs locally against seed data.

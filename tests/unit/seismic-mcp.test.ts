import { describe, expect, it } from "vitest";
import { TOOL_DEFS, callTool } from "../../packages/seismic-mcp/src/tools";

describe("seismic-mcp tools", () => {
  it("lists four tools", () => {
    expect(TOOL_DEFS.map((t) => t.name).sort()).toEqual([
      "area_summary",
      "explain_rule",
      "hazard_level",
      "nearby_earthquakes",
    ]);
  });

  it("hazard_level resolves Lima from city table", async () => {
    const res = await callTool("hazard_level", {
      lat: -12.046,
      lng: -77.043,
    });
    const body = JSON.parse(res.content[0].text) as {
      level: number;
      source: string;
      city?: string;
    };
    expect(body.level).toBe(4);
    expect(body.source).toBe("city_table");
    expect(body.city).toBe("Lima");
  });

  it("explain_rule returns a rule card", async () => {
    const res = await callTool("explain_rule", {
      ruleId: "crack_08_column_horizontal_fine",
    });
    expect(res.content[0].text).toContain("kind");
    expect(res.content[0].text).toMatch(/crack|column/i);
  });

  it("area_summary respects k ≥ 5", async () => {
    const res = await callTool("area_summary", { city: "Lima" });
    const body = JSON.parse(res.content[0].text) as {
      ok: boolean;
      cellCount: number;
      kAnonymity: number;
      homes: number;
    };
    expect(body.ok).toBe(true);
    expect(body.kAnonymity).toBe(5);
    expect(body.cellCount).toBeGreaterThan(0);
    expect(body.homes).toBeGreaterThanOrEqual(body.cellCount * 5);
  });
});

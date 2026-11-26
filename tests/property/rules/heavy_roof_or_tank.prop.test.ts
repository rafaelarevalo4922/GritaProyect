import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule heavy_roof_or_tank", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/heavy_roof_or_tank.md");
    expect(readFileSync(file, "utf8")).toContain("heavy_roof_or_tank");
  });
});

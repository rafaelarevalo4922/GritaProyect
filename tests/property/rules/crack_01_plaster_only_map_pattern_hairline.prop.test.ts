import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule crack_01_plaster_only_map_pattern_hairline", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/crack_01_plaster_only_map_pattern_hairline.md");
    expect(readFileSync(file, "utf8")).toContain("crack_01_plaster_only_map_pattern_hairline");
  });
});

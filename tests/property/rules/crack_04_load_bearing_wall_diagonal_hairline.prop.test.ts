import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule crack_04_load_bearing_wall_diagonal_hairline", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/crack_04_load_bearing_wall_diagonal_hairline.md");
    expect(readFileSync(file, "utf8")).toContain("crack_04_load_bearing_wall_diagonal_hairline");
  });
});

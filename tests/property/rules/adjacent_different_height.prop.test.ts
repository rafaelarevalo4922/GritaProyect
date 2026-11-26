import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule adjacent_different_height", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/adjacent_different_height.md");
    expect(readFileSync(file, "utf8")).toContain("adjacent_different_height");
  });
});

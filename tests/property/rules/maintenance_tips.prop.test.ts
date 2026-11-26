import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule maintenance_tips", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/maintenance_tips.md");
    expect(readFileSync(file, "utf8")).toContain("maintenance_tips");
  });
});

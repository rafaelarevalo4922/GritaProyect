import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule deterioration", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/deterioration.md");
    expect(readFileSync(file, "utf8")).toContain("deterioration");
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule engineer_review", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/engineer_review.md");
    expect(readFileSync(file, "utf8")).toContain("engineer_review");
  });
});

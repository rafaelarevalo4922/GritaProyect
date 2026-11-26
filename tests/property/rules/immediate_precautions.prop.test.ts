import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule immediate_precautions", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/immediate_precautions.md");
    expect(readFileSync(file, "utf8")).toContain("immediate_precautions");
  });
});

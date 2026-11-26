import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule no_plans_or_permit", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/no_plans_or_permit.md");
    expect(readFileSync(file, "utf8")).toContain("no_plans_or_permit");
  });
});

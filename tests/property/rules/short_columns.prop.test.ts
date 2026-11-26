import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule short_columns", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/short_columns.md");
    expect(readFileSync(file, "utf8")).toContain("short_columns");
  });
});

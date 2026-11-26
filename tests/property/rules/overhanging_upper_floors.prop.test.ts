import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule overhanging_upper_floors", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/overhanging_upper_floors.md");
    expect(readFileSync(file, "utf8")).toContain("overhanging_upper_floors");
  });
});

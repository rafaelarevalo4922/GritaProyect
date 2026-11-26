import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule open_ground_floor", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/open_ground_floor.md");
    expect(readFileSync(file, "utf8")).toContain("open_ground_floor");
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule hollow_poor_masonry", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/hollow_poor_masonry.md");
    expect(readFileSync(file, "utf8")).toContain("hollow_poor_masonry");
  });
});

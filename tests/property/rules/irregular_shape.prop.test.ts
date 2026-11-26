import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule irregular_shape", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/irregular_shape.md");
    expect(readFileSync(file, "utf8")).toContain("irregular_shape");
  });
});

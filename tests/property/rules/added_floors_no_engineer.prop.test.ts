import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule added_floors_no_engineer", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/added_floors_no_engineer.md");
    expect(readFileSync(file, "utf8")).toContain("added_floors_no_engineer");
  });
});

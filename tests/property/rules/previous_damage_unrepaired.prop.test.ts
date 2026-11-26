import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule previous_damage_unrepaired", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/previous_damage_unrepaired.md");
    expect(readFileSync(file, "utf8")).toContain("previous_damage_unrepaired");
  });
});

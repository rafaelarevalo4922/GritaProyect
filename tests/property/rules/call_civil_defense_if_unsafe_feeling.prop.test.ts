import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule call_civil_defense_if_unsafe_feeling", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/call_civil_defense_if_unsafe_feeling.md");
    expect(readFileSync(file, "utf8")).toContain("call_civil_defense_if_unsafe_feeling");
  });
});

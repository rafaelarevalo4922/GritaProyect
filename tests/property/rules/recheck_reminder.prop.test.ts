import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule recheck_reminder", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/recheck_reminder.md");
    expect(readFileSync(file, "utf8")).toContain("recheck_reminder");
  });
});

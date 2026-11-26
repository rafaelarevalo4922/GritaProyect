import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule monitor_cracks_monthly", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/monitor_cracks_monthly.md");
    expect(readFileSync(file, "utf8")).toContain("monitor_cracks_monthly");
  });
});

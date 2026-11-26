import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import path from "path";

describe("rule crack_02_partition_wall_diagonal_fine", () => {
  it("card source file exists", () => {
    const file = path.join(process.cwd(), ".kiro/specs/rules/crack_02_partition_wall_diagonal_fine.md");
    expect(readFileSync(file, "utf8")).toContain("crack_02_partition_wall_diagonal_fine");
  });
});

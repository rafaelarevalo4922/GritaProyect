import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "fs";
import path from "path";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { levelRank, type AssessmentInput, type Level } from "@/domain/types";

type Golden = {
  id: string;
  expectedLevel?: Level;
  minLevel?: Level;
  input: AssessmentInput;
};

const dir = path.join(process.cwd(), "tests/golden");
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
const config = loadEngineConfig();

describe("golden cases", () => {
  it("has at least 5 golden fixtures", () => {
    expect(files.length).toBeGreaterThanOrEqual(5);
  });

  for (const file of files) {
    it(`${file}`, () => {
      const golden = JSON.parse(
        readFileSync(path.join(dir, file), "utf8"),
      ) as Golden;
      const diagnosis = diagnose(golden.input, config);
      if (golden.expectedLevel) {
        expect(diagnosis.level).toBe(golden.expectedLevel);
      }
      if (golden.minLevel) {
        expect(levelRank(diagnosis.level)).toBeGreaterThanOrEqual(
          levelRank(golden.minLevel),
        );
      }
    });
  }
});

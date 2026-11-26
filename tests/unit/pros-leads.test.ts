import { describe, expect, it } from "vitest";
import { SAMPLE_PROFESSIONALS } from "@/lib/pros/sample";

describe("professionals directory samples", () => {
  it("every sample professional is flagged isSample", () => {
    expect(SAMPLE_PROFESSIONALS.length).toBeGreaterThan(0);
    for (const p of SAMPLE_PROFESSIONALS) {
      expect(p.isSample).toBe(true);
    }
  });
});

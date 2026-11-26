import { describe, expect, it } from "vitest";
import { mockAnalyzeById, MOCK_CRACK_FIXTURES } from "@/lib/ai/mock";
import { toAnalyzeResponse } from "@/lib/ai/schema";

describe("CrackAnalyzer mock fixtures", () => {
  it("exposes the full mock fixture set", () => {
    expect(Object.keys(MOCK_CRACK_FIXTURES).length).toBeGreaterThanOrEqual(6);
  });

  it("maps each fixture to an ok suggestion", () => {
    for (const id of Object.keys(MOCK_CRACK_FIXTURES) as (keyof typeof MOCK_CRACK_FIXTURES)[]) {
      const raw = mockAnalyzeById(id);
      const res = toAnalyzeResponse(raw);
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.suggestion.element).toBeTruthy();
        expect(res.suggestion.pattern).toBeTruthy();
      }
    }
  });

  it("forces width unknown when scale reference is missing", () => {
    const raw = mockAnalyzeById("no_scale");
    const res = toAnalyzeResponse(raw);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.suggestion.width).toBe("unknown");
      expect(res.questions.some((q) => q.field === "width")).toBe(true);
    }
  });

  it("returns ok:false for garbage AI output", () => {
    expect(toAnalyzeResponse({ nonsense: true })).toEqual({
      ok: false,
      reason: "VALIDATION",
    });
  });
});


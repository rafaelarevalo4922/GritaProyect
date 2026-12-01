import { describe, expect, it } from "vitest";
import {
  applyQuestionDefault,
  fillHomeDefaults,
  isHomeComplete,
  missingRequiredQuestions,
  HOME_QUESTIONS,
  type HomeAnswers,
} from "@/components/check/flow";

describe("home defaults / skip path", () => {
  it("lists missing required questions without ageBand", () => {
    const answers: HomeAnswers = { modifiers: {} };
    const missing = missingRequiredQuestions(answers);
    expect(missing).toContain("typology");
    expect(missing).toContain("floors");
    expect(missing).not.toContain("ageBand");
  });

  it("applyQuestionDefault fills typology unknown", () => {
    const q = HOME_QUESTIONS.find((x) => x.id === "typology")!;
    const next = applyQuestionDefault({ modifiers: {} }, q);
    expect(next.typology).toBe("unknown");
  });

  it("applyQuestionDefault fills floors 1", () => {
    const q = HOME_QUESTIONS.find((x) => x.id === "floors")!;
    const next = applyQuestionDefault(
      { typology: "adobe", modifiers: {} },
      q,
    );
    expect(next.floors).toBe(1);
  });

  it("fillHomeDefaults makes empty draft complete", () => {
    const filled = fillHomeDefaults({ modifiers: {} });
    expect(isHomeComplete(filled)).toBe(true);
    expect(filled.typology).toBe("unknown");
    expect(filled.floors).toBe(1);
    expect(filled.ageBand).toBe("unknown");
    for (const q of HOME_QUESTIONS) {
      if (!q.showIf(filled) || !q.modifierId) continue;
      expect(filled.modifiers[q.modifierId]).toBe("unknown");
    }
  });

  it("fillHomeDefaults preserves answered fields", () => {
    const filled = fillHomeDefaults({
      typology: "confined_masonry",
      floors: 3,
      modifiers: { open_ground_floor: "yes" },
    });
    expect(filled.typology).toBe("confined_masonry");
    expect(filled.floors).toBe(3);
    expect(filled.modifiers.open_ground_floor).toBe("yes");
    expect(filled.modifiers.thin_columns).toBe("unknown");
    expect(isHomeComplete(filled)).toBe(true);
  });
});

describe("home defaults performance", () => {
  it("fillHomeDefaults stays under 5ms for 500 runs", () => {
    const start = performance.now();
    for (let i = 0; i < 500; i++) {
      fillHomeDefaults({
        typology: i % 2 === 0 ? "adobe" : undefined,
        floors: i % 3 === 0 ? 2 : undefined,
        modifiers: i % 2 === 0 ? { open_ground_floor: "no" } : {},
      });
    }
    const elapsed = performance.now() - start;
    expect(elapsed).toBeLessThan(5);
  });
});

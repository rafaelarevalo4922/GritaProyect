import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/scoring/diagnose";
import { loadEngineConfig } from "@/lib/config/load";
import { DEMO_TEMPLATES } from "@/lib/demo/templates";

describe("demo templates", () => {
  const config = loadEngineConfig();

  it("Lima template scores red", () => {
    const d = diagnose(DEMO_TEMPLATES.lima.input, config);
    expect(d.level).toBe("red");
  });

  it("Cochabamba template is not green", () => {
    const d = diagnose(DEMO_TEMPLATES.cochabamba.input, config);
    expect(d.level).not.toBe("green");
  });
});

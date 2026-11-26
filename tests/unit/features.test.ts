import { describe, expect, it } from "vitest";
import { getFeatures } from "@/lib/features";
import { getClientFeatures } from "@/lib/features-client";

describe("feature flags", () => {
  it("loads demo-safe defaults from config", () => {
    const f = getFeatures();
    expect(f.institutionalView).toBe(false);
    expect(f.prosDirectory).toBe(true);
    expect(f.xrayView).toBe(true);
  });

  it("client features expose the same core flags", () => {
    const f = getClientFeatures();
    expect(f.liveOverlay).toBe(false);
    expect(f.realAI).toBe(false);
  });
});

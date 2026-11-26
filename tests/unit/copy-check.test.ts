import { describe, expect, it } from "vitest";
import {
  checkCopy,
  findForbidden,
  hasPredictionClaim,
} from "../../scripts/copy-check";

describe("copy:check — no prediction (19.1 / 20.7)", () => {
  it("fails on forecast phrases", () => {
    expect(hasPredictionClaim("el próximo terremoto será en Lima")).toBe(true);
    expect(hasPredictionClaim("el próximo terremoto viene pronto")).toBe(true);
    expect(hasPredictionClaim("va a temblar mañana")).toBe(true);
    expect(hasPredictionClaim("the next earthquake will hit")).toBe(true);
    expect(hasPredictionClaim("earthquake is coming")).toBe(true);
  });

  it("allows preparation framing", () => {
    expect(
      hasPredictionClaim("¿Tu casa está lista para el próximo sismo?"),
    ).toBe(false);
    expect(
      hasPredictionClaim("Is your home ready for the next earthquake?"),
    ).toBe(false);
  });

  it("passes on current message catalogs", () => {
    const result = checkCopy();
    expect(result.hits).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("flags injected bad copy in a guarded namespace", () => {
    const hits = findForbidden({
      result: { bad: "el próximo terremoto será mañana" },
      landing: {},
      report: {},
    });
    expect(hits.some((h) => h.key === "result.bad")).toBe(true);
  });
});

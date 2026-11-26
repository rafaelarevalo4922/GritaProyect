import { describe, expect, it } from "vitest";
import { checkI18nParity, diffKeys } from "../../scripts/i18n-check";
import { checkCopy, findForbidden } from "../../scripts/copy-check";

describe("i18n:check", () => {
  it("passes for the committed message files", () => {
    const result = checkI18nParity();
    expect(result.ok).toBe(true);
    expect(result.keyCount).toBeGreaterThan(10);
  });

  it("fails when a key is missing on one side", () => {
    const { missingInB } = diffKeys(["a.b", "a.c"], ["a.b"]);
    expect(missingInB).toEqual(["a.c"]);
  });
});

describe("copy:check", () => {
  it("passes for the committed message files", () => {
    expect(checkCopy().ok).toBe(true);
  });

  it("fails when a forbidden word is added in a guarded namespace", () => {
    const hits = findForbidden({
      result: { summary: "Your home is safe now." },
      report: { title: "Report" },
      landing: { sub: "A check" },
    });
    expect(hits.some((h) => h.match.toLowerCase() === "safe")).toBe(true);
  });

  it("allows honest disclaimer phrases", () => {
    const hits = findForbidden({
      landing: {
        note: "This does not replace a structural engineer assessment.",
      },
      result: {},
      report: {},
    });
    expect(hits).toEqual([]);
  });
});

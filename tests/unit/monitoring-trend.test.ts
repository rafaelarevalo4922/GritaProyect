import { describe, expect, it } from "vitest";
import { trend, type CrackRecord } from "@/domain/monitoring";

function rec(at: string, width: CrackRecord["width"]): CrackRecord {
  return { recordedAt: at, width };
}

describe("monitoring trend", () => {
  it("1 record → insufficient_data", () => {
    expect(trend([rec("2026-01-01", "fine")])).toBe("insufficient_data");
  });

  it("2 records same band → stable", () => {
    expect(
      trend([rec("2026-01-01", "fine"), rec("2026-02-01", "fine")]),
    ).toBe("stable");
  });

  it("2 records increasing band → growing", () => {
    expect(
      trend([rec("2026-01-01", "hairline"), rec("2026-02-01", "wide")]),
    ).toBe("growing");
  });

  it("4 records: consecutive bump mid-series → growing", () => {
    expect(
      trend([
        rec("2026-01-01", "hairline"),
        rec("2026-02-01", "hairline"),
        rec("2026-03-01", "fine"),
        rec("2026-04-01", "fine"),
      ]),
    ).toBe("growing");
  });

  it("4 records: all flat → stable", () => {
    expect(
      trend([
        rec("2026-01-01", "wide"),
        rec("2026-02-01", "wide"),
        rec("2026-03-01", "wide"),
        rec("2026-04-01", "wide"),
      ]),
    ).toBe("stable");
  });

  it("skips unknown when comparing", () => {
    expect(
      trend([
        rec("2026-01-01", "hairline"),
        rec("2026-02-01", "unknown"),
        rec("2026-03-01", "fine"),
      ]),
    ).toBe("growing");
  });
});

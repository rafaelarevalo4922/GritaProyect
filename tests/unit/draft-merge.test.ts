import { describe, expect, it } from "vitest";
import { localNeedsReplay, mergeDraftAnswers } from "@/lib/data/merge";
import type { DraftAnswers } from "@/lib/data/types";

describe("draft merge", () => {
  it("keeps newer home answers and fills missing location from the other side", () => {
    const local: DraftAnswers = {
      home: { modifiers: {}, typology: "adobe" },
      updatedAt: "2026-11-24T12:00:00.000Z",
    };
    const remote: DraftAnswers = {
      location: {
        lat: -12.046,
        lng: -77.043,
        updatedAt: "2026-11-24T11:00:00.000Z",
      },
      updatedAt: "2026-11-24T11:00:00.000Z",
    };
    const merged = mergeDraftAnswers(local, remote);
    expect(merged.home?.typology).toBe("adobe");
    expect(merged.location?.lat).toBe(-12.046);
  });

  it("replays local when local is newer than remote", () => {
    expect(
      localNeedsReplay("2026-11-24T12:00:00.000Z", "2026-11-24T11:00:00.000Z"),
    ).toBe(true);
    expect(
      localNeedsReplay("2026-11-24T10:00:00.000Z", "2026-11-24T11:00:00.000Z"),
    ).toBe(false);
  });
});

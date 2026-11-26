import { readFileSync } from "fs";
import path from "path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchNearbyQuakes,
  resetUsgsCacheForTests,
} from "@/lib/seismic/usgs";

afterEach(() => {
  resetUsgsCacheForTests();
});

const fixture = JSON.parse(
  readFileSync(
    path.join(process.cwd(), "tests/fixtures/usgs-lima.json"),
    "utf8",
  ),
);

describe("fetchNearbyQuakes", () => {
  it("maps fixture features without live network", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => fixture,
    });

    const events = await fetchNearbyQuakes(
      -12.046,
      -77.043,
      fetchImpl as unknown as typeof fetch,
    );

    expect(events).toHaveLength(2);
    expect(events[0].mag).toBe(8);
    expect(events[0].place).toContain("Lima");
    expect(events[0].distanceKm).toBeGreaterThan(0);
    expect(events[0].date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("returns [] on network failure", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error("offline"));
    const events = await fetchNearbyQuakes(
      -12.046,
      -77.043,
      fetchImpl as unknown as typeof fetch,
    );
    expect(events).toEqual([]);
  });

  it("caches by grid cell", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => fixture,
    });
    await fetchNearbyQuakes(
      -12.046,
      -77.043,
      fetchImpl as unknown as typeof fetch,
    );
    await fetchNearbyQuakes(
      -12.046,
      -77.043,
      fetchImpl as unknown as typeof fetch,
    );
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});

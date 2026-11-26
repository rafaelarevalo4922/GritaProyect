import { afterEach, describe, expect, it, vi } from "vitest";
import {
  GeocodeError,
  resetNominatimStateForTests,
  searchNominatim,
} from "@/lib/geo/nominatim";

afterEach(() => {
  resetNominatimStateForTests();
});

describe("searchNominatim", () => {
  it("maps upstream results and caches", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => [
          {
            display_name: "Lima, Peru",
            lat: "-12.046",
            lon: "-77.043",
          },
        ],
      });

    const first = await searchNominatim("Lima", "es", fetchImpl as unknown as typeof fetch);
    const second = await searchNominatim("Lima", "es", fetchImpl as unknown as typeof fetch);

    expect(first).toEqual([{ label: "Lima, Peru", lat: -12.046, lng: -77.043 }]);
    expect(second).toEqual(first);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const calledUrl = String(fetchImpl.mock.calls[0][0]);
    expect(calledUrl).toContain("countrycodes=pe%2Cbo");
  });

  it("throws VALIDATION for short queries", async () => {
    await expect(searchNominatim("a", "es")).rejects.toMatchObject({
      code: "VALIDATION",
    } satisfies Partial<GeocodeError>);
  });

  it("maps 429 to RATE_LIMITED", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({}),
    });
    await expect(
      searchNominatim("Cusco", "es", fetchImpl as unknown as typeof fetch),
    ).rejects.toMatchObject({ code: "RATE_LIMITED" });
  });
});

import { describe, expect, it } from "vitest";
import {
  DenySharedStore,
  MemorySharedStore,
  StoreUnavailableError,
} from "@/lib/store";
import { GeocodeError, searchNominatim } from "@/lib/geo/nominatim";

describe("shared store rate limits", () => {
  it("two parallel hits cannot both pass a max of 1 in the same window", async () => {
    const store = new MemorySharedStore();
    const results = await Promise.all([
      store.hitRateLimit("nominatim", 1, 1),
      store.hitRateLimit("nominatim", 1, 1),
      store.hitRateLimit("nominatim", 1, 1),
    ]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });

  it("deny store fails closed without calling the provider", async () => {
    const fetchImpl = async () => {
      throw new Error("should not fetch");
    };
    await expect(
      searchNominatim(
        "Lima",
        "es",
        fetchImpl as unknown as typeof fetch,
        new DenySharedStore(),
      ),
    ).rejects.toMatchObject({ code: "RATE_LIMITED" } satisfies Partial<GeocodeError>);
    expect(StoreUnavailableError.name).toBe("StoreUnavailableError");
  });
});

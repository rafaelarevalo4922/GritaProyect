import { describe, expect, it } from "vitest";
import {
  HOME_SUGGEST_FIXTURE_IDS,
  suggestFromHomePhoto,
} from "@/lib/ai/home-suggest";

describe("suggestFromHomePhoto (mock)", () => {
  it("exposes 3 façade fixtures", () => {
    expect(HOME_SUGGEST_FIXTURE_IDS).toHaveLength(3);
  });

  it("suggests confined masonry for a generic façade name", async () => {
    const result = await suggestFromHomePhoto({
      fileName: "house.jpg",
      question: "typology",
    });
    expect(result?.typology).toBe("confined_masonry");
    expect(result?.confidence).toBeGreaterThan(0.5);
  });

  it("suggests adobe when filename hints adobe", async () => {
    const result = await suggestFromHomePhoto({
      fileName: "adobe-wall.png",
      question: "typology",
    });
    expect(result?.typology).toBe("adobe");
  });

  it("suggests open ground floor for shop façades", async () => {
    const result = await suggestFromHomePhoto({
      fileName: "open-shop.jpg",
      question: "open_ground_floor",
    });
    expect(result?.openGroundFloor).toBe("yes");
  });

  it("never throws on bad input", async () => {
    await expect(
      suggestFromHomePhoto({ fileName: undefined, question: "typology" }),
    ).resolves.toBeTruthy();
  });
});

import { describe, expect, it } from "vitest";
import { levelMax } from "@/domain/types";

describe("levelMax", () => {
  it("returns the more severe level", () => {
    expect(levelMax("green", "yellow")).toBe("yellow");
    expect(levelMax("yellow", "red")).toBe("red");
    expect(levelMax("red", "green")).toBe("red");
    expect(levelMax("green", "green")).toBe("green");
  });
});

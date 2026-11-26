import { describe, expect, it } from "vitest";
import {
  isOwnedPhotoPath,
  parsePhotoPath,
  photoObjectPath,
} from "@/lib/data/photos";

describe("photo storage paths", () => {
  const uidA = "11111111-1111-1111-1111-111111111111";
  const uidB = "22222222-2222-2222-2222-222222222222";
  const path = photoObjectPath(uidA, "assess-1", "find-1", 1);

  it("scopes objects to uid/assessment/finding/n.jpg", () => {
    expect(path).toBe(`${uidA}/assess-1/find-1/1.jpg`);
    expect(parsePhotoPath(path)?.uid).toBe(uidA);
  });

  it("user B cannot own user A paths", () => {
    expect(isOwnedPhotoPath(uidA, path)).toBe(true);
    expect(isOwnedPhotoPath(uidB, path)).toBe(false);
  });
});

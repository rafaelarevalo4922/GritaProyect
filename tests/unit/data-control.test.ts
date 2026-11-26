import { afterEach, describe, expect, it } from "vitest";
import {
  LOCAL_DATA_KEYS,
  deleteAllLocalData,
  saveSettings,
  loadSettings,
} from "@/lib/settings/data-control";

describe("data control", () => {
  afterEach(() => {
    for (const key of LOCAL_DATA_KEYS) {
      window.localStorage.removeItem(key);
    }
    window.sessionStorage.clear();
  });

  it("deleteAllLocalData clears known keys", () => {
    window.localStorage.setItem("grieta.homes.v1", "[]");
    window.sessionStorage.setItem("grieta.lastDiagnosis", "{}");
    saveSettings({ email: "a@b.co" });
    const { cleared } = deleteAllLocalData();
    expect(cleared.length).toBeGreaterThan(0);
    expect(window.localStorage.getItem("grieta.homes.v1")).toBeNull();
    expect(window.sessionStorage.getItem("grieta.lastDiagnosis")).toBeNull();
    expect(loadSettings()).toEqual({});
  });
});

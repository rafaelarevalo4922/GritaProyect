import { afterEach, describe, expect, it } from "vitest";
import {
  DEFAULT_MAP_LAYER_PREFS,
  cleanViewPrefs,
  loadMapLayerPrefs,
  saveMapLayerPrefs,
  MAP_LAYER_STORAGE_KEY,
} from "@/lib/map/layer-prefs";

describe("map layer prefs", () => {
  afterEach(() => {
    try {
      window.localStorage.removeItem(MAP_LAYER_STORAGE_KEY);
    } catch {
      // ignore
    }
  });

  it("defaults to homes on and hazard off", () => {
    expect(DEFAULT_MAP_LAYER_PREFS).toEqual({
      showHomes: true,
      showHazard: false,
    });
  });

  it("clean view hides all overlays", () => {
    expect(cleanViewPrefs()).toEqual({
      showHomes: false,
      showHazard: false,
    });
  });

  it("round-trips through localStorage", () => {
    saveMapLayerPrefs({ showHomes: true, showHazard: true });
    expect(loadMapLayerPrefs()).toEqual({
      showHomes: true,
      showHazard: true,
    });
  });

  it("falls back when storage is corrupt", () => {
    window.localStorage.setItem(MAP_LAYER_STORAGE_KEY, "{not-json");
    expect(loadMapLayerPrefs()).toEqual(DEFAULT_MAP_LAYER_PREFS);
  });
});

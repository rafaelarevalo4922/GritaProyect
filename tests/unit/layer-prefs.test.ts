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

  it("defaults to homes, hazard, and outlook on", () => {
    expect(DEFAULT_MAP_LAYER_PREFS).toEqual({
      showHomes: true,
      showHazard: true,
      showOutlook: true,
    });
  });

  it("clean view hides all overlays", () => {
    expect(cleanViewPrefs()).toEqual({
      showHomes: false,
      showHazard: false,
      showOutlook: false,
    });
  });

  it("round-trips through localStorage", () => {
    saveMapLayerPrefs({ showHomes: true, showHazard: true, showOutlook: false });
    expect(loadMapLayerPrefs()).toEqual({
      showHomes: true,
      showHazard: true,
      showOutlook: false,
    });
  });

  it("fills missing outlook from fallback when loading older prefs", () => {
    window.localStorage.setItem(
      MAP_LAYER_STORAGE_KEY,
      JSON.stringify({ showHomes: false, showHazard: true }),
    );
    expect(loadMapLayerPrefs()).toEqual({
      showHomes: false,
      showHazard: true,
      showOutlook: DEFAULT_MAP_LAYER_PREFS.showOutlook,
    });
  });

  it("falls back when storage is corrupt", () => {
    window.localStorage.setItem(MAP_LAYER_STORAGE_KEY, "{not-json");
    expect(loadMapLayerPrefs()).toEqual(DEFAULT_MAP_LAYER_PREFS);
  });
});

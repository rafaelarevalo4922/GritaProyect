/**
 * Persist map overlay choices in localStorage.
 * Failures are swallowed — private mode / blocked storage must not break the map.
 */

export type MapLayerPrefs = {
  showHomes: boolean;
  showHazard: boolean;
  /** Statistical recurrence hotspots with pulse animation (not a timed forecast). */
  showOutlook: boolean;
};

export const MAP_LAYER_STORAGE_KEY = "grieta.mapLayers.v2";

/** Defaults: hazard + outlook on so the map feels alive on first visit. */
export const DEFAULT_MAP_LAYER_PREFS: MapLayerPrefs = {
  showHomes: true,
  showHazard: true,
  showOutlook: true,
};

export function loadMapLayerPrefs(
  fallback: MapLayerPrefs = DEFAULT_MAP_LAYER_PREFS,
): MapLayerPrefs {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(MAP_LAYER_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<MapLayerPrefs>;
    return {
      showHomes:
        typeof parsed.showHomes === "boolean"
          ? parsed.showHomes
          : fallback.showHomes,
      showHazard:
        typeof parsed.showHazard === "boolean"
          ? parsed.showHazard
          : fallback.showHazard,
      showOutlook:
        typeof parsed.showOutlook === "boolean"
          ? parsed.showOutlook
          : fallback.showOutlook,
    };
  } catch {
    return fallback;
  }
}

export function saveMapLayerPrefs(prefs: MapLayerPrefs): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MAP_LAYER_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore quota / private mode
  }
}

export function cleanViewPrefs(): MapLayerPrefs {
  return { showHomes: false, showHazard: false, showOutlook: false };
}

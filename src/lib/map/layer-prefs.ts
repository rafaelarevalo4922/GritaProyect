/**
 * Persist map overlay choices (homes / hazard) in localStorage.
 * Failures are swallowed — private mode / blocked storage must not break the map.
 */

export type MapLayerPrefs = {
  showHomes: boolean;
  showHazard: boolean;
};

export const MAP_LAYER_STORAGE_KEY = "grieta.mapLayers.v1";

/** Landing + community defaults: Homes ON, Hazard OFF (R52 / clean first paint). */
export const DEFAULT_MAP_LAYER_PREFS: MapLayerPrefs = {
  showHomes: true,
  showHazard: false,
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
  return { showHomes: false, showHazard: false };
}

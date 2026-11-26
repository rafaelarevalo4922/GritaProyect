import "server-only";
import { approxDistanceMeters, gridCellId } from "@/lib/geo/grid";
import {
  nearbyFromHistory,
  quakeHistoryBuiltAt,
} from "@/lib/seismic/quake-history";
import {
  getSharedStore,
  resetMemorySharedStore,
  type SharedStore,
} from "@/lib/store";

export type QuakeEvent = {
  mag: number;
  place: string;
  date: string;
  distanceKm: number;
};

const CACHE_TTL_SECONDS = 24 * 60 * 60;

type UsgsFeature = {
  properties?: {
    mag?: number | null;
    place?: string | null;
    time?: number | null;
  };
  geometry?: { coordinates?: number[] };
};

/**
 * Nearby strong earthquakes: local USGS history catalog first (Epic 20.1),
 * then live FDSN only for events after `builtAt` / when catalog missing.
 * Failures return [] so the location step can continue.
 */
export async function fetchNearbyQuakes(
  lat: number,
  lng: number,
  fetchImpl: typeof fetch = fetch,
  store?: SharedStore,
): Promise<QuakeEvent[]> {
  const fromHistory = nearbyFromHistory(lat, lng);
  if (fromHistory.length > 0) {
    return fromHistory;
  }

  const key = gridCellId(lat, lng);
  const shared = store ?? (await getSharedStore());
  try {
    const cached = await shared.getJson<QuakeEvent[]>("quake", key);
    if (cached) return cached;
  } catch {
    // Cache miss path — still try USGS.
  }

  void quakeHistoryBuiltAt(); // provenance side-channel for future merge

  const url = new URL(
    "https://earthquake.usgs.gov/fdsnws/event/1/query",
  );
  url.searchParams.set("format", "geojson");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lng));
  url.searchParams.set("maxradiuskm", "300");
  url.searchParams.set("minmagnitude", "5.5");
  url.searchParams.set("orderby", "magnitude");
  url.searchParams.set("limit", "5");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetchImpl(url.toString(), { signal: controller.signal });
    if (!res.ok) {
      return [];
    }
    const body = (await res.json()) as { features?: UsgsFeature[] };
    const events: QuakeEvent[] = (body.features ?? [])
      .map((f) => {
        const mag = f.properties?.mag;
        const place = f.properties?.place;
        const time = f.properties?.time;
        const coords = f.geometry?.coordinates;
        if (
          mag == null ||
          !place ||
          time == null ||
          !coords ||
          coords.length < 2
        ) {
          return null;
        }
        const qLng = coords[0];
        const qLat = coords[1];
        const distanceKm =
          approxDistanceMeters({ lat, lng }, { lat: qLat, lng: qLng }) / 1000;
        return {
          mag,
          place,
          date: new Date(time).toISOString().slice(0, 10),
          distanceKm: Math.round(distanceKm * 10) / 10,
        };
      })
      .filter((e): e is QuakeEvent => e !== null)
      .sort((a, b) => b.mag - a.mag)
      .slice(0, 5);

    try {
      await shared.setJson(
        "quake",
        key,
        events as unknown as import("@/lib/supabase/database.types").Json,
        CACHE_TTL_SECONDS,
      );
    } catch {
      // Ignore cache write failures.
    }
    return events;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export function resetUsgsCacheForTests(): void {
  resetMemorySharedStore();
}

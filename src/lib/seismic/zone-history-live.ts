import "server-only";
import type { CatalogEventInput } from "@/domain/seismic/history-stats";

type UsgsFeature = {
  id?: string;
  properties?: {
    mag?: number | null;
    place?: string | null;
    time?: number | null;
    url?: string | null;
  };
  geometry?: { coordinates?: number[] };
};

/**
 * Live USGS FDSN pull for a pin anywhere in the world.
 * Used when the local LatAm catalog has no/few nearby events.
 */
export async function fetchLiveCatalogEventsAround(
  lat: number,
  lng: number,
  opts?: {
    radiusKm?: number;
    minMag?: number;
    starttime?: string;
    endtime?: string;
    limit?: number;
    fetchImpl?: typeof fetch;
  },
): Promise<CatalogEventInput[]> {
  const radiusKm = opts?.radiusKm ?? 300;
  const minMag = opts?.minMag ?? 5;
  const starttime = opts?.starttime ?? "1900-01-01";
  const endtime = opts?.endtime ?? "2020-12-31";
  const limit = opts?.limit ?? 20000;
  const fetchImpl = opts?.fetchImpl ?? fetch;

  const url = new URL("https://earthquake.usgs.gov/fdsnws/event/1/query");
  url.searchParams.set("format", "geojson");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lng));
  url.searchParams.set("maxradiuskm", String(radiusKm));
  url.searchParams.set("minmagnitude", String(minMag));
  url.searchParams.set("starttime", starttime);
  url.searchParams.set("endtime", endtime);
  url.searchParams.set("orderby", "time-asc");
  url.searchParams.set("limit", String(limit));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetchImpl(url.toString(), { signal: controller.signal });
    if (!res.ok) return [];
    const body = (await res.json()) as { features?: UsgsFeature[] };
    const out: CatalogEventInput[] = [];
    for (const f of body.features ?? []) {
      const mag = f.properties?.mag;
      const place = f.properties?.place;
      const time = f.properties?.time;
      const coords = f.geometry?.coordinates;
      if (
        mag == null ||
        !place ||
        time == null ||
        !coords ||
        coords.length < 2 ||
        !f.id
      ) {
        continue;
      }
      out.push({
        id: f.id,
        mag,
        place,
        time: new Date(time).toISOString(),
        lat: coords[1],
        lng: coords[0],
        depthKm: coords[2] ?? null,
        url:
          f.properties?.url ??
          `https://earthquake.usgs.gov/earthquakes/eventpage/${f.id}`,
      });
    }
    return out;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

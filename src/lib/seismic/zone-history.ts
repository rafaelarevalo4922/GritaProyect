import {
  computeZoneHistory,
  parseCivilDate,
  type CatalogEventInput,
  type CivilDate,
  type ZoneHistory,
  type ZoneHistorySource,
} from "@/domain/seismic/history-stats";
import { loadQuakeHistoryCatalog } from "@/lib/seismic/quake-history";
import { fetchLiveCatalogEventsAround } from "@/lib/seismic/zone-history-live";

export const ZONE_HISTORY_RADII_KM = [100, 300] as const;

export type ZoneHistoryBundle = {
  radii: { radiusKm: number; history: ZoneHistory }[];
  source: ZoneHistorySource;
  asOf: string;
  /** local catalog vs live USGS FDSN for pins outside LatAm dump */
  mode: "local_catalog" | "live_usgs";
};

function toCivil(d: Date): CivilDate {
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

function resolveAsOf(
  opts: { asOf?: Date | CivilDate } | undefined,
  fallbackEndtime?: string,
): { asOf: CivilDate; asOfIso: string } {
  if (opts?.asOf && "year" in opts.asOf) {
    const asOf = opts.asOf;
    return {
      asOf,
      asOfIso: `${asOf.year}-${String(asOf.month).padStart(2, "0")}-${String(asOf.day).padStart(2, "0")}T00:00:00.000Z`,
    };
  }
  if (opts?.asOf instanceof Date) {
    return { asOf: toCivil(opts.asOf), asOfIso: opts.asOf.toISOString() };
  }
  const parsed = fallbackEndtime ? parseCivilDate(fallbackEndtime) : null;
  const asOf = parsed ?? { year: 2020, month: 12, day: 31 };
  return {
    asOf,
    asOfIso: `${asOf.year}-${String(asOf.month).padStart(2, "0")}-${String(asOf.day).padStart(2, "0")}T23:59:59.000Z`,
  };
}

function bundleFromEvents(
  lat: number,
  lng: number,
  events: CatalogEventInput[],
  source: ZoneHistorySource,
  asOf: CivilDate,
  asOfIso: string,
  radiiKm: readonly number[],
  mode: ZoneHistoryBundle["mode"],
): ZoneHistoryBundle {
  const radii = radiiKm.map((radiusKm) => ({
    radiusKm,
    history: computeZoneHistory(events, {
      home: { lat, lng },
      radiusKm,
      asOf,
      source,
    }),
  }));
  return { radii, source, asOf: asOfIso, mode };
}

/**
 * Sync history from the local LatAm USGS dump (preferred when nearby events exist).
 */
export function zoneHistoryAt(
  lat: number,
  lng: number,
  opts?: { asOf?: Date | CivilDate; radiiKm?: readonly number[] },
): ZoneHistoryBundle | null {
  const catalog = loadQuakeHistoryCatalog();
  if (!catalog) return null;

  const { asOf, asOfIso } = resolveAsOf(opts, catalog.provenance.endtime);
  const radiiKm = opts?.radiiKm ?? ZONE_HISTORY_RADII_KM;
  const source: ZoneHistorySource = {
    name: "USGS ComCat",
    builtAt: catalog.provenance.builtAt,
    params: `${catalog.provenance.source}; minmagnitude=${catalog.provenance.minmagnitude ?? 5}; endtime=${catalog.provenance.endtime}`,
  };
  const events = catalog.events.map((e) => ({
    id: e.id,
    mag: e.mag,
    place: e.place,
    time: e.time,
    lat: e.lat,
    lng: e.lng,
    depthKm: e.depthKm,
    url: e.url,
  }));
  return bundleFromEvents(
    lat,
    lng,
    events,
    source,
    asOf,
    asOfIso,
    radiiKm,
    "local_catalog",
  );
}

/**
 * Prefer local LatAm catalog; if the 300 km ring is empty, pull live USGS
 * so reports work worldwide (Tokyo, Istanbul, LA, etc.).
 */
export async function zoneHistoryAtWithLiveFallback(
  lat: number,
  lng: number,
  opts?: { asOf?: Date | CivilDate; radiiKm?: readonly number[]; fetchImpl?: typeof fetch },
): Promise<ZoneHistoryBundle | null> {
  const local = zoneHistoryAt(lat, lng, opts);
  const outer = local?.radii.find((r) => r.radiusKm === 300) ?? local?.radii.at(-1);
  if (local && (outer?.history.totals.since1900 ?? 0) > 0) {
    return local;
  }

  const endtime = "2020-12-31";
  const { asOf, asOfIso } = resolveAsOf(opts, endtime);
  const radiiKm = opts?.radiiKm ?? ZONE_HISTORY_RADII_KM;
  const maxRadius = Math.max(...radiiKm);
  const events = await fetchLiveCatalogEventsAround(lat, lng, {
    radiusKm: maxRadius,
    endtime,
    fetchImpl: opts?.fetchImpl,
  });
  if (events.length === 0) {
    return local;
  }
  const source: ZoneHistorySource = {
    name: "USGS ComCat",
    builtAt: new Date().toISOString(),
    params: `live FDSN; maxradiuskm=${maxRadius}; minmagnitude=5; endtime=${endtime}`,
  };
  return bundleFromEvents(
    lat,
    lng,
    events,
    source,
    asOf,
    asOfIso,
    radiiKm,
    "live_usgs",
  );
}

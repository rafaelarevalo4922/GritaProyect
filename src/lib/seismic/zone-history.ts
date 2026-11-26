import {
  computeZoneHistory,
  parseCivilDate,
  type CivilDate,
  type ZoneHistory,
  type ZoneHistorySource,
} from "@/domain/seismic/history-stats";
import { loadQuakeHistoryCatalog } from "@/lib/seismic/quake-history";

export const ZONE_HISTORY_RADII_KM = [100, 300] as const;

export type ZoneHistoryBundle = {
  radii: { radiusKm: number; history: ZoneHistory }[];
  source: ZoneHistorySource;
  asOf: string;
};

function toCivil(d: Date): CivilDate {
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

/**
 * Compute zone history for standard radii from the local USGS catalog.
 * `asOf` is injected; defaults to catalog endtime when omitted.
 */
export function zoneHistoryAt(
  lat: number,
  lng: number,
  opts?: { asOf?: Date | CivilDate; radiiKm?: readonly number[] },
): ZoneHistoryBundle | null {
  const catalog = loadQuakeHistoryCatalog();
  if (!catalog) return null;

  let asOf: CivilDate;
  let asOfIso: string;
  if (opts?.asOf && "year" in opts.asOf) {
    asOf = opts.asOf;
    asOfIso = `${asOf.year}-${String(asOf.month).padStart(2, "0")}-${String(asOf.day).padStart(2, "0")}T00:00:00.000Z`;
  } else if (opts?.asOf instanceof Date) {
    asOf = toCivil(opts.asOf);
    asOfIso = opts.asOf.toISOString();
  } else {
    const parsed = parseCivilDate(catalog.provenance.endtime);
    asOf = parsed ?? { year: 2020, month: 12, day: 31 };
    asOfIso = `${asOf.year}-${String(asOf.month).padStart(2, "0")}-${String(asOf.day).padStart(2, "0")}T23:59:59.000Z`;
  }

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

  const radii = radiiKm.map((radiusKm) => ({
    radiusKm,
    history: computeZoneHistory(events, {
      home: { lat, lng },
      radiusKm,
      asOf,
      source,
    }),
  }));

  return { radii, source, asOf: asOfIso };
}

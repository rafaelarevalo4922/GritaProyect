/**
 * Zone earthquake history from a local catalog (Epic 22.1 / R48).
 * Pure: pass `asOf` as a civil date; never use Date / Date.now() here.
 */
import { haversineKm, type LatLng } from "./geo";

/** Calendar date (UTC), month 1–12. Passed in from outside the domain. */
export type CivilDate = { year: number; month: number; day: number };

export type CatalogEventInput = {
  id: string;
  mag: number;
  place?: string;
  time: string; // ISO
  lat: number;
  lng: number;
  depthKm: number | null;
  url: string;
};

export type EventSummary = {
  id: string;
  mag: number;
  date: string; // YYYY-MM-DD
  distanceKm: number;
  depthKm: number | null;
  url: string;
  place?: string;
};

export type EventWithAgo = EventSummary & {
  agoYears: number;
  agoMonths: number;
};

export type DecadeBucket = {
  decade: number;
  m5: number;
  m6: number;
  m7plus: number;
};

export type ZoneHistorySource = {
  name: "USGS ComCat";
  builtAt: string;
  params: string;
};

export type ZoneHistory = {
  radiusKm: number;
  totals: { since1900: number; since1973: number };
  byBand: { m5: number; m6: number; m7plus: number };
  strongest: EventSummary | null;
  lastM5: EventWithAgo | null;
  lastM6: EventWithAgo | null;
  byDecade: DecadeBucket[];
  source: ZoneHistorySource;
};

export type ZoneHistoryOptions = {
  home: LatLng;
  radiusKm: number;
  /** Instant used for "ago" — never Date.now() inside domain. */
  asOf: CivilDate;
  source: ZoneHistorySource;
};

type Scored = CatalogEventInput & { distanceKm: number; year: number };

function yearOf(iso: string): number {
  return Number(iso.slice(0, 4));
}

/** Parse YYYY-MM-DD prefix from an ISO timestamp without using Date. */
export function parseCivilDate(iso: string): CivilDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    !Number.isFinite(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }
  return { year, month, day };
}

function bandOf(mag: number): "m5" | "m6" | "m7plus" | null {
  if (mag < 5) return null;
  if (mag < 6) return "m5";
  if (mag < 7) return "m6";
  return "m7plus";
}

function toSummary(e: Scored): EventSummary {
  return {
    id: e.id,
    mag: e.mag,
    date: e.time.slice(0, 10),
    distanceKm: Math.round(e.distanceKm * 10) / 10,
    depthKm: e.depthKm,
    url: e.url,
    place: e.place,
  };
}

/** Calendar difference in whole years + leftover months (floor). */
export function agoYearsMonths(
  eventTime: string,
  asOf: CivilDate,
): { agoYears: number; agoMonths: number } {
  const then = parseCivilDate(eventTime);
  if (!then) return { agoYears: 0, agoMonths: 0 };

  let years = asOf.year - then.year;
  let months = asOf.month - then.month;
  if (asOf.day < then.day) months -= 1;
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years < 0) return { agoYears: 0, agoMonths: 0 };
  return { agoYears: years, agoMonths: months };
}

function withAgo(e: Scored, asOf: CivilDate): EventWithAgo {
  return { ...toSummary(e), ...agoYearsMonths(e.time, asOf) };
}

/**
 * Compute zone history for events within `radiusKm` of home (epicentral Haversine).
 * Counts use M ≥ 5.0. Depth is reported separately, not folded into distance.
 */
export function computeZoneHistory(
  events: CatalogEventInput[],
  opts: ZoneHistoryOptions,
): ZoneHistory {
  const { home, radiusKm, asOf, source } = opts;

  const scored: Scored[] = [];
  for (const e of events) {
    if (e.mag < 5) continue;
    const distanceKm = haversineKm(home, { lat: e.lat, lng: e.lng });
    if (distanceKm > radiusKm) continue;
    scored.push({ ...e, distanceKm, year: yearOf(e.time) });
  }

  const since1900 = scored.filter((e) => e.year >= 1900).length;
  const since1973 = scored.filter((e) => e.year >= 1973).length;

  const byBand = { m5: 0, m6: 0, m7plus: 0 };
  for (const e of scored) {
    const b = bandOf(e.mag);
    if (b) byBand[b] += 1;
  }

  let strongest: EventSummary | null = null;
  if (scored.length > 0) {
    const best = [...scored].sort(
      (a, b) =>
        b.mag - a.mag ||
        a.distanceKm - b.distanceKm ||
        a.time.localeCompare(b.time),
    )[0];
    strongest = toSummary(best);
  }

  const byTimeDesc = [...scored].sort((a, b) => b.time.localeCompare(a.time));
  const lastM5Raw = byTimeDesc.find((e) => e.mag >= 5) ?? null;
  const lastM6Raw = byTimeDesc.find((e) => e.mag >= 6) ?? null;

  const decadeMap = new Map<number, DecadeBucket>();
  for (const e of scored) {
    if (e.year < 1900) continue;
    const decade = Math.floor(e.year / 10) * 10;
    let bucket = decadeMap.get(decade);
    if (!bucket) {
      bucket = { decade, m5: 0, m6: 0, m7plus: 0 };
      decadeMap.set(decade, bucket);
    }
    const b = bandOf(e.mag);
    if (b) bucket[b] += 1;
  }
  const byDecade = [...decadeMap.values()].sort((a, b) => a.decade - b.decade);

  return {
    radiusKm,
    totals: { since1900, since1973 },
    byBand,
    strongest,
    lastM5: lastM5Raw ? withAgo(lastM5Raw, asOf) : null,
    lastM6: lastM6Raw ? withAgo(lastM6Raw, asOf) : null,
    byDecade,
    source,
  };
}

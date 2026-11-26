import "server-only";
import {
  getSharedStore,
  resetMemorySharedStore,
  StoreUnavailableError,
  type SharedStore,
} from "@/lib/store";

export type GeocodeHit = {
  label: string;
  lat: number;
  lng: number;
};

export type ReverseGeocodeResult = {
  label: string;
  street?: string;
  neighbourhood?: string;
  city?: string;
  state?: string;
  country?: string;
  countryCode?: string;
  lat: number;
  lng: number;
};

export type GeocodeErrorCode =
  | "VALIDATION"
  | "RATE_LIMITED"
  | "UPSTREAM_UNAVAILABLE";

export class GeocodeError extends Error {
  readonly code: GeocodeErrorCode;

  constructor(code: GeocodeErrorCode, message: string) {
    super(message);
    this.code = code;
    this.name = "GeocodeError";
  }
}

const CACHE_TTL_SECONDS = 24 * 60 * 60;

function userAgent(): string {
  const base = process.env.APP_BASE_URL ?? "http://localhost:3000";
  const email = process.env.NOMINATIM_CONTACT_EMAIL ?? "dev@localhost";
  return `Grieta/0.1 (+${base}; ${email})`;
}

async function acquireNominatimSlot(store: SharedStore): Promise<void> {
  try {
    const first = await store.hitRateLimit("nominatim", 1, 1);
    if (first) return;
    await new Promise((r) => setTimeout(r, 1000));
    const second = await store.hitRateLimit("nominatim", 1, 1);
    if (second) return;
    throw new GeocodeError("RATE_LIMITED", "Nominatim rate limit");
  } catch (err) {
    if (err instanceof GeocodeError) throw err;
    throw new GeocodeError("RATE_LIMITED", "Shared store unavailable");
  }
}

type NominatimAddress = {
  road?: string;
  pedestrian?: string;
  path?: string;
  neighbourhood?: string;
  suburb?: string;
  city_district?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  county?: string;
  state?: string;
  region?: string;
  country?: string;
  country_code?: string;
};

function pickCity(addr: NominatimAddress): string | undefined {
  return (
    addr.city ||
    addr.town ||
    addr.village ||
    addr.municipality ||
    addr.county ||
    undefined
  );
}

function pickStreet(addr: NominatimAddress): string | undefined {
  return addr.road || addr.pedestrian || addr.path || undefined;
}

function pickNeighbourhood(addr: NominatimAddress): string | undefined {
  return (
    addr.neighbourhood || addr.suburb || addr.city_district || undefined
  );
}

function buildFriendlyLabel(parts: {
  street?: string;
  neighbourhood?: string;
  city?: string;
  country?: string;
}): string {
  const bits = [
    parts.street,
    parts.neighbourhood,
    parts.city,
    parts.country,
  ].filter(Boolean);
  return bits.join(", ");
}

/**
 * Server-only Nominatim search. Never import from client components.
 * Rate limit and 24h cache live in SharedStore (DB in production).
 */
export async function searchNominatim(
  query: string,
  locale: string,
  fetchImpl: typeof fetch = fetch,
  store?: SharedStore,
): Promise<GeocodeHit[]> {
  const q = query.trim();
  if (q.length < 2) {
    throw new GeocodeError("VALIDATION", "Query too short");
  }

  const cacheKey = `${locale}|${q.toLowerCase()}`;
  const shared = store ?? (await getSharedStore());

  try {
    const cached = await shared.getJson<GeocodeHit[]>("geo", cacheKey);
    if (cached) return cached;
  } catch (err) {
    if (err instanceof StoreUnavailableError) {
      throw new GeocodeError("RATE_LIMITED", "Shared store unavailable");
    }
    throw new GeocodeError("RATE_LIMITED", "Shared store unavailable");
  }

  await acquireNominatimSlot(shared);

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "5");
  url.searchParams.set("countrycodes", "pe,bo");
  url.searchParams.set("addressdetails", "0");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetchImpl(url.toString(), {
      headers: {
        "User-Agent": userAgent(),
        "Accept-Language": locale.startsWith("en") ? "en" : "es",
      },
      signal: controller.signal,
    });

    if (res.status === 429) {
      throw new GeocodeError("RATE_LIMITED", "Nominatim rate limit");
    }
    if (!res.ok) {
      throw new GeocodeError(
        "UPSTREAM_UNAVAILABLE",
        `Nominatim HTTP ${res.status}`,
      );
    }

    const data = (await res.json()) as Array<{
      display_name?: string;
      lat?: string;
      lon?: string;
    }>;

    const hits: GeocodeHit[] = data
      .map((row) => {
        const lat = Number(row.lat);
        const lng = Number(row.lon);
        if (!row.display_name || !Number.isFinite(lat) || !Number.isFinite(lng)) {
          return null;
        }
        return { label: row.display_name, lat, lng };
      })
      .filter((h): h is GeocodeHit => h !== null)
      .slice(0, 5);

    await shared.setJson("geo", cacheKey, hits, CACHE_TTL_SECONDS);
    return hits;
  } catch (err) {
    if (err instanceof GeocodeError) throw err;
    throw new GeocodeError(
      "UPSTREAM_UNAVAILABLE",
      err instanceof Error ? err.message : "Nominatim failed",
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Reverse geocode: pin → street / barrio / city / country.
 * Cached per ~100 m cell to respect privacy + Nominatim rate limits.
 */
export async function reverseNominatim(
  lat: number,
  lng: number,
  locale: string,
  fetchImpl: typeof fetch = fetch,
  store?: SharedStore,
): Promise<ReverseGeocodeResult> {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new GeocodeError("VALIDATION", "lat/lng required");
  }
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    throw new GeocodeError("VALIDATION", "lat/lng out of range");
  }

  // Round to ~100 m for cache key (matches product privacy note).
  const cellLat = Math.round(lat * 1000) / 1000;
  const cellLng = Math.round(lng * 1000) / 1000;
  const cacheKey = `rev|${locale}|${cellLat}|${cellLng}`;
  const shared = store ?? (await getSharedStore());

  try {
    const cached = await shared.getJson<ReverseGeocodeResult>("geo", cacheKey);
    if (cached) return cached;
  } catch (err) {
    if (err instanceof StoreUnavailableError) {
      throw new GeocodeError("RATE_LIMITED", "Shared store unavailable");
    }
    throw new GeocodeError("RATE_LIMITED", "Shared store unavailable");
  }

  await acquireNominatimSlot(shared);

  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lng));
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("zoom", "18");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetchImpl(url.toString(), {
      headers: {
        "User-Agent": userAgent(),
        "Accept-Language": locale.startsWith("en") ? "en" : "es",
      },
      signal: controller.signal,
    });

    if (res.status === 429) {
      throw new GeocodeError("RATE_LIMITED", "Nominatim rate limit");
    }
    if (!res.ok) {
      throw new GeocodeError(
        "UPSTREAM_UNAVAILABLE",
        `Nominatim HTTP ${res.status}`,
      );
    }

    const data = (await res.json()) as {
      display_name?: string;
      address?: NominatimAddress;
      lat?: string;
      lon?: string;
    };

    const addr = data.address ?? {};
    const street = pickStreet(addr);
    const neighbourhood = pickNeighbourhood(addr);
    const city = pickCity(addr);
    const state = addr.state || addr.region;
    const country = addr.country;
    const countryCode = addr.country_code?.toUpperCase();
    const label =
      buildFriendlyLabel({ street, neighbourhood, city, country }) ||
      data.display_name ||
      `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

    const result: ReverseGeocodeResult = {
      label,
      street,
      neighbourhood,
      city,
      state,
      country,
      countryCode,
      lat: Number(data.lat) || lat,
      lng: Number(data.lon) || lng,
    };

    await shared.setJson("geo", cacheKey, result, CACHE_TTL_SECONDS);
    return result;
  } catch (err) {
    if (err instanceof GeocodeError) throw err;
    throw new GeocodeError(
      "UPSTREAM_UNAVAILABLE",
      err instanceof Error ? err.message : "Reverse geocode failed",
    );
  } finally {
    clearTimeout(timer);
  }
}

export function resetNominatimStateForTests(): void {
  resetMemorySharedStore();
}

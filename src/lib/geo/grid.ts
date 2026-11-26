/**
 * Location privacy helpers.
 * Grid cells use 0.01° bins; stored coords are rounded to 3 decimals.
 */

export type LatLng = { lat: number; lng: number };

/** Round to 3 decimal places (~100 m). */
export function roundCoord(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/** Grid cell id: `floor(lat/0.01):floor(lng/0.01)`. */
export function gridCellId(lat: number, lng: number): string {
  return `${Math.floor(lat / 0.01)}:${Math.floor(lng / 0.01)}`;
}

/** Approximate center of a grid cell (mid-point). */
export function cellCenter(id: string): LatLng {
  const [latBin, lngBin] = id.split(":").map(Number);
  if (!Number.isFinite(latBin) || !Number.isFinite(lngBin)) {
    throw new Error(`Invalid grid cell id: ${id}`);
  }
  return {
    lat: latBin * 0.01 + 0.005,
    lng: lngBin * 0.01 + 0.005,
  };
}

/** Bounding box of a grid cell [south, west, north, east]. */
export function cellBounds(id: string): {
  south: number;
  west: number;
  north: number;
  east: number;
} {
  const [latBin, lngBin] = id.split(":").map(Number);
  if (!Number.isFinite(latBin) || !Number.isFinite(lngBin)) {
    throw new Error(`Invalid grid cell id: ${id}`);
  }
  return {
    south: latBin * 0.01,
    west: lngBin * 0.01,
    north: (latBin + 1) * 0.01,
    east: (lngBin + 1) * 0.01,
  };
}

/** Approximate distance in metres (equirectangular). */
export function approxDistanceMeters(a: LatLng, b: LatLng): number {
  const toRad = Math.PI / 180;
  const x = (b.lng - a.lng) * toRad * Math.cos(((a.lat + b.lat) / 2) * toRad);
  const y = (b.lat - a.lat) * toRad;
  return Math.sqrt(x * x + y * y) * 6_371_000;
}

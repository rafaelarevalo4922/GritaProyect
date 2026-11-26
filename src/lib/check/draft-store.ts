import type { Soil } from "@/domain/types";

const KEY = "grieta.check.location.v1";

export type LocationDraft = {
  lat: number;
  lng: number;
  /** Friendly place label (street / barrio / city) for UI only. */
  label?: string;
  street?: string;
  neighbourhood?: string;
  soil?: Soil;
  hazardLevel?: 1 | 2 | 3 | 4;
  hazardSource?: string;
  hazardAttribution?: string;
  city?: string;
  country?: string;
  countryCode?: string;
  gridCellId?: string;
  updatedAt: string;
};

export function loadLocationDraft(): LocationDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LocationDraft;
  } catch {
    return null;
  }
}

export function saveLocationDraft(draft: LocationDraft): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(draft));
}

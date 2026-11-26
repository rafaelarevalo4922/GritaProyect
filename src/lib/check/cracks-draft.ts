import type { Element, Pattern, WidthBand } from "@/domain/types";

const KEY = "grieta.check.cracks.v1";

export type CrackDraftFinding = {
  id: string;
  label: string;
  previewUrl?: string;
  quality?: {
    isBlurry: boolean;
    isDark: boolean;
    noScale?: boolean;
  };
  suggestion?: {
    element: Element;
    pattern: Pattern;
    width: WidthBand;
  };
  confirmed?: {
    element: Element;
    pattern: Pattern;
    width: WidthBand;
    growing: boolean;
  };
  analyzeFailed?: boolean;
};

export type CracksDraft = {
  findings: CrackDraftFinding[];
  noCracks: boolean;
  updatedAt: string;
};

export function loadCracksDraft(): CracksDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CracksDraft;
  } catch {
    return null;
  }
}

export function saveCracksDraft(draft: CracksDraft): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(draft));
}

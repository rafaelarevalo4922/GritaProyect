import type { StoredDiagnosis } from "@/components/result/result-view";
import type { Level } from "@/domain/types";
import { upsertHome, type HomeEntry } from "@/lib/home/store";

const HISTORY_KEY = "grieta.results.history.v1";
const LAST_HOME_KEY = "grieta.results.lastHomeId.v1";

export type SavedResult = {
  id: string;
  savedAt: string;
  isDemo?: boolean;
  data: StoredDiagnosis;
};

function readAll(): SavedResult[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedResult[];
  } catch {
    return [];
  }
}

function writeAll(items: SavedResult[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 30)));
}

export function getSavedResult(id: string): SavedResult | null {
  return readAll().find((r) => r.id === id) ?? null;
}

export function listSavedResults(): SavedResult[] {
  return readAll();
}

/**
 * Persist a completed diagnosis locally so the dashboard and /result/[id]
 * can reopen it after the tab closes (sessionStorage alone is not enough).
 */
export function saveCompletedResult(opts: {
  data: StoredDiagnosis;
  isDemo?: boolean;
  /** Reuse an existing home/result id when re-saving. */
  id?: string;
}): SavedResult {
  const id =
    opts.id ??
    (opts.isDemo
      ? "demo-lima"
      : `check-${Date.now().toString(36)}`);
  const savedAt = new Date().toISOString();
  const entry: SavedResult = {
    id,
    savedAt,
    isDemo: opts.isDemo,
    data: opts.data,
  };

  const rest = readAll().filter((r) => r.id !== id);
  writeAll([entry, ...rest]);
  window.localStorage.setItem(LAST_HOME_KEY, id);

  const level = opts.data.diagnosis.level as Level;
  const city = opts.data.city?.trim() || (opts.isDemo ? "Lima" : "—");
  const home: HomeEntry = {
    id,
    label: opts.isDemo
      ? `${city} (demo)`
      : city === "—"
        ? "Mi casa"
        : city,
    city,
    level,
    riskIndex: opts.data.diagnosis.riskIndex,
    completedAt: savedAt,
    cracks: [],
    isDemo: opts.isDemo,
    confidenceBand: opts.data.diagnosis.confidence?.band,
  };
  upsertHome(home);

  return entry;
}

export function removeSavedResult(id: string): void {
  writeAll(readAll().filter((r) => r.id !== id));
  const homesRaw = window.localStorage.getItem("grieta.homes.v1");
  if (homesRaw) {
    try {
      const homes = (JSON.parse(homesRaw) as HomeEntry[]).filter(
        (h) => h.id !== id,
      );
      window.localStorage.setItem("grieta.homes.v1", JSON.stringify(homes));
    } catch {
      /* ignore */
    }
  }
}

export { HISTORY_KEY as RESULT_HISTORY_KEY };

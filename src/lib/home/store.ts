import type { Level, WidthBand } from "@/domain/types";
import { trend, type CrackRecord } from "@/domain/monitoring";

const KEY = "grieta.homes.v1";

export type MonitoredCrack = {
  id: string;
  label: string;
  records: CrackRecord[];
  reminderAt?: string;
};

export type HomeEntry = {
  id: string;
  label: string;
  city: string;
  level: Level;
  riskIndex: number;
  completedAt: string;
  cracks: MonitoredCrack[];
  isDemo?: boolean;
  /** Diagnosis confidence band when known (low / medium / high). */
  confidenceBand?: string;
};

export function removeHome(id: string): void {
  saveHomes(loadHomes().filter((h) => h.id !== id));
}

export function loadHomes(): HomeEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HomeEntry[];
  } catch {
    return [];
  }
}

export function saveHomes(homes: HomeEntry[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(homes));
}

export function getHome(id: string): HomeEntry | null {
  return loadHomes().find((h) => h.id === id) ?? null;
}

export function getCrack(
  crackId: string,
): { home: HomeEntry; crack: MonitoredCrack } | null {
  for (const home of loadHomes()) {
    const crack = home.cracks.find((c) => c.id === crackId);
    if (crack) return { home, crack };
  }
  return null;
}

export function upsertHome(home: HomeEntry): void {
  const homes = loadHomes().filter((h) => h.id !== home.id);
  homes.unshift(home);
  saveHomes(homes);
}

export function updateCrackRecords(
  crackId: string,
  records: CrackRecord[],
): HomeEntry | null {
  const homes = loadHomes();
  for (const home of homes) {
    const idx = home.cracks.findIndex((c) => c.id === crackId);
    if (idx < 0) continue;
    home.cracks[idx] = { ...home.cracks[idx], records };
    saveHomes(homes);
    return home;
  }
  return null;
}

/** Seed demo home with one stable and one growing crack (Epic 7.2 AC). */
export function ensureDemoHome(): HomeEntry {
  const existing = loadHomes().find((h) => h.isDemo);
  if (existing) return existing;

  const home: HomeEntry = {
    id: "demo-cochabamba",
    label: "Cochabamba demo home",
    city: "Cochabamba",
    level: "yellow",
    riskIndex: 56,
    completedAt: "2026-11-20T12:00:00.000Z",
    isDemo: true,
    cracks: [
      {
        id: "demo-stable",
        label: "Vertical beam hairline",
        records: [
          { recordedAt: "2026-09-01T12:00:00.000Z", width: "hairline" },
          { recordedAt: "2026-10-01T12:00:00.000Z", width: "hairline" },
          { recordedAt: "2026-11-01T12:00:00.000Z", width: "hairline" },
        ],
      },
      {
        id: "demo-growing",
        label: "Diagonal partition wall",
        records: [
          { recordedAt: "2026-09-01T12:00:00.000Z", width: "hairline" },
          { recordedAt: "2026-10-01T12:00:00.000Z", width: "fine" },
          { recordedAt: "2026-11-01T12:00:00.000Z", width: "fine" },
        ],
        reminderAt: "2026-11-01",
      },
    ],
  };
  upsertHome(home);
  return home;
}

export function crackTrendLabel(records: CrackRecord[]) {
  return trend(records);
}

export type WidthPick = WidthBand;

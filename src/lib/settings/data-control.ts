/** Local storage keys owned by Grieta (client-side offline drafts). */
export const LOCAL_DATA_KEYS = [
  "grieta.check.location.v1",
  "grieta.check.home.v1",
  "grieta.check.cracks.v1",
  "grieta.check.assessmentId.v1",
  "grieta.check.syncQueue.v1",
  "grieta.homes.v1",
  "grieta.results.history.v1",
  "grieta.results.lastHomeId.v1",
  "grieta.leads.v1",
  "grieta.settings.v1",
] as const;

export const SESSION_DATA_KEYS = [
  "grieta.lastDiagnosis",
  "grieta.isDemo",
] as const;

export type SettingsPrefs = {
  email?: string;
  emailConfirmed?: boolean;
};

const SETTINGS_KEY = "grieta.settings.v1";

export function loadSettings(): SettingsPrefs {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as SettingsPrefs;
  } catch {
    return {};
  }
}

export function saveSettings(prefs: SettingsPrefs): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(prefs));
}

/** Wipe all client-side Grieta data (drafts, homes, leads, demo session). */
export function deleteAllLocalData(): { cleared: string[] } {
  const cleared: string[] = [];
  if (typeof window === "undefined") return { cleared };
  for (const key of LOCAL_DATA_KEYS) {
    if (window.localStorage.getItem(key) != null) {
      window.localStorage.removeItem(key);
      cleared.push(key);
    }
  }
  for (const key of SESSION_DATA_KEYS) {
    if (window.sessionStorage.getItem(key) != null) {
      window.sessionStorage.removeItem(key);
      cleared.push(key);
    }
  }
  return { cleared };
}

export function deleteAssessmentDrafts(): string[] {
  const keys = [
    "grieta.check.location.v1",
    "grieta.check.home.v1",
    "grieta.check.cracks.v1",
    "grieta.lastDiagnosis",
    "grieta.isDemo",
  ] as const;
  const cleared: string[] = [];
  if (typeof window === "undefined") return cleared;
  for (const key of keys) {
    if (key.startsWith("grieta.last") || key === "grieta.isDemo") {
      if (window.sessionStorage.getItem(key) != null) {
        window.sessionStorage.removeItem(key);
        cleared.push(key);
      }
    } else if (window.localStorage.getItem(key) != null) {
      window.localStorage.removeItem(key);
      cleared.push(key);
    }
  }
  return cleared;
}

const KEY = "grieta.leads.v1";

export type Lead = {
  id: string;
  professionalId: string;
  city: string;
  level: string;
  reportToken: string;
  consentedAt: string;
};

export function loadLeads(): Lead[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Lead[];
  } catch {
    return [];
  }
}

export function saveLead(lead: Lead): void {
  if (typeof window === "undefined") return;
  const all = loadLeads();
  all.unshift(lead);
  window.localStorage.setItem(KEY, JSON.stringify(all));
}

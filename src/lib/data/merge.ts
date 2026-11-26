import type { DraftAnswers } from "./types";

export function laterIso(a?: string, b?: string): string {
  if (!a) return b ?? new Date(0).toISOString();
  if (!b) return a;
  return Date.parse(a) >= Date.parse(b) ? a : b;
}

/** Prefer the side with the newer updatedAt; fill missing keys from the other. */
export function mergeDraftAnswers(
  local: DraftAnswers,
  remote: DraftAnswers,
): DraftAnswers {
  const localTs = local.updatedAt ? Date.parse(local.updatedAt) : 0;
  const remoteTs = remote.updatedAt ? Date.parse(remote.updatedAt) : 0;
  const newer = localTs >= remoteTs ? local : remote;
  const older = localTs >= remoteTs ? remote : local;
  return {
    location: newer.location ?? older.location,
    home: newer.home ?? older.home,
    currentQuestionId: newer.currentQuestionId ?? older.currentQuestionId,
    cracks: newer.cracks ?? older.cracks,
    updatedAt: laterIso(local.updatedAt, remote.updatedAt),
  };
}

export function localNeedsReplay(
  localUpdatedAt?: string,
  remoteUpdatedAt?: string,
): boolean {
  if (!localUpdatedAt) return false;
  if (!remoteUpdatedAt) return true;
  return Date.parse(localUpdatedAt) > Date.parse(remoteUpdatedAt);
}

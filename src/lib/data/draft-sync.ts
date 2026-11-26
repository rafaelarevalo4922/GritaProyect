"use client";

import { loadCracksDraft, saveCracksDraft } from "@/lib/check/cracks-draft";
import { loadLocationDraft, saveLocationDraft } from "@/lib/check/draft-store";
import { loadHomeDraft, saveHomeDraft } from "@/lib/check/home-draft";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { ensureAnonymousSession } from "@/lib/supabase/session";
import { localNeedsReplay, mergeDraftAnswers } from "./merge";
import type { DraftAnswers, DraftPatch, DraftSnapshot } from "./types";

export const ASSESSMENT_ID_KEY = "grieta.check.assessmentId.v1";
export const QUEUE_KEY = "grieta.check.syncQueue.v1";
export const SYNC_STATUS_EVENT = "grieta-sync-status";

export type SyncStatus = "idle" | "syncing" | "offline" | "error";

type QueueItem = { patch: DraftPatch; queuedAt: string };

function emitStatus(status: SyncStatus): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SYNC_STATUS_EVENT, { detail: status }));
}

export function getStoredAssessmentId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ASSESSMENT_ID_KEY);
}

export function setStoredAssessmentId(id: string): void {
  window.localStorage.setItem(ASSESSMENT_ID_KEY, id);
}

function readQueue(): QueueItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as QueueItem[];
  } catch {
    return [];
  }
}

function writeQueue(items: QueueItem[]): void {
  window.localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
}

export function enqueuePatch(patch: DraftPatch): void {
  if (typeof window === "undefined") return;
  const items = readQueue();
  items.push({ patch, queuedAt: new Date().toISOString() });
  writeQueue(items);
}

function localAnswers(): DraftAnswers {
  const location = loadLocationDraft() ?? undefined;
  const home = loadHomeDraft();
  const cracks = loadCracksDraft();
  return {
    location,
    home: home?.answers,
    currentQuestionId: home?.currentQuestionId,
    cracks: cracks
      ? {
          ...cracks,
          findings: cracks.findings.map((f) => ({
            id: f.id,
            label: f.label,
            quality: f.quality,
            suggestion: f.suggestion,
            confirmed: f.confirmed,
            analyzeFailed: f.analyzeFailed,
          })),
        }
      : undefined,
    updatedAt:
      location?.updatedAt ?? home?.updatedAt ?? cracks?.updatedAt,
  };
}

function applyRemote(answers: DraftAnswers): void {
  if (answers.location) saveLocationDraft(answers.location);
  if (answers.home) {
    saveHomeDraft({
      answers: answers.home,
      currentQuestionId: answers.currentQuestionId ?? "typology",
      updatedAt: answers.updatedAt ?? new Date().toISOString(),
    });
  }
  if (answers.cracks) {
    saveCracksDraft({
      ...answers.cracks,
      findings: answers.cracks.findings,
      updatedAt: answers.cracks.updatedAt ?? new Date().toISOString(),
    });
  }
}

export async function hydrateDraft(): Promise<DraftSnapshot | null> {
  if (typeof window === "undefined") return null;
  if (!navigator.onLine) {
    emitStatus("offline");
    return null;
  }
  if (!isSupabaseConfigured()) {
    emitStatus("idle");
    return null;
  }
  emitStatus("syncing");
  try {
    await ensureAnonymousSession();
    const res = await fetch("/api/assessments/draft", { method: "POST" });
    if (!res.ok) {
      emitStatus("error");
      return null;
    }
    const json = (await res.json()) as { ok: boolean; draft?: DraftSnapshot };
    if (!json.ok || !json.draft) {
      emitStatus("error");
      return null;
    }
    setStoredAssessmentId(json.draft.id);
    const local = localAnswers();
    const merged = mergeDraftAnswers(local, json.draft.answers);
    applyRemote(merged);
    if (localNeedsReplay(local.updatedAt, json.draft.answers.updatedAt)) {
      enqueuePatch({ answers: local });
    }
    await flushSyncQueue();
    emitStatus("idle");
    return json.draft;
  } catch {
    emitStatus("error");
    return null;
  }
}

export async function flushSyncQueue(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (!navigator.onLine) {
    emitStatus("offline");
    return false;
  }
  const id = getStoredAssessmentId();
  if (!id || !isSupabaseConfigured()) return true;
  const items = readQueue();
  if (items.length === 0) return true;
  emitStatus("syncing");
  try {
    await ensureAnonymousSession();
    for (const item of items) {
      const res = await fetch("/api/assessments/draft", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...item.patch }),
      });
      if (!res.ok) {
        emitStatus("error");
        return false;
      }
    }
    writeQueue([]);
    emitStatus("idle");
    return true;
  } catch {
    emitStatus("error");
    return false;
  }
}

export function persistLocalAndQueue(patch: DraftPatch): void {
  if (patch.location) saveLocationDraft(patch.location);
  if (patch.home) {
    saveHomeDraft({
      answers: patch.home,
      currentQuestionId: patch.currentQuestionId ?? "typology",
      updatedAt: new Date().toISOString(),
    });
  }
  if (patch.cracks) {
    saveCracksDraft({
      findings: patch.cracks.findings,
      noCracks: patch.cracks.noCracks,
      updatedAt: new Date().toISOString(),
    });
  }
  enqueuePatch(patch);
}

export function createDebouncedRemoteSaver(delayMs = 400) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (patch: DraftPatch) => {
    persistLocalAndQueue(patch);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      void flushSyncQueue();
      timer = null;
    }, delayMs);
  };
}

export function bindOnlineReplay(): () => void {
  if (typeof window === "undefined") return () => undefined;
  const onOnline = () => {
    void flushSyncQueue();
  };
  const onOffline = () => emitStatus("offline");
  window.addEventListener("online", onOnline);
  window.addEventListener("offline", onOffline);
  return () => {
    window.removeEventListener("online", onOnline);
    window.removeEventListener("offline", onOffline);
  };
}

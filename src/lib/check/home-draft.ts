import type { HomeAnswers, QuestionId } from "@/components/check/flow";

const KEY = "grieta.check.home.v1";

export type HomeDraft = {
  answers: HomeAnswers;
  currentQuestionId: QuestionId;
  updatedAt: string;
};

export function loadHomeDraft(): HomeDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as HomeDraft;
  } catch {
    return null;
  }
}

export function saveHomeDraft(draft: HomeDraft): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(draft));
}

/** Debounced saver for wizard autosave (400 ms). */
export function createDebouncedHomeSaver(delayMs = 400) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (draft: HomeDraft) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      saveHomeDraft(draft);
      timer = null;
    }, delayMs);
  };
}

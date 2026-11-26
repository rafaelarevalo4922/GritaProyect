"use client";

import { useEffect } from "react";

type ToastProps = {
  open: boolean;
  message: string;
  onClose: () => void;
  durationMs?: number;
  actionLabel?: string;
  onAction?: () => void;
};

export function Toast({
  open,
  message,
  onClose,
  durationMs = 4000,
  actionLabel,
  onAction,
}: ToastProps) {
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(onClose, durationMs);
    return () => window.clearTimeout(id);
  }, [open, durationMs, onClose]);

  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(var(--bottom-nav-h)+1rem)] left-1/2 z-50 flex w-[min(92vw,24rem)] -translate-x-1/2 items-center justify-between gap-3 rounded-[var(--radius-md)] bg-[var(--color-ink)] px-4 py-3 text-sm text-white shadow-[var(--shadow-3)] md:bottom-6"
    >
      <span>{message}</span>
      {actionLabel && onAction ? (
        <button
          type="button"
          className="shrink-0 font-semibold text-[var(--color-brand-soft)] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          onClick={() => {
            onAction();
            onClose();
          }}
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

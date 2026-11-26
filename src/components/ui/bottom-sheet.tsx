"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { Button } from "./button";

type BottomSheetProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  closeLabel: string;
};

export function BottomSheet({
  open,
  title,
  onClose,
  children,
  closeLabel,
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        aria-label={closeLabel}
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bottom-sheet-title"
        className="relative z-10 max-h-[85vh] w-full max-w-[var(--content-max)] overflow-auto rounded-t-[var(--radius-lg)] bg-[var(--color-paper-raised)] p-4 shadow-lg"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2
            id="bottom-sheet-title"
            className="text-lg font-semibold text-[var(--color-ink)]"
          >
            {title}
          </h2>
          <Button variant="tertiary" onClick={onClose} aria-label={closeLabel}>
            ✕
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}

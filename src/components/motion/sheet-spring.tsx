"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type SheetSpringProps = {
  open: boolean;
  children: ReactNode;
  className?: string;
};

/**
 * Bottom-sheet enter/exit wrapper. Parent still controls open/mount;
 * this only adds the soft rise when motion is allowed.
 */
export function SheetSpring({ open, children, className }: SheetSpringProps) {
  const reduced = useReducedMotion();
  if (!open) return null;
  return (
    <div
      className={[
        className,
        reduced ? undefined : "motion-sheet-enter",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}

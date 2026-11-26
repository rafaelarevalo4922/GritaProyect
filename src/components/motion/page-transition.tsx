"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type PageTransitionProps = {
  children: ReactNode;
  className?: string;
};

/** Soft enter slide for wizard / result panels. */
export function PageTransition({ children, className }: PageTransitionProps) {
  const reduced = useReducedMotion();
  return (
    <div
      className={[
        className,
        reduced ? undefined : "motion-page-enter",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}

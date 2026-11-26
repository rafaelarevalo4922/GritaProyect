"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type PressScaleProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
};

/** Subtle press feedback for primary taps. */
export function PressScale({
  children,
  className,
  ...rest
}: PressScaleProps) {
  const reduced = useReducedMotion();
  return (
    <button
      type="button"
      className={[
        className,
        reduced ? undefined : "motion-press",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {children}
    </button>
  );
}

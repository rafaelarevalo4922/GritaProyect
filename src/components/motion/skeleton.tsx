"use client";

import { useReducedMotion } from "@/hooks/use-reduced-motion";

type MotionSkeletonProps = {
  className?: string;
};

/** Pulse placeholder; static when reduced motion. */
export function MotionSkeleton({ className }: MotionSkeletonProps) {
  const reduced = useReducedMotion();
  return (
    <div
      className={[
        "rounded-[var(--radius-md)] bg-[var(--color-paper-sunken)]",
        reduced ? undefined : "animate-pulse",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden
    />
  );
}

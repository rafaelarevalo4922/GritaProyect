"use client";

import { useReducedMotion } from "@/hooks/use-reduced-motion";

type CrackLineProps = {
  className?: string;
  animated?: boolean;
  /** Play the draw-in animation once (result storytelling). */
  once?: boolean;
  label?: string;
};

/** Jagged hand-drawn crack: divider, loader, or one-shot reveal. */
export function CrackLine({
  className,
  animated = false,
  once = false,
  label,
}: CrackLineProps) {
  const reduced = useReducedMotion();
  const shouldAnimate = (animated || once) && !reduced;

  return (
    <div
      className={className}
      role={animated ? "status" : undefined}
      aria-label={animated || once ? (label ?? undefined) : undefined}
      aria-live={animated ? "polite" : undefined}
    >
      <svg
        viewBox="0 0 240 28"
        className="h-7 w-full text-[var(--color-concrete-500)]"
        aria-hidden={!animated}
      >
        {/* Filled irregular fissure (horizontal) */}
        <path
          d="M2 14 L18 10 L28 16 L42 9 L54 15 L68 8 L82 14 L96 7 L112 15 L126 9 L140 16 L154 8 L168 14 L182 10 L198 15 L214 9 L238 13 L236 16 L214 12 L198 18 L182 13 L168 17 L154 11 L140 19 L126 12 L112 18 L96 10 L82 17 L68 11 L54 18 L42 12 L28 19 L18 13 L2 17 Z"
          fill="currentColor"
          opacity={0.85}
          style={
            shouldAnimate
              ? {
                  clipPath: "inset(0 100% 0 0)",
                  animation: once
                    ? "grieta-crackline-draw 1.1s var(--ease-out, ease) forwards"
                    : "grieta-crackline-draw 2.4s var(--ease-out, ease) infinite alternate",
                }
              : undefined
          }
        />
        {/* Tiny splinters */}
        <path
          d="M54 15 L48 4 M112 15 L118 3 M168 14 L174 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity={0.7}
        />
      </svg>
    </div>
  );
}

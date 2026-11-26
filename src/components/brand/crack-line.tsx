"use client";

import { useReducedMotion } from "@/hooks/use-reduced-motion";

type CrackLineProps = {
  className?: string;
  animated?: boolean;
  /** Play the draw-in animation once (result storytelling). */
  once?: boolean;
  label?: string;
};

/** Thin hand-drawn crack: divider, loader, or one-shot reveal. */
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
        viewBox="0 0 240 24"
        className="h-6 w-full text-[var(--color-concrete-500)]"
        aria-hidden={!animated}
      >
        <path
          d="M2 12 C18 4, 28 20, 44 10 C58 2, 70 18, 88 12 C104 6, 118 20, 136 11 C152 4, 168 18, 186 12 C202 7, 218 16, 238 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={shouldAnimate ? "260" : undefined}
          strokeDashoffset={shouldAnimate ? "260" : undefined}
        >
          {shouldAnimate ? (
            <animate
              attributeName="stroke-dashoffset"
              values={once ? "260;0" : "260;0;260"}
              dur={once ? "1.1s" : "2.4s"}
              fill={once ? "freeze" : undefined}
              repeatCount={once ? "1" : "indefinite"}
            />
          ) : null}
        </path>
      </svg>
    </div>
  );
}

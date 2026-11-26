"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type CountUpProps = {
  value: number;
  /** Formatted display override (e.g. "90+"). */
  display?: string;
  className?: string;
  durationMs?: number;
};

/** Counts from 0 to value; skips animation when reduced motion. */
export function CountUp({
  value,
  display,
  className,
  durationMs = 700,
}: CountUpProps) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      setN(value);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - (1 - t) ** 3;
      setN(Math.round(value * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, durationMs, reduced]);

  return (
    <span className={["tabular-nums", className].filter(Boolean).join(" ")}>
      {display ?? n}
    </span>
  );
}

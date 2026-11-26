"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { CountUp } from "@/components/motion/count-up";
import type { Level } from "@/domain/types";

type RiskGaugeProps = {
  value: number;
  level: Level;
  label: string;
  /** Optional footnote under the label (e.g. vulnerability not probability). */
  footnote?: string;
};

const LEVEL_STROKE: Record<Level, string> = {
  green: "var(--color-level-green)",
  yellow: "var(--color-level-amber)",
  red: "var(--color-level-red)",
};

/** Display high scores as ranges to avoid false precision (review #5). */
export function formatRiskDisplay(value: number): string {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  if (clamped >= 90) return "90+";
  if (clamped >= 75) return "75–89";
  if (clamped >= 50) return "50–74";
  if (clamped >= 35) return "35–49";
  return String(clamped);
}

/** Semicircle gauge 0–100; fill + number animate unless reduced motion. */
export function RiskGauge({ value, level, label, footnote }: RiskGaugeProps) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, value));
  const display = formatRiskDisplay(clamped);
  const r = 54;
  const c = Math.PI * r;
  const targetOffset = c - (clamped / 100) * c;
  const [offset, setOffset] = useState(reduced ? targetOffset : c);

  useEffect(() => {
    if (reduced) {
      setOffset(targetOffset);
      return;
    }
    setOffset(c);
    const id = requestAnimationFrame(() => setOffset(targetOffset));
    return () => cancelAnimationFrame(id);
  }, [c, targetOffset, reduced]);

  const showCountUp = !reduced && clamped < 35;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg
          viewBox="0 0 140 90"
          className="h-28 w-44"
          role="img"
          aria-label={`${label}: ${display}`}
        >
          <path
            d="M 16 70 A 54 54 0 0 1 124 70"
            fill="none"
            stroke="var(--color-concrete-100)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 16 70 A 54 54 0 0 1 124 70"
            fill="none"
            stroke={LEVEL_STROKE[level]}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${c}`}
            strokeDashoffset={offset}
            style={
              reduced
                ? undefined
                : {
                    transition:
                      "stroke-dashoffset var(--duration-slow) var(--ease-out)",
                  }
            }
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-3">
          {showCountUp ? (
            <CountUp
              value={Math.round(clamped)}
              className="text-[22px] font-bold text-[var(--color-ink)]"
            />
          ) : (
            <span className="tabular-nums text-lg font-bold text-[var(--color-ink)]">
              {display}
            </span>
          )}
        </div>
      </div>
      <p className="text-center text-sm text-[var(--color-ink-muted)]">{label}</p>
      {footnote ? (
        <p className="max-w-[14rem] text-center text-xs text-[var(--color-ink-muted)]">
          {footnote}
        </p>
      ) : null}
    </div>
  );
}

"use client";

import { Button } from "./button";

type StepperProps = {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  label: string;
  decreaseLabel: string;
  increaseLabel: string;
  maxLabel?: string;
};

export function Stepper({
  value,
  min = 1,
  max = 5,
  onChange,
  label,
  decreaseLabel,
  increaseLabel,
  maxLabel = "5+",
}: StepperProps) {
  const display = value >= max ? maxLabel : String(value);

  return (
    <div
      className="inline-flex items-center gap-3"
      role="group"
      aria-label={label}
    >
      <Button
        type="button"
        variant="secondary"
        aria-label={decreaseLabel}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="min-w-[var(--touch-min)] px-0"
      >
        −
      </Button>
      <span
        className="min-w-[3rem] text-center text-2xl font-semibold tabular-nums text-[var(--color-ink)]"
        aria-live="polite"
      >
        {display}
      </span>
      <Button
        type="button"
        variant="secondary"
        aria-label={increaseLabel}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="min-w-[var(--touch-min)] px-0"
      >
        +
      </Button>
    </div>
  );
}

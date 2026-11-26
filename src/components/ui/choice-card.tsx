"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { Check } from "@/components/icons/lucide";

export type ChoiceOption = {
  value: string;
  title: string;
  hint?: string;
  illustration?: ReactNode;
};

type ChoiceCardGroupProps = {
  name: string;
  legend: string;
  /** Optional class for the legend (e.g. `sr-only` when a page h1 already shows it). */
  legendClassName?: string;
  options: ChoiceOption[];
  value?: string;
  onChange: (value: string) => void;
  columns?: 1 | 2;
};

/**
 * Illustrated choice cards with radio-group semantics and arrow-key navigation.
 */
export function ChoiceCardGroup({
  name,
  legend,
  legendClassName,
  options,
  value,
  onChange,
  columns = 2,
}: ChoiceCardGroupProps) {
  const selectedIndex = options.findIndex((o) => o.value === value);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    if (options.length === 0) return;
    const delta =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const next =
      (Math.max(selectedIndex, 0) + delta + options.length) % options.length;
    onChange(options[next].value);
  }

  return (
    <fieldset className="border-0 p-0">
      <legend
        className={
          legendClassName ??
          "mb-3 text-base font-semibold text-[var(--color-ink)]"
        }
      >
        {legend}
      </legend>
      <div
        role="radiogroup"
        aria-label={legend}
        className={[
          "grid gap-3",
          columns === 2 ? "grid-cols-1 min-[360px]:grid-cols-2" : "grid-cols-1",
        ].join(" ")}
        onKeyDown={onKeyDown}
      >
        {options.map((option) => {
          const selected = option.value === value;
          const isUnknown = option.value === "unknown";
          return (
            <label
              key={option.value}
              className={[
                "relative flex min-h-[var(--touch-min)] cursor-pointer flex-col gap-2 rounded-[var(--radius-lg)] border-2 bg-[var(--color-paper-raised)] p-3 transition-[border-color,box-shadow,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)]",
                "focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--color-focus-ring)]",
                "active:scale-[0.99] motion-reduce:active:scale-100",
                selected
                  ? "border-[var(--color-brand)] shadow-[var(--shadow-2)]"
                  : isUnknown
                    ? "border-dashed border-[var(--color-concrete-300)]"
                    : "border-[var(--color-line)] shadow-[var(--shadow-1)]",
              ].join(" ")}
            >
              <input
                type="radio"
                className="sr-only"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
              />
              {selected ? (
                <span
                  className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-brand)] text-[var(--color-brand-contrast)]"
                  aria-hidden
                >
                  <Check size={14} strokeWidth={2.25} />
                </span>
              ) : null}
              {option.illustration ? (
                <div className="text-[var(--color-ink-muted)]" aria-hidden>
                  {option.illustration}
                </div>
              ) : null}
              <span className="font-semibold text-[var(--color-ink)]">
                {option.title}
              </span>
              {option.hint ? (
                <span className="text-sm text-[var(--color-ink-muted)]">
                  {option.hint}
                </span>
              ) : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

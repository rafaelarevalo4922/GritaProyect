"use client";

import { CrackLine } from "@/components/brand/crack-line";

type CrackDrawProps = {
  className?: string;
  label?: string;
  /** Loop while loading (analysis). Default: one-shot draw. */
  loop?: boolean;
};

/** Purposeful crack stroke for landing / analysis / result reveal. */
export function CrackDraw({ className, label, loop = false }: CrackDrawProps) {
  return (
    <CrackLine
      className={className}
      animated={loop}
      once={!loop}
      label={label}
    />
  );
}

"use client";

import {
  Children,
  type CSSProperties,
  type ReactNode,
  createElement,
} from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type StaggerListProps = {
  children: ReactNode;
  className?: string;
  as?: "ul" | "ol" | "div";
};

/** Children fade/slide in with staggered delay; no motion if reduced. */
export function StaggerList({
  children,
  className,
  as = "ul",
}: StaggerListProps) {
  const reduced = useReducedMotion();
  const items = Children.toArray(children);
  const itemTag = as === "div" ? "div" : "li";

  return createElement(
    as,
    { className },
    items.map((child, i) =>
      createElement(
        itemTag,
        {
          key: i,
          className: reduced ? undefined : "motion-stagger-item",
          style: reduced
            ? undefined
            : ({ "--stagger-i": i } as CSSProperties),
        },
        child,
      ),
    ),
  );
}

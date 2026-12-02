"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/** Delay before edge cracks start opening on their own. */
const INTRO_MS = 3000;
/** Minimum reveal after intro (fraction of first viewport). */
const INTRO_VIEW_FRAC = 0.38;

const VIEW_W = 90;
const VIEW_H = 2400;

type CrackNode = { x: number; y: number; w: number };

function silhouetteFromSpine(spine: CrackNode[]): string {
  if (spine.length < 2) return "";
  const left = spine.map((n) => `${(n.x - n.w).toFixed(1)} ${n.y.toFixed(1)}`);
  const right = [...spine]
    .reverse()
    .map((n) => `${(n.x + n.w).toFixed(1)} ${n.y.toFixed(1)}`);
  return `M ${left[0]} L ${left.slice(1).join(" L ")} L ${right.join(" L ")} Z`;
}

function buildEdgeSpine(seed: number): CrackNode[] {
  const nodes: CrackNode[] = [];
  let x = 16;
  let y = 0;
  let step = 0;
  while (y <= VIEW_H) {
    const zig = ((seed * 17 + step * 31) % 11) - 5;
    const zag = ((seed * 7 + step * 13) % 9) - 4;
    x = Math.max(8, Math.min(34, x + zig * 1.15));
    const t = y / VIEW_H;
    const taper = Math.max(0.4, 6.2 - t * 5.4);
    const fat = step % 5 === 0 ? 1.35 : step % 3 === 0 ? 0.85 : 1;
    nodes.push({ x, y, w: taper * fat });
    const dy = 28 + Math.abs(zag) * 3;
    y += dy;
    if (step % 4 === 2) {
      x = Math.max(8, Math.min(36, x + (step % 2 === 0 ? 8 : -7)));
      nodes.push({
        x,
        y: Math.min(VIEW_H, y - dy * 0.35),
        w: taper * 0.9,
      });
    }
    step += 1;
  }
  if (nodes[nodes.length - 1]?.y !== VIEW_H) {
    nodes.push({ x, y: VIEW_H, w: 0.4 });
  }
  return nodes;
}

function edgeBranches(
  spine: CrackNode[],
  direction: 1 | -1,
  seed: number,
): CrackNode[][] {
  const picks = [3, 7, 12, 17, 23, 29, 35, 41, 48];
  return picks
    .map((idx, i) => {
      const start = spine[idx];
      if (!start) return null;
      const len = 4 + (i % 4);
      const branch: CrackNode[] = [{ ...start, w: Math.min(start.w, 2.1) }];
      for (let s = 1; s <= len; s++) {
        const prev = branch[s - 1]!;
        const kink = ((seed + i * 9 + s * 5) % 7) - 3;
        branch.push({
          x: prev.x + direction * (6 + (seed % 4) + s * 2.6) + kink * 0.4,
          y: prev.y + 10 + s * 9 + Math.abs(kink),
          w: Math.max(0.2, 1.7 - s * 0.32),
        });
        if (s === 2 || s === 4) {
          branch.push({
            x: prev.x + direction * (4 + s * 3),
            y: prev.y + 22 + s * 4,
            w: Math.max(0.18, 0.9 - s * 0.12),
          });
          branch.push({
            x: prev.x + direction * (6 + s * 2.6),
            y: prev.y + 10 + s * 9,
            w: Math.max(0.2, 1.4 - s * 0.28),
          });
        }
      }
      return branch;
    })
    .filter((b): b is CrackNode[] => Boolean(b));
}

function capillaryStrokes(
  spine: CrackNode[],
  dir: 1 | -1,
  seed: number,
): string[] {
  const out: string[] = [];
  for (let i = 2; i < spine.length - 1; i += 3) {
    const n = spine[i]!;
    const a = 9 + ((seed + i) % 8);
    const b = 14 + ((seed + i * 3) % 10);
    const x1 = n.x + dir * a;
    const y1 = n.y + 12;
    const x2 = x1 + dir * (5 + (i % 4));
    const y2 = y1 + b;
    const x3 = x2 + dir * 4;
    const y3 = y2 + 8 + (i % 5);
    out.push(
      `M${n.x.toFixed(1)} ${n.y.toFixed(1)} L${x1.toFixed(1)} ${y1} L${x2.toFixed(1)} ${y2} L${x3.toFixed(1)} ${y3}`,
    );
    if (i % 6 === 0) {
      out.push(
        `M${x1.toFixed(1)} ${y1} L${(x1 + dir * 7).toFixed(1)} ${(y1 - 8).toFixed(1)} L${(x1 + dir * 11).toFixed(1)} ${(y1 + 4).toFixed(1)}`,
      );
    }
  }
  return out;
}

const LEFT_SPINE = buildEdgeSpine(11);
const RIGHT_SPINE = buildEdgeSpine(47);
const LEFT_BRANCHES = edgeBranches(LEFT_SPINE, 1, 11).map(silhouetteFromSpine);
const RIGHT_BRANCHES = edgeBranches(RIGHT_SPINE, -1, 47).map(silhouetteFromSpine);
const LEFT_MAIN = silhouetteFromSpine(LEFT_SPINE);
const RIGHT_MAIN = silhouetteFromSpine(RIGHT_SPINE);
const LEFT_CAPS = capillaryStrokes(LEFT_SPINE, 1, 11);
const RIGHT_CAPS = capillaryStrokes(RIGHT_SPINE, -1, 47);

type EdgeProps = {
  side: "left" | "right";
  /** Pixel height of the crack from the top of the page. */
  extentPx: number;
  introReady: boolean;
  scrollDriving: boolean;
};

function EdgeCrack({ side, extentPx, introReady, scrollDriving }: EdgeProps) {
  const main = side === "left" ? LEFT_MAIN : RIGHT_MAIN;
  const branches = side === "left" ? LEFT_BRANCHES : RIGHT_BRANCHES;
  const caps = side === "left" ? LEFT_CAPS : RIGHT_CAPS;
  const flip = side === "right";
  // Right edge lags a few px so both sides rip in sequence.
  const height = Math.max(0, side === "right" ? extentPx - 48 : extentPx);

  return (
    <div
      className={[
        "pointer-events-none fixed top-0 z-[3] overflow-hidden select-none",
        "w-[min(7.5vw,2.75rem)] sm:w-[min(7vw,3.25rem)] md:w-[3.75rem]",
        side === "left" ? "left-0" : "right-0",
      ].join(" ")}
      style={{ height }}
      aria-hidden
      data-testid={`landing-edge-crack-${side}`}
      data-intro={introReady ? "open" : "pending"}
      data-scroll-driving={scrollDriving ? "true" : "false"}
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="none"
        className="grieta-page-crack__body h-full w-full"
        style={{
          transform: flip ? "scaleX(-1)" : undefined,
          transformOrigin: "center",
          minHeight: "100%",
        }}
      >
        <g fill="#ddd7ce" opacity={0.4} transform="translate(1.2, 0)">
          <path d={main} />
          {branches.map((d, i) => (
            <path key={`rim-${i}`} d={d} />
          ))}
        </g>
        <g fill="#0a0e14" opacity={0.9}>
          <path d={main} />
          {branches.map((d, i) => (
            <path key={`void-${i}`} d={d} />
          ))}
        </g>
        <g
          fill="none"
          stroke="#0a0e14"
          strokeWidth={1.05}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.75}
        >
          {caps.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g
          fill="none"
          stroke="#cfc8bc"
          strokeWidth={0.55}
          strokeLinecap="round"
          opacity={0.3}
        >
          {caps.map((d) => (
            <path key={`hi-${d}`} d={d} />
          ))}
        </g>
      </svg>
    </div>
  );
}

/**
 * Fixed edge cracks whose tip descends with scroll (grows downward).
 */
export function LandingPageCrack() {
  const reduced = useReducedMotion();
  const [extentPx, setExtentPx] = useState(0);
  const [introReady, setIntroReady] = useState(reduced);
  const [scrollDriving, setScrollDriving] = useState(false);

  useEffect(() => {
    if (reduced) {
      setExtentPx(
        typeof document !== "undefined"
          ? document.documentElement.scrollHeight
          : 0,
      );
      setIntroReady(true);
      return;
    }

    let raf = 0;
    let floor = 0;
    let scrolledPastIntro = false;

    const measure = () => {
      const vh = window.innerHeight;
      const docH = document.documentElement.scrollHeight;
      // Tip follows the bottom of the viewport as you scroll.
      const tip = Math.min(docH, window.scrollY + vh);
      if (tip > floor + 8) scrolledPastIntro = true;
      if (scrolledPastIntro) setScrollDriving(true);
      setExtentPx(Math.max(floor, tip));
    };

    const timer = window.setTimeout(() => {
      floor = Math.round(window.innerHeight * INTRO_VIEW_FRAC);
      setIntroReady(true);
      measure();
    }, INTRO_MS);

    measure();
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  return (
    <div data-testid="landing-page-crack" aria-hidden>
      <EdgeCrack
        side="left"
        extentPx={extentPx}
        introReady={introReady}
        scrollDriving={scrollDriving}
      />
      <EdgeCrack
        side="right"
        extentPx={extentPx}
        introReady={introReady}
        scrollDriving={scrollDriving}
      />
    </div>
  );
}

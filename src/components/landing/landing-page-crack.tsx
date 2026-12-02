"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/** Delay before edge cracks start opening on their own. */
const INTRO_MS = 3000;
/** Fraction revealed by the timed intro (before heavy scroll). */
const INTRO_PROGRESS = 0.28;

const VIEW_W = 72;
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

/** Edge spine hugging the page margin (x near 0–side). */
function buildEdgeSpine(seed: number, toward: "in" | "out"): CrackNode[] {
  const nodes: CrackNode[] = [];
  const baseX = toward === "in" ? 18 : 14;
  let x = baseX;
  for (let y = 0; y <= VIEW_H; y += 48) {
    const wobble = Math.sin((y + seed) * 0.011) * 7 + Math.sin((y + seed) * 0.027) * 4;
    x = baseX + wobble;
    const taper = Math.max(0.35, 5.2 - (y / VIEW_H) * 4.4);
    const pulse = 1 + Math.sin((y + seed) * 0.019) * 0.35;
    nodes.push({ x, y, w: taper * pulse });
  }
  return nodes;
}

function edgeBranches(
  spine: CrackNode[],
  direction: 1 | -1,
  seed: number,
): CrackNode[][] {
  const picks = [4, 9, 15, 22, 28, 35, 42];
  return picks
    .map((idx, i) => {
      const start = spine[idx];
      if (!start) return null;
      const len = 3 + (i % 3);
      const branch: CrackNode[] = [{ ...start, w: Math.min(start.w, 1.8) }];
      for (let s = 1; s <= len; s++) {
        const prev = branch[s - 1]!;
        branch.push({
          x: prev.x + direction * (7 + (seed % 5) + s * 2.2),
          y: prev.y + 14 + s * 8 + ((seed + i) % 7),
          w: Math.max(0.25, 1.5 - s * 0.28),
        });
      }
      return branch;
    })
    .filter((b): b is CrackNode[] => Boolean(b));
}

function hairlinesFromSpine(spine: CrackNode[], dir: 1 | -1, seed: number): string[] {
  const out: string[] = [];
  for (let i = 3; i < spine.length; i += 5) {
    const n = spine[i]!;
    const x2 = n.x + dir * (10 + (seed % 6));
    const y2 = n.y + 18;
    const x3 = x2 + dir * 6;
    const y3 = y2 + 14;
    out.push(`M${n.x.toFixed(1)} ${n.y.toFixed(1)} L${x2.toFixed(1)} ${y2} L${x3.toFixed(1)} ${y3}`);
  }
  return out;
}

const LEFT_SPINE = buildEdgeSpine(11, "in");
const RIGHT_SPINE = buildEdgeSpine(47, "in");
const LEFT_BRANCHES = edgeBranches(LEFT_SPINE, 1, 11).map(silhouetteFromSpine);
const RIGHT_BRANCHES = edgeBranches(RIGHT_SPINE, -1, 47).map(silhouetteFromSpine);
const LEFT_MAIN = silhouetteFromSpine(LEFT_SPINE);
const RIGHT_MAIN = silhouetteFromSpine(RIGHT_SPINE);
const LEFT_HAIR = hairlinesFromSpine(LEFT_SPINE, 1, 11);
const RIGHT_HAIR = hairlinesFromSpine(RIGHT_SPINE, -1, 47);

type EdgeProps = {
  side: "left" | "right";
  progress: number;
  introReady: boolean;
  scrollDriving: boolean;
};

function EdgeCrack({ side, progress, introReady, scrollDriving }: EdgeProps) {
  // Right edge lags a bit so both sides “rip” in sequence while scrolling.
  const localProgress =
    side === "right" ? Math.max(0, progress - 0.06) : progress;
  const hiddenPct = Math.max(0, Math.min(100, (1 - localProgress) * 100));
  const main = side === "left" ? LEFT_MAIN : RIGHT_MAIN;
  const branches = side === "left" ? LEFT_BRANCHES : RIGHT_BRANCHES;
  const hair = side === "left" ? LEFT_HAIR : RIGHT_HAIR;
  const flip = side === "right";

  return (
    <div
      className={[
        "pointer-events-none absolute inset-y-0 z-[3] w-[min(9vw,3.75rem)] select-none sm:w-[min(8vw,4.25rem)] md:w-[4.75rem]",
        side === "left" ? "left-0" : "right-0",
      ].join(" ")}
      aria-hidden
      data-testid={`landing-edge-crack-${side}`}
      data-intro={introReady ? "open" : "pending"}
      data-scroll-driving={scrollDriving ? "true" : "false"}
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        <g
          className="grieta-page-crack__body"
          style={{
            clipPath: `inset(0 0 ${hiddenPct}% 0)`,
            transform: flip ? "scaleX(-1)" : undefined,
            transformOrigin: "center",
          }}
        >
          {/* Light chip rim */}
          <g fill="#e8e4dc" opacity={0.55} transform="translate(1.1, 0)">
            <path d={main} />
            {branches.map((d) => (
              <path key={`rim-${d.slice(0, 24)}`} d={d} />
            ))}
          </g>

          {/* Dark void — reads on paper and night */}
          <g fill="#141a24" opacity={0.82}>
            <path d={main} />
            {branches.map((d) => (
              <path key={`void-${d.slice(0, 24)}`} d={d} />
            ))}
          </g>

          {/* Inner shadow line */}
          <path
            d={main}
            fill="none"
            stroke="#070a10"
            strokeWidth={1.2}
            opacity={0.55}
          />

          {/* Spider hairlines toward content (still in margin) */}
          <g
            fill="none"
            stroke="#9a9388"
            strokeWidth={0.85}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.55}
          >
            {hair.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}

/**
 * Edge-only page cracks: left + right margins rip open on intro / scroll.
 * Keeps map, copy, and center UI clear.
 */
export function LandingPageCrack() {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(reduced ? 1 : 0);
  const [introReady, setIntroReady] = useState(reduced);
  const [scrollDriving, setScrollDriving] = useState(false);

  useEffect(() => {
    if (reduced) {
      setProgress(1);
      return;
    }

    let raf = 0;
    let introFloor = 0;
    let scrolledPastIntro = false;

    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const scrollP = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (scrollP > introFloor + 0.02) scrolledPastIntro = true;
      if (scrolledPastIntro) setScrollDriving(true);
      setProgress(Math.max(introFloor, scrollP));
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };

    const timer = window.setTimeout(() => {
      introFloor = INTRO_PROGRESS;
      setIntroReady(true);
      measure();
    }, INTRO_MS);

    measure();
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
        progress={progress}
        introReady={introReady}
        scrollDriving={scrollDriving}
      />
      <EdgeCrack
        side="right"
        progress={progress}
        introReady={introReady}
        scrollDriving={scrollDriving}
      />
    </div>
  );
}

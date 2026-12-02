"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/** Delay before the hero crack “opens” on its own. */
const INTRO_MS = 3000;
/** Fraction revealed by the timed intro (before heavy scroll). */
const INTRO_PROGRESS = 0.34;

const VIEW_W = 160;
const VIEW_H = 2400;

type CrackNode = { x: number; y: number; w: number };

/**
 * Closed silhouette from centerline + half-widths — looks like a real fissure
 * (thick → thin, jagged edges) instead of a smooth stroked curve.
 */
function silhouetteFromSpine(spine: CrackNode[]): string {
  if (spine.length < 2) return "";
  const left = spine.map((n) => `${(n.x - n.w).toFixed(1)} ${n.y.toFixed(1)}`);
  const right = [...spine]
    .reverse()
    .map((n) => `${(n.x + n.w).toFixed(1)} ${n.y.toFixed(1)}`);
  return `M ${left[0]} L ${left.slice(1).join(" L ")} L ${right.join(" L ")} Z`;
}

/** Main vertical fissure — wide at the top, tapering, irregular. */
const MAIN_SPINE: CrackNode[] = [
  { x: 78, y: 0, w: 11 },
  { x: 72, y: 48, w: 9.5 },
  { x: 86, y: 92, w: 8.2 },
  { x: 64, y: 148, w: 7.4 },
  { x: 70, y: 198, w: 6.8 },
  { x: 94, y: 255, w: 6.2 },
  { x: 58, y: 318, w: 5.8 },
  { x: 66, y: 372, w: 5.4 },
  { x: 48, y: 430, w: 5.1 },
  { x: 74, y: 488, w: 4.8 },
  { x: 88, y: 545, w: 4.5 },
  { x: 52, y: 610, w: 4.3 },
  { x: 68, y: 668, w: 4.1 },
  { x: 42, y: 730, w: 3.9 },
  { x: 76, y: 792, w: 3.7 },
  { x: 60, y: 850, w: 3.5 },
  { x: 82, y: 910, w: 3.4 },
  { x: 54, y: 972, w: 3.2 },
  { x: 70, y: 1035, w: 3.1 },
  { x: 46, y: 1098, w: 2.95 },
  { x: 78, y: 1160, w: 2.85 },
  { x: 62, y: 1225, w: 2.75 },
  { x: 90, y: 1288, w: 2.65 },
  { x: 50, y: 1355, w: 2.55 },
  { x: 72, y: 1418, w: 2.45 },
  { x: 58, y: 1480, w: 2.35 },
  { x: 84, y: 1545, w: 2.25 },
  { x: 48, y: 1610, w: 2.15 },
  { x: 66, y: 1675, w: 2.05 },
  { x: 80, y: 1740, w: 1.95 },
  { x: 54, y: 1805, w: 1.85 },
  { x: 70, y: 1870, w: 1.7 },
  { x: 60, y: 1935, w: 1.55 },
  { x: 74, y: 2000, w: 1.4 },
  { x: 56, y: 2065, w: 1.25 },
  { x: 68, y: 2130, w: 1.1 },
  { x: 62, y: 2195, w: 0.95 },
  { x: 70, y: 2260, w: 0.75 },
  { x: 64, y: 2320, w: 0.55 },
  { x: 66, y: 2400, w: 0.35 },
];

const BRANCH_LEFT: CrackNode[] = [
  { x: 58, y: 318, w: 2.2 },
  { x: 36, y: 348, w: 1.6 },
  { x: 18, y: 372, w: 1.1 },
  { x: 8, y: 392, w: 0.55 },
];

const BRANCH_RIGHT: CrackNode[] = [
  { x: 74, y: 488, w: 2.0 },
  { x: 102, y: 512, w: 1.5 },
  { x: 128, y: 538, w: 1.05 },
  { x: 148, y: 552, w: 0.5 },
];

const BRANCH_RIGHT_FORK: CrackNode[] = [
  { x: 102, y: 512, w: 1.2 },
  { x: 118, y: 548, w: 0.85 },
  { x: 126, y: 575, w: 0.4 },
];

const BRANCH_MID_LEFT: CrackNode[] = [
  { x: 60, y: 850, w: 1.8 },
  { x: 34, y: 885, w: 1.2 },
  { x: 16, y: 910, w: 0.7 },
  { x: 6, y: 928, w: 0.35 },
];

const BRANCH_LOW_RIGHT: CrackNode[] = [
  { x: 72, y: 1418, w: 1.6 },
  { x: 98, y: 1455, w: 1.1 },
  { x: 118, y: 1488, w: 0.65 },
  { x: 132, y: 1510, w: 0.3 },
];

const BRANCH_LOW_LEFT: CrackNode[] = [
  { x: 54, y: 1805, w: 1.4 },
  { x: 30, y: 1840, w: 0.95 },
  { x: 14, y: 1868, w: 0.5 },
  { x: 4, y: 1888, w: 0.25 },
];

const HAIRLINES = [
  "M58 210 L42 228 L48 242 L28 268",
  "M86 255 L108 278 L98 302",
  "M52 610 L30 632 L38 650 L22 678",
  "M76 792 L98 818 L88 845",
  "M46 1098 L24 1125 L32 1148",
  "M90 1288 L112 1310 L104 1340 L122 1362",
  "M58 1480 L38 1508 L46 1532",
  "M80 1740 L102 1768 L92 1795",
  "M70 2000 L52 2030 L60 2055 L44 2082",
  "M68 2130 L88 2160 L78 2188",
];

const FILLS = [
  MAIN_SPINE,
  BRANCH_LEFT,
  BRANCH_RIGHT,
  BRANCH_RIGHT_FORK,
  BRANCH_MID_LEFT,
  BRANCH_LOW_RIGHT,
  BRANCH_LOW_LEFT,
].map(silhouetteFromSpine);

/**
 * Brand crack that opens ~3s after landing, then grows as the user scrolls.
 * Filled irregular fissure (not smooth parallel strokes).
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

  const hiddenPct = Math.max(0, Math.min(100, (1 - progress) * 100));

  return (
    <div
      className="pointer-events-none absolute inset-y-0 right-0 z-[3] w-[min(36vw,12rem)] select-none md:w-[min(28vw,14rem)]"
      aria-hidden
      data-testid="landing-page-crack"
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
          style={{ clipPath: `inset(0 0 ${hiddenPct}% 0)` }}
        >
          {/* Light rim — reads on the night hero */}
          <g fill="#f6f3ee" opacity={0.55} transform="translate(1.2, 0)">
            {FILLS.map((d, i) => (
              <path key={`light-${i}`} d={d} />
            ))}
          </g>

          {/* Dark core — reads on paper sections */}
          <g fill="#142033" opacity={0.72}>
            {FILLS.map((d, i) => (
              <path key={`dark-${i}`} d={d} />
            ))}
          </g>

          {/* Teal edge accent (brand) */}
          <path
            d={FILLS[0]}
            fill="none"
            stroke="#5aa8a8"
            strokeWidth={1.1}
            opacity={0.45}
          />

          {/* Micro fractures */}
          <g
            fill="none"
            stroke="#f6f3ee"
            strokeWidth={0.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.4}
          >
            {HAIRLINES.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
          <g
            fill="none"
            stroke="#142033"
            strokeWidth={0.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.35}
          >
            {HAIRLINES.map((d) => (
              <path key={`ink-${d}`} d={d} />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}

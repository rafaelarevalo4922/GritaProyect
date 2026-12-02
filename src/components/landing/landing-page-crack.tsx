"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const PATH_LEN = 1000;
/** Delay before the hero crack “opens” on its own. */
const INTRO_MS = 3000;
/** Fraction of the path revealed by the timed intro (before heavy scroll). */
const INTRO_PROGRESS = 0.34;

/**
 * Brand crack that opens ~3s after landing, then grows as the user scrolls.
 * Purely decorative — pointer-events none, respects prefers-reduced-motion.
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
      // Scroll can outrun the timer; intro floor still guarantees a hero open.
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

  const dashOffset = PATH_LEN * (1 - progress);

  return (
    <div
      className="pointer-events-none absolute inset-y-0 right-0 z-[3] w-[min(28vw,9rem)] select-none md:w-[min(22vw,11rem)]"
      aria-hidden
      data-testid="landing-page-crack"
      data-intro={introReady ? "open" : "pending"}
      data-scroll-driving={scrollDriving ? "true" : "false"}
    >
      <svg
        viewBox="0 0 120 2400"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        {/* Soft under-glow — readable on night hero and paper sections */}
        <path
          d={CRACK_PATH}
          fill="none"
          stroke="var(--color-brand)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.14 + progress * 0.12}
          pathLength={PATH_LEN}
          strokeDasharray={PATH_LEN}
          strokeDashoffset={dashOffset}
          className="grieta-page-crack__stroke"
        />
        {/* Main fissure */}
        <path
          d={CRACK_PATH}
          fill="none"
          stroke="#7ec8c8"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.55 + progress * 0.25}
          pathLength={PATH_LEN}
          strokeDasharray={PATH_LEN}
          strokeDashoffset={dashOffset}
          className="grieta-page-crack__stroke"
        />
        {/* Secondary hairline — “opening” gap */}
        <path
          d={CRACK_PATH_OFFSET}
          fill="none"
          stroke="var(--color-brand)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.4 + progress * 0.3}
          pathLength={PATH_LEN}
          strokeDasharray={PATH_LEN}
          strokeDashoffset={dashOffset}
          className="grieta-page-crack__stroke"
        />
      </svg>
    </div>
  );
}

/** Tall hand-drawn vertical fissure (viewBox 0 0 120 2400). */
const CRACK_PATH =
  "M62 0 C66 55, 48 95, 70 150 C88 200, 42 250, 58 310 C74 370, 95 420, 52 480 C28 530, 78 580, 64 640 C50 700, 30 750, 72 820 C102 880, 45 940, 60 1000 C78 1070, 110 1120, 55 1190 C22 1245, 68 1300, 80 1360 C92 1420, 40 1480, 58 1550 C76 1620, 105 1670, 48 1740 C18 1795, 70 1850, 66 1920 C62 1985, 35 2040, 75 2100 C98 2150, 50 2200, 62 2260 C70 2305, 58 2350, 64 2400";

const CRACK_PATH_OFFSET =
  "M68 0 C72 55, 54 95, 76 150 C94 200, 48 250, 64 310 C80 370, 101 420, 58 480 C34 530, 84 580, 70 640 C56 700, 36 750, 78 820 C108 880, 51 940, 66 1000 C84 1070, 116 1120, 61 1190 C28 1245, 74 1300, 86 1360 C98 1420, 46 1480, 64 1550 C82 1620, 111 1670, 54 1740 C24 1795, 76 1850, 72 1920 C68 1985, 41 2040, 81 2100 C104 2150, 56 2200, 68 2260 C76 2305, 64 2350, 70 2400";

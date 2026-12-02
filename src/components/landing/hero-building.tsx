"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const INTRO_MS = 2800;

/**
 * Polished-concrete building facade for the landing hero.
 * After a short delay it starts a quake sway and progressive cracks.
 */
export function HeroBuilding() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"idle" | "quake" | "static">(
    reduced ? "static" : "idle",
  );

  useEffect(() => {
    if (reduced) {
      setPhase("static");
      return;
    }
    const t = window.setTimeout(() => setPhase("quake"), INTRO_MS);
    return () => window.clearTimeout(t);
  }, [reduced]);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
      data-testid="hero-building"
      data-phase={phase}
    >
      {/* Atmosphere / night sky behind the facade */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_72%_38%,#243a55_0%,transparent_58%),linear-gradient(180deg,#0b1c33_0%,#071422_100%)]" />

      {/* Concrete grain */}
      <div className="grieta-concrete-noise absolute inset-0 opacity-[0.35]" />

      {/* Building mass — right / center-right */}
      <div
        className={[
          "grieta-hero-building absolute bottom-[-4%] right-[-6%] h-[112%] w-[min(78%,42rem)] origin-bottom md:right-[-2%] md:w-[min(62%,46rem)]",
          phase === "quake" ? "grieta-hero-building--quake" : "",
        ].join(" ")}
      >
        {/* Facade body */}
        <div className="absolute inset-0 rounded-tl-[0.35rem] bg-[linear-gradient(118deg,#6d7380_0%,#4a5160_28%,#3a4252_62%,#2a3140_100%)] shadow-[-24px_0_60px_rgb(0_0_0/0.35)]">
          {/* Polished sheen */}
          <div className="absolute inset-0 bg-[linear-gradient(105deg,transparent_18%,rgb(255_255_255/0.14)_36%,transparent_48%,rgb(255_255_255/0.05)_70%,transparent_88%)]" />

          {/* Panel joints (cement slabs) */}
          <div className="grieta-facade-panels absolute inset-0 opacity-70" />

          {/* Window grid */}
          <div className="grieta-facade-windows absolute inset-[6%_10%_8%_12%]" />

          {/* Soft edge vignette so copy stays readable on the left */}
          <div className="absolute inset-y-0 left-0 w-[42%] bg-[linear-gradient(90deg,#0b1c33_0%,rgb(11_28_51/0.55)_45%,transparent_100%)] md:w-[36%]" />
        </div>

        {/* Progressive structural cracks over the facade */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 400 800"
          preserveAspectRatio="none"
        >
          <g
            className={
              phase === "idle"
                ? "grieta-facade-cracks grieta-facade-cracks--hidden"
                : "grieta-facade-cracks grieta-facade-cracks--open"
            }
            fill="#0d121a"
            stroke="#e8e4dc"
            strokeWidth="0.6"
          >
            <path d={CRACK_MAIN} opacity="0.9" />
            <path d={CRACK_BRANCH_A} opacity="0.8" />
            <path d={CRACK_BRANCH_B} opacity="0.75" />
            <path d={CRACK_BRANCH_C} opacity="0.7" />
            <path d={CRACK_HAIR_1} fill="none" stroke="#f6f3ee" strokeWidth="1.2" opacity="0.55" />
            <path d={CRACK_HAIR_2} fill="none" stroke="#f6f3ee" strokeWidth="1" opacity="0.45" />
            <path d={CRACK_HAIR_3} fill="none" stroke="#0d121a" strokeWidth="1.4" opacity="0.65" />
          </g>

          {/* Falling dust / debris while quaking */}
          {phase === "quake" ? (
            <g className="grieta-facade-dust" fill="#cfc8bc">
              <circle cx="210" cy="120" r="1.6" className="grieta-dust grieta-dust--1" />
              <circle cx="248" cy="180" r="1.2" className="grieta-dust grieta-dust--2" />
              <circle cx="180" cy="260" r="1.4" className="grieta-dust grieta-dust--3" />
              <circle cx="265" cy="320" r="1.1" className="grieta-dust grieta-dust--4" />
              <circle cx="195" cy="400" r="1.5" className="grieta-dust grieta-dust--5" />
              <circle cx="230" cy="460" r="1.2" className="grieta-dust grieta-dust--2" />
              <circle cx="170" cy="520" r="1.3" className="grieta-dust grieta-dust--3" />
            </g>
          ) : null}
        </svg>

        {/* Broken slab shift — one panel “drops” slightly */}
        <div
          className={[
            "grieta-broken-slab absolute left-[28%] top-[34%] h-[11%] w-[22%] rounded-[1px]",
            "bg-[linear-gradient(160deg,#5c6472,#3e4654)] opacity-90",
            phase === "quake" || phase === "static"
              ? "grieta-broken-slab--fallen"
              : "",
          ].join(" ")}
        />
      </div>

      {/* Left readability scrim for headline / CTAs */}
      <div className="absolute inset-y-0 left-0 w-[min(72%,36rem)] bg-[linear-gradient(90deg,rgb(11_28_51/0.88)_0%,rgb(11_28_51/0.55)_58%,transparent_100%)] md:w-[min(58%,34rem)]" />
    </div>
  );
}

/* Filled irregular fissures across the facade (viewBox 400×800) */
const CRACK_MAIN =
  "M188 0 L204 0 L198 42 L214 78 L186 126 L208 168 L176 220 L198 268 L168 322 L192 370 L162 428 L186 480 L158 540 L178 590 L154 650 L170 710 L160 800 L148 800 L156 710 L140 650 L162 590 L142 540 L168 480 L146 428 L174 370 L152 322 L180 268 L160 220 L190 168 L170 126 L196 78 L180 42 Z";

const CRACK_BRANCH_A =
  "M186 126 L150 148 L128 176 L108 198 L96 210 L102 214 L116 200 L136 180 L158 154 L186 132 Z";

const CRACK_BRANCH_B =
  "M192 370 L230 392 L258 418 L286 438 L302 448 L296 454 L278 442 L252 424 L226 400 L192 376 Z";

const CRACK_BRANCH_C =
  "M158 540 L128 568 L110 598 L98 622 L92 636 L98 640 L112 618 L132 590 L158 560 Z";

const CRACK_HAIR_1 = "M208 168 L236 152 L252 138 L270 148 L262 160";
const CRACK_HAIR_2 = "M168 322 L140 340 L122 362 L134 372";
const CRACK_HAIR_3 = "M178 590 L206 612 L222 640 L210 658";

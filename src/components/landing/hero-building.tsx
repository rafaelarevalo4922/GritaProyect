"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const INTRO_MS = 2800;

/**
 * Self-built brick house (2 storeys + added top + roof tank) for the landing hero.
 * Matches the product story better than a mid-rise tower.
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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_72%_38%,#243a55_0%,transparent_58%),linear-gradient(180deg,#0b1c33_0%,#071422_100%)]" />
      <div className="grieta-concrete-noise absolute inset-0 opacity-[0.28]" />

      <div
        className={[
          "grieta-hero-building absolute bottom-0 right-[-2%] h-[58%] w-[min(78%,16rem)] origin-bottom opacity-70 sm:right-[2%] sm:h-[64%] sm:w-[min(52%,20rem)] sm:opacity-85 md:right-[6%] md:h-[70%] md:w-[min(40%,22rem)] md:opacity-95",
          phase === "quake" ? "grieta-hero-building--quake" : "",
        ].join(" ")}
      >
        {/* Side depth */}
        <div className="absolute bottom-0 left-0 top-[18%] w-[12%] bg-[linear-gradient(100deg,#5a4034_0%,#3a281f_100%)] shadow-[-8px_0_20px_rgb(0_0_0/0.35)]" />

        {/* Main brick volume — 2 storeys */}
        <div className="absolute bottom-0 left-[10%] right-[8%] top-[28%] overflow-hidden rounded-tl-[0.15rem] bg-[linear-gradient(145deg,#b07a58_0%,#8a553c_40%,#6b3f2c_78%,#4a2c1f_100%)] shadow-[-22px_0_50px_rgb(0_0_0/0.4)]">
          <div className="grieta-brick-courses absolute inset-0 opacity-55" />
          <div className="absolute inset-0 bg-[linear-gradient(105deg,transparent_20%,rgb(255_255_255/0.1)_38%,transparent_52%)]" />

          {/* Upper original floor windows */}
          <div className="absolute inset-x-[10%] top-[12%] flex h-[28%] gap-[8%]">
            <div className="h-full flex-1 rounded-[1px] border border-[rgb(20_14_10/0.45)] bg-[linear-gradient(180deg,rgb(160_200_210/0.3),rgb(30_40_55/0.75))]" />
            <div className="h-full flex-1 rounded-[1px] border border-[rgb(20_14_10/0.45)] bg-[linear-gradient(180deg,rgb(160_200_210/0.22),rgb(30_40_55/0.8))]" />
          </div>

          {/* Ground floor — slightly open / garage feel */}
          <div className="absolute inset-x-[12%] bottom-[8%] top-[52%] rounded-[1px] border border-[rgb(12_10_8/0.5)] bg-[linear-gradient(180deg,rgb(20_28_40/0.85),rgb(10_14_22/0.95))]">
            <div className="absolute inset-x-[18%] top-[10%] bottom-[12%] border border-[rgb(80_100_120/0.25)]" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[7%] bg-[linear-gradient(180deg,#5a4638,#2e221a)]" />
        </div>

        {/* Added floor — lighter unfinished volume on top */}
        <div className="absolute left-[16%] right-[14%] top-[8%] h-[22%] overflow-hidden border border-dashed border-[rgb(220_200_170/0.35)] bg-[linear-gradient(160deg,#c9a882_0%,#a88868_55%,#8a6a4e_100%)] shadow-[-12px_0_28px_rgb(0_0_0/0.3)]">
          <div className="grieta-brick-courses absolute inset-0 opacity-35" />
          <div className="absolute inset-x-[18%] top-[22%] bottom-[28%] rounded-[1px] bg-[linear-gradient(180deg,rgb(150_190_200/0.25),rgb(25_35_50/0.7))]" />
          <div className="absolute inset-x-[8%] top-[6%] text-center text-[0.45rem] font-semibold uppercase tracking-[0.12em] text-[rgb(60_42_28/0.55)] sm:text-[0.55rem]">
            +
          </div>
        </div>

        {/* Roof slab + water tank */}
        <div className="absolute left-[14%] right-[12%] top-[5%] h-[4%] bg-[linear-gradient(180deg,#6a7380,#3e4654)] shadow-[0_4px_10px_rgb(0_0_0/0.35)]" />
        <div className="absolute left-[42%] top-[-2%] h-[9%] w-[16%] rounded-[40%] bg-[linear-gradient(160deg,#7eb0c4,#3d6a7e)] shadow-[0_4px_12px_rgb(0_0_0/0.4)]">
          <div className="absolute inset-x-[30%] top-[-18%] h-[22%] rounded-sm bg-[#2f5260]" />
        </div>

        {/* Facade cracks */}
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
          >
            <path d={CRACK_MAIN} fill="#ece8e0" opacity="0.35" transform="translate(2,0)" />
            <path d={CRACK_MAIN} fill="#0a0e14" opacity="0.92" />
            <path d={CRACK_B1} fill="#0a0e14" opacity="0.88" />
            <path d={CRACK_B2} fill="#0a0e14" opacity="0.85" />
            <g
              fill="none"
              stroke="#0a0e14"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={CAP_1} strokeWidth="2.2" opacity="0.9" />
              <path d={CAP_2} strokeWidth="1.7" opacity="0.85" />
              <path d={CAP_3} strokeWidth="1.5" opacity="0.8" />
            </g>
          </g>

          {phase === "quake" ? (
            <g className="grieta-facade-dust" fill="#cfc8bc">
              <circle cx="210" cy="220" r="1.6" className="grieta-dust grieta-dust--1" />
              <circle cx="248" cy="300" r="1.2" className="grieta-dust grieta-dust--2" />
              <circle cx="180" cy="380" r="1.4" className="grieta-dust grieta-dust--3" />
              <circle cx="265" cy="460" r="1.1" className="grieta-dust grieta-dust--4" />
              <circle cx="195" cy="540" r="1.5" className="grieta-dust grieta-dust--5" />
            </g>
          ) : null}
        </svg>

        {/* Detached brick from quake */}
        <div
          className={[
            "grieta-broken-slab absolute left-[38%] top-[42%] h-[6%] w-[12%] rounded-[1px]",
            "bg-[linear-gradient(160deg,#a07050,#5a3828)] opacity-95",
            phase === "quake" || phase === "static"
              ? "grieta-broken-slab--fallen"
              : "",
          ].join(" ")}
        />
      </div>

      <div className="absolute inset-y-0 left-0 w-[min(88%,40rem)] bg-[linear-gradient(90deg,rgb(11_28_51/0.94)_0%,rgb(11_28_51/0.72)_48%,transparent_100%)] sm:w-[min(78%,38rem)] md:w-[min(62%,34rem)]" />
    </div>
  );
}

/* Shorter crack paths suited to a low house silhouette */
const CRACK_MAIN =
  "M210 60 L232 60 L224 110 L248 150 L222 200 L252 250 L228 310 L258 370 L234 440 L262 510 L240 580 L268 650 L250 720 L258 800 L236 800 L244 720 L226 650 L248 580 L220 510 L246 440 L214 370 L242 310 L210 250 L236 200 L208 150 L228 110 Z";

const CRACK_B1 =
  "M224 110 L186 140 L158 180 L136 210 L124 228 L132 234 L154 208 L182 170 L214 130 Z";

const CRACK_B2 =
  "M252 250 L292 270 L318 310 L340 340 L332 350 L308 322 L284 290 L252 262 Z";

const CAP_1 = "M248 150 L278 132 L298 148";
const CAP_2 = "M228 310 L198 334 L178 360";
const CAP_3 = "M258 370 L290 392 L310 420";

"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const INTRO_MS = 2800;

const FLOORS = 14;
const COLS = 5;

/**
 * Polished-concrete mid-rise for the landing hero.
 * Same quake timing/motion; clearer building form + realistic facade cracks.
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
      <div className="grieta-concrete-noise absolute inset-0 opacity-[0.35]" />

      <div
        className={[
          "grieta-hero-building absolute bottom-0 right-[-6%] h-[78%] w-[min(68%,14rem)] origin-bottom opacity-45 sm:right-[-2%] sm:h-[86%] sm:w-[min(48%,22rem)] sm:opacity-70 md:right-[2%] md:h-[92%] md:w-[min(38%,28rem)] md:opacity-90 lg:w-[min(34%,30rem)]",
          phase === "quake" ? "grieta-hero-building--quake" : "",
        ].join(" ")}
      >
        {/* Side depth face — reads as a real building volume */}
        <div className="absolute bottom-0 left-0 top-[3%] w-[14%] bg-[linear-gradient(100deg,#2a303c_0%,#1a202c_100%)] shadow-[-10px_0_28px_rgb(0_0_0/0.35)]">
          <div className="grieta-facade-side-bands absolute inset-0 opacity-50" />
        </div>

        {/* Main facade */}
        <div className="absolute bottom-0 left-[12%] right-0 top-0 overflow-hidden rounded-tl-[0.2rem] bg-[linear-gradient(145deg,#7a808c_0%,#555c6a_32%,#3f4654_68%,#2c3342_100%)] shadow-[-28px_0_70px_rgb(0_0_0/0.4)]">
          {/* Roof parapet */}
          <div className="absolute inset-x-0 top-0 z-[2] h-[3.2%] bg-[linear-gradient(180deg,#8a909c,#5a616e)] shadow-[0_4px_10px_rgb(0_0_0/0.35)]">
            <div className="absolute inset-x-[6%] bottom-[18%] top-[28%] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.12),transparent)]" />
          </div>

          {/* Polished sheen */}
          <div className="absolute inset-0 bg-[linear-gradient(105deg,transparent_16%,rgb(255_255_255/0.16)_34%,transparent_46%,rgb(255_255_255/0.06)_72%,transparent_90%)]" />

          {/* Floor slabs */}
          <div className="absolute inset-x-0 top-[3.2%] bottom-[7%] flex flex-col">
            {Array.from({ length: FLOORS }, (_, floor) => (
              <div
                key={floor}
                className="relative flex flex-1 border-b border-[rgb(16_22_32/0.45)]"
              >
                <div className="absolute inset-x-0 top-0 h-px bg-[rgb(255_255_255/0.08)]" />
                <div className="flex h-full w-full items-stretch gap-[2.2%] px-[4%] py-[1.4%]">
                  {Array.from({ length: COLS }, (_, col) => {
                    const lit = (floor + col) % 3 !== 0;
                    return (
                      <div
                        key={col}
                        className={[
                          "relative h-full flex-1 rounded-[1px] border border-[rgb(10_14_22/0.55)]",
                          lit
                            ? "bg-[linear-gradient(180deg,rgb(170_205_215/0.28),rgb(80_110_130/0.22))]"
                            : "bg-[linear-gradient(180deg,rgb(20_28_40/0.72),rgb(12_18_28/0.85))]",
                        ].join(" ")}
                      >
                        <div className="absolute inset-y-[8%] left-1/2 w-px -translate-x-1/2 bg-[rgb(10_14_22/0.35)]" />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Ground floor / lobby */}
          <div className="absolute inset-x-0 bottom-0 h-[7%] border-t border-[rgb(16_22_32/0.55)] bg-[linear-gradient(180deg,#4a5160,#2a3140)]">
            <div className="absolute inset-[18%_38%_12%_38%] rounded-[1px] bg-[linear-gradient(180deg,rgb(150_190_200/0.25),rgb(30_40_55/0.7))] shadow-[inset_0_0_12px_rgb(0_0_0/0.35)]" />
            <div className="absolute inset-x-[8%] top-[10%] h-px bg-[rgb(255_255_255/0.1)]" />
          </div>

          {/* Left fade into night sky / copy */}
          <div className="absolute inset-y-0 left-0 w-[28%] bg-[linear-gradient(90deg,#0b1c33_0%,rgb(11_28_51/0.4)_55%,transparent_100%)]" />
        </div>

        {/* Facade cracks — branching lightning style */}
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
            {/* Soft outer chip */}
            <path d={CRACK_MAIN} fill="#ece8e0" opacity="0.35" transform="translate(2,0)" />
            {/* Dark void */}
            <path d={CRACK_MAIN} fill="#0a0e14" opacity="0.92" />
            <path d={CRACK_B1} fill="#0a0e14" opacity="0.88" />
            <path d={CRACK_B2} fill="#0a0e14" opacity="0.85" />
            <path d={CRACK_B3} fill="#0a0e14" opacity="0.82" />
            <path d={CRACK_B4} fill="#0a0e14" opacity="0.8" />
            {/* Capillary strokes */}
            <g
              fill="none"
              stroke="#0a0e14"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={CAP_1} strokeWidth="2.2" opacity="0.9" />
              <path d={CAP_2} strokeWidth="1.7" opacity="0.85" />
              <path d={CAP_3} strokeWidth="1.5" opacity="0.8" />
              <path d={CAP_4} strokeWidth="1.3" opacity="0.75" />
              <path d={CAP_5} strokeWidth="1.1" opacity="0.7" />
              <path d={CAP_6} strokeWidth="1" opacity="0.65" />
            </g>
          </g>

          {phase === "quake" ? (
            <g className="grieta-facade-dust" fill="#cfc8bc">
              <circle cx="210" cy="120" r="1.6" className="grieta-dust grieta-dust--1" />
              <circle cx="248" cy="180" r="1.2" className="grieta-dust grieta-dust--2" />
              <circle cx="180" cy="260" r="1.4" className="grieta-dust grieta-dust--3" />
              <circle cx="265" cy="320" r="1.1" className="grieta-dust grieta-dust--4" />
              <circle cx="195" cy="400" r="1.5" className="grieta-dust grieta-dust--5" />
              <circle cx="230" cy="460" r="1.2" className="grieta-dust grieta-dust--2" />
              <circle cx="170" cy="520" r="1.3" className="grieta-dust grieta-dust--3" />
              <circle cx="255" cy="200" r="1.8" className="grieta-dust grieta-dust--1" />
              <circle cx="200" cy="340" r="1.1" className="grieta-dust grieta-dust--4" />
            </g>
          ) : null}
        </svg>

        {/* Detached panel */}
        <div
          className={[
            "grieta-broken-slab absolute left-[34%] top-[30%] h-[8%] w-[16%] rounded-[1px]",
            "bg-[linear-gradient(160deg,#6a7180,#3a4250)] opacity-95",
            phase === "quake" || phase === "static"
              ? "grieta-broken-slab--fallen"
              : "",
          ].join(" ")}
        >
          <div className="absolute inset-[18%_22%] bg-[rgb(140_180_190/0.2)]" />
        </div>
      </div>

      <div className="absolute inset-y-0 left-0 w-[min(88%,40rem)] bg-[linear-gradient(90deg,rgb(11_28_51/0.94)_0%,rgb(11_28_51/0.72)_48%,transparent_100%)] sm:w-[min(78%,38rem)] md:w-[min(62%,34rem)]" />
    </div>
  );
}

/* Jagged filled trunk + forks (viewBox 400×800) — lightning / root style */
const CRACK_MAIN =
  "M196 0 L218 0 L208 36 L236 62 L214 98 L248 128 L218 168 L254 204 L222 248 L260 286 L228 330 L266 368 L232 412 L270 452 L236 498 L272 538 L240 582 L276 624 L248 668 L268 720 L258 800 L236 800 L244 720 L226 668 L252 624 L218 582 L248 538 L214 498 L246 452 L210 412 L242 368 L208 330 L244 286 L208 248 L238 204 L204 168 L232 128 L200 98 L220 62 L194 36 Z";

const CRACK_B1 =
  "M214 98 L176 118 L148 148 L122 172 L104 190 L96 204 L104 208 L124 188 L152 162 L180 134 L214 108 Z";

const CRACK_B2 =
  "M254 204 L292 218 L318 246 L348 268 L366 282 L358 290 L338 274 L310 254 L286 230 L254 214 Z";

const CRACK_B3 =
  "M228 330 L188 352 L158 386 L136 414 L118 438 L110 452 L118 456 L138 430 L162 400 L190 368 L228 340 Z";

const CRACK_B4 =
  "M270 452 L308 470 L336 502 L360 528 L378 548 L370 556 L350 534 L324 508 L298 482 L270 462 Z";

const CAP_1 = "M236 62 L268 48 L292 58 L286 72 L304 78";
const CAP_2 = "M248 128 L278 110 L302 122 L318 108";
const CAP_3 = "M222 248 L190 268 L168 292 L154 310 L162 318";
const CAP_4 = "M266 368 L298 350 L322 366 L340 352 L356 360";
const CAP_5 = "M236 498 L204 520 L182 548 L168 572";
const CAP_6 = "M276 624 L304 640 L326 668 L318 686 L342 698";

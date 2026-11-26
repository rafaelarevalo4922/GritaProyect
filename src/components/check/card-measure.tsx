"use client";

import { useCallback, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  measureCrackWidth,
  type CardCorners,
  type Point2,
  type WidthMeasurement,
} from "@/domain/measurement/card-scale";
import type { WidthBand } from "@/domain/types";

type Props = {
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  /** Optional pre-seeded corners (TL, TR, BR, BL) in image pixels. */
  initialCorners?: CardCorners | null;
  onMeasured: (result: {
    measurement: WidthMeasurement;
    band: WidthBand;
  }) => void;
};

type Phase = "corners" | "edges" | "done";

const DEFAULT_CORNERS = (
  w: number,
  h: number,
): CardCorners => {
  const cw = w * 0.35;
  const ch = cw * (53.98 / 85.6);
  const x0 = w * 0.1;
  const y0 = h * 0.55;
  return [
    { x: x0, y: y0 },
    { x: x0 + cw, y: y0 },
    { x: x0 + cw, y: y0 + ch },
    { x: x0, y: y0 + ch },
  ];
};

/**
 * Card-based crack width measurement (Epic 20.4).
 * AI never measures — user places corners and taps edges.
 */
export function CardMeasure({
  imageUrl,
  imageWidth,
  imageHeight,
  initialCorners,
  onMeasured,
}: Props) {
  const t = useTranslations("check.cracks.measure");
  const [phase, setPhase] = useState<Phase>("corners");
  const [corners, setCorners] = useState<CardCorners>(
    () => initialCorners ?? DEFAULT_CORNERS(imageWidth, imageHeight),
  );
  const [edgeA, setEdgeA] = useState<Point2 | null>(null);
  const [edgeB, setEdgeB] = useState<Point2 | null>(null);
  const [loupe, setLoupe] = useState<Point2 | null>(null);
  const [result, setResult] = useState<WidthMeasurement | null>(null);

  const scale = useMemo(() => {
    const maxW = 360;
    return Math.min(1, maxW / Math.max(imageWidth, 1));
  }, [imageWidth]);

  const displayW = imageWidth * scale;
  const displayH = imageHeight * scale;

  const toImage = useCallback(
    (clientX: number, clientY: number, el: HTMLElement): Point2 => {
      const rect = el.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * imageWidth,
        y: ((clientY - rect.top) / rect.height) * imageHeight,
      };
    },
    [imageWidth, imageHeight],
  );

  function moveCorner(i: number, p: Point2) {
    setCorners((prev) => {
      const next = [...prev] as CardCorners;
      next[i] = p;
      return next;
    });
  }

  function onCanvasClick(
    e: React.MouseEvent<HTMLDivElement> | React.PointerEvent<HTMLDivElement>,
  ) {
    const p = toImage(e.clientX, e.clientY, e.currentTarget);
    setLoupe(p);
    if (phase === "edges") {
      if (!edgeA) setEdgeA(p);
      else if (!edgeB) setEdgeB(p);
    }
  }

  function finish() {
    const measurement = measureCrackWidth({
      corners: corners,
      imageWidth,
      imageHeight,
      edgeA: edgeA ?? { x: 0, y: 0 },
      edgeB: edgeB ?? { x: 0, y: 0 },
    });
    // No taps → treat as no measurement / unknown if rejected path needed
    if (!edgeA || !edgeB) {
      const rejected = measureCrackWidth({
        corners: null,
        imageWidth,
        imageHeight,
        edgeA: { x: 0, y: 0 },
        edgeB: { x: 0, y: 0 },
      });
      setResult(rejected);
      setPhase("done");
      onMeasured({ measurement: rejected, band: "unknown" });
      return;
    }
    setResult(measurement);
    setPhase("done");
    onMeasured({ measurement, band: measurement.band });
  }

  return (
    <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] p-3">
      <h3 className="font-semibold">{t("title")}</h3>
      <p className="text-sm text-[var(--color-ink-muted)]">
        {phase === "corners" ? t("adjustCorners") : t("tapEdges")}
      </p>

      <div
        className="relative touch-none overflow-hidden rounded-[var(--radius-sm)] bg-black"
        style={{ width: displayW, height: displayH }}
        onClick={onCanvasClick}
        onPointerMove={(e) => {
          if (phase !== "corners") {
            setLoupe(toImage(e.clientX, e.clientY, e.currentTarget));
          }
        }}
        role="img"
        aria-label={t("title")}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt=""
          width={displayW}
          height={displayH}
          className="pointer-events-none select-none"
          draggable={false}
        />
        <svg
          className="absolute inset-0"
          width={displayW}
          height={displayH}
          viewBox={`0 0 ${imageWidth} ${imageHeight}`}
        >
          <polygon
            points={corners.map((c) => `${c.x},${c.y}`).join(" ")}
            fill="rgba(47, 125, 210, 0.2)"
            stroke="#2f7dd2"
            strokeWidth={2 / scale}
          />
          {edgeA ? (
            <circle cx={edgeA.x} cy={edgeA.y} r={6 / scale} fill="#c45c26" />
          ) : null}
          {edgeB ? (
            <circle cx={edgeB.x} cy={edgeB.y} r={6 / scale} fill="#c45c26" />
          ) : null}
          {edgeA && edgeB ? (
            <line
              x1={edgeA.x}
              y1={edgeA.y}
              x2={edgeB.x}
              y2={edgeB.y}
              stroke="#c45c26"
              strokeWidth={2 / scale}
            />
          ) : null}
        </svg>
        {phase === "corners"
          ? corners.map((c, i) => (
              <button
                key={i}
                type="button"
                className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#2f7dd2]"
                style={{ left: c.x * scale, top: c.y * scale }}
                aria-label={`corner ${i + 1}`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const target = e.currentTarget.parentElement;
                  if (!target) return;
                  const move = (ev: PointerEvent) => {
                    moveCorner(i, toImage(ev.clientX, ev.clientY, target));
                  };
                  const up = () => {
                    window.removeEventListener("pointermove", move);
                    window.removeEventListener("pointerup", up);
                  };
                  window.addEventListener("pointermove", move);
                  window.addEventListener("pointerup", up);
                }}
              />
            ))
          : null}
        {loupe && phase === "edges" ? (
          <div
            className="pointer-events-none absolute h-20 w-20 overflow-hidden rounded-full border-2 border-white shadow-md"
            style={{
              left: loupe.x * scale - 40,
              top: loupe.y * scale - 40,
              backgroundImage: `url(${imageUrl})`,
              backgroundSize: `${displayW * 2}px ${displayH * 2}px`,
              backgroundPosition: `-${loupe.x * scale * 2 - 40}px -${loupe.y * scale * 2 - 40}px`,
            }}
            aria-hidden
          />
        ) : null}
      </div>

      {result ? (
        <p className="text-sm" data-testid="measure-result">
          {result.rejection !== "ok" || result.widthMm == null
            ? t(
                result.rejection === "too_oblique"
                  ? "reject_too_oblique"
                  : result.rejection === "card_too_small"
                    ? "reject_card_too_small"
                    : "reject_no_card",
              )
            : t("result", {
                mm: result.widthMm,
                sigma: result.sigmaMm ?? 0,
              })}
        </p>
      ) : null}

      <p className="text-xs text-[var(--color-ink-muted)]">{t("markTip")}</p>

      <div className="flex gap-2">
        {phase === "corners" ? (
          <Button type="button" className="flex-1" onClick={() => setPhase("edges")}>
            {t("tapEdges")}
          </Button>
        ) : phase === "edges" ? (
          <Button
            type="button"
            className="flex-1"
            disabled={!edgeA || !edgeB}
            onClick={finish}
          >
            {t("title")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

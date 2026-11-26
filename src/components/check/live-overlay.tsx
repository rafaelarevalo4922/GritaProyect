"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { getClientFeatures } from "@/lib/features-client";
import type { OverlayOut } from "@/workers/crack-overlay.worker";

type LiveOverlayProps = {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  active: boolean;
};

/**
 * Live crack/coin guidance overlay. Feature-detected; falls back silently.
 * Never sets width bands — guidance only (R22).
 */
export function LiveOverlay({ videoRef, active }: LiveOverlayProps) {
  const t = useTranslations("check.cracks");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [coinOk, setCoinOk] = useState(false);
  const [supported, setSupported] = useState(true);
  const features = getClientFeatures();

  useEffect(() => {
    if (!active || !features.liveOverlay) return;
    if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") {
      setSupported(false);
      return;
    }

    let worker: Worker | null = null;
    let raf = 0;
    let lastPost = 0;
    let cancelled = false;

    try {
      worker = new Worker(
        new URL("../../workers/crack-overlay.worker.ts", import.meta.url),
      );
    } catch {
      setSupported(false);
      return;
    }

    worker.onmessage = (ev: MessageEvent<OverlayOut>) => {
      const msg = ev.data;
      if (msg.type !== "overlay") return;
      setCoinOk(Boolean(msg.coin));
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas || !video) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      canvas.width = video.videoWidth || canvas.clientWidth;
      canvas.height = video.videoHeight || canvas.clientHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (msg.line) {
        ctx.strokeStyle = "rgba(200, 60, 40, 0.9)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(msg.line.x1, msg.line.y1);
        ctx.lineTo(msg.line.x2, msg.line.y2);
        ctx.stroke();
      }
      if (msg.coin) {
        ctx.strokeStyle = "rgba(40, 140, 80, 0.95)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(msg.coin.cx, msg.coin.cy, msg.coin.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const tick = () => {
      if (cancelled) return;
      const video = videoRef.current;
      const now = performance.now();
      // Cap posts ~12 fps to stay light on mid-range phones
      if (video && video.readyState >= 2 && now - lastPost > 80) {
        lastPost = now;
        const w = Math.min(320, video.videoWidth || 320);
        const h = Math.floor(
          ((video.videoHeight || 240) / (video.videoWidth || 320)) * w,
        );
        try {
          const off = new OffscreenCanvas(w, h);
          const ctx = off.getContext("2d");
          if (ctx) {
            ctx.drawImage(video, 0, 0, w, h);
            const image = ctx.getImageData(0, 0, w, h);
            worker?.postMessage({
              type: "frame",
              width: w,
              height: h,
              data: image.data,
            });
          }
        } catch {
          setSupported(false);
          cancelled = true;
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      worker?.terminate();
    };
  }, [active, features.liveOverlay, videoRef]);

  if (!features.liveOverlay || !active || !supported) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden
      />
      {coinOk ? (
        <p
          className="absolute left-3 top-3 rounded bg-[var(--color-level-green-bg)] px-2 py-1 text-xs font-semibold text-[var(--color-level-green)]"
          role="status"
        >
          {t("coinDetected")}
        </p>
      ) : null}
    </>
  );
}

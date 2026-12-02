"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/brand/mascot";
import { LiveOverlay } from "@/components/check/live-overlay";
import { getClientFeatures } from "@/lib/features-client";

type CameraOverlayProps = {
  inputRef: RefObject<HTMLInputElement | null>;
  onPick: (file: File) => void;
  disabled?: boolean;
};

export function CameraOverlay({ inputRef, onPick, disabled }: CameraOverlayProps) {
  const t = useTranslations("check.cracks");
  const videoRef = useRef<HTMLVideoElement>(null);
  const features = getClientFeatures();
  const live = features.liveOverlay;

  useEffect(() => {
    if (!live) return;
    let stream: MediaStream | null = null;
    let cancelled = false;
    void (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch {
        // Fallback: static guide + file picker still works.
      }
    })();
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((tr) => tr.stop());
    };
  }, [live]);

  async function captureFromVideo() {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      inputRef.current?.click();
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      inputRef.current?.click();
      return;
    }
    ctx.drawImage(video, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.92),
    );
    if (!blob) {
      inputRef.current?.click();
      return;
    }
    onPick(new File([blob], `capture-${Date.now()}.jpg`, { type: "image/jpeg" }));
  }

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--color-concrete-300)] bg-[var(--color-concrete-100)] p-6">
      {live ? (
        <div className="relative mb-4 aspect-[3/4] w-full overflow-hidden rounded-[var(--radius-md)] bg-black">
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            playsInline
            muted
            aria-label={t("cameraTip")}
          />
          <LiveOverlay videoRef={videoRef} active />
        </div>
      ) : (
        <>
          <div
            className="pointer-events-none absolute inset-6 rounded-[var(--radius-md)] border-2 border-[var(--color-brand)]/40"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute bottom-10 left-1/2 h-10 w-10 -translate-x-1/2 rounded-full border-2 border-[var(--color-brand)]/50"
            aria-hidden
          />
        </>
      )}
      <div className="relative mb-4 flex items-start justify-center gap-3">
        <Mascot
          className="mt-0.5 h-12 w-12 shrink-0 text-[var(--color-brand)]"
          title="Grietín"
        />
        <p className="max-w-[22rem] text-left text-sm text-[var(--color-ink-muted)]">
          {t("cameraTip")}
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file);
          e.target.value = "";
        }}
      />
      <Button
        type="button"
        className="relative mx-auto flex min-h-14 w-full max-w-xs"
        disabled={disabled}
        onClick={() => {
          if (live) void captureFromVideo();
          else inputRef.current?.click();
        }}
      >
        {t("shutter")}
      </Button>
    </div>
  );
}

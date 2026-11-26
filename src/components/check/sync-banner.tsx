"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  bindOnlineReplay,
  flushSyncQueue,
  SYNC_STATUS_EVENT,
  type SyncStatus,
} from "@/lib/data/draft-sync";
import { Button } from "@/components/ui/button";

export function SyncBanner() {
  const t = useTranslations("errors");
  const [status, setStatus] = useState<SyncStatus>("idle");

  useEffect(() => {
    const unbind = bindOnlineReplay();
    const onStatus = (ev: Event) => {
      const detail = (ev as CustomEvent<SyncStatus>).detail;
      setStatus(detail);
    };
    window.addEventListener(SYNC_STATUS_EVENT, onStatus);
    if (!navigator.onLine) setStatus("offline");
    return () => {
      unbind();
      window.removeEventListener(SYNC_STATUS_EVENT, onStatus);
    };
  }, []);

  if (status !== "offline" && status !== "error") return null;

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-level-amber)] bg-[var(--color-level-amber-bg)] px-3 py-2 text-sm text-[var(--color-level-amber)]"
    >
      <p>{status === "offline" ? t("syncOffline") : t("syncRetry")}</p>
      <Button
        type="button"
        variant="secondary"
        onClick={() => void flushSyncQueue()}
      >
        {t("retry")}
      </Button>
    </div>
  );
}

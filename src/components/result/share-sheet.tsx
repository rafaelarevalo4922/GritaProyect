"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";

type ShareSheetProps = {
  open: boolean;
  onClose: () => void;
  shareUrl: string;
  pdfUrl: string;
  whatsappText: string;
};

export function ShareSheet({
  open,
  onClose,
  shareUrl,
  pdfUrl,
  whatsappText,
}: ShareSheetProps) {
  const t = useTranslations("result.share");
  const tCommon = useTranslations("common");
  const [toast, setToast] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setToast(true);
    } catch {
      setToast(false);
    }
  }

  const wa = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  return (
    <>
      <BottomSheet
        open={open}
        title={t("title")}
        onClose={onClose}
        closeLabel={tCommon("actions.close")}
      >
        <div className="flex flex-col gap-3">
          <Button type="button" onClick={copyLink}>
            {t("copyLink")}
          </Button>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] px-4 font-semibold"
          >
            {t("whatsapp")}
          </a>
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[var(--touch-min)] items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand)] px-4 font-semibold text-[var(--color-brand-contrast)]"
          >
            {t("pdf")}
          </a>
        </div>
      </BottomSheet>
      <Toast open={toast} message={t("copied")} onClose={() => setToast(false)} />
    </>
  );
}

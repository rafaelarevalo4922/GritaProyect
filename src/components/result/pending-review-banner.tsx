"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/** Shown while config/*.json remain verified:false. */
export function PendingReviewBanner() {
  const t = useTranslations("result.pendingReview");
  return (
    <p
      className="rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-concrete-100)] px-3 py-2 text-sm text-[var(--color-ink-muted)]"
      role="status"
    >
      {t("body")}{" "}
      <Link href="/methodology" className="font-semibold underline">
        {t("link")}
      </Link>
    </p>
  );
}

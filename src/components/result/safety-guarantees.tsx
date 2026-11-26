"use client";

import { useLocale, useTranslations } from "next-intl";
import guarantees from "@/content/guarantees.json";

export function SafetyGuarantees() {
  const t = useTranslations("result.guarantees");
  const locale = useLocale();
  const lang = locale.startsWith("en") ? "en" : "es";

  return (
    <section
      className="rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] p-4"
      aria-labelledby="guarantees-title"
    >
      <h2 id="guarantees-title" className="text-lg font-semibold">
        {t("title")}
      </h2>
      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
        {t("sub", { runs: guarantees.runs })}
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
        {guarantees.items.map((item) => (
          <li key={item.id}>{lang === "en" ? item.en : item.es}</li>
        ))}
      </ul>
    </section>
  );
}

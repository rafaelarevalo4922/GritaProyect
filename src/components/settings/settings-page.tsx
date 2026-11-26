"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { Link } from "@/i18n/navigation";
import {
  deleteAllLocalData,
  deleteAssessmentDrafts,
  loadSettings,
  saveSettings,
} from "@/lib/settings/data-control";

export function SettingsPage() {
  const t = useTranslations("settings");
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);
  const [deleted, setDeleted] = useState<string | null>(null);

  useEffect(() => {
    const prefs = loadSettings();
    setEmail(prefs.email ?? "");
  }, []);

  function saveEmail() {
    const trimmed = email.trim();
    saveSettings({
      email: trimmed || undefined,
      emailConfirmed: false,
    });
    setSaved(true);
  }

  function wipeAssessment() {
    const cleared = deleteAssessmentDrafts();
    setDeleted(t("deletedAssessment", { count: cleared.length }));
  }

  function wipeAll() {
    const { cleared } = deleteAllLocalData();
    setEmail("");
    setDeleted(t("deletedAll", { count: cleared.length }));
  }

  return (
    <AppShell>
      <h1 className="mb-2 font-[family-name:var(--font-heading)] text-2xl font-bold">
        {t("title")}
      </h1>
      <p className="mb-8 text-sm text-[var(--color-ink-muted)]">{t("subtitle")}</p>

      <section className="mb-10 border-t border-[var(--color-concrete-300)] pt-4">
        <h2 className="font-semibold">{t("language")}</h2>
        <p className="mb-3 text-sm text-[var(--color-ink-muted)]">
          {t("languageHint")}
        </p>
        <LanguageSwitch />
      </section>

      <section className="mb-10 border-t border-[var(--color-concrete-300)] pt-4">
        <h2 className="font-semibold">{t("emailTitle")}</h2>
        <p className="mb-3 text-sm text-[var(--color-ink-muted)]">
          {t("emailHint")}
        </p>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--color-ink-muted)]">
            {t("emailLabel")}
          </span>
          <input
            type="email"
            autoComplete="email"
            className="min-h-[var(--touch-min)] w-full max-w-md rounded-[var(--radius-md)] border border-[var(--color-concrete-300)] bg-[var(--color-paper-raised)] px-3"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setSaved(false);
            }}
          />
        </label>
        <Button type="button" className="mt-3" variant="secondary" onClick={saveEmail}>
          {t("saveEmail")}
        </Button>
        {saved ? (
          <p className="mt-2 text-sm text-[var(--color-level-green)]" role="status">
            {t("emailSaved")}
          </p>
        ) : null}
      </section>

      <section className="mb-10 border-t border-[var(--color-concrete-300)] pt-4">
        <h2 className="font-semibold">{t("dataTitle")}</h2>
        <p className="mb-3 text-sm text-[var(--color-ink-muted)]">{t("dataHint")}</p>
        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="secondary" onClick={wipeAssessment}>
            {t("deleteAssessment")}
          </Button>
          <Button type="button" variant="destructive" onClick={wipeAll}>
            {t("deleteAll")}
          </Button>
        </div>
        {deleted ? (
          <p className="mt-3 text-sm text-[var(--color-ink-muted)]" role="status">
            {deleted}
          </p>
        ) : null}
      </section>

      <p className="text-sm">
        <Link href="/privacy" className="font-semibold text-[var(--color-brand)] underline">
          {t("privacyLink")}
        </Link>
      </p>
    </AppShell>
  );
}

import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppShell } from "@/components/layout/app-shell";
import { Link } from "@/i18n/navigation";

type PageProps = { params: Promise<{ locale: string }> };

export default async function PrivacyPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");

  return (
    <AppShell>
      <h1 className="mb-4 font-[family-name:var(--font-heading)] text-2xl font-bold">
        {t("title")}
      </h1>
      <div className="prose-none max-w-[40rem] space-y-4 text-[var(--color-ink-muted)]">
        <p>{t("intro")}</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>{t("items.area")}</li>
          <li>{t("items.answers")}</li>
          <li>{t("items.photos")}</li>
          <li>{t("items.share")}</li>
          <li>{t("items.notStored")}</li>
        </ul>
        <p>{t("control")}</p>
      </div>
      <Link
        href="/settings"
        className="mt-8 inline-block font-semibold text-[var(--color-brand)] underline"
      >
        {t("settingsLink")}
      </Link>
    </AppShell>
  );
}

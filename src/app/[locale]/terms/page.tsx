import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppShell } from "@/components/layout/app-shell";
import { Link } from "@/i18n/navigation";

type PageProps = { params: Promise<{ locale: string }> };

export default async function TermsPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("legal.terms");

  return (
    <AppShell>
      <article className="mx-auto max-w-[40rem] space-y-4">
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
          {t("title")}
        </h1>
        <p className="text-[var(--color-ink-muted)]">{t("intro")}</p>
        <ul className="list-disc space-y-2 pl-5 text-[var(--color-ink-muted)]">
          <li>{t("items.screening")}</li>
          <li>{t("items.noCertificate")}</li>
          <li>{t("items.userResponsibility")}</li>
          <li>{t("items.data")}</li>
        </ul>
        <p className="text-sm text-[var(--color-ink-muted)]">{t("contact")}</p>
        <div className="flex flex-wrap gap-4 pt-4">
          <Link href="/disclaimer" className="font-semibold text-[var(--color-brand)] underline">
            {t("disclaimerLink")}
          </Link>
          <Link href="/privacy" className="font-semibold text-[var(--color-brand)] underline">
            {t("privacyLink")}
          </Link>
        </div>
      </article>
    </AppShell>
  );
}

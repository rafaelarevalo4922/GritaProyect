import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppShell } from "@/components/layout/app-shell";
import { Disclaimer } from "@/components/ui/disclaimer";
import { Link } from "@/i18n/navigation";

type PageProps = { params: Promise<{ locale: string }> };

export default async function DisclaimerPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("legal.disclaimer");

  return (
    <AppShell>
      <article className="mx-auto max-w-[40rem] space-y-4">
        <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold">
          {t("title")}
        </h1>
        <Disclaimer>{t("banner")}</Disclaimer>
        <p className="text-[var(--color-ink-muted)]">{t("body")}</p>
        <ul className="list-disc space-y-2 pl-5 text-[var(--color-ink-muted)]">
          <li>{t("items.notCertificate")}</li>
          <li>{t("items.notInspection")}</li>
          <li>{t("items.notDesign")}</li>
          <li>{t("items.callEngineer")}</li>
        </ul>
        <Link href="/terms" className="inline-block font-semibold text-[var(--color-brand)] underline">
          {t("termsLink")}
        </Link>
      </article>
    </AppShell>
  );
}

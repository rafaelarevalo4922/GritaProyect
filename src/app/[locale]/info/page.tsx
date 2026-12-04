import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppShell } from "@/components/layout/app-shell";
import { Link } from "@/i18n/navigation";

type PageProps = { params: Promise<{ locale: string }> };

const PDF_HREF = "/docs/Grieta-Kiroween-2026.pdf";
const DOCX_HREF = "/docs/Grieta-Project-Overview.docx";

export default async function AppInfoPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("appInfo");

  return (
    <AppShell>
      <article className="mx-auto max-w-[42rem] space-y-6 px-1 py-2">
        <p className="text-[length:var(--text-caption)] font-semibold uppercase tracking-[0.14em] text-[var(--color-brand)]">
          {t("eyebrow")}
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-[length:var(--text-title)] font-bold leading-[var(--leading-tight)]">
          {t("title")}
        </h1>
        <p className="text-[length:var(--text-body)] text-[var(--color-ink-muted)]">
          {t("body")}
        </p>
        <ul className="list-disc space-y-2 pl-5 text-[length:var(--text-body)] text-[var(--color-ink-muted)]">
          <li>{t("bullets.what")}</li>
          <li>{t("bullets.how")}</li>
          <li>{t("bullets.stack")}</li>
        </ul>

        <section
          className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-line)] bg-[var(--color-paper-raised)] p-4 sm:p-5"
          aria-labelledby="app-info-downloads"
        >
          <h2
            id="app-info-downloads"
            className="font-[family-name:var(--font-heading)] text-[length:var(--text-body-lg)] font-semibold"
          >
            {t("downloadsTitle")}
          </h2>
          <p className="text-[length:var(--text-caption)] text-[var(--color-ink-muted)]">
            {t("downloadsSub")}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={PDF_HREF}
              download="Grieta-Kiroween-2026.pdf"
              className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand)] px-4 text-sm font-semibold text-[var(--color-paper)] hover:opacity-95"
              data-testid="download-overview-pdf"
            >
              {t("downloadPdf")}
            </a>
            <a
              href={DOCX_HREF}
              download="Grieta-Project-Overview.docx"
              className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-ink)] bg-transparent px-4 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-concrete-100)]"
              data-testid="download-overview-docx"
            >
              {t("downloadDocx")}
            </a>
          </div>
        </section>

        <p className="text-[length:var(--text-caption)] text-[var(--color-ink-muted)]">
          {t("alsoInRepo")}{" "}
          <code className="rounded bg-[var(--color-concrete-100)] px-1.5 py-0.5 text-[0.85em]">
            docs/overview/
          </code>
        </p>

        <div className="flex flex-wrap gap-4 text-sm">
          <Link
            href="/methodology"
            className="font-semibold text-[var(--color-brand)] underline underline-offset-2"
          >
            {t("methodologyLink")}
          </Link>
          <Link
            href="/"
            className="font-semibold text-[var(--color-brand)] underline underline-offset-2"
          >
            {t("homeLink")}
          </Link>
        </div>
      </article>
    </AppShell>
  );
}

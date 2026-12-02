import { getTranslations } from "next-intl/server";
import { Mascot } from "@/components/brand/mascot";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function LocaleNotFound() {
  const t = await getTranslations("errors");

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center gap-5 px-4 py-16 text-center">
      <Mascot className="h-28 w-28 text-[var(--color-brand)]" title="Grietín" />
      <h1 className="font-[family-name:var(--font-heading)] text-[length:var(--text-title)] font-bold">
        {t("notFound")}
      </h1>
      <p className="text-[length:var(--text-body)] text-[var(--color-ink-muted)]">
        {t("notFoundHint")}
      </p>
      <Link href="/">
        <Button type="button">{t("backHome")}</Button>
      </Link>
    </main>
  );
}

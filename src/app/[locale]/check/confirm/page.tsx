import { setRequestLocale } from "next-intl/server";
import { ConfirmStep } from "@/components/check/confirm-step";

type PageProps = { params: Promise<{ locale: string }> };

export default async function CheckConfirmPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ConfirmStep />;
}

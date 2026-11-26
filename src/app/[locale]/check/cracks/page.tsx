import { setRequestLocale } from "next-intl/server";
import { CracksStep } from "@/components/check/cracks-step";

type PageProps = { params: Promise<{ locale: string }> };

export default async function CheckCracksPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <CracksStep />;
}

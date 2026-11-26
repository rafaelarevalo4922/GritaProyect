import { setRequestLocale } from "next-intl/server";
import { HomeWizard } from "@/components/check/home-wizard";

type PageProps = { params: Promise<{ locale: string }> };

export default async function CheckHomePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <HomeWizard />;
}

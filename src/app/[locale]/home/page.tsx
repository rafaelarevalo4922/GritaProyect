import { setRequestLocale } from "next-intl/server";
import { HomeDashboard } from "@/components/home/home-dashboard";

type PageProps = { params: Promise<{ locale: string }> };

export default async function HomeDashPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <HomeDashboard />;
}

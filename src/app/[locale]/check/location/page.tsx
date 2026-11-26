import { setRequestLocale } from "next-intl/server";
import { LocationStep } from "@/components/check/location-step";

type PageProps = { params: Promise<{ locale: string }> };

export default async function LocationPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LocationStep />;
}

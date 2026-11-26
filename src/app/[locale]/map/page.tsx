import { setRequestLocale } from "next-intl/server";
import { MapView } from "@/components/map/map-view";

type PageProps = { params: Promise<{ locale: string }> };

export default async function MapPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <MapView />;
}

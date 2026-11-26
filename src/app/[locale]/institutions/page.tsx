import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getFeatures } from "@/lib/features";
import { InstitutionsView } from "./institutions-view";

type PageProps = { params: Promise<{ locale: string }> };

export default async function InstitutionsPage({ params }: PageProps) {
  if (!getFeatures().institutionalView) notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  return <InstitutionsView />;
}

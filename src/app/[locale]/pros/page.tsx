import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getFeatures } from "@/lib/features";
import { ProsDirectory } from "@/components/pros/pros-directory";

type PageProps = { params: Promise<{ locale: string }> };

export default async function ProsPage({ params }: PageProps) {
  if (!getFeatures().prosDirectory) notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  return <ProsDirectory />;
}

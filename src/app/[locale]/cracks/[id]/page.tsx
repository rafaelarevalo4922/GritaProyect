import { setRequestLocale } from "next-intl/server";
import { CrackTimeline } from "@/components/home/crack-timeline";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function CrackPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return <CrackTimeline crackId={id} />;
}

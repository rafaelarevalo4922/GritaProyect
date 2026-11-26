import { redirect } from "next/navigation";

type PageProps = { params: Promise<{ locale: string }> };

export default async function CheckIndexPage({ params }: PageProps) {
  const { locale } = await params;
  redirect(`/${locale}/check/location`);
}

import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locale";
import { Playground } from "./playground";

export const metadata = { title: "Bento · Playground", robots: { index: false, follow: false } };

export default async function Page({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <Playground locale={locale} mobile={(await searchParams).view === "mobile"} />;
}

import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locale";
import { Playground } from "./playground";

export const metadata = { title: "Bento · Playground", robots: { index: false, follow: false } };

export default async function Page({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ view?: string; theme?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { view, theme } = await searchParams;
  return <Playground locale={locale} mobile={view === "mobile"}
    theme={theme === "light" || theme === "dark" ? theme : "system"} />;
}

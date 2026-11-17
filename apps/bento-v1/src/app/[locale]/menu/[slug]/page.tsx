import { notFound } from "next/navigation";
import { MenuContent } from "@/components/menu-content";
import { Notice, Shell } from "@/components/shell";
import { isLocale, text } from "@/lib/locale";
import { readPublishedMenu, type MenuContent as Menu } from "@/lib/menu";
import { slugPattern } from "@/lib/menu-values";

export const dynamic = "force-dynamic";

export default async function PublicMenuPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const copy = text[locale];
  const path = `/menu/${encodeURIComponent(slug)}`;
  let menu: Menu | null = null;
  try {
    if (slugPattern.test(slug)) menu = await readPublishedMenu(slug);
  } catch {
    return <Shell locale={locale} path={path}>
      <Notice title={copy.menu} message={copy.offline} locale={locale} href={`/${locale}${path}`} />
    </Shell>;
  }
  return (
    <Shell locale={locale} path={path}>
      {menu ? <MenuContent menu={menu} locale={locale} /> :
        <Notice title={copy.missing} message={copy.missingHint} locale={locale} />}
    </Shell>
  );
}

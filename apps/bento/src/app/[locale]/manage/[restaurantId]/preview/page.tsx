import Link from "next/link";
import { notFound } from "next/navigation";
import { publishDraft } from "@/app/actions";
import { CommandForm } from "@/components/forms";
import { MenuContent } from "@/components/menu-content";
import { SharePublicMenu } from "@/components/share-public-menu";
import { Notice, Shell } from "@/components/shell";
import { catalogueText, isLocale, serviceText, text } from "@/lib/locale";
import { uuidPattern } from "@/lib/menu-values";
import { loadPrivateDraft } from "@/lib/private-draft";
import { hasPracticalInfo } from "@/lib/practical-info";
import { publicMenuUrl } from "@/lib/public-menu-url";

export const dynamic = "force-dynamic";

export default async function PreviewPage({ params }: { params: Promise<{ locale: string; restaurantId: string }> }) {
  const { locale, restaurantId } = await params;
  if (!isLocale(locale) || !uuidPattern.test(restaurantId)) notFound();
  const copy = text[locale];
  const path = `/manage/${restaurantId}/preview`;
  const href = `/${locale}${path}`;
  const result = await loadPrivateDraft(locale, restaurantId, "preview");

  if (!result.draft) return <Shell locale={locale} path={path} showManage>
    <Notice title={copy.missingDraft} message={copy[result.problem]} locale={locale}
      href={result.problem === "offline" ? href : undefined} />
  </Shell>;

  const { restaurant, categories, set_menus, photo } = result.draft;
  const ready = categories.some((category) => category.dishes.length > 0);
  const isCurrent = restaurant.published_revision === restaurant.draft_revision;
  const publicPath = `/${locale}/menu/${encodeURIComponent(restaurant.slug)}`;
  const visibleCategories = restaurant.show_sold_out ? categories : categories.map((category) => ({
    ...category, dishes: category.dishes.filter((dish) => dish.is_available),
  }));
  return (
    <Shell locale={locale} path={path} showManage>
      <section className="surface stack">
        <p className="eyebrow">{copy.stepThree}</p>
        <h1 className="page-heading">{copy.preview}</h1>
        <p className="intro">{copy.previewHint}</p>
        <p className={isCurrent ? "feedback" : "status-message"} role="status">
          {isCurrent ? copy.live : null}
        </p>
        <div className="row">
          <Link className="button-secondary" href={`/${locale}/manage/${restaurant.id}/catalogue`}>{catalogueText[locale].title}</Link>
          {ready ? <Link className="link" href={`/${locale}/manage/${restaurant.id}/service`}>{serviceText[locale].title}</Link> : null}
        </div>
        {restaurant.published_revision !== null ? <SharePublicMenu locale={locale} path={publicPath}
          url={publicMenuUrl(publicPath, process.env.NEXT_PUBLIC_BASE_URL)} /> : null}
      </section>
      {!ready ? <p className="notice">{copy.incomplete}</p> : null}
      {ready || photo || set_menus.length > 0 || hasPracticalInfo(restaurant.practical_info) ? (
        <MenuContent menu={{ name: restaurant.name, categories: visibleCategories, set_menus, photo,
          practical_info: restaurant.practical_info }} locale={locale} photoScope={{ restaurantId }} preview />
      ) : null}
      {ready && !isCurrent ? <CommandForm kind="publish" locale={locale} reload={href}
        action={publishDraft.bind(null, locale, restaurant.id, restaurant.draft_revision)} /> : null}
    </Shell>
  );
}

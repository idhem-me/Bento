import Link from "next/link";
import { notFound } from "next/navigation";
import { publishDraft } from "@/app/actions";
import { CommandForm } from "@/components/forms";
import { MenuContent } from "@/components/menu-content";
import { Notice, Shell } from "@/components/shell";
import { isLocale, serviceText, text } from "@/lib/locale";
import { uuidPattern } from "@/lib/menu-values";
import { loadPrivateDraft } from "@/lib/private-draft";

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

  const { restaurant, categories } = result.draft;
  const ready = categories.some((category) => category.dishes.length > 0);
  const isCurrent = restaurant.published_revision === restaurant.draft_revision;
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
          <Link className="button-secondary" href={`/${locale}/manage/${restaurant.id}`}>{copy.edit}</Link>
          {ready ? <Link className="link" href={`/${locale}/manage/${restaurant.id}/service`}>{serviceText[locale].title}</Link> : null}
          {restaurant.published_revision !== null ? <Link className="link" href={`/${locale}/menu/${restaurant.slug}`}>{copy.open}</Link> : null}
        </div>
      </section>
      {ready ? (
        <>
          <MenuContent menu={{ name: restaurant.name, categories: visibleCategories }} locale={locale} preview />
          {!isCurrent ? <CommandForm kind="publish" locale={locale} reload={href}
            action={publishDraft.bind(null, locale, restaurant.id, restaurant.draft_revision)} /> : null}
        </>
      ) : <p className="notice">{copy.incomplete}</p>}
    </Shell>
  );
}

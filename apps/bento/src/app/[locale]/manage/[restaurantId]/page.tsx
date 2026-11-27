import Link from "next/link";
import { notFound } from "next/navigation";
import { saveDish } from "@/app/actions";
import { DraftForm } from "@/components/forms";
import { Notice, Shell } from "@/components/shell";
import { loadPrivateDraft } from "@/lib/private-draft";
import { catalogueText, isLocale, serviceText, text } from "@/lib/locale";
import { editEuroPrice, uuidPattern } from "@/lib/menu-values";
import { informationPath, informationText } from "@/lib/practical-info-management";
import { translationsPath, translationText } from "@/lib/translations";

export const dynamic = "force-dynamic";

export default async function DraftPage({
  params, searchParams,
}: {
  params: Promise<{ locale: string; restaurantId: string }>;
  searchParams: Promise<{ saved?: string | string[] }>;
}) {
  const { locale, restaurantId } = await params;
  if (!isLocale(locale) || !uuidPattern.test(restaurantId)) notFound();
  const copy = text[locale];
  const path = `/manage/${restaurantId}`;
  const href = `/${locale}${path}`;
  const result = await loadPrivateDraft(locale, restaurantId);

  if (!result.draft) return <Shell locale={locale} path={path} showManage>
    <Notice title={copy.missingDraft} message={copy[result.problem]} locale={locale}
      href={result.problem === "offline" ? href : undefined} />
  </Shell>;

  const { restaurant, categories } = result.draft;
  const category = categories.find((entry) => entry.dishes.length > 0) ?? categories[0];
  const dish = category?.dishes[0];
  const target = {
    restaurant: restaurant.id, category: category?.id ?? null, dish: dish?.id ?? null,
    revision: restaurant.draft_revision, price: dish?.price_cents ?? null,
  };
  const { saved } = await searchParams;
  const isSaved = saved === "1" && Boolean(dish);
  return (
    <Shell locale={locale} path={path} showManage>
      <section className="surface stack">
        <p className="eyebrow">{copy.stepTwo}</p>
        <h1 className="page-heading">{copy.firstDish}</h1>
        <p className={isSaved ? "feedback" : "status-message"} role="status">
          {isSaved ? <span key={restaurant.draft_revision}>{copy.saved}</span> : null}
        </p>
        <DraftForm
          key={`${restaurant.id}-${restaurant.draft_revision}-${dish?.price_cents ?? "new"}`}
          action={saveDish.bind(null, locale, target)} locale={locale} reload={href}
          initial={{ restaurantName: restaurant.name, category: category?.name ?? "", dish: dish?.name ?? "",
            description: dish?.description ?? "", price: dish ? editEuroPrice(dish.price_cents, locale) : "" }}
        />
        <div className="row">
          {dish ? <>
            <Link className="button-secondary" href={`${href}/preview`}>{copy.savedPreview}</Link>
            <Link className="link" href={`${href}/catalogue`}>{catalogueText[locale].title}</Link>
            <Link className="link" href={`${href}/service`}>{serviceText[locale].title}</Link>
            <Link className="link" href={`/${locale}${translationsPath(restaurantId)}`}>{translationText[locale].title}</Link>
          </> : null}
          <Link className="link" href={`/${locale}${informationPath(restaurantId)}`}>{informationText[locale].title}</Link>
        </div>
      </section>
    </Shell>
  );
}

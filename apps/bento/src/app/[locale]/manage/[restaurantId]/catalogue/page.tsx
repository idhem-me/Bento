import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchiveNotice } from "@/components/catalogue-form";
import { Notice, Shell } from "@/components/shell";
import { catalogueText, formulaText, isLocale, serviceText, text } from "@/lib/locale";
import { dietaryText } from "@/lib/dietary";
import { formatEuroPrice, uuidPattern } from "@/lib/menu-values";
import { loadPrivateDraft } from "@/lib/private-draft";
import { translationsPath, translationText } from "@/lib/translations";

export const dynamic = "force-dynamic";

export default async function CataloguePage({ params, searchParams }: {
  params: Promise<{ locale: string; restaurantId: string }>;
  searchParams: Promise<{ archived?: string | string[] }>;
}) {
  const { locale, restaurantId } = await params;
  if (!isLocale(locale) || !uuidPattern.test(restaurantId)) notFound();
  const base = `/manage/${restaurantId}`;
  const path = `${base}/catalogue`;
  const href = `/${locale}${path}`;
  const common = text[locale];
  const copy = catalogueText[locale];
  const food = dietaryText[locale];
  const result = await loadPrivateDraft(locale, restaurantId, "catalogue");
  if (!result.draft) return <Shell locale={locale} path={path} showManage>
    <Notice title={common.missingDraft} message={common[result.problem]} locale={locale}
      href={result.problem === "offline" ? href : undefined} />
  </Shell>;

  const { restaurant, categories, set_menus: formulas } = result.draft;
  const formulaCopy = formulaText[locale];
  const { archived } = await searchParams;
  return (
    <Shell locale={locale} path={path} showManage>
      <section className="surface stack">
        <h1 className="page-heading">{copy.title}</h1>
        <p lang="fr">{restaurant.name}</p>
        <p className="intro">{copy.intro}</p>
        {archived === "1" ? <ArchiveNotice locale={locale} /> : null}
        <div className="row">
          <Link className="button" href={`${href}/category/new`}>{copy.newCategory}</Link>
          <Link className="link" href={`/${locale}${base}/preview`}>{common.savedPreview}</Link>
          <Link className="link" href={`/${locale}${base}/service`}>{serviceText[locale].title}</Link>
          <Link className="link" href={`/${locale}${translationsPath(restaurantId)}`}>{translationText[locale].title}</Link>
        </div>
      </section>

      {categories.length === 0 ? <p className="notice">{copy.noCategories}</p> : null}
      {categories.map((category) => (
        <section className="surface stack" key={category.id} aria-labelledby={`catalogue-${category.id}`}>
          <h2 id={`catalogue-${category.id}`} lang="fr">{category.name}</h2>
          <div className="row">
            <Link className="link" href={`${href}/category/${category.id}`}>{copy.editCategory}</Link>
            <Link className="button-secondary" href={`${href}/dish/${category.id}/new`}>{copy.newDish}</Link>
          </div>
          {category.dishes.length === 0 ? <p>{copy.noDishes}</p> : <ul className="list" role="list">
            {category.dishes.map((dish) => (
              <li className="field" key={dish.id}>
                <div className="row">
                  <h3 lang="fr">{dish.name}</h3>
                  <p>{formatEuroPrice(dish.price_cents, locale)}</p>
                </div>
                {dish.is_vegetarian || dish.is_vegan ? <p>
                  {[dish.is_vegetarian && food.vegetarian, dish.is_vegan && food.vegan].filter(Boolean).join(" · ")}
                </p> : null}
                <div><Link className="link" href={`${href}/dish/${category.id}/${dish.id}`}>{copy.editDish}</Link></div>
              </li>
            ))}
          </ul>}
        </section>
      ))}
      <section className="surface stack" aria-labelledby="catalogue-formulas">
        <h2 id="catalogue-formulas">{formulaCopy.title}</h2>
        <div><Link className="button-secondary" href={`${href}/formula/new`}>{formulaCopy.add}</Link></div>
        {formulas.length === 0 ? <p>{formulaCopy.empty}</p> : <ul className="list" role="list">
          {formulas.map((formula) => (
            <li className="field" key={formula.id}>
              <div className="row">
                <h3 lang="fr">{formula.name}</h3>
                <p>{formatEuroPrice(formula.price_cents, locale)}</p>
              </div>
              <div><Link className="link" href={`${href}/formula/${formula.id}`}>{formulaCopy.edit}</Link></div>
            </li>
          ))}
        </ul>}
      </section>
    </Shell>
  );
}
